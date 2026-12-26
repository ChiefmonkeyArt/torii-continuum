// docs/adr-agent-loop.md: limits, checks and exits live in code, not the prompt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAgentJobs, parseReply, JOB_LIMITS } from '../lib/agent-jobs.mjs';
import { createProjectStore } from '../lib/projectstore.mjs';
import { createModelRouter } from '../core/model-router.mjs';
import { runTool, TOOLS } from '../lib/agent-tools.mjs';

const silent = { info() {}, warn() {}, error() {} };
const J = (o) => JSON.stringify(o);

async function setup(replies, { records = new Map(), now } = {}) {
  const secretStore = { get: async (n) => records.get(n) ?? null, put: async (n, v) => { records.set(n, v); } };
  const projectStore = createProjectStore({ secretStore, log: silent });
  await projectStore.load();
  if (!projectStore.get().projects.length) {
    await projectStore.replace({ ...structuredClone(projectStore.get()), projects: ['torii', 'other'].map((slug) => ({ content: { slug, name: slug } })) });
    await projectStore.addTodo('torii', 'Old task');
  }
  const calls = [], audit = [];
  const router = { chat: async (args) => {
    calls.push(args);
    const r = replies[Math.min(calls.length, replies.length) - 1];
    const v = typeof r === 'function' ? await r(args) : r;
    return typeof v === 'string' ? { ok: true, content: v, model: 'm', sats_spent: 2, sats_charged: 2 } : v;
  } };
  const jobs = createAgentJobs({ router, projectStore, secretStore, log: silent, now,
    audit: { append: async (e, p) => { audit.push([e, p]); } } });
  const run = async (body = {}) => {
    const r = await jobs.start({ goal: 'Do it', project: 'torii', ...body });
    if (r.ok) await jobs.idle();
    return r.job || r;
  };
  const texts = (slug = 'torii') => projectStore.get().todos.filter((t) => t.content.projectSlug === slug).map((t) => [t.content.text, t.content.done]);
  return { jobs, run, calls, audit, projectStore, texts, records };
}
const plan = (checks, calls) => J({ plan: ['x'], checks, calls });
const add = (text) => ({ tool: 'add_todo', args: { text } });
const exists = (text) => ({ check: 'todo_exists', text });

test('a job ends on passing checks, without paying to hear "done"', async () => {
  const t = await setup([plan([exists('A'), { check: 'todo_done', text: 'Old task' }], [add('A'), { tool: 'complete_todo', args: { text: 'old task' } }])]);
  const job = await t.run();
  assert.equal(job.status, 'done');
  assert.equal(t.calls.length, 1);
  assert.equal(job.sats, 2);
  assert.deepEqual(t.texts(), [['Old task', true], ['A', false]]);
});

test('claiming success is not success; failures are fed back to the next step', async () => {
  const t = await setup([
    plan([{ check: 'milestone_status', title: 'Beta', status: 'active' }], [{ tool: 'set_milestone_status', args: { title: 'Beta', status: 'active' } }]),
    J({ answer: 'All done!' }),
    J({ checks: [], calls: [{ tool: 'add_milestone', args: { title: 'Beta', status: 'active' } }] }),
  ]);
  const job = await t.run();
  assert.equal(job.status, 'done');
  assert.equal(job.steps.length, 3);
  assert.match(t.calls[1].messages[1].content, /not found/);
  assert.match(t.calls[2].messages[1].content, /checks still fail/);
  assert.equal(job.checks.length, 1, 'later replies cannot change the checks');
});

test('checks must be testable, and must be false before work starts', async () => {
  const bad = await setup([plan([exists('A'), { check: 'looks_good' }], [add('A')])]);
  assert.equal((await bad.run()).status, 'bad_plan');
  assert.equal(bad.texts().length, 1);
  const already = await setup([plan([exists('Old task')], [add('A')])]);
  assert.equal((await already.run()).status, 'already_true');
  assert.equal(already.texts().length, 1);
});

test('no checks means no changes; a question is answered and never called checked', async () => {
  const t = await setup([J({ calls: [add('Sneaky')] }), J({ answer: 'One task.' })]);
  const job = await t.run();
  assert.equal(job.status, 'answered');
  assert.equal(job.answer, 'One task.');
  assert.equal(t.texts().length, 1);
});

test('the job cannot leave its project or use an unlisted tool', async () => {
  const t = await setup([plan([exists('never')], [
    { tool: 'add_todo', args: { text: 'X', project: 'other' } }, { tool: 'pay_invoice', args: {} }, { tool: 'constructor' }]), 'x', 'x']);
  const job = await t.run();
  assert.deepEqual(t.texts('other'), []);
  assert.deepEqual(job.steps[0].calls.map((c) => c.result.ok), [true, false, false]);
  assert.ok(Object.values(TOOLS).every((x) => x.undo === 'easy'));
});

test('repeating a write neither duplicates nor undoes it', async () => {
  const { projectStore: s, texts } = await setup([]);
  for (let i = 0; i < 2; i++) {
    await runTool(s, 'torii', 'complete_todo', { text: 'Old task' });
    await runTool(s, 'torii', 'add_todo', { text: 'A' });
  }
  assert.deepEqual(texts(), [['Old task', true], ['A', false]]);
});

test('exits: stuck, step limit, time limit', async () => {
  const stuck = await setup([plan([exists('Z')], [{ tool: 'list_todos', args: {} }])]);
  const s = await stuck.run();
  assert.equal(s.status, 'stuck');
  assert.equal(stuck.calls.length, 2);

  let n = 0;
  const long = await setup([() => plan([exists('Z')], [{ tool: 'list_todos', args: { contains: String(n++) } }])]);
  assert.equal((await long.run()).status, 'step_limit');
  assert.equal(long.calls.length, JOB_LIMITS.steps);

  let clock = 0;
  const slow = await setup([() => { clock += JOB_LIMITS.ms + 1; return plan([exists('Z')], []); }], { now: () => clock });
  assert.equal((await slow.run()).status, 'time_limit');
  assert.equal(slow.calls.length, 1);
});

test('the sats left shrink each step, and a refused payment ends the job', async () => {
  let n = 0;
  const t = await setup([({ max_sats }) => (max_sats < 2 ? { ok: false, code: 'sats_cap_reached', sats_charged: 0 }
    : plan([exists('Z')], [{ tool: 'list_todos', args: { contains: String(n++) } }]))]);
  const job = await t.run({ max_sats: 5 });
  assert.deepEqual(t.calls.map((c) => c.max_sats), [5, 3, 1]);
  assert.equal(job.status, 'sats_cap');
  assert.equal(job.sats, 4);
});

test('an open refund claim stops spending, and a failed payment still counts', async () => {
  const lost = await setup([{ ok: false, code: 'payment_recovery_required', refund_pending: true, sats_charged: 9 }]);
  const a = await lost.run();
  assert.equal(a.status, 'payment_pending');
  assert.equal(a.sats, 9);
  const good = await setup([{ ok: true, content: plan([exists('A'), exists('B')], [add('A')]), refund_pending: true, sats_charged: 3 }]);
  assert.equal((await good.run()).status, 'payment_pending');
  assert.equal(good.calls.length, 1);
});

test('the router keeps the paid failure on the bill when the free model answers', async () => {
  for (const ok of [true, false]) {
    const router = createModelRouter({ cfg: {}, log: silent,
      routstr: { chat: async () => ({ ok: false, code: 'upstream_5xx', reason: 'x', sats_charged: 7 }) },
      ollama: { enabled: true, chat: async () => ({ ok, content: 'hi', reason: 'y', sats_spent: 0 }) } });
    assert.equal((await router.chat({ messages: [{ role: 'user', content: 'gm' }] })).sats_charged, 7);
  }
});

test('stop during a request: its reply changes nothing, and only one job runs', async () => {
  let release, asked;
  const waiting = new Promise((r) => { asked = r; });
  const t = await setup([() => { asked(); return new Promise((r) => { release = r; }); }]);
  const { job } = await t.jobs.start({ goal: 'x', project: 'torii' });
  await waiting;
  assert.equal((await t.jobs.start({ goal: 'y', project: 'torii' })).code, 'busy');
  assert.equal(await t.jobs.remove(job.id), false);
  assert.equal(t.jobs.stop('nope'), false);
  assert.equal(t.jobs.stop(job.id), true);
  release(plan([exists('A')], [add('A')]));
  await t.jobs.idle();
  assert.equal(job.status, 'stopped');
  assert.equal(job.sats, 2, 'the request in flight is still counted');
  assert.equal(t.texts().length, 1);
});

test('records survive a restart; a cut-off job is not resumed; the owner can delete it', async () => {
  const records = new Map([['agent_jobs', J([{ id: 'a1', status: 'running', steps: [], checks: [] }])]]);
  const t = await setup(['x'], { records });
  assert.equal((await t.jobs.get('a1')).status, 'interrupted');
  assert.equal(t.calls.length, 0);
  assert.equal(await t.jobs.remove('a1'), true);
  assert.equal(records.get('agent_jobs'), '[]');
});

test('the plaintext audit log carries no private text', async () => {
  const t = await setup([plan([exists('SECRET')], [add('SECRET'), { tool: 'SECRET tool' }])]);
  await t.run({ goal: 'SECRET goal' });
  assert.deepEqual(t.audit.map((a) => a[0]), ['job.started', 'job.step', 'job.finished']);
  assert.doesNotMatch(J(t.audit), /SECRET/);
});

test('bad starts spend nothing', async () => {
  const t = await setup(['x']);
  for (const [body, code] of [[{ goal: ' ' }, 'bad_goal'], [{ max_sats: 0 }, 'bad_cap'], [{ max_sats: 501 }, 'bad_cap'],
    [{ max_sats: '50' }, 'bad_cap'], [{ project: 'nope' }, 'bad_project']]) assert.equal((await t.run(body)).code, code);
  assert.equal(t.calls.length, 0);
});

test('replies are read through fences and prose', () => {
  assert.deepEqual(parseReply('Sure:\n```json\n{"a":1}\n```'), { a: 1 });
  for (const s of ['', 'no', '{oops}', null]) assert.equal(parseReply(s), null);
});
