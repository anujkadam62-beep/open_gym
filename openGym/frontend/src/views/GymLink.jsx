import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import {
  applyDynamicBrand,
  claimGymInvite,
  clearPendingInvitation,
  contrastColor,
  fetchGymBrand,
  getPendingInvitation,
  getSelectedGym,
  readBrandCache,
  readGymCache,
  requestGymAccess,
  safeAccent,
  setPendingInvitation,
  setSelectedGym,
  writeGymCache,
} from '../lib/gym-link.js'
import Icon from '../components/Icon.jsx'
import { Button, Section, Row } from '../components/ui.jsx'

export default function GymLink() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const isGuest = useStore(s => s.isGuest())
  const setGuest = useStore(s => s.setGuest)
  const signOut = useStore(s => s.signOut)

  const [pending, setPending] = useState(() => getPendingInvitation())
  const [selected] = useState(() => getSelectedGym())
  const [brand, setBrand] = useState(() => readBrandCache())
  const [otp, setOtp] = useState('')
  const [needsOtp, setNeedsOtp] = useState(false)
  const [reqName, setReqName] = useState(() => user?.name || '')
  const [reqPhone, setReqPhone] = useState('')
  const [reqEmail, setReqEmail] = useState('')
  const [reqNote, setReqNote] = useState('')
  const [reqSent, setReqSent] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const slug = pending?.slug || selected?.slug || ''
    const workspaceId = pending?.workspace || selected?.workspaceId || ''
    if (!slug && !workspaceId) return
    let live = true
    Promise.resolve(fetchGymBrand({ slug, workspaceId })).then(res => {
      if (!live || !res?.gym?.name) return
      setBrand(res.gym)
      applyDynamicBrand(res.gym)
      setSelectedGym({ slug: res.gym.slug, workspaceId: res.gym.workspace_id })
    }).catch(() => {})
    return () => { live = false }
  }, [pending?.slug, pending?.workspace, selected?.slug, selected?.workspaceId])

  const dismiss = () => {
    clearPendingInvitation()
    setPending(null)
    nav('/home', { replace: true })
  }

  const switchToSignIn = async () => {
    if (isGuest) {
      setGuest(false)
      return
    }
    const saved = pending
    setBusy(true)
    try {
      await signOut({ force: true })
    } finally {
      if (saved) setPendingInvitation(saved)
      setBusy(false)
    }
  }

  const confirmLink = async () => {
    if (!pending || busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await claimGymInvite({
        workspace: pending.workspace,
        invitation: pending.invitation,
        ...(pending.slug ? { slug: pending.slug } : {}),
        ...(otp.trim() ? { otp: otp.trim() } : {}),
      })
      if (user?.id && res?.gym) {
        const prev = readGymCache(user.id)?.gyms || []
        const filtered = prev.filter(g => g.workspace_id !== res.gym.workspace_id)
        writeGymCache(user.id, { gyms: [...filtered, res.gym] })
      }
      clearPendingInvitation()
      setPending(null)
      useUI.getState().toast(t('Gym membership linked'))
      nav('/my-gym', { replace: true })
    } catch (e) {
      if (e?.data?.code === 'otp-required' || e?.data?.code === 'otp-invalid' || /otp|code/i.test(e?.message || '')) {
        setNeedsOtp(true)
      }
      setError(e?.message || t('Could not link this gym invitation.'))
      setBusy(false)
    }
  }

  const submitAccessRequest = async ev => {
    ev.preventDefault()
    if (busy || (!selected?.slug && !selected?.workspaceId)) return
    setBusy(true)
    setError(null)
    try {
      const res = await requestGymAccess({
        slug: selected?.slug || '',
        workspaceId: selected?.workspaceId || '',
        name: reqName.trim() || user?.name || '',
        phone: reqPhone.trim(),
        email: reqEmail.trim(),
        note: reqNote.trim(),
      })
      setReqSent(res)
      useUI.getState().toast(t('Access request submitted'))
    } catch (e) {
      setError(e?.message || t('Could not submit access request.'))
    } finally {
      setBusy(false)
    }
  }

  if (!pending && (selected?.slug || selected?.workspaceId) && user && !isGuest) {
    const gymDisplayName = brand?.name || t('your gym')
    return (
      <div className="narrow connect">
        <div className="hdr">
          <button className="iconbtn" data-back="/my-gym" onClick={() => nav('/my-gym')} aria-label={t('My Gym')}>
            <Icon name="chevronLeft" />
          </button>
          <div style={{ flex: 1, marginInlineStart: 12 }}>
            <h1>{t('Request gym access')}</h1>
          </div>
        </div>
        {reqSent ? (
          <div className="card" data-testid="access-request-sent">
            <strong>{t('Request pending approval')}</strong>
            <p className="muted small" style={{ marginBottom: 14 }}>
              {t('Your request for {0} has been sent to gym reception. You can continue once they approve it.', gymDisplayName)}
            </p>
            <Button variant="primary" onClick={() => nav('/my-gym')}>{t('Open My Gym')}</Button>
          </div>
        ) : (
          <form className="card" onSubmit={submitAccessRequest}>
            <p className="muted small" style={{ marginTop: 0 }}>
              {t('Request member app access for {0}. Reception will verify your membership and approve access.', gymDisplayName)}
            </p>
            <input className="input" placeholder={t('Full name')} value={reqName} onChange={e => setReqName(e.target.value)} style={{ marginBottom: 8 }} />
            <input className="input" placeholder={t('Phone number')} value={reqPhone} onChange={e => setReqPhone(e.target.value)} style={{ marginBottom: 8 }} />
            <input className="input" type="email" placeholder={t('Email (optional)')} value={reqEmail} onChange={e => setReqEmail(e.target.value)} style={{ marginBottom: 8 }} />
            <input className="input" placeholder={t('Note for reception (optional)')} value={reqNote} onChange={e => setReqNote(e.target.value)} style={{ marginBottom: 12 }} />
            {error && <div className="intg-problem" role="alert" style={{ marginBottom: 10 }}>{error}</div>}
            <Button type="submit" variant="primary" disabled={busy}>{busy ? t('Submitting…') : t('Request gym access')}</Button>
          </form>
        )}
      </div>
    )
  }

  if (!pending) {
    return (
      <div className="narrow connect">
        <div className="hdr">
          <button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}>
            <Icon name="chevronLeft" />
          </button>
          <div style={{ flex: 1, marginInlineStart: 12 }}>
            <h1>{t('Gym invitation')}</h1>
          </div>
        </div>
        <div className="card">
          <p className="muted" style={{ marginTop: 0 }}>
            {t('No pending gym invitation was found in this session.')}
          </p>
          <div className="intg-btns">
            {user && <Button variant="primary" onClick={() => nav('/my-gym')}>{t('Open My Gym')}</Button>}
            <Button onClick={() => nav('/home')}>{t('Back to openGym')}</Button>
          </div>
        </div>
      </div>
    )
  }

  if (!user || isGuest) {
    return (
      <div className="narrow connect">
        <div className="connect-head">
          <span className="connect-i"><Icon name="link" /></span>
          <h1>{t('Sign in to link your gym')}</h1>
          <p className="intg-lead">
            {t('Guest mode stays local to this browser and cannot link to a gym membership. Sign in or create an openGym account to continue.')}
          </p>
        </div>
        <div className="intg-btns">
          <Button variant="primary" icon="personCircle" onClick={switchToSignIn}>
            {t('Sign in to an account')}
          </Button>
          <Button onClick={dismiss}>{t('Cancel')}</Button>
        </div>
      </div>
    )
  }

  const gymAccent = safeAccent(brand?.primary_color || brand?.accent)
  const gymDisplay = brand?.name || t('Selected gym')
  const accountDetail = user.email || t('Verified personal account')

  return (
    <div className="narrow connect">
      <div className="connect-head">
        {brand?.name ? (
          brand.logo
            ? <img src={brand.logo} alt={gymDisplay} style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover', marginBottom: 8 }} />
            : <span className="connect-i" style={{ background: gymAccent, color: contrastColor(gymAccent), fontWeight: 700, fontSize: 18 }}>{gymDisplay.slice(0, 2).toUpperCase()}</span>
        ) : (
          <span className="connect-i"><Icon name="link" /></span>
        )}
        <h1>{t('Confirm gym link')}</h1>
        <p className="intg-lead">
          {t('Verify your personal account and gym before confirming your membership connection.')}
        </p>
      </div>

      <Section title={t('Membership link details')}>
        <Row icon="personCircle" iconTint="var(--acc)" title={user.name || t('Signed-in member')} subtitle={accountDetail} value={t('Account')} />
        <Row icon="dumbbell" iconTint={gymAccent} title={gymDisplay} subtitle={brand?.city || ''} value={t('Gym')} />
      </Section>

      {(needsOtp || otp) && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="small muted" style={{ marginBottom: 8 }}>{t('Enter the 6-digit verification OTP from reception.')}</div>
          <input className="input" placeholder={t('6-digit OTP')} maxLength={8} value={otp} onChange={e => setOtp(e.target.value)} style={{ textAlign: 'center', letterSpacing: '.16em', fontWeight: 600 }} />
        </div>
      )}

      {error && (
        <div className="intg-problem" role="alert" data-testid="gym-link-error">
          {error}
        </div>
      )}

      <div className="intg-btns">
        <Button variant="primary" icon="check" disabled={busy} onClick={confirmLink}>
          {busy ? t('Linking…') : t('Confirm link')}
        </Button>
        <Button disabled={busy} icon="signOut" onClick={switchToSignIn}>
          {t('Use a different account')}
        </Button>
        <Button variant="ghost" disabled={busy} onClick={dismiss}>
          {t('Cancel')}
        </Button>
      </div>
    </div>
  )
}
