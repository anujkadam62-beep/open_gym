import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { webauthnOK, passkeyLogin, passkeyRegister, passkeyError, bio } from '../lib/api.js'
import { hasData } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import { DEMO, REPO } from '../lib/demo.js'
import { commercialMode, guestAllowed } from '../lib/guest.js'
import { useState, useRef, useEffect } from 'react'
import BrandLogo from '../components/BrandLogo.jsx'
import LanguageChip from '../components/LanguageChip.jsx'
import { Button, Segmented } from '../components/ui.jsx'
import { askAddDeviceData } from '../sheets.jsx'
import { passwordOn, PasswordRegisterForm, openPasswordSignIn } from '../components/PasswordAuth.jsx'
import { openDeviceLinkRedeem } from '../components/Passkeys.jsx'
import { openLostAccess } from '../components/LostAccess.jsx'
import { oidcOn, oidcOnly, oidcLabel, startWebSignIn, oidcArrival, clearOidcArrival, oidcErrorText } from '../lib/oidc.js'
import { getPendingInvitation, getSelectedGym, setSelectedGym, readBrandCache, fetchGymBrand, fetchPublicGyms, applyDynamicBrand, safeAccent, contrastColor } from '../lib/gym-link.js'

function RegisterSheet({ close, brand }) {
  const { setUser, pushState, pullState, loadConfig } = useStore()
  const config = useStore(s => s.config)
  const activeBrand = brand || readBrandCache()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const inviteOnly = !!config?.invite_only
  // A password is offered only where the instance allows it (#118), and is the only choice in a
  // browser that cannot make a passkey. Where both work, the passkey stays the first one.
  const pwOn = passwordOn(config)
  const [how, setHow] = useState(webauthnOK() ? 'passkey' : 'password')
  const ref = useRef(null)
  useEffect(() => { setTimeout(() => ref.current?.focus(), 250) }, [])
  // Boot already fetched this; retry here only if that attempt failed, so the invite field still
  // appears on an instance whose config arrived late rather than never.
  useEffect(() => { loadConfig() }, [loadConfig])
  const go = async () => {
    const n = name.trim()
    if (!n) { useUI.getState().toast(t('Enter a name')); return }
    if (inviteOnly && !code.trim()) { useUI.getState().toast(t('An invite code is required')); return }
    try {
      const u = await passkeyRegister(n, code.trim())
      setUser(u); close()
      if (hasData(useStore.getState().S)) { await pushState(); useUI.getState().toast(t('Profile created, and this device’s data moved into it')) }
      else { await pullState(); useUI.getState().toast(t('Welcome, {0}', u.name)) }
    } catch (e) { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') useUI.getState().toast(passkeyError(e, t('Registration failed'))) }
  }
  const brandBadge = activeBrand?.name ? (
    <div className="row" data-testid="sheet-gym-brand" style={{ gap: 8, marginBottom: 10, alignItems: 'center' }}>
      {activeBrand.logo
        ? <img src={activeBrand.logo} alt={activeBrand.name} style={{ width: 24, height: 24, borderRadius: 6, objectFit: 'cover' }} />
        : <span style={{ width: 24, height: 24, borderRadius: 6, background: safeAccent(activeBrand.primary_color || activeBrand.accent), color: contrastColor(activeBrand.primary_color || activeBrand.accent), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 11 }}>{activeBrand.name.slice(0, 2).toUpperCase()}</span>}
      <strong className="small">{activeBrand.name}</strong>
    </div>
  ) : null
  const choose = pwOn && webauthnOK() && <>
    <Segmented options={[{ value: 'passkey', label: t('Passkey'), icon: 'fingerprint' }, { value: 'password', label: t('Password'), icon: 'key' }]}
      value={how} onChange={setHow} />
    <div style={{ height: 12 }} />
  </>
  if (pwOn && how === 'password') return <>
    {brandBadge}
    <h3>{t('Create your profile')}</h3>
    {choose}
    <div className="muted small" style={{ marginBottom: 14 }}>{t('Pick a name and a password. You sign in with both.')}</div>
    <PasswordRegisterForm close={close} inviteOnly={inviteOnly} name={name} setName={setName} code={code} setCode={setCode} />
  </>
  return <>
    {brandBadge}
    <h3>{t('Create your profile')}</h3>
    {choose}
    <div className="muted small" style={{ marginBottom: 14 }}>{t('Pick a name, then confirm with {0}. The passkey lives on your device, so no password needed.', bio())}</div>
    <input ref={ref} className="input" placeholder={t('Your name')} maxLength={40} value={name} onChange={e => setName(e.target.value)} />
    {inviteOnly && <>
      <div style={{ height: 10 }} />
      <input className="input" placeholder={t('Invite code')} maxLength={40} value={code}
        onChange={e => setCode(e.target.value.toUpperCase())} style={{ letterSpacing: '.14em', fontWeight: 600, textAlign: 'center' }} />
      <div className="dim small" style={{ marginTop: 6 }}>{t('This app is invite-only. Enter the code you were given.')}</div>
    </>}
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={go}>{t('Create passkey')}</Button>
  </>
}

function GymPickerModal({ close, onPick }) {
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  useEffect(() => {
    let live = true
    Promise.resolve(fetchPublicGyms()).then(r => {
      if (!live) return
      setGyms(Array.isArray(r?.gyms) ? r.gyms : [])
      setLoading(false)
    }).catch(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [])
  const list = gyms.filter(g => !q.trim() || `${g.name} ${g.city || ''}`.toLowerCase().includes(q.trim().toLowerCase()))
  return <>
    <h3>{t('Find your gym')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Select your gym to view its branding and sign in.')}</div>
    <input className="input" placeholder={t('Search gym name…')} value={q} onChange={e => setQ(e.target.value)} style={{ marginBottom: 10 }} />
    {loading ? <div className="muted small">{t('Loading gyms…')}</div>
      : list.length === 0 ? <div className="muted small">{t('No gyms found.')}</div>
      : list.map(g => (
        <div key={g.workspace_id || g.slug} style={{ marginBottom: 8 }}>
          <Button onClick={() => { onPick(g); close() }}>{g.name}{g.city ? ` · ${g.city}` : ''}</Button>
        </div>
      ))}
  </>
}

export default function Login() {
  const { setUser, adoptProfile, setGuest } = useStore()
  const config = useStore(s => s.config)
  const isCommercial = commercialMode(config)
  const canGuest = guestAllowed(config)
  const pwOn = passwordOn(config)
  const [brand, setBrand] = useState(() => readBrandCache())
  const register = () => useUI.getState().openSheet(close => <RegisterSheet close={close} brand={brand} />)
  // Sign in with the identity provider (OIDC): first where the server offers it, the only button
  // with OIDC_ONLY, where passkeys are left for admins one tap further down.
  const sso = oidcOn(config)
  const ssoOnly = oidcOnly(config)
  const label = oidcLabel(config)
  const [ssoBack] = useState(() => oidcArrival()?.error || null)
  const [leaving, setLeaving] = useState(false)
  const [adminWay, setAdminWay] = useState(false)
  useEffect(() => { if (ssoBack) clearOidcArrival() }, [ssoBack])
  // Back from the provider with the browser's back button: the page comes out of the cache as it
  // was left, so the button wakes up again.
  useEffect(() => { const f = () => setLeaving(false); window.addEventListener('pageshow', f); return () => window.removeEventListener('pageshow', f) }, [])
  const ssoGo = () => { setLeaving(true); startWebSignIn() }
  const ssoButton = sso && <>
    <Button variant="primary" icon="shield" onClick={ssoGo} disabled={leaving} aria-busy={leaving || undefined}>
      {leaving ? t('Off to {0}…', label) : t('Sign in with {0}', label)}
    </Button>
    <div style={{ height: 10 }} />
  </>
  const ssoNote = ssoBack && ssoBack !== 'cancelled' && <div className="card small" role="alert" style={{ textAlign: 'start', marginBottom: 14, color: 'var(--red)' }}>{oidcErrorText(ssoBack, label)}</div>
  const pendingGym = getPendingInvitation()
  const selectedGym = getSelectedGym()
  useEffect(() => {
    const slug = selectedGym?.slug || pendingGym?.slug || ''
    const workspaceId = selectedGym?.workspaceId || pendingGym?.workspace || ''
    if (!slug && !workspaceId) return
    let live = true
    Promise.resolve(fetchGymBrand({ slug, workspaceId })).then(res => {
      if (!live || !res?.gym?.name) return
      setBrand(res.gym)
      applyDynamicBrand(res.gym)
      setSelectedGym({ slug: res.gym.slug, workspaceId: res.gym.workspace_id })
    }).catch(() => {})
    return () => { live = false }
  }, [selectedGym?.slug, selectedGym?.workspaceId, pendingGym?.slug, pendingGym?.workspace])
  const openGymPicker = () => useUI.getState().openSheet(close => (
    <GymPickerModal
      close={close}
      onPick={g => {
        setBrand(g)
        applyDynamicBrand(g)
        setSelectedGym({ slug: g.slug, workspaceId: g.workspace_id, replace: true })
      }}
    />
  ))
  const gymInviteNote = pendingGym && (
    <div className="card small" role="status" data-testid="pending-gym-banner" style={{ textAlign: 'start', marginBottom: 14 }}>
      <strong>{t('Gym invitation ready')}</strong>
      <div className="muted" style={{ marginTop: 4 }}>
        {brand?.name
          ? t('Sign in or create an account to confirm linking with {0}.', brand.name)
          : t('Sign in or create an account to confirm your gym membership link.')}
      </div>
    </div>
  )
  const brandHead = brand?.name ? (
    <div data-testid="gym-brand-header" style={{ marginBottom: 16 }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 16, background: 'color-mix(in srgb, var(--card) 92%, transparent)', border: `1.5px solid ${safeAccent(brand.primary_color || brand.accent)}` }}>
        {brand.logo
          ? <img src={brand.logo} alt={brand.name} style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
          : <span style={{ width: 38, height: 38, borderRadius: 10, background: safeAccent(brand.primary_color || brand.accent), color: contrastColor(brand.primary_color || brand.accent), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15 }}>{brand.name.slice(0, 2).toUpperCase()}</span>}
        <div style={{ textAlign: 'start' }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{t('Welcome to {0}', brand.name)}</div>
          <div className="dim" style={{ fontSize: 11 }}>
            {[brand.city, brand.phone || brand.email, t('Powered by Loopveil')].filter(Boolean).join(' · ')}
          </div>
        </div>
      </div>
    </div>
  ) : null
  const signIn = async () => {
    try { const u = await passkeyLogin(); setUser(u, { adopt: true }); await adoptProfile(askAddDeviceData); useUI.getState().toast(t('Welcome back, {0}', u.name)) }
    catch (e) { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') useUI.getState().toast(passkeyError(e, t('Sign-in failed'))) }
  }
  const head = <>
    {/* #1037: the language before anything else, in the corner where it stays out of the way. */}
    <LanguageChip />
    {brandHead || (
      <h1 style={{ margin: '0 0 10px', display: 'flex', justifyContent: 'center' }}><BrandLogo size={36} /></h1>
    )}
    {brandHead && <h1 className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>{brand.name}</h1>}
  </>
  const wrap = { display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }

  // Demo build: no backend to sign in against — the only way in is the local guest profile.
  if (DEMO) return (
    <div className="narrow" style={wrap}>
      {head}
      <div className="muted" style={{ marginBottom: 30 }}>{t('Live demo. Everything stays in this browser.')}</div>
      <Button variant="primary" icon="play" onClick={() => setGuest(true)}>{t('Start the demo')}</Button>
      <div className="card small muted" style={{ textAlign: 'start', marginTop: 16 }}>
        {t('This demo runs entirely in your browser on example data. Nothing is sent anywhere. Passkey sign-in and sync across your devices come with the openGym server, which you get by self-hosting it.')}
      </div>
      <div className="dim small" style={{ marginTop: 22, lineHeight: 1.6 }}>
        <a href={REPO} target="_blank" rel="noopener">{t('Self-host it in a minute →')}</a>
      </div>
    </div>
  )

  if (ssoOnly) return (
    <div className="narrow" style={wrap}>
      {head}
      <div className="muted" style={{ marginBottom: 34 }}>{t('Your workouts. Your weights. Your profile.')}</div>
      {ssoNote}
      {gymInviteNote}
      {ssoButton}
      {canGuest && <Button variant="ghost" className="dim" onClick={() => setGuest(true)}>{t('Continue without account')}</Button>}
      <div className="dim small" style={{ marginTop: 26, lineHeight: 1.5 }}>{t('This server signs everyone in with {0}. New here? Signing in makes your profile.', label)}</div>
      {/* The break-glass way: an admin's passkey still works when the provider is down. */}
      {webauthnOK() && (adminWay
        ? <><div style={{ height: 14 }} /><Button icon="fingerprint" onClick={signIn}>{t('Sign in with passkey')}</Button></>
        : <Button variant="ghost" className="dim" onClick={() => setAdminWay(true)} style={{ marginTop: 10 }}>{t('Admin? Use your passkey')}</Button>)}
    </div>
  )

  return (
    <div className="narrow" style={wrap}>
      {head}
      <div className="muted" style={{ marginBottom: 34 }}>{t('Your workouts. Your weights. Your profile.')}</div>
      {ssoNote}
      {gymInviteNote}
      {ssoButton}
      {webauthnOK() ? <>
        <Button variant={sso ? undefined : 'primary'} icon="fingerprint" onClick={signIn}>{t('Sign in with passkey')}</Button>
        <div style={{ height: 10 }} />
        {pwOn && <><Button icon="key" onClick={() => openPasswordSignIn()}>{t('Sign in with password')}</Button><div style={{ height: 10 }} /></>}
        <Button icon="plusCircle" onClick={register}>{t('Create new profile')}</Button>
        {/* Already signed in on another device: a code from there gives this one a passkey of
            its own (#95), instead of a new, empty profile. */}
        <div style={{ height: 10 }} />
        <Button variant="ghost" className="dim" icon="qr" onClick={openDeviceLinkRedeem}>{t('Use a code from your other device')}</Button>
        {/* No device signs you in any more (#584): what to try, and where a recovery code goes. */}
        <Button variant="ghost" className="dim" onClick={openLostAccess}>{t('Lost access?')}</Button>
        {canGuest && <div style={{ height: 4 }} />}
      </> : pwOn ? <>
        {sso && <div style={{ height: 4 }} />}
        {/* Plain http on a LAN address, or a browser without passkey support: the password is
            the way in, and the only way to create a profile from here. */}
        <div className="card small muted" style={{ textAlign: 'start', marginBottom: 14 }}>{t("This browser doesn't support passkeys. Sign in with your name and password instead.")}</div>
        <Button variant="primary" icon="key" onClick={() => openPasswordSignIn()}>{t('Sign in with password')}</Button>
        <div style={{ height: 10 }} />
        <Button icon="plusCircle" onClick={register}>{t('Create new profile')}</Button>
        <Button variant="ghost" className="dim" onClick={openLostAccess}>{t('Lost access?')}</Button>
        {canGuest && <div style={{ height: 10 }} />}
      </> : sso ? null : <div className="card small muted" style={{ textAlign: 'start' }}>{canGuest
        ? t("This browser doesn't do passkeys, but you can still use openGym locally on this device.")
        // Without passkeys and without the guest entrance there is no way in from this browser,
        // so say that plainly instead of offering a local profile that cannot be created.
        : t("This browser doesn't support passkeys, and this instance requires an account. Try a browser or device with passkey support.")}</div>}
      {canGuest && <Button variant="ghost" className="dim" onClick={() => setGuest(true)}>{t('Continue without account')}</Button>}
      {isCommercial && !pendingGym && (
        <Button variant="ghost" className="dim" icon="dumbbell" onClick={openGymPicker} style={{ marginTop: 6 }}>
          {brand?.name ? t('Switch selected gym') : t('Find your gym')}
        </Button>
      )}
      <div className="dim small" style={{ marginTop: 26, lineHeight: 1.5 }}>{pwOn ? t('Passkeys use {0}. A password works too, where passkeys do not.', bio()) : t('Passkeys use {0}. No passwords to remember.', bio())}<br />{t('Each profile keeps its own plan, workouts & body weight.')}</div>
    </div>
  )
}
