/* Loopveil gym-dashboard adapter for openGym.
 *
 * Keeps gym memberships, payments, and reminders out of per-user workout files (state-<uid>.json).
 * Every caller-facing method derives account_id exclusively from the verified openGym session;
 * workspace bearer keys and Loopveil URLs stay server-side in environment variables.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from './durable.js';

const REQUEST_TIMEOUT_MS = Math.max(1000, +(process.env.LOOPVEIL_TIMEOUT_MS || 10000) || 10000);
const MAX_DELIVERED_JOBS = 5000;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export class LoopveilError extends Error {
  constructor(status, code, message, extra = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export function loopveilConfig(env = process.env) {
  const url = String(env.LOOPVEIL_URL || '').trim().replace(/\/+$/, '');
  const keys = {};
  const rawMap = String(env.LOOPVEIL_WORKSPACE_KEYS || env.LOOPVEIL_OPENGYM_WORKSPACE_KEYS || '').trim();
  if (rawMap) {
    try {
      const parsed = JSON.parse(rawMap);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [ws, key] of Object.entries(parsed)) {
          const cleanWs = String(ws || '').trim();
          if (cleanWs && typeof key === 'string' && key.length >= 32) {
            keys[cleanWs] = key;
          }
        }
      }
    } catch {
      // Malformed JSON leaves keys empty; adapter reports unconfigured.
    }
  }
  const singleWs = String(env.LOOPVEIL_WORKSPACE_ID || '').trim();
  const singleKey = String(env.LOOPVEIL_WORKSPACE_KEY || '');
  if (singleWs && singleKey.length >= 32 && !keys[singleWs]) {
    keys[singleWs] = singleKey;
  }
  const master = String(env.LOOPVEIL_MASTER_KEY || '').trim();
  const masterKey = master.length >= 32 ? master : '';
  return {
    url,
    keys,
    masterKey,
    configured: Boolean(url && (Object.keys(keys).length > 0 || masterKey)),
  };
}

export function keyForWorkspace(cfg, workspaceId) {
  const ws = String(workspaceId || '').trim();
  if (!ws) return '';
  if (cfg.keys[ws]) return cfg.keys[ws];
  if (cfg.masterKey) {
    return crypto.createHmac('sha256', cfg.masterKey).update('loopveil-ws:' + ws).digest('hex');
  }
  return '';
}

export function assertNoClientAccountId(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return;
  if ('account_id' in body || 'accountId' in body || 'user_id' in body || 'userId' in body) {
    throw new LoopveilError(400, 'forbidden-field', 'account_id cannot be supplied by the browser');
  }
}

function sanitizeImage(raw) {
  if (typeof raw !== 'string' || !raw) return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw) && raw.length <= 400000) return raw;
  return '';
}

function sanitizeGymBrand(gym) {
  const g = gym && typeof gym === 'object' ? gym : {};
  return {
    gym_id: String(g.gym_id || '').slice(0, 80),
    slug: String(g.slug || '').slice(0, 60),
    workspace_id: g.workspace_id ? String(g.workspace_id).slice(0, 80) : undefined,
    name: String(g.name || 'Gym').slice(0, 120),
    primary_color: HEX_COLOR.test(String(g.primary_color || g.accent || '')) ? String(g.primary_color || g.accent) : '#0762DA',
    accent: HEX_COLOR.test(String(g.accent || '')) ? String(g.accent) : '#0762DA',
    logo: sanitizeImage(g.logo),
    location: String(g.location || '').slice(0, 200),
    city: String(g.city || '').slice(0, 100),
    phone: String(g.phone || '').slice(0, 40),
    email: String(g.email || '').slice(0, 200),
    timezone: String(g.timezone || 'Asia/Kolkata').slice(0, 80),
    contact: [g.phone, g.email, g.location].filter(Boolean).join(' · ').slice(0, 240),
    app_enabled: g.app_enabled !== false,
    subscription_active: g.subscription_active !== false,
  };
}

function sanitizeSnapshot(snap) {
  return {
    gym: sanitizeGymBrand(snap?.gym),
    state: String(snap?.state || 'enabled'),
    access_state: String(snap?.access_state || snap?.state || 'ACTIVE'),
    reason_code: String(snap?.reason_code || 'ELIGIBLE'),
    member_code: String(snap?.member_code || '').slice(0, 40),
    membership_status: String(snap?.membership_status || 'active'),
    payment_status: String(snap?.payment_status || 'paid'),
    outstanding_amount: Number.isFinite(Number(snap?.outstanding_amount)) ? Number(snap.outstanding_amount) : 0,
    membership_expires_at: snap?.membership_expires_at ? String(snap.membership_expires_at).slice(0, 20) : null,
    grace_period_ends_at: snap?.grace_period_ends_at ? String(snap.grace_period_ends_at).slice(0, 20) : null,
    features_restricted: Boolean(snap?.features_restricted),
    in_grace_period: Boolean(snap?.in_grace_period),
    offline_grant: snap?.offline_grant && typeof snap.offline_grant === 'object' ? snap.offline_grant : null,
    access_status: snap?.access_status && typeof snap.access_status === 'object' ? snap.access_status : null,
    policy: snap?.policy && typeof snap.policy === 'object' ? snap.policy : { leaderboard_enabled: true },
    notifications: Array.isArray(snap?.notifications)
      ? snap.notifications.map(n => ({
          id: String(n?.id || '').slice(0, 100),
          kind: String(n?.kind || 'info').slice(0, 40),
          title: String(n?.title || '').slice(0, 120),
          message: String(n?.message || '').slice(0, 400),
          created_at: String(n?.created_at || '').slice(0, 40),
        })).filter(n => n.id)
      : [],
    memberships: Array.isArray(snap?.memberships)
      ? snap.memberships.map(m => ({
          name: String(m?.name || '').slice(0, 120),
          start: String(m?.start || '').slice(0, 20),
          end: String(m?.end || '').slice(0, 20),
          fee: Number.isFinite(Number(m?.fee)) ? Number(m.fee) : 0,
          payment_due_date: m?.payment_due_date ? String(m.payment_due_date).slice(0, 20) : null,
          cancelled_at: m?.cancelled_at ? String(m.cancelled_at).slice(0, 40) : null,
        }))
      : [],
    payments: Array.isArray(snap?.payments)
      ? snap.payments.map(p => ({
          receipt_no: String(p?.receipt_no || '').slice(0, 60),
          amount: Number.isFinite(Number(p?.amount)) ? Number(p.amount) : 0,
          day: String(p?.day || '').slice(0, 20),
          reversed_day: p?.reversed_day ? String(p.reversed_day).slice(0, 20) : null,
        }))
      : [],
    reminders: Array.isArray(snap?.reminders)
      ? snap.reminders.map(r => ({
          id: String(r?.id || '').slice(0, 100),
          due_on: String(r?.due_on || '').slice(0, 20),
          expires: String(r?.expires || '').slice(0, 20),
        })).filter(r => r.id)
      : [],
  };
}

function publicLinkView(link, { offline = false } = {}) {
  const snap = link.snapshot || null;
  const grant = link.offlineGrant || snap?.offline_grant || null;
  const grantDisabled = Boolean(grant && grant.offline_access_allowed === false);
  const grantExpired = Boolean(offline && grant && (grantDisabled || (grant.expires_at && (Date.now() / 1000) > grant.expires_at)));
  return {
    workspace_id: link.workspaceId,
    member_id: link.memberId,
    member_code: snap?.member_code || link.memberCode || '',
    linked_at: link.linkedAt,
    last_sync_at: link.lastSyncAt || null,
    last_error: link.lastError || null,
    offline,
    offline_grant: grant,
    offline_grant_expired: grantExpired,
    state: link.accessState || snap?.state || 'enabled',
    access_state: link.accessState || snap?.access_state || snap?.state || 'enabled',
    access_status: link.logicalStatus || snap?.access_status?.status || snap?.access_state || 'ACTIVE',
    reason_code: link.reasonCode || snap?.reason_code || '',
    blocked_reason: link.blockedReason || '',
    membership_status: link.membershipStatus || snap?.membership_status || 'active',
    payment_status: link.paymentStatus || snap?.payment_status || 'paid',
    outstanding_amount: Number.isFinite(Number(link.outstandingAmount)) ? Number(link.outstandingAmount) : (snap?.outstanding_amount || 0),
    membership_expires_at: link.membershipExpiresAt || snap?.membership_expires_at || null,
    grace_period_ends_at: link.gracePeriodEndsAt || snap?.grace_period_ends_at || null,
    suspended_until: link.suspendedUntil || null,
    features_restricted: Boolean(snap?.features_restricted),
    in_grace_period: Boolean(snap?.in_grace_period),
    access_detail: snap?.access_status || null,
    policy: snap?.policy || { leaderboard_enabled: true },
    gym: snap?.gym || link.gymBrand || null,
    notifications: grantExpired ? [] : (snap?.notifications || []),
    memberships: grantExpired ? [] : (snap?.memberships || []),
    payments: grantExpired ? [] : (snap?.payments || []),
    reminders: grantExpired ? [] : (snap?.reminders || []),
  };
}

export function createLoopveil({
  dataDir,
  env = process.env,
  fetchImpl = globalThis.fetch,
  sendPush = async () => ({ attempted: 0, sent: 0, failed: 0, delivered: false }),
  isUserActive = () => true,
  onAccessChange = () => {},
  pollMs = Math.max(0, +(env.LOOPVEIL_POLL_MS ?? 60000) || 0),
} = {}) {
  const cfg = loopveilConfig(env);
  const storeFile = path.join(dataDir, 'loopveil.json');
  let state = loadState();
  let pollTimer = null;

  function loadState() {
    try {
      const raw = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
      const links = Array.isArray(raw?.links) ? raw.links.filter(l => l && l.accountId && l.workspaceId) : [];
      const deliveredJobs = raw?.deliveredJobs && typeof raw.deliveredJobs === 'object' && !Array.isArray(raw.deliveredJobs)
        ? raw.deliveredJobs
        : {};
      return { links, deliveredJobs };
    } catch {
      return { links: [], deliveredJobs: {} };
    }
  }

  function saveState() {
    const entries = Object.entries(state.deliveredJobs);
    if (entries.length > MAX_DELIVERED_JOBS) {
      entries.sort((a, b) => (a[1] || 0) - (b[1] || 0));
      state.deliveredJobs = Object.fromEntries(entries.slice(entries.length - MAX_DELIVERED_JOBS));
    }
    atomicWrite(storeFile, JSON.stringify(state, null, 2), 0o600);
  }

  function requireWorkspace(workspaceId) {
    const ws = String(workspaceId || '').trim();
    if (!ws || ws.length > 200) throw new LoopveilError(400, 'invalid-workspace', 'Valid workspace_id is required');
    if (!cfg.url) throw new LoopveilError(503, 'not-configured', 'Loopveil integration is not configured on this server');
    const key = keyForWorkspace(cfg, ws);
    if (!key) throw new LoopveilError(403, 'unknown-workspace', 'This gym workspace is not authorized on this server');
    return { ws, key };
  }

  function authorizeWorkspaceRequest(workspaceId, authHeader) {
    const key = keyForWorkspace(cfg, workspaceId);
    if (!key || typeof authHeader !== 'string') return false;
    const expected = Buffer.from('Bearer ' + key, 'utf8');
    const actual = Buffer.from(authHeader, 'utf8');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  async function postIntegration(workspaceId, routePath, body = {}) {
    const { ws, key } = requireWorkspace(workspaceId);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetchImpl(`${cfg.url}${routePath}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({ ...body, workspace_id: ws }),
        signal: controller.signal,
      });
      const text = await response.text();
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch { json = null; }
      if (response.status >= 500) {
        throw new LoopveilError(503, 'offline', 'Gym dashboard is temporarily unavailable');
      }
      if (!response.ok) {
        const msg = json?.error || `Gym request failed (${response.status})`;
        const code = response.status === 401 ? 'unauthorized'
          : response.status === 404 ? 'not-found'
          : response.status === 409 ? 'conflict'
          : response.status === 403 ? 'forbidden'
          : 'bad-request';
        throw new LoopveilError(response.status, code, msg);
      }
      return json || {};
    } catch (err) {
      if (err instanceof LoopveilError) throw err;
      throw new LoopveilError(503, 'offline', 'Could not reach the gym server');
    } finally {
      clearTimeout(timer);
    }
  }

  async function getPublic(routePath) {
    if (!cfg.url) throw new LoopveilError(503, 'not-configured', 'Loopveil integration is not configured');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetchImpl(`${cfg.url}${routePath}`, { method: 'GET', signal: controller.signal });
      const text = await response.text();
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch { json = null; }
      if (!response.ok) {
        throw new LoopveilError(response.status, response.status === 404 ? 'not-found' : 'bad-request', json?.error || 'Request failed');
      }
      return json || {};
    } catch (err) {
      if (err instanceof LoopveilError) throw err;
      throw new LoopveilError(503, 'offline', 'Could not reach the gym server');
    } finally {
      clearTimeout(timer);
    }
  }

  async function deliverReminders(link, snap) {
    const reminders = Array.isArray(snap?.reminders) ? snap.reminders : [];
    const pending = reminders.filter(r => !state.deliveredJobs[`${link.workspaceId}:${r.id}`]);
    if (!pending.length) {
      if (link.hadAckError) {
        try {
          await postIntegration(link.workspaceId, '/api/integration/ack', { delivered_jobs: [] });
          link.hadAckError = false;
          saveState();
        } catch {
          // Will retry on next refresh/poll.
        }
      }
      return { delivered: 0, failed: 0, pending: 0 };
    }

    const deliveredIds = [];
    let failed = 0;
    const gymName = snap?.gym?.name || 'Your gym';
    for (const r of pending) {
      const payload = {
        title: `${gymName} membership reminder`,
        body: r.expires ? `Membership expires on ${r.expires}` : `Renewal reminder due ${r.due_on}`,
        tag: `loopveil-${link.workspaceId}-${r.id}`,
        url: '#/my-gym',
      };
      let res;
      try {
        res = await sendPush(link.accountId, payload);
      } catch {
        res = { attempted: 1, sent: 0, failed: 1, delivered: false };
      }
      if (res?.delivered) {
        state.deliveredJobs[`${link.workspaceId}:${r.id}`] = Date.now();
        deliveredIds.push(r.id);
      } else if ((res?.attempted || 0) > 0) {
        failed += 1;
      }
    }

    if (deliveredIds.length > 0) {
      try {
        await postIntegration(link.workspaceId, '/api/integration/ack', { delivered_jobs: deliveredIds });
        link.hadAckError = false;
      } catch {
        // Keep dedup records locally; Loopveil ack can be retried later.
      }
      saveState();
    } else if (failed > 0) {
      link.hadAckError = true;
      saveState();
      try {
        await postIntegration(link.workspaceId, '/api/integration/ack', { error: 'Push notification delivery failed' });
      } catch {
        // Offline while reporting failure.
      }
    }
    return { delivered: deliveredIds.length, failed, pending: pending.length };
  }

  function findLink(accountId, workspaceId) {
    return state.links.find(l => l.accountId === accountId && l.workspaceId === workspaceId) || null;
  }

  function removeLink(accountId, workspaceId) {
    const before = state.links.length;
    state.links = state.links.filter(l => !(l.accountId === accountId && l.workspaceId === workspaceId));
    if (state.links.length !== before) {
      saveState();
      return true;
    }
    return false;
  }

  async function refreshSingleLink(link) {
    try {
      const raw = await postIntegration(link.workspaceId, '/api/integration/snapshot', {
        account_id: link.accountId,
      });
      if (!raw || raw.enabled === false) {
        const blockState = raw?.state || 'revoked';
        const reasonCode = raw?.reason_code || '';
        const gymBrand = raw?.gym ? sanitizeGymBrand(raw.gym) : (link.gymBrand || link.snapshot?.gym || null);
        const reason = raw?.reason || raw?.message || '';
        try { onAccessChange({ accountId: link.accountId, workspaceId: link.workspaceId, active: false, state: blockState, gym: gymBrand }); } catch {}
        if (reasonCode === 'ACCOUNT_DISCONNECTED') {
          removeLink(link.accountId, link.workspaceId);
          return { status: 'revoked', state: 'revoked', reason_code: reasonCode, workspaceId: link.workspaceId, gym: gymBrand, reason };
        }
        // Clear private snapshot & offline grant, keep persistent link record with blocked/revoked state so restoration recovers automatically.
        link.snapshot = null;
        link.offlineGrant = null;
        link.accessState = blockState;
        link.logicalStatus = raw?.access_status || (blockState === 'revoked' ? 'REVOKED_MANUAL' : '');
        link.reasonCode = reasonCode || (blockState === 'revoked' ? 'MANUAL_REVOCATION' : '');
        link.blockedReason = reason;
        link.membershipStatus = raw?.membership_status || '';
        link.paymentStatus = raw?.payment_status || '';
        link.outstandingAmount = Number(raw?.outstanding_amount || 0);
        link.membershipExpiresAt = raw?.membership_expires_at || null;
        link.gracePeriodEndsAt = raw?.grace_period_ends_at || null;
        link.suspendedUntil = raw?.suspended_until || null;
        if (gymBrand) link.gymBrand = gymBrand;
        link.lastSyncAt = Date.now();
        saveState();
        if (blockState === 'revoked') {
          return {
            status: 'revoked',
            state: 'revoked',
            access_status: link.logicalStatus || 'REVOKED_MANUAL',
            reason_code: link.reasonCode || 'MANUAL_REVOCATION',
            workspaceId: link.workspaceId,
            gym: gymBrand,
            reason,
            view: publicLinkView(link, { offline: false }),
          };
        }
        return {
          status: 'blocked',
          state: blockState,
          access_status: link.logicalStatus,
          reason_code: link.reasonCode,
          outstanding_amount: link.outstandingAmount,
          membership_status: link.membershipStatus,
          payment_status: link.paymentStatus,
          membership_expires_at: link.membershipExpiresAt,
          grace_period_ends_at: link.gracePeriodEndsAt,
          suspended_until: link.suspendedUntil,
          workspaceId: link.workspaceId,
          gym: gymBrand,
          reason,
          view: publicLinkView(link, { offline: false }),
        };
      }
      const snap = sanitizeSnapshot(raw);
      link.snapshot = snap;
      link.gymBrand = snap.gym;
      link.offlineGrant = snap.offline_grant || null;
      link.accessState = 'enabled';
      link.logicalStatus = snap.access_state || 'ACTIVE';
      link.reasonCode = snap.reason_code || 'ELIGIBLE';
      link.blockedReason = '';
      link.membershipStatus = snap.membership_status;
      link.paymentStatus = snap.payment_status;
      link.outstandingAmount = snap.outstanding_amount;
      link.membershipExpiresAt = snap.membership_expires_at;
      link.gracePeriodEndsAt = snap.grace_period_ends_at;
      link.suspendedUntil = null;
      link.memberCode = snap.member_code || link.memberCode;
      link.lastSyncAt = Date.now();
      link.lastError = null;
      saveState();
      try { onAccessChange({ accountId: link.accountId, workspaceId: link.workspaceId, active: true, state: 'enabled', gym: snap.gym }); } catch {}
      await deliverReminders(link, snap);
      return { status: 'ok', view: publicLinkView(link, { offline: false }) };
    } catch (err) {
      if (err instanceof LoopveilError && err.status === 404) {
        const gymBrand = link.gymBrand || link.snapshot?.gym || null;
        try { onAccessChange({ accountId: link.accountId, workspaceId: link.workspaceId, active: false, state: 'revoked', gym: gymBrand }); } catch {}
        removeLink(link.accountId, link.workspaceId);
        return { status: 'revoked', state: 'revoked', workspaceId: link.workspaceId, gym: gymBrand, reason: '' };
      }
      link.lastError = err instanceof LoopveilError ? err.message : 'Gym server unreachable';
      saveState();
      return { status: 'offline', view: publicLinkView(link, { offline: true }), error: link.lastError };
    }
  }

  async function getBrand(arg) {
    const opts = typeof arg === 'object' && arg ? arg : { slug: String(arg || '') };
    const slugVal = String(opts.slug || '').trim();
    const wsVal = String(opts.workspaceId || opts.workspace_id || '').trim();
    const q = slugVal
      ? `slug=${encodeURIComponent(slugVal)}`
      : `workspace=${encodeURIComponent(wsVal)}`;
    const raw = await getPublic(`/api/public/gym?${q}`);
    return { ok: true, gym: sanitizeGymBrand(raw) };
  }

  async function resolveWorkspace({ workspaceId = '', slug = '' } = {}) {
    const cleanWs = String(workspaceId || '').trim();
    if (cleanWs) return cleanWs;
    const cleanSlug = String(slug || '').trim();
    if (!cleanSlug) return '';
    const brand = await getBrand({ slug: cleanSlug });
    return String(brand?.gym?.workspace_id || '').trim();
  }

  async function claim({ accountId, workspaceId, workspaceSlug = '', invitation, accountName = '', accountEmail = '', accountEmailVerified = false, otp = '' }) {
    if (!accountId) throw new LoopveilError(401, 'unauthorized', 'Sign in required');
    const token = String(invitation || '').trim();
    if (!token || token.length > 200) {
      throw new LoopveilError(400, 'invalid-invitation', 'Invitation token is missing or invalid');
    }
    const resolvedWs = await resolveWorkspace({ workspaceId, slug: workspaceSlug });
    const { ws } = requireWorkspace(resolvedWs);
    const linked = await postIntegration(ws, '/api/integration/claim', {
      invitation: token,
      account_id: accountId,
      account_name: String(accountName || '').slice(0, 120),
      account_email: String(accountEmail || '').slice(0, 200),
      account_email_verified: Boolean(accountEmailVerified),
      ...(otp ? { otp: String(otp).trim().slice(0, 20) } : {}),
    });
    let link = findLink(accountId, ws);
    if (!link) {
      link = {
        accountId,
        workspaceId: ws,
        memberId: String(linked.member_id || ''),
        memberCode: String(linked.member_code || ''),
        accessState: linked.status || 'enabled',
        linkedAt: new Date().toISOString(),
        lastSyncAt: null,
        lastError: null,
        hadAckError: false,
        snapshot: null,
        offlineGrant: null,
      };
      state.links.push(link);
    } else {
      link.memberId = String(linked.member_id || link.memberId || '');
      link.memberCode = String(linked.member_code || link.memberCode || '');
      link.accessState = linked.status || link.accessState || 'enabled';
    }
    saveState();

    const refreshed = await refreshSingleLink(link);
    if (refreshed.status === 'revoked') {
      throw new LoopveilError(409, 'revoked', 'This gym membership is currently disabled');
    }
    if (refreshed.status === 'blocked') {
      return {
        ok: true,
        status: refreshed.state,
        blocked: true,
        reason: refreshed.reason,
        gym: refreshed.view,
      };
    }
    return {
      ok: true,
      status: 'enabled',
      offline: refreshed.status === 'offline',
      gym: refreshed.view,
    };
  }

  async function reconcileAccountLinks(accountId) {
    if (!accountId || !cfg.configured) return null;
    if (!cfg.masterKey) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetchImpl(`${cfg.url}/api/integration/account-links`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.masterKey}`,
        },
        body: JSON.stringify({ account_id: accountId }),
        signal: controller.signal,
      });
      if (!response.ok) return null;
      const data = await response.json().catch(() => null);
      if (!data || !Array.isArray(data.links)) return null;
      const serverWs = new Set();
      let changed = false;
      for (const item of data.links) {
        const ws = String(item.workspace_id || '').trim();
        if (!ws) continue;
        serverWs.add(ws);
        let link = findLink(accountId, ws);
        const gymBrand = item.gym ? sanitizeGymBrand(item.gym) : null;
        if (!link) {
          link = {
            accountId,
            workspaceId: ws,
            memberId: String(item.member_id || ''),
            memberCode: String(item.member_code || ''),
            accessState: item.allowed ? 'enabled' : (item.state || 'revoked'),
            logicalStatus: item.access_status || 'ACTIVE',
            reasonCode: item.reason_code || '',
            blockedReason: item.allowed ? '' : (item.reason || ''),
            linkedAt: item.linked_at || new Date().toISOString(),
            lastSyncAt: null,
            lastError: null,
            hadAckError: false,
            snapshot: null,
            offlineGrant: null,
            gymBrand,
          };
          state.links.push(link);
          changed = true;
        } else {
          if (item.member_id && !link.memberId) { link.memberId = String(item.member_id); changed = true; }
          if (item.member_code && !link.memberCode) { link.memberCode = String(item.member_code); changed = true; }
          if (gymBrand && !link.gymBrand) { link.gymBrand = gymBrand; changed = true; }
        }
      }
      // Drop stale links that were explicitly disconnected on Loopveil (except local pending_approval requests).
      const beforeLen = state.links.length;
      state.links = state.links.filter(l => l.accountId !== accountId || serverWs.has(l.workspaceId) || l.accessState === 'pending_approval');
      if (state.links.length !== beforeLen) changed = true;
      if (changed) saveState();
      return data;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function listAndRefresh(accountId, { workspaceId = null, refresh = true } = {}) {
    if (!accountId) throw new LoopveilError(401, 'unauthorized', 'Sign in required');
    if (refresh) {
      await reconcileAccountLinks(accountId);
    }
    let mine = state.links.filter(l => l.accountId === accountId);
    if (workspaceId) {
      const ws = String(workspaceId).trim();
      mine = mine.filter(l => l.workspaceId === ws);
      if (!mine.length) {
        if (!refresh) {
          throw new LoopveilError(404, 'not-linked', 'This gym is not linked to your account');
        }
        const gate = await checkGate(accountId, ws);
        return { configured: cfg.configured, gyms: [], revoked: [], blocked: [gate], offline: false };
      }
    }
    if (!refresh) {
      const gyms = [];
      const blocked = [];
      for (const l of mine) {
        if ((l.accessState || 'enabled') !== 'enabled') {
          blocked.push(publicLinkView(l, { offline: false }));
          continue;
        }
        const grant = l.offlineGrant || l.snapshot?.offline_grant;
        if (!verifySignedOfflineGrant(l.workspaceId, l.accountId, grant)) {
          const view = publicLinkView(l, { offline: true });
          blocked.push({
            ...view,
            offline_grant_expired: true,
            state: 'offline_expired',
            access_status: 'OFFLINE_EXPIRED',
            reason: view.blocked_reason || 'Offline access grant expired or unavailable. Reconnect to verify access.',
            notifications: [],
            memberships: [],
            payments: [],
            reminders: [],
          });
        } else {
          gyms.push(publicLinkView(l, { offline: false }));
        }
      }
      return {
        configured: cfg.configured,
        gyms,
        blocked,
        revoked: [],
        offline: false,
      };
    }
    const gyms = [];
    const revoked = [];
    const blocked = [];
    let offline = false;
    for (const link of [...mine]) {
      const outcome = await refreshSingleLink(link);
      if (outcome.status === 'revoked') {
        revoked.push(outcome.workspaceId);
        blocked.push({
          ...(outcome.view || {}),
          workspace_id: outcome.workspaceId,
          state: 'revoked',
          access_status: outcome.access_status || 'REVOKED_MANUAL',
          reason_code: outcome.reason_code || 'MANUAL_REVOCATION',
          reason: outcome.reason || '',
          gym: outcome.gym || null,
        });
      } else if (outcome.status === 'blocked') {
        blocked.push({
          ...(outcome.view || {}),
          workspace_id: outcome.workspaceId,
          state: outcome.state,
          access_status: outcome.access_status || outcome.state,
          reason_code: outcome.reason_code || '',
          reason: outcome.reason || '',
          outstanding_amount: outcome.outstanding_amount || 0,
          gym: outcome.gym || null,
        });
      } else if (outcome.status === 'offline') {
        offline = true;
        const grant = link.offlineGrant || link.snapshot?.offline_grant;
        const hasValidGrant = verifySignedOfflineGrant(link.workspaceId, link.accountId, grant);
        if ((link.accessState || 'enabled') !== 'enabled' || !hasValidGrant) {
          blocked.push({
            ...outcome.view,
            offline_grant_expired: true,
            state: (link.accessState || 'enabled') !== 'enabled' ? link.accessState : 'offline_expired',
            access_status: (link.accessState || 'enabled') !== 'enabled' ? (link.logicalStatus || link.accessState) : 'OFFLINE_EXPIRED',
            reason: outcome.view?.blocked_reason || 'Offline access grant expired or unavailable. Reconnect to verify access.',
          });
        } else {
          gyms.push(outcome.view);
        }
      } else {
        gyms.push(outcome.view);
      }
    }
    return { configured: cfg.configured, gyms, revoked, blocked, offline };
  }

  function verifySignedOfflineGrant(workspaceId, accountId, grant) {
    if (!grant || typeof grant !== 'object') return false;
    if (grant.offline_access_allowed === false) return false;
    if (!grant.signature || !grant.id || !grant.gym_id || !grant.member_id || !grant.issued_at || !grant.expires_at) {
      return false;
    }
    const nowSec = Date.now() / 1000;
    if (nowSec > Number(grant.expires_at)) return false;
    if (nowSec + 300 < Number(grant.issued_at)) return false;
    if (grant.workspace_id && grant.workspace_id !== workspaceId) return false;
    if (grant.account_id && grant.account_id !== accountId) return false;
    const key = keyForWorkspace(cfg, workspaceId);
    if (!key) return false;
    const payload = `${grant.id}|${workspaceId}|${grant.gym_id}|${grant.member_id}|${accountId}|${grant.issued_at}|${grant.expires_at}`;
    const expectedHex = crypto.createHmac('sha256', key).update(payload).digest('hex');
    const expectedBuf = Buffer.from(expectedHex, 'utf8');
    const actualBuf = Buffer.from(String(grant.signature || ''), 'utf8');
    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      return false;
    }
    return true;
  }

  function handleServerSync({ workspaceId, accountId, active, accessStatus = '', state: syncState = '', reasonCode = '', reason = '', outstandingAmount = 0, membershipStatus = '', paymentStatus = '' }) {
    const ws = String(workspaceId || '').trim();
    const acct = String(accountId || '').trim();
    if (!ws || !acct) return;
    let link = findLink(acct, ws);
    if (!link) {
      if (reasonCode === 'ACCOUNT_DISCONNECTED') return;
      link = {
        accountId: acct,
        workspaceId: ws,
        memberId: '',
        memberCode: '',
        accessState: active ? 'enabled' : (syncState || 'revoked'),
        logicalStatus: accessStatus || (active ? 'ACTIVE' : 'REVOKED_MANUAL'),
        linkedAt: new Date().toISOString(),
        lastSyncAt: Date.now(),
        lastError: null,
        hadAckError: false,
        snapshot: null,
        offlineGrant: null,
      };
      state.links.push(link);
    }
    if (reasonCode === 'ACCOUNT_DISCONNECTED') {
      removeLink(acct, ws);
      try { onAccessChange({ accountId: acct, workspaceId: ws, active: false, state: 'revoked', gym: link.gymBrand || null }); } catch {}
      return;
    }
    if (!active) {
      link.snapshot = null;
      link.offlineGrant = null;
      link.accessState = syncState || (accessStatus === 'REVOKED_CANCELLED' ? 'membership_cancelled' : accessStatus === 'SUSPENDED_PAYMENT' ? 'payment_overdue' : accessStatus === 'SUSPENDED_MEMBERSHIP' ? 'membership_expired' : accessStatus === 'SUSPENDED_MANUAL' ? 'suspended' : 'revoked');
      link.logicalStatus = accessStatus || link.accessState;
      link.reasonCode = reasonCode || '';
      link.blockedReason = reason || '';
      link.outstandingAmount = Number(outstandingAmount || 0);
      if (membershipStatus) link.membershipStatus = membershipStatus;
      if (paymentStatus) link.paymentStatus = paymentStatus;
      link.lastSyncAt = Date.now();
      saveState();
      try { onAccessChange({ accountId: acct, workspaceId: ws, active: false, state: link.accessState, gym: link.gymBrand || null }); } catch {}
    } else {
      link.accessState = 'enabled';
      link.logicalStatus = accessStatus || 'ACTIVE';
      link.reasonCode = reasonCode || 'ELIGIBLE';
      link.blockedReason = '';
      link.lastSyncAt = Date.now();
      saveState();
      try { onAccessChange({ accountId: acct, workspaceId: ws, active: true, state: 'enabled', gym: link.gymBrand || null }); } catch {}
    }
  }

  function handleGymStatusSync({ workspaceId, disabled }) {
    const ws = String(workspaceId || '').trim();
    if (!ws) return;
    let changed = false;
    for (const link of state.links) {
      if (link.workspaceId !== ws) continue;
      if (disabled) {
        if (link.accessState !== 'subscription_unavailable') {
          link.preSubAccessState = link.accessState || 'enabled';
          link.preSubLogicalStatus = link.logicalStatus || '';
          link.preSubBlockedReason = link.blockedReason || '';
        }
        link.snapshot = null;
        link.offlineGrant = null;
        link.accessState = 'subscription_unavailable';
        link.logicalStatus = 'GYM_SUBSCRIPTION_INACTIVE';
        link.blockedReason = 'Your gym\'s digital services are temporarily unavailable.';
        changed = true;
      } else if (link.accessState === 'subscription_unavailable') {
        link.accessState = link.preSubAccessState || 'enabled';
        link.logicalStatus = link.preSubLogicalStatus || (link.accessState === 'enabled' ? 'ACTIVE' : '');
        link.blockedReason = link.preSubBlockedReason || '';
        delete link.preSubAccessState;
        delete link.preSubLogicalStatus;
        delete link.preSubBlockedReason;
        changed = true;
      }
    }
    if (changed) saveState();
  }

  async function checkGate(arg1, arg2) {
    const opts = typeof arg1 === 'object' && arg1
      ? arg1
      : { accountId: arg1, workspaceId: arg2 };
    const { accountId, workspaceId = '', slug = '', accountEmail = '', accountEmailVerified = false } = opts;
    if (accountId) {
      await reconcileAccountLinks(accountId);
    }
    const ws = await resolveWorkspace({ workspaceId, slug });
    if (!ws) {
      if (!accountId) return { allowed: false, state: 'not_signed_in', access_status: 'NOT_SIGNED_IN', reason: 'Sign in required' };
      const summary = await listAndRefresh(accountId, { refresh: true });
      if (summary.gyms.length > 0) {
        const primary = summary.gyms[0];
        return {
          workspace_id: primary.workspace_id,
          allowed: true,
          state: 'enabled',
          access_status: primary.access_status || 'ACTIVE',
          reason_code: primary.reason_code || 'ELIGIBLE',
          gym: primary.gym,
          offline: Boolean(primary.offline),
          offline_grant: primary.offline_grant || null,
          active_gyms: summary.gyms.map(g => ({ workspace_id: g.workspace_id, gym: g.gym })),
        };
      }
      if (summary.blocked.length > 0) {
        const b = summary.blocked[0];
        return {
          ...b,
          allowed: false,
          active_gyms: [],
        };
      }
      return {
        allowed: false,
        state: 'no_gym_linked',
        access_status: 'NOT_INVITED',
        reason_code: 'NO_GYM_LINKED',
        reason: 'Link your gym account with an invitation or request access from your gym to unlock fitness features.',
        active_gyms: [],
      };
    }
    let activeGyms = [];
    if (accountId) {
      try {
        const summary = await listAndRefresh(accountId, { refresh: true });
        activeGyms = summary.gyms.filter(g => g.workspace_id !== ws).map(g => ({ workspace_id: g.workspace_id, gym: g.gym }));
      } catch { activeGyms = []; }
    }
    try {
      const res = await postIntegration(ws, '/api/integration/gate', {
        account_id: accountId || '',
        account_email: String(accountEmail || '').slice(0, 200),
        account_email_verified: Boolean(accountEmailVerified),
      });
      if (res.allowed && accountId) {
        try { onAccessChange({ accountId, workspaceId: ws, slug, active: true, state: 'enabled', gym: res.gym }); } catch {}
        let link = findLink(accountId, ws);
        if (!link && res.offline_grant?.member_id) {
          link = {
            accountId,
            workspaceId: ws,
            memberId: res.offline_grant.member_id,
            memberCode: '',
            accessState: 'enabled',
            logicalStatus: res.access_status || 'ACTIVE',
            linkedAt: new Date().toISOString(),
            lastSyncAt: Date.now(),
            lastError: null,
            hadAckError: false,
            snapshot: null,
            offlineGrant: res.offline_grant,
            gymBrand: res.gym || null,
          };
          state.links.push(link);
        } else if (link) {
          link.accessState = 'enabled';
          link.logicalStatus = res.access_status || 'ACTIVE';
          link.blockedReason = '';
          link.offlineGrant = res.offline_grant || null;
          if (res.gym) link.gymBrand = res.gym;
        }
        saveState();
      } else if (accountId && res.allowed === false) {
        try { onAccessChange({ accountId, workspaceId: ws, slug, active: false, state: res.state || 'revoked', gym: res.gym }); } catch {}
        if (res.reason_code === 'ACCOUNT_DISCONNECTED') {
          removeLink(accountId, ws);
        } else {
          const link = findLink(accountId, ws);
          if (link) {
            link.snapshot = null;
            link.offlineGrant = null;
            link.accessState = res.state || 'revoked';
            link.logicalStatus = res.access_status || '';
            link.reasonCode = res.reason_code || '';
            link.blockedReason = res.reason || res.message || '';
            if (res.gym) link.gymBrand = res.gym;
            saveState();
          }
        }
      }
      return { workspace_id: ws, ...res, active_gyms: activeGyms };
    } catch (err) {
      if (err instanceof LoopveilError && err.code === 'offline' && accountId) {
        const link = findLink(accountId, ws);
        const grant = link?.offlineGrant || link?.snapshot?.offline_grant;
        if (link && (link.accessState || 'enabled') === 'enabled' && verifySignedOfflineGrant(ws, accountId, grant)) {
          return {
            workspace_id: ws,
            allowed: true,
            state: 'enabled',
            access_status: link.logicalStatus || 'ACTIVE',
            offline: true,
            offline_grant: grant,
            gym: link.gymBrand || link.snapshot?.gym || null,
            active_gyms: activeGyms,
          };
        }
      }
      throw err;
    }
  }

  async function hasCommercialAccess(accountId) {
    if (!cfg.configured) {
      if (/^(1|true|yes|on)$/i.test(String(env.LOOPVEIL_COMMERCIAL || ''))) {
        return {
          allowed: false,
          gyms: [],
          blocked: [{ reason: 'Gym commercial gateway not configured', reason_code: 'GATEWAY_UNCONFIGURED' }],
          offline: false,
        };
      }
      return { allowed: true, gyms: [], blocked: [], offline: false };
    }
    if (!accountId) return { allowed: false, gyms: [], blocked: [], offline: false };
    const summary = await listAndRefresh(accountId, { refresh: true });
    return {
      allowed: summary.gyms.length > 0,
      gyms: summary.gyms,
      blocked: summary.blocked,
      offline: summary.offline,
    };
  }

  async function requestAccess({ accountId, workspaceId = '', slug = '', name = '', accountName = '', email = '', accountEmail = '', accountEmailVerified = false, phone = '', note = '' }) {
    if (!accountId) throw new LoopveilError(401, 'unauthorized', 'Sign in required');
    const resolvedWs = await resolveWorkspace({ workspaceId, slug });
    const { ws } = requireWorkspace(resolvedWs);
    const resolvedName = String(name || accountName || '').slice(0, 120);
    const resolvedEmail = String(email || accountEmail || '').slice(0, 200);
    const out = await postIntegration(ws, '/api/integration/request-access', {
      account_id: accountId,
      account_name: resolvedName,
      account_email: resolvedEmail,
      account_email_verified: Boolean(accountEmailVerified),
      phone: String(phone || '').slice(0, 40),
      note: String(note || '').slice(0, 300),
    });
    let link = findLink(accountId, ws);
    if (!link) {
      state.links.push({
        accountId,
        workspaceId: ws,
        memberId: '',
        memberCode: '',
        accessState: 'pending_approval',
        blockedReason: 'Your access request is waiting for gym owner approval.',
        linkedAt: new Date().toISOString(),
        lastSyncAt: Date.now(),
        lastError: null,
        hadAckError: false,
        snapshot: null,
        offlineGrant: null,
      });
      saveState();
    }
    return out;
  }

  async function disconnect({ accountId, workspaceId }) {
    if (!accountId) throw new LoopveilError(401, 'unauthorized', 'Sign in required');
    const ws = String(workspaceId || '').trim();
    if (!ws) throw new LoopveilError(400, 'invalid-workspace', 'workspace_id is required');
    const link = findLink(accountId, ws);
    if (!link) throw new LoopveilError(404, 'not-linked', 'This gym is not linked to your account');
    try {
      await postIntegration(ws, '/api/integration/disconnect', { account_id: accountId });
    } catch (err) {
      if (!(err instanceof LoopveilError && err.status === 404)) throw err;
    }
    try { onAccessChange({ accountId, workspaceId: ws, active: false, state: 'revoked', gym: link.gymBrand || link.snapshot?.gym || null }); } catch {}
    removeLink(accountId, ws);
    return { ok: true, workspace_id: ws };
  }

  async function syncRemindersForUser(accountId) {
    const mine = state.links.filter(l => l.accountId === accountId);
    const results = [];
    for (const link of [...mine]) {
      results.push(await refreshSingleLink(link));
    }
    return results;
  }

  async function pollAll() {
    if (!cfg.configured) return;
    for (const link of [...state.links]) {
      if (!isUserActive(link.accountId)) continue;
      await refreshSingleLink(link);
    }
  }

  function removeUser(accountId) {
    const mine = state.links.filter(l => l.accountId === accountId);
    if (!mine.length) return;
    for (const link of mine) {
      postIntegration(link.workspaceId, '/api/integration/disconnect', { account_id: accountId }).catch(() => {});
    }
    state.links = state.links.filter(l => l.accountId !== accountId);
    saveState();
  }

  function start() {
    if (!cfg.configured || !pollMs || pollTimer) return;
    pollTimer = setInterval(() => {
      pollAll().catch(err => console.error('loopveil poll error:', err?.message || err));
    }, pollMs);
    pollTimer.unref?.();
  }

  function stop() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  async function leaderboardGet({ accountId, workspaceId = '', slug = '' }) {
    const ws = await resolveWorkspace({ workspaceId, slug });
    return postIntegration(ws, '/api/integration/leaderboard', { account_id: accountId });
  }
  async function leaderboardPrefs({ accountId, workspaceId = '', slug = '', optedIn, displayName = '' }) {
    const ws = await resolveWorkspace({ workspaceId, slug });
    return postIntegration(ws, '/api/integration/leaderboard/prefs', {
      account_id: accountId,
      opted_in: Boolean(optedIn),
      display_name: String(displayName || '').slice(0, 60),
    });
  }
  async function leaderboardEvents({ accountId, workspaceId = '', slug = '', events = [] }) {
    const ws = await resolveWorkspace({ workspaceId, slug });
    return postIntegration(ws, '/api/integration/leaderboard/events', {
      account_id: accountId,
      events: Array.isArray(events) ? events : [],
    });
  }
  async function listNotificationsArg(arg1, arg2) {
    const opts = typeof arg1 === 'object' && arg1 ? arg1 : { accountId: arg1, workspaceId: arg2 };
    const ws = await resolveWorkspace({ workspaceId: opts.workspaceId, slug: opts.slug });
    return postIntegration(ws, '/api/integration/notifications', { account_id: opts.accountId });
  }
  async function ackNotificationArg(arg1, arg2, arg3) {
    const opts = typeof arg1 === 'object' && arg1
      ? arg1
      : { accountId: arg1, workspaceId: arg2, notificationId: arg3 };
    const ws = await resolveWorkspace({ workspaceId: opts.workspaceId, slug: opts.slug });
    return postIntegration(ws, '/api/integration/notifications/ack', {
      account_id: opts.accountId,
      job_id: String(opts.notificationId || opts.jobId || ''),
    });
  }

  return {
    publicConfig: () => (cfg.configured ? { configured: true } : null),
    authorizeWorkspaceRequest,
    getBrand,
    listPublicGyms: () => getPublic('/api/public/gyms').then(r => ({ gyms: Array.isArray(r?.gyms) ? r.gyms.map(sanitizeGymBrand) : [] })),
    claim,
    listAndRefresh,
    checkGate,
    hasCommercialAccess,
    reconcileAccountLinks,
    requestAccess,
    disconnect,
    leaderboardGet,
    leaderboardPrefs,
    leaderboardEvents,
    leaderboard: (accountId, workspaceId) => leaderboardGet({ accountId, workspaceId }),
    setLeaderboardPrefs: (accountId, workspaceId, optedIn, displayName) =>
      leaderboardPrefs({ accountId, workspaceId, optedIn, displayName }),
    syncLeaderboardEvents: (accountId, workspaceId, events) =>
      leaderboardEvents({ accountId, workspaceId, events }),
    listNotifications: listNotificationsArg,
    ackNotification: ackNotificationArg,
    syncRemindersForUser,
    handleServerSync,
    handleGymStatusSync,
    pollAll,
    removeUser,
    start,
    stop,
  };
}
