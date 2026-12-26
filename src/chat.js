/**
 * AI chat dock.
 *
 * Wiring:
 *   • If an agent is configured (VITE_AGENT_URL / same-origin) and the user is
 *     logged in, chat goes through the agent (POST /api/chat), which pays per
 *     request in Cashu via Routstr and falls back to a local Ollama model on a
 *     retryable upstream failure.
 *   • Canned mock replies exist ONLY for the agent-less demo build. A production
 *     build (agent configured) NEVER fabricates a reply: a failed turn reports a
 *     structured, sanitised error so the operator can't mistake a canned string
 *     for their sovereign bot. See mockRepliesAllowed().
 *
 * Each view sets context via setChatContext() so replies can reference
 * the current project/page. The bar is the same everywhere: "+", message box,
 * Send (docs/adr-one-assistant-bar.md). One running conversation follows the
 * owner around; the page goes with every message instead of a scope switch.
 */

import { chat as agentChat, isAgentConfigured, getStoredToken, authEpochNow, listSessions, readSession, saveSession, deleteSession } from './data/agent.js';
import { hydrateFromServer, getProject } from './data/store.js';
import { isSessionLive } from './auth.js';
import { currentRoute } from './router.js';
import { buildHistory } from './chat-history.js';
import { threadKeyFor, pageTypeFor, projectSlugFrom, trimThread, sanitizeThreads, THREAD_CAP, sessionIdFor } from './chat-threads.js';
import { clampInputHeight, inputShouldScroll, reserveSpaceFor } from './chat-layout.js';
import { sealSession, unsealSession } from './session-crypto.js';
import { createSessionLibrary, historyTitle } from './session-library.js';
import { phaseLabel, timingLabel } from './chat-stream.js';
import { createJobCard } from './agent-job.js';
import { ACCEPT, readFile, checkAdd, attachedLine, toPayload } from './chat-attachments.js';

let jobBtn, jobCard;
let logEl, inputEl, sendBtn, attachBtn, fileEl, chipsEl, toggleEl, dockEl;
// Images/files waiting to go with the next message ("+", ADR §4).
let pending = [];
let attachError = '';
let dockResizeObserver = null;
// Per-thread message history. Each key (see chat-threads.threadKeyFor) maps to
// its own message array so navigating between pages/projects swaps the visible
// conversation without losing any thread's history.
let threads = {};
let activeKey = 'page:/';
// The dock's one running conversation (ADR §2). It reuses the old "General"
// thread key, so that history carries over.
const RUNNING_KEY = threadKeyFor({}, 'general');
let context = { label: 'Continuum', where: 'projects' };
let expanded = false;
let thinking = false;
let explicitThread = null;
let threadMetadata = {};
let persistenceError = '';
let loadingHistory = false;
let chatRoot = null;
let inlineChat = false;
let openGeneration = 0;
const dirtyThreads = new Set();
async function signerDeps() {
  if (!serverSessionsAvailable()) throw new Error('Your signer is needed to unlock and save history.');
  const pubkey = await window.nostr.getPublicKey();
  const tokenKey = getStoredToken()?.split('.')[2];
  if (tokenKey && /^[0-9a-f]{64}$/.test(tokenKey) && pubkey !== tokenKey) throw new Error('Signer identity does not match this session.');
  return { pubkey,
    encrypt: (p, text) => window.nostr.nip44.encrypt(p, text),
    decrypt: (p, text) => window.nostr.nip44.decrypt(p, text) };
}
function historyIdentity() {
  if (!isSessionLive()) return null;
  const token = getStoredToken(), parts = token?.split('.') || [];
  // Renewal preserves public key and original login time. This is only an
  // in-memory cache key, never authorization; the agent still verifies tokens.
  const login = parts.length === 5 && /^[0-9a-f]{64}$/.test(parts[2]) && /^\d+$/.test(parts[3])
    ? `${parts[2]}:${parts[3]}` : token;
  return `${authEpochNow()}:${login}`;
}
export const sessionLibrary = createSessionLibrary({
  identity: historyIdentity,
  list: () => listSessions(), read: id => readSession(id),
  save: (id, blob, sha) => saveSession(id, blob, sha), remove: id => deleteSession(id),
  seal: async value => sealSession(await signerDeps(), value),
  unseal: async blob => unsealSession(await signerDeps(), blob),
});
sessionLibrary.subscribe(() => {
  if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('continuum:history-changed'));
});
export { historyTitle };
// Preview is transient: never saved, sealed or mixed into another thread.
let preview = null;
let turnGeneration = 0;
let previewPaint = null;
let previewClock = null;
function previewStatus() {
  if (!preview) return '';
  if (preview.phase === 'Finishing payment') return 'Reply received. Returning unused payment…';
  if (preview.text) return 'Receiving reply…';
  const seconds = Math.floor(Math.max(0, performance.now() - preview.started) / 1000);
  const hint = seconds >= 5 && preview.phase === 'Waiting for model'
    ? ' · No reply text received yet' : '';
  return `${preview.phase} · ${seconds}s${hint}`;
}
function schedulePreviewPaint() {
  if (previewPaint !== null) return;
  previewPaint = setTimeout(() => {
    previewPaint = null;
    if (!logEl) return;
    const bubble = logEl.querySelector('.chat-preview .bubble');
    const status = logEl.querySelector('.chat-thinking');
    if (preview?.key === activeKey && preview.token === getStoredToken() && bubble && status) {
      bubble.textContent = preview.text;
      status.textContent = previewStatus();
      logEl.scrollTop = logEl.scrollHeight;
    } else renderLog();
  }, 50);
}

const THREADS_STORAGE_KEY = 'continuum.chat.threads';
// Read by the Routstr page (src/views/routstr.js) on mount: when set, the page
// auto-reveals and focuses the Cashu receive/top-up form so the operator lands
// exactly where they need to add funds after tapping "Top Up" in the chat dock.
const ROUTSTR_FOCUS_TOPUP_KEY = 'continuum.routstr.focusTopUp';

/**
 * Decide whether a failed agent chat result is an insufficient-funds condition,
 * so the dock can offer a top-up path instead of a generic "(agent error…)"
 * mock. Prefers a structured `code === "insufficient_funds"` if the agent ever
 * exposes one (checked on the result and on result.data), and falls back to
 * text-matching the human reason string the agent returns today, e.g.
 *   "routstr: wallet: insufficient balance across all mints for 50 sats
 *    (need +100 floor); ollama: timeout after 60000ms"
 * Pure + exported so the contract is unit-tested without a network.
 * @param {any} result agent.chat() result ({ ok, reason, code?, data?, status? })
 * @returns {boolean}
 */
export function isInsufficientFundsReply(result) {
  if (!result || typeof result !== 'object') return false;
  const code = result.code || result.data?.code;
  if (code) return code === 'insufficient_funds';
  const reason = typeof result.reason === 'string' ? result.reason.toLowerCase() : '';
  if (!reason) return false;
  return /insufficient balance across all mints|insufficient balance across mints/.test(reason);
}

export function mountChat(root) {
  chatRoot = root;
  dockEl = document.createElement('div');
  dockEl.className = 'chat-dock collapsed';
  dockEl.setAttribute('role', 'region');
  dockEl.setAttribute('aria-label', 'Continuum chat');
  dockEl.innerHTML = `
    <div class="chat-save-status" role="status" hidden></div>
    <div class="chat-log" role="log" aria-live="polite"></div>
    <div class="chat-job" hidden></div>
    <div class="chat-attachments" hidden></div>
    <div class="chat-input-row">
      <button class="chat-attach" type="button" aria-label="Add images or files" title="Add images or files">+</button>
      <input class="chat-file" type="file" multiple hidden tabindex="-1" aria-hidden="true">
      <textarea class="chat-input" placeholder="Ask Continuum anything…" rows="1" aria-label="Chat input"></textarea>
      <button class="chat-job-btn" type="button" title="Do this as a job in this project" hidden>Job</button>
      <button class="chat-send" type="button">Send</button>
      <button class="chat-toggle" type="button" aria-label="Toggle chat">▲</button>
    </div>
  `;
  root.appendChild(dockEl);

  logEl = dockEl.querySelector('.chat-log');
  inputEl = dockEl.querySelector('.chat-input');
  sendBtn = dockEl.querySelector('.chat-send');
  jobBtn = dockEl.querySelector('.chat-job-btn');
  jobCard = createJobCard(dockEl.querySelector('.chat-job'), { onResize: reserveSpace });
  jobBtn.addEventListener('click', proposeJob);
  attachBtn = dockEl.querySelector('.chat-attach');
  fileEl = dockEl.querySelector('.chat-file');
  chipsEl = dockEl.querySelector('.chat-attachments');
  fileEl.accept = ACCEPT;
  toggleEl = dockEl.querySelector('.chat-toggle');

  sendBtn.addEventListener('click', send);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  inputEl.addEventListener('input', autosize);
  attachBtn.addEventListener('click', () => fileEl.click());
  fileEl.addEventListener('change', () => { void addFiles([...fileEl.files]); fileEl.value = ''; });
  // A pasted screenshot goes in as an attachment; pasted text stays text.
  inputEl.addEventListener('paste', (e) => {
    const files = [...(e.clipboardData?.files || [])];
    if (files.length) { e.preventDefault(); void addFiles(files); }
  });
  toggleEl.addEventListener('click', () => setExpanded(!expanded));

  // Keep the content scroller's reserved bottom space in lockstep with the
  // floating dock's height — whether it changes from auto-grow, expand/collapse,
  // a new message, or a viewport resize — so no content is ever obscured.
  if (typeof ResizeObserver !== 'undefined') {
    dockResizeObserver = new ResizeObserver(() => reserveSpace());
    dockResizeObserver.observe(dockEl);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', reserveSpace);
  }

  loadThreads();
  syncActiveThread();
  updatePlaceholder();
  autosize();
  reserveSpace();
  if (isSessionLive()) void jobCard.resume();

  // Sign-out clears the persisted chat log, but this tab still holds it in
  // memory — so without this the previous owner's conversation was still on
  // screen (and still saved back on the next turn) after signing out.
  document.addEventListener('continuum:session-changed', () => {
    if (!isSessionLive()) resetThreads();
    else void hydrateServerSessions();
    jobCard.close();
    if (isSessionLive()) void jobCard.resume();
    updatePlaceholder();
  });
}

/** Drop every in-memory thread. Storage is cleared by the sign-out path. */
export function resetThreads() {
  clearInterval(previewClock);
  previewClock = null;
  turnGeneration += 1;
  preview = null;
  thinking = false;
  threads = {};
  threadMetadata = {};
  explicitThread = null;
  dirtyThreads.clear();
  persistenceError = '';
  sessionLibrary.reset();
  if (logEl) syncActiveThread();
}

// Only the agent-less demo build may advertise mock replies. Signed in, or in
// any production build, replies are real agent calls (or an honest error), so
// the "(mock responses)" qualifier would be a lie.
function updatePlaceholder() {
  if (!inputEl) return;
  if (jobBtn) jobBtn.hidden = !isSessionLive() || !buildContext().projectSlug;
  inputEl.placeholder = thinking ? 'Reply in progress…' : !isSessionLive() && mockRepliesAllowed()
    ? 'Ask Continuum anything… (mock responses)'
    : 'Ask Continuum anything…'; // one bar, one wording everywhere (adr-one-assistant-bar)
}

// Hand the typed text to the job card instead of the chat (adr-agent-loop).
function proposeJob() {
  const goal = inputEl.value.trim();
  if (!goal) { inputEl.placeholder = 'Type what you want done, then press Job'; inputEl.focus(); return; }
  const ctx = buildContext();
  jobCard.propose({ goal, project: ctx.projectSlug, label: getProject(ctx.projectSlug)?.content.name || ctx.projectSlug,
    onStarted: () => { inputEl.value = ''; autosize(); } });
}

// Auto-grow the textarea with its content up to a sensible max, then let it
// scroll internally instead of pushing the dock taller. Any height change
// re-reserves matching space below the content.
function autosize() {
  if (!inputEl) return;
  inputEl.style.height = 'auto';
  const scrollH = inputEl.scrollHeight;
  inputEl.style.height = clampInputHeight(scrollH) + 'px';
  inputEl.style.overflowY = inputShouldScroll(scrollH) ? 'auto' : 'hidden';
  reserveSpace();
}

// Publish the floating dock's height (plus a gap) as --chat-reserve so the main
// content scroller can pad its bottom by exactly that much. A zero measurement
// (pre-layout) leaves the CSS fallback in place rather than collapsing content.
function reserveSpace() {
  if (!dockEl || typeof document === 'undefined') return;
  if (inlineChat) return;
  const reserve = reserveSpaceFor(dockEl.offsetHeight);
  const root = document.documentElement;
  if (!root || !root.style) return;
  if (reserve > 0) root.style.setProperty('--chat-reserve', reserve + 'px');
}

function greet() {
  if (isSessionLive()) {
    push('ai', 'What would you like to work on? Describe your idea, ask a question, or turn a project plan into clear next steps.');
    return;
  }
  push('ai', mockRepliesAllowed()
    ? 'Continuum online. Running in demo mode (mock replies). Sign in with Plebeian Signer to route real calls through your agent.'
    : 'Continuum online. Sign in with Plebeian Signer to route real calls through your agent.');
}

export function setChatContext(next) {
  explicitThread = null;
  context = { ...context, ...next };
  syncActiveThread();
}

/**
 * Build the enriched context sent to the agent: the label/where the current
 * view set, plus the router-derived route/pageType/projectSlug and the current
 * page. columnId/cardId are best-effort (the board keeps them in-memory, not in
 * the hash) so they are null here. Unknown fields are ignored server-side.
 */
function buildContext() {
  const r = currentRoute() || { pattern: '/', params: {} };
  const route = (typeof window !== 'undefined' && window.location.hash)
    ? window.location.hash.slice(1) : '/';
  return {
    label: context.label,
    where: context.where,
    route,
    pageType: pageTypeFor(r.pattern),
    projectSlug: explicitThread ? threadMetadata[explicitThread]?.project || null : (r.params && r.params.slug) || projectSlugFrom(context) || null,
    columnId: null,
    cardId: null,
  };
}

// The opened conversation, else the running one: the page no longer picks the
// thread (ADR §2). Greet it if empty and refresh the chrome.
function syncActiveThread() {
  activeKey = explicitThread || RUNNING_KEY;
  if (!Array.isArray(threads[activeKey])) threads[activeKey] = [];
  if (threads[activeKey].length === 0) greet();
  updatePlaceholder();
  renderLog();
}

function currentMessages() {
  if (!Array.isArray(threads[activeKey])) threads[activeKey] = [];
  return threads[activeKey];
}

// Read picked/pasted files into pending items, refusing what won't fit.
async function addFiles(files) {
  attachError = '';
  for (const file of files) {
    const { item, error } = await readFile(file);
    const why = error || checkAdd(pending, item);
    if (why) { attachError = why; continue; }
    pending.push(item);
  }
  renderChips();
  inputEl?.focus();
}

function renderChips() {
  if (!chipsEl) return;
  chipsEl.replaceChildren();
  chipsEl.hidden = pending.length === 0 && !attachError;
  dockEl?.classList.toggle('has-attachments', !chipsEl.hidden);
  pending.forEach((item, i) => {
    const chip = document.createElement('span');
    chip.className = 'chat-chip';
    chip.textContent = item.name;
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = '×';
    x.setAttribute('aria-label', `Remove ${item.name}`);
    x.addEventListener('click', () => { pending.splice(i, 1); attachError = ''; renderChips(); });
    chip.append(x);
    chipsEl.append(chip);
  });
  if (attachError) {
    const err = document.createElement('span');
    err.className = 'chat-attach-error';
    err.setAttribute('role', 'alert');
    err.textContent = attachError;
    chipsEl.append(err);
  }
  reserveSpace();
}

function push(who, text) {
  pushTo(activeKey, who, text);
}

function loadThreads() {
  try {
    const raw = localStorage.getItem(THREADS_STORAGE_KEY);
    if (raw && !isAgentConfigured()) threads = sanitizeThreads(JSON.parse(raw), THREAD_CAP);
    // Leave any legacy cache intact for recovery; never silently delete it.
  } catch (_e) { threads = {}; }
  // Server-stored sessions are the durable copy (OWNER-UI-1). Hydrate them
  // best-effort over the localStorage read so history survives a browser clear.
  void hydrateServerSessions();
}

function saveThreads() {
  if (isAgentConfigured()) return; // Production history is sealed, never plaintext on disk.
  try {
    localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
  } catch (_e) { /* quota / disabled storage — keep threads in-memory only */ }
}

// A session can only be sealed/unsealed when signed in AND a NIP-44 signer is
// present. Otherwise messages stay transient in memory, with a save warning.
function serverSessionsAvailable() {
  return isSessionLive()
    && typeof window !== 'undefined'
    && !!(window.nostr && window.nostr.nip44
      && typeof window.nostr.nip44.encrypt === 'function'
      && typeof window.nostr.nip44.decrypt === 'function'
      && typeof window.nostr.getPublicKey === 'function');
}

// Best-effort: pull the owner's sealed sessions and merge them into threads.
// Server is the durable, private-by-default store. A thread that fails to decrypt is treated as
// foreign/corrupt and skipped, never allowed to crash the dock.
async function hydrateServerSessions() {
  if (!serverSessionsAvailable()) return;
  const identity = historyIdentity();
  try {
    const sessions = await sessionLibrary.load();
    if (identity !== historyIdentity()) return;
    for (const session of sessions) {
      if (!session.threadKey || session.locked || dirtyThreads.has(session.threadKey)) continue;
      threads[session.threadKey] = trimThread(session.messages, THREAD_CAP);
      threadMetadata[session.threadKey] = session.metadata;
    }
    if (logEl && Array.isArray(threads[activeKey])) renderLog();
  } catch (_e) { /* best-effort hydration */ }
}

// Best-effort: seal the current thread and write it to the server. A greeting-
// only thread (no user turn) is not persisted, so merely visiting a page does
// not mint empty sessions. Seal/network failures never break the dock.
async function persistServerSession(key) {
  const identity = historyIdentity();
  if (!serverSessionsAvailable()) {
    if (isAgentConfigured() && threads[key]?.some(m => m.who === 'user')) {
      persistenceError = 'History is not saved yet. Connect your signer and keep this tab open.';
      renderSaveStatus();
    }
    return;
  }
  if (!Array.isArray(threads[key])) return;
  if (!threads[key].some((m) => m && m.who === 'user')) return;
  try {
    const record = sessionLibrary.rows().find(r => r.id === sessionIdFor(key));
    await sessionLibrary.save(key, threads[key].slice(), record ? undefined : threadMetadata[key]);
    if (identity !== historyIdentity()) return;
    persistenceError = '';
  } catch (e) { if (identity !== historyIdentity()) return; persistenceError = e.message; }
  renderSaveStatus();
}

function renderSaveStatus() {
  const status = dockEl?.querySelector('.chat-save-status');
  if (!status) return;
  status.hidden = !persistenceError;
  status.replaceChildren();
  if (!persistenceError) return;
  status.append(document.createTextNode(persistenceError + ' '));
  const retry = document.createElement('button');
  retry.type = 'button'; retry.textContent = 'Retry saving';
  retry.addEventListener('click', () => void persistServerSession(activeKey));
  status.append(retry);
}

function renderLog() {
  if (!logEl || !sendBtn) return;
  sendBtn.disabled = thinking || loadingHistory;
  sendBtn.textContent = thinking ? 'Waiting…' : 'Send';
  sendBtn.setAttribute('aria-busy', String(thinking));
  updatePlaceholder();
  logEl.innerHTML = '';
  for (const m of currentMessages()) {
    const el = document.createElement('div');
    el.className = 'chat-msg ' + m.who;
    el.innerHTML = `<div class="bubble"></div>`;
    const bubble = el.querySelector('.bubble');
    bubble.textContent = m.text;
    if (m.timingText) {
      const detail = document.createElement('details');
      detail.className = 'chat-timing';
      detail.dataset.testid = 'chat-timing';
      detail.title = 'Measured by your agent, including failed provider attempts. Total also includes preparation and completion work.';
      const summary = document.createElement('summary');
      summary.textContent = m.timingText.split(' · ').slice(0, 2).join(' · ') + ' · Timing details';
      const breakdown = document.createElement('div');
      breakdown.textContent = m.timingText;
      detail.append(summary, breakdown);
      el.appendChild(detail);
    }
    if (m.action === 'topup') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-topup primary';
      btn.textContent = 'Top Up';
      btn.addEventListener('click', goToTopUp);
      bubble.appendChild(btn);
    }
    logEl.appendChild(el);
  }
  if (thinking && preview?.key === activeKey && preview.token === getStoredToken()) {
    if (preview.text) {
      const partial = document.createElement('div');
      partial.className = 'chat-msg ai chat-preview';
      partial.dataset.testid = 'chat-live-reply';
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = preview.text;
      partial.appendChild(bubble);
      logEl.appendChild(partial);
    }
    const t = document.createElement('div');
    t.className = 'chat-thinking';
    t.dataset.testid = 'chat-stream-status';
    t.setAttribute('role', 'status');
    t.textContent = previewStatus();
    logEl.appendChild(t);
  }
  logEl.scrollTop = logEl.scrollHeight;
}

function setExpanded(v) {
  expanded = v;
  dockEl.classList.toggle('expanded', expanded);
  dockEl.classList.toggle('collapsed', !expanded);
  toggleEl.textContent = expanded ? '▼' : '▲';
  reserveSpace();
  if (expanded) setTimeout(() => { logEl.scrollTop = logEl.scrollHeight; reserveSpace(); }, 200);
}

async function send() {
  const text = (inputEl.value || '').trim();
  if ((!text && pending.length === 0) || thinking) return;
  // Pin the turn to the thread it was sent from, so an AI reply that arrives
  // after the user has navigated to another page still lands in the right
  // conversation rather than the newly-active one.
  const turnKey = activeKey;
  // FE-02: snapshot the session identity so a reply that returns after a sign-out
  // or owner change is dropped rather than written into a different owner's
  // thread. The token is the complete identity (HMAC-bound to the npub).
  const turnToken = getStoredToken();
  if (loadingHistory) return;
  const turnContext = buildContext();
  if (serverSessionsAvailable() && !sessionLibrary.status().loaded) {
    loadingHistory = true;
    renderLog();
    await hydrateServerSessions();
    loadingHistory = false;
    if (turnToken !== getStoredToken() || turnKey !== activeKey) { renderLog(); return; }
    const stored = sessionLibrary.rows().find(r => r.id === sessionIdFor(turnKey));
    if (stored?.locked || sessionLibrary.status().error) {
      persistenceError = 'History could not be opened safely. Reload or check your signer before continuing.';
      renderSaveStatus(); renderLog(); return;
    }
  }
  const generation = ++turnGeneration;
  // Attachments go once; history keeps only their names (ADR §6).
  const sending = pending;
  // Earlier exchanges of this conversation, taken before this turn is added.
  const history = buildHistory(threads[turnKey]);
  pending = []; attachError = ''; renderChips();
  push('user', [text, attachedLine(sending)].filter(Boolean).join('\n'));
  inputEl.value = '';
  autosize();
  if (!expanded) setExpanded(true);

  thinking = true;
  preview = { key: turnKey, token: turnToken, text: '', phase: 'Preparing', timingText: '', started: performance.now() };
  previewClock = setInterval(schedulePreviewPaint, 1000);
  renderLog();
  const reply = await getReply(text, turnContext, toPayload(sending), history, event => {
    if (generation !== turnGeneration || turnToken !== getStoredToken()) return;
    if (event.type === 'reset') { preview.text = ''; preview.phase = 'Waiting for model'; }
    if (event.type === 'phase') preview.phase = phaseLabel(event.phase);
    if (event.type === 'delta' && typeof event.delta === 'string') preview.text += event.delta;
    if (event.timings) preview.timingText = timingLabel(event.timings);
    // Coalesce token bursts to at most 20 paints/second.
    schedulePreviewPaint();
  });
  if (generation !== turnGeneration) return;
  const timingText = preview?.timingText;
  clearInterval(previewClock);
  previewClock = null;
  clearTimeout(previewPaint);
  previewPaint = null;
  preview = null;
  thinking = false;
  // The operator signed out (or a different owner signed in) while the agent was
  // answering. The reply belongs to a superseded session — drop it. The
  // session-changed handler already reset in-memory threads, so re-pushing here
  // would resurrect a previous owner's conversation in a shared browser.
  if (turnToken !== getStoredToken()) return;
  if (reply && typeof reply === 'object') pushTo(turnKey, 'ai', reply.text, reply.action, timingText, reply.ok);
  else pushTo(turnKey, 'ai', reply, undefined, timingText);
}

// Append to a specific thread; only re-render when it is the visible one. An
// optional `action` tags the message so renderLog can attach an affordance
// (e.g. a "Top Up" button for an insufficient-funds reply).
// `ok` marks a real AI answer, the only kind sent back as history.
function pushTo(key, who, text, action, timingText, ok) {
  if (!Array.isArray(threads[key])) threads[key] = [];
  threads[key].push({ who, text, at: Date.now(), ...(action ? { action } : {}), ...(timingText ? { timingText } : {}), ...(ok ? { ok: true } : {}) });
  threads[key] = trimThread(threads[key], THREAD_CAP);
  if (who === 'user') dirtyThreads.add(key);
  saveThreads();
  void persistServerSession(key);
  if (key === activeKey) renderLog();
}

/**
 * Are canned mock replies permitted in this build?
 *
 * ONLY for the agent-less demo build (no VITE_AGENT_URL, no same-origin agent).
 * Once an agent is configured this is a production install, and fabricating a
 * plausible-looking reply there is actively harmful: the operator cannot tell a
 * canned string from their bot's real answer, and a silent mock masks a real
 * outage. Pure + exported so the invariant is unit-tested.
 * @returns {boolean}
 */
export function mockRepliesAllowed() {
  return !isAgentConfigured();
}

/**
 * Map a failed agent chat result to an operator-facing sentence, keyed off the
 * agent's structured `code` (agent/lib/provider-errors.mjs) with a graceful
 * degradation to the sanitised reason string. Never fabricates an assistant
 * answer — this is always presented as an error, not a reply.
 * Pure + exported for tests.
 * @param {any} result agent.chat() result
 * @returns {string}
 */
export function chatErrorMessage(result) {
  const code = result && typeof result.code === 'string' ? result.code : null;
  switch (code) {
    case 'upstream_timeout':
      return 'The model provider timed out and the local fallback did not answer either. Nothing was charged for an unanswered turn. Try again in a moment.';
    case 'upstream_html':
      return 'The model provider returned an error page instead of a response (usually a temporary edge/proxy fault). Try again shortly.';
    case 'upstream_5xx':
      return 'The model provider is returning server errors right now, and the local fallback was unavailable. Try again shortly.';
    case 'upstream_empty':
      return 'The model returned an empty response. Try rephrasing, or try again in a moment.';
    case 'network':
      return 'Could not reach the model provider or the local fallback. Check the agent’s connectivity and try again.';
    case 'provider_disabled':
      return 'No model provider is available: Routstr failed and no local Ollama model is enabled. Enable a local model or restore Routstr access.';
    case 'bad_request':
      return 'The agent rejected that request as malformed. This is a bug worth reporting rather than a provider outage.';
    case 'no_vision_model':
      return "Your chat model can't read images. Choose one that can on the Routstr page, or send the message without the image.";
    case 'bad_attachment':
      return `The agent refused an attachment: ${result && typeof result.reason === 'string' ? result.reason : 'unsupported file'}.`;
    case 'budget_exhausted':
      return 'That turn ran out of time before any model could answer, so it was stopped rather than left hanging. Nothing was charged. Try again, or raise the agent’s turn budget (model_router.total_budget_ms).';
    case 'client_timeout':
      return 'Your agent did not respond in time, so this turn was abandoned here in the browser. It may still be working — wait a moment before retrying.';
    default:
      break;
  }
  if (result && result.offline) {
    return 'Your agent is unreachable, so this turn could not be routed. No canned reply is served in a production build — reconnect the agent and try again.';
  }
  const reason = result && typeof result.reason === 'string' && result.reason.trim() ? result.reason.trim() : 'unknown error';
  return `That turn could not be completed: ${reason}`;
}

/**
 * Route the user turn to the live agent (POST /api/chat). The agent is used only
 * when we have a session token — agent.js drops the request if the token is
 * missing or expired. Canned replies are served ONLY on the agent-less demo
 * build; a production build reports a structured error instead of a fake answer.
 */
/**
 * Honest provenance when Routstr moved to another provider or model this turn
 * (docs/adr-routstr-provider-fallback.md §4). Plain text only.
 */
export function routstrFallbackNote(fb) {
  if (!fb || typeof fb !== 'object') return '';
  const t = v => String(v ?? '').replace(/[^A-Za-z0-9 ._:/-]/g, '').slice(0, 60);
  const via = fb.provider ? ` via ${t(fb.provider)}` : '';
  const what = fb.from_model && fb.from_model !== fb.model
    ? `${t(fb.from_model)} was unavailable`
    : `${t(fb.from_provider) || 'the first provider'} was unavailable`;
  return `\n\n_(answered by ${t(fb.model)}${via} — ${what})_`;
}

async function getReply(text, ctx, attachments, history, onEvent) {
  if (isSessionLive()) {
    const r = await agentChat({ message: text, context: ctx, attachments, history, onEvent });
    if (r.ok && r.data?.reply) {
      // OWNER-UI-3: when the agent wrote to the shared store this turn (created/
      // updated a milestone or todo), reconcile the browser cache so the project
      // panels re-render live against the server's freshest document.
      if (Array.isArray(r.data.store_writes) && r.data.store_writes.length > 0) {
        void hydrateFromServer();
      }
      // Be honest when the paid provider failed and the free local model answered.
      const fellBack = r.data.fell_back_from;
      const text = fellBack
        ? `${r.data.reply}\n\n_(answered by the local ${r.data.model || 'fallback'} model — ${fellBack} was unavailable)_`
        : r.data.reply + routstrFallbackNote(r.data.routstr_fallback);
      return { text, ok: true };
    }
    // Insufficient funds is a recoverable, user-actionable state — surface a
    // clear message plus a Top Up path.
    if (isInsufficientFundsReply(r)) {
      return { text: 'You have insufficient funds to route this request. Top up your wallet to keep chatting.', action: 'topup' };
    }
    return chatErrorMessage(r);
  }
  // Signed out. The demo build shows the canned shell; a production build asks
  // the visitor to sign in rather than pretending to be the bot.
  if (mockRepliesAllowed()) return mockReply(text, ctx);
  return 'Sign in with your Nostr signer to route this through your agent. Continuum does not answer with canned replies in a live install.';
}

// Navigate to the Routstr page and ask it to focus the top-up/receive form.
// The sessionStorage flag is best-effort — navigation still happens if storage
// is unavailable; the page just won't auto-open the receive section.
function goToTopUp() {
  try { sessionStorage.setItem(ROUTSTR_FOCUS_TOPUP_KEY, '1'); } catch (_e) {}
  if (typeof window !== 'undefined') window.location.hash = '#/routstr';
}

/**
 * Mock reply — canned demo-shell copy. Reachable ONLY on the agent-less demo
 * build for a signed-out visitor (see mockRepliesAllowed). Never served as a
 * substitute for a failed live agent turn.
 */
function mockReply(text, ctx) {
  const q = text.toLowerCase();
  const canned = pickCanned(q, ctx);
  return new Promise((resolve) => {
    const delay = 500 + Math.floor(Math.random() * 600);
    setTimeout(() => resolve(canned), delay);
  });
}

function pickCanned(q, ctx) {
  if (q.includes('help') || q.includes('what can')) {
    return `I'm your project engine. I can help with:
• planning milestones and next actions on ${ctx.label}
• listing todos / adding new ones
• summarising sessions
• browsing marketplace tasks tagged for ${ctx.label}
• picking a model on Routstr (default: DeepSeek Chat)
This is a mock shell — real calls light up once Routstr is connected.`;
  }
  if (q.includes('milestone') || q.includes('roadmap')) {
    return `${ctx.label} has 5 milestones in the current plan. M1–M2 are done, M3 is active. Open the Project home page (left menu → Projects → click a card) to see the full ladder.`;
  }
  if (q.includes('todo') || q.includes('task')) {
    return `Open the project home to see the todo list — you can toggle items and add new ones. To publish an AI-work task, drop it on the Marketplace (left menu).`;
  }
  if (q.includes('routstr') || q.includes('model') || q.includes('deepseek')) {
    return `Routstr page is under the Routstr tab. Default model is DeepSeek Chat (6 sats / 1k tokens). Pay-per-request via Cashu — connect a wallet to enable.`;
  }
  if (q.includes('marketplace') || q.includes('bounty')) {
    return `Marketplace lists open AI-work tasks. Your Quest + Continuum tasks are highlighted in amber so you can see what belongs to your projects vs. the wider network.`;
  }
  if (q.includes('new project') || q.includes('add repo') || q.includes('github')) {
    return `Projects → “New Project” lets you paste a GitHub URL (github.com/user/repo) or an ngit remote (ngit://…). Names auto-slug to a project id.`;
  }
  return `(mock) noted for ${ctx.label}: “${q.slice(0, 120)}”. I'd normally route this to DeepSeek Chat via Routstr — wire a Cashu-loaded endpoint on the Routstr page to switch on live replies.`;
}

export function toggleChat() { setExpanded(!expanded); }

/** Move the same live composer, never create a second payment/chat pipeline. */
export function releaseChatWorkspace() {
  openGeneration++;
  if (!dockEl || !chatRoot) return;
  chatRoot.appendChild(dockEl);
  inlineChat = false;
  dockEl.classList.remove('workspace-chat');
  document.getElementById('main-content')?.classList.remove('workspace-main');
  reserveSpace();
}

export function attachChatWorkspace(host) {
  if (!dockEl || !host) return;
  host.appendChild(dockEl);
  inlineChat = true;
  dockEl.classList.add('workspace-chat');
  document.getElementById('main-content')?.classList.add('workspace-main');
  setExpanded(true);
  updatePlaceholder();
}

export function newConversation(project = null) {
  const id = 'session-' + crypto.randomUUID();
  const key = id;
  threadMetadata[key] = { title: '', pinned: false, project };
  threads[key] = [];
  return id;
}

export async function openConversation(id, project = null) {
  const opening = ++openGeneration;
  const identity = historyIdentity();
  const key = Object.keys(threads).find(k => sessionIdFor(k) === id);
  if (key) {
    explicitThread = key;
  } else {
    loadingHistory = true;
    renderLog();
    await hydrateServerSessions();
    if (identity !== historyIdentity() || opening !== openGeneration) { loadingHistory = false; return false; }
    const record = sessionLibrary.rows().find(r => r.id === id);
    loadingHistory = false;
    if (!record?.threadKey || record.locked) { renderLog(); return false; }
    explicitThread = record.threadKey;
  }
  threadMetadata[explicitThread] ||= { title: '', pinned: false, project };
  context = { label: project || 'Conversation', where: project ? 'project:' + project : 'chat' };
  syncActiveThread();
  setExpanded(true);
  return true;
}

export function forgetConversation(record) {
  if (record?.threadKey) { delete threads[record.threadKey]; delete threadMetadata[record.threadKey]; dirtyThreads.delete(record.threadKey); }
}

/**
 * Prefill the dock with a prepared turn WITHOUT sending it. Used by the board's
 * "Ask Continuum to work on this task" action: the operator reviews the drafted
 * prompt and hits Send themselves, because every agent turn spends sats. This
 * only prepares the input — it never calls send(). No-op if the dock isn't
 * mounted yet.
 */
export function compose(text) {
  if (!inputEl) return;
  syncActiveThread();
  inputEl.value = text;
  autosize();
  setExpanded(true);
  inputEl.focus();
}
