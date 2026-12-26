import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../index.mjs';
import { createAuth } from '../core/auth.mjs';
import { generateSecretKey, getPublicKey, finalizeEvent } from 'nostr-tools/pure';
import { nip19 } from 'nostr-tools';

test('job routes are owner-only and map results to clear statuses', async () => {
  const sk = generateSecretKey();
  const cfg = { session_secret: 'b'.repeat(64), session_ttl_sec: 86400, session_max_lifetime_sec: 86400,
    admin_npub: nip19.npubEncode(getPublicKey(sk)), admin_bootstrap: false,
    server: { host: '127.0.0.1', port: 0, cors_origins: ['http://localhost'] }, rate_limit: { enabled: false },
    cashu: { mints: [] }, routstr: { endpoint: 'https://example.invalid' }, ollama: { enabled: false },
    model_router: { strategy: 'routstr_first' }, logging: { level: 'silent' } };
  const now = () => 1700000000;
  const auth = createAuth(cfg, { now, log: { info() {}, warn() {}, error() {} } });
  let next = { ok: true, job: { id: 'j1' } }, closed = false;
  const started = [];
  const { app } = await buildApp(cfg, { auth, projectStore: { async load() {} }, agentJobs: {
    start: async (b) => { started.push(b); return next; }, list: async () => [{ id: 'j1' }],
    get: async (id) => (id === 'j1' ? { id } : null), stop: (id) => id === 'j1', remove: async (id) => id === 'j1',
    close() { closed = true; } } });
  const { challenge } = auth.issueChallenge('127.0.0.1');
  const { token } = await auth.verifyChallenge(finalizeEvent({ kind: 22242, created_at: now(), tags: [['challenge', challenge]], content: challenge }, sk), '127.0.0.1');
  const call = async (method, url, payload, headers = { authorization: `Bearer ${token}` }) =>
    (await app.inject({ method, url, payload, headers })).statusCode;
  try {
    const all = [['POST', '/api/jobs', {}], ['GET', '/api/jobs'], ['GET', '/api/jobs/j1'], ['POST', '/api/jobs/j1/stop'], ['DELETE', '/api/jobs/j1']];
    for (const [m, u, b] of all) assert.equal(await call(m, u, b, {}), 401, `${m} ${u}`);
    assert.equal(started.length, 0);
    assert.equal(await call('POST', '/api/jobs', { goal: 'g', project: 'p', max_sats: 5, extra: 1 }), 202);
    assert.deepEqual(started, [{ goal: 'g', project: 'p', max_sats: 5 }]);
    next = { ok: false, code: 'busy', reason: 'x' };
    assert.equal(await call('POST', '/api/jobs', {}), 409);
    next = { ok: false, code: 'bad_goal', reason: 'x' };
    assert.equal(await call('POST', '/api/jobs', {}), 400);
    assert.equal(await call('GET', '/api/jobs/j1'), 200);
    assert.equal(await call('GET', '/api/jobs/zz'), 404);
    assert.equal(await call('POST', '/api/jobs/j1/stop'), 200);
    assert.equal(await call('POST', '/api/jobs/zz/stop'), 409);
    assert.equal(await call('DELETE', '/api/jobs/j1'), 200);
  } finally { await app.close(); }
  assert.equal(closed, true);
});
