import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boundPort } from './helpers.mjs';
import { createLoopveil } from '../loopveil.js';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = crypto.randomBytes(32).toString('hex');
const KEY_A = 'workspace-a-secret-key-at-least-32-chars';
const KEY_B = 'workspace-b-secret-key-at-least-32-chars';

const mint = uid => {
  const p = `${uid}:${Date.now() + 86400000}:0`;
  return p + '.' + crypto.createHmac('sha256', SECRET).update(p).digest('base64url');
};
const cookieFor = uid => ({ Cookie: `gymsid=${mint(uid)}`, 'Content-Type': 'application/json' });

function makeMockLoopveil(t) {
  const state = {
    offline: false,
    revoked: new Set(),
    links: new Map(), // `${ws}:${accountId}` -> member info
    acks: [],
    claims: 0,
    snapshots: {
      'ws-a': {
        gym: { name: 'Alpha Gym', accent: '#0762DA', logo: '' },
        member_code: 'LV0001',
        memberships: [{ name: 'Monthly', start: '2026-12-01', end: '2026-12-30', fee: 150000 }],
        payments: [{ receipt_no: 'LV-2026-000001', amount: 150000, day: '2026-12-01', reversed_day: null }],
        reminders: [{ id: 'rem-1', due_on: '2026-12-27', expires: '2026-12-30' }],
      },
      'ws-b': {
        gym: { name: 'Beta Barbell', accent: '#16A34A', logo: '' },
        member_code: 'LV0001',
        memberships: [{ name: 'Quarterly', start: '2026-12-01', end: '2027-02-28', fee: 400000 }],
        payments: [{ receipt_no: 'LV-2026-000001', amount: 400000, day: '2026-12-01', reversed_day: null }],
        reminders: [],
      },
    },
  };
  const keys = { 'ws-a': KEY_A, 'ws-b': KEY_B };
  const srv = http.createServer((req, res) => {
    let raw = '';
    req.on('data', d => raw += d);
    req.on('end', () => {
      if (state.offline) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'offline' }));
      }
      const body = JSON.parse(raw || '{}');
      const ws = body.workspace_id;
      if (!keys[ws] || req.headers.authorization !== `Bearer ${keys[ws]}`) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      if (req.url === '/api/integration/claim') {
        state.claims += 1;
        if (body.invitation === 'expired-token') {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Invitation invalid, expired or used' }));
        }
        const k = `${ws}:${body.account_id}`;
        const existing = state.links.get(k);
        if (existing && existing.invitation !== body.invitation) {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Invitation mismatch' }));
        }
        state.links.set(k, { account_id: body.account_id, invitation: body.invitation });
        state.revoked.delete(k);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ member_id: `m-${ws}`, member_code: 'LV0001' }));
      }
      if (req.url === '/api/integration/snapshot') {
        const k = `${ws}:${body.account_id}`;
        if (!state.links.has(k)) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Account not linked' }));
        }
        if (state.revoked.has(k)) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ enabled: false }));
        }
        const nowSec = Math.floor(Date.now() / 1000);
        const expSec = nowSec + 86400;
        const gid = `gym_${ws}`;
        const mid = `m-${ws}`;
        const grantId = `gr_${ws}_${body.account_id}`;
        const payload = `${grantId}|${ws}|${gid}|${mid}|${body.account_id}|${nowSec}|${expSec}`;
        const sig = crypto.createHmac('sha256', keys[ws]).update(payload).digest('hex');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          enabled: true,
          ...state.snapshots[ws],
          offline_grant: {
            id: grantId,
            workspace_id: ws,
            gym_id: gid,
            member_id: mid,
            account_id: body.account_id,
            issued_at: nowSec,
            expires_at: expSec,
            offline_access_allowed: true,
            signature: sig,
          },
        }));
      }
      if (req.url === '/api/integration/disconnect') {
        const k = `${ws}:${body.account_id}`;
        state.links.delete(k);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: true }));
      }
      if (req.url === '/api/integration/ack') {
        state.acks.push({ ws, ...body });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: true }));
      }
      res.writeHead(404).end('{}');
    });
  });
  return new Promise(resolve => {
    srv.listen(0, '127.0.0.1', () => {
      t.after(() => srv.close());
      resolve({ url: `http://127.0.0.1:${srv.address().port}`, state });
    });
  });
}

async function startOpenGym(t, loopveilUrl) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-lv-test-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [
      { id: 'u_alice', name: 'Alice', created: new Date().toISOString() },
      { id: 'u_bob', name: 'Bob', created: new Date().toISOString() },
    ],
    creds: [],
    subs: [],
    invites: [],
  }));
  fs.writeFileSync(path.join(dataDir, 'state-u_alice.json'), JSON.stringify({
    _rev: 1, lang: 'en', workouts: [{ id: 'w1', d: '2026-12-07', name: 'Push Day', entries: [] }], routines: [],
  }));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      PORT: '0',
      DATA_DIR: dataDir,
      ORIGIN: 'http://localhost:8080',
      RP_ID: 'localhost',
      LOOPVEIL_URL: loopveilUrl,
      LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A, 'ws-b': KEY_B }),
      LOOPVEIL_POLL_MS: '0',
    },
  });
  const h = { log: '', dataDir };
  child.stdout.on('data', d => h.log += d);
  child.stderr.on('data', d => h.log += d);
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  h.api = `http://127.0.0.1:${await boundPort(child, () => h.log)}`;
  h.call = async (method, p, body, uid = 'u_alice', extraHeaders = {}) => {
    const r = await fetch(h.api + p, {
      method,
      headers: { ...(uid ? cookieFor(uid) : { 'Content-Type': 'application/json' }), ...extraHeaders },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  };
  return h;
}

test('adapter rejects guests, browser-supplied account_id, and cross-origin requests, and isolates two users and two gyms', async t => {
  const lv = await makeMockLoopveil(t);
  const og = await startOpenGym(t, lv.url);

  // Unauthenticated / guest requests are rejected.
  assert.equal((await og.call('GET', '/api/my-gym', undefined, null)).status, 401);
  assert.equal((await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-1' }, null)).status, 401);

  // Browser-supplied account_id is rejected on every endpoint.
  assert.equal((await og.call('GET', '/api/my-gym?account_id=u_bob', undefined, 'u_alice')).status, 400);
  assert.equal((await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-1', account_id: 'u_bob' }, 'u_alice')).status, 400);
  assert.equal((await og.call('POST', '/api/my-gym/disconnect', { workspace_id: 'ws-a', account_id: 'u_bob' }, 'u_alice')).status, 400);

  // Origin check blocks cross-origin POST.
  assert.equal((await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-1' }, 'u_alice', { Origin: 'https://evil.example' })).status, 403);

  // Expired invitation fails cleanly.
  assert.equal((await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'expired-token' }, 'u_alice')).status, 409);

  // Alice links to ws-a, and duplicate claim with same invitation is idempotent.
  const c1 = await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-a' }, 'u_alice');
  assert.equal(c1.status, 200);
  assert.equal(c1.body.gym.gym.name, 'Alpha Gym');
  assert.equal(lv.state.links.has('ws-a:u_alice'), true);

  const c2 = await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-a' }, 'u_alice');
  assert.equal(c2.status, 200);
  assert.equal((await og.call('GET', '/api/my-gym', undefined, 'u_alice')).body.gyms.length, 1);

  // Alice also links to ws-b on the same openGym account.
  const cB = await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-b', invitation: 'tok-b' }, 'u_alice');
  assert.equal(cB.status, 200);
  const aliceGyms = await og.call('GET', '/api/my-gym', undefined, 'u_alice');
  assert.deepEqual(aliceGyms.body.gyms.map(g => g.workspace_id).sort(), ['ws-a', 'ws-b']);

  // Bob sees no gyms and cannot read or disconnect Alice's gym.
  assert.deepEqual((await og.call('GET', '/api/my-gym', undefined, 'u_bob')).body.gyms, []);
  assert.equal((await og.call('GET', '/api/my-gym?workspace_id=ws-a', undefined, 'u_bob')).status, 404);
  assert.equal((await og.call('POST', '/api/my-gym/disconnect', { workspace_id: 'ws-a' }, 'u_bob')).status, 404);

  // Offline mode preserves Alice's links and returns offline: true.
  lv.state.offline = true;
  const offRes = await og.call('GET', '/api/my-gym', undefined, 'u_alice');
  assert.equal(offRes.status, 200);
  assert.equal(offRes.body.offline, true);
  assert.equal(offRes.body.gyms.length, 2);
  lv.state.offline = false;

  // Revoking ws-a clears only ws-a while keeping ws-b and Alice's workouts intact.
  lv.state.revoked.add('ws-a:u_alice');
  const afterRevoke = await og.call('GET', '/api/my-gym', undefined, 'u_alice');
  assert.equal(afterRevoke.status, 200);
  assert.deepEqual(afterRevoke.body.revoked, ['ws-a']);
  assert.deepEqual(afterRevoke.body.gyms.map(g => g.workspace_id), ['ws-b']);

  const workouts = await og.call('GET', '/api/data', undefined, 'u_alice');
  assert.equal(workouts.status, 200);
  assert.equal(workouts.body.state.workouts.length, 1);
  assert.equal(workouts.body.state.workouts[0].name, 'Push Day');
});

test('reminder transport acknowledges only after confirmed delivery and deduplicates across retries', async t => {
  const lv = await makeMockLoopveil(t);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-lv-unit-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));

  let pushShouldSucceed = false;
  let pushAttempts = 0;
  const adapter = createLoopveil({
    dataDir,
    env: {
      LOOPVEIL_URL: lv.url,
      LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }),
      LOOPVEIL_POLL_MS: '0',
    },
    sendPush: async (_uid, _payload) => {
      pushAttempts += 1;
      if (pushShouldSucceed) return { attempted: 1, sent: 1, failed: 0, delivered: true };
      return { attempted: 1, sent: 0, failed: 1, delivered: false };
    },
  });

  // First claim/refresh fails push delivery -> reports error to Loopveil, does NOT ack rem-1.
  await adapter.claim({ accountId: 'u_alice', workspaceId: 'ws-a', invitation: 'tok-rem' });
  assert.equal(pushAttempts, 1);
  assert.equal(lv.state.acks.length, 1);
  assert.equal(lv.state.acks[0].error, 'Push notification delivery failed');
  assert.equal(lv.state.acks[0].delivered_jobs, undefined);

  // Retry with transport succeeding -> delivers rem-1 once and acknowledges delivered_jobs.
  pushShouldSucceed = true;
  await adapter.syncRemindersForUser('u_alice');
  assert.equal(pushAttempts, 2);
  assert.equal(lv.state.acks.length, 2);
  assert.deepEqual(lv.state.acks[1].delivered_jobs, ['rem-1']);

  // Subsequent poll does NOT re-send rem-1 because ws-a:rem-1 is deduplicated.
  await adapter.syncRemindersForUser('u_alice');
  assert.equal(pushAttempts, 2);
});

test('verifies HMAC-signed offline grants and invalidates cache on server sync revocation', async t => {
  const lv = await makeMockLoopveil(t);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-lv-offline-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));

  const adapter = createLoopveil({
    dataDir,
    env: {
      LOOPVEIL_URL: lv.url,
      LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }),
      LOOPVEIL_POLL_MS: '0',
    },
  });

  await adapter.claim({ accountId: 'u_alice', workspaceId: 'ws-a', invitation: 'tok-off' });
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + 3600;
  const grantId = 'g_1';
  const payload = `${grantId}|ws-a|gym_1|m-ws-a|u_alice|${nowSec}|${expSec}`;
  const sig = crypto.createHmac('sha256', KEY_A).update(payload).digest('hex');

  // Seed a signed grant into loopveil.json via handleServerSync + offline fallback check
  const storePath = path.join(dataDir, 'loopveil.json');
  const saved = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  saved.links[0].offlineGrant = {
    id: grantId, workspace_id: 'ws-a', gym_id: 'gym_1', member_id: 'm-ws-a', account_id: 'u_alice',
    issued_at: nowSec, expires_at: expSec, offline_access_allowed: true, signature: sig,
  };
  fs.writeFileSync(storePath, JSON.stringify(saved));

  // Reload adapter and simulate offline gate check -> valid signed grant is accepted
  const adapter2 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  lv.state.offline = true;
  const okGate = await adapter2.checkGate({ accountId: 'u_alice', workspaceId: 'ws-a' });
  assert.equal(okGate.allowed, true);
  assert.equal(okGate.offline, true);

  // Tampered signature must be rejected even when offline
  saved.links[0].offlineGrant.signature = '0'.repeat(64);
  fs.writeFileSync(storePath, JSON.stringify(saved));
  const adapter3 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  await assert.rejects(() => adapter3.checkGate({ accountId: 'u_alice', workspaceId: 'ws-a' }));

  // Server sync revocation immediately clears offlineGrant and blocks offline access
  saved.links[0].offlineGrant.signature = sig;
  fs.writeFileSync(storePath, JSON.stringify(saved));
  const adapter4 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  adapter4.handleServerSync({ workspaceId: 'ws-a', accountId: 'u_alice', active: false, accessStatus: 'REVOKED_CANCELLED', reason: 'Cancelled' });
  await assert.rejects(() => adapter4.checkGate({ accountId: 'u_alice', workspaceId: 'ws-a' }));

  // Unsigned offline grant (missing signature) must be rejected when offline
  saved.links[0].accessState = 'enabled';
  saved.links[0].offlineGrant = { expires_at: expSec, offline_access_allowed: true };
  fs.writeFileSync(storePath, JSON.stringify(saved));
  const adapter5 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  await assert.rejects(() => adapter5.checkGate({ accountId: 'u_alice', workspaceId: 'ws-a' }));

  // Unsigned / missing offline grant in listAndRefresh must be rejected when offline
  saved.links[0].accessState = 'enabled';
  saved.links[0].offlineGrant = null;
  if (saved.links[0].snapshot) saved.links[0].snapshot.offline_grant = null;
  fs.writeFileSync(storePath, JSON.stringify(saved));
  const adapter5b = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  const missingGrantRes = await adapter5b.listAndRefresh('u_alice');
  assert.equal(missingGrantRes.gyms.length, 0);
  assert.equal(missingGrantRes.blocked.length, 1);

  // Clock tamper (issued_at > 5 min in future) must be rejected when offline
  const futureIssued = nowSec + 3600;
  const futureExp = futureIssued + 3600;
  const futurePayload = `g_fut|ws-a|gym_1|m-ws-a|u_alice|${futureIssued}|${futureExp}`;
  const futureSig = crypto.createHmac('sha256', KEY_A).update(futurePayload).digest('hex');
  saved.links[0].offlineGrant = {
    id: 'g_fut', workspace_id: 'ws-a', gym_id: 'gym_1', member_id: 'm-ws-a', account_id: 'u_alice',
    issued_at: futureIssued, expires_at: futureExp, offline_access_allowed: true, signature: futureSig,
  };
  fs.writeFileSync(storePath, JSON.stringify(saved));
  const adapter6 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  await assert.rejects(() => adapter6.checkGate({ accountId: 'u_alice', workspaceId: 'ws-a' }));

  // Reconnecting after server revocation immediately revokes offline cache & blocks
  saved.links[0].offlineGrant = {
    id: grantId, workspace_id: 'ws-a', gym_id: 'gym_1', member_id: 'm-ws-a', account_id: 'u_alice',
    issued_at: nowSec, expires_at: expSec, offline_access_allowed: true, signature: sig,
  };
  fs.writeFileSync(storePath, JSON.stringify(saved));
  const adapter7 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  lv.state.offline = false;
  lv.state.revoked.add('ws-a:u_alice');
  const reconnected = await adapter7.listAndRefresh('u_alice');
  assert.deepEqual(reconnected.revoked, ['ws-a']);
  assert.equal(reconnected.gyms.length, 0);

  // handleGymStatusSync preserves pre-existing individual suspension when gym subscription restores
  adapter7.handleServerSync({ workspaceId: 'ws-a', accountId: 'u_alice', active: false, accessStatus: 'SUSPENDED_MANUAL', state: 'suspended', reason: 'Hold' });
  const adapter8 = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  adapter8.handleGymStatusSync({ workspaceId: 'ws-a', disabled: true });
  adapter8.handleGymStatusSync({ workspaceId: 'ws-a', disabled: false });
  const afterRestore = await adapter8.listAndRefresh('u_alice', { refresh: false });
  assert.equal(afterRestore.gyms.length, 0);
  assert.equal(afterRestore.blocked[0].state, 'suspended');
});

test('enforces commercial access on /api/data, allows /api/account/export when revoked, and recovers persistent links', async t => {
  const lv = await makeMockLoopveil(t);
  const og = await startOpenGym(t, lv.url);

  // Unlinked newly created account (u_bob) MUST NOT unlock /api/data or PUT /api/data in commercial mode.
  const bobGet0 = await og.call('GET', '/api/data', undefined, 'u_bob');
  assert.equal(bobGet0.status, 403);
  assert.equal(bobGet0.body.code, 'gym-access-required');
  const bobPut0 = await og.call('PUT', '/api/data', { state: { _rev: 0, workouts: [{ id: 'w-unauth', d: '2026-12-07', name: 'Illegal', entries: [] }], routines: [] } }, 'u_bob');
  assert.equal(bobPut0.status, 403);
  assert.equal(bobPut0.body.code, 'gym-access-required');

  // Guest / unauthenticated requests are rejected and config disables guest mode.
  const cfg = await og.call('GET', '/api/config', undefined, null);
  assert.equal(cfg.status, 200);
  assert.equal(cfg.body.allow_guest, false);
  assert.equal(cfg.body.commercial_mode, true);

  // Claim ws-a for Alice -> /api/data and PUT /api/data succeed.
  await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-a' }, 'u_alice');
  assert.equal((await og.call('GET', '/api/data', undefined, 'u_alice')).status, 200);
  assert.equal((await og.call('PUT', '/api/data', { state: { _rev: 1, workouts: [{ id: 'w1', d: '2026-12-07', name: 'Push Day', entries: [] }], routines: [] } }, 'u_alice')).status, 200);

  // Revoke ws-a -> /api/data, PUT /api/data, /api/tokens, /api/calendar, /api/watch/pair, and /api/media/missing are blocked (403), while /api/account/export preserves workout history.
  lv.state.revoked.add('ws-a:u_alice');
  assert.equal((await og.call('GET', '/api/data', undefined, 'u_alice')).status, 403);
  assert.equal((await og.call('PUT', '/api/data', { state: { _rev: 2, workouts: [], routines: [] } }, 'u_alice')).status, 403);
  assert.equal((await og.call('POST', '/api/watch/pair', {}, 'u_alice')).status, 403);
  assert.equal((await og.call('POST', '/api/media/missing', { hashes: [] }, 'u_alice')).status, 403);
  assert.equal((await og.call('GET', '/api/tokens', undefined, 'u_alice')).status, 403);
  assert.equal((await og.call('GET', '/api/calendar', undefined, 'u_alice')).status, 403);
  const exp = await og.call('GET', '/api/account/export', undefined, 'u_alice');
  assert.equal(exp.status, 200);
  assert.equal(exp.body.state.workouts[0].name, 'Push Day');

  // Restore ws-a -> persistent link returns immediately without re-inviting, and /api/data works again!
  lv.state.revoked.delete('ws-a:u_alice');
  const restored = await og.call('GET', '/api/my-gym', undefined, 'u_alice');
  assert.equal(restored.status, 200);
  assert.equal(restored.body.gyms.length, 1);
  assert.equal(restored.body.gyms[0].workspace_id, 'ws-a');
  assert.equal((await og.call('GET', '/api/data', undefined, 'u_alice')).status, 200);
});

test('fails closed in commercial mode when Loopveil gateway is unconfigured', async t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-comm-unconf-'));
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [{ id: 'u_unconf', name: 'unconf', created: Date.now(), creds: [], version: 0 }],
    creds: [],
    subs: [],
    invites: [],
  }));
  let log = '';
  const proc = spawn(process.execPath, ['server.js'], {
    cwd: API,
    env: {
      ...process.env,
      PORT: '0',
      BIND_HOST: '127.0.0.1',
      DATA_DIR: dataDir,
      ORIGIN: 'http://127.0.0.1:8080',
      RP_ID: '127.0.0.1',
      PASSWORD_LOGIN: '1',
      LOOPVEIL_COMMERCIAL: '1',
      LOOPVEIL_URL: '',
      LOOPVEIL_WORKSPACE_KEYS: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', d => log += d);
  proc.stderr.on('data', d => log += d);
  t.after(() => { try { proc.kill('SIGKILL'); } catch {} fs.rmSync(dataDir, { recursive: true, force: true }); });
  const port = await boundPort(proc, () => log);
  const baseUrl = `http://127.0.0.1:${port}`;
  const secret = fs.readFileSync(path.join(dataDir, 'secret'), 'utf8').trim();
  const payload = `u_unconf:${Date.now() + 3600000}:0`;
  const cookie = `gymsid=${payload}.${crypto.createHmac('sha256', secret).update(payload).digest('base64url')}`;
  const res = await fetch(`${baseUrl}/api/data`, { headers: { Cookie: cookie } });
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.code, 'gym-access-unavailable');
});

test('enforces ownership proof and rate limits on email OTP send and confirm', async t => {
  const lv = await makeMockLoopveil(t);
  const og = await startOpenGym(t, lv.url);
  await og.call('POST', '/api/my-gym/claim', { workspace_id: 'ws-a', invitation: 'tok-a' }, 'u_alice');
  // Calling verify/send with an unsolicited email when user has none must require proveOwner (400/401/403)
  const rUnowned = await og.call('POST', '/api/account/email/verify/send', { email: 'new@example.com' }, 'u_alice');
  assert.ok([400, 401, 403].includes(rUnowned.status), `Expected owner proof rejection, got ${rUnowned.status}`);
  // Repeated wrong OTP confirm attempts hit address throttle (429) or otp-invalid (400) cleanly
  let gotLockedOrInvalid = false;
  for (let i = 0; i < 25; i++) {
    const r = await og.call('POST', '/api/account/email/verify/confirm', { code: '000000' }, 'u_alice');
    if (r.status === 429) { gotLockedOrInvalid = true; break; }
  }
  assert.ok(gotLockedOrInvalid, 'Expected rate-limit lock (429) after repeated OTP confirm failures');
});

test('blocks unlinked users on integrations and watch routes in commercial mode and enforces offline grant on refresh=false', async t => {
  const lv = await makeMockLoopveil(t);
  const og = await startOpenGym(t, lv.url);
  assert.equal((await og.call('GET', '/api/integrations', undefined, 'u_bob')).status, 403);
  assert.equal((await og.call('GET', '/api/watch/links', undefined, 'u_bob')).status, 403);
  assert.equal((await og.call('POST', '/api/watch/ack', { ids: ['e1'] }, 'u_bob')).status, 403);

  // Expired signed offline grant must be rejected even when listAndRefresh(..., { refresh: false }) is called
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-lv-norefresh-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));
  const nowSec = Math.floor(Date.now() / 1000);
  const expPast = nowSec - 60;
  const sig = crypto.createHmac('sha256', KEY_A).update(`g_exp|ws-a|gym_1|m1|u_alice|${nowSec - 3600}|${expPast}`).digest('hex');
  fs.writeFileSync(path.join(dataDir, 'loopveil.json'), JSON.stringify({
    links: [{
      accountId: 'u_alice',
      workspaceId: 'ws-a',
      memberId: 'm1',
      accessState: 'enabled',
      offlineGrant: {
        id: 'g_exp', workspace_id: 'ws-a', gym_id: 'gym_1', member_id: 'm1', account_id: 'u_alice',
        issued_at: nowSec - 3600, expires_at: expPast, offline_access_allowed: true, signature: sig,
      },
    }],
    deliveredJobs: {},
  }));
  const adapter = createLoopveil({
    dataDir,
    env: { LOOPVEIL_URL: lv.url, LOOPVEIL_WORKSPACE_KEYS: JSON.stringify({ 'ws-a': KEY_A }), LOOPVEIL_POLL_MS: '0' },
  });
  const res = await adapter.listAndRefresh('u_alice', { refresh: false });
  assert.equal(res.gyms.length, 0);
  assert.equal(res.blocked.length, 1);
  assert.equal(res.blocked[0].state, 'offline_expired');
});
