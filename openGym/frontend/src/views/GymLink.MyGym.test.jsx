// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({
  user: null,
  guest: false,
  navCalls: [],
  toastCalls: [],
  confirmConfig: null,
  apiImpl: vi.fn(),
  signOutMock: vi.fn(),
  setGuestMock: vi.fn(),
}))

vi.mock('react-router-dom', () => ({
  useNavigate: () => (...args) => mocks.navCalls.push(args),
}))

vi.mock('../lib/api.js', () => ({
  api: (...args) => mocks.apiImpl(...args),
  webauthnOK: () => false,
  passkeyLogin: vi.fn(),
  passkeyRegister: vi.fn(),
  passkeyError: e => e?.message || 'err',
  bio: () => 'PIN',
  IS_ANDROID: false,
}))

vi.mock('../store/useStore.js', () => {
  const snap = () => ({
    user: mocks.user,
    config: { allow_guest: true, password_login: true, gym_link: { configured: true } },
    S: { workouts: [{ id: 'w1', name: 'Squats' }] },
    isGuest: () => mocks.guest,
    setGuest: v => { mocks.guest = v; mocks.setGuestMock(v) },
    signOut: (...args) => mocks.signOutMock(...args),
    setUser: vi.fn(),
    adoptProfile: vi.fn(),
    loadConfig: vi.fn(async () => ({})),
    pushState: vi.fn(),
    pullState: vi.fn(),
  })
  const useStore = sel => (sel ? sel(snap()) : snap())
  useStore.getState = snap
  return { useStore, hasData: () => false }
})

vi.mock('../store/useUI.js', () => {
  const snap = () => ({
    toast: msg => mocks.toastCalls.push(msg),
    openSheet: vi.fn(),
  })
  const useUI = sel => (sel ? sel(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})

vi.mock('../sheets.jsx', () => ({
  askAddDeviceData: vi.fn(),
  confirmSheet: cfg => { mocks.confirmConfig = cfg },
}))

import {
  capturePendingInvitation,
  clearAllGymCaches,
  clearPendingInvitation,
  enterPersonalMode,
  exitPersonalMode,
  getPendingInvitation,
  gymGateViewModel,
  isPersonalMode,
  readGymCache,
  setPendingInvitation,
  verifyOfflineGrant,
} from '../lib/gym-link.js'
import { commercialMode, guestAllowed } from '../lib/guest.js'
import GymLink from './GymLink.jsx'
import MyGym from './MyGym.jsx'
import Login from './Login.jsx'

const mounted = []
function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push({ root, host })
  act(() => root.render(el))
  return host
}

const flush = () => act(async () => { await new Promise(r => setTimeout(r, 0)) })

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  clearPendingInvitation()
  clearAllGymCaches()
  mocks.user = null
  mocks.guest = false
  mocks.navCalls = []
  mocks.toastCalls = []
  mocks.confirmConfig = null
  mocks.apiImpl.mockReset()
  mocks.signOutMock.mockReset()
  mocks.setGuestMock.mockReset()
  history.replaceState({}, '', '/')
})

afterEach(() => {
  act(() => { mounted.splice(0).forEach(({ root, host }) => { root.unmount(); host.remove() }) })
  history.replaceState({}, '', '/')
})

describe('Loopveil invitation capture, confirmation, and My Gym view', () => {
  it('captures ?workspace= and #invitation= before HashRouter, strips token from visible URL, and preserves it through sign-in', async () => {
    history.replaceState({}, '', '/gym-link?workspace=power#invitation=secret-invite-token-123')
    const captured = capturePendingInvitation()
    expect(captured.workspace).toBe('power')
    expect(captured.invitation).toBe('secret-invite-token-123')
    expect(window.location.search).toBe('')
    expect(window.location.hash).toBe('#/gym-link')
    expect(window.location.href).not.toContain('secret-invite-token-123')
    expect(getPendingInvitation().invitation).toBe('secret-invite-token-123')

    // Signed-out Login screen displays pending invitation notice + gym branding without exposing token or workspace ID.
    mocks.apiImpl.mockImplementation(async (url) => {
      if (String(url).startsWith('/api/gym/brand')) {
        return { ok: true, gym: { workspace_id: 'power', slug: 'power', name: 'Power Fitness', accent: '#0762DA', logo: '' } }
      }
      if (url === '/api/my-gym/claim') {
        return {
          ok: true,
          gym: {
            workspace_id: 'power',
            member_code: 'LV0001',
            gym: { name: 'Power Fitness', accent: '#0762DA', logo: '' },
            memberships: [{ name: 'Monthly', start: '2026-12-01', end: '2026-12-30', fee: 150000 }],
            payments: [{ receipt_no: 'LV-2026-000001', amount: 150000, day: '2026-12-01', reversed_day: null }],
            reminders: [],
          },
        }
      }
      return {}
    })
    const loginHost = mount(<Login />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    expect(loginHost.textContent).toContain('Gym invitation ready')
    expect(loginHost.textContent).toContain('Power Fitness')
    expect(loginHost.textContent).not.toContain('power')
    expect(loginHost.textContent).not.toContain('secret-invite-token-123')

    // Guest cannot claim a gym membership.
    mocks.guest = true
    const guestHost = mount(<GymLink />)
    expect(guestHost.textContent).toContain('Sign in to link your gym')
    expect(guestHost.textContent).toContain('Guest mode stays local')

    // Signed-in member confirms which account is linking without leaking raw technical IDs (BUG-008).
    mocks.guest = false
    mocks.user = { id: 'u_member1', name: 'Riya', email: 'riya@example.com' }

    const linkHost = mount(<GymLink />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    expect(linkHost.textContent).toContain('Riya')
    expect(linkHost.textContent).toContain('riya@example.com')
    expect(linkHost.textContent).toContain('Power Fitness')
    expect(linkHost.textContent).not.toContain('u_member1')
    expect(linkHost.textContent).not.toContain('Workspace ID')
    const confirmBtn = [...linkHost.querySelectorAll('button')].find(b => b.textContent.includes('Confirm link'))
    await act(async () => { confirmBtn.click(); await Promise.resolve(); await Promise.resolve() })

    const claimCall = mocks.apiImpl.mock.calls.find(([u]) => u === '/api/my-gym/claim')
    expect(claimCall).toBeTruthy()
    expect(claimCall[1]).toEqual({
      method: 'POST',
      body: JSON.stringify({ workspace_id: 'power', invitation: 'secret-invite-token-123' }),
    })
    const sentBody = JSON.parse(claimCall[1].body)
    expect('account_id' in sentBody).toBe(false)
    expect(getPendingInvitation()).toBeNull()
    expect(mocks.navCalls).toContainEqual(['/my-gym', { replace: true }])
  })

  it('renders multiple linked gyms with selector, updates on refresh, handles offline, and clears revoked gym data', async () => {
    mocks.user = { id: 'u_member1', name: 'Riya' }
    mocks.apiImpl.mockResolvedValueOnce({
      configured: true,
      offline: false,
      revoked: [],
      gyms: [
        {
          workspace_id: 'power',
          member_code: 'LV0001',
          last_sync_at: Date.now(),
          gym: { name: 'Power Fitness', accent: '#0762DA', logo: '' },
          memberships: [{ name: 'Monthly', start: '2026-12-01', end: '2026-12-30', fee: 150000 }],
          payments: [{ receipt_no: 'LV-2026-000001', amount: 150000, day: '2026-12-01', reversed_day: null }],
          reminders: [],
        },
        {
          workspace_id: 'iron',
          member_code: 'LV0007',
          last_sync_at: Date.now(),
          gym: { name: 'Iron Barbell', accent: '#16A34A', logo: '' },
          memberships: [{ name: 'Annual', start: '2026-01-01', end: '2026-12-31', fee: 1200000 }],
          payments: [{ receipt_no: 'LV-2026-000099', amount: 1200000, day: '2026-01-01', reversed_day: null }],
          reminders: [],
        },
      ],
    })

    const host = mount(<MyGym />)
    await flush()

    expect(host.textContent).toContain('Power Fitness')
    expect(host.textContent).toContain('LV0001')
    expect(host.textContent).toContain('LV-2026-000001')
    expect(host.textContent).toContain('1,500')

    // Switch to second gym using gym selector.
    const ironTab = [...host.querySelectorAll('[role="tab"]')].find(el => el.textContent.includes('Iron Barbell'))
    expect(ironTab).toBeTruthy()
    act(() => ironTab.click())
    expect(host.textContent).toContain('LV0007')
    expect(host.textContent).toContain('LV-2026-000099')
    expect(readGymCache('u_member1').gyms).toHaveLength(2)

    // Refresh shows offline state when Loopveil is unreachable.
    mocks.apiImpl.mockRejectedValueOnce(new Error('Network offline'))
    const refreshBtn = host.querySelector('button[aria-label="Refresh"]')
    await act(async () => { refreshBtn.click(); await Promise.resolve() })
    await flush()
    expect(host.querySelector('[data-testid="my-gym-offline"]')).toBeTruthy()

    // Revoking power clears only power and leaves iron intact.
    mocks.apiImpl.mockResolvedValueOnce({
      configured: true,
      offline: false,
      revoked: ['power'],
      gyms: [
        {
          workspace_id: 'iron',
          member_code: 'LV0007',
          last_sync_at: Date.now(),
          gym: { name: 'Iron Barbell', accent: '#16A34A', logo: '' },
          memberships: [{ name: 'Annual', start: '2026-01-01', end: '2026-12-31', fee: 1200000 }],
          payments: [{ receipt_no: 'LV-2026-000099', amount: 1200000, day: '2026-01-01', reversed_day: null }],
          reminders: [],
        },
      ],
    })
    await act(async () => { refreshBtn.click(); await Promise.resolve() })
    await flush()
    expect(host.querySelector('[data-testid="my-gym-revoked"]').textContent).toContain('power')
    expect(host.textContent).not.toContain('LV-2026-000001')
    expect(host.textContent).toContain('Iron Barbell')
    expect(readGymCache('u_member1').gyms.map(g => g.workspace_id)).toEqual(['iron'])

    // Sign-out cleanup wipes all cached gym data.
    setPendingInvitation({ workspace: 'power', invitation: 'x' })
    clearAllGymCaches()
    expect(readGymCache('u_member1')).toBeNull()
  })

  it('maps logical restriction states and enforces offline grant expiration and policy disablement', () => {
    expect(gymGateViewModel({ allowed: false, access_status: 'SUSPENDED_PAYMENT', outstanding_amount: 150000, gym: { name: 'Alpha' } })).toMatchObject({
      blocked: true,
      state: 'payment_overdue',
      outstandingAmount: 150000,
    })
    expect(gymGateViewModel({ allowed: false, access_status: 'SUSPENDED_MEMBERSHIP', gym: { name: 'Alpha' } })).toMatchObject({
      blocked: true,
      state: 'membership_expired',
    })
    expect(gymGateViewModel({ allowed: false, access_status: 'REVOKED_CANCELLED', gym: { name: 'Alpha' } })).toMatchObject({
      blocked: true,
      state: 'membership_cancelled',
    })
    expect(gymGateViewModel({ allowed: false, access_status: 'GYM_SUBSCRIPTION_INACTIVE', gym: { name: 'Alpha' } })).toMatchObject({
      blocked: true,
      state: 'subscription_unavailable',
    })

    const nowMs = 1700000000000
    const sig = 's'.repeat(64)
    expect(verifyOfflineGrant({ offline_grant: { expires_at: Math.floor(nowMs / 1000) + 3600, offline_access_allowed: true } }, nowMs)).toMatchObject({ valid: false, reason: 'missing_signature' })
    expect(verifyOfflineGrant({ workspace_id: 'power', offline_grant: { signature: sig, account_id: 'u_member1', workspace_id: 'power', expires_at: Math.floor(nowMs / 1000) + 3600, offline_access_allowed: true } }, nowMs, 'u_member1').valid).toBe(true)
    expect(verifyOfflineGrant({ workspace_id: 'power', offline_grant: { signature: sig, account_id: 'u_other', workspace_id: 'power', expires_at: Math.floor(nowMs / 1000) + 3600, offline_access_allowed: true } }, nowMs, 'u_member1')).toMatchObject({ valid: false, reason: 'account_mismatch' })
    expect(verifyOfflineGrant({ workspace_id: 'power', offline_grant: { signature: sig, account_id: 'u_member1', workspace_id: 'other', expires_at: Math.floor(nowMs / 1000) + 3600, offline_access_allowed: true } }, nowMs, 'u_member1')).toMatchObject({ valid: false, reason: 'workspace_mismatch' })
    expect(verifyOfflineGrant({ offline_grant: { signature: sig, expires_at: Math.floor(nowMs / 1000) - 10, offline_access_allowed: true } }, nowMs)).toMatchObject({ valid: false, reason: 'expired' })
    expect(verifyOfflineGrant({ offline_grant: { signature: sig, expires_at: Math.floor(nowMs / 1000) + 3600, offline_access_allowed: false } }, nowMs)).toMatchObject({ valid: false, reason: 'offline_disabled' })
    expect(verifyOfflineGrant({ offline_grant: { signature: sig, issued_at: Math.floor(nowMs / 1000) + 3600, expires_at: Math.floor(nowMs / 1000) + 7200, offline_access_allowed: true } }, nowMs)).toMatchObject({ valid: false, reason: 'clock_tamper' })

    expect(commercialMode({ commercial_mode: true })).toBe(true)
    expect(guestAllowed({ allow_guest: true, commercial_mode: true })).toBe(false)
    expect(gymGateViewModel({ allowed: false, access_status: 'NO_ACTIVE_MEMBERSHIP', gym: { name: 'Alpha' } })).toMatchObject({ blocked: true, state: 'membership_required' })

    enterPersonalMode()
    expect(isPersonalMode()).toBe(true)
    exitPersonalMode()
    expect(isPersonalMode()).toBe(false)
  })

  it('renders blocked gyms in MyGym with restriction reason and outstanding amount while keeping active gyms accessible', async () => {
    mocks.user = { id: 'u_member1', name: 'Riya' }
    mocks.apiImpl.mockResolvedValueOnce({
      configured: true,
      offline: false,
      revoked: [],
      gyms: [
        {
          workspace_id: 'iron',
          member_code: 'LV0007',
          last_sync_at: Date.now(),
          gym: { name: 'Iron Barbell', accent: '#16A34A', logo: '' },
          memberships: [],
          payments: [],
          reminders: [],
        },
      ],
      blocked: [
        {
          workspace_id: 'power',
          state: 'payment_overdue',
          access_status: 'SUSPENDED_PAYMENT',
          outstanding_amount: 150000,
          gym: { name: 'Power Fitness', accent: '#0762DA', phone: '+91 9811111111' },
        },
      ],
    })
    const host = mount(<MyGym />)
    await flush()
    const powerTab = [...host.querySelectorAll('[role="tab"]')].find(el => el.textContent.includes('Power Fitness'))
    expect(powerTab).toBeTruthy()
    act(() => powerTab.click())
    expect(host.querySelector('[data-testid="my-gym-gate-blocked"]')).toBeTruthy()
    expect(host.textContent).toContain('Payment overdue')
    expect(host.textContent).toContain('1,500')
  })
})
