import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import { todayISO, fmtDate, fmtAgo } from '../lib/format.js'
import {
  ackGymNotification,
  applyDynamicBrand,
  clearGymCache,
  contrastColor,
  disconnectGym,
  fetchLeaderboard,
  fetchMyGym,
  formatPaise,
  gymGateViewModel,
  readGymCache,
  safeAccent,
  saveLeaderboardPrefs,
  setSelectedGym,
  syncLeaderboardEvents,
  termStatus,
  verifyOfflineGrant,
  writeGymCache,
} from '../lib/gym-link.js'
import { confirmSheet } from '../sheets.jsx'
import { commercialMode } from '../lib/guest.js'
import Icon from '../components/Icon.jsx'
import CardHead from '../components/CardHead.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { Button, Section, Row } from '../components/ui.jsx'

const STATUS_STYLE = {
  Active: { color: 'var(--green-ink)', background: 'color-mix(in srgb, var(--green) 16%, transparent)' },
  Upcoming: { color: 'var(--blue)', background: 'color-mix(in srgb, var(--blue) 16%, transparent)' },
  Expired: { color: 'var(--red)', background: 'color-mix(in srgb, var(--red) 14%, transparent)' },
}

export default function MyGym() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const isGuest = useStore(s => s.isGuest())
  const isCommercial = commercialMode(config) || Boolean(config?.gym_link?.configured)

  const [gyms, setGyms] = useState(() => (user?.id ? readGymCache(user.id)?.gyms || [] : []))
  const [selectedWs, setSelectedWs] = useState(null)
  const [loading, setLoading] = useState(Boolean(user?.id))
  const [refreshing, setRefreshing] = useState(false)
  const [offline, setOffline] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)
  const [revokedList, setRevokedList] = useState([])
  const [busyDisconnect, setBusyDisconnect] = useState(false)
  const [subTab, setSubTab] = useState('overview') // 'overview' | 'leaderboard'
  const [lbState, setLbState] = useState({ loading: false, data: null, error: null })
  const [lbName, setLbName] = useState('')
  const [lbBusy, setLbBusy] = useState(false)
  const [dismissedNotifs, setDismissedNotifs] = useState(() => new Set())
  const workouts = useStore(s => s.S?.workouts || [])

  const refresh = useCallback(async ({ initial = false } = {}) => {
    if (!user?.id || isGuest) {
      setLoading(false)
      setGyms([])
      return
    }
    if (initial) setLoading(true)
    else setRefreshing(true)
    setErrorMsg(null)
    try {
      const res = await fetchMyGym({ refresh: true })
      const activeGyms = Array.isArray(res?.gyms) ? res.gyms : []
      const allBlocked = Array.isArray(res?.blocked)
        ? res.blocked.filter(b => b && b.workspace_id).map(b => ({ ...b, _blocked: true }))
        : []
      const nonRevokedBlocked = allBlocked.filter(b => b.state !== 'revoked' && b.access_status !== 'REVOKED_MANUAL')
      // When the user has no active gyms, keep revoked gyms visible as linked-restricted so "No gym linked yet" never masks revocation/restoration.
      const nextGyms = activeGyms.length > 0 ? [...activeGyms, ...nonRevokedBlocked] : allBlocked
      const revoked = Array.isArray(res?.revoked) ? res.revoked : []
      setGyms(nextGyms)
      writeGymCache(user.id, { gyms: activeGyms })
      setOffline(Boolean(res?.offline))
      setRevokedList(revoked)
      if (typeof window !== 'undefined') {
        try { window.dispatchEvent(new CustomEvent('og:gym-access-updated')) } catch { /* ignore */ }
      }
    } catch (e) {
      setOffline(true)
      setErrorMsg(e?.message || t('Could not reach your gym right now.'))
      const cached = readGymCache(user.id)?.gyms || []
      setGyms(cached)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [user?.id, isGuest])

  useEffect(() => {
    if (!user?.id || isGuest) {
      setGyms([])
      setLoading(false)
      return
    }
    setGyms(readGymCache(user.id)?.gyms || [])
    refresh({ initial: true })
  }, [user?.id, isGuest, refresh])

  const activeGym = useMemo(() => {
    if (!gyms.length) return null
    return gyms.find(g => g.workspace_id === selectedWs) || gyms[0]
  }, [gyms, selectedWs])

  useEffect(() => {
    if (activeGym?.gym?.name) applyDynamicBrand(activeGym.gym)
  }, [activeGym?.workspace_id, activeGym?.gym?.name, activeGym?.gym?.primary_color])

  const loadLeaderboard = useCallback(async gymObj => {
    if (!gymObj?.workspace_id) return
    setLbState(prev => ({ ...prev, loading: true, error: null }))
    try {
      const data = await fetchLeaderboard({ workspaceId: gymObj.workspace_id, slug: gymObj.gym?.slug || '' })
      setLbName(data?.me?.display_name || user?.name || '')
      if (data?.enabled && data?.me?.opted_in && workouts.length) {
        const events = workouts.slice(-40).map(w => ({
          event_id: `w_${w.id || `${w.d}_${w.start || ''}`}`,
          day: w.d,
          kind: 'workout',
          title: w.name || 'Workout',
        })).filter(e => /^\d{4}-\d{2}-\d{2}$/.test(String(e.day || '')))
        if (events.length) {
          await syncLeaderboardEvents({ workspaceId: gymObj.workspace_id, slug: gymObj.gym?.slug || '', events })
          const updated = await fetchLeaderboard({ workspaceId: gymObj.workspace_id, slug: gymObj.gym?.slug || '' })
          setLbState({ loading: false, data: updated, error: null })
          return
        }
      }
      setLbState({ loading: false, data, error: null })
    } catch (e) {
      setLbState({ loading: false, data: null, error: e?.message || t('Could not load leaderboard.') })
    }
  }, [workouts, user?.name])

  const toggleLbOptIn = async optedIn => {
    if (!activeGym?.workspace_id || lbBusy) return
    setLbBusy(true)
    try {
      await saveLeaderboardPrefs({
        workspaceId: activeGym.workspace_id,
        slug: activeGym.gym?.slug || '',
        optedIn,
        displayName: lbName.trim() || user?.name || '',
      })
      await loadLeaderboard(activeGym)
      useUI.getState().toast(optedIn ? t('Joined gym leaderboard') : t('Left gym leaderboard'))
    } catch (e) {
      useUI.getState().toast(e?.message || t('Could not update preference'))
    } finally {
      setLbBusy(false)
    }
  }

  const dismissNotif = async notifId => {
    if (!activeGym?.workspace_id || !notifId) return
    setDismissedNotifs(prev => new Set([...prev, notifId]))
    try {
      await ackGymNotification({ workspaceId: activeGym.workspace_id, notificationId: notifId })
    } catch { /* ignore */ }
  }

  let tzToday = ''
  if (activeGym?.gym?.timezone) {
    try {
      tzToday = new Intl.DateTimeFormat('en-CA', { timeZone: activeGym.gym.timezone }).format(new Date())
    } catch { /* ignore invalid timezone */ }
  }
  const today = activeGym?.today || tzToday || todayISO()
  const offlineGrantCheck = activeGym ? verifyOfflineGrant(activeGym) : null
  const activeGateState = activeGym?.state && activeGym.state !== 'active' && activeGym.state !== 'enabled'
    ? gymGateViewModel(activeGym)
    : (offline && activeGym && offlineGrantCheck && !offlineGrantCheck.valid
      ? gymGateViewModel({ ...activeGym, state: 'offline_expired' })
      : null)

  const handleDisconnect = gym => {
    confirmSheet({
      title: t('Disconnect {0}?', gym.gym?.name || gym.workspace_id),
      message: t('Removes this gym’s membership and payment details from openGym. Your workouts stay saved.'),
      confirmText: t('Disconnect'),
      danger: true,
      onConfirm: async () => {
        setBusyDisconnect(true)
        try {
          await disconnectGym(gym.workspace_id)
          const remaining = gyms.filter(g => g.workspace_id !== gym.workspace_id)
          setGyms(remaining)
          if (user?.id) writeGymCache(user.id, { gyms: remaining })
          if (selectedWs === gym.workspace_id) setSelectedWs(remaining[0]?.workspace_id || null)
          useUI.getState().toast(t('Disconnected from {0}', gym.gym?.name || gym.workspace_id))
        } catch (e) {
          useUI.getState().toast(e?.message || t('Could not disconnect right now'))
        } finally {
          setBusyDisconnect(false)
        }
      },
    })
  }

  if (!user || isGuest) {
    if (user?.id) clearGymCache(user.id)
    return (
      <div className="narrow">
        <div className="hdr">
          <button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}>
            <Icon name="chevronLeft" />
          </button>
          <div style={{ flex: 1, marginInlineStart: 12 }}>
            <h1>{t('My Gym')}</h1>
          </div>
        </div>
        <EmptyState
          icon="lock"
          title={t('Sign in required')}
          body={t('Sign in to an openGym account to view linked gym memberships and payment history.')}
          action={<Button variant="primary" onClick={() => nav('/settings/account')}>{t('Account')}</Button>}
        />
      </div>
    )
  }

  const accent = safeAccent(activeGym?.gym?.accent)

  return (
    <div className="narrow" data-testid="my-gym-view">
      <div className="hdr">
        <button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}>
          <Icon name="chevronLeft" />
        </button>
        <div style={{ flex: 1, marginInlineStart: 12, minWidth: 0 }}>
          <h1>{t('My Gym')}</h1>
          <div className="sub">{user.name || user.id}</div>
        </div>
        <button
          type="button"
          className="iconbtn"
          onClick={() => refresh({ initial: false })}
          disabled={refreshing || loading}
          aria-label={t('Refresh')}
          title={t('Refresh')}
        >
          <Icon name="reset" />
        </button>
      </div>

      {(offline || activeGym?.offline) && (
        <div className="card" role="status" data-testid="my-gym-offline" style={{ borderColor: 'color-mix(in srgb, var(--orange) 45%, transparent)' }}>
          <div className="row between" style={{ gap: 10 }}>
            <div className="row" style={{ gap: 10, minWidth: 0 }}>
              <Icon name="cloudSlash" style={{ color: 'var(--orange)', flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{t('Gym connection offline')}</div>
                <div className="small muted">
                  {errorMsg || t('Showing last synced details until your gym dashboard is reachable.')}
                </div>
              </div>
            </div>
            <Button size="sm" onClick={() => refresh({ initial: false })} disabled={refreshing}>
              {refreshing ? t('Syncing…') : t('Retry')}
            </Button>
          </div>
        </div>
      )}

      {revokedList.length > 0 && (
        <div className="card" role="status" data-testid="my-gym-revoked">
          <div className="row" style={{ gap: 10 }}>
            <Icon name="warning" style={{ color: 'var(--orange)', flexShrink: 0 }} />
            <div className="small">
              {t('Gym access was revoked or ended for: {0}. Private gym data has been cleared.', revokedList.join(', '))}
            </div>
          </div>
        </div>
      )}

      {loading && !gyms.length ? (
        <div className="card"><div className="muted small">{t('Loading gym membership…')}</div></div>
      ) : !activeGym ? (
        <EmptyState
          icon="dumbbell"
          title={offline ? t('Gym offline') : t('No gym linked yet')}
          body={offline
            ? t('Your gym details could not be loaded while offline. Try refreshing once connected.')
            : t('Open an invitation link sent by your gym to view your membership dates and payment receipts here.')}
          action={
            <div className="intg-btns">
              <Button variant="primary" icon="reset" onClick={() => refresh({ initial: false })} disabled={refreshing}>
                {refreshing ? t('Checking…') : t('Refresh')}
              </Button>
              {isCommercial
                ? <Button onClick={() => nav('/gym-link')}>{t('Link or request gym access')}</Button>
                : <Button onClick={() => nav('/home')}>{t('Back to workouts')}</Button>}
            </div>
          }
        />
      ) : (
        <>
          {gyms.length > 1 && (
            <div className="chips" role="tablist" aria-label={t('Linked gyms')} style={{ marginBottom: 12 }}>
              {gyms.map(g => {
                const selected = g.workspace_id === activeGym.workspace_id
                const gAccent = safeAccent(g.gym?.accent)
                return (
                  <button
                    key={g.workspace_id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={'chip' + (selected ? ' on' : '')}
                    onClick={() => {
                      setSelectedWs(g.workspace_id)
                      setSubTab('overview')
                      setSelectedGym({ workspaceId: g.workspace_id, slug: g.gym?.slug || '', replace: true })
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: gAccent,
                        marginInlineEnd: 6,
                      }}
                    />
                    {g.gym?.name || g.workspace_id}
                  </button>
                )
              })}
            </div>
          )}

          {activeGateState?.blocked && (
            <div className="card" role="alert" data-testid="my-gym-gate-blocked" style={{ borderColor: 'color-mix(in srgb, var(--red) 45%, transparent)', marginBottom: 12 }}>
              <strong style={{ color: 'var(--red)' }}>{activeGateState.title}</strong>
              <div className="small muted" style={{ marginTop: 4 }}>{activeGateState.message}</div>
              {Number(activeGateState.outstandingAmount || activeGym.outstanding_amount || 0) > 0 && (
                <div className="small" style={{ marginTop: 6 }}>
                  <strong>{t('Outstanding amount')}:</strong> {formatPaise(activeGateState.outstandingAmount || activeGym.outstanding_amount)}
                </div>
              )}
              {(activeGym.gym?.phone || activeGym.gym?.email || activeGym.gym?.contact) && (
                <div className="small" style={{ marginTop: 6 }}>
                  {t('Gym contact: {0}', [activeGym.gym.phone, activeGym.gym.email].filter(Boolean).join(' · ') || activeGym.gym.contact)}
                </div>
              )}
            </div>
          )}

          <div className="chips" style={{ marginBottom: 12 }}>
            <button type="button" className={'chip' + (subTab === 'overview' ? ' on' : '')} onClick={() => setSubTab('overview')}>
              {t('Membership & Payments')}
            </button>
            {!activeGateState?.blocked && (
              <button type="button" className={'chip' + (subTab === 'leaderboard' ? ' on' : '')} onClick={() => { setSubTab('leaderboard'); loadLeaderboard(activeGym) }}>
                {t('Weekly Leaderboard')}
              </button>
            )}
          </div>

          {subTab === 'leaderboard' && !activeGateState?.blocked ? (
            <div className="card" data-testid="gym-leaderboard-panel">
              <div className="row between" style={{ marginBottom: 10 }}>
                <div>
                  <strong>{t('Gym Weekly Leaderboard')}</strong>
                  <div className="dim small">{t('Mon–Sun · 1 point per workout day (max 7)')}</div>
                </div>
                <Button size="sm" onClick={() => loadLeaderboard(activeGym)} disabled={lbState.loading}>
                  {lbState.loading ? t('Syncing…') : t('Sync')}
                </Button>
              </div>
              {lbState.error && <div className="small" style={{ color: 'var(--red)', marginBottom: 10 }}>{lbState.error}</div>}
              {lbState.data?.enabled === false ? (
                <div className="muted small">{t('Leaderboard is disabled by this gym’s settings.')}</div>
              ) : lbState.data ? (
                <>
                  <div className="row" style={{ gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                    <input className="input" style={{ flex: 1, minWidth: 160 }} placeholder={t('Leaderboard display name')} value={lbName} onChange={e => setLbName(e.target.value)} />
                    <Button size="sm" variant={lbState.data.me?.opted_in ? undefined : 'primary'} disabled={lbBusy} onClick={() => toggleLbOptIn(!lbState.data.me?.opted_in)}>
                      {lbState.data.me?.opted_in ? t('Leave leaderboard') : t('Opt in')}
                    </Button>
                  </div>
                  <div className="dim small" style={{ marginBottom: 8 }}>
                    {t('Week: {0} to {1}', lbState.data.week_start, lbState.data.week_end)}
                  </div>
                  {(lbState.data.entries || []).length === 0 ? (
                    <div className="muted small">{t('No opted-in members have scored workouts this week yet.')}</div>
                  ) : (
                    lbState.data.entries.map((entry, idx) => (
                      <div key={entry.account_id || `${entry.rank}-${idx}`} className="lrow">
                        <span className="lrow-i" style={{ background: entry.is_me ? accent : 'var(--surface-3)', color: entry.is_me ? contrastColor(accent) : 'var(--text)', fontWeight: 700, fontSize: 12 }}>
                          #{entry.rank}
                        </span>
                        <div className="lrow-m">
                          <div className="row between">
                            <span className="lrow-t">{entry.display_name}{entry.is_me ? ` (${t('You')})` : ''}</span>
                            <strong>{entry.points} / 7</strong>
                          </div>
                          <div className="lrow-s">{t('{0} workout sessions', entry.workouts ?? entry.points ?? 0)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </>
              ) : (
                <div className="muted small">{t('Loading leaderboard…')}</div>
              )}
            </div>
          ) : (
            <>
          <div className="card" style={{ borderTop: `3px solid ${accent}` }} data-testid="my-gym-card">
            <div className="row between" style={{ gap: 12, alignItems: 'center' }}>
              <div className="row" style={{ gap: 12, minWidth: 0, alignItems: 'center' }}>
                {activeGym.gym?.logo ? (
                  <img
                    src={activeGym.gym.logo}
                    alt={activeGym.gym?.name || t('Gym logo')}
                    style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                  />
                ) : (
                  <span className="lrow-i" style={{ background: accent, color: '#fff', width: 44, height: 44, borderRadius: 10 }}>
                    <Icon name="dumbbell" />
                  </span>
                )}
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--fs-title3)', wordBreak: 'break-word' }}>
                    {activeGym.gym?.name || activeGym.workspace_id}
                  </h2>
                  <div className="small muted">
                    {t('Member ID')}: <strong>{activeGym.member_code || '—'}</strong>
                    {activeGym.last_sync_at ? ` · ${t('Synced')} ${fmtAgo(activeGym.last_sync_at)}` : ''}
                  </div>
                </div>
              </div>
              <Button size="sm" icon="reset" onClick={() => refresh({ initial: false })} disabled={refreshing}>
                {refreshing ? t('Syncing…') : t('Refresh')}
              </Button>
            </div>
          </div>

          <Section title={t('Memberships')}>
            {activeGym.memberships?.length ? (
              [...activeGym.memberships].reverse().map((m, idx) => {
                const st = termStatus(m, today)
                const pill = STATUS_STYLE[st] || STATUS_STYLE.Expired
                return (
                  <div key={`${m.name}-${m.start}-${idx}`} className="lrow" style={{ alignItems: 'flex-start' }}>
                    <span className="lrow-i" style={{ background: accent, color: '#fff' }}>
                      <Icon name="calendar" />
                    </span>
                    <div className="lrow-m">
                      <div className="row between" style={{ gap: 8 }}>
                        <span className="lrow-t">{m.name}</span>
                        <span className="tag" style={pill}>{t(st)}</span>
                      </div>
                      <div className="lrow-s">
                        {fmtDate(m.start)} – {fmtDate(m.end)} · {formatPaise(m.fee)}
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="lrow">
                <div className="lrow-m"><span className="lrow-s">{t('No membership terms recorded yet.')}</span></div>
              </div>
            )}
          </Section>

          <Section title={t('Payments')}>
            {activeGym.payments?.length ? (
              [...activeGym.payments].reverse().map((p, idx) => (
                <div key={`${p.receipt_no}-${idx}`} className="lrow" style={{ alignItems: 'flex-start' }}>
                  <span className="lrow-i" style={{ background: p.reversed_day ? 'var(--surface-3)' : 'var(--green)', color: p.reversed_day ? 'var(--red)' : '#fff' }}>
                    <Icon name={p.reversed_day ? 'xmark' : 'check'} />
                  </span>
                  <div className="lrow-m">
                    <div className="row between" style={{ gap: 8 }}>
                      <span className="lrow-t">{p.receipt_no || t('Receipt')}</span>
                      <strong style={p.reversed_day ? { textDecoration: 'line-through', color: 'var(--label-2)' } : undefined}>
                        {formatPaise(p.amount)}
                      </strong>
                    </div>
                    <div className="lrow-s">
                      {fmtDate(p.day)}
                      {p.reversed_day ? ` · ${t('Reversed on {0}', fmtDate(p.reversed_day))}` : ''}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="lrow">
                <div className="lrow-m"><span className="lrow-s">{t('No payments recorded yet.')}</span></div>
              </div>
            )}
          </Section>

          {activeGym.notifications?.filter(n => !dismissedNotifs.has(n.id)).length > 0 && (
            <Section title={t('Gym notifications')}>
              {activeGym.notifications.filter(n => !dismissedNotifs.has(n.id)).map(n => (
                <div key={n.id} className="lrow" style={{ alignItems: 'flex-start' }}>
                  <span className="lrow-i" style={{ background: 'color-mix(in srgb, var(--orange) 16%, transparent)', color: 'var(--orange)' }}>
                    <Icon name="bell" />
                  </span>
                  <div className="lrow-m">
                    <div className="lrow-t">{n.title || t('Membership renewal reminder')}</div>
                    <div className="lrow-s">{n.message || (n.expires ? t('Membership expires {0}', fmtDate(n.expires)) : '')}</div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => dismissNotif(n.id)}>{t('Dismiss')}</Button>
                </div>
              ))}
            </Section>
          )}
          {activeGym.reminders?.length > 0 && (
            <Section title={t('Renewal reminders')}>
              {activeGym.reminders.map(r => (
                <Row
                  key={r.id}
                  icon="bell"
                  iconTint="var(--orange)"
                  title={t('Membership expires {0}', fmtDate(r.expires))}
                  subtitle={t('Scheduled reminder for {0}', fmtDate(r.due_on))}
                />
              ))}
            </Section>
          )}

          <Section>
            <Row
              icon="linkSlash"
              iconTint="var(--red)"
              title={t('Disconnect this gym')}
              subtitle={t('Clears membership and payment records from openGym')}
              danger
              onClick={() => !busyDisconnect && handleDisconnect(activeGym)}
            />
          </Section>
          </>
          )}
        </>
      )}
    </div>
  )
}
