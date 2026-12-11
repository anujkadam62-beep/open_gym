/**
 * Whether this deployment is operating in commercial Loopveil mode, where unrestricted guest
 * mode and standalone local mode are disabled.
 */
export const commercialMode = config => {
  try {
    if (import.meta.env?.VITE_LOOPVEIL_COMMERCIAL === '1') return true
  } catch { /* ignore */ }
  return Boolean(config && (config.commercial_mode === true || config.loopveil?.commercial === true || config.gym_link?.configured))
}

/**
 * Whether "Continue without account" may be offered, given the public config from /api/config.
 *
 * Commercial Loopveil deployments never allow guest mode. Standalone upstream instances allow
 * guest mode unless the server has positively set `allow_guest: false`.
 *
 * @param {{allow_guest?: boolean, commercial_mode?: boolean}|null|undefined} config Parsed /api/config body, or null.
 * @returns {boolean} true when the guest entrance may be shown and used.
 */
export const guestAllowed = config => !commercialMode(config) && !(config && config.allow_guest === false)
