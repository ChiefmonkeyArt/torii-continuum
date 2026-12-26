import { test, expect, afterEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

let dom;
afterEach(() => { vi.useRealTimers(); dom?.window.close(); vi.unstubAllGlobals(); vi.resetModules(); });
const $ = (s) => document.querySelector(s);
const flush = () => vi.advanceTimersByTimeAsync(0);
const job = (o = {}) => ({ id: 'j1', goal: 'Plan it', status: 'running', sats: 0, max_sats: 40, checks: [], steps: [], ...o });

async function setup({ hash = '#/projects/torii', live = [] } = {}) {
  vi.resetModules();
  vi.useFakeTimers();
  dom = new JSDOM('<div id="root"></div>', { url: `https://torii.test/continuum/${hash}` });
  for (const k of ['window', 'document', 'localStorage', 'CustomEvent', 'Event']) vi.stubGlobal(k, dom.window[k]);
  localStorage.setItem('continuum.session.v1', `1.${Math.floor(Date.now() / 1000) + 3600}.${'a'.repeat(64)}.1.sig`);
  window.__CONTINUUM_AGENT_URL__ = '/agent';
  const state = { current: job(), start: null, sent: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init) => {
    const path = String(url).replace('/agent', '');
    state.sent.push([init?.method || 'GET', path, init?.body && JSON.parse(init.body)]);
    const send = (d, status = 200) => new Response(JSON.stringify(d), { status });
    if (path === '/api/jobs' && init.method === 'POST') return state.start || send({ job: state.current }, 202);
    if (path === '/api/jobs') return send({ jobs: live });
    if (path === '/api/jobs/j1') return send({ job: state.current });
    return send({ ok: true });
  }));
  (await import('./data/store.js')).initStore();
  const chat = await import('./chat.js');
  chat.mountChat($('#root'));
  chat.setChatContext(hash.includes('projects/') ? { label: 'Torii', where: 'project:torii' } : { label: 'Home', where: 'home' });
  await flush();
  return state;
}
const count = (s, path) => s.sent.filter((x) => x[1] === path).length;
async function start(s) {
  $('.chat-input').value = 'Plan it';
  $('.chat-job-btn').click();
  $('.job-cap').value = '40';
  $('.job-form').dispatchEvent(new window.Event('submit', { cancelable: true }));
  await flush();
}

test('Job appears only on a project page', async () => {
  await setup({ hash: '#/dashboard' });
  expect($('.chat-job-btn').hidden).toBe(true);
  dom.window.close();
  await setup();
  expect($('.chat-job-btn').hidden).toBe(false);
});

test('nothing starts until the owner confirms a limit; then steps show live and it stops polling when finished', async () => {
  const s = await setup();
  $('.chat-job-btn').click();
  expect($('.chat-job').hidden).toBe(true); // nothing typed
  $('.chat-input').value = 'Plan it';
  $('.chat-job-btn').click();
  expect($('.job-cap').value).toBe('100');
  expect(s.sent.some((x) => x[0] === 'POST')).toBe(false);
  await start(s);
  expect(s.sent.find((x) => x[0] === 'POST')).toEqual(['POST', '/api/jobs', { goal: 'Plan it', project: 'torii', max_sats: 40 }]);
  expect($('.chat-input').value).toBe('');
  expect($('.job-state').textContent).toContain('Working');

  const stores = count(s, '/api/store');
  s.current = job({ status: 'done', sats: 3, checks: [{ check: 'todo_exists', text: '<b>A</b>', pass: true }],
    steps: [{ calls: [{ tool: 'add_todo', args: { text: '<b>A</b>' }, result: { ok: true } }] }] });
  await vi.advanceTimersByTimeAsync(1600);
  expect($('.job-state').textContent).toBe('Done and checked · up to 3 of 40 sats used');
  expect($('.job-checks').textContent).toContain('✓ To-do “<b>A</b>” exists');
  expect($('.chat-job b')).toBeNull();
  expect(count(s, '/api/store')).toBe(stores + 1); // page refreshed with the change
  const polls = count(s, '/api/jobs/j1');
  await vi.advanceTimersByTimeAsync(10_000);
  expect(count(s, '/api/jobs/j1')).toBe(polls);
  $('.job-close').click();
  expect($('.chat-job').hidden).toBe(true);
});

test('the project panel redraws when the store changes, but not under someone typing', async () => {
  await setup();
  const store = await import('./data/store.js');
  const { renderWorkspace } = await import('./views/workspace.js');
  store.createProject({ name: 'Torii', slug: 'torii' });
  const slug = store.getState().projects[0].content.slug;
  const mount = document.body.appendChild(document.createElement('main'));
  renderWorkspace(mount, { project: slug });
  [...mount.querySelectorAll('.workspace-panel-tabs button')].find((b) => b.textContent === 'Tasks').click();
  store.addTodo(slug, 'From the job');
  const body = mount.querySelector('.workspace-panel-body');
  expect(body.textContent).toContain('From the job');
  body.querySelector('input:not([type=checkbox])').focus();
  store.addTodo(slug, 'While typing');
  expect(body.textContent).not.toContain('While typing');
});

test('Stop shows at once and reaches the agent', async () => {
  const s = await setup();
  await start(s);
  $('.job-stop').click();
  expect($('.job-stop').disabled).toBe(true);
  expect($('.job-state').textContent).toContain('Stopping after the current step');
  await flush();
  expect(s.sent.some((x) => x[0] === 'POST' && x[1] === '/api/jobs/j1/stop')).toBe(true);
});

test('a refused start keeps the goal and says why', async () => {
  const s = await setup();
  s.start = new Response(JSON.stringify({ error: 'A job is already running.', code: 'busy' }), { status: 409 });
  await start(s);
  expect($('.job-error').textContent).toContain('already running');
  expect($('.chat-input').value).toBe('Plan it');
});

test('a reload picks the running job up; signing out clears it', async () => {
  await setup({ live: [job()] });
  expect($('.job-title').textContent).toBe('Plan it');
  localStorage.clear();
  document.dispatchEvent(new CustomEvent('continuum:session-changed'));
  expect($('.chat-job').hidden).toBe(true);
});
