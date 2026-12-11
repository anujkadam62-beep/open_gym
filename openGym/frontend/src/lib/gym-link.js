import { api } from './api.js'
import { appBase } from './app-base.js'

const PENDING_KEY = 'og_pending_gym_invite'
const CACHE_PREFIX = 'og_my_gym_v1_'
const HEX_RE = /^#[0-9a-fA-F]{6}$/

let memoryPending = null

function readStoragePending() {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.workspace && parsed.invitation) return parsed
  } catch { /* sessionStorage unavailable */ }
  return null
}

function writeStoragePending(value) {
  memoryPending = value
  try {
    if (value) sessionStorage.setItem(PENDING_KEY, JSON.stringify(value))
    else sessionStorage.removeItem(PENDING_KEY)
  } catch { /* sessionStorage unavailable */ }
}

/**
 * Captures `?workspace=...` and `#invitation=...` before HashRouter inspects window.location.hash,
 * stores the pending invitation in sessionStorage/memory, strips both from the visible URL,
 * and rewrites the hash to `#/gym-link`.
 */
export function capturePendingInvitation(loc = typeof window !== 'undefined' ? window.location : null) {
  if (!loc) return null
  const search = String(loc.search || '')
  const hash = String(loc.hash || '')
  const pathname = String(loc.pathname || '/')
  const queryParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const workspace = (queryParams.get('workspace') || '').trim()
  const gymMatch = /\/gym\/([a-z0-9-]{2,64})\/?$/i.exec(pathname)
  const slug = ((queryParams.get('gym') || '') || (gymMatch ? gymMatch[1] : '')).trim().toLowerCase()
  if (slug || workspace) {
    setSelectedGym({ ...(slug ? { slug } : {}), ...(workspace ? { workspaceId: workspace } : {}) })
  }
  const rawHash = hash.startsWith('#') ? hash.slice(1) : hash
  let invitation = ''
  if (rawHash && !rawHash.startsWith('/')) {
    const hashParams = new URLSearchParams(rawHash)
    invitation = (hashParams.get('invitation') || '').trim()
  }
  if ((!workspace && !slug) || !invitation) return getPendingInvitation()

  const pending = { workspace, ...(slug ? { slug } : {}), invitation, capturedAt: Date.now() }
  writeStoragePending(pending)

  if (typeof window !== 'undefined' && typeof window.history?.replaceState === 'function') {
    queryParams.delete('workspace')
    queryParams.delete('gym')
    const remainingQuery = queryParams.toString()
    let basePath = appBase(loc)
    if (!pathname.endsWith('/gym-link') && !pathname.endsWith('/connect')) {
      basePath = pathname
    }
    const cleanUrl = basePath + (remainingQuery ? '?' + remainingQuery : '') + '#/gym-link'
    window.history.replaceState({}, '', cleanUrl)
  }
  return pending
}

export function getPendingInvitation() {
  if (memoryPending && (memoryPending.workspace || memoryPending.slug) && memoryPending.invitation) return memoryPending
  const fromStorage = readStoragePending()
  if (fromStorage) memoryPending = fromStorage
  return fromStorage
}

export function setPendingInvitation(pending) {
  if ((!pending?.workspace && !pending?.slug) || !pending?.invitation) {
    writeStoragePending(null)
    return null
  }
  const normalized = {
    workspace: String(pending.workspace || '').trim(),
    ...(pending.slug ? { slug: String(pending.slug).trim().toLowerCase() } : {}),
    invitation: String(pending.invitation).trim(),
    capturedAt: pending.capturedAt || Date.now(),
  }
  writeStoragePending(normalized)
  return normalized
}

export function clearPendingInvitation() {
  writeStoragePending(null)
}

export function readGymCache(userId) {
  if (!userId) return null
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + userId)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && Array.isArray(parsed.gyms) ? parsed : null
  } catch {
    return null
  }
}

export function writeGymCache(userId, payload) {
  if (!userId) return
  try {
    const gyms = Array.isArray(payload?.gyms) ? payload.gyms : []
    if (!gyms.length) {
      localStorage.removeItem(CACHE_PREFIX + userId)
    } else {
      localStorage.setItem(CACHE_PREFIX + userId, JSON.stringify({
        gyms,
        updatedAt: Date.now(),
      }))
    }
  } catch { /* storage full or disabled */ }
}

export function clearGymCache(userId) {
  if (!userId) return
  try { localStorage.removeItem(CACHE_PREFIX + userId) } catch { /* ignore */ }
}

export function clearAllGymCaches() {
  try {
    localStorage.removeItem('og_selected_gym_v1')
    localStorage.removeItem('og_brand_cache_v1')
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const k = localStorage.key(i)
      if (k && k.startsWith(CACHE_PREFIX)) localStorage.removeItem(k)
    }
  } catch { /* ignore */ }
}

const SELECTED_GYM_KEY = 'og_selected_gym_v1'
const BRAND_CACHE_KEY = 'og_brand_cache_v1'
const CLOCK_GUARD_KEY = 'og_clock_guard_v1'
const PERSONAL_MODE_KEY = 'og_personal_mode_v1'

export function isPersonalMode() {
  try { return sessionStorage.getItem(PERSONAL_MODE_KEY) === '1' } catch { return false }
}

export function enterPersonalMode() {
  try { sessionStorage.setItem(PERSONAL_MODE_KEY, '1') } catch { /* ignore */ }
}

export function exitPersonalMode() {
  try { sessionStorage.removeItem(PERSONAL_MODE_KEY) } catch { /* ignore */ }
}

export function recordServerClock(serverNowSec) {
  const s = Number(serverNowSec || 0)
  if (!Number.isFinite(s) || s <= 0) return
  try {
    const prev = Number(localStorage.getItem(CLOCK_GUARD_KEY) || 0)
    const serverMs = s * 1000
    if (serverMs > prev) localStorage.setItem(CLOCK_GUARD_KEY, String(serverMs))
  } catch { /* ignore */ }
}

export function getSelectedGym() {
  try {
    const raw = localStorage.getItem(SELECTED_GYM_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setSelectedGym(sel) {
  try {
    if (!sel || (!sel.slug && !sel.workspaceId)) {
      localStorage.removeItem(SELECTED_GYM_KEY)
      return null
    }
    exitPersonalMode()
    const prev = getSelectedGym() || {}
    const next = {
      ...(sel.slug ? { slug: String(sel.slug).trim().toLowerCase() } : (prev.slug && !sel.replace ? { slug: prev.slug } : {})),
      ...(sel.workspaceId ? { workspaceId: String(sel.workspaceId).trim() } : (prev.workspaceId && !sel.replace ? { workspaceId: prev.workspaceId } : {})),
      updatedAt: Date.now(),
    }
    localStorage.setItem(SELECTED_GYM_KEY, JSON.stringify(next))
    return next
  } catch {
    return null
  }
}

export function clearSelectedGym() {
  try { localStorage.removeItem(SELECTED_GYM_KEY) } catch { /* ignore */ }
}

export function readBrandCache() {
  try {
    const raw = localStorage.getItem(BRAND_CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function writeBrandCache(gym) {
  try {
    if (!gym) localStorage.removeItem(BRAND_CACHE_KEY)
    else localStorage.setItem(BRAND_CACHE_KEY, JSON.stringify({ ...gym, cachedAt: Date.now() }))
  } catch { /* ignore */ }
}

export function contrastColor(hex) {
  const c = safeAccent(hex).replace('#', '')
  const r = parseInt(c.slice(0, 2), 16) / 255
  const g = parseInt(c.slice(2, 4), 16) / 255
  const b = parseInt(c.slice(4, 6), 16) / 255
  const lin = v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return L > 0.35 ? '#0b1220' : '#ffffff'
}

export function applyDynamicBrand(gym) {
  if (typeof document === 'undefined' || !gym?.name) return
  writeBrandCache(gym)
  const accent = safeAccent(gym.primary_color || gym.accent)
  const fg = contrastColor(accent)
  const root = document.documentElement
  root.style.setProperty('--gym-accent', accent)
  root.style.setProperty('--gym-accent-contrast', fg)
  document.title = `${gym.name} · Loopveil`
  const metaTheme = document.querySelector('meta[name="theme-color"]')
  if (metaTheme) metaTheme.setAttribute('content', accent)
  const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]')
  if (appleTitle) appleTitle.setAttribute('content', gym.name.slice(0, 24))
  if (gym.slug) {
    const manifestLink = document.querySelector('link[rel="manifest"]')
    if (manifestLink) manifestLink.setAttribute('href', `/api/gym/${encodeURIComponent(gym.slug)}/manifest.webmanifest`)
  }
}

export function verifyOfflineGrant(gymRecord, nowMs = Date.now(), currentUserId = '') {
  if (!gymRecord) return { valid: false, reason: 'missing' }
  const grant = gymRecord.offline_grant
  if (!grant || typeof grant !== 'object') return { valid: false, reason: 'missing_grant' }
  if (grant.offline_access_allowed === false) return { valid: false, reason: 'offline_disabled' }
  if (typeof grant.signature !== 'string' || grant.signature.length < 32) {
    return { valid: false, reason: 'missing_signature' }
  }
  if (currentUserId && grant.account_id && grant.account_id !== currentUserId) {
    return { valid: false, reason: 'account_mismatch' }
  }
  if (gymRecord.workspace_id && grant.workspace_id && grant.workspace_id !== gymRecord.workspace_id) {
    return { valid: false, reason: 'workspace_mismatch' }
  }
  const expSec = Number(grant.expires_at || grant.exp || 0)
  const issuedSec = Number(grant.issued_at || grant.server_now || 0)
  const ttlExp = expSec > 0 ? expSec * 1000 : 0
  if (issuedSec > 0 && nowMs + 5 * 60 * 1000 < issuedSec * 1000) {
    return { valid: false, reason: 'clock_tamper' }
  }
  try {
    const prevMax = Number(localStorage.getItem(CLOCK_GUARD_KEY) || 0)
    if (nowMs + 5 * 60 * 1000 < prevMax) {
      return { valid: false, reason: 'clock_tamper' }
    }
    if (nowMs > prevMax) localStorage.setItem(CLOCK_GUARD_KEY, String(nowMs))
  } catch { /* ignore */ }
  if (!ttlExp || nowMs > ttlExp) return { valid: false, reason: 'expired' }
  return { valid: true, expiresAt: ttlExp }
}

export function gymGateViewModel(gateOrGym) {
  if (!gateOrGym) {
    return { state: 'no_gym_selected', blocked: true, title: 'Select your gym', message: 'Choose your gym or open the invitation link from your gym.' }
  }
  const logical = gateOrGym.access_status || gateOrGym.logicalStatus || ''
  const state = gateOrGym.state || gateOrGym.access_state || (gateOrGym.allowed === false ? (gateOrGym.reason || 'blocked') : 'active')
  const gymName = gateOrGym.gym?.name || 'your gym'
  const outstandingAmount = Number(gateOrGym.outstanding_amount || 0)
  const expiresAt = gateOrGym.membership_expires_at || gateOrGym.expired_on || null
  if (gateOrGym.allowed === true || state === 'active' || state === 'enabled' || logical === 'ACTIVE' || logical === 'GRACE_PERIOD') {
    return { state, accessStatus: logical || 'ACTIVE', blocked: false, title: gymName, message: '', outstandingAmount, expiresAt }
  }
  const key = logical || state
  const rawReason = String(gateOrGym.blocked_reason || gateOrGym.reason || gateOrGym.status_reason || '').trim()
  const withReason = base => (rawReason && !base.toLowerCase().includes(rawReason.toLowerCase()) ? `${base} Reason: ${rawReason}` : base)
  switch (key) {
    case 'PENDING_APPROVAL':
    case 'pending_approval':
      return { state: 'pending_approval', accessStatus: 'PENDING_APPROVAL', blocked: true, title: 'Approval pending', message: withReason('Your access request is awaiting approval from your gym.'), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'SUSPENDED_PAYMENT':
    case 'payment_overdue':
      return { state: 'payment_overdue', accessStatus: 'SUSPENDED_PAYMENT', blocked: true, title: 'Payment overdue', message: withReason('Your gym application access is temporarily suspended due to an outstanding membership payment. Please contact your gym to clear your dues.'), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'SUSPENDED_MEMBERSHIP':
    case 'membership_expired':
      return { state: 'membership_expired', accessStatus: 'SUSPENDED_MEMBERSHIP', blocked: true, title: 'Membership expired', message: withReason('Your gym membership has expired. Please renew your membership to regain access to your gym\'s services.'), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'REVOKED_CANCELLED':
    case 'membership_cancelled':
      return { state: 'membership_cancelled', accessStatus: 'REVOKED_CANCELLED', blocked: true, title: 'Membership cancelled', message: withReason('Your membership with this gym has been cancelled. Please contact your gym administrator for assistance.'), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'SUSPENDED_MANUAL':
    case 'suspended':
      return { state: 'suspended', accessStatus: 'SUSPENDED_MANUAL', blocked: true, title: 'Access suspended', message: withReason('Your gym application access is temporarily suspended. Please contact your gym administrator.'), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'REVOKED_MANUAL':
    case 'REVOKED_ARCHIVED':
    case 'revoked':
      return { state: 'revoked', accessStatus: key === 'REVOKED_ARCHIVED' ? 'REVOKED_ARCHIVED' : 'REVOKED_MANUAL', blocked: true, title: 'Access disabled', message: withReason(`Your access to ${gymName} has been disabled. Please contact your gym administrator.`), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'REJECTED':
    case 'rejected':
      return { state: 'rejected', accessStatus: 'REJECTED', blocked: true, title: 'Request declined', message: withReason(`Your access request for ${gymName} was declined. Please contact your gym administrator.`), restrictionReason: rawReason, outstandingAmount, expiresAt }
    case 'GYM_SUBSCRIPTION_INACTIVE':
    case 'PACKAGE_NOT_ENTITLED':
    case 'subscription_unavailable':
      return { state: 'subscription_unavailable', accessStatus: key, blocked: true, title: 'Gym service unavailable', message: 'Your gym\'s digital services are temporarily unavailable. Please contact your gym.', outstandingAmount, expiresAt }
    case 'INVITED':
    case 'NOT_INVITED':
    case 'NO_GYM_LINKED':
    case 'no_gym_linked':
    case 'invitation_required':
      return {
        state: key === 'no_gym_linked' || key === 'NO_GYM_LINKED' ? 'no_gym_linked' : 'invitation_required',
        accessStatus: key === 'INVITED' ? 'INVITED' : 'NOT_INVITED',
        blocked: true,
        title: key === 'no_gym_linked' || key === 'NO_GYM_LINKED' ? 'Gym membership required' : 'Invitation or approval needed',
        message: gateOrGym.reason || gateOrGym.message || `${gymName} requires an active gym link, invitation from reception, or access approval.`,
        outstandingAmount,
        expiresAt,
      }
    case 'membership_required':
    case 'NO_ACTIVE_MEMBERSHIP':
      return {
        state: 'membership_required',
        accessStatus: 'SUSPENDED_MEMBERSHIP',
        blocked: true,
        title: 'Active membership required',
        message: gateOrGym.reason || gateOrGym.message || `No active membership is currently on file for ${gymName}. Please contact your gym to activate a plan.`,
        outstandingAmount,
        expiresAt,
      }
    case 'membership_upcoming':
    case 'MEMBERSHIP_NOT_STARTED':
      return {
        state: 'membership_upcoming',
        accessStatus: 'SUSPENDED_MEMBERSHIP',
        blocked: true,
        title: 'Membership not yet active',
        message: gateOrGym.reason || gateOrGym.message || `Your ${gymName} membership has not started yet.`,
        outstandingAmount,
        expiresAt,
      }
    case 'offline_expired':
      return { state: 'offline_expired', accessStatus: 'OFFLINE_EXPIRED', blocked: true, title: 'Reconnect required', message: `Offline access for ${gymName} has expired. Connect to the internet to verify your gym access.`, outstandingAmount, expiresAt }
    default:
      return { state, accessStatus: key, blocked: true, title: 'Access unavailable', message: gateOrGym.blocked_reason || gateOrGym.message || `Please contact ${gymName} administrator.`, outstandingAmount, expiresAt }
  }
}

export function safeAccent(accent) {
  const s = String(accent || '').trim()
  return HEX_RE.test(s) ? s : '#0762DA'
}

export function formatPaise(paise) {
  const n = Number(paise) || 0
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(n / 100)
  } catch {
    return '₹' + (n / 100).toFixed(2)
  }
}

export function termStatus(term, todayIso = new Date().toISOString().slice(0, 10)) {
  if (!term?.start || !term?.end) return 'Expired'
  if (term.start <= todayIso && term.end >= todayIso) return 'Active'
  if (term.start > todayIso) return 'Upcoming'
  return 'Expired'
}

export async function fetchMyGym({ refresh = true, workspaceId = null } = {}) {
  const params = new URLSearchParams({ refresh: refresh ? '1' : '0' })
  if (workspaceId) params.set('workspace_id', workspaceId)
  return api('/api/my-gym?' + params.toString())
}

export async function claimGymInvite({ workspace, slug, invitation, otp }) {
  const body = {
    ...(workspace ? { workspace_id: workspace } : {}),
    invitation,
    ...(slug ? { slug } : {}),
    ...(otp ? { otp } : {}),
  }
  return api('/api/my-gym/claim', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function disconnectGym(workspaceId) {
  return api('/api/my-gym/disconnect', {
    method: 'POST',
    body: JSON.stringify({ workspace_id: workspaceId }),
  })
}

export async function fetchGymBrand({ slug = '', workspaceId = '' } = {}) {
  const params = new URLSearchParams()
  if (slug) params.set('slug', slug)
  if (workspaceId) params.set('workspace_id', workspaceId)
  return api('/api/gym/brand?' + params.toString())
}

export async function fetchPublicGyms() {
  return api('/api/gyms/public')
}

export async function checkGymGate({ workspaceId = '', slug = '' } = {}) {
  const params = new URLSearchParams()
  if (workspaceId) params.set('workspace_id', workspaceId)
  if (slug) params.set('slug', slug)
  return api('/api/my-gym/gate?' + params.toString())
}

export async function requestGymAccess({ workspaceId = '', slug = '', name = '', phone = '', email = '', note = '' } = {}) {
  return api('/api/my-gym/request-access', {
    method: 'POST',
    body: JSON.stringify({ workspace_id: workspaceId, slug, name, phone, email, note }),
  })
}

export async function fetchLeaderboard({ workspaceId = '', slug = '' } = {}) {
  const params = new URLSearchParams()
  if (workspaceId) params.set('workspace_id', workspaceId)
  if (slug) params.set('slug', slug)
  return api('/api/my-gym/leaderboard?' + params.toString())
}

export async function saveLeaderboardPrefs({ workspaceId = '', slug = '', optedIn, displayName = '' } = {}) {
  return api('/api/my-gym/leaderboard/prefs', {
    method: 'POST',
    body: JSON.stringify({ workspace_id: workspaceId, slug, opted_in: optedIn, display_name: displayName }),
  })
}

export async function syncLeaderboardEvents({ workspaceId = '', slug = '', events = [] } = {}) {
  return api('/api/my-gym/leaderboard/events', {
    method: 'POST',
    body: JSON.stringify({ workspace_id: workspaceId, slug, events }),
  })
}

export async function fetchGymNotifications({ workspaceId = '' } = {}) {
  const params = new URLSearchParams()
  if (workspaceId) params.set('workspace_id', workspaceId)
  return api('/api/my-gym/notifications?' + params.toString())
}

export async function ackGymNotification({ workspaceId = '', notificationId = '' } = {}) {
  return api('/api/my-gym/notifications/ack', {
    method: 'POST',
    body: JSON.stringify({ workspace_id: workspaceId, notification_id: notificationId }),
  })
}

export async function fetchEmailStatus() {
  return api('/api/account/email')
}

export async function sendEmailVerifyCode(email) {
  return api('/api/account/email/verify/send', {
    method: 'POST',
    body: JSON.stringify(email ? { email } : {}),
  })
}

export async function confirmEmailVerifyCode(code) {
  return api('/api/account/email/verify/confirm', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
}

export async function exportPersonalData() {
  return api('/api/account/export')
}
