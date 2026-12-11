(() => {
  const state = {
    operator: null,
    overview: null,
    gyms: [],
    pending: [],
    packages: [],
    tab: "overview",
    selectedGym: null,
    search: "",
    filterStatus: "all",
    csrfToken: "",
  };

  function readCookie(name) {
    for (const p of document.cookie.split(";")) {
      const i = p.indexOf("=");
      if (i > 0 && p.slice(0, i).trim() === name) return p.slice(i + 1).trim();
    }
    return "";
  }

  const appEl = () => document.getElementById("app");
  const modalRoot = () => document.getElementById("modal-root");
  let toastTimer = null;

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function esc(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inr(paise) {
    const num = Number(paise || 0) / 100;
    try {
      return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(num);
    } catch {
      return "Rs " + Math.round(num);
    }
  }

  async function api(url, opts = {}) {
    const method = (opts.method || "GET").toUpperCase();
    const extra = {};
    if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
      const csrf = readCookie("lv_csrf") || state.csrfToken;
      if (csrf) extra["X-CSRF-Token"] = csrf;
    }
    const resp = await fetch(url, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...extra, ...(opts.headers || {}) },
      ...opts,
    });
    const data = await resp.json().catch(() => ({}));
    if (data && data.csrf_token) state.csrfToken = data.csrf_token;
    if (!resp.ok) {
      throw new Error(data.error || `Request failed (${resp.status})`);
    }
    return data;
  }

  function statusPill(text) {
    const s = String(text || "");
    const cls = ["Active", "Active paid", "Active trial", "resolved"].includes(s)
      ? "ok"
      : ["Pending", "Provisioning", "Scheduled", "open", "in_progress"].includes(s)
      ? "warn"
      : ["Failed", "Suspended", "Expired"].includes(s)
      ? "bad"
      : "";
    return `<span class="pill ${cls}">${esc(s)}</span>`;
  }

  async function loadDashboard() {
    const data = await api("/api/crm/overview");
    state.operator = data.operator;
    state.overview = data.overview;
    state.gyms = data.gyms || [];
    state.pending = data.pending_owners || [];
    state.packages = data.packages || [];
    render();
  }

  async function openGymDetail(gymId) {
    const detail = await api(`/api/crm/gyms/${encodeURIComponent(gymId)}`);
    state.selectedGym = detail;
    state.tab = "gym-detail";
    render();
  }

  function closeModal() {
    modalRoot().innerHTML = "";
  }

  function openModal(html, onBind) {
    modalRoot().innerHTML = `<div class="modal-backdrop"><div class="modal">${html}</div></div>`;
    const backdrop = modalRoot().querySelector(".modal-backdrop");
    backdrop.addEventListener("click", ev => {
      if (ev.target === backdrop) closeModal();
    });
    onBind?.(modalRoot());
  }

  function openCreateGymModal() {
    const pkgOpts = (state.packages || []).map(p => `<option value="${esc(p.pack)}">${esc(p.pack)} (${inr(p.setup_fee)} setup / ${inr(p.monthly_fee)} mo)</option>`).join("");
    openModal(`
      <div class="card-head">
        <h2>Provision New Gym Workspace</h2>
        <button class="btn sm" type="button" data-close>Close</button>
      </div>
      <form id="create-gym-form">
        <div class="form-grid">
          <label class="field">Gym Name<input class="input" name="name" required placeholder="Power Fitness"></label>
          <label class="field">Gym Slug (URL key)<input class="input" name="slug" placeholder="powerfitness"></label>
          <label class="field">Package<select name="pack">${pkgOpts}</select></label>
          <label class="field">Accent Colour<input class="input" name="accent" value="#0762DA"></label>
          <label class="field">Owner Name<input class="input" name="owner_name" required placeholder="Rohan Sharma"></label>
          <label class="field">Owner Email<input class="input" type="email" name="owner_email" required placeholder="owner@powerfitness.in"></label>
          <label class="field">Initial Password (10+ chars)<input class="input" type="password" name="owner_password" required minlength="10"></label>
          <label class="field">Phone<input class="input" name="phone" placeholder="+91 98..."></label>
          <label class="field">City<input class="input" name="city" placeholder="Bengaluru"></label>
          <label class="field">Timezone<input class="input" name="timezone" value="Asia/Kolkata"></label>
        </div>
        <div class="row mt-16 row-end">
          <button class="btn" type="button" data-close>Cancel</button>
          <button class="btn primary" type="submit">Create & Provision Gym</button>
        </div>
      </form>
    `, root => {
      root.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeModal));
      root.querySelector("#create-gym-form").addEventListener("submit", async ev => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const payload = Object.fromEntries(fd.entries());
        try {
          const out = await api("/api/crm/gyms/create", { method: "POST", body: JSON.stringify(payload) });
          closeModal();
          toast(`Created gym ${out.gym?.name || payload.name}`);
          await loadDashboard();
          if (out.gym?.id) await openGymDetail(out.gym.id);
        } catch (err) {
          toast(err.message);
        }
      });
    });
  }

  function renderMfaChallenge(mfaToken, errMsg = "") {
    appEl().innerHTML = `
      <div class="login-shell">
        <form id="crm-mfa-form" class="login-card">
          <h1 class="m-0 mb-8">CRM Two-Factor Verification</h1>
          <p class="m-0 mb-18 hint-14">Enter your 6-digit authenticator code or a one-time recovery code.</p>
          <label class="field mb-16">Verification Code
            <input class="input" type="text" name="code" required autocomplete="one-time-code" maxlength="40">
          </label>
          ${errMsg ? `<div class="err-text mb-12">${esc(errMsg)}</div>` : ""}
          <button class="btn primary w-full" type="submit">Verify & Sign in</button>
        </form>
      </div>
    `;
    document.getElementById("crm-mfa-form").addEventListener("submit", async ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await api("/api/crm/mfa/login", {
          method: "POST",
          body: JSON.stringify({ mfa_token: mfaToken, code: fd.get("code") }),
        });
        await loadDashboard();
      } catch (err) {
        renderMfaChallenge(mfaToken, err.message);
      }
    });
  }

  function openCrmSecurityModal() {
    const enabled = Boolean(state.operator?.mfa_enabled);
    openModal(`
      <div class="card-head"><h3>Operator Security & 2FA</h3><button class="btn sm" type="button" data-close>Close</button></div>
      <p class="hint-13">${enabled ? "Two-factor authentication is active on your CRM operator account." : "Protect CRM administration by enabling TOTP two-factor authentication."}</p>
      ${!enabled ? `
        <button class="btn primary" type="button" id="crm-mfa-start">Set up authenticator 2FA</button>
        <div id="crm-mfa-stage" class="mt-12"></div>
      ` : `
        <form id="crm-mfa-disable">
          <label class="field mb-12">Current Password<input class="input" type="password" name="current_password" required></label>
          <label class="field mb-12">6-digit Authenticator Code (or Recovery Code)<input class="input" type="text" name="code" required></label>
          <div class="row row-end"><button class="btn danger" type="submit">Disable 2FA</button></div>
        </form>
      `}
    `, root => {
      root.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeModal));
      root.querySelector("#crm-mfa-start")?.addEventListener("click", async () => {
        try {
          const res = await api("/api/crm/mfa/enroll/start", { method: "POST", body: "{}" });
          const qr = window.lvQrSvg ? window.lvQrSvg(res.otpauth_uri, 180) : "";
          const stage = root.querySelector("#crm-mfa-stage");
          stage.innerHTML = `
            ${qr ? `<div class="qr-box">${qr}</div>` : ""}
            <div class="hint-12">Manual secret:</div>
            <div class="mfa-secret">${esc(res.secret)}</div>
            <form id="crm-mfa-confirm" class="mt-12">
              <label class="field mb-12">Confirm 6-digit Code<input class="input" type="text" name="code" required autocomplete="one-time-code" maxlength="20"></label>
              <button class="btn primary" type="submit">Verify & Enable 2FA</button>
            </form>
          `;
          stage.querySelector("#crm-mfa-confirm").addEventListener("submit", async ev => {
            ev.preventDefault();
            try {
              const conf = await api("/api/crm/mfa/enroll/confirm", {
                method: "POST",
                body: JSON.stringify({ enroll_token: res.enroll_token, code: new FormData(ev.target).get("code") }),
              });
              const codesHtml = (conf.recovery_codes || []).map(c => `<code>${esc(c)}</code>`).join("");
              openModal(`
                <div class="card-head"><h3>Save CRM Recovery Codes</h3><button class="btn sm" type="button" data-close>Done</button></div>
                <p class="hint-13">Store these one-time recovery codes safely. They will not be shown again.</p>
                <div class="recovery-grid">${codesHtml}</div>
              `, r2 => r2.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", async () => {
                closeModal();
                await loadDashboard();
              })));
            } catch (err) { toast(err.message); }
          });
        } catch (err) { toast(err.message); }
      });
      root.querySelector("#crm-mfa-disable")?.addEventListener("submit", async ev => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        try {
          await api("/api/crm/mfa/disable", {
            method: "POST",
            body: JSON.stringify({ current_password: fd.get("current_password"), code: fd.get("code") }),
          });
          closeModal();
          toast("CRM 2FA disabled");
          await loadDashboard();
        } catch (err) { toast(err.message); }
      });
    });
  }

  function renderLogin(errMsg = "") {
    appEl().innerHTML = `
      <div class="login-shell">
        <form id="crm-login-form" class="login-card">
          <h1 class="m-0 mb-8">Loopveil Internal CRM</h1>
          <p class="m-0 mb-18 hint-14">Authorized Loopveil operator portal</p>
          <label class="field mb-12">Operator Email
            <input class="input" type="email" name="email" required placeholder="ops@loopveil.local">
          </label>
          <label class="field mb-16">Password
            <input class="input" type="password" name="password" required>
          </label>
          ${errMsg ? `<div class="err-text mb-12">${esc(errMsg)}</div>` : ""}
          <button class="btn primary w-full" type="submit">Sign in to CRM</button>
          <p class="mt-14 m-0 hint-12">
            Create operators via CLI: <code>python3 loopveil-backend/server.py --init-operator</code>
          </p>
        </form>
      </div>
    `;
    document.getElementById("crm-login-form").addEventListener("submit", async ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        const res = await api("/api/crm/login", {
          method: "POST",
          body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
        });
        if (res.mfa_required && res.mfa_token) {
          return renderMfaChallenge(res.mfa_token);
        }
        await loadDashboard();
        if (res.mfa_enrollment_required || state.operator?.mfa_enrollment_required) {
          openCrmSecurityModal();
        }
      } catch (err) {
        renderLogin(err.message);
      }
    });
  }

  function renderOverview() {
    const ov = state.overview || {};
    const pendingRows = (state.pending || []).map(p => `
      <tr>
        <td><strong>${esc(p.details?.gym_name || "Gym")}</strong><br><small class="muted">${esc(p.owner_name)} (${esc(p.email)})</small></td>
        <td>${esc(p.details?.pack || "Trial")}</td>
        <td>${esc(p.created?.slice(0, 10))}</td>
        <td><button class="btn primary sm" data-approve="${esc(p.id)}">Approve & Provision</button></td>
      </tr>
    `).join("") || `<tr><td colspan="4" class="muted">No pending onboarding registrations.</td></tr>`;

    return `
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Total Gym Clients</div><div class="kpi-val">${ov.total_gyms || 0}</div></div>
        <div class="kpi"><div class="kpi-label">Active Paid</div><div class="kpi-val">${ov.active_paid || 0}</div></div>
        <div class="kpi"><div class="kpi-label">Active Trials</div><div class="kpi-val">${ov.active_trials || 0}</div></div>
        <div class="kpi"><div class="kpi-label">Recurring MRR</div><div class="kpi-val">${inr(ov.mrr_paise)}</div></div>
        <div class="kpi"><div class="kpi-label">Setup Fees Collected</div><div class="kpi-val">${inr(ov.setup_fees_paise)}</div></div>
        <div class="kpi"><div class="kpi-label">Outstanding Dues</div><div class="kpi-val">${inr(ov.outstanding_paise)}</div></div>
      </div>
      <div class="card">
        <div class="card-head">
          <h2>Pending Self-Signup Owner Approvals</h2>
          <button class="btn primary" type="button" id="btn-new-gym">+ New Gym Client</button>
        </div>
        <table>
          <thead><tr><th>Gym / Owner</th><th>Requested Pack</th><th>Submitted</th><th>Action</th></tr></thead>
          <tbody>${pendingRows}</tbody>
        </table>
      </div>
      ${renderGymsTable(true)}
    `;
  }

  function renderGymsTable(compact = false) {
    const q = state.search.trim().toLowerCase();
    const list = (state.gyms || []).filter(g => {
      if (q && !`${g.name} ${g.slug} ${g.owner?.email || ""} ${g.city || ""}`.toLowerCase().includes(q)) return false;
      if (state.filterStatus !== "all") {
        if (state.filterStatus === "failed" && g.provisioning_status !== "Failed") return false;
        if (state.filterStatus === "active" && g.subscription_state !== "Active paid") return false;
        if (state.filterStatus === "trial" && g.subscription_state !== "Active trial") return false;
        if (state.filterStatus === "suspended" && g.enabled) return false;
      }
      return true;
    });
    const rows = list.map(g => `
      <tr>
        <td>
          <strong>${esc(g.name)}</strong><br>
          <small class="muted">/gym/${esc(g.slug)} · ${esc(g.city || "")}</small>
        </td>
        <td>${esc(g.owner?.email || g.email)}</td>
        <td>${esc(g.pack)}</td>
        <td>${statusPill(g.subscription_state)}</td>
        <td>${statusPill(g.provisioning_status || "Pending")}</td>
        <td>${g.app_linked_count || 0} / ${g.member_count || 0}</td>
        <td>${inr(g.finance?.outstanding || 0)}</td>
        <td><button class="btn sm" data-open-gym="${esc(g.id)}">Manage</button></td>
      </tr>
    `).join("") || `<tr><td colspan="8" class="muted">No gyms matched.</td></tr>`;

    return `
      <div class="card">
        <div class="card-head">
          <h2>${compact ? "Recent Gym Workspaces" : "All Gym Clients"}</h2>
          <div class="row">
            <input class="input w-220" id="gym-search" placeholder="Search name, slug, email..." value="${esc(state.search)}">
            <select id="gym-filter" class="w-160">
              <option value="all" ${state.filterStatus === "all" ? "selected" : ""}>All States</option>
              <option value="active" ${state.filterStatus === "active" ? "selected" : ""}>Active Paid</option>
              <option value="trial" ${state.filterStatus === "trial" ? "selected" : ""}>Trials</option>
              <option value="failed" ${state.filterStatus === "failed" ? "selected" : ""}>Provisioning Failed</option>
              <option value="suspended" ${state.filterStatus === "suspended" ? "selected" : ""}>Suspended</option>
            </select>
            ${compact ? "" : `<button class="btn primary" type="button" id="btn-new-gym">+ New Gym Client</button>`}
          </div>
        </div>
        <table>
          <thead><tr><th>Gym</th><th>Owner</th><th>Package</th><th>Subscription</th><th>openGym Provisioning</th><th>App / Members</th><th>Dues</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function newIdemKey() {
    return (window.crypto?.randomUUID ? window.crypto.randomUUID() : `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
  }

  function renderGymDetail() {
    const g = state.selectedGym;
    if (!g) return "";
    const chargesHtml = (g.charges || []).map(c => {
      const isVoid = (c.status || "posted") === "voided";
      const amtCls = isVoid ? "amt-voided muted" : "";
      const actBtn = isVoid
        ? `<span class="pill warn">Voided</span>${c.void_reason ? `<div class="small-11">${esc(c.void_reason)}</div>` : ""}`
        : `<button class="btn sm" type="button" data-void-charge="${esc(c.id)}">Void</button>`;
      return `<tr><td>${esc(c.day)}</td><td>${esc(c.kind)}</td><td>${esc(c.description)}</td><td class="${amtCls}">${inr(c.amount)}</td><td>${actBtn}</td></tr>`;
    }).join("") || `<tr><td colspan="5" class="muted">No charges recorded.</td></tr>`;
    const payHtml = (g.payments || []).map(p => {
      const st = p.status || "posted";
      const isPosted = st === "posted";
      const amtCls = !isPosted ? "amt-voided muted" : "";
      const actBtn = isPosted
        ? `<div class="row gap-4"><button class="btn sm" type="button" data-pay-action="reverse" data-pay-id="${esc(p.id)}">Reverse</button><button class="btn sm" type="button" data-pay-action="refund" data-pay-id="${esc(p.id)}" data-pay-amt="${Math.round((p.amount || 0) / 100)}">Refund</button></div>`
        : `<span class="pill warn">${esc(st)}</span>${p.reversal_reason ? `<div class="small-11">${esc(p.reversal_reason)}</div>` : ""}`;
      return `<tr><td>${esc(p.day)}</td><td>${esc(p.kind)}</td><td>${esc(p.method)}</td><td class="${amtCls}">${inr(p.amount)}</td><td>${esc(p.note)}</td><td>${actBtn}</td></tr>`;
    }).join("") || `<tr><td colspan="6" class="muted">No payments recorded.</td></tr>`;
    const ticketsHtml = (g.support_tickets || []).map(t => `<tr><td>${esc(t.created?.slice(0, 10))}</td><td>${esc(t.subject)}</td><td>${esc(t.note)}</td><td>${statusPill(t.status)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">No support notes yet.</td></tr>`;

    return `
      <div class="row mb-14">
        <button class="btn sm" type="button" id="btn-back-gyms">&larr; Back to Gym Clients</button>
        <h2 class="m-0">${esc(g.name)}</h2>
        ${statusPill(g.subscription_state)}
        ${statusPill(g.provisioning_status || "Pending")}
      </div>

      <div class="card">
        <div class="card-head">
          <h3>openGym Provisioning & Branding</h3>
          <div class="row">
            <button class="btn primary sm" type="button" id="btn-provision-retry">Provision / Retry openGym Workspace</button>
            <button class="btn ${g.enabled ? "danger" : "primary"} sm" type="button" id="btn-toggle-enabled">${g.enabled ? "Suspend Gym" : "Reactivate Gym"}</button>
          </div>
        </div>
        <p class="hint-13 m-0 mb-12">
          Entry URL: <code>${esc(g.entry_url)}</code> · openGym Org ID: <code>${esc(g.opengym_gym_id || "pending")}</code>
          · App Entitlement: <strong>${g.app_entitled ? "Active" : "Restricted"}</strong>
          · CRM Entitlement: <strong>${g.crm_entitled ? "Active" : "Restricted"}</strong>
          ${g.provisioning_error ? `<br><span class="err-text">Last error: ${esc(g.provisioning_error)}</span>` : ""}
        </p>
        <form id="gym-update-form" class="form-grid">
          <label class="field">Name<input class="input" name="name" value="${esc(g.name)}"></label>
          <label class="field">Slug<input class="input" name="slug" value="${esc(g.slug)}"></label>
          <label class="field">Accent Hex<input class="input" name="accent" value="${esc(g.accent || "#0762DA")}"></label>
          <label class="field">Phone<input class="input" name="phone" value="${esc(g.phone || "")}"></label>
          <label class="field">City<input class="input" name="city" value="${esc(g.city || "")}"></label>
          <label class="field">Timezone<input class="input" name="timezone" value="${esc(g.timezone || "Asia/Kolkata")}"></label>
          <div class="row row-bottom"><button class="btn primary" type="submit">Save Branding & Info</button></div>
        </form>
      </div>

      <div class="card">
        <div class="card-head"><h3>Subscription, Trial & Package</h3></div>
        <form id="gym-sub-form" class="form-grid">
          <label class="field">Package<select name="pack" id="sub-pack">${VALID_PACKS_OPTIONS(g.pack)}</select></label>
          <label class="field">Sub Start<input class="input" type="date" name="sub_start" id="sub-start" value="${esc(g.sub_start || new Date().toISOString().slice(0, 10))}"></label>
          <label class="field">Sub End / Trial End<input class="input" type="date" name="sub_end" id="sub-end" value="${esc(g.pack === "Trial" ? (g.trial_end || "") : (g.sub_end || ""))}"></label>
          <label class="field">Setup Fee (Rs)<input class="input" type="number" step="1" name="setup_fee" id="sub-setup-fee" value="${Math.round((g.setup_fee || 0) / 100)}"></label>
          <label class="field">Monthly Fee (Rs)<input class="input" type="number" step="1" name="monthly_fee" id="sub-monthly-fee" value="${Math.round((g.monthly_fee || 0) / 100)}"></label>
          <label class="field">Notes<input class="input" name="notes" placeholder="Renewal / upgrade"></label>
          <label class="field field-check"><input type="checkbox" name="custom_pricing" id="sub-custom-pricing" ${g.custom_pricing ? "checked" : ""}> Custom negotiated pricing</label>
          <label class="field field-check"><input type="checkbox" name="charge_recurring" id="sub-charge-recurring"> Charge recurring fee</label>
          <label class="field field-check"><input type="checkbox" name="charge_setup" id="sub-charge-setup"> Charge setup fee</label>
          <label class="field field-check is-hidden" id="sub-upgrade-wrap"><input type="checkbox" name="charge_upgrade_diff" id="sub-charge-upgrade-diff" checked> <span id="sub-upgrade-label">Charge upgrade difference</span></label>
          <div id="sub-preview" class="col-span-full hint-13"></div>
          <div class="row row-bottom"><button class="btn primary" type="submit" id="sub-submit-btn">Update Subscription</button></div>
        </form>
      </div>

      <div class="card">
        <div class="card-head">
          <h3>Billing Ledger (Charged: ${inr(g.finance?.total_charged)} · Paid: ${inr(g.finance?.total_paid)} · Due: ${inr(g.finance?.outstanding)} · Advance Credit: ${inr(g.finance?.advance_credit || 0)})</h3>
        </div>
        <div class="form-grid mb-14">
          <form id="gym-charge-form" class="card m-0" data-idem-key="${esc(newIdemKey())}">
            <h4 class="m-0 mb-10">Add Charge / Adjustment</h4>
            <div class="row mb-8">
              <select name="kind"><option value="setup">Setup Fee</option><option value="recurring">Recurring</option><option value="addon">Addon</option><option value="upgrade_diff">Upgrade Diff</option><option value="adjustment">Adjustment</option><option value="credit">Credit / Waiver</option></select>
              <input class="input" type="number" step="1" name="amount" required placeholder="Amount (Rs)">
            </div>
            <input class="input mb-8" name="description" required placeholder="Description">
            <button class="btn sm primary" type="submit">Record Charge</button>
          </form>
          <form id="gym-payment-form" class="card m-0" data-idem-key="${esc(newIdemKey())}">
            <h4 class="m-0 mb-10">Record Payment / Refund</h4>
            <div class="row mb-8">
              <select name="kind"><option value="recurring">Recurring</option><option value="setup">Setup Fee</option><option value="addon">Addon</option><option value="refund">Refund / Payout</option></select>
              <select name="method"><option value="UPI">UPI</option><option value="Bank">Bank</option><option value="Card">Card</option><option value="Cash">Cash</option></select>
              <input class="input" type="number" step="1" name="amount" required placeholder="Amount (Rs)">
            </div>
            <input class="input mb-8" name="note" placeholder="UTR / Reference note">
            <button class="btn sm primary" type="submit">Record Payment</button>
          </form>
        </div>
        <table><thead><tr><th>Day</th><th>Kind</th><th>Description</th><th>Amount</th><th>Status / Action</th></tr></thead><tbody>${chargesHtml}</tbody></table>
        <table class="mt-12"><thead><tr><th>Day</th><th>Kind</th><th>Method</th><th>Amount</th><th>Note</th><th>Status / Action</th></tr></thead><tbody>${payHtml}</tbody></table>
      </div>

      <div class="card">
        <div class="card-head"><h3>Operator Support Notes</h3></div>
        <form id="gym-support-form" class="form-grid mb-14">
          <label class="field">Subject<input class="input" name="subject" required placeholder="Onboarding call / issue"></label>
          <label class="field">Status<select name="status"><option value="open">Open</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option></select></label>
          <label class="field col-span-full">Note<textarea class="input" name="note" required rows="2"></textarea></label>
          <div><button class="btn primary sm" type="submit">Add Support Note</button></div>
        </form>
        <table><thead><tr><th>Date</th><th>Subject</th><th>Note</th><th>Status</th></tr></thead><tbody>${ticketsHtml}</tbody></table>
      </div>
    `;
  }

  function VALID_PACKS_OPTIONS(cur) {
    return ["Trial", "App Only", "CRM Only", "App + CRM"]
      .map(p => `<option value="${p}" ${cur === p ? "selected" : ""}>${p}</option>`)
      .join("");
  }

  function renderPackages() {
    const rows = (state.packages || []).map(p => `
      <tr>
        <td><strong>${esc(p.pack)}</strong></td>
        <td><input class="input" type="number" step="1" data-setup="${esc(p.pack)}" value="${Math.round((p.setup_fee || 0) / 100)}"></td>
        <td><input class="input" type="number" step="1" data-monthly="${esc(p.pack)}" value="${Math.round((p.monthly_fee || 0) / 100)}"></td>
        <td><input class="input" type="number" step="1" data-trial="${esc(p.pack)}" value="${esc(p.trial_days || 14)}"></td>
        <td><button class="btn primary sm" type="button" data-save-pkg="${esc(p.pack)}">Save</button></td>
      </tr>
    `).join("");
    return `
      <div class="card">
        <div class="card-head"><h2>Software Package Pricing Catalog (INR)</h2></div>
        <table>
          <thead><tr><th>Package</th><th>Setup Fee (Rs)</th><th>Monthly Fee (Rs)</th><th>Trial Days</th><th>Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function render() {
    if (!state.operator) {
      return renderLogin();
    }
    const mfaRequired = Boolean(state.operator.mfa_enrollment_required);
    const content = mfaRequired
      ? `<div class="card"><div class="card-head"><h2>Two-Factor Authentication Required</h2></div><p class="muted">Enroll an authenticator app before accessing tenant workspaces or financial data.</p><button class="btn primary" type="button" id="btn-crm-mfa-enforce">Enroll 2FA Now</button></div>`
      : state.tab === "overview"
      ? renderOverview()
      : state.tab === "gyms"
      ? renderGymsTable(false)
      : state.tab === "gym-detail"
      ? renderGymDetail()
      : renderPackages();

    appEl().innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand">Loopveil CRM <small>${esc(state.operator.email)}</small></div>
          <button class="nav-btn ${state.tab === "overview" ? "active" : ""}" data-nav="overview">Overview</button>
          <button class="nav-btn ${state.tab === "gyms" || state.tab === "gym-detail" ? "active" : ""}" data-nav="gyms">Gym Clients</button>
          <button class="nav-btn ${state.tab === "packages" ? "active" : ""}" data-nav="packages">Software Packages</button>
          <div class="sidebar-foot">
            <button class="btn sm w-full mb-8" id="btn-crm-security">Security & 2FA</button>
            <button class="btn sm w-full" id="btn-logout">Sign out</button>
          </div>
        </aside>
        <main class="main">
          <div class="topbar">
            <h1>${state.tab === "overview" ? "Platform Overview" : state.tab === "packages" ? "Software Packages" : "Gym Workspaces"}</h1>
            <button class="btn sm" id="btn-refresh">Refresh</button>
          </div>
          ${content}
        </main>
      </div>
    `;

    document.querySelectorAll("[data-nav]").forEach(btn => btn.addEventListener("click", () => {
      state.tab = btn.dataset.nav;
      render();
    }));
    document.getElementById("btn-refresh")?.addEventListener("click", () => loadDashboard().catch(e => toast(e.message)));
    document.getElementById("btn-crm-security")?.addEventListener("click", openCrmSecurityModal);
    document.getElementById("btn-crm-mfa-enforce")?.addEventListener("click", openCrmSecurityModal);
    document.getElementById("btn-logout")?.addEventListener("click", async () => {
      await api("/api/crm/logout", { method: "POST", body: "{}" }).catch(() => {});
      state.operator = null;
      state.csrfToken = "";
      render();
    });
    document.getElementById("btn-new-gym")?.addEventListener("click", openCreateGymModal);
    document.querySelectorAll("[data-approve]").forEach(btn => btn.addEventListener("click", async () => {
      try {
        await api("/api/crm/pending/approve", { method: "POST", body: JSON.stringify({ id: btn.dataset.approve }) });
        toast("Owner approved and provisioned");
        await loadDashboard();
      } catch (err) { toast(err.message); }
    }));
    document.querySelectorAll("[data-open-gym]").forEach(btn => btn.addEventListener("click", () => openGymDetail(btn.dataset.openGym).catch(e => toast(e.message))));
    document.getElementById("gym-search")?.addEventListener("input", e => { state.search = e.target.value; render(); });
    document.getElementById("gym-filter")?.addEventListener("change", e => { state.filterStatus = e.target.value; render(); });
    document.getElementById("btn-back-gyms")?.addEventListener("click", () => { state.tab = "gyms"; render(); });
    document.getElementById("btn-provision-retry")?.addEventListener("click", async () => {
      try {
        const res = await api("/api/crm/gyms/provision", { method: "POST", body: JSON.stringify({ gym_id: state.selectedGym.id }) });
        state.selectedGym = res.gym;
        toast(`Provisioning: ${res.provisioning?.status || "done"}`);
        render();
      } catch (err) { toast(err.message); }
    });
    document.getElementById("btn-toggle-enabled")?.addEventListener("click", async () => {
      try {
        const res = await api("/api/crm/gyms/update", {
          method: "POST",
          body: JSON.stringify({ gym_id: state.selectedGym.id, enabled: !state.selectedGym.enabled }),
        });
        state.selectedGym = res.gym;
        toast(res.gym.enabled ? "Gym reactivated" : "Gym suspended");
        render();
      } catch (err) { toast(err.message); }
    });
    document.getElementById("gym-update-form")?.addEventListener("submit", async ev => {
      ev.preventDefault();
      const payload = { gym_id: state.selectedGym.id, ...Object.fromEntries(new FormData(ev.target).entries()) };
      try {
        const res = await api("/api/crm/gyms/update", { method: "POST", body: JSON.stringify(payload) });
        state.selectedGym = res.gym;
        toast("Branding updated");
        render();
      } catch (err) { toast(err.message); }
    });
    (() => {
      const subForm = document.getElementById("gym-sub-form");
      if (!subForm || !state.selectedGym) return;
      const g = state.selectedGym;
      const packEl = document.getElementById("sub-pack");
      const setupEl = document.getElementById("sub-setup-fee");
      const monthlyEl = document.getElementById("sub-monthly-fee");
      const customEl = document.getElementById("sub-custom-pricing");
      const startEl = document.getElementById("sub-start");
      const endEl = document.getElementById("sub-end");
      const recEl = document.getElementById("sub-charge-recurring");
      const setupChkEl = document.getElementById("sub-charge-setup");
      const upWrap = document.getElementById("sub-upgrade-wrap");
      const upChkEl = document.getElementById("sub-charge-upgrade-diff");
      const upLabel = document.getElementById("sub-upgrade-label");
      const previewEl = document.getElementById("sub-preview");
      const submitBtn = document.getElementById("sub-submit-btn");
      const origStart = g.sub_start || "";
      const origEnd = (g.pack === "Trial" ? (g.trial_end || "") : (g.sub_end || ""));
      const curMonthlyRs = Math.round((g.monthly_fee || 0) / 100);

      function updateSubPreview(packChanged = false) {
        const pkg = (state.packages || []).find(p => p.pack === packEl.value);
        if (packChanged && pkg && !customEl.checked) {
          setupEl.value = String(Math.round((pkg.setup_fee || 0) / 100));
          monthlyEl.value = String(Math.round((pkg.monthly_fee || 0) / 100));
        }
        const nextSetupRs = Number(setupEl.value || 0);
        const nextMonthlyRs = Number(monthlyEl.value || 0);
        const isUpgrade = packEl.value !== g.pack && nextMonthlyRs > curMonthlyRs;
        const upgradeDiffRs = isUpgrade ? Math.max(0, nextMonthlyRs - curMonthlyRs) : 0;
        if (upWrap) {
          upWrap.classList.toggle("is-hidden", upgradeDiffRs <= 0);
          if (upLabel) upLabel.textContent = `Charge mid-cycle upgrade difference (Rs ${upgradeDiffRs})`;
          if (packChanged && upgradeDiffRs > 0 && upChkEl) upChkEl.checked = true;
        }
        let addRs = 0;
        if (setupChkEl.checked) addRs += nextSetupRs;
        if (recEl.checked) addRs += nextMonthlyRs;
        else if (upgradeDiffRs > 0 && upChkEl?.checked) addRs += upgradeDiffRs;
        const pkgNote = pkg ? `Catalog default for ${pkg.pack}: Setup Rs ${Math.round((pkg.setup_fee || 0) / 100)}, Monthly Rs ${Math.round((pkg.monthly_fee || 0) / 100)}.` : "";
        previewEl.textContent = `${pkgNote}${customEl.checked ? " Custom negotiated pricing enabled." : ""} Immediate additional charge on save: Rs ${addRs}.`;
        if (submitBtn) submitBtn.textContent = addRs > 0 ? `Confirm & Apply (Charge Rs ${addRs})` : "Update Subscription";
      }

      packEl?.addEventListener("change", () => updateSubPreview(true));
      customEl?.addEventListener("change", () => updateSubPreview(true));
      [startEl, endEl].forEach(el => el?.addEventListener("change", () => {
        if ((startEl.value || "") !== origStart || (endEl.value || "") !== origEnd) {
          recEl.checked = true;
        }
        updateSubPreview(false);
      }));
      [setupEl, monthlyEl, recEl, setupChkEl, upChkEl].forEach(el => el?.addEventListener("change", () => updateSubPreview(false)));
      updateSubPreview(false);

      subForm.addEventListener("submit", async ev => {
        ev.preventDefault();
        const raw = Object.fromEntries(new FormData(ev.target).entries());
        const payload = {
          gym_id: state.selectedGym.id,
          pack: raw.pack,
          sub_start: raw.sub_start,
          sub_end: raw.sub_end,
          ...(raw.pack === "Trial" ? { trial_end: raw.sub_end } : {}),
          setup_fee: raw.setup_fee,
          monthly_fee: raw.monthly_fee,
          custom_pricing: customEl.checked,
          charge_setup: setupChkEl.checked,
          charge_recurring: recEl.checked,
          charge_upgrade_diff: Boolean(upWrap && upWrap.style.display !== "none" && upChkEl?.checked && !recEl.checked),
          notes: raw.notes,
        };
        if (submitBtn) submitBtn.disabled = true;
        try {
          const res = await api("/api/crm/gyms/subscription", { method: "POST", body: JSON.stringify(payload) });
          state.selectedGym = res.gym;
          toast("Subscription updated");
          render();
        } catch (err) {
          toast(err.message);
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    })();
    document.getElementById("gym-charge-form")?.addEventListener("submit", async ev => {
      ev.preventDefault();
      const form = ev.target;
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      const payload = {
        gym_id: state.selectedGym.id,
        idempotency_key: form.dataset.idemKey || "",
        ...Object.fromEntries(new FormData(form).entries()),
      };
      try {
        const res = await api("/api/crm/gyms/charge", { method: "POST", body: JSON.stringify(payload) });
        state.selectedGym = res.gym;
        toast(res.duplicate ? "Duplicate charge prevented (idempotent)" : "Charge recorded");
        render();
      } catch (err) {
        toast(err.message);
        if (btn) btn.disabled = false;
      }
    });
    document.getElementById("gym-payment-form")?.addEventListener("submit", async ev => {
      ev.preventDefault();
      const form = ev.target;
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      const payload = {
        gym_id: state.selectedGym.id,
        idempotency_key: form.dataset.idemKey || "",
        ...Object.fromEntries(new FormData(form).entries()),
      };
      try {
        const res = await api("/api/crm/gyms/payment", { method: "POST", body: JSON.stringify(payload) });
        state.selectedGym = res.gym;
        toast(res.duplicate ? "Duplicate payment prevented (idempotent)" : "Payment recorded");
        render();
      } catch (err) {
        toast(err.message);
        if (btn) btn.disabled = false;
      }
    });
    document.querySelectorAll("[data-void-charge]").forEach(btn => btn.addEventListener("click", () => {
      const chargeId = btn.dataset.voidCharge;
      openModal(`
        <div class="card-head"><h3>Void Historical Charge</h3><button class="btn sm" type="button" data-close>Close</button></div>
        <form id="void-charge-form">
          <label class="field">Reason for voiding (required)<input class="input" name="reason" required placeholder="Duplicate charge correction"></label>
          <div class="row mt-12 row-end">
            <button class="btn" type="button" data-close>Cancel</button>
            <button class="btn primary" type="submit">Void Charge</button>
          </div>
        </form>
      `, root => {
        root.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeModal));
        root.querySelector("#void-charge-form").addEventListener("submit", async ev => {
          ev.preventDefault();
          const reason = new FormData(ev.target).get("reason");
          try {
            const res = await api("/api/crm/gyms/charge-void", { method: "POST", body: JSON.stringify({ gym_id: state.selectedGym.id, charge_id: chargeId, reason }) });
            closeModal();
            state.selectedGym = res.gym;
            toast("Charge voided (audit preserved)");
            render();
          } catch (err) { toast(err.message); }
        });
      });
    }));
    document.querySelectorAll("[data-pay-action]").forEach(btn => btn.addEventListener("click", () => {
      const action = btn.dataset.payAction;
      const paymentId = btn.dataset.payId;
      const maxAmt = btn.dataset.payAmt || "";
      openModal(`
        <div class="card-head"><h3>${action === "refund" ? "Record Payment Refund" : "Reverse Payment Entry"}</h3><button class="btn sm" type="button" data-close>Close</button></div>
        <form id="pay-action-form">
          ${action === "refund" ? `<label class="field">Refund Amount (Rs)<input class="input" type="number" step="1" name="amount" required value="${esc(maxAmt)}"></label>` : ""}
          <label class="field mt-8">Reason (required)<input class="input" name="reason" required placeholder="${action === "refund" ? "Excess balance refunded" : "Mistaken payment reversal"}"></label>
          <div class="row mt-12 row-end">
            <button class="btn" type="button" data-close>Cancel</button>
            <button class="btn primary" type="submit">Confirm ${action === "refund" ? "Refund" : "Reversal"}</button>
          </div>
        </form>
      `, root => {
        root.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeModal));
        root.querySelector("#pay-action-form").addEventListener("submit", async ev => {
          ev.preventDefault();
          const fd = new FormData(ev.target);
          try {
            const res = await api("/api/crm/gyms/payment-action", {
              method: "POST",
              body: JSON.stringify({
                gym_id: state.selectedGym.id,
                payment_id: paymentId,
                action,
                reason: fd.get("reason"),
                ...(action === "refund" ? { amount: fd.get("amount") } : {}),
              }),
            });
            closeModal();
            state.selectedGym = res.gym;
            toast(action === "refund" ? "Refund recorded" : "Payment reversed");
            render();
          } catch (err) { toast(err.message); }
        });
      });
    }));
    document.getElementById("gym-support-form")?.addEventListener("submit", async ev => {
      ev.preventDefault();
      const payload = { gym_id: state.selectedGym.id, ...Object.fromEntries(new FormData(ev.target).entries()) };
      try {
        const res = await api("/api/crm/gyms/support", { method: "POST", body: JSON.stringify(payload) });
        state.selectedGym = res.gym;
        toast("Support note added");
        render();
      } catch (err) { toast(err.message); }
    });
    document.querySelectorAll("[data-save-pkg]").forEach(btn => btn.addEventListener("click", async () => {
      const pack = btn.dataset.savePkg;
      const setup_fee = document.querySelector(`[data-setup="${pack}"]`).value;
      const monthly_fee = document.querySelector(`[data-monthly="${pack}"]`).value;
      const trial_days = document.querySelector(`[data-trial="${pack}"]`).value;
      try {
        const res = await api("/api/crm/packages", {
          method: "POST",
          body: JSON.stringify({ pack, setup_fee, monthly_fee, trial_days }),
        });
        state.packages = res.packages || [];
        toast(`Saved pricing for ${pack}`);
        render();
      } catch (err) { toast(err.message); }
    }));
  }

  loadDashboard().catch(() => renderLogin());
})();
