/* Account pages and staff account settings. Shared controls are defined in app.js. */
"use strict";

const publicAccountRoutes = new Set(["/signin","/register","/verify","/setup","/pending","/forgot","/reset","/join","/terms","/privacy"]);
const flowPaths = new Set(["/","/owner","/verify","/setup","/pending"]);
let googleAvailable = false, autoTrial = false;
const googleMessages = {
 cancelled:"Google sign-in was cancelled. You can try again.",
 expired:"This Google sign-in request expired. Start again.",
 conflict:"Choose the Google account that matches your verified staff email.",
 invalid:"Google could not verify the sign-in. Try again.",
 unavailable:"Google sign-in is unavailable right now.",
 link_required:"This email already has a Loopveil account. Sign in to it first, then connect Google in My Account.",
 invite_mismatch:"Use the Google account for the email address on your staff invitation.",

 revoked:"This staff account is disabled. Contact your gym owner.",
 verify_email:"For this Google account, request and enter the staff verification code before continuing with Google.",
 email_unavailable:"This Google account needs email verification. Mail is unavailable on this deployment.",
 email_delivery:"The verification email could not be delivered. Request a fresh link.",
 linked:"Google is connected to your account.",
 verified:"Identity verified. You can continue with your account changes."
};

function authMessage(){
 const params=new URLSearchParams(location.search);
 const message=googleMessages[params.get("auth")];
 if(params.has("auth")){
  params.delete("auth");
  history.replaceState(null,"",location.pathname+(params.size?"?"+params:"")+location.hash);
 }
 return message||"";
}
function followAccount(next){
 if(!flowPaths.has(next))throw new Error("This account action did not return a valid destination.");
 location.replace(next);
}
function accountPayload(form){
 const result=Object.fromEntries(new FormData(form));
 if(form.elements.terms)result.terms=form.elements.terms.checked;
 return result;
}

function wireAccountForm(id,submit,loading="Saving…"){
 const form=document.getElementById(id);
 if(!form)return;
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  const button=form.querySelector("button[type=submit]");
  if(button.disabled)return;
  const help=form.querySelector("[role=alert]");
  help.textContent="";
  const done=submitting(button,loading);
  try{await submit(accountPayload(form),form,help)}
  catch(error){showError(help,error.message)}
  finally{done()}
 });
 form.addEventListener("input",()=>{
  const meter=form.querySelector("[data-password-strength]");
  if(meter){
   const value=form.elements[meter.dataset.passwordStrength].value;
   const score=value.length<10?Math.min(2,Math.ceil(value.length/5)):
     3+Number(value.length>=14&&/[^A-Za-z]/.test(value));
   meter.querySelector("meter").value=score;
   meter.querySelector("span").textContent=["At least 10 characters","Too short","Too short","Meets length requirement","Strong"][score];
  }
 });
}
function passwordField(name,label,{fresh=false,meter=false,required=true,assist=""}={}){
 const id="auth-"+name;
 return `<div class="auth-password"><label for="${id}">${esc(label)}</label>
  <div class="field">${ico("lock")}<input id="${id}" name="${esc(name)}" type="password" maxlength="200"
  ${required?"required":""} ${fresh?"minlength=10 autocomplete=new-password":"autocomplete=current-password"}>
  <button type="button" class="password-toggle" data-action="toggle_password" data-id="${id}" aria-label="Show password">${ico("eye")}</button></div>
  ${assist}
  ${meter?`<div class="password-meter" data-password-strength="${name}"><meter min="0" max="4" value="0" aria-label="Password strength"></meter>
  <span aria-live="polite">At least 10 characters</span></div>`:""}</div>`;
}

function googleButton(purpose,label="Continue with Google",enabled=googleAvailable){
 const icon=`<svg role="presentation" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
  <path fill="#4285F4" d="M17.64 9.205c0-.638-.057-1.252-.164-1.842H9v3.482h4.844a4.14 4.14 0 0 1-1.796 2.716v2.256h2.91c1.7-1.566 2.682-3.874 2.682-6.612z"/>
  <path fill="#34A853" d="M9 18c2.43 0 4.468-.806 5.958-2.183l-2.91-2.256c-.806.54-1.836.86-3.048.86-2.344 0-4.328-1.584-5.036-3.714H.957v2.33A9 9 0 0 0 9 18z"/>
  <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.592.102-1.167.282-1.707v-2.33H.957a9.006 9.006 0 0 0 0 8.074l3.007-2.33z"/>
  <path fill="#EA4335" d="M9 3.579c1.321 0 2.508.454 3.442 1.345l2.582-2.582C13.464.891 11.43 0 9 0A9 9 0 0 0 .957 4.963l3.007 2.33C4.672 5.163 6.656 3.579 9 3.579z"/>
 </svg>`;
 return `<button type="button" class="btn auth-google" data-google="${esc(purpose)}"
 ${enabled?"":'disabled aria-describedby="google-unavailable"'}>${icon}${esc(label)}</button>
 ${enabled?"":'<p id="google-unavailable" class="small muted">Google sign-in is unavailable on this deployment.</p>'}`;
}
function wireGoogle(root=document,source=()=>({})){
 for(const button of root.querySelectorAll("[data-google]:not(:disabled)")){
  button.addEventListener("click",async ()=>{
   const help=root.querySelector("[data-auth-error]")||root.querySelector("[role=alert]");
   const done=submitting(button,"Connecting…");
   help.textContent="";
   try{
    const data=source(button);
    const response=await api("/api/auth/google/start",{purpose:button.dataset.google,...data});
    const destination=new URL(response.url);
    if(destination.origin!=="https://accounts.google.com")throw new Error("Invalid sign-in destination.");
    location.assign(destination);
   }catch(error){showError(help,error.message);done()}
  });
 }
}

const termsLinks='<a href="/terms" target="_blank" rel="noopener">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>';
const termsCheckbox=`<label class="auth-check"><input name="terms" type="checkbox" required><span>I agree to the ${termsLinks}.</span></label>`;
const backSignIn='<a href="/" class="invite-link">Back to sign in</a>';

function authShell(title,description,content,layout=""){
 app.innerHTML=`<div class="login${layout?` ${layout}`:""}">
  <aside class="login-art">
   ${brand()}
   <div class="art-content">
    <p class="art-title">Run the gym<br>from the front desk</p>
    <p class="art-summary">Manage memberships, check-ins, dues and renewals in one place</p>
    <figure class="shift-preview">
     <figcaption><strong>Renewal queue</strong><span>Sample records</span></figcaption>
     <div class="shift-line"><span>Anika Rao</span>${expiry("2026-04-12","Expired","12 Apr")}</div>
     <div class="shift-line"><span>Rohan Shah</span>${expiry("2026-04-15","Due","15 Apr")}</div>
     <div class="shift-line"><span>Neha Patel</span>${expiry("2026-04-18","Due","18 Apr")}</div>
    </figure>
   </div>
   <div class="art-footer">${ico("shield")}<span>Gym staff access</span></div>
  </aside>
  <main class="login-form auth-main" id="main-content" tabindex="-1">
   <div class="login-form-inner auth-card">
    <header class="auth-header">
     <span class="logo auth-logo" aria-label="Loopveil" role="img">LV</span>
     <div>
      <h1>${esc(title)}</h1>
      ${description?`<p class="muted auth-description">${esc(description)}</p>`:""}
     </div>
    </header>
    ${content}
   </div>
  </main>
 </div>`;
}
function authError(message=""){
 return `<div class="error auth-error" role="alert" aria-atomic="true" data-auth-error>${esc(message)}</div>`;
}
function primary(label){
 return `<button class="btn primary login-submit" type="submit">${esc(label)}${ico("arrow")}</button>`;
}

function mfaChallengePage(mfaToken){
 authShell("Two-factor verification","Enter the 6-digit code from your authenticator app or a one-time recovery code.",`
  <form id="mfa-login-form">
   ${input("code","Authenticator or recovery code","","text","required autocomplete=one-time-code maxlength=40")}
   ${authError()}${primary("Verify & Sign in")}
  </form>
  <footer class="auth-links">${backSignIn}</footer>`,"auth-sign-in");
 wireAccountForm("mfa-login-form",async data=>{
  await api("/api/login/mfa",{...(mfaToken?{mfa_token:mfaToken}:{}),code:data.code});
  await enterWorkspace(true);
 },"Verifying…");
}

function signInPage(message){
 const params=new URLSearchParams(location.search);
 if(params.get("mfa")==="required"){
  params.delete("mfa");
  history.replaceState(null,"",location.pathname+(params.size?"?"+params:"")+location.hash);
  mfaChallengePage("");
  return;
 }
 authShell("Welcome back","Sign in to your gym workspace",`
  ${authError(message)}${googleButton("signin")}
  <div class="auth-divider"><span>or sign in with email</span></div>
  <form id="login-form">
   ${input("email","Email address","","email","required autocomplete=username")}
   ${passwordField("password","Password",{assist:'<a href="/forgot" class="auth-forgot">Forgot password?</a>'})}
   ${authError()}${primary("Sign in")}
  </form>
  ${demoEnabled?`<div class="demo-box">
   <strong>Try the demo</strong><div class="demo-row">
    <button type="button" class="btn" data-action="demo" data-id="owner">${ico("members")} Owner</button>
    <button type="button" class="btn" data-action="demo" data-id="desk">${ico("desk")} Front desk</button>
   </div></div>`:""}
  <footer class="auth-links"><p>New to Loopveil? <a href="/register">Create an account</a></p>
   <a href="/join">Accept a staff invitation</a><div class="auth-legal">
   <a href="/terms">Terms of Service</a><a href="/privacy">Privacy Policy</a></div></footer>`,"auth-sign-in");
 wireGoogle();
 wireAccountForm("login-form",async data=>{
  const result=await api("/api/login",data);
  if(result.mfa_required&&result.mfa_token){mfaChallengePage(result.mfa_token);return}
  if(result.next){followAccount(result.next);return}
  await enterWorkspace(true);
  if(result.mfa_enrollment_required){await accountForm("Your role requires two-factor authentication. Set it up below.","security")}
 },"Signing in…");
}
function registerPage(message){
 authShell("Create an account","Create your personal account to set up a gym workspace.",`
  ${authError(message)}${googleButton("signup")}
  <div class="auth-divider"><span>or create an account with email</span></div>
  ${recoveryEnabled?"":'<p class="info">Email registration is unavailable until this deployment has mail configured.</p>'}
  <form id="register-form">
   ${input("name","Full name","","text","required maxlength=200 autocomplete=name")}
   ${input("email","Email address","","email","required maxlength=254 autocomplete=email")}
   ${passwordField("password","Password",{fresh:true,meter:true})}
   ${passwordField("confirm_password","Confirm password",{fresh:true})}
   ${termsCheckbox}${authError()}${recoveryEnabled?primary("Create account"):'<button class="btn primary" type="submit" disabled>Create account</button>'}
  </form>
  <footer class="auth-links"><p>Already have an account? <a href="/">Sign in</a></p></footer>`);
 wireGoogle();
 wireAccountForm("register-form",async data=>{
  const result=await api("/api/account/register",data);
  if(result.delivery_error)sessionStorage.setItem("lv_email_notice",result.delivery_error);
  followAccount(result.next);
 },"Creating account…");
}

function readInvite(){
 const params=new URLSearchParams(location.hash.slice(1));
 const code=params.get("code")||new URLSearchParams(location.search).get("code");
 if(code){
  sessionStorage.setItem("lv_staff_invite",code);
  history.replaceState(null,"","/join");
 }else if(location.search){
  history.replaceState(null,"","/join");
 }
 return code||sessionStorage.getItem("lv_staff_invite")||"";
}
function joinPage(message){
 const invite=readInvite();
 authShell("Accept staff invitation","Join the gym workspace your owner invited you to.",`
  ${authError(message)}
  <form id="join-form">
   ${input("code","Invitation code",invite,"text","required maxlength=200")}
   ${googleButton("invite")}
   <div class="auth-divider"><span>or set up a password</span></div>
   ${demoEnabled?"":`<button type="button" class="btn" id="send-staff-code" ${recoveryEnabled?"":"disabled"}>Email verification code</button>
    ${recoveryEnabled?"":'<p class="info">Email verification is unavailable. You can use Google if configured.</p>'}
    <label>Email verification code<input name="email_code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required></label>`}
   ${passwordField("password","Password",{fresh:true,meter:true})}
   ${passwordField("confirm_password","Confirm password",{fresh:true})}
   ${authError()}<p id="join-status" class="small muted" role="status"></p>${primary("Activate account")}
  </form><footer class="auth-links">${backSignIn}</footer>`);
 wireGoogle(document,()=>{
  const code=$("#join-form").elements.code.value.trim();
  if(!code)throw new Error("Enter the invitation code.");
  sessionStorage.setItem("lv_staff_invite",code);
  return {code,email_code:$("#join-form").elements.email_code?.value||""};
 });
 $("#send-staff-code")?.addEventListener("click",async event=>{
  const status=$("#join-status"),button=event.currentTarget;
  const done=submitting(button,"Sending…");
  try{
   const code=$("#join-form").elements.code.value.trim();
   if(!code)throw new Error("Enter the invitation code.");
   await api("/api/join/send-code",{code});
   status.textContent="A verification code was sent to the email address on this invitation.";
  }catch(error){showError($("#join-form [role=alert]"),error.message)}
  finally{done()}
 });
 wireAccountForm("join-form",async data=>{
  await api("/api/join",data);
  sessionStorage.removeItem("lv_staff_invite");
  await enterWorkspace(true);
 },"Activating account…");
}

const mailToken=()=>/^#[A-Za-z0-9_-]{30,128}$/.test(location.hash)?location.hash.slice(1):"";
window.addEventListener("hashchange",()=>{
 if(!D&&((["/verify","/reset"].includes(location.pathname)&&mailToken())
      ||(location.pathname==="/join"&&location.hash.startsWith("#code="))))login();
});
function recoveryPage(reset){
 const token=reset?mailToken():"";
 if(token)history.replaceState(null,"","/reset");
 const available=reset?!!token:recoveryEnabled;
 const title=reset?"Set a new password":"Forgot your password?";
 authShell(title,reset?"Choose a new password for your Loopveil account.":"Enter your email to request a reset link.",`
  ${available?`<form id="recovery-form">
   ${reset?passwordField("password","New password",{fresh:true,meter:true})+
    passwordField("confirm_password","Confirm new password",{fresh:true}):
    input("email","Email address","","email","required autocomplete=email")}
   ${authError()}<p id="recovery-status" class="small muted" role="status"></p>
   ${primary(reset?"Reset password":"Send reset link")}
  </form>`:`<p class="info">${reset?"This reset link is incomplete. Request a new one below.":"Password recovery is unavailable until email is configured."}</p>`}
  <footer class="auth-links">
   ${reset?'<a href="/forgot">Request a new reset link</a>':'<p class="small muted">Use Google sign-in for Google-only accounts. You can add a password in My Account.</p>'}
   ${backSignIn}
  </footer>`);
 wireAccountForm("recovery-form",async data=>{
  if(reset)data.token=token;
  await api(reset?"/api/reset":"/api/forgot",data);
  $("#recovery-status").textContent=reset?"Password updated. You can now sign in.":"If an account uses a password for this email, a reset link will arrive shortly.";
  if(reset)$("#recovery-form").querySelectorAll("button,input").forEach(control=>control.disabled=true);
 },reset?"Updating password…":"Requesting link…");
}

async function onboardingPage(path,message){
 const token=path==="/verify"?mailToken():"";
 if(token)history.replaceState(null,"","/verify");
 authShell("Account setup","",'<p role="status">Loading your account…</p>');
 let account;
 try{account=await api("/api/onboarding")}
 catch(error){authShell("Resume your account setup","",`${authError(error.message)}<footer class="auth-links">${backSignIn}</footer>`);return}
 if(account.next!==path){followAccount(account.next);return}
 if(path==="/pending"){
  authShell("Workspace pending approval","Your Loopveil workspace has been submitted for review.",`
    <button class="btn" type="button" id="check-approval">Check status</button>
    <p class="small muted" id="approval-status" role="status"></p>${authError()}
    <footer class="auth-links">${backSignIn}</footer>`);
  $("#check-approval").onclick=async event=>{
   const done=submitting(event.currentTarget,"Checking…");
   try{
    const state=await api("/api/onboarding");
    if(state.next!=="/pending")followAccount(state.next);
    else $("#approval-status").textContent="Your workspace is still awaiting approval.";
   }catch(error){showError($("#main-content [role=alert]"),error.message)}
   finally{done()}
  };
  return;
 }
 if(path==="/verify"){
  const notice=message||sessionStorage.getItem("lv_email_notice")||"";
  sessionStorage.removeItem("lv_email_notice");
  authShell("Verify your email",`Open the verification link sent to ${account.email} in this browser.`,`
   <form id="verify-form">
    ${input("token","Verification token",token,"text","required autocomplete=one-time-code")}
    ${authError(notice)}${primary("Verify email")}
   </form>
   <footer class="auth-links"><button type="button" class="btn" id="resend-verification" ${recoveryEnabled?"":"disabled"}>Resend verification email</button>
    <p id="verification-status" class="small muted" role="status"></p>${backSignIn}</footer>`);
  wireAccountForm("verify-form",async data=>followAccount((await api("/api/account/verify",data)).next),"Verifying…");
  $("#resend-verification").addEventListener("click",async event=>{
   const done=submitting(event.currentTarget,"Sending…");
   try{
    await api("/api/account/resend",{});
    $("#verification-status").textContent="A new link was sent. Use the latest email.";
   }catch(error){showError($("#verify-form [role=alert]"),error.message)}
   finally{done()}
  });
  return;
 }
 const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Kolkata";
 authShell("Set up your gym","Tell us about the gym you’ll manage in Loopveil.",`
  <form id="setup-form">
   ${input("name","Gym name","","text","required autocomplete=organization")}
   ${input("phone","Owner contact number","+91","tel","required autocomplete=tel")}
   ${input("location","Gym address","","text","required autocomplete=street-address")}
   <div class="auth-columns">${input("city","City","","text","required autocomplete=address-level2")}
    ${input("region","State or region","","text","required autocomplete=address-level1")}</div>
   <div class="auth-columns">${input("country","Country","India","text","required autocomplete=country-name")}
    ${input("timezone","Time zone",zone,"text","required list=auth-timezones")}</div>
   <datalist id="auth-timezones">${["Asia/Kolkata","UTC","Asia/Dubai","Europe/London","America/New_York","Australia/Sydney"].map(value=>`<option value="${value}"></option>`).join("")}</datalist>
   ${input("estimated_members","Estimated member count (optional)","","number","min=0 max=1000000")}
   <label>Gym logo (optional)<input type="file" id="onboarding-logo" accept="image/png,image/jpeg,image/webp"></label>
   ${account.accepted_terms?"":termsCheckbox}
   <p class="small muted">${autoTrial?"Eligible gyms start with a 14-day trial.":"Workspace access starts after Loopveil approves your request."}</p>
   ${authError()}${primary("Set up workspace")}
  </form>`);
 wireAccountForm("setup-form",async (data,form)=>{
  const logo=await imageData(form.querySelector("#onboarding-logo"));
  if(logo)data.logo=logo;
  followAccount((await api("/api/onboarding",data)).next);
 },"Setting up workspace…");
}

function policyPage(terms){
 const title=terms?"Terms of Service":"Privacy Policy";
 const content=terms?`<p>Loopveil provides a workspace for managing gym memberships, payments and attendance. Use it only for gym operations you are authorized to perform. Keep your account credentials private and promptly revoke access when a staff member leaves.</p>
  <p>Workspace access follows the trial, approval or subscription terms set by the service operator. The responsible gym owner manages staff permissions and the records entered in the workspace.</p>
  <p>Contact your gym owner or Loopveil service operator for account, billing and service questions.</p>`:
  `<p>Loopveil uses your name, email address, account settings and gym information to administer your account and workspace. If you choose Google sign-in, Loopveil verifies your Google identity and stores an account identifier to recognize you on later sign-ins.</p>
  <p>Session and authentication records help protect staff access. Gym owners manage the business and member records stored in their workspace. Access is limited by the staff role and gym assignment.</p>
  <p>Contact the gym owner or service operator for access, correction or deletion requests and the retention policy for your workspace.</p>`;
 authShell(title,"Updated 7 December 2026",`<div class="auth-policy">${content}</div><footer class="auth-links">${backSignIn}</footer>`);
}
function login(){
 const path=location.pathname,message=authMessage();
 if(path==="/register")registerPage(message);
 else if(path==="/join")joinPage(message);
 else if(path==="/forgot"||path==="/reset")recoveryPage(path==="/reset");
 else if(["/verify","/setup","/pending"].includes(path))onboardingPage(path,message);
 else if(path==="/terms"||path==="/privacy")policyPage(path==="/terms");
 else signInPage(message);
}

async function accountForm(message="",tab="profile"){
 try{
  const account=await api("/api/account");
  const photo=account.photo?`<img class="member-photo" width="64" height="64" src="${esc(account.photo)}" alt="Your profile picture">`:"";
  const proof=account.has_password&&!account.reauthenticated?passwordField("current_password","Current password"):"";
  const showProof=account.reauthenticated||account.has_password;
  const profile=`<form id="account-profile" class="auth-settings-form">
   ${photo}${input("name","Display name",account.name,"text","required maxlength=200 autocomplete=name")}
   <p><strong>Email</strong> <span>${esc(account.email)}</span> ${status(account.verified?"Verified":"Unverified")}</p>
   <p><strong>Role</strong> ${esc(roleLabel())}</p>
   <label>Profile picture<input id="staff-photo" type="file" accept="image/png,image/jpeg,image/webp"></label>
   ${account.photo?check("remove_photo","Remove profile picture"):""}
   ${authError()}${primary("Save profile")}
  </form>`;
  const methodControls=`<div class="account-method">
   <h3>Google sign-in</h3><p class="muted">${account.google_linked?"Connected to your account":"Connect a Google account with the same email address."}</p>
   ${account.google_linked?`
     ${googleButton("reauth","Verify with Google")}
     ${account.has_password&&showProof?'<button class="btn" name="unlink" type="button" id="disconnect-google">Disconnect Google</button>':
       '<p class="small muted">Add a password before disconnecting Google.</p>'}`:
     googleButton("link","Connect Google")}
  </div>`;
  const methods=`<form id="account-methods" class="auth-settings-form">
   ${methodControls}
   <h3>${account.has_password?"Change password":"Add a password"}</h3>
   ${proof}
   ${showProof?passwordField("new_password","New password",{fresh:true,meter:true})+
    passwordField("confirm_password","Confirm new password",{fresh:true}):'<p class="info">Verify with Google to set a password.</p>'}
   ${authError()}${showProof?primary(account.has_password?"Change password":"Set password"):""}
  </form>`;
  const sessions=`<div class="account-sessions">
   ${table(["Session","Started","Expires",""],account.sessions.map(item=>[
    item.current?"This browser":esc(clientLabel(item.client)),accountDate(item.started),
    accountDate(new Date(item.expires*1000).toISOString()),item.current?"":btn("Sign out","account-revoke",item.public_id,"small")
   ]),{empty:"No active sessions"})}
   <div class="formfoot">${btn("Sign out of other sessions","account-revoke","","small")}</div>${authError()}
  </div>`;
  const mfaSection=`<div class="auth-settings-form">
   <h3>Two-Factor Authentication (TOTP)</h3>
   <p class="muted">${account.mfa_enabled?"Authenticator app 2FA is active on your account.":"Protect your gym account with a 6-digit authenticator app (TOTP) and backup recovery codes."}</p>
   ${!account.mfa_enabled?`
    <button type="button" class="btn primary" id="mfa-enroll-start">Set up authenticator 2FA</button>
    <div id="mfa-enroll-stage"></div>`:`
    <form id="mfa-recovery-form">
     ${account.reauthenticated?"":passwordField("current_password","Current password (required for recovery reset)")}
     <button type="submit" class="btn">Generate new recovery codes</button>
    </form>
    <div id="mfa-recovery-box"></div>
    <form id="mfa-disable-form">
     ${passwordField("current_password","Current password to disable 2FA")}
     ${input("code","6-digit authenticator code","","text","required autocomplete=one-time-code maxlength=20")}
     ${authError()}<button type="submit" class="btn danger">Disable 2FA</button>
    </form>`}
  </div>`;
  const selected={profile,methods,security:mfaSection,sessions}[tab]||profile;
  popup("My Account",`<div class="auth-settings">
   ${message?`<p class="info" role="status">${esc(message)}</p>`:""}
   ${tabs([["profile","Profile"],["methods","Sign-in methods"],["security","2FA & Security"],["sessions","Sessions"]],tab,"account-tab","Account sections")}
   ${selected}</div>`);
  $("#mfa-enroll-start")?.addEventListener("click",async event=>{
   const b=event.currentTarget,done=submitting(b,"Generating…");
   try{
    const res=await api("/api/account/mfa/enroll/start",{});
    const qr=window.lvQrSvg?window.lvQrSvg(res.otpauth_uri,180):"";
    $("#mfa-enroll-stage").innerHTML=`
     ${qr?`<div class="qr-box" aria-label="Authenticator QR code">${qr}</div>`:""}
     <p class="small">Scan the QR code in your authenticator app, or enter this manual secret:</p>
     <div class="mfa-secret-box">${esc(res.secret)}</div>
     <form id="mfa-confirm-form">
      ${input("code","Enter 6-digit code to verify","","text","required autocomplete=one-time-code maxlength=20")}
      ${authError()}<button type="submit" class="btn primary">Verify &amp; enable 2FA</button>
     </form>`;
    wireAccountForm("mfa-confirm-form",async data=>{
     const conf=await api("/api/account/mfa/enroll/confirm",{enroll_token:res.enroll_token,code:data.code});
     const codesHtml=(conf.recovery_codes||[]).map(c=>`<code>${esc(c)}</code>`).join("");
     popup("Save your recovery codes",`<p class="info">Two-factor authentication is now enabled. Store these single-use recovery codes in a safe place—they will not be shown again.</p><div class="recovery-codes-grid">${codesHtml}</div><div class="formfoot">${btn("Done","account","","primary")}</div>`);
    },"Verifying…");
   }catch(err){notify(err.message)}finally{done()}
  });
  wireAccountForm("mfa-recovery-form",async data=>{
   const res=await api("/api/account/mfa/recovery/regenerate",data);
   const codesHtml=(res.recovery_codes||[]).map(c=>`<code>${esc(c)}</code>`).join("");
   $("#mfa-recovery-box").innerHTML=`<p class="small info">Previous recovery codes were invalidated:</p><div class="recovery-codes-grid">${codesHtml}</div>`;
  },"Generating…");
  wireAccountForm("mfa-disable-form",async data=>{
   await api("/api/account/mfa/disable",data);
   await accountForm("Two-factor authentication disabled.","security");
  },"Disabling…");
  wireAccountForm("account-profile",async (data,form)=>{
   const photo=await imageData(form.querySelector("#staff-photo"));
   if(data.remove_photo)data.photo="";
   else if(photo)data.photo=photo;
   await api("/api/account/profile",data);
   await load();render();
   await accountForm("Profile updated.","profile");
  });
  wireGoogle(modal,()=>({current_password:$("#account-methods [name=current_password]")?.value||""}));
  wireAccountForm("account-methods",async data=>{
   await api("/api/change-password",data);
   await accountForm("Password updated. Other sessions were signed out.","methods");
  });
  $("#disconnect-google")?.addEventListener("click",async event=>{
   const button=event.currentTarget,done=submitting(button,"Disconnecting…");
   try{
    if(!window.confirm("Disconnect Google and sign out other sessions?"))return;
    await api("/api/account/disconnect-google",{current_password:$("#account-methods [name=current_password]")?.value||""});
    await accountForm("Google was disconnected.","methods");
   }catch(error){showError($("#account-methods [role=alert]"),error.message)}
   finally{done()}
  });
 }catch(error){notify(error.message)}
}
function accountDate(value){
 if(!value)return "—";
 const utc=value.includes("T")?value:value.replace(" ","T")+"Z";
 return esc(new Date(utc).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}));
}
function clientLabel(agent){
 if(!agent)return "Staff session";
 const browser=agent.match(/(Edg|Firefox|Chrome|Safari)\//)?.[1]||"Browser";
 const platform=agent.match(/Android|iPhone|iPad|Windows|Macintosh|Linux/)?.[0];
 return browser+(platform?" • "+platform:"");
}
