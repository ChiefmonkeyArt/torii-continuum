/**
 * Job card in the chat dock (docs/adr-agent-loop.md). The owner types a goal in
 * the bar, presses Job, confirms a sats limit, and watches the agent's steps.
 * The agent runs the job; this only starts, shows and stops it.
 */
import { startJob, getJob, listJobs, stopJob, getStoredToken } from './data/agent.js';
import { hydrateFromServer } from './data/store.js';

const POLL_MS = 1500;
export const DEFAULT_SATS = 100;
const MAX_SATS = 500;

const STATUS = {
  running: 'Working',
  done: 'Done and checked',
  already_true: 'Already done. Nothing was changed',
  answered: 'Answered. An answer can’t be checked automatically',
  stopped: 'Stopped by you',
  step_limit: 'Stopped: used every step without finishing',
  time_limit: 'Stopped: ran out of time',
  sats_cap: 'Stopped: the next step could go over your limit',
  stuck: 'Stopped: it was repeating itself',
  payment_pending: 'Stopped: a refund is still being recovered, so nothing more was spent',
  model_failed: 'Stopped: the model did not answer',
  bad_plan: 'Stopped: no testable plan',
  interrupted: 'Interrupted by a restart',
  failed: 'Stopped: something went wrong in the agent',
};
export const jobStatusText = (job) => (job.status === 'running' && job.stopping
  ? 'Stopping after the current step' : STATUS[job.status] || 'Stopped');

const CHECK = {
  todo_exists: (c) => `To-do “${c.text}” exists`,
  todo_done: (c) => `To-do “${c.text}” is done`,
  milestone_exists: (c) => `Milestone “${c.title}” exists`,
  milestone_status: (c) => `Milestone “${c.title}” is ${c.status}`,
};
const TOOL = {
  list_todos: 'Read the to-dos', list_milestones: 'Read the milestones',
  add_todo: 'Add to-do', complete_todo: 'Complete to-do',
  add_milestone: 'Add milestone', set_milestone_status: 'Update milestone',
};

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text; // model text: never as HTML
  return n;
}
function button(text, className, onClick) {
  const b = el('button', className, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

function callLine(c) {
  const what = c.args?.text || c.args?.title;
  const li = el('li', c.result.ok ? '' : 'bad', `${TOOL[c.tool] || c.tool}${what ? ` “${what}”` : ''}`);
  if (!c.result.ok) li.append(`: ${c.result.reason}`);
  else if (c.result.note) li.append(` (${c.result.note})`);
  return li;
}

/** Fill `box` with one job. Exported for tests. */
export function renderJob(box, job, { onStop, onClose, error = '' }) {
  const running = job.status === 'running';
  const head = el('div', 'job-head');
  const title = el('div', 'job-title', job.goal);
  const state = el('div', `job-state ${running ? 'running' : job.status}`,
    `${jobStatusText(job)} · up to ${job.sats} of ${job.max_sats} sats used`);
  state.setAttribute('role', 'status');
  const text = el('div', 'job-text');
  text.append(title, state);
  head.append(text);
  if (running) {
    const stop = button(job.stopping ? 'Stopping…' : 'Stop', 'job-stop', onStop);
    stop.disabled = !!job.stopping;
    head.append(stop);
  } else head.append(button('Close', 'job-close', onClose));
  const parts = [head];
  if (error) parts.push(el('div', 'job-error', error));
  if (job.answer) parts.push(el('div', 'job-answer', job.answer));
  if (!running && job.reason) parts.push(el('div', 'job-reason', job.reason));
  if (job.checks.length) {
    const ul = el('ul', 'job-checks');
    for (const c of job.checks) {
      ul.append(el('li', c.pass ? 'pass' : '', `${c.pass ? '✓' : '○'} ${CHECK[c.check]?.(c) || c.check}`));
    }
    parts.push(el('div', 'job-label', 'Done means'), ul);
  }
  const calls = job.steps.flatMap((s) => s.calls);
  if (calls.length) {
    const d = el('details', 'job-steps');
    d.open = box.querySelector('.job-steps')?.open ?? false;
    const ul = el('ul');
    ul.append(...calls.map(callLine));
    d.append(el('summary', '', `What it did (${calls.length})`), ul);
    parts.push(d);
  }
  box.hidden = false;
  box.replaceChildren(...parts);
}

/**
 * @param {HTMLElement} box
 * @param {{ onResize?: () => void }} opts
 */
export function createJobCard(box, { onResize = () => {} } = {}) {
  let job = null, timer = null, seen = 0, generation = 0;

  function close() {
    generation++;
    clearTimeout(timer);
    job = null; seen = 0;
    box.hidden = true;
    box.replaceChildren();
    onResize();
  }
  function show(next, error) {
    job = next;
    renderJob(box, job, { onStop: stop, onClose: close, error });
    // Pull each change in at once, so a stale page can't save over it.
    if (job.steps.length > seen) { seen = job.steps.length; void hydrateFromServer(); }
    onResize();
  }
  async function poll(gen, id, token) {
    const r = await getJob(id);
    if (gen !== generation) return;
    if (token !== getStoredToken()) return close(); // signed out or another owner
    if (r.ok) show(r.data.job);
    else if (r.status === 404) return close();
    else show(job, 'Can’t reach your agent. The job may still be running.');
    if (job.status === 'running') timer = setTimeout(() => void poll(gen, id, token), POLL_MS);
  }
  function watch(next) {
    clearTimeout(timer);
    const gen = ++generation;
    seen = 0;
    show(next);
    timer = setTimeout(() => void poll(gen, next.id, getStoredToken()), POLL_MS);
  }
  async function stop() {
    if (!job) return;
    const id = job.id;
    show({ ...job, stopping: true });
    const r = await stopJob(id);
    if (!r.ok && r.status !== 409 && job?.id === id) show({ ...job, stopping: false }, 'Stop did not reach your agent. Try again.');
  }

  /** Ask for the sats limit, then start. `onStarted` clears the typed goal. */
  function propose({ goal, project, label, onStarted }) {
    if (job?.status === 'running') return;
    clearTimeout(timer);
    generation++;
    job = null;
    const form = el('form', 'job-form');
    const amount = el('input', 'job-cap');
    Object.assign(amount, { type: 'number', min: '1', max: String(MAX_SATS), step: '1', required: true, value: String(DEFAULT_SATS) });
    amount.setAttribute('aria-label', 'Most sats this job may spend');
    const cap = el('label', 'job-cap-label', 'Spend at most ');
    cap.append(amount, ' sats');
    const go = el('button', 'primary', 'Start job');
    go.type = 'submit';
    const row = el('div', 'job-row');
    row.append(cap, go, button('Cancel', '', close));
    const error = el('div', 'job-error');
    form.append(el('div', 'job-title', goal),
      el('div', 'job-reason', `Works only on ${label}. It can add and update to-dos and milestones. It can’t pay anyone, publish or delete.`), row, error);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      go.disabled = true; go.textContent = 'Starting…'; error.textContent = '';
      const gen = generation, token = getStoredToken();
      const r = await startJob({ goal, project, max_sats: Number(amount.value) });
      if (gen !== generation || token !== getStoredToken()) return;
      if (r.ok) { onStarted?.(); watch(r.data.job); return; }
      go.disabled = false; go.textContent = 'Start job';
      error.textContent = r.reason || 'The job could not be started.';
      onResize();
    });
    box.hidden = false;
    box.replaceChildren(form);
    onResize();
    amount.focus();
  }

  /** After a reload, pick a running job back up. */
  async function resume() {
    const gen = generation, token = getStoredToken();
    const r = await listJobs();
    if (gen !== generation || token !== getStoredToken() || !r.ok) return;
    const live = r.data?.jobs?.find((j) => j.status === 'running');
    if (live) watch(live);
  }
  return { propose, resume, close };
}
