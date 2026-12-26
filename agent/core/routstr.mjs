/**
 * Routstr client — OpenAI-compatible model layer, paid per request in Cashu.
 *
 * Flow per request:
 *   1. Pick the model from cfg.routstr.models[skill]. Default "chat" if unknown.
 *   2. Ask wallet.send(estimated_sats) for a Cashu token.
 *   3. POST to `${endpoint}/v1/chat/completions` with:
 *        X-Cashu: <cashuA v3 token>  (Routstr's per-request stateless payment
 *                                     header — see docs.routstr.com/api/overview.
 *                                     Must be v3/cashuA: Routstr's melt step
 *                                     crashes on v4/cashuB → Cloudflare 520.)
 *      body: { model, messages, max_tokens, stream: true }
 *   4. Parse the text/event-stream response: accumulate choices[].delta.content
 *      across the SSE `data:` chunks into a single reply string, stopping at the
 *      `data: [DONE]` terminator.
 *   5. Reclaim change: Routstr returns the unused sats as a Cashu token in the
 *      `X-Cashu` (or legacy `X-Cashu-Refund`) response header. We receive() it
 *      straight back into the wallet so the balance only loses what the request
 *      actually cost.
 *   6. Log to cost log. Return content + usage (sats_spent net of the refund).
 *
 * Retryable failures may try another catalog provider within the turn budget.
 * Every attempt gets a fresh token; a dispatched token is NEVER rolled back.
 *
 * We stream (stream: true) because Routstr's NON-streaming path returns a
 * Cloudflare 520 for every model — the melt succeeds but the response builder
 * crashes. Streaming returns a real SSE reply (HTTP 200). Emit visible deltas
 * while accumulating the authoritative result. Payment remains committed at
 * dispatch; previews do not change refund or rollback semantics.
 */

import { appendFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, join } from 'node:path';
import { agentRoot } from './config.mjs';
import { measure } from '../lib/chat-stream.mjs';
import { createRoutstrPayment } from './routstr-payment.mjs';
import { isQuarantined } from './provider-quarantine.mjs';
import { validModelId } from './chat-model-settings.mjs';
import { messagesHaveImages } from '../lib/chat-attachments.mjs';
import { createProviderHealth, isProviderFault } from './provider-health.mjs';
import { routeMemory, readMinimum } from './routstr-route-memory.mjs';
import { mintsOverlap } from '../lib/mint-url.mjs';
import {
  ERROR_CODES, isRetryableCode, classifyHttpFailure, classifyThrownError, providerFailure, looksLikeHtml,
} from '../lib/provider-errors.mjs';
import {
  createBudget, sliceForProvider, worthAttempting, describeBudget,
} from '../lib/timeout-budget.mjs';
import {
  discoverProviders, fetchProviderCatalog, estimateSatsForModel, acceptsImages,
} from './routstr-discovery.mjs';

/** Wall-clock deadline for a chat completion when config doesn't set one. */
const DEFAULT_CHAT_TIMEOUT_MS = 45000;
const DEFAULT_FIRST_BYTE_MS = 30000;
const DEFAULT_IDLE_MS = 20000;
const REFUND_RETRY_MS = 2000;
// Kept back from the turn budget for the refund after a long stream.
const SETTLE_MARGIN_MS = 10000;
const positive = (v, d) => (Number.isFinite(v) && v > 0 ? v : d);

/** Pass a stream through unchanged, calling `onChunk` for every chunk. */
function watchActivity(body, onChunk) {
  if (!body || typeof body.pipeThrough !== 'function') return body;
  return body.pipeThrough(new TransformStream({ transform(chunk, c) { onChunk(); c.enqueue(chunk); } }));
}

/** Owner-facing phase of a failed attempt (ADR §4). Exported for tests. */
export function failureExplanation(kind, { firstByteMs = DEFAULT_FIRST_BYTE_MS, idleMs = DEFAULT_IDLE_MS } = {}) {
  const s = ms => Math.round(ms / 1000);
  switch (kind) {
    case 'upstream_timeout': return `The AI provider did not start replying within ${s(firstByteMs)} s.`;
    case 'upstream_stalled': return `The AI provider went quiet for ${s(idleMs)} s in the middle of its reply.`;
    case 'upstream_too_long': return 'The AI provider\'s reply ran past the turn limit.';
    case 'upstream_incomplete': return 'The AI provider did not complete its reply.';
    default: return 'The AI provider could not complete this request.';
  }
}

/**
 * Rough estimate — we don't have per-model pricing yet, so we allocate up to
 * cfg.routstr.limits.max_sats_per_request. If the provider charges less, the
 * change comes back in the response body and we credit it (v2). For now we
 * over-allocate and rollback on failure only.
 */
function estimateSats(cfg, _skill) {
  return cfg.routstr.limits?.max_sats_per_request || 50;
}

/**
 * Read the refund Cashu token off a fetch Response. Routstr returns the change
 * from an over-payment in the `X-Cashu` response header; older builds used
 * `X-Cashu-Refund`. We check both. Tolerates a real Headers object (has .get)
 * and a plain-object header bag (test doubles). Returns a trimmed non-empty
 * string or null.
 */
function readRefundHeader(res) {
  const headers = res?.headers;
  if (!headers) return null;
  // A real Headers object is case-insensitive; a plain-object / Map bag (test
  // doubles) is not, so we probe each canonical casing explicitly.
  const candidates = ['x-cashu-refund', 'X-Cashu-Refund', 'x-cashu', 'X-Cashu'];
  const pick = (name) => {
    if (typeof headers.get === 'function') return headers.get(name);
    if (typeof headers === 'object') return headers[name];
    return null;
  };
  let raw = null;
  for (const name of candidates) {
    raw = pick(name);
    if (typeof raw === 'string' && raw.trim().length > 0) return raw.trim();
  }
  return null;
}

/**
 * Parse a text/event-stream chat-completions body. Reads each SSE `data:` line,
 * JSON-parses the chunk, and accumulates choices[0].delta.content into a single
 * reply string. Stops at the `data: [DONE]` terminator. A trailing chunk may
 * carry `usage`; we surface it when present. Non-JSON or non-data lines (event:,
 * comments, blank keep-alives, a Cloudflare HTML error body) are skipped, so a
 * garbage 200 body simply yields empty content.
 */
export function parseSSE(body) {
  let content = '';
  let usage = null;
  if (typeof body !== 'string') return { content, usage };
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) continue;
    const data = line.slice(5).trim();
    if (data === '' || data === '[DONE]') {
      if (data === '[DONE]') break;
      continue;
    }
    let chunk;
    try { chunk = JSON.parse(data); } catch { continue; }
    const delta = chunk.choices?.[0]?.delta;
    if (delta && typeof delta.content === 'string') content += delta.content;
    if (chunk.usage) usage = chunk.usage;
  }
  return { content, usage };
}

/**
 * Consume an OpenAI-compatible SSE body without buffering the completion.
 * `onDelta` is best-effort UI progress only; the returned content remains the
 * authoritative completion used for refunds, actions and persistence.
 */
export async function consumeSSE(stream, { onDelta, onTrace, now = Date.now, started = now(), completionGraceMs = 100 } = {}) {
  if (!stream || typeof stream.getReader !== 'function') return { content: '', usage: null, first_token_ms: null };
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let pending = '';
  let content = '';
  let usage = null;
  let firstTokenMs = null;
  let finished = false;
  let bytes = 0;
  let transportChunks = 0;
  let contentEvents = 0;
  let firstChunkMs = null;
  let lastTokenMs = null;

  const consumeLine = (rawLine) => {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) return false;
    const data = line.slice(5).trim();
    if (!data) return false;
    if (data === '[DONE]') { finished = true; return true; }
    let chunk;
    try { chunk = JSON.parse(data); } catch { throw new Error('malformed completion stream'); }
    if (chunk.error) throw new Error('upstream completion stream failed');
    if (chunk.choices?.[0]?.finish_reason) finished = true;
    const delta = chunk.choices?.[0]?.delta?.content;
    if (typeof delta === 'string' && delta.length > 0) {
      if (firstTokenMs === null) firstTokenMs = Math.max(0, now() - started);
      lastTokenMs = Math.max(0, now() - started);
      contentEvents += 1;
      content += delta;
      if (typeof onDelta === 'function') {
        try { onDelta(delta); } catch { /* UI observers never alter payment handling. */ }
      }
    }
    if (chunk.usage) usage = chunk.usage;
    return false;
  };

  let done = false;
  let tailDeadline = null;
  let tailExpired = false;
  try {
    while (!done) {
      // finish_reason is the provider's terminal answer marker. Some proxies
      // leave the socket open or omit [DONE]. Allow a short tail for usage, not
      // the entire paid inference deadline. Partial answers never use this path.
      let tailTimer;
      let part;
      try {
        if (finished && tailDeadline === null) tailDeadline = Date.now() + completionGraceMs;
        part = finished ? await Promise.race([
          reader.read(),
          new Promise(resolve => { tailTimer = setTimeout(() => {
            tailExpired = true; resolve({ done: true });
          }, Math.max(0, tailDeadline - Date.now())); }),
        ]) : await reader.read();
      } finally { clearTimeout(tailTimer); }
      if (tailExpired) break;
      bytes += part.value?.byteLength || 0;
      if (part.value?.byteLength) {
        transportChunks += 1;
        if (firstChunkMs === null) firstChunkMs = Math.max(0, now() - started);
      }
      if (bytes > 2 * 1024 * 1024) throw new Error('completion stream exceeds limit');
      pending += decoder.decode(part.value || new Uint8Array(), { stream: !part.done });
      const lines = pending.split(/\r?\n/);
      pending = lines.pop() || '';
      for (const line of lines) {
        if (consumeLine(line)) { done = true; break; }
      }
      if (part.done) break;
    }
    if (pending && !done && !tailExpired) consumeLine(pending);
    if (!finished) throw new Error('incomplete completion stream');
  } finally {
    try { onTrace?.({
      transport_chunks: transportChunks, content_events: contentEvents,
      first_chunk_ms: firstChunkMs, first_content_ms: firstTokenMs,
      content_span_ms: firstTokenMs === null ? null : Math.max(0, lastTokenMs - firstTokenMs),
      completed: finished,
    }); } catch { /* Diagnostics never change inference/accounting. */ }
    try { await reader.cancel(); } catch {}
    reader.releaseLock();
  }
  return { content, usage, first_token_ms: firstTokenMs };
}

/**
 * Detect Routstr's `token_already_spent` rejection (HTTP 400). Routstr returns
 * { error: { message, type: "token_already_spent", code: "cashu_token_already_spent" } }.
 * We match on the structured code/type first, then fall back to a text probe.
 */
function isTokenAlreadySpent(status, body) {
  if (status !== 400) return false;
  try {
    const j = JSON.parse(body);
    const code = j?.error?.code || j?.code;
    const type = j?.error?.type || j?.type;
    if (code === 'cashu_token_already_spent' || type === 'token_already_spent') return true;
  } catch { /* fall through to text probe */ }
  return /token[_ ]already[_ ]spent/i.test(body || '');
}

/**
 * fetch() with a hard wall-clock timeout via AbortController. Used for the
 * best-effort refund reclaim so a hung Routstr can't stall the caller.
 */
function fetchWithTimeout(url, opts, ms) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms);
  return fetch(url, { ...opts, signal: ac.signal }).finally(() => clearTimeout(timer));
}

/**
 * Env-gated 520-diagnosis probe (OFF by default; set ROUTSTR_DEBUG=1 to enable).
 * Logs ONLY non-sensitive metadata: HTTP status, Cloudflare cf-ray, whether a
 * refund header rode back, the token PREFIX (e.g. "cashuA"/"cashuB", never the
 * full token), the response content-type, byte length, and a SHA-256 fingerprint
 * of the body (A24). NEVER logs the raw body, the full token, proofs, or message
 * contents — truncation is not redaction, so no upstream content is echoed.
 */
export function debugProbe(log, res, body, token) {
  if (process.env.ROUTSTR_DEBUG !== '1') return;
  let cfRay = null;
  let contentType = null;
  const h = res?.headers;
  if (h && typeof h.get === 'function') {
    cfRay = h.get('cf-ray') ?? h.get('CF-Ray');
    contentType = h.get('content-type');
  } else if (h && typeof h === 'object') {
    cfRay = h['cf-ray'] ?? h['CF-Ray'];
    contentType = h['content-type'];
  }
  const text = typeof body === 'string' ? body : '';
  const bodySha = text ? createHash('sha256').update(text).digest('hex').slice(0, 16) : 'none';
  log.info(`[routstr:debug] status=${res?.status} cf-ray=${cfRay || 'none'} ` +
    `refund_hdr=${readRefundHeader(res) ? 'yes' : 'no'} ` +
    `token_prefix=${typeof token === 'string' ? token.slice(0, 7) : 'n/a'} ` +
    `content_type=${contentType || 'none'} body_bytes=${Buffer.byteLength(text)} body_sha256=${bodySha}`);
}

function modelForSkill(cfg, skill) {
  const explicit = cfg.routstr.models?.[skill];
  if (explicit) return explicit;
  return cfg.routstr.models?.chat || 'auto';
}

function fallbackLadder(cfg, skill) {
  if (!cfg.routstr.fallback?.enabled) return null;
  const ladder = cfg.routstr.fallback?.[skill] ?? (skill === 'chat' ? null : cfg.routstr.fallback?.chat);
  return Array.isArray(ladder) && ladder.length > 0 ? ladder : null;
}

/** A short plain-text label (no markup, no control characters). */
function plainLabel(v) {
  return String(v ?? '').replace(/^https?:\/\//, '').replace(/[^A-Za-z0-9 ._:/-]/g, '').trim().slice(0, 60) || 'unknown';
}

/** Most paid attempts one turn may make across providers and fallback models. */
const MAX_TURN_ATTEMPTS = 6;

async function appendCostLog(cfg, entry) {
  const path = resolve(agentRoot(), cfg.logging?.cost_log || 'memory/costs.jsonl');
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  await appendFile(path, JSON.stringify(entry) + '\n', { mode: 0o600 });
}

export function createRoutstr(cfg, wallet, log, deps = {}) {
  // Explicit operator choice. Existing installs retain X-Cashu until rollout.
  const bearerPayments = cfg.routstr.payment_mode === 'ephemeral_bearer'
    ? createRoutstrPayment(cfg, wallet, deps.payment || {}) : null;
  // Injectable clock so the turn-budget boundary is deterministic in tests.
  // model-router threads its clock the same way; a direct routstr.chat() call
  // was the one path still using the real wall clock, which made the
  // budget-at-min-slice test racy (a few ms of real elapsed time shaved the
  // remaining budget below MIN_PROVIDER_SLICE_MS).
  const now = typeof deps.now === 'function' ? deps.now : Date.now;
  const maxTokens = cfg.routstr.limits?.max_tokens_out || 2048;
  // Without a deadline a hung Routstr edge holds the chat request open forever
  // and the operator sees a spinner instead of the local-model fallback.
  const chatTimeoutMs = cfg.routstr.limits?.timeout_ms || DEFAULT_CHAT_TIMEOUT_MS;
  // Bearer streams (docs/adr-routstr-turns-dont-hang.md §1).
  const firstByteLimitMs = positive(cfg.routstr.limits?.first_byte_ms, DEFAULT_FIRST_BYTE_MS);
  const idleLimitMs = positive(cfg.routstr.limits?.idle_ms, DEFAULT_IDLE_MS);
  const watchdogTickMs = positive(deps.watchdogTickMs, 1000);
  const refundRetryMs = deps.refundRetryMs ?? REFUND_RETRY_MS;
  // Slow providers rest for a while (ADR §2).
  const health = deps.health || createProviderHealth({ now });
  const routes = routeMemory(resolve(agentRoot(), dirname(cfg.logging?.cost_log || 'memory/costs.jsonl'), 'chat-route.json'),now);

  // Routstr Core v0.1.0 (RIP-03): providers are discovered, not hard-coded.
  // Deterministic bootstrap endpoints lead (explicit `providers`, then
  // `discovery.bootstrap_endpoints`, then the legacy single `endpoint`); live
  // Nostr kind-38421 announcements are merged in. `endpoint` is kept only for
  // backwards compatibility and as an offline fallback.
  const discovery = cfg.routstr.discovery || {};
  const legacyEndpoint = typeof cfg.routstr.endpoint === 'string'
    ? cfg.routstr.endpoint.replace(/\/$/, '')
    : null;
  const bootstrap = [];
  for (const b of [
    ...(Array.isArray(cfg.routstr.providers) ? cfg.routstr.providers : []),
    ...(Array.isArray(discovery.bootstrap_endpoints) ? discovery.bootstrap_endpoints : []),
    ...(legacyEndpoint ? [legacyEndpoint] : []),
  ]) {
    if (typeof b === 'string' && b.trim() && !bootstrap.includes(b)) bootstrap.push(b.trim());
  }
  const relays = Array.isArray(discovery.relays) && discovery.relays.length ? discovery.relays : undefined;

  // Refresh ahead of expiry in production. Fresh entries remain usable during
  // background work; expired prices are never silently treated as fresh.
  let catalog = [];
  let catalogAt = 0;
  let catalogPromise = null;
  let lastAttemptAt = null;
  let lastRefreshMs = null;
  let background = false;
  let refreshTimer = null;
  const cacheNow = deps.cacheNow || Date.now;
  const schedule = deps.setTimeout || setTimeout;
  const cancel = deps.clearTimeout || clearTimeout;
  const configuredRefresh = discovery.refresh_minutes ?? 10;
  const refreshMs = Number.isFinite(configuredRefresh) && configuredRefresh > 0
    ? Math.max(60000, configuredRefresh * 60000) : 600000;
  const fresh = () => catalog.length > 0 && cacheNow() - catalogAt < refreshMs;

  function discoveryStatus() {
    return {
      ready: fresh(), refreshing: catalogPromise !== null,
      age_ms: catalog.length ? Math.max(0, cacheNow() - catalogAt) : null,
      refresh_ms: lastRefreshMs,
      providers: catalog.length,
      models: catalog.reduce((n, p) => n + p.models.length, 0),
    };
  }

  async function ensureCatalog({ force = false } = {}) {
    if (!force && fresh()) return catalog;
    if (catalogPromise) return catalogPromise;
    // Negative caching prevents offline bursts from repeatedly probing relays.
    if (!force && lastAttemptAt !== null && cacheNow() - lastAttemptAt < 10000) return [];
    lastAttemptAt = cacheNow();
    catalogPromise = (async () => {
      try {
        let providers;
        if (discovery.enabled === false) {
          providers = bootstrap.map((u) => ({ baseUrl: u, name: u, npub: null }));
        } else {
          providers = await (deps.discoverProviders || discoverProviders)({
            bootstrapEndpoints: bootstrap,
            relays,
            timeoutMs: discovery.timeout_ms,
            pool: deps.pool,
          });
        }
        const fetched = await (deps.fetchCatalog || fetchProviderCatalog)(providers, {
          timeoutMs: discovery.catalog_timeout_ms,
          fetchFn: deps.fetchFn || fetch,
          preferredModelIds: [deps.getChatModel?.(), cfg.routstr.models?.chat, 'deepseek-v4-flash'].filter(Boolean),
        });
        const next = fetched.filter((e) => Array.isArray(e.models) && e.models.length > 0);
        // A failed/empty early refresh must not destroy a still-valid catalogue.
        // Do not renew its timestamp: expired data remains unusable for pricing.
        if (next.length) { catalog = next; catalogAt = cacheNow(); }
        const modelCount = catalog.reduce((n, p) => n + p.models.length, 0);
        if (catalog.length) {
          log.info(`[routstr] discovery: ${catalog.length} reachable provider(s), ${modelCount} model(s)`);
        } else {
          log.warn('[routstr] discovery: no reachable providers');
        }
      } catch (e) {
        log.warn(`[routstr] discovery failed: ${e.message}`);
      } finally {
        lastRefreshMs = Math.max(0, cacheNow() - lastAttemptAt);
        catalogPromise = null;
      }
      return fresh() ? catalog : [];
    })();
    return catalogPromise;
  }

  function armRefresh() {
    if (!background) return;
    // Refresh while prices are still valid, leaving time for slow discovery.
    const delay = fresh()
      ? Math.max(10000, catalogAt + refreshMs * 0.75 - cacheNow())
      : 30000;
    refreshTimer = schedule(() => {
      refreshTimer = null;
      if (background) void ensureCatalog({ force: true }).finally(armRefresh);
    }, delay);
    refreshTimer?.unref?.();
  }

  function startDiscovery() {
    if (background) return catalogPromise || Promise.resolve(fresh() ? catalog : []);
    background = true;
    const warming = ensureCatalog();
    void warming.finally(armRefresh);
    return warming;
  }

  function stopDiscovery() {
    background = false;
    if (refreshTimer !== null) cancel(refreshTimer);
    refreshTimer = null;
  }

  /**
   * Best-effort refund reclaim for a payment token whose change we may have
   * lost. Called when the request was dispatched but no X-Cashu-Refund came
   * back (network drop, 5xx/520, non-JSON body). Asks Routstr to refund the
   * original payment token; if it hands back a Cashu token, we claim it through
   * wallet.receive (a real mint swap). Any failure is swallowed — and crucially
   * we NEVER re-add the original payment token to spendable balance, since after
   * dispatch it is spent/unknown.
   */
  async function tryRefundReclaim(baseUrl, paymentToken) {
    if (!paymentToken) return;
    let res, body;
    try {
      res = await fetchWithTimeout(`${baseUrl}/v1/balance/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Cashu': paymentToken },
      }, 10000);
      body = await res.text();
    } catch (e) {
      log.warn(`[routstr] refund reclaim request failed: ${e.message}`);
      return;
    }
    if (!res.ok) {
      log.warn(`[routstr] refund reclaim http ${res.status}`);
      return;
    }
    // The refunded token may ride in the X-Cashu-Refund header or a JSON body.
    let refundToken = readRefundHeader(res);
    if (!refundToken) {
      try {
        const j = JSON.parse(body);
        const t = j?.token || j?.cashu || j?.refund;
        refundToken = typeof t === 'string' && t.trim() ? t.trim() : null;
      } catch { /* no token in body */ }
    }
    if (!refundToken) {
      log.info('[routstr] refund reclaim: nothing to reclaim');
      return;
    }
    try {
      const claim = await wallet.receive(refundToken);
      if (claim.ok) log.info(`[routstr] refund reclaim recovered ${claim.added_sats || 0} sats`);
      else log.warn(`[routstr] refund reclaim rejected: ${claim.reason}`);
    } catch (e) {
      log.warn(`[routstr] refund reclaim claim failed: ${e.message}`);
    }
  }

  async function callOnceAt(baseUrl, model, messages, sats, timeoutMs = chatTimeoutMs, allowRetry = true, hooks = {}) {
    if (isQuarantined(cfg, baseUrl)) return { ok: false, code: 'payment_recovery_required',
      reason: 'This provider is isolated by the owner. No payment was sent.', retryable: false };
    if (bearerPayments) return callBearerAt(baseUrl, model, messages, sats, timeoutMs, hooks);
    hooks.telemetry?.attempt('routstr');
    const send = await measure(hooks.telemetry, 'payment', () => wallet.send(sats, hooks.mints ? { mints: hooks.mints } : undefined));
    if (!send.ok) {
      // A dry / floor-blocked wallet is a payment-path failure: structured so the
      // router can downgrade to the free local model and the SPA can offer top-up.
      return {
        ok: false,
        code: send.code || (/insufficient balance across all mints/.test(send.reason || '') ? ERROR_CODES.INSUFFICIENT_FUNDS : 'wallet_funding_unavailable'),
        reason: `wallet: ${send.reason}`,
        retryable: true,
      };
    }

    // Retained for refund reclaim. NOT used to roll back into spendable balance.
    const paymentToken = send.token;
    const url = `${baseUrl}/v1/chat/completions`;
    const started = now();
    let res, body = '', streamed = null;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      res = await measure(hooks.telemetry, 'provider_wait', () => fetch(url, {
        method: 'POST',
        signal: ac.signal,
        headers: {
          'Content-Type': 'application/json',
          // Routstr's stateless per-request payment: the Cashu eCash token
          // rides in X-Cashu, NOT Authorization. Sending it as an Authorization
          // scheme yields http 401 "API key or Cashu token required".
          'X-Cashu': send.token,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: maxTokens,
          // Routstr's non-streaming path 520s for every model (the melt
          // succeeds, then the response builder crashes). Streaming returns a
          // real SSE reply, consumed incrementally below.
          stream: true,
        }),
      }));
      if (res.ok && res.body?.getReader) {
        const readStarted = now();
        let firstDelta = null;
        try {
          streamed = await consumeSSE(res.body, { onDelta: delta => {
            if (firstDelta === null) firstDelta = now();
            hooks.onDelta?.(delta);
          }, onTrace: trace => hooks.telemetry?.upstream(trace), now, started });
        } finally {
          hooks.telemetry?.add('provider_wait', (firstDelta ?? now()) - readStarted);
          if (firstDelta !== null) hooks.telemetry?.add('generation', now() - firstDelta);
        }
        body = streamed.content;
      } else {
        body = await res.text();
        debugProbe(log, res, body, send.token);
      }
    } catch (e) {
      // AFTER dispatch: the token is spent/unknown — NEVER roll it back into
      // spendable balance. Try to reclaim a lost refund instead.
      await measure(hooks.telemetry, 'settlement', () => tryRefundReclaim(baseUrl, paymentToken));
      return classifyThrownError(e, { timeoutMs, provider: 'routstr' });
    } finally {
      clearTimeout(timer);
    }

    if (!res.ok) {
      // AFTER dispatch: NEVER roll back.
      if (isTokenAlreadySpent(res.status, body)) {
        // The proofs we paid with were already spent (stale wallet state).
        // Quarantine them by exact identity and retry ONCE with fresh proofs.
        if (typeof send.markSpent === 'function') await send.markSpent();
        if (allowRetry) {
          log.warn('[routstr] token_already_spent — quarantined stale proofs, retrying once with fresh');
          return callOnceAt(baseUrl, model, messages, sats, timeoutMs, false, hooks);
        }
        return providerFailure(
          ERROR_CODES.TOKEN_ALREADY_SPENT,
          'routstr rejected the payment token as already spent',
          { status: res.status },
        );
      }
      // A 5xx/520 (or an HTML edge error page) likely dropped the X-Cashu-Refund
      // — attempt refund reclaim before reporting.
      if (res.status >= 500 || looksLikeHtml(body)) await measure(hooks.telemetry, 'settlement', () => tryRefundReclaim(baseUrl, paymentToken));
      // Structured + sanitised: the raw upstream body (often a Cloudflare HTML
      // page) is classified, never spliced into the client-visible reason.
      return classifyHttpFailure({ status: res.status, body, provider: 'routstr' });
    }

    // Keep a completed authoritative string for validation/persistence after
    // emitting preview deltas. Text-only response doubles retain compatibility.
    const { content, usage: streamUsage } = streamed
      ? { content: streamed.content, usage: streamed.usage }
      : parseSSE(body);
    if (!content) {
      // 200 with no usable SSE content. Two distinct cases, both retryable but
      // worth telling apart: a proxy served an HTML error page under a 200
      // status, or the stream really was empty. The token is already handed off
      // — do NOT roll back; try to reclaim any lost refund instead.
      await measure(hooks.telemetry, 'settlement', () => tryRefundReclaim(baseUrl, paymentToken));
      if (looksLikeHtml(body)) {
        return classifyHttpFailure({ status: res.status, body, provider: 'routstr' });
      }
      return providerFailure(
        ERROR_CODES.UPSTREAM_EMPTY,
        'routstr returned an empty completion stream',
        { status: res.status },
      );
    }

    const usage = streamUsage || {};
    const durationMs = now() - started;

    // Reclaim change. Routstr consumes only what the request cost and returns
    // the unused sats as a Cashu token in X-Cashu-Refund. We receive() it back
    // into the wallet so over-allocation isn't lost. A refund failure must NOT
    // fail an otherwise-successful request — the completion already happened;
    // we log and move on, treating the whole allocation as spent.
    let refundedSats = 0;
    const refundToken = readRefundHeader(res);
    if (refundToken) {
      try {
        const claim = await measure(hooks.telemetry, 'settlement', () => wallet.receive(refundToken));
        if (claim.ok) {
          refundedSats = claim.added_sats || 0;
          if (refundedSats > 0) log.info(`[routstr] reclaimed ${refundedSats} sats of change`);
        } else {
          log.warn(`[routstr] refund reclaim rejected: ${claim.reason}`);
        }
      } catch (e) {
        log.warn(`[routstr] refund reclaim failed: ${e.message}`);
      }
    }

    return {
      ok: true,
      content,
      model,
      tokens_in: usage.prompt_tokens || 0,
      tokens_out: usage.completion_tokens || 0,
      sats_spent: Math.max(0, sats - refundedSats),
      sats_refunded: refundedSats,
      duration_ms: durationMs,
    };
  }

  async function callBearerAt(baseUrl, model, messages, sats, timeoutMs, hooks) {
    hooks.telemetry?.attempt('routstr');
    const started = now();
    const handle = await measure(hooks.telemetry, 'payment', () => bearerPayments.begin(baseUrl, sats, { mints: hooks.mints }));
    // Nothing reached the provider, or what did was fully settled: another
    // provider may be tried (docs/adr-routstr-provider-fallback.md §2).
    if (!handle.ok) return { ...handle, retryable: handle.safe_to_retry === true };
    // Watch the stream, not the clock (docs/adr-routstr-turns-dont-hang.md §1):
    // stop when nothing starts, when it goes quiet, or at the turn limit.
    const firstByteMs = Math.min(timeoutMs, firstByteLimitMs);
    const totalMs = Math.max(timeoutMs, hooks.streamMs || 0);
    const controller = new AbortController();
    let lastByte = null;
    let stopKind = null;
    const stop = kind => { if (!stopKind) { stopKind = kind; controller.abort(); } };
    const watchdog = setInterval(() => {
      const t = now();
      if (lastByte === null && t - started >= firstByteMs) stop('upstream_timeout');
      else if (t - started >= totalMs) stop('upstream_too_long');
      else if (lastByte !== null && t - lastByte >= idleLimitMs) stop('upstream_stalled');
    }, Math.max(5, Math.min(watchdogTickMs, Math.floor(firstByteMs / 4))));
    let result;
    let failureKind = null;
    let upstreamStatus = null;
    let minimum = 0;
    let first = null;
    try {
      if (now() - started >= firstByteMs) {
        failureKind = 'upstream_timeout';
        throw new Error('turn deadline reached');
      }
      const res = await measure(hooks.telemetry, 'provider_wait', () => fetch(`${baseUrl}/v1/chat/completions`, {
        method: 'POST', signal: controller.signal, redirect: 'error',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${handle.key}` },
        body: JSON.stringify({ model, messages, max_tokens: maxTokens, stream: true, stream_options: { include_usage: true } }),
      }));
      if (!res.ok) {
        upstreamStatus = res.status;
        // Only the operator-approved bounded probe installs this observer.
        try { await deps.observeRejectedCompletion?.(res); } catch {}
        if (res.status===402 && !deps.observeRejectedCompletion) minimum=await readMinimum(res);
        try { await res.body?.cancel(); } catch {}
        failureKind = res.status >= 500 ? 'upstream_5xx' : 'upstream_4xx';
        throw new Error('provider request failed');
      }
      const reading = now();
      let stream;
      try {
        // Any stream event counts as activity, thinking included.
        stream = await consumeSSE(watchActivity(res.body, () => { lastByte = now(); }), {
          now, started,
          onDelta(delta) { if (first === null) first = now(); hooks.onDelta?.(delta); },
          onTrace: trace => hooks.telemetry?.upstream(trace),
        });
      } finally {
        hooks.telemetry?.add('provider_wait', (first ?? now()) - reading);
        if (first !== null) hooks.telemetry?.add('generation', now() - first);
      }
      if (!stream.content) throw new Error('empty completion');
      result = { ok: true, content: stream.content, model,
        tokens_in: stream.usage?.prompt_tokens || 0, tokens_out: stream.usage?.completion_tokens || 0 };
    } catch (error) {
      // Never silently send another paid request after an ambiguous deposit.
      failureKind ||= stopKind || (controller.signal.aborted ? 'upstream_timeout' :
        /stream|completion/.test(error?.message || '') ? 'upstream_incomplete' : 'network');
      result = { ok: false, code: 'payment_recovery_required',
        failure_kind: failureKind, retryable: false };
    } finally {
      clearInterval(watchdog);
    }
    let settlement = await measure(hooks.telemetry, 'settlement', () => bearerPayments.finish(handle));
    // A stopped stream may still hold the balance for a moment (ADR §3).
    if (settlement.pending && stopKind && !settlement.quarantined) {
      await new Promise(r => setTimeout(r, refundRetryMs));
      settlement = await measure(hooks.telemetry, 'settlement', () => bearerPayments.settleAgain(handle));
    }
    if (settlement.pending) hooks.telemetry?.refundPending?.();
    if (settlement.dust_msats) hooks.telemetry?.refundDust?.(settlement.dust_msats);
    // Failover is allowed only when the owner saw nothing from this provider
    // and its balance is settled — never a second payment beside an open claim
    // (docs/adr-routstr-provider-fallback.md §2).
    if (!result.ok && first === null && !settlement.pending && isProviderFault(failureKind)) {
      result.code = failureKind;
      result.retryable = true;
      result.settled = true;
    }
    if (!result.ok) {
      if (minimum>sats && !settlement.pending) routes.learn(baseUrl,model,minimum);
      if (upstreamStatus !== null) result.upstream_status = upstreamStatus;
      // A rejected bearer request can be provider-specific. Never send another
      // deposit for this path unless the entire allocation is back in custody.
      if (first === null && !settlement.pending && [400,401,402,404,408,422,429].includes(upstreamStatus)) {
        result.rest_pair = true;
        if (!settlement.dust_msats && settlement.refunded >= sats) {
          result.retryable = true;
          result.same_model_only = true;
          result.settled = true;
        }
      }
      if (upstreamStatus === 402 && !settlement.pending) result.code = ERROR_CODES.PROVIDER_PAYMENT_REQUIRED;
      const explanation = upstreamStatus === 402
        ? 'The provider rejected the payment allocated to this request (HTTP 402). This does not mean your wallet is empty.'
        : failureKind === 'upstream_4xx' && upstreamStatus
        ? `The provider rejected this chat request (HTTP ${upstreamStatus}).`
        : failureExplanation(failureKind, { firstByteMs, idleMs: idleLimitMs });
      result.reason = `${explanation} ${result.settled ? '' : 'No second payment was sent. '}${settlement.pending
        ? 'Payment recovery is pending; your claim is retained. Check Routstr.'
        : settlement.refunded > 0
          ? 'The available refund was returned to your wallet.'
          : settlement.dust_msats
            ? 'A fractional-sat claim is retained.'
            : 'Payment settlement completed; no refund was available.'}`;
    }
    return { ...result, sats_spent: Math.max(0, sats - settlement.refunded),
      sats_refunded: settlement.refunded, refund_pending: settlement.pending,
      refund_dust_msats: settlement.dust_msats || 0, duration_ms: now() - started };
  }

  /**
   * Resolve the candidate list for `modelId` — ordered cheapest first by each
   * provider's declared max_cost_sats — so a primary failure fails over to the
   * next-cheapest provider. `modelId === null` means "auto": the cheapest model
   * across every reachable provider (a sensible default when config doesn't pin
   * one). Returns [{ baseUrl, model, providerName }].
   */
  async function resolveCandidates(modelId) {
    const available = await ensureCatalog();
    const matches = [];
    const walletMints = Array.isArray(wallet?.mints) ? wallet.mints : null;
    for (const provider of available) {
      if (isQuarantined(cfg, provider.baseUrl)) continue;
      // Skip a provider that cannot redeem any of our mints: paying it would
      // fail after the token left the wallet (ADR provider-fallback §3).
      if (!mintsOverlap(walletMints, provider.mints)) continue;
      const mints = Array.isArray(provider.mints) && provider.mints.length ? provider.mints : null;
      for (const m of provider.models) {
        if (modelId && m.id !== modelId) continue;
        matches.push({ baseUrl: provider.baseUrl, model: m, providerName: provider.name, mints });
      }
    }
    matches.sort((a, b) => {
      const ac = a.model.max_cost_sats ?? Infinity;
      const bc = b.model.max_cost_sats ?? Infinity;
      if (ac !== bc) return ac - bc;
      return String(a.model.id).localeCompare(String(b.model.id));
    });
    return matches;
  }

  /** Sats to over-allocate: model-priced when the catalog exposes sats_pricing, else the config floor. */
  function satsFor(model, messages) {
    // Operator ceiling (max_sats_per_request). Provider pricing is untrusted:
    // clamp every estimate to this ceiling and reject non-finite/negative
    // values so a bad catalog cannot clear the wallet.
    const ceiling = estimateSats(cfg, 'chat');
    const est = estimateSatsForModel(model, maxTokens, messages, !!bearerPayments);
    if (typeof est === 'number' && Number.isFinite(est) && est >= 0) {
      // Bearer deposits must cover the node's admission estimate, not just
      // final usage. Keep one refundable sat of headroom inside the existing
      // ceiling (including one-sat probes); retain the original retry limits.
      return Math.min(est + (bearerPayments ? 1 : 0), ceiling);
    }
    return ceiling;
  }

  /**
   * Public: chat({ skill, messages, budget_ms })
   * Resolves the requested model to reachable providers (cheapest first) and
   * fails over across them within the turn budget. A config-pinned model that no
   * provider serves (stale config, e.g. the retired deepseek-v3.2) degrades to
   * the cheapest available model — loudly — rather than dead-ending chat.
   */
  async function chat({ skill = 'chat', messages, budget_ms = null, onDelta = null, telemetry = null, max_sats = null }) {
    // Optional hard allowance for this whole call, every failover included
    // (docs/adr-agent-loop.md). It can only lower the operator's limits.
    const callCap = max_sats === null ? Infinity : Number.isFinite(max_sats) ? Math.max(0, max_sats) : 0;
    const capReached = () => providerFailure(ERROR_CODES.SATS_CAP_REACHED,
      'The next request could cost more than the sats left for this job. It was not sent.');
    if (!Array.isArray(messages) || messages.length === 0) {
      return providerFailure(ERROR_CODES.BAD_REQUEST, 'messages must be a non-empty array');
    }

    const ownerChoice = skill === 'chat' ? deps.getChatModel?.() : null;
    const wanted = ownerChoice || modelForSkill(cfg, skill);
    const requested = wanted === 'auto' ? null : wanted;
    const budget = budget_ms === null || budget_ms === undefined ? null : createBudget(budget_ms, { now });
    const remaining = () => (budget ? budget.remainingMs() : null);
    const sliceNow = () => sliceForProvider(chatTimeoutMs, remaining());

    let candidates = await measure(telemetry, 'discovery', () => resolveCandidates(requested));
    const ladder = (fallbackLadder(cfg, skill) || []).filter(id => id !== requested);
    // An owner-chosen model nobody serves falls to the ladder, labelled
    // (supersedes adr-live-chat-model-selection's hard error).
    if (ownerChoice && candidates.length === 0 && !ladder.length)
      return providerFailure(ERROR_CODES.PROVIDER_DISABLED,
        'Your selected chat model is unavailable. Choose another model on the Routstr page.');
    if (requested && candidates.length === 0 && !ownerChoice) {
      log.warn(`[routstr] configured model "${requested}" is not served by any reachable provider — degrading to cheapest available`);
      candidates = await measure(telemetry, 'discovery', () => resolveCandidates(null));
    }

    // Image turns go only to models whose catalog lists image input, and stop
    // before any payment when none can (docs/adr-one-assistant-bar.md §5).
    const imageTurn = messagesHaveImages(messages);
    if (imageTurn && candidates.length) {
      let seeing = candidates.filter((c) => acceptsImages(c.model));
      if (!seeing.length && !ownerChoice && requested) {
        seeing = (await resolveCandidates(null)).filter((c) => acceptsImages(c.model));
      }
      if (!seeing.length) {
        return providerFailure(ERROR_CODES.NO_VISION_MODEL,
          "Your chat model can't read images. Choose one that can on the Routstr page.");
      }
      candidates = seeing;
    }

    // Resting providers go last, so the next turn avoids a slow one (ADR §2).
    const remember = !!(requested && skill==='chat' && bearerPayments && !deps.observeRejectedCompletion);
    candidates = health.order(remember ? await routes.prefer(candidates) : candidates);

    // Fallback models follow, each on any provider that serves it.
    const tried = new Set(candidates.map(c => c.model.id));
    for (const id of ladder) {
      if (tried.has(id)) continue;
      tried.add(id);
      let extra = await resolveCandidates(id);
      if (imageTurn) extra = extra.filter(c => acceptsImages(c.model));
      for (const c of health.order(extra)) candidates.push({ ...c, fallback: true });
    }
    if (bearerPayments && candidates.length) {
      candidates = candidates.filter(c=>routes.quote(c.baseUrl,c.model.id)<=estimateSats(cfg,'chat'));
      if (!candidates.length) return providerFailure(ERROR_CODES.PROVIDER_PAYMENT_REQUIRED,
        'The available providers require more than your per-request limit. No payment was sent.');
    }
    candidates = candidates.slice(0, MAX_TURN_ATTEMPTS);

    if (candidates.length === 0) {
      if (budget && !worthAttempting(budget.remainingMs())) {
        return providerFailure(ERROR_CODES.BUDGET_EXHAUSTED, `routstr skipped: ${describeBudget(budget)}`);
      }
      // Nothing reachable. Fall back to a directly-configured legacy endpoint
      // (offline / discovery-disabled operator) before failing closed. Not for
      // image turns: nothing says that endpoint's model can see.
      if (legacyEndpoint && !imageTurn) {
        const legacySats = satsFor(null, messages);
        if (legacySats > callCap) return capReached();
        const attempt = await callOnceAt(legacyEndpoint, wanted, messages, legacySats, sliceNow(), true, { onDelta, telemetry });
        attempt.sats_charged = attempt.ok ? attempt.sats_spent : legacySats;
        await appendCostLog(cfg, {
          at: new Date().toISOString(), skill, model: wanted,
          ok: attempt.ok,
          tokens_in: attempt.tokens_in || 0, tokens_out: attempt.tokens_out || 0,
          sats_spent: attempt.ok ? attempt.sats_spent : 0, duration_ms: attempt.duration_ms || 0,
          attempted_models: [wanted],
          reason: attempt.ok ? null : attempt.reason, code: attempt.ok ? null : attempt.code || null,
          failure_kind: attempt.failure_kind || null,
          upstream_status: attempt.upstream_status ?? null,
          refund_pending: attempt.refund_pending === true,
        });
        return attempt;
      }
      return providerFailure(
        ERROR_CODES.PROVIDER_DISABLED,
        requested
          ? `no reachable Routstr provider serves model "${requested}"`
          : 'no reachable Routstr providers',
      );
    }

    const attemptedModels = [];
    // Total sats allowance for the whole turn: one per-request ceiling per
    // reachable candidate, so genuine failover is still allowed but total spend
    // is bounded (each attempt is additionally clamped by satsFor).
    const satsTurnAllowance = estimateSats(cfg, 'chat') * candidates.length;
    let attempt = null;
    let reservedSats = 0, lastSats = 0;
    let alternateFor = null, declinedHost = null;
    for (const cand of candidates) {
      if (alternateFor !== null &&
          (cand.model.id !== alternateFor || new URL(cand.baseUrl).origin === declinedHost)) continue;
      if (budget && !worthAttempting(budget.remainingMs())) {
        attempt = providerFailure(ERROR_CODES.BUDGET_EXHAUSTED, `routstr skipped: ${describeBudget(budget)}`);
        break;
      }
      const minimum = bearerPayments ? routes.quote(cand.baseUrl,cand.model.id) : 0;
      if (minimum > estimateSats(cfg,'chat')) {
        attempt ??= providerFailure(ERROR_CODES.PROVIDER_PAYMENT_REQUIRED,'The provider requires more than your per-request limit. No payment was sent to it.');
        continue;
      }
      const sats = Math.max(minimum,satsFor(cand.model, messages));
      // Reserve a total sats allowance for the whole turn: halt before the
      // accumulated reservations exceed the operator's monetary allowance.
      if (reservedSats + sats > callCap) {
        attempt = { ...capReached(), refund_pending: attempt?.refund_pending === true };
        break;
      }
      if (reservedSats + sats > satsTurnAllowance) {
        attempt = providerFailure(
          ERROR_CODES.BUDGET_EXHAUSTED,
          `routstr: total sats reservation ${reservedSats + sats} exceeds turn allowance ${satsTurnAllowance}`,
        );
        break;
      }
      attemptedModels.push(cand.model.id);
      reservedSats += sats;
      // A stream that keeps arriving may use the turn, less the refund margin.
      const streamMs = budget ? Math.max(0, budget.remainingMs() - SETTLE_MARGIN_MS) : 0;
      let streamed = false;
      const relay = onDelta ? (d) => { streamed = true; onDelta(d); } : null;
      attempt = await callOnceAt(cand.baseUrl, cand.model.id, messages, sats, sliceNow(), true,
        { onDelta: relay, telemetry, streamMs, mints: cand.mints });
      lastSats = sats;
      if (attempt.ok) {
        health.ok(cand.baseUrl, cand.model.id);
        if (remember && cand.model.id===requested && !attempt.refund_pending) await routes.success(cand.baseUrl,cand.model.id);
        const first = candidates[0];
        if (cand !== first || (requested && cand.model.id !== requested)) {
          // Say who answered and who did not (never a silent switch).
          // Provider names come from untrusted announcements: plain text only.
          attempt.routstr_fallback = {
            model: plainLabel(cand.model.id), provider: plainLabel(cand.providerName || cand.baseUrl),
            from_model: plainLabel(requested || first.model.id),
            from_provider: cand !== first ? plainLabel(first.providerName || first.baseUrl) : null,
          };
        }
        break;
      }
      // At most one different host for the same model following a refunded 4xx.
      // Do not broaden this into a model-ladder retry, even if that host fails.
      if (attempt.rest_pair) health.fail(cand.baseUrl, cand.model.id);
      if (alternateFor !== null) break;
      if (attempt.same_model_only) {
        alternateFor = cand.model.id;
        declinedHost = new URL(cand.baseUrl).origin;
      }
      if (isProviderFault(attempt.failure_kind || attempt.code)) {
        health.fail(cand.baseUrl, cand.model.id);
        const other = candidates.some(c => c !== cand && !health.resting(c.baseUrl, c.model.id));
        if (other && attempt.failure_kind) attempt.reason = `${attempt.reason} Your next message will use another provider.`;
      }
      log.warn(`[routstr] ${cand.model.id}@${cand.baseUrl} failed: ${attempt.reason}`);
      // Stop before another paid request on a terminal (non-retryable) failure,
      // or once the owner has seen part of a reply.
      const canContinue = attempt.retryable === true ||
        (attempt.retryable !== false && (!attempt.code || isRetryableCode(attempt.code)));
      if (!canContinue || streamed) break;
    }

    // Upper bound on what this call cost: failed attempts count in full, even
    // when a refund came back, so a caller's cap can never be under-counted.
    if (attempt) attempt.sats_charged = reservedSats - (attempt.ok ? lastSats - attempt.sats_spent : 0);

    await appendCostLog(cfg, {
      at: new Date().toISOString(), skill,
      model: attempt && attempt.ok ? attempt.model : (attemptedModels[attemptedModels.length - 1] || wanted),
      ok: attempt ? !!attempt.ok : false,
      tokens_in: attempt ? attempt.tokens_in || 0 : 0,
      tokens_out: attempt ? attempt.tokens_out || 0 : 0,
      sats_spent: attempt && attempt.ok ? attempt.sats_spent : 0,
      sats_reserved: reservedSats,
      duration_ms: attempt ? attempt.duration_ms || 0 : 0,
      attempted_models: attemptedModels,
      reason: attempt && !attempt.ok ? attempt.reason : null,
      code: attempt && !attempt.ok ? attempt.code || null : null,
      failure_kind: attempt?.failure_kind || null,
      upstream_status: attempt?.upstream_status ?? null,
      refund_pending: attempt?.refund_pending === true,
    });

    return attempt;
  }

  async function availableModels() {
    const list = await ensureCatalog(), grouped = new Map();
    for (const p of list) {
      if (isQuarantined(cfg, p.baseUrl)) continue;
      for (const m of p.models) {
        if (!validModelId(m.id) || !m.pricing_sats) continue;
        const input = m.pricing_sats.prompt, output = m.pricing_sats.completion;
        if (![input, output].every(n => Number.isFinite(n) && n >= 0)) continue;
        const row = grouped.get(m.id) || { id: m.id, name: m.name || m.id, providers: 0,
          input_sats_per_1k: input * 1000, output_sats_per_1k: output * 1000 };
        row.providers++;
        row.input_sats_per_1k = Math.min(row.input_sats_per_1k, input * 1000);
        row.output_sats_per_1k = Math.min(row.output_sats_per_1k, output * 1000);
        grouped.set(m.id, row);
      }
    }
    const priority = [deps.getChatModel?.(), cfg.routstr.models?.chat, 'deepseek-v4-flash'];
    return [...grouped.values()].sort((a, b) =>
      Number(priority.includes(b.id)) - Number(priority.includes(a.id)) || a.name.localeCompare(b.name)).slice(0, 500);
  }
  return { chat, availableModels, refreshCatalog: ensureCatalog, startDiscovery, stopDiscovery, discoveryStatus,
    paymentStatus: () => bearerPayments?.status() ?? Promise.resolve({
      pending: 0, held: 0, active: 0, blocked: false, available: true,
    }),
    startPaymentRecovery: () => bearerPayments?.start(),
    stopPaymentRecovery: () => bearerPayments?.stop() };
}
