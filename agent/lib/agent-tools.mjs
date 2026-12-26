/**
 * agent-tools.mjs: the tools and "done" checks a job may use
 * (docs/adr-agent-loop.md).
 *
 * Every tool works on ONE project, chosen by the owner when the job starts;
 * the model cannot name another. Each tool declares its cost of undo, and only
 * `easy` ones run without the owner. Payments, publishing and deletion are
 * deliberately not here.
 */
import { normalizeAction } from './store-actions.mjs';
import { MILESTONE_STATUS } from './store-events.mjs';

const LIST_MAX = 60;
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const rows = (store, key, slug) => (store.get()[key] || [])
  .map((e) => e?.content).filter((c) => c && c.projectSlug === slug);

const todos = (store, slug) => rows(store, 'todos', slug);
const milestones = (store, slug) => rows(store, 'milestones', slug);

function list(items, args, field, shape) {
  const q = typeof args.contains === 'string' ? args.contains.trim().toLowerCase() : '';
  const hits = q ? items.filter((c) => String(c[field] || '').toLowerCase().includes(q)) : items;
  return { ok: true, total: hits.length, items: hits.slice(0, LIST_MAX).map(shape) };
}

async function write(store, raw) {
  const action = normalizeAction(raw);
  if (!action) return { ok: false, reason: 'bad arguments' };
  const r = await store.applyAction(action);
  return r.ok ? { ok: true, changed: true } : { ok: false, reason: r.reason };
}

export const TOOLS = Object.freeze({
  list_todos: {
    undo: 'easy', writes: false, usage: '{"contains?":"text"}',
    run: (s, p, a) => list(todos(s, p), a, 'text', (t) => ({ text: t.text, done: !!t.done })),
  },
  list_milestones: {
    undo: 'easy', writes: false, usage: '{"contains?":"text"}',
    run: (s, p, a) => list(milestones(s, p), a, 'title', (m) => ({ title: m.title, status: m.status, note: m.note || undefined })),
  },
  // Writes are idempotent, so repeating one can never undo or duplicate it.
  add_todo: {
    undo: 'easy', writes: true, usage: '{"text":"..."}',
    run: (s, p, a) => (todos(s, p).some((t) => same(t.text, a.text))
      ? { ok: true, changed: false, note: 'already exists' }
      : write(s, { action: 'add_todo', project: p, text: a.text })),
  },
  complete_todo: {
    undo: 'easy', writes: true, usage: '{"text":"exact text"}',
    run: (s, p, a) => {
      const t = todos(s, p).find((x) => same(x.text, a.text));
      if (!t) return { ok: false, reason: 'not found' };
      if (t.done) return { ok: true, changed: false, note: 'already done' };
      return write(s, { action: 'toggle_todo', project: p, text: t.text });
    },
  },
  add_milestone: {
    undo: 'easy', writes: true, usage: '{"title":"...","status?":"pending|active|done","note?":"..."}',
    run: (s, p, a) => (milestones(s, p).some((m) => same(m.title, a.title))
      ? { ok: true, changed: false, note: 'already exists' }
      : write(s, { action: 'add_milestone', project: p, title: a.title, status: a.status, note: a.note })),
  },
  set_milestone_status: {
    undo: 'easy', writes: true, usage: '{"title":"exact title","status":"pending|active|done"}',
    run: (s, p, a) => {
      const m = milestones(s, p).find((x) => same(x.title, a.title));
      if (!m) return { ok: false, reason: 'not found' };
      if (m.status === a.status) return { ok: true, changed: false, note: 'already set' };
      return write(s, { action: 'set_milestone_status', project: p, title: m.title, status: a.status });
    },
  },
});

/** Run one tool call. Default-deny: unknown tools and non-`easy` ones never run. */
export async function runTool(store, project, name, args) {
  const tool = Object.hasOwn(TOOLS, name) ? TOOLS[name] : null;
  if (!tool) return { ok: false, reason: 'unknown tool' };
  if (tool.undo !== 'easy') return { ok: false, reason: 'needs the owner' };
  const a = args && typeof args === 'object' && !Array.isArray(args) ? args : {};
  try { return await tool.run(store, project, a); }
  catch { return { ok: false, reason: 'tool failed' }; }
}

/** A check is plain data that code evaluates against the store. */
export function normalizeCheck(raw) {
  const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 500) : '');
  switch (raw?.check) {
    case 'todo_exists': case 'todo_done':
      return text(raw.text) ? { check: raw.check, text: text(raw.text) } : null;
    case 'milestone_exists':
      return text(raw.title) ? { check: raw.check, title: text(raw.title) } : null;
    case 'milestone_status':
      return text(raw.title) && MILESTONE_STATUS.includes(raw.status)
        ? { check: raw.check, title: text(raw.title), status: raw.status } : null;
    default: return null;
  }
}

export function checkPasses(store, project, c) {
  switch (c.check) {
    case 'todo_exists': return todos(store, project).some((t) => same(t.text, c.text));
    case 'todo_done': return todos(store, project).some((t) => same(t.text, c.text) && t.done === true);
    case 'milestone_exists': return milestones(store, project).some((m) => same(m.title, c.title));
    case 'milestone_status': return milestones(store, project).some((m) => same(m.title, c.title) && m.status === c.status);
    default: return false;
  }
}
