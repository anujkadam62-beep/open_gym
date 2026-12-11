/* Loopveil pilot: shared role-based web client. */
"use strict";
const $=s=>document.querySelector(s), app=$("#app"), modal=$("#modal");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format((Number(n)||0)/100);
const val=n=>Number(n||0)/100;
const datefmt=d=>d?new Date(d+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"—";
const delta=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
const plus=(a,n)=>new Date(Date.parse(a)+n*86400000).toISOString().slice(0,10);
const uuid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
let D=null,page="",search="",selected=null,toastTimer,busy=false;
let demoEnabled=false, demoAccounts={}, recoveryEnabled=false, sidebarCompact=false, viewRevision=0;
let memberFilter="all", memberPage=1, memberSort="name", memberFields={plan:"",start:"",end:"",app_filter:""}, directoryRevision=0, directoryTimer;
let profileTab="overview", profileExtra=null, settingsTab="gym", reportTab="collections", renewalFilter="all";
let appAccessFilters={q:"",access_status:"all",membership_status:"all",payment_status:"all",linking_status:"all",plan_id:"",page:1}, appAccessSelected=new Set(), appAccessTimer;
let paymentTab="all", paymentFilters={start:"",end:"",method:""}, attendanceFilters={period:"today",start:"",end:""}, attendanceSearch="";
const memberFilters=[["all","All"],["active","Active"],["expiring","Expiring"],["expired","Expired"],["upcoming","Upcoming"],["archived","Archived"]];
const arr=t=>D?.[t]||[];
const find=(t,id)=>arr(t).find(x=>x.id===id);
const user=()=>D.user;
const role=()=>D?.user?.role;
const isOwner=()=>role()==="owner";
const memberName=id=>find("members",id)?.name||"Member";
const termName=id=>find("terms",id)?.name||"Membership";
const current=(mid,day=D.today)=>arr("terms").find(t=>t.member_id===mid&&t.start<=day&&t.end>=day);
const started=mid=>arr("terms").filter(t=>t.member_id===mid&&t.start<=D.today).sort((a,b)=>b.start.localeCompare(a.start))[0];
const timezone=()=>D?.gym?.timezone||"Asia/Kolkata";
const zoneLabel=()=>timezone()==="Asia/Kolkata"?"IST":timezone();
const contactHistory=id=>arr("contacts").filter(c=>c.member_id===id).slice().reverse();
const nextContact=id=>contactHistory(id).find(c=>!c.resolved_at);
const latest=mid=>arr("terms").filter(t=>t.member_id===mid).sort((a,b)=>b.end.localeCompare(a.end))[0];
const paid=tid=>D.term_paid?.[tid]??arr("payments").filter(p=>p.term_id===tid&&!p.reversed_day).reduce((s,p)=>s+p.amount,0);
const balance=t=>Math.max(0,t.fee-paid(t.id));
const memberDue=mid=>arr("terms").filter(t=>t.member_id===mid).reduce((s,t)=>s+balance(t),0);
const memberStatus=m=>m.archived?"Archived":current(m.id)?"Active":arr("terms").some(t=>t.member_id===m.id&&t.start>D.today)?"Upcoming":"Expired";
const accessLabels={
 ACTIVE:"Active",GRACE_PERIOD:"Grace Period",PENDING_APPROVAL:"Pending Approval",INVITED:"Invited",
 NOT_INVITED:"Not Invited",SUSPENDED_PAYMENT:"Suspended (Payment)",SUSPENDED_MEMBERSHIP:"Suspended (Expired)",
 SUSPENDED_MANUAL:"Suspended (Manual)",REVOKED_MANUAL:"Access revoked",REVOKED_CANCELLED:"Revoked (Cancelled)",
 REVOKED_ARCHIVED:"Revoked (Archived)",GYM_SUBSCRIPTION_INACTIVE:"Subscription Inactive",
 PACKAGE_NOT_ENTITLED:"Package Not Entitled",REJECTED:"Rejected"
};
const accessPill=(code,label=accessLabels[code]||code)=>{
 const cls=["ACTIVE","ACTIVE_ANY","enabled","Granted","Linked","Paid","Complimentary","paid","complimentary","active"].includes(code)?"green":
  ["GRACE_PERIOD","PENDING_APPROVAL","INVITED","pending_approval","invitation_pending"].includes(code)?"yellow":
  ["SUSPENDED_PAYMENT","SUSPENDED_MEMBERSHIP","SUSPENDED_MANUAL","suspended","overdue","partial","due","Upcoming","upcoming"].includes(code)?"orange":
  ["REVOKED_MANUAL","REVOKED_CANCELLED","REVOKED_ARCHIVED","GYM_SUBSCRIPTION_INACTIVE","PACKAGE_NOT_ENTITLED","REJECTED","revoked","rejected","expired","cancelled","archived"].includes(code)?"red":"";
 return `<span class="pill ${cls}">${esc(label)}</span>`;
};
const status=s=>`<span class="pill ${["Active","Won","Paid","Connected","Closed","Imported","Recorded","Enabled","Granted","Linked","Complimentary"].includes(s)?"green":["Pending","Pending approval","Invitation pending","Grace Period","Invited"].includes(s)?"yellow":["Expired","Disabled","Lost","Trial expired","Archived","Reversed","Access revoked","Rejected","Sync failed","Failed","Cancelled","Revoked","Subscription Inactive","Package Not Entitled"].includes(s)?"red":["Trial","Upcoming","Expiring","Due","Partial","Overdue","Payment Due","Invitation expired","Suspended","Open","In progress"].includes(s)?"orange":""}">${esc(s)}</span>`;
const routeLink=(label,href,classes)=>`<a class="${classes}" href="${esc(href)}" data-route>${esc(label)}</a>`;
const btn=(label,act,id="",cls="")=>["nav","metric"].includes(act)
 ?routeLink(label,metricUrl(id),"btn "+cls)
 :`<button type="button" class="btn ${cls}" data-action="${esc(act)}" data-id="${esc(id)}">${esc(label)}</button>`;
const memberLink=(label,id)=>routeLink(label,routeUrl("members",{member:id}),"textlink");
const heading=(t,sub="",actions="")=>`<div class="heading"><div><h1 tabindex="-1">${esc(t)}</h1>${sub?`<p>${esc(sub)}</p>`:""}</div><div class="actions">${actions}</div></div>`;
const panel=(t,content,actions="")=>`<section class="panel"><div class="panel-head"><h2>${esc(t)}</h2><div class="actions">${actions}</div></div>${content}</section>`;

const iconPaths={
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 members:'<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M17 4a4 4 0 0 1 0 8m5 9v-2a4 4 0 0 0-3-3.9"/>',
 plans:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
 payments:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 4h5v4h-5z"/>',
 attendance:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4m8-4v4M4 10h16m-12 5 3 3 5-5"/>',
 renewals:'<path d="M3 12a9 9 0 1 1 2.7 6.4M3 4v8h8"/><path d="M12 7v5l3 2"/>',
 reports:'<path d="M4 20h17M7 16v-5m5 5V5m5 11V8"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="8"/>',
 shield:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-5"/>',
 diagonal:'<path d="M7 17 17 7M7 7h10v10"/>',
 "member-check":'<path d="M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m13-11 2 2 4-4"/><circle cx="9" cy="7" r="4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 logout:'<path d="M10 17l5-5-5-5m5 5H3m12-8h5v16h-5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
 desk:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-4 0h8"/>'
};
const ico=(name)=>`<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.dashboard}</svg>`;
const kpi=(metrics,overview=false)=>`<div class="kpis ${overview?"overview-kpis":""}">
 ${metrics.map(([label,number,note,target])=>{
  const body=`<span class="label">${esc(label)}</span><span class="num">${esc(number)}</span><span class="foot">${esc(note)}</span>`;
  const symbol=({"members:all":"members","members:active":"member-check",payments:"payments","renewals:all":"renewals"})[target];
  return target?`<a class="kpi kpi-link" href="${esc(metricUrl(target))}" data-route aria-label="${esc(label)}: ${esc(number)}">
   ${overview?`<span class="kpi-marker">${ico(symbol)}</span><span class="kpi-arrow">${ico("diagonal")}</span>`:""}${body}</a>`:`<div class="kpi">${body}</div>`;
 }).join("")}
</div>`;
const tabs=(items,current,action,label)=>`<div class="section-tabs" role="group" aria-label="${esc(label)}">${items.map(([value,name])=>
 `<button type="button" data-action="${action}" data-id="${esc(value)}" aria-pressed="${current===value}">${esc(name)}</button>`).join("")}</div>`;
const numericColumns=new Set(["Amount","Balance","Default fee","Fee","Paid","Net collected","Members"]);
const recordsPerPage=25;
const tablePages=new Map();
let tableSequence=0;
function tableRows(heads,rows){
 return rows.map(row=>`<tr role="row">${row.map((cell,index)=>{
  const column=heads[index];
  const classes=numericColumns.has(column)?"amount":column?"":cell?"row-action":"row-action is-empty";
  return `<td role="cell" class="${classes}">
   ${column&&index>0?`<span class="mobile-label" aria-hidden="true">${esc(column)}</span>`:""}${cell??"—"}
  </td>`;
 }).join("")}</tr>`).join("");
}
function tablePagination(data){
 const total=Math.ceil(data.rows.length/recordsPerPage);
 return `<button type="button" class="btn small" data-action="table-page" data-id="-1" ${data.page===1?"disabled":""}>Previous</button>
  <span role="status">Page ${data.page} of ${total}</span>
  <button type="button" class="btn small" data-action="table-page" data-id="1" ${data.page===total?"disabled":""}>Next</button>`;
}
function clearTablePages(container){
 for(const grid of container.querySelectorAll("[data-table-key]"))tablePages.delete(grid.dataset.tableKey);
}
function table(heads,rows,{label="Records",empty="No records to display",renewals=false}={}){
 if(!rows.length)return `<p class="empty">${esc(empty)}</p>`;
 const paginated=rows.length>recordsPerPage;
 const key=paginated?String(++tableSequence):"";
 if(paginated)tablePages.set(key,{heads,rows,page:1});
 const markup=`<div class="table-wrap ${renewals?"renewal-table":"record-table"}" tabindex="0" role="region" aria-label="${esc(label)}">
  <table role="table">
   <thead role="rowgroup"><tr role="row">${heads.map(h=>`<th role="columnheader" scope="col" class="${numericColumns.has(h)?"amount":h?"":"row-action"}">${esc(h||"Actions")}</th>`).join("")}</tr></thead>
   <tbody role="rowgroup">${tableRows(heads,paginated?rows.slice(0,recordsPerPage):rows)}</tbody>
  </table>
 </div>`;
 return paginated?`<div data-table-key="${key}">${markup}<div class="pagination" aria-label="${esc(label)} pages">${tablePagination(tablePages.get(key))}</div></div>`:markup;
}
function changeTablePage(control){
 const container=control.closest("[data-table-key]");
 const data=tablePages.get(container.dataset.tableKey);
 if(!data)return;
 const page=data.page+Number(control.dataset.id);
 if(page<1||page>Math.ceil(data.rows.length/recordsPerPage))return;
 data.page=page;
 const offset=(page-1)*recordsPerPage;
 container.querySelector("tbody").innerHTML=tableRows(data.heads,data.rows.slice(offset,offset+recordsPerPage));
 container.querySelector(".pagination").innerHTML=tablePagination(data);
 container.querySelector(".table-wrap").focus();
}
const detail=a=>`<div class="detail-grid">${a.map(([n,v])=>`<div><div class="eyebrow">${esc(n)}</div><div class="value">${esc(v??"—")}</div></div>`).join("")}</div>`;
const actions=(...a)=>`<div class="actions">${a.join("")}</div>`;
function input(n,label,v="",type="text",extra=""){
 const autocomplete=extra.includes("autocomplete=")?"":'autocomplete="off"';
 const spelling=type==="email"||n==="code"?'spellcheck="false" autocapitalize="none"':"";
 const mode=type==="number"?`inputmode="${n==="days"?"numeric":"decimal"}"`:"";
 return `<label>${esc(label)}<input name="${n}" type="${type}" value="${esc(v)}" ${autocomplete} ${spelling} ${mode} ${extra}></label>`;
}
const sel=(n,label,opts,v="",required=true)=>`<label>${esc(label)}<select name="${n}" autocomplete="off" aria-label="${esc(label)}" ${required?"required":""}>${opts.map(o=>{let [k,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}" ${String(v)===String(k)?"selected":""}>${esc(t)}</option>`}).join("")}</select></label>`;
const area=(n,label,v="",extra="")=>`<label class="wide">${esc(label)}<textarea name="${n}" autocomplete="off" ${extra}>${esc(v)}</textarea></label>`;
const check=(n,label,v=false)=>`<label class="checkboxline wide"><input name="${n}" type="checkbox" ${v?"checked":""}>${esc(label)}</label>`;
const selectMembers=()=>arr("members").filter(m=>!m.archived).map(m=>[m.id,m.name]);
const memberCount=count=>`${count} ${count===1?"member":"members"}`;
function directoryTable(records){
 return table(["Member","Phone","Status","App access","Plan and expiry","Balance"],records.map(person=>[
  `${memberLink(person.name,person.id)}<div class="small muted">${esc(person.member_code||"")}</div>`,
  esc(person.phone||"—"),
  status(person.status),
  status(person.app_status||"Not invited"),
  person.plan?`${esc(person.plan)}<div class="small muted"><time datetime="${esc(person.expiry)}">${datefmt(person.expiry)}</time></div>`:"—",
  money(person.due)
 ]),{label:"Member directory",empty:"No members match these filters"});
}
async function refreshDirectory(focus=false){
 const target=$("#member-results");
 if(!target)return;
 const revision=++directoryRevision;
 const params=new URLSearchParams({q:search,filter:memberFilter,sort:memberSort,page:memberPage,...memberFields});
 target.setAttribute("aria-busy","true");
 try{
  const result=await api("/api/members?"+params);
  if(revision!==directoryRevision||!target.isConnected)return;
  if(memberPage!==result.page){memberPage=result.page;setHistory("replace")}
  const pages=Math.max(1,Math.ceil(result.total/result.page_size));
  $("#member-count").textContent=memberCount(result.total);
  target.innerHTML=directoryTable(result.items)+(pages>1?`<div class="pagination">
   <button class="btn small" data-action="member-page" data-id="-1" ${memberPage===1?"disabled":""}>Previous</button>
   <span>Page ${memberPage} of ${pages}</span>
   <button class="btn small" data-action="member-page" data-id="1" ${memberPage===pages?"disabled":""}>Next</button>
  </div>`:"");
  if(focus)target.querySelector(".table-wrap")?.focus({preventScroll:true});
 }catch(error){
  if(revision===directoryRevision&&target.isConnected)target.textContent=error.message;
 }finally{
  if(revision===directoryRevision)target.removeAttribute("aria-busy");
 }
}
let lastCsrfToken="";
function readCookie(name){
 for(const p of document.cookie.split(";")){
  const i=p.indexOf("=");
  if(i>0&&p.slice(0,i).trim()===name)return p.slice(i+1).trim();
 }
 return "";
}
function notify(t){$("#toast").className="toast";$("#toast").textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$("#toast").className="";$("#toast").textContent=""},5000)}
async function api(path,body){
 const method=body?"POST":"GET";
 const headers={};
 if(body){
  headers["Content-Type"]="application/json";
  const csrf=readCookie("lv_csrf")||lastCsrfToken;
  if(csrf)headers["X-CSRF-Token"]=csrf;
 }
 let res;
 try{res=await fetch(path,{method,credentials:"same-origin",headers,body:body?JSON.stringify(body):undefined})}
 catch(e){throw Object.assign(new Error("Cannot reach server. Check your connection."),{network:true})}
 let r=await res.json();
 if(r&&r.csrf_token)lastCsrfToken=r.csrf_token;
 if(!res.ok)throw Object.assign(new Error(r.error||"Request failed"),{status:res.status,code:r.code});
 return r;
}
async function getWorkspace(view,memberId,activeParams=new URL(location.href).searchParams){
 const profile=view==="members"&&memberId;
 const params=new URLSearchParams({view:profile?"profile":view});
 if(profile)params.set("member_id",memberId);
 if(view==="app_access"){
  for(const [k,v] of Object.entries(appAccessFilters))if(v&&v!=="all")params.set(k,String(v));
 }
 if(["payments","attendance","reports"].includes(view)){
  for(const key of ["from","to","method","period","tab"]){
   const value=activeParams.get(key);
   if(value&&(!["from","to"].includes(key)||/^\d{4}-\d{2}-\d{2}$/.test(value)))params.set(key,value);
  }
 }
 const next=await api("/api/workspace?"+params);
 if(!["owner","reception"].includes(next.user.role))throw new Error("This workspace is for gym staff only");
 return next;
}
function applyWorkspace(next){D=next;profileExtra=next.profile||null}
async function load(view=page||"overview",memberId=selected){applyWorkspace(await getWorkspace(view,memberId));return D;
}
async function command(a,data,id=uuid()){return api("/api/action",{action:a,data,request_id:id})}
const profileTabs=[["overview","Overview"],["payments","Payments"],["attendance","Attendance"],["renewals","Renewals"],["app","openGym"]];
const renewalTabs=[["all","Queue"],["due","Due within 7 days or overdue"],["today","Today"],["three","Within 3 days"],["soon","Within 7 days"],["month","Within 30 days"],["expired","Expired"],["renewed","Renewed this month"],["followups","Overdue follow-ups"]];
const memberSorts=[["name","Name A–Z"],["name-desc","Name Z–A"],["newest","Newest"],["dues","Highest dues"]];
const desktop=matchMedia("(min-width: 760px)");
const allowed=(items,value)=>items.some(([key])=>key===value);
function routeUrl(view="overview",values={}){
 const params=new URLSearchParams();
 if(view!=="overview")params.set("view",view);
 for(const [key,value] of Object.entries(values))if(value)params.set(key,value);
 return "/owner"+(params.size?"?"+params:"");
}
function metricUrl(target){
 const [view,filter]=target.split(":");
 return routeUrl(view,{filter:view==="settings"||filter==="all"?"":filter,tab:view==="payments"?"dues":view==="settings"?filter:""});
}
function stateUrl(){
 if(page==="members")return selected?routeUrl(page,{member:selected,tab:profileTab==="overview"?"":profileTab}):
  routeUrl(page,{q:search,filter:memberFilter==="all"?"":memberFilter,sort:memberSort==="name"?"":memberSort,p:memberPage===1?"":memberPage,plan:memberFields.plan,from:memberFields.start,to:memberFields.end,app_filter:memberFields.app_filter});
 if(page==="app_access")return routeUrl(page,{q:appAccessFilters.q,access_status:appAccessFilters.access_status==="all"?"":appAccessFilters.access_status,membership_status:appAccessFilters.membership_status==="all"?"":appAccessFilters.membership_status,payment_status:appAccessFilters.payment_status==="all"?"":appAccessFilters.payment_status,linking_status:appAccessFilters.linking_status==="all"?"":appAccessFilters.linking_status,plan_id:appAccessFilters.plan_id,p:appAccessFilters.page===1?"":appAccessFilters.page});
 if(page==="renewals")return routeUrl(page,{filter:renewalFilter==="all"?"":renewalFilter});
 if(page==="settings")return routeUrl(page,{tab:settingsTab==="gym"?"":settingsTab});
 if(page==="reports")return routeUrl(page,{tab:reportTab==="collections"?"":reportTab,from:reportStart,to:reportEnd,status:reportMembershipStatus});
 if(page==="payments")return routeUrl(page,{tab:paymentTab==="dues"?"dues":"",from:paymentFilters.start,to:paymentFilters.end,method:paymentFilters.method});
 if(page==="attendance")return routeUrl(page,{q:attendanceSearch,period:attendanceFilters.period==="today"?"":attendanceFilters.period,
  from:attendanceFilters.start,to:attendanceFilters.end});
 return routeUrl(page||"overview");
}
function setHistory(mode="push"){
 const next=stateUrl();
 if(location.pathname+location.search!==next)history[mode+"State"](null,"",next);
}
function applyViewState(view,id,params){
 page=view;
 selected=id||null;
 const tab=params.get("tab"), filter=params.get("filter"), sort=params.get("sort"), number=Number(params.get("p"));
 const date=key=>{const value=params.get(key)||"";return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))?value:""};
 const start=date("from"),end=date("to"),query=(params.get("q")||"").slice(0,200);
 if(view==="members"){
  search=id?"":query;
  memberFilter=allowed(memberFilters,filter)?filter:"all";
  memberFields={plan:(params.get("plan")||"").slice(0,100),start,end,app_filter:(params.get("app_filter")||"").slice(0,30)};
  memberSort=allowed(memberSorts,sort)?sort:"name";
  memberPage=Number.isInteger(number)&&number>0?Math.min(number,1000000):1;
  profileTab=allowed(profileTabs,tab)?tab:"overview";
  attendanceProfileDay="";
 }
 if(view==="app_access"){
  appAccessFilters={
   q:query,
   access_status:(params.get("access_status")||"all").slice(0,40),
   membership_status:(params.get("membership_status")||"all").slice(0,30),
   payment_status:(params.get("payment_status")||"all").slice(0,30),
   linking_status:(params.get("linking_status")||"all").slice(0,30),
   plan_id:(params.get("plan_id")||"").slice(0,100),
   page:Number.isInteger(number)&&number>0?Math.min(number,1000000):1
  };
 }
 if(view==="renewals")renewalFilter=allowed(renewalTabs,filter)?filter:"all";
 if(view==="settings")settingsTab=allowed(settingsTabs,tab)?tab:"gym";
 if(view==="reports"){
  reportTab=allowed(reportTabs,tab)?tab:"collections";
  reportStart=start;reportEnd=end;
  reportMembershipStatus=["Active","Upcoming","Expired"].includes(params.get("status"))?params.get("status"):"";;
 }
 if(view==="payments"){
  paymentTab=tab==="dues"?"dues":"all";
  const method=params.get("method");
  paymentFilters={start,end,method:["Cash","UPI","Card","Bank"].includes(method)?method:""};
 }
 if(view==="attendance"){
  let period=params.get("period");
  if(!["today","week","month","custom"].includes(period)||(period==="custom"&&(!start||!end||start>end)))period="today";
  attendanceFilters={period,start,end};attendanceSearch=query;
 }
}
let overviewUI=null, overviewRequest=null;
function loadOverviewUI(){
 if(!overviewRequest){
  overviewRequest=import("/overview/overview.js?v=staff10")
   .then(ui=>{overviewUI=ui})
   .catch(()=>{overviewRequest=null});
 }
 return overviewRequest;
}
async function navigate(href,{historyMode="push",focus=true}={}){
 const params=new URL(href,location.href).searchParams;
 let view=params.get("view")||"overview";
 if(!visibleNav().some(([key])=>key===view))view="overview";
 const id=view==="members"?params.get("member"):null;
 const revision=++viewRevision;
 const content=$("#main-content");
 content?.setAttribute("aria-busy","true");
 try{
  const [next]=await Promise.all([
   view===page&&!id&&!selected&&!["payments","attendance","reports"].includes(view)?D:getWorkspace(view,id,params),
   view==="overview"&&D.crm?loadOverviewUI():null
  ]);
  if(revision!==viewRevision)return;
  applyWorkspace(next);
  applyViewState(view,id,params);
  if(historyMode)setHistory(historyMode);
  render();
  if(focus){$(".content h1")?.focus({preventScroll:true});window.scrollTo(0,0)}
 }catch(error){
  if(revision===viewRevision){
   if(historyMode==="replace"&&view!=="overview")await navigate(routeUrl(),{historyMode:"replace",focus});
   notify(error.message);
  }
 }finally{content?.removeAttribute("aria-busy")}
}
async function renderState(mode="push",trigger,reload=false){
 const action=trigger?.dataset.action,id=trigger?.dataset.id;
 setHistory(mode);
 if(reload){
  const content=$("#main-content");
  content?.setAttribute("aria-busy","true");
  const revision=++viewRevision;
  try{
   const next=await getWorkspace(page,selected);
   if(revision!==viewRevision)return;
   applyWorkspace(next);
  }catch(error){notify(error.message);return}
  finally{content?.removeAttribute("aria-busy")}
 }
 render();
 if(action){
  const control=[...app.querySelectorAll("[data-action]")].find(element=>element.dataset.action===action&&element.dataset.id===id);
  control?.focus({preventScroll:true});
 }
}
async function enterWorkspace(focus=false){
 await load("overview",null);
 page="overview";
 selected=null;
 const target=location.pathname==="/owner"?location.href:routeUrl();
 await navigate(target,{historyMode:"replace",focus});
}


const navs={owner:[["overview","dashboard","Dashboard"],["members","members","Members"],["app_access","shield","Member App Access"],["plans","plans","Plans"],["payments","payments","Payments & dues"],["attendance","attendance","Attendance"],["renewals","renewals","Renewals"],["reports","reports","Reports"],["settings","settings","Settings"]],reception:[["overview","dashboard","Dashboard"],["members","members","Members"],["app_access","shield","Member App Access"],["payments","payments","Payments & dues"],["attendance","attendance","Attendance"],["renewals","renewals","Renewals"]]};
const roleLabel=()=>isOwner()?"Gym owner":"Front desk";
function visibleNav(){
 if(D.crm)return navs[role()];
 if(D.app_entitled&&isOwner())return navs.owner.filter(n=>["overview","members","app_access","settings"].includes(n[0]));
 return navs[role()].filter(n=>n[0]==="overview");
}
const brand=()=>`<div class="brand">
 <div class="logo" aria-hidden="true">LV</div>
 <div><strong translate="no">Loopveil</strong><small>Gym workspace</small></div>
</div>`;

function render(){
 overviewUI?.unmount();
 clearTablePages(app);
 if(!D){login();return}
 const nav=visibleNav();if(!nav.some(n=>n[0]===page))page="overview";
 const content=ownerPage();
 app.innerHTML=`<div class="shell ${sidebarCompact?"sidebar-compact":""}">
  <aside class="sidebar" id="sidebar">
   ${brand()}
   <div class="nav-label">Workspace</div>
   <nav class="nav" aria-label="Gym navigation">${nav.map(([p,i,n])=>`<a href="${routeUrl(p)}" data-route class="nav-item ${page===p?"active":""}" ${page===p?'aria-current="page"':""} aria-label="${esc(n)}" title="${esc(n)}">${ico(i)}<span aria-hidden="true">${esc(n)}</span></a>`).join("")}</nav>
   <div class="navfooter"><button type="button" class="btn signout" data-action="logout" aria-label="Sign out" title="Sign out"><span class="signout-label">Sign out</span><span aria-hidden="true" class="signout-icon">${ico("logout")}</span></button></div>
  </aside>
  <div class="workspace">
   <header class="topbar">
    <div class="actions">
     <button type="button" class="btn menu-toggle" data-action="menu" aria-label="${desktop.matches?(sidebarCompact?"Expand sidebar":"Collapse sidebar"):"Open navigation"}" aria-controls="sidebar" aria-expanded="${desktop.matches?!sidebarCompact:false}">${ico("menu")}</button>
     <div class="gym-mark" aria-hidden="true">${D.gym.logo?`<img src="${esc(D.gym.logo)}" alt="" width="36" height="36">`:esc(D.gym.name.slice(0,2).toUpperCase())}</div>
     <div class="gym-heading"><strong>${esc(D.gym.name)}</strong></div>
     ${status(D.crm?"Active":"Inactive")}
    </div>
    <div class="actions account-controls">${btn("Account","account","","small")}<div class="who"><div class="avatar" aria-hidden="true">${esc(user().name.slice(0,2).toUpperCase())}</div><div><strong>${esc(user().name)}</strong><div class="small muted">${esc(roleLabel())}</div></div></div></div>
   </header>
   <main class="content" id="main-content" tabindex="-1">${content}</main>
  </div>
  <div class="nav-scrim" data-action="dismiss-navigation" hidden></div>
 </div>`;
 const overview=$("#shadcn-overview");
 if(overview)overviewUI.mount(overview,overviewData());
 const ring=$(".membership-ring");
 if(ring&&ring.dataset.share)ring.style.setProperty("--member-share",ring.dataset.share);
 if(page==="members"&&!selected)refreshDirectory();
}

const expiry=(date,label,displayDate=datefmt(date))=>`<span class="expiry"><time datetime="${esc(date)}">${esc(displayDate)}</time>${status(label)}</span>`;

function auditTable(){return table([`Time (${zoneLabel()})`,"Action","Staff","Record"],arr("audit").map(a=>[
 esc(new Date(a.created).toLocaleString("en-IN",{timeZone:timezone()})),
 esc(a.action.replaceAll("_"," ")),esc(find("staff",a.actor)?.name||a.actor||"—"),esc(a.record||"—")
]))}
function renewalTerm(id,window=page==="overview"?7:30){
 const term=started(id);
 if(!term||delta(term.end,D.today)>window)return null;
 return arr("terms").some(next=>next.member_id===id&&next.start===plus(term.end,1))?null:term;
}
function expiring(){
 return arr("members").filter(m=>!m.archived&&renewalTerm(m.id))
  .sort((a,b)=>renewalTerm(a.id).end.localeCompare(renewalTerm(b.id).end));
}
function renewalPage(){
 const queue=expiring();
 const expires=m=>delta(renewalTerm(m.id).end,D.today);
 const within=days=>queue.filter(m=>expires(m)>=0&&expires(m)<=days);
 const renewed=arr("members").filter(m=>renewedInPeriod(m.id,D.today.slice(0,7)+"-01",D.today));
 const followups=arr("members").filter(m=>nextContact(m.id)?.next_day<=D.today);
 const groups={all:queue,due:queue.filter(m=>expires(m)<=7),today:within(0),three:within(3),soon:within(7),
  month:within(30),expired:queue.filter(m=>expires(m)<0),renewed,followups};
 const title=renewalTabs.find(([filter])=>filter===renewalFilter)?.[1];
 return heading("Membership renewals","Review expiries and schedule follow-up")+
  kpi([["Expiring today",groups.today.length,"Ends today","renewals:today"],["Within 7 days",groups.soon.length,"Upcoming expiries","renewals:soon"],
       ["Expired",groups.expired.length,"Past their expiry date","renewals:expired"],["Renewed this month",renewed.length,"Members with a new term","renewals:renewed"]])+
  tabs(renewalTabs,renewalFilter,"renewal-filter","Renewal filters")+
  panel(title,renewalTable(groups[renewalFilter]||queue,renewalFilter));
}
function renewedTerms(memberId,start,end){
 return arr("terms").filter(t=>t.member_id===memberId).sort((a,b)=>a.start.localeCompare(b.start)).slice(1)
  .filter(term=>{const date=gymDate(term.created);return date>=start&&date<=end});
}
function renewedInPeriod(memberId,start,end){
 return renewedTerms(memberId,start,end).length>0;
}
const gymDate=value=>value&&value.includes("T")?new Intl.DateTimeFormat("en-CA",{timeZone:timezone(),year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value)):value||"";
function renewalTable(members,filter="all"){
 return table(["Member","Plan and expiry","Balance","Last contact","Actions"],members.map(member=>{
  const term=filter==="renewed"?renewedTerms(member.id,D.today.slice(0,7)+"-01",D.today).at(-1):
   renewalTerm(member.id)||started(member.id)||latest(member.id);
  const contact=contactHistory(member.id)[0], next=nextContact(member.id);
  const unpaid=arr("terms").find(t=>t.member_id===member.id&&balance(t)>0);
  return [
   memberLink(member.name,member.id)+`<div class="small muted">${esc(member.phone||"—")}</div>`,
   term?`${esc(term.name)}<div class="small muted">${datefmt(term.end)}</div>`:"—",
   money(memberDue(member.id)),
   contact?`${datefmt(contact.day)} · ${esc(contact.outcome)}${next?`<div class="small muted">Follow-up ${datefmt(next.next_day)}</div>`:""}`:"No contact recorded",
   actions(btn("Renew","term",member.id,"small"),term?btn("WhatsApp","whatsapp",member.id,"small"):"",
     btn("Log contact","contact",member.id,"small"),unpaid?btn("Record payment","payment",unpaid.id,"small"):"")
  ];
 }),{label:"Membership renewals",renewals:true,empty:"No records match this renewal filter"});
}

const countFormat=new Intl.NumberFormat("en-IN");
const percentFormat=new Intl.NumberFormat("en-IN",{style:"percent",maximumFractionDigits:1});
function overviewData(){
 const gym=D.gym;
 return {
  today:D.today,
  timezone:zoneLabel(),
  total:D.summary.total,
  active:D.summary.active,
  due:D.summary.due,
  overdue:D.summary.overdue,
  renewalCount:D.summary.renewals,
  packageName:gym.pack==="Trial"?"Software Trial":gym.pack,
  accessEnd:gym.pack==="Trial"?gym.trial_end:gym.sub_end,
  membersHref:metricUrl("members:all"),
  activeHref:metricUrl("members:active"),
  duesHref:metricUrl("payments"),
  renewalsHref:metricUrl("renewals:due"),
  overdueHref:metricUrl("renewals:expired"),
  renewals:expiring().map(person=>{
   const term=renewalTerm(person.id);
   const contact=arr("contacts").filter(entry=>entry.member_id===person.id).at(-1);
   return {
    id:person.id,name:person.name,code:person.member_code,
    href:routeUrl("members",{member:person.id}),expiry:term.end,days:delta(term.end,D.today),
    due:memberDue(person.id),contact:contact?.outcome||null,followUp:nextContact(person.id)?.next_day||null
   };
  })
 };
}
function overviewPage(){
 if(overviewUI)return '<div id="shadcn-overview"></div>';
 const renewals=expiring(),gym=D.gym;
 const {total,active,due,renewals:renewalCount,overdue}=D.summary;
 const activeRatio=total?active/total:0;
 const formattedPercent=percentFormat.format(activeRatio);
 const ends=gym.pack==="Trial"?gym.trial_end:gym.sub_end;
 const metrics=[
  ["Total Members",countFormat.format(total),"Excluding archived records","members:all"],
  ["Active Members",countFormat.format(active),"Valid memberships today","members:active"],
  ["Outstanding Dues",money(due),"Unpaid membership balances","payments"],
  ["Renewals Due",countFormat.format(renewalCount),"Overdue or due within 7 days","renewals:due"]
 ];
 return `<div class="overview-heading">
  <div class="overview-date">${ico("attendance")}<time datetime="${esc(D.today)}">${esc(datefmt(D.today))}</time><span>${esc(zoneLabel())}</span></div>
  <div class="heading"><div><h1 tabindex="-1">Gym Overview</h1><p>Membership, payments, and check-ins at a glance</p></div>
   <div class="actions"><button class="btn" type="button" data-action="visit">${ico("attendance")}Check In</button>
   <button class="btn primary" type="button" data-action="member_add">${ico("plus")}Add Member</button></div>
  </div>
 </div>`+kpi(metrics,true)+
 `<div class="overview-grid">
  <section class="panel overview-panel">
   <div class="panel-head"><h2>Membership Overview</h2></div>
   <div class="membership-breakdown">
    <div class="membership-ring" data-share="${activeRatio*100}%">
     <div><strong>${formattedPercent}</strong><span>Active</span></div>
    </div>
    <dl class="membership-legend">
     <div><dt><span class="membership-dot current-members"></span>Active Members</dt><dd>${countFormat.format(active)}</dd></div>
     <div><dt><span class="membership-dot other-members"></span>Other Members</dt><dd>${countFormat.format(total-active)}</dd></div>
    </dl>
   </div>
  </section>
  <section class="panel overview-panel">
   <div class="panel-head"><h2>Renewals &amp; Access</h2></div>
   <div class="overview-lines">
    <div class="overview-line">${ico("renewals")}<div><strong>${countFormat.format(overdue)} overdue ${overdue===1?"renewal":"renewals"}</strong>
     <p class="muted small">${countFormat.format(renewalCount-overdue)} more due within 7 days</p></div>
     ${overdue?btn("Review Overdue","metric","renewals:expired","small"):""}</div>
    <div class="overview-line">${ico("shield")}<div><strong>${esc(gym.pack==="Trial"?"Software Trial":gym.pack)}</strong>
     <p class="muted small">Access ends ${datefmt(ends)}</p></div>${status("Active")}</div>
   </div>
  </section>
 </div>
 <section class="panel renewal-panel">
  <div class="panel-head"><div><h2>Renewal Queue</h2><p class="muted small">Follow up on overdue memberships and those ending within 7 days</p></div>
   ${btn("View All Renewals","nav","renewals","small")}</div>
  ${renewalTable(renewals.slice(0,8))}
 </section>`;
}

function ownerPage(){
 if(D.mfa_required){
  return heading("Two-factor authentication required","Enroll your authenticator app before accessing gym records.")+
   panel("Security setup required",'<p class="muted">Your role requires multi-factor authentication in this environment. Open Account to complete 2FA enrollment.</p>',actions(btn("Set up 2FA now","account","","small primary")));
 }
 if(!D.crm){
  if(D.app_entitled&&isOwner()){
   if(page==="members")return membersPage();
   if(page==="app_access")return appAccessPage();
   if(page==="settings")return settingsPage();
   return heading("Gym Overview","Member application access & branding (App Only package)")+
    panel("openGym workspace",detail([
     ["Gym name",D.gym.name],["Slug",D.gym.slug||"—"],
     ["Member app URL",D.integration?.entry_url||"—"],
     ["Provisioning status",D.gym.provisioning_status||"Active"]
    ]),actions(btn("Member App Access","nav","app_access:all","small primary"),btn("Manage members","nav","members:all","small"),btn("Settings","nav","settings","small")));
  }
  return heading("Access inactive","Contact Loopveil to renew the gym software subscription.")+(isOwner()?panel("Retained owner export","<p>Existing member records remain available for export.</p>",btn("Export members","export","members","small")):"");
 }
 if(page==="overview")return overviewPage();
 if(page==="members")return membersPage();
 if(page==="app_access")return appAccessPage();
 if(page==="plans")return heading("Membership plans","Set durations and fees for new memberships",btn("New plan","plan","","primary"))+panel("Plans",table(["Plan","Duration","Default fee","Status",""],arr("plans").map(p=>[esc(p.name),`${p.days} days`,money(p.fee),status(p.active?"Active":"Archived"),btn("Edit","plan",p.id,"small")])));
 if(page==="payments")return paymentsPage();
 if(page==="attendance")return attendancePage();
 if(page==="renewals")return renewalPage();
 if(page==="reports")return reportsPage();
 if(page==="settings")return settingsPage();
 return "";
}

function appAccessPage(){
 const data=D.app_access||{summary:{},items:[],total:0,page:1,page_size:25,pending_requests:[]};
 const s=data.summary||{};
 const items=data.items||[];
 const appEntitled=Boolean(D.app_entitled!==false&&D.integration?.enabled);
 const canInvite=Boolean(appEntitled&&(isOwner()||D.policies?.allow_desk_invite!==0));
 const canControl=Boolean(isOwner()||D.policies?.allow_desk_access_control);
 const canGrant=Boolean(canControl&&appEntitled);
 const entitlementBanner=!appEntitled?`<div class="info mb-16" role="status"><strong>Gym software entitlement inactive:</strong> Fitness app invitations and grants require an active Loopveil app package and subscription. Existing restriction controls remain available.</div>`:"";
 const cards=[
  ["Total registered members",s.total_members||0,"Excluding archived records","all","all","all","all"],
  ["Active app access",s.active_access||0,"Granted or in grace period","ACTIVE_ANY","all","all","all"],
  ["Pending approvals",s.pending_approvals||0,"Awaiting owner review","PENDING_APPROVAL","all","all","all"],
  ["Suspended members",s.suspended_members||0,"Manual, expiry or overdue","SUSPENDED_ANY","all","all","all"],
  ["Expired memberships",s.expired_memberships||0,"Past membership end date","all","expired","all","all"],
  ["Payment overdue",s.payment_overdue||0,"Beyond payment grace period","all","all","overdue","all"],
  ["Revoked access",s.revoked_access||0,"Revoked, cancelled or archived","REVOKED_ANY","all","all","all"],
  ["Members not yet linked",s.not_linked||0,"Not invited or awaiting claim","all","all","all","not_linked"]
 ];
 const kpiGrid=`<div class="access-kpis" role="region" aria-label="Member app access summary">
  ${cards.map(([label,num,foot,acc,mem,pay,lnk])=>{
   const pressed=appAccessFilters.access_status===acc&&appAccessFilters.membership_status===mem&&appAccessFilters.payment_status===pay&&appAccessFilters.linking_status===lnk;
   return `<button type="button" class="access-kpi-card" data-action="app-access-kpi" data-acc="${esc(acc)}" data-mem="${esc(mem)}" data-pay="${esc(pay)}" data-lnk="${esc(lnk)}" aria-pressed="${pressed}">
    <span class="label">${esc(label)}</span><span class="num">${countFormat.format(num)}</span><span class="foot">${esc(foot)}</span>
   </button>`;
  }).join("")}
 </div>`;

 const reqs=data.pending_requests||[];
 const reqPanel=reqs.length?panel("Pending app access requests",table(["Applicant","Email / Phone","Note","Requested",""],reqs.map(r=>[
  `<strong>${esc(r.account_name||"Member")}</strong><div class="small muted">${esc(r.account_id)}</div>`,
  `${esc(r.account_email||"—")} ${r.account_email_verified?status("Verified"):""}<div class="small muted">${esc(r.phone||"—")}</div>`,
  esc(r.note||"—"),
  datefmt(gymDate(r.created_at)),
  canControl?actions(btn("Approve & link","app_approve_req",r.id,"small primary"),btn("Reject","app_reject_req",r.id,"small danger")):status("Owner approval required")
 ]),{label:"Pending app access requests"})):"";

 const accessOpts=[
  ["all","All access statuses"],["ACTIVE_ANY","All granted / active"],["ACTIVE","Active"],["GRACE_PERIOD","Grace Period"],
  ["PENDING_APPROVAL","Pending Approval"],["INVITED","Invited"],["NOT_INVITED","Not Invited"],
  ["SUSPENDED_ANY","All suspended"],["SUSPENDED_PAYMENT","Suspended (Payment)"],["SUSPENDED_MEMBERSHIP","Suspended (Expired)"],["SUSPENDED_MANUAL","Suspended (Manual)"],
  ["REVOKED_ANY","All revoked"],["REVOKED_MANUAL","Revoked (Manual)"],["REVOKED_CANCELLED","Revoked (Cancelled)"],["REVOKED_ARCHIVED","Revoked (Archived)"],
  ["GYM_SUBSCRIPTION_INACTIVE","Gym Subscription Inactive"],["PACKAGE_NOT_ENTITLED","Package Not Entitled"]
 ];
 const memOpts=[["all","All memberships"],["active","Active"],["upcoming","Upcoming"],["expired","Expired"],["cancelled","Cancelled"],["none","No membership"],["archived","Archived"]];
 const payOpts=[["all","All payments"],["paid","Paid"],["partial","Partial"],["due","Due"],["overdue","Overdue"],["complimentary","Complimentary"]];
 const linkOpts=[["all","All accounts"],["linked","Linked"],["not_linked","Not linked"],["invited","Invited"],["pending_approval","Pending approval"]];

 const bulkCount=appAccessSelected.size;
 const bulkBar=bulkCount&&((canControl||canInvite))?`<div class="bulk-bar" role="region" aria-label="Bulk access actions">
  <strong>${bulkCount} ${bulkCount===1?"member":"members"} selected</strong>
  <div class="actions">
   ${canInvite?btn("Bulk invite","bulk_invite","","small"):""}
   ${canControl?btn("Bulk approve","bulk_approve","","small primary"):""}
   ${canControl?btn("Bulk suspend","bulk_suspend","","small"):""}
   ${canControl?btn("Bulk revoke","bulk_revoke","","small danger"):""}
   ${canControl?btn("Bulk restore","bulk_restore","","small"):""}
   ${btn("Clear selection","bulk_clear","","small")}
  </div>
 </div>`:"";

 const allVisibleChecked=items.length>0&&items.every(r=>appAccessSelected.has(r.member_id));
 const heads=[
  `<input type="checkbox" class="bulk-check" data-action="bulk-select-all" aria-label="Select all visible members" ${allVisibleChecked?"checked":""}> Member Name`,
  "Member ID","Membership Plan","Start Date","Expiry Date","Membership Status","Payment Status","Outstanding Amount",
  "App Account","App Access Status","Restriction Reason","Last Active","Actions"
 ];
 const rowsMarkup=items.map(r=>{
  const rowBtns=[];
  if(!r.archived){
   const rowRestricted=r.manual_permission==="revoked"||r.manual_permission==="suspended"||String(r.access_status||"").startsWith("REVOKED_")||String(r.access_status||"")==="SUSPENDED_MANUAL";
   if(!r.app_account_linked&&!rowRestricted&&canInvite){
    rowBtns.push(btn(r.access_status==="INVITED"?"Resend":"Invite",r.access_status==="INVITED"?"app_resend":"app_invite",r.member_id,"small primary"));
    if(r.access_status==="NOT_INVITED")rowBtns.push(btn("Options","app_invite_options",r.member_id,"small"));
   }
   if(r.access_status==="PENDING_APPROVAL"&&canControl){
    if(canGrant)rowBtns.push(btn("Approve","app_approve",r.member_id,"small primary"));
    rowBtns.push(btn("Reject","app_reject",r.member_id,"small danger"));
   }
   if((r.access_status==="ACTIVE"||r.access_status==="GRACE_PERIOD")&&canControl){
    rowBtns.push(btn("Suspend","app_suspend",r.member_id,"small"));
   }
   if((r.app_account_linked||r.access_status==="INVITED"||r.access_status.startsWith("SUSPENDED_"))&&!r.access_status.startsWith("REVOKED_")&&canControl){
    rowBtns.push(btn("Revoke","app_revoke",r.member_id,"small danger"));
   }
   if((r.manual_permission==="suspended"||r.manual_permission==="revoked")&&r.account_id&&canGrant){
    rowBtns.push(btn("Restore","app_restore",r.member_id,"small primary"));
   }
   if(r.account_id&&canControl){
    rowBtns.push(btn("Disconnect","app_reassign",r.member_id,"small"));
   }
  }
  rowBtns.push(routeLink("History",routeUrl("members",{member:r.member_id,tab:"app"}),"btn small"));
  const acctCell=r.app_account_linked
   ?`${status("Linked")}<div class="small muted">${esc(r.account_name||r.account_email||r.account_id)}</div>`
   :(r.account_id?(r.access_status==="PENDING_APPROVAL"
    ?`${status("Pending")}<div class="small muted">${esc(r.account_name||r.account_email||r.account_id)}</div>`
    :`${status("Linked")} <span class="pill danger">${esc(r.manual_permission==="revoked"||String(r.access_status||"").startsWith("REVOKED_")?"Revoked":"Restricted")}</span><div class="small muted">${esc(r.account_name||r.account_email||r.account_id)}</div>`):`<span class="pill">Not linked</span>`);
  const memLabel=r.membership_status?r.membership_status.charAt(0).toUpperCase()+r.membership_status.slice(1):"None";
  const payLabel=r.payment_status?r.payment_status.charAt(0).toUpperCase()+r.payment_status.slice(1):"None";
  return [
   `<label class="checkboxline"><input type="checkbox" class="bulk-check" data-bulk-member="${esc(r.member_id)}" ${appAccessSelected.has(r.member_id)?"checked":""}> ${memberLink(r.member_name,r.member_id)}</label>`,
   esc(r.member_code||"—"),
   esc(r.plan_name||"—"),
   datefmt(r.start_date),
   datefmt(r.expiry_date),
   accessPill(r.membership_status,memLabel),
   accessPill(r.payment_status,payLabel),
   money(r.outstanding_amount||0),
   acctCell,
   accessPill(r.access_status),
   esc(r.restriction_reason||"—"),
   r.last_active?esc(new Date(r.last_active).toLocaleString("en-IN",{timeZone:timezone()})):"—",
   actions(...rowBtns)
  ];
 });

 const pages=Math.max(1,Math.ceil((data.total||0)/(data.page_size||25)));
 const toolbar=`<div class="directory-toolbar">
  <label class="field search-field">${ico("search")}<input id="app-access-search" name="q" type="search" autocomplete="off" aria-label="Search member access" placeholder="Search member, ID, phone, email or account…" value="${esc(appAccessFilters.q)}"></label>
  <div class="muted small" role="status">${countFormat.format(data.total||0)} members</div>
 </div>
 <form id="app-access-filter-form" class="filter-form">
  ${sel("access_status","App Access Status",accessOpts,appAccessFilters.access_status,false)}
  ${sel("membership_status","Membership Status",memOpts,appAccessFilters.membership_status,false)}
  ${sel("payment_status","Payment Status",payOpts,appAccessFilters.payment_status,false)}
  ${sel("linking_status","App Account",linkOpts,appAccessFilters.linking_status,false)}
  ${arr("plans").length?sel("plan_id","Plan",[["","All plans"],...arr("plans").map(p=>[p.id,p.name])],appAccessFilters.plan_id,false):""}
  <button class="btn" type="submit">Apply filters</button>
  ${btn("Reset","app-access-reset","","small")}
 </form>`;

 const tableMarkup=!items.length
  ?'<p class="empty">No members match the selected access filters.</p>'
  :`<div class="table-wrap record-table" tabindex="0" role="region" aria-label="Member App Access Table">
   <table role="table">
    <thead role="rowgroup"><tr role="row">${heads.map((h,idx)=>`<th role="columnheader" scope="col">${idx===0?h:esc(h)}</th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${tableRows(["Member Name","Member ID","Membership Plan","Start Date","Expiry Date","Membership Status","Payment Status","Outstanding Amount","App Account","App Access Status","Restriction Reason","Last Active",""],rowsMarkup)}</tbody>
   </table>
  </div>`+(pages>1?`<div class="pagination"><button type="button" class="btn small" data-action="app-access-page" data-id="-1" ${data.page<=1?"disabled":""}>Previous</button><span>Page ${data.page} of ${pages}</span><button type="button" class="btn small" data-action="app-access-page" data-id="1" ${data.page>=pages?"disabled":""}>Next</button></div>`:"");

 const auditRows=(data.audit_history||[]).map(h=>[
  esc(new Date(h.created_at).toLocaleString("en-IN",{timeZone:timezone()})),
  h.member_id?memberLink(h.member_name||"Member",h.member_id)+`<div class="small muted">${esc(h.member_code||"")}</div>`:"—",
  status(h.event.replaceAll("_"," ")),
  h.previous_state||h.new_state?`${esc(h.previous_state||"—")} → ${esc(h.new_state||"—")}`:"—",
  esc(h.reason||h.reason_code||"—"),
  esc(find("staff",h.actor)?.name||h.actor||"system")
 ]);
 const auditPanel=isOwner()?panel("Access Audit History",table([`Time (${zoneLabel()})`,"Member","Event","Transition","Reason","Actor"],auditRows,{label:"Access Audit History",empty:"No access changes recorded yet"})):"";

 return heading("Member App Access","Control member fitness app access, invitations, and automated enforcement",
  actions(isOwner()?btn("Access Policies","nav","settings:access_policies","small"):"",isOwner()?btn("Add member","member_add","","small primary"):""))+
  entitlementBanner+kpiGrid+reqPanel+panel("Member Access Directory",toolbar+bulkBar+tableMarkup)+auditPanel;
}

function appRequestsPanel(){
 const reqs=arr("app_requests").filter(r=>r.status==="pending_approval");
 if(!reqs.length)return "";
 const canApprove=isOwner()||D.policies?.allow_desk_access_control;
 return panel("Pending app access requests",table(["Applicant","Email / Phone","Note","Requested",""],reqs.map(r=>[
  `<strong>${esc(r.account_name||"Member")}</strong><div class="small muted">${esc(r.account_id)}</div>`,
  `${esc(r.account_email||"—")} ${r.account_email_verified?status("Verified"):""}<div class="small muted">${esc(r.phone||"—")}</div>`,
  esc(r.note||"—"),
  datefmt(gymDate(r.created_at)),
  canApprove?actions(btn("Approve & link","app_approve_req",r.id,"small primary"),btn("Reject","app_reject_req",r.id,"small danger")):status("Owner approval required")
 ]),{label:"Pending app access requests"}));
}

function membersPage(){
 const member=selected&&find("members",selected);
 if(member)return memberDetail(member);
 const appFilters=[["all","All app states"],["not_invited","Not invited"],["invitation_pending","Invitation pending"],["pending_approval","Pending approval"],["enabled","Connected"],["suspended","Suspended"],["revoked","Access revoked"],["rejected","Rejected"]];
 const directory=`${tabs(memberFilters,memberFilter,"member-filter","Member status")}
 <div class="directory-toolbar">
  <label class="field search-field">${ico("search")}<input id="query" name="q" type="search" autocomplete="off" aria-label="Search by name, phone, email or member ID" placeholder="Name, phone, email or member ID…" value="${esc(search)}"></label>
  <label class="sort-control">Sort by <select id="member-sort" name="sort" autocomplete="off">${memberSorts.map(([v,t])=>`<option value="${v}" ${v===memberSort?"selected":""}>${t}</option>`).join("")}</select></label>
  <div id="member-count" class="muted small" role="status"></div>
 </div><form id="member-fields" class="filter-form">
  ${sel("app_filter","App access",appFilters,memberFields.app_filter||"all",false)}
  ${sel("plan","Plan",[["","All plans"],...arr("plans").map(p=>[p.id,p.name])],memberFields.plan,false)}
  ${input("start","Expiry from",memberFields.start,"date")}${input("end","Expiry to",memberFields.end,"date")}
  <button class="btn" type="submit">Apply filters</button></form><div id="member-results" aria-busy="true"><p class="empty">Loading members…</p></div>`;
 return heading("Members","",btn("Add member","member_add","","primary"))+
  appRequestsPanel()+
  panel("Member directory",directory,isOwner()?actions(btn("Import CSV","import_members","","small"),btn("Export CSV","export","members","small")):"");
}
function memberDetail(m){
 const terms=arr("terms").filter(t=>t.member_id===m.id).sort((a,b)=>b.start.localeCompare(a.start));
 const ct=current(m.id)||started(m.id), upcoming=terms.filter(t=>t.start>D.today).reverse(), p=arr("payments").filter(p=>p.member_id===m.id),
       v=arr("visits").filter(v=>v.member_id===m.id).sort((a,b)=>b.at.localeCompare(a.at));
 const photo=profileExtra?.photo?`<img class="member-photo" src="${esc(profileExtra.photo)}" alt="" width="72" height="72">`:"";
 const edit=m.archived?(isOwner()?btn("Restore member","member_restore",m.id,"small"):""):actions(btn("Edit member","member_edit",m.id,"small"),D.crm?btn("Renew or activate","term",m.id,"small primary"):"",
     D.crm?btn("Check in","visit",m.id,"small"):"",isOwner()?btn("Archive","member_archive",m.id,"small danger"):"");
 let content;
 if(profileTab==="payments")content=panel("Payment history",paymentTable(p),memberDue(m.id)>0?btn("Record payment","payment",terms.find(t=>balance(t)>0)?.id,"small"):"");
 else if(profileTab==="attendance")content=panel("Attendance history",visitTable(v))+
  panel("Attendance calendar",attendanceCalendar((attendanceProfileDay||D.today).slice(0,7),v,"profile-day")+
   (attendanceProfileDay?visitTable(v.filter(visit=>visit.day===attendanceProfileDay)):""),
   input("month","Calendar month",(attendanceProfileDay||D.today).slice(0,7),"month",'id="profile-month"'));
 else if(profileTab==="renewals")content=panel("Renewal contacts and follow-ups",contactTable(m.id),
  m.archived?"":btn("Log contact","contact",m.id,"small"));
 else if(profileTab==="app"){
  const appInfo=profileExtra?.app||{status:"Loading status…",access_state:"not_invited",history:[]};
  const eff=appInfo.effective||{};
  const connection=appInfo.status||"Loading status…";
  const st=appInfo.access_state||"not_invited";
  const linked=Boolean(appInfo.linked);
  const inv=appInfo.invitation;
  const appEntitled=Boolean(D.app_entitled!==false&&D.integration?.enabled);
  const canInvite=Boolean(appEntitled&&(isOwner()||D.policies?.allow_desk_invite!==0));
  const canControl=Boolean(isOwner()||D.policies?.allow_desk_access_control);
  const canGrant=Boolean(canControl&&appEntitled);
  const detailsGrid=detail([
   ["Effective access state",eff.access_status||connection],
   ["Restriction / status note",eff.message||appInfo.status_reason||"—"],
   ["Membership status",eff.membership_status||memberStatus(m)],
   ["Payment status",eff.payment_status||"—"],
   ["Outstanding dues",money(eff.outstanding_amount??memberDue(m.id))],
   ["Grace period ends",eff.grace_period_ends_at?datefmt(eff.grace_period_ends_at):"—"],
   ["Suspension end date",appInfo.suspended_until?datefmt(appInfo.suspended_until):"—"],
   ["Application account",appInfo.account_id?(appInfo.account_name||appInfo.account_id):"Not connected"],
   ["Verified email",appInfo.account_email?(appInfo.account_email+(appInfo.account_email_verified?" (Verified)":" (Unverified)")):"—"],
   ["Approval method",appInfo.approval_method||"—"],
   ["Approved at",appInfo.approved_at?new Date(appInfo.approved_at).toLocaleString("en-IN",{timeZone:timezone()}):"—"],
   ["Last access verification",appInfo.last_verified_at?new Date(appInfo.last_verified_at).toLocaleString("en-IN",{timeZone:timezone()}):"—"],
   ["Latest invitation",inv?`${inv.consumed?"Accepted":inv.revoked?"Revoked":inv.expired?"Expired":"Pending"} · Expires ${datefmt(gymDate(new Date(inv.expires*1000).toISOString()))}`:"None"],
   ["Verification mode",inv?inv.verification_mode:"—"],
  ]);
  const btns=[];
  const effStatus=String(eff.access_status||"");
  const memberRestricted=st==="revoked"||st==="suspended"||effStatus.startsWith("REVOKED_")||effStatus==="SUSPENDED_MANUAL";
  if(!m.archived){
   if(!linked&&!memberRestricted&&canInvite){
    btns.push(btn("Create app invitation","app_invite",m.id,"small primary"));
    if(inv&&!inv.consumed&&!inv.revoked&&!inv.expired){
     btns.push(btn("Resend invitation","app_resend",m.id,"small"));
    }
    btns.push(btn("Invite with options","app_invite_options",m.id,"small"));
   }
   if(st==="pending_approval"&&canControl){
    if(canGrant)btns.push(btn("Approve access","app_approve",m.id,"small primary"));
    btns.push(btn("Reject access","app_reject",m.id,"small danger"));
   }
   if(linked&&canControl){
    btns.push(btn("Suspend access","app_suspend",m.id,"small"));
   }
   if((linked||st==="invitation_pending"||st==="suspended")&&st!=="revoked"&&canControl){
    btns.push(btn("Revoke app access","app_revoke",m.id,"small danger"));
   }
   if((st==="suspended"||st==="revoked")&&appInfo.account_id&&canGrant){
    btns.push(btn("Restore access","app_restore",m.id,"small primary"));
   }
   if(appInfo.account_id&&canControl){
    btns.push(btn("Disconnect account","app_reassign",m.id,"small"));
   }
  }
  const histRows=(appInfo.history||[]).map(h=>[
   esc(new Date(h.created_at).toLocaleString("en-IN",{timeZone:timezone()})),
   status(h.event.replaceAll("_"," ")),
   h.previous_state||h.new_state?`${esc(h.previous_state||"—")} → ${esc(h.new_state||"—")}`:"—",
   esc(find("staff",h.actor)?.name||h.actor||"—"),
   esc(h.reason||h.reason_code||"—"),
  ]);
  content=panel("Member App Access",`<div class="app-access-card"><div class="connection-status">${eff.access_status?accessPill(eff.access_status):status(connection)}
   <p class="muted">${D.integration?.enabled?(eff.message||"Manage this member's personal account link and gym app authorisation."):"openGym has not been provisioned for this gym."}</p></div>${detailsGrid}</div>`,
   actions(...btns))+
   panel("Access history",table([`Time (${zoneLabel()})`,"Event","Transition","Actor","Reason"],histRows,{empty:"No application access events recorded"}));
 }else{
  content=panel("Member details",photo+detail([["Phone",m.phone],["Email",m.email],["Plan",ct?.name],["Expiry",datefmt(ct?.end)],
    ["Starts",datefmt(ct?.start)],["Membership fee",ct?money(ct.fee):"—"],["Amount paid",ct?money(paid(ct.id)):"—"],["Outstanding dues",money(memberDue(m.id))],
    ["Last visit",datefmt(v[0]?.day)],["Notes",m.notes||"—"]]),edit)+
   (upcoming.length?panel("Upcoming memberships",table(["Plan","Start","Expiry"],upcoming.map(term=>[
    esc(term.name),datefmt(term.start),datefmt(term.end)]))):"")+
   panel("Membership history",table(["Plan","Start","Expiry","Fee","Balance","Status",""],terms.map(t=>[esc(t.name),datefmt(t.start),datefmt(t.end),
    money(t.fee),money(balance(t)),status(t.cancelled_at?"Cancelled":t.end<D.today?"Expired":t.start>D.today?"Upcoming":"Active"),
    actions(!t.cancelled_at&&balance(t)>0?btn("Record payment","payment",t.id,"small"):"",!t.cancelled_at&&(isOwner()||D.policies?.allow_desk_access_control)?btn("Cancel","term_cancel",t.id,"small danger"):"")])));
 }
 return heading(m.name,`${m.member_code||""} · Joined ${datefmt(m.joined_on)} · ${memberStatus(m)}`,btn("Back to members","nav","members"))+
  tabs(profileTabs,profileTab,"profile-tab","Member profile")+content;
}
async function openMember(id){
 await navigate(routeUrl("members",{member:id}));
}
function paymentTable(ps){return table(["Member","Receipt no.","Plan","Amount","Method","Date","Status",""],ps.slice().sort((a,b)=>b.day.localeCompare(a.day)||b.created.localeCompare(a.created)).map(p=>[
 memberLink(memberName(p.member_id),p.member_id),esc(p.receipt_no),esc(termName(p.term_id)),money(p.amount),esc(p.method),datefmt(p.day),
 status(p.reversed_day?"Reversed":"Recorded"),actions(btn("Receipt","receipt",p.id,"small"),isOwner()&&!p.reversed_day?btn("Reverse","reverse",p.id,"small danger"):"")
 ]),{label:"Payment history",empty:"No payments for this period"});}
function paymentsPage(){
 const amounts=arr("terms").filter(t=>balance(t)>0);
 const {start,end,method}=paymentFilters;
 const payments=arr("payments").filter(p=>(!start||p.day>=start)&&(!end||p.day<=end)&&(!method||p.method===method));
 const duesPanel=panel("Outstanding balances",table(["Member","Plan","Fee","Paid","Balance",""],amounts.map(t=>[
   memberLink(memberName(t.member_id),t.member_id),esc(t.name),money(t.fee),money(paid(t.id)),money(balance(t)),btn("Record","payment",t.id,"small")
  ]),{label:"Outstanding balances",empty:"No outstanding membership dues"}));
 const historyPanel=()=>panel("Payment history",`<form id="payment-filter" class="filter-form">
   ${input("start","From",start,"date")}${input("end","To",end,"date")}
   ${sel("method","Method",[["","All methods"],"Cash","UPI","Card","Bank"],method,false)}
   <button class="btn" type="submit">Apply filters</button></form>`+paymentTable(payments),
   isOwner()?btn("Export CSV","export-filtered","payments","small"):"");
 return heading("Payments & dues","Record payments and review outstanding balances",btn("Record payment","payment","","primary"))+
   tabs([["all","All Payments"],["dues","Outstanding Dues"]],paymentTab,"payment-tab","Payment records")+
   duesPanel+(paymentTab==="all"?historyPanel():"");
}
function visitTable(vs){return table(["Member","Date",`Time (${zoneLabel()})`,"Check-in by","Override"],vs.map(v=>[
 memberLink(memberName(v.member_id),v.member_id),datefmt(v.day),new Date(v.at).toLocaleTimeString("en-IN",{timeZone:timezone(),hour:"2-digit",minute:"2-digit"}),
 esc(D.attendance_actors?.[v.actor]||"Staff"),esc(v.reason||"—")]),{label:"Attendance records",empty:"No check-ins for this period"});}
function attendanceMatches(){
 const query=attendanceSearch.trim().toLowerCase();
 return query?arr("members").filter(m=>!m.archived&&[m.name,m.phone,m.member_code].some(v=>String(v||"").toLowerCase().includes(query))).slice(0,12):[];
}
function attendanceResults(){
 const matched=attendanceMatches();
 if(!attendanceSearch.trim())return '<p class="muted small">Enter a name, phone number or member ID to find a member</p>';
 return table(["Member","ID","Expiry","Status",""],matched.map(m=>{
  const term=current(m.id);
  const checked=arr("visits").some(v=>v.member_id===m.id&&v.day===D.today);
  return [memberLink(m.name,m.id),esc(m.member_code),datefmt((term||latest(m.id))?.end),
   status(checked?"Checked in":memberStatus(m)),checked?"":btn(term?"Check in":"Review check-in",term?"quick_visit":"visit",m.id,"small")];
 }),{label:"Member search results",empty:"No members match your search"});
}
function attendancePage(){
 const {period,start,end}=attendanceFilters;
 const first=period==="week"?plus(D.today,-6):period==="month"?D.today.slice(0,7)+"-01":period==="custom"?start:D.today;
 const last=period==="custom"?end:D.today;
 const visits=arr("visits").filter(v=>(!first||v.day>=first)&&(!last||v.day<=last)).sort((a,b)=>b.at.localeCompare(a.at));
 const month=(last||D.today).slice(0,7);
 return heading("Attendance","Record physical visits at the front desk",btn("Check in","visit","","primary"))+
 panel("Find a member",`<label class="field search-field">${ico("search")}<input type="search" id="attendance-search" name="q" autocomplete="off" aria-label="Search attendance members" placeholder="Name, phone or member ID" value="${esc(attendanceSearch)}"></label>
 <div id="attendance-results">${attendanceResults()}</div>`)+
 panel("Attendance history",`<form id="attendance-filter" class="filter-form">
 ${sel("period","Period",[["today","Today"],["week","Last 7 days"],["month","This month"],["custom","Custom range"]],period)}
 ${input("start","From",start,"date")}${input("end","To",end,"date")}<button class="btn" type="submit">Apply filters</button></form>`+
 visitTable(visits),isOwner()?btn("Export CSV","export-filtered","visits","small"):"")+
 panel("Attendance calendar",attendanceCalendar(month,arr("visits")));
}
let attendanceProfileDay="";
function attendanceCalendar(month,visits,action="attendance-day"){
 const heading=new Date(month+"-01T12:00:00Z").toLocaleDateString("en-IN",{month:"long",year:"numeric",timeZone:"UTC"});
 const [year,m]=month.split("-").map(Number),count=new Date(Date.UTC(year,m,0)).getUTCDate();
 const first=(new Date(Date.UTC(year,m-1,1)).getUTCDay()+6)%7, totals={};
 for(const visit of visits)totals[visit.day]=(totals[visit.day]||0)+1;
 return `<p class="calendar-title">${esc(heading)}</p><div class="calendar">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<span>${d}</span>`).join("")}
 ${'<span aria-hidden="true"></span>'.repeat(first)}${Array.from({length:count},(_,i)=>{
  const day=month+"-"+String(i+1).padStart(2,"0"), total=totals[day]||0;
  return `<button type="button" class="${total?"visited":""}" data-action="${action}" data-id="${day}" aria-label="${datefmt(day)}, ${total} check-ins"><span>${i+1}</span>${total?`<strong>${total}</strong>`:""}</button>`;
 }).join("")}</div>`;
}
let reportStart="",reportEnd="",reportMembershipStatus="";
function activityChart(series,formatter){
 const limit=Math.max(1,...series.map(([,value])=>Math.abs(value)));
 if(!series.length)return "";
 return `<div class="activity-chart">${series.map(([label,value])=>`<div class="activity-row">
   <span>${esc(label)}</span><meter aria-label="${esc(label)}" min="0" max="${limit}" value="${Math.abs(value)}" ${value<0?'class="negative"':""}></meter>
   <strong>${esc(formatter(value))}</strong></div>`).join("")}</div>`;
}
const reportTabs=[["collections","Collections"],["dues","Dues"],["memberships","Memberships"],["registrations","Registrations"],
 ["renewals","Renewals"],["attendance","Attendance"],["methods","Payment methods"],["plans","Plans"]];
function reportsPage(){
 const start=reportStart||D.today.slice(0,7)+"-01",end=reportEnd||D.today, within=day=>!!day&&day>=start&&day<=end;
 const ps=arr("payments"), vs=arr("visits").filter(v=>within(v.day));
 const members=arr("members").filter(m=>!m.archived), terms=arr("terms"), selectedPayments=ps.filter(p=>within(p.day)||within(p.reversed_day));
 const methods={},days={};
 for(const payment of selectedPayments){
  const net=(within(payment.day)?payment.amount:0)-(within(payment.reversed_day)?payment.amount:0);
  methods[payment.method]=(methods[payment.method]||0)+net;
  if(within(payment.day))days[payment.day]=(days[payment.day]||0)+payment.amount;
  if(within(payment.reversed_day))days[payment.reversed_day]=(days[payment.reversed_day]||0)-payment.amount;
 }
 const net=Object.values(methods).reduce((sum,value)=>sum+value,0);
 const open=terms.reduce((sum,t)=>sum+balance(t),0);
 const reportMember=m=>memberLink(m.name,m.id);
 const renewals=members.flatMap(m=>renewedTerms(m.id,start,end).map(t=>[m,t]));
 const expired=members.map(m=>[m,started(m.id)]).filter(([,t])=>t&&t.end<D.today&&within(t.end));
 const membership=arr("membership_report");
 const report={
  collections:()=>panel("Net collections by day",activityChart(Object.entries(days).sort(([a],[b])=>a.localeCompare(b)).slice(-14).map(([d,n])=>[datefmt(d),n]),money)+table(["Date","Net collected"],Object.entries(days).sort(([a],[b])=>b.localeCompare(a)).map(([d,n])=>[datefmt(d),money(n)]),{empty:"No collections or reversals in this period"}))+
    panel("Receipts and reversals",paymentTable(selectedPayments),actions(btn("Export ledger","export-report","payments","small"),btn("Export daily totals","export-report","collections","small"))),
  dues:()=>panel("Member balances · all dates",table(["Member","Member ID","Balance"],arr("members").map(m=>[m,memberDue(m.id)]).filter(([,due])=>due>0).sort((a,b)=>b[1]-a[1]).map(([m,due])=>[reportMember(m),esc(m.member_code),money(due)]),{empty:"No outstanding membership dues"}),btn("Export balances","export-report","dues","small")),
  memberships:()=>panel("Membership status at period end",table(["Status","Members"],["Active","Upcoming","Expired"].map(v=>[
   status(v),membership.filter(m=>m.status===v).length])),btn("Export memberships","export-report","memberships","small"))+
    panel("Membership records",table(["Member","Status","Plan","Start","Expiry"],membership
      .filter(m=>!reportMembershipStatus||m.status===reportMembershipStatus).map(m=>[
      memberLink(m.name,m.member_id),status(m.status),esc(m.plan||"—"),datefmt(m.start),datefmt(m.expiry)])),
      sel("membership_status","Membership status",[["","All statuses"],"Active","Upcoming","Expired"],reportMembershipStatus,false)),
  registrations:()=>panel("New registrations",table(["Member","Member ID","Joined"],arr("members").filter(m=>within(m.joined_on)).map(m=>[reportMember(m),esc(m.member_code),datefmt(m.joined_on)])),btn("Export registrations","export-report","members","small")),
  renewals:()=>panel("Renewed",table(["Member","Plan","Start","Expiry"],renewals.map(([m,t])=>[
   reportMember(m),esc(t.name),datefmt(t.start),datefmt(t.end)])),btn("Export renewal report","export-report","renewals","small"))+
    panel("Expired in period",table(["Member","Expiry"],expired.map(([m,t])=>[reportMember(m),datefmt(t.end)]))),
  attendance:()=>{
   const weekday=new Map(["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=>[day,0]));
   for(const visit of vs){
    const label=new Date(visit.day+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"});
    weekday.set(label,(weekday.get(label)||0)+1);
   }
   return panel("Check-ins by day of week",activityChart([...weekday],value=>String(value)))+
    panel("Check-ins",visitTable(vs),btn("Export check-ins","export-report","visits","small"));
  },
  methods:()=>panel("Payment methods",activityChart(["Cash","UPI","Card","Bank"].map(method=>[method==="Bank"?"Bank transfer":method,methods[method]||0]),money),
   btn("Export method totals","export-report","methods","small")),
  plans:()=>panel("Active members by plan · period end",table(["Plan","Members"],arr("plans").map(plan=>[esc(plan.name),members.filter(m=>current(m.id,end)?.plan_id===plan.id).length])),btn("Export plan totals","export-report","plans","small"))
 };
 return heading("Reports","Collections, membership and physical attendance")+
  panel("Report period",`<form id="report-form" class="report-period">${input("start","From",start,"date","required")}${input("end","To",end,"date","required")}
   <button class="btn primary" type="submit">Apply period</button>${btn("Today","report-preset","today")}${btn("This month","report-preset","month")}</form>`)+
  kpi([["Net collections",money(net),"Receipts less reversals"],["Check-ins",vs.length,"Selected period"],
       ["Memberships starting",terms.filter(t=>within(t.start)).length,"Selected period"],["Open balances",money(open),"All dates"]])+
  tabs(reportTabs,reportTab,"report-tab","Report type")+report[reportTab]();
}
const settingsTabs=[["gym","Gym profile"],["branding","Branding"],["staff","Staff"],["memberships","Membership"],["attendance","Attendance"],
 ["reminders","Reminders"],["data","Data"],["app","openGym"],["access_policies","Member App Access Policies"],["subscription","Subscription"],["audit","Audit history"],["security","Account security"]];
function settingsPage(){
 const g=D.gym, policy=D.policies||{}, integration=D.integration||{};
 const policyButton=btn("Edit policies","policies","","small");
 const panels={
  gym:()=>panel("Gym profile",detail([["Gym name",g.name],["Gym slug",g.slug||"—"],["Address",g.location],["Phone",g.phone],["Email",g.email],["Time zone",g.timezone]]),btn("Edit gym profile","branding","","small")),
  branding:()=>panel("Branding",detail([["Gym name",g.name],["Gym slug",g.slug||"—"],["Accent colour",g.accent],["Logo",g.logo?"Uploaded":"Default initials"]]),btn("Edit branding","branding","","small")),
  staff:()=>panel("Staff and roles",table(["Name","Email","Role","Status",""],arr("staff").map(s=>[esc(s.name),esc(s.email),
   esc(s.role==="owner"?"Gym owner":"Front desk"),status(s.active?"Active":"Disabled"),s.role==="owner"?"":s.active?
    btn("Revoke","revoke",s.id,"small danger"):btn("Reactivate","staff_activate",s.id,"small")])),btn("Invite front desk","staff_invite","","small primary"))+
   panel("Open invitations",table(["Name","Email","Expires","Status",""],arr("staff_invites").map(invite=>[
    esc(invite.name),esc(invite.email),datefmt(gymDate(new Date(invite.expires*1000).toISOString())),
    status(invite.expires*1000>Date.now()?"Invitation pending":"Invitation expired"),
    btn("Replace invitation","staff_reissue",invite.id,"small")]),{empty:"No open staff invitations"})),
  memberships:()=>panel("Membership settings",detail([["Default membership plan",find("plans",policy.plan_id)?.name||"No default"],["Expiry","Inclusive of the final day"]]),policyButton),
  attendance:()=>panel("Attendance settings",detail([["Check-in limit","One visit per member per day"],["Front-desk overrides",policy.desk_override?"Allowed with a reason":"Owner only"]]),policyButton),
  reminders:()=>panel("Renewal reminders",detail([["openGym reminders",policy.reminders?"Enabled":"Paused"],["Days before expiry",(policy.reminder_days||[]).join(", ")]]),policyButton),
  data:()=>panel("Imports",table(["Records","Template","Import"],[
   ["Members","members"],["Memberships","terms"],["Payments","payments"]].map(([label,key])=>[
    label,`<a class="btn small" href="/api/import-template/${key}">Download template</a>`,
    btn("Preview CSV","import_"+key,"","small")])))+
   panel("Exports",actions(...[["Members","members"],["Plans","plans"],["Memberships","terms"],["Payments","payments"],
    ["Attendance","visits"],["Renewal contacts","contacts"]].map(([label,key])=>btn(label,"export",key,"small")))) ,
  app:()=>panel("openGym integration",detail([["Backend connectivity",!integration.enabled?(integration.workspace_id?"Disabled":"Not provisioned"):integration.last_error?"Sync failed":integration.last_sync?"Connected":"Awaiting first sync"],
   ["Provisioning status",g.provisioning_status||"Pending"],["Gym identifier",g.id],["openGym workspace",integration.workspace_id],["Member app URL",integration.entry_url||"—"],
   ["Front-desk invitations",policy.allow_desk_invite!==0?"Allowed":"Owner only"],
   ["Front-desk access control",policy.allow_desk_access_control?"Delegated":"Owner only"],
   ["Expired membership access",policy.expiry_access_policy||"keep_enabled"],
   ["Offline access grant",policy.offline_access_enabled!==0?`${policy.offline_grant_hours||24} hours`:"Disabled"],
   ["Gym leaderboard",policy.leaderboard_enabled!==0?"Enabled":"Disabled"],
   ["Last successful sync",integration.last_sync?new Date(integration.last_sync).toLocaleString("en-IN",{timeZone:timezone()}):"Never synced"],["Sync error",integration.last_error||"—"]]),
   actions(integration.entry_url?btn("Copy member app link","copy_invite",integration.entry_url,"small"):"",
    integration.entry_url?btn("Show app QR","show_qr",integration.entry_url,"small"):"",policyButton)),
  access_policies:()=>panel("Member App Access Policies",detail([
   ["Require manual approval for new members",policy.require_owner_approval_on_invite?"Required":"Automatic on invite"],
   ["Automatically grant access to eligible members",policy.auto_grant_eligible!==0?"Enabled":"Disabled"],
   ["Allow app access without an active membership",policy.allow_no_membership_access?"Allowed (complimentary / exception)":"Restricted until membership starts"],
   ["Automatically restrict access after expiry",policy.auto_restrict_expired||policy.expiry_access_policy!=="keep_enabled"?"Enabled":"Disabled"],
   ["Membership renewal grace period",`${policy.expiry_grace_days??0} days`],
   ["Automatically restrict access for overdue payments",policy.auto_restrict_overdue?"Enabled":"Disabled"],
   ["Payment grace period",`${policy.payment_grace_days??3} days`],
   ["Partial payment eligibility",policy.allow_partial_payment!==0?"Allowed":"Full payment required"],
   ["Automatically restore access after renewal",policy.auto_restore_on_renewal!==0?"Enabled":"Manual restore required"],
   ["Automatically restore access after payment",policy.auto_restore_on_payment!==0?"Enabled":"Manual restore required"],
   ["Offline access availability",policy.offline_access_enabled!==0?"Enabled":"Disabled"],
   ["Offline access duration",`${policy.offline_grant_hours||24} hours`],
   ["Member access notifications",policy.member_access_notifications!==0?"Enabled":"Disabled"],
   ["Notification categories",Object.entries(policy.notification_prefs||{}).filter(([,v])=>v).map(([k])=>k.replaceAll("_"," ")).join(", ")||"All enabled"],
   ["Reception staff invite permission",policy.allow_desk_invite!==0?"Allowed":"Owner only"],
   ["Reception staff access-control permission",policy.allow_desk_access_control?"Allowed":"Owner only"]
  ]),btn("Edit access policies","policies","","small primary")),
  subscription:()=>panel("Software subscription",detail([["Package",g.pack],["Starts",datefmt(g.sub_start||gymDate(g.created))],
   ["Access ends",datefmt(g.pack==="Trial"?g.trial_end:g.sub_end)],["Dashboard access",D.crm?"Active":"Inactive"],
   ["Features",g.pack==="Trial"||g.pack==="App + CRM"?"Staff dashboard and openGym":g.pack==="CRM Only"?"Staff dashboard":"openGym"]])),
  audit:()=>panel("Recent audit history",auditTable(),btn("Export audit CSV","export","audit","small")),
  security:()=>panel("Account security",detail([["Email",user().email],["Role",roleLabel()],["Session expiry","7 days"]]),actions(btn("Change password","account","","small"),btn("Sign out all sessions","sign_out_all","","small")))
 };
 return heading("Gym settings","Manage the gym workspace")+tabs(settingsTabs,settingsTab,"settings-tab","Settings sections")+panels[settingsTab]();
}
function contactTable(id){
 return table(["Contact date","Outcome","Next follow-up","Status"],contactHistory(id).map(c=>[
  datefmt(c.day),esc(c.outcome),datefmt(c.next_day),c.resolved_at?"Closed":c.next_day<D.today?"Overdue":"Scheduled"
 ]),{empty:"No renewal contacts recorded"});
}
function showReceipt(paymentId){
 const p=find("payments",paymentId), t=find("terms",p.term_id);
 const previous=p.prior_paid??0;
 popup("Membership payment receipt",`<div class="receipt"><h3>${esc(D.gym.name)}</h3>`+
  detail([["Receipt number",p.receipt_no],["Member",memberName(p.member_id)],["Membership",t?.name],["Paid on",datefmt(p.day)],
   ["Method",p.method==="Bank"?"Bank transfer":p.method],["Membership fee",money(t?.fee)],["Previously received",money(previous)],
   ["Amount received",money(p.amount)],["Balance after payment",money(Math.max(0,(t?.fee||0)-previous-p.amount))],
   ["Status",p.reversed_day?"Reversed on "+datefmt(p.reversed_day):"Recorded"]])+
  `</div><div class="formfoot no-print">${btn("Print or save PDF","print","","primary")}<a class="btn" href="/api/receipts/${encodeURIComponent(paymentId)}">Download receipt</a></div>`);
}
function showAppInvite(url,extra={}){
 const qrSvg=window.lvQrSvg?window.lvQrSvg(url,192):"";
 const otp=extra.verification_otp?`<p><strong>Verification OTP (share privately with member):</strong><br><span class="otp-badge">${esc(extra.verification_otp)}</span></p>`:"";
 const m=selected&&find("members",selected);
 const msg=`Hi ${m?.name||"Member"}, join ${D.gym.name} on our fitness app: ${url}`+(extra.verification_otp?` (Verification code: ${extra.verification_otp})`:"");
 const rawPhone=String(m?.phone||"").replace(/\D/g,"");
 const waPhone=rawPhone.length===10?"91"+rawPhone:rawPhone;
 const waLink=waPhone?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${esc(waPhone)}?text=${encodeURIComponent(msg)}">WhatsApp</a>`:"";
 const mailLink=m?.email?`<a class="btn" href="mailto:${encodeURIComponent(String(m.email).trim())}?subject=${encodeURIComponent(D.gym.name+" Fitness App Invitation")}&body=${encodeURIComponent(msg)}">Email</a>`:"";
 popup("openGym invitation",`<p>Share this private, single-use link with the member. Valid for ${D.policies?.invite_expiry_days||7} days.</p>
  <div class="codebox">${esc(url)}</div>${otp}
  ${qrSvg?`<div class="qr-box" aria-label="Invitation QR code">${qrSvg}</div>`:""}
  <div class="formfoot">${btn("Copy invitation","copy_invite",url,"primary")}${waLink}${mailLink}${btn("Done","close")}</div>`);
}
async function refreshProfile(){
 if(selected)profileExtra=await api("/api/members/"+encodeURIComponent(selected));
}
function registrationFields(m){
 const available=arr("plans").filter(p=>p.active);
 const plan=D.policies?.plan_id&&available.find(p=>p.id===D.policies.plan_id);
 const fields=input("name","Full name",m?.name||"","text","required")+input("phone","Mobile number",m?.phone||"","tel","required")+
  input("email","Email",m?.email||"","email")+input("joined_on","Joining date",m?.joined_on||D.today,"date","required")+
  '<label class="wide">Profile photograph<input type="file" id="profile-photo" accept="image/png,image/jpeg,image/webp"></label>'+
  area("notes","Notes (optional)",m?.notes||"")+check("confirm_shared","Confirm this is a shared phone number");
 if(m)return fields;
 const invitation=D.integration?.enabled?check("app_invitation","Create an openGym invitation after registration"):"";
 if(!available.length)return fields+invitation;
 return fields+`<div class="wide"><h3>Initial membership</h3></div>`+
  sel("plan_id","Membership plan",[["","Add member only"],...available.map(p=>[p.id,p.name])],plan?.id,false)+
  input("start","Membership starts",D.today,"date")+input("fee","Agreed fee (₹)",plan?val(plan.fee):"","number","min=0 step=.01")+
  input("initial_amount","Amount received (₹)","","number","min=0 step=.01")+
  sel("method","Payment method",[["","Choose method"],"Cash","UPI","Card","Bank"],"",false)+
  '<div id="registration-expiry" class="info wide"></div>'+invitation;
}
function wireRegistrationForm(){
 const form=$("#action-form");if(!form.plan_id)return;
 const sync=resetFee=>{
  const plan=find("plans",form.plan_id.value);
  if(resetFee)form.fee.value=plan?val(plan.fee):"";
  for(const name of ["start","fee","initial_amount","method"])form[name].disabled=!plan;
  form.start.required=Boolean(plan);form.fee.required=Boolean(plan);
  form.method.required=Boolean(plan&&Number(form.initial_amount.value)>0);
  $("#registration-expiry").textContent=plan&&form.start.value?`Inclusive expiry: ${datefmt(plus(form.start.value,plan.days-1))}`:"Select a plan to activate a membership now";
 };
 form.addEventListener("change",event=>sync(event.target===form.plan_id));form.initial_amount.addEventListener("input",()=>sync(false));sync(false);
}
function showError(container,message){
 if(!container){notify(message);return}
 container.textContent=message;
 container.tabIndex=-1;
 container.focus();
}
function submitting(button,label){
 const original=[...button.childNodes];
 const form=button.form;
 button.disabled=true;
 if(form)form.setAttribute("aria-busy","true");
 button.textContent=label;
 return ()=>{
  button.disabled=false;button.replaceChildren(...original);
  form?.removeAttribute("aria-busy");
 };
}
let modalDirty=false;
function beforeDiscard(event){event.preventDefault();event.returnValue=""}
function setModalDirty(dirty){
 modalDirty=dirty;
 if(dirty)window.addEventListener("beforeunload",beforeDiscard);
 else window.removeEventListener("beforeunload",beforeDiscard);
}
function requestClose(){
 if(modal.querySelector('form[aria-busy="true"]'))return;
 if(modalDirty&&!window.confirm("Discard your unsaved changes?"))return;
 modal.close();
}
modal.addEventListener("cancel",event=>{event.preventDefault();requestClose()});
modal.addEventListener("close",()=>{setModalDirty(false);clearTablePages(modal)});
for(const type of ["input","change"])modal.addEventListener(type,event=>{
 if(event.target.form?.closest("dialog"))setModalDirty(true);
});
function popup(title,body){
 clearTablePages(modal);
 $("#modal-body").innerHTML=`<div class="modal-head"><h2 id="modal-title" tabindex="-1">${esc(title)}</h2>
  <button type="button" data-action="close" aria-label="Close">×</button></div>${body}`;
 setModalDirty(false);
 if(!modal.open)modal.showModal();
 $("#modal-title").focus();
}
function form(title,action,fields,defaults={},transform=null,submitLabel="Save"){
 popup(title,`<form id="action-form"><div class="formgrid">${fields}</div>
  <div class="error" id="action-error" role="alert"></div>
  <div class="formfoot">${btn("Cancel","close")}<button class="btn primary" type="submit">${esc(submitLabel)}</button></div></form>`);
 let lastPayload="", requestId="";
 $("#action-form").onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget,button=form.querySelector("button[type=submit]");
  if(button.disabled)return;
  const done=submitting(button,"Saving…");
  let payload={...defaults,...Object.fromEntries(new FormData(form))};
  for(const box of form.querySelectorAll('input[type="checkbox"]'))payload[box.name]=box.checked;
  try{
   if(transform)payload=await transform(payload,form);
   const requestInvitation=payload.app_invitation;
   delete payload.app_invitation;
   const serialized=JSON.stringify(payload);
   if(serialized!==lastPayload){lastPayload=serialized;requestId=uuid()}
   const actualAction=action==="app_invite_options"?"app_invite":action;
   const result=await command(actualAction,payload,requestId);
   if(action.startsWith("import_")&&!payload.commit){
    pendingImport={action,csv:payload.csv,requestId:uuid()};
    popup("Import preview",detail([["Accepted",result.accepted],["Rejected",result.rejected_count]])+
     table(["CSV row","Reason"],result.rejected.map(row=>[row.row,esc(row.reason)]))+
     `<div class="formfoot">${btn("Cancel","close")}${result.rejected_count?btn("Download rejected rows","rejected_preview"):""}
     ${result.accepted?btn("Commit approved rows","commit_import","","primary"):""}</div>`);
    pendingImport.rejected=result.rejected;
    return;
   }
   if(result.invite){await load();showInvite(result.invite);return}
   if(result.app_invite_url){await refreshProfile();render();showAppInvite(result.app_invite_url,result);return}
   modal.close();
   if(action.startsWith("bulk_")||action==="app_bulk")appAccessSelected.clear();
   if(action==="member_add"){
    await openMember(result.id);
    if(requestInvitation){
     try{
      const invitation=await command("app_invite",{id:result.id});
      await refreshProfile();render();showAppInvite(invitation.app_invite_url,invitation);
     }catch(error){notify("Member saved. "+error.message);return}
    }
   }else{await load();render()}
   notify(result.receipt_no?"Payment recorded":"Saved");
  }catch(error){
   const help=$("#action-error");
   if(help&&modal.open)showError(help,error.message);
   else notify(error.message);
  }finally{done()}
 };
}
let pendingImport=null;
function showInvite(code){const url=location.origin+"/join#code="+encodeURIComponent(code);popup("Invitation created",`<p>Single-use invitation, valid for seven days. Share privately with the intended person.</p><div class="codebox">${esc(url)}</div><div class="formfoot">${btn("Copy invitation","copy_invite",url,"primary")}${btn("Done","close")}</div>`);render()}
function confirmAction(title,action,id,message){popup(title,`<p>${esc(message)}</p><div class="error" id="action-error" role="alert"></div><div class="formfoot">${btn("Cancel","close")}${btn("Confirm","confirm_action",id,"primary")}</div>`);pendingConfirm={action,id,requestId:uuid()}}
let pendingConfirm=null;
function formAction(a,id){
 let m=find("members",id),p=find("plans",id);
 const req="required", dateInput=(n,l,v)=>input(n,l,v,"date",req), amountInput=(n,l,v)=>input(n,l,v,"number","required min=0 step=.01"), hiddenId=id?{id}:{};
 switch(a){
 case "member_add":case "member_edit":
  form(m?"Edit member":"Add member",a,registrationFields(m),hiddenId,async (body,f)=>{
   const image=await imageData(f.querySelector("#profile-photo"));
   if(image)body.photo=image;
   return body;
  });
  wireRegistrationForm();return;
 case "member_restore":return confirmAction("Restore member",a,id,"Restore this member to the directory?");
 case "member_archive":return confirmAction("Archive member",a,id,"Archive this member? Historical records remain.");
 case "plan":return form(p?"Edit membership plan":"New membership plan",a,input("name","Plan name",p?.name||"","text",req)+input("days","Duration in days",p?.days||30,"number","required min=1 max=3650")+amountInput("fee","Default fee (₹)",p?val(p.fee):1500)+sel("active","Status",[[1,"Active"],[0,"Archived"]],p?.active??1),hiddenId);
 case "term":{let plans=arr("plans").filter(p=>p.active);if(!plans.length){notify("Create a membership plan first.");return}let ct=current(id),start=ct?plus(ct.end,1):D.today;form("Activate or renew membership",a,sel("member_id","Member",selectMembers(),id)+sel("plan_id","Plan",plans.map(p=>[p.id,`${p.name} · ${p.days} days · ${money(p.fee)}`]))+dateInput("start","Start date",start)+dateInput("payment_due_date","Payment due date",start)+amountInput("fee","Agreed fee (₹)",val(plans[0].fee))+input("discount_amount","Discount applied (₹, optional)","0","number","min=0 step=.01")+'<div id="term-preview" class="info wide"></div>');const f=$("#action-form");let refresh=(change)=>{let p=find("plans",f.plan_id.value);if(change==="plan")f.fee.value=val(p.fee);if(change==="member"){let c=current(f.member_id.value);f.start.value=c?plus(c.end,1):D.today;f.payment_due_date.value=f.start.value}$("#term-preview").textContent=f.start.value?`Expiry (inclusive): ${datefmt(plus(f.start.value,p.days-1))}`:"Select start date"};f.addEventListener("change",e=>refresh(e.target.name==="plan_id"?"plan":e.target.name==="member_id"?"member":""));refresh();return}
 case "term_cancel":return form("Cancel membership",a,'<p class="form-note wide">Cancelling a membership immediately revokes gym-specific app access and invalidates pending invitations. Personal fitness history is preserved.</p>'+area("reason","Required cancellation reason","","required"),{term_id:id},null,"Confirm");
 case "payment":{let terms=arr("terms").filter(t=>balance(t)>0);if(!terms.length){notify("No outstanding memberships.");return}let opts=terms.map(t=>[t.id,`${memberName(t.member_id)} · ${t.name} · ${money(balance(t))} due`]);let term=terms.find(t=>t.id===id)||terms[0];form("Record member payment",a,sel("term_id","Membership",opts,term.id)+amountInput("amount","Amount received (₹)",val(balance(term)))+sel("method","Method",["UPI","Cash","Card","Bank"])+dateInput("day","Payment date",D.today)+input("ref","Internal reference (optional)"));$("#action-form").term_id.onchange=e=>{$("#action-form").amount.value=val(balance(find("terms",e.target.value)))};return}
 case "reverse":return form("Reverse payment",a,area("reason","Required reason"),hiddenId);
 case "visit":return form("Record gym attendance",a,sel("member_id","Member",selectMembers(),id)+((isOwner()||D.policies?.desk_override)?area("reason","Override reason (required if no active membership)"):"")+'<p class="form-note wide">Check-in is recorded for today in '+esc(zoneLabel())+'. One check-in per day.</p>');
 case "contact":return form("Log renewal contact",a,area("outcome","Contact outcome")+dateInput("next_day","Next follow-up",D.today),{member_id:id});
 case "whatsapp":{let exp=renewalTerm(id)||latest(id);if(!exp)return;let msg=`Hi ${m.name}, your ${D.gym.name} membership ${exp.end<D.today?"expired":"expires"} on ${datefmt(exp.end)}. Please contact reception for renewal details.`;let phone=String(m.phone).replace(/\D/g,"");if(phone.length===10)phone="91"+phone;popup("WhatsApp draft",`<p>${esc(msg)}</p><p class="form-note">Opening this draft does not mark the message sent. Review and send it manually, then log the outcome.</p><div class="formfoot"><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/${esc(phone)}?text=${encodeURIComponent(msg)}">Open WhatsApp</a>${btn("Log contact","contact",id)}</div>`);return}
 case "branding":return form("Gym branding",a,input("name","Gym display name",D.gym.name,"text",req)+input("slug","Gym URL slug",D.gym.slug||"","text")+input("accent","Accent colour",D.gym.accent,"color")+input("location","Address",D.gym.location)+input("phone","Gym phone",D.gym.phone,"tel")+input("email","Gym email",D.gym.email,"email")+input("timezone","Time zone (IANA)",timezone(),"text",req)+'<label class="wide">Gym logo (PNG, JPEG, WebP; max 250 KB)<input type="file" id="logo-file" accept="image/png,image/jpeg,image/webp"></label>'+check("remove_logo","Remove current logo"),{},async (d,f)=>{const image=await imageData(f.querySelector("#logo-file"));if(d.remove_logo)d.logo="";else if(image)d.logo=image;return d});
 case "policies":{
  const pol=D.policies||{};
  const np=pol.notification_prefs||{};
  const expGrace=Number(pol.expiry_grace_days??0);
  const payGrace=Number(pol.payment_grace_days??3);
  const graceSel=(n,l,cur)=>sel(n+"_preset",l,[["0","0 days"],["1","1 day"],["3","3 days"],["7","7 days"],["custom","Custom days"]],[0,1,3,7].includes(cur)?String(cur):"custom");
  form("Gym & Member Access Policies",a,
   sel("plan_id","Default membership plan",[["","None"],...arr("plans").filter(p=>p.active).map(p=>[p.id,p.name])],pol.plan_id,false)+
   check("desk_override","Allow front-desk attendance overrides with a reason",pol.desk_override)+
   check("reminders","Schedule openGym renewal reminders",pol.reminders)+
   input("reminder_days","Days before expiry (comma separated)",(pol.reminder_days||[]).join(", "),"text",req)+
   check("allow_desk_invite","Allow reception staff to generate app invitations",pol.allow_desk_invite!==0)+
   check("allow_desk_access_control","Allow reception staff to manage member app access",pol.allow_desk_access_control)+
   check("require_owner_approval_on_invite","Require manual approval for new members",pol.require_owner_approval_on_invite)+
   check("auto_grant_eligible","Automatically grant access to eligible members",pol.auto_grant_eligible!==0)+
   check("allow_no_membership_access","Allow app access without an active membership (complimentary exception)",pol.allow_no_membership_access)+
   check("auto_restrict_expired","Automatically restrict access after membership expiry",pol.auto_restrict_expired||pol.expiry_access_policy!=="keep_enabled")+
   sel("expiry_access_policy","Expired membership access behaviour",[["keep_enabled","Keep app access enabled"],["restrict_features","Restrict gym features after expiry"],["grace_period","Allow grace period then suspend"],["suspend_access","Suspend app access immediately"]],pol.expiry_access_policy||"keep_enabled")+
   graceSel("expiry_grace_days","Membership renewal grace period",expGrace)+
   input("expiry_grace_days","Custom renewal grace days (0–90)",expGrace,"number","min=0 max=90")+
   check("auto_restrict_overdue","Automatically restrict access for overdue payments",pol.auto_restrict_overdue)+
   graceSel("payment_grace_days","Payment grace period",payGrace)+
   input("payment_grace_days","Custom payment grace days (0–90)",payGrace,"number","min=0 max=90")+
   check("allow_partial_payment","Allow partial payments / installments while within policy",pol.allow_partial_payment!==0)+
   check("auto_restore_on_renewal","Automatically restore access after renewal",pol.auto_restore_on_renewal!==0)+
   check("auto_restore_on_payment","Automatically restore access after payment",pol.auto_restore_on_payment!==0)+
   check("offline_access_enabled","Allow offline access grants",pol.offline_access_enabled!==0)+
   input("offline_grant_hours","Offline access duration (hours)",pol.offline_grant_hours??24,"number","min=1 max=168")+
   input("invite_expiry_days","App invitation expiry (days)",pol.invite_expiry_days??7,"number","min=1 max=30")+
   check("member_access_notifications","Send member access status notifications",pol.member_access_notifications!==0)+
   check("notify_access_changes","Notify on access granted / suspended / revoked / restored",np.access_changes!==false)+
   check("notify_expiry_warnings","Notify on upcoming and reached membership expiry",np.expiry_warnings!==false)+
   check("notify_payment_reminders","Notify on upcoming due dates and overdue payments",np.payment_reminders!==false)+
   check("notify_grace_period_alerts","Notify when grace period starts",np.grace_period_alerts!==false)+
   check("notify_request_updates","Notify on access request approval / rejection",np.request_updates!==false)+
   check("leaderboard_enabled","Enable gym weekly workout leaderboard",pol.leaderboard_enabled!==0),{},payload=>{
    payload.reminder_days=payload.reminder_days.split(",").map(value=>/^\d+$/.test(value.trim())?Number(value):null);
    payload.expiry_grace_days=payload.expiry_grace_days_preset&&payload.expiry_grace_days_preset!=="custom"?Number(payload.expiry_grace_days_preset):Number(payload.expiry_grace_days||0);
    payload.payment_grace_days=payload.payment_grace_days_preset&&payload.payment_grace_days_preset!=="custom"?Number(payload.payment_grace_days_preset):Number(payload.payment_grace_days||0);
    delete payload.expiry_grace_days_preset;
    delete payload.payment_grace_days_preset;
    payload.invite_expiry_days=Number(payload.invite_expiry_days||7);
    payload.offline_grant_hours=Number(payload.offline_grant_hours||24);
    payload.notification_prefs={
     access_changes:Boolean(payload.notify_access_changes),
     expiry_warnings:Boolean(payload.notify_expiry_warnings),
     payment_reminders:Boolean(payload.notify_payment_reminders),
     grace_period_alerts:Boolean(payload.notify_grace_period_alerts),
     request_updates:Boolean(payload.notify_request_updates),
    };
    for(const k of ["notify_access_changes","notify_expiry_warnings","notify_payment_reminders","notify_grace_period_alerts","notify_request_updates"])delete payload[k];
    return payload;
   });
  const pf=$("#action-form");
  const syncPreset=(name)=>{if(pf[name+"_preset"].value!=="custom")pf[name].value=pf[name+"_preset"].value};
  pf.expiry_grace_days_preset.onchange=()=>syncPreset("expiry_grace_days");
  pf.payment_grace_days_preset.onchange=()=>syncPreset("payment_grace_days");
  pf.expiry_grace_days.oninput=()=>{pf.expiry_grace_days_preset.value=[0,1,3,7].includes(Number(pf.expiry_grace_days.value))?String(Number(pf.expiry_grace_days.value)):"custom"};
  pf.payment_grace_days.oninput=()=>{pf.payment_grace_days_preset.value=[0,1,3,7].includes(Number(pf.payment_grace_days.value))?String(Number(pf.payment_grace_days.value)):"custom"};
  return;
 }
 case "app_invite_options":return form("Create app invitation",a,
  sel("verification_mode","Recipient verification",[["auto","Automatic (verified email match if provided)"],["otp","6-digit verification OTP"],["email_match","Require verified email matching member email"],["owner_approval","Require owner approval after claim"]],"auto")+
  input("intended_email","Intended member email (optional)",m?.email||"","email")+
  input("expiry_days","Invitation expiry (days)",D.policies?.invite_expiry_days??7,"number","min=1 max=30"),hiddenId);
 case "app_approve":return confirmAction("Approve app access",a,id,"Grant this member active access to the gym fitness app?");
 case "app_reject":return form("Reject app access",a,area("reason","Required rejection reason","","required"),{...hiddenId,require_reason:true},null,"Confirm");
 case "app_suspend":return form("Suspend app access",a,'<p class="form-note wide">Temporarily suspend this member’s gym app access. Their personal workout history remains preserved.</p>'+area("reason","Required suspension reason","","required")+input("suspended_until","Suspension end date (optional)","", "date"),hiddenId,null,"Confirm");
 case "app_restore":return confirmAction("Restore app access",a,id,"Re-evaluate entitlements and restore this member's gym app access?");
 case "app_reassign":{
  const rowItem=D.app_access?.items?.find(x=>x.member_id===id);
  const acctDesc=rowItem?.account_email||rowItem?.account_name||rowItem?.account_id||profileExtra?.app?.account_email||profileExtra?.app?.account_name||profileExtra?.app?.account_id||"the linked account";
  return form("Disconnect linked app account",a,
   `<p class="form-note wide">Disconnect <strong>${esc(acctDesc)}</strong> from <strong>${esc(m?.name||"this member")}</strong>? Personal workout history remains intact, and a new invitation will be required to reconnect.</p>`+area("reason","Reason for disconnecting (optional)",""),
   hiddenId,null,"Disconnect account");
 }
 case "bulk_invite":case "bulk_approve":case "bulk_restore":{
  const ba=a.slice(5), mids=[...appAccessSelected];
  return form(`Bulk ${ba} (${mids.length} members)`,"app_bulk",
   `<p class="form-note wide">Apply <strong>${esc(ba)}</strong> to ${mids.length} selected ${mids.length===1?"member":"members"}.</p>`+input("reason","Audit note (optional)",""),
   {bulk_action:ba,member_ids:mids},null,"Confirm");
 }
 case "bulk_suspend":case "bulk_revoke":{
  const ba=a.slice(5), mids=[...appAccessSelected];
  return form(`Bulk ${ba} (${mids.length} members)`,"app_bulk",
   `<p class="form-note wide">Apply <strong>${esc(ba)}</strong> to ${mids.length} selected ${mids.length===1?"member":"members"}.</p>`+area("reason",`Required ${ba} reason`,"","required")+(ba==="suspend"?input("suspended_until","Suspension end date (optional)","","date"):""),
   {bulk_action:ba,member_ids:mids},null,"Confirm");
 }
 case "app_approve_req":{
  const r=arr("app_requests").find(x=>x.id===id);
  const existingOpts=[["","Create a new member record"],...selectMembers()];
  return form("Approve app access request","app_approve",
   sel("member_id","Link to member record",existingOpts,"",false)+
   input("name","Full name (if new member)",r?.account_name||"","text")+
   input("phone","Mobile number (if new member)",r?.phone||"","tel")+
   input("reason","Approval note (optional)","","text"),{request_id:id});
 }
 case "app_reject_req":return form("Reject app access request","app_reject",area("reason","Reason for declining"),{request_id:id});
 case "staff_activate":return confirmAction("Reactivate account",a,id,"This staff account will be able to sign in again.");
 case "app_revoke":return form("Revoke app access",a,'<p class="form-note wide">This member’s gym access and outstanding app invitations will be disabled indefinitely. Automatic renewals will not restore manually revoked access.</p>'+area("reason","Required revocation reason","","required"),{...hiddenId,require_reason:true},null,"Confirm");
 case "contact_history":return popup("Renewal contact history",contactTable(id));
 case "sign_out_all":return confirmAction("Sign out all sessions",a,id,"Your current session and all other sessions will end.");
 case "staff_reissue":return confirmAction("Replace invitation",a,id,"The previous invitation link will expire immediately.");
 case "staff_invite":return form("Invite staff",a,input("name","Name","","text",req)+input("email","Email","","email",req)+sel("role","Role",[["reception","Front desk"]]));
 case "revoke":return confirmAction("Revoke staff access",a,id,"The staff account will be disabled and current sessions revoked.");
 case "import_members":case "import_terms":case "import_payments":{
  const kind=a.slice(7);
  return form("Preview CSV import",a,area("csv","Paste CSV text")+
   `<div class="wide"><label>Or choose a CSV file<input type="file" id="csv-file" accept=".csv,text/csv"></label>
   <a href="/api/import-template/${kind}">Download CSV template</a></div>`);
 }
 default:notify("Action unavailable.");
 }
}
function csvExport(name,mode){
 const reportName=mode==="export-report"&&["collections","dues","memberships","renewals","methods","plans"].includes(name);
 let range={};
 if(mode==="export-report")range={start:reportStart||D.today.slice(0,7)+"-01",end:reportEnd||D.today};
 if(name==="memberships"&&reportMembershipStatus)range.status=reportMembershipStatus;
 if(mode==="export-filtered"&&name==="payments")range={...paymentFilters,mode:"payments"};
 if(mode==="export-filtered"&&name==="visits"){
  const {period,start,end}=attendanceFilters;
  range=period==="custom"?{start,end}:{start:period==="week"?plus(D.today,-6):period==="month"?D.today.slice(0,7)+"-01":D.today,end:D.today};
 }
 const query=new URLSearchParams(range);
 const url=(reportName?"/api/report-export/":"/api/export/")+encodeURIComponent(name);
 const anchor=document.createElement("a");anchor.href=url+(query.size?"?"+query:"");anchor.click();
}

document.addEventListener("click",async e=>{
 const el=e.target.closest("[data-action],[data-route]");if(!el)return;
 if(el.hasAttribute("data-route")){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();await navigate(el.href);return;
 }
 const a=el.dataset.action,id=el.dataset.id;
 if(a==="close"){requestClose();return}
 if(a==="toggle_password"){const field=document.getElementById(id);if(field){field.type=field.type==="password"?"text":"password";el.setAttribute("aria-label",field.type==="password"?"Show password":"Hide password")}return}
 if(a==="demo"&&demoEnabled&&Object.hasOwn(demoAccounts,id)){
  $("#login-form").email.value=demoAccounts[id].email;
  $("#login-form").password.value=demoAccounts[id].password;
  return;
 }
 if(a==="menu"||a==="dismiss-navigation"){
  if(desktop.matches){
   sidebarCompact=!sidebarCompact;
   $(".shell").classList.toggle("sidebar-compact",sidebarCompact);
   updateNavigationButton();
  }else setMobileNav(a==="menu"&&!$("#sidebar").classList.contains("open"));
  return;
 }
 if(a==="logout"){try{await api("/api/logout",{})}catch(e){if(e.status!==401){notify(e.message);return}}D=null;page="";selected=null;history.replaceState(null,"","/");render();return}
 if(!D)return;
 if(a==="member-filter"){memberFilter=id;memberPage=1;renderState("push",el);return}
 if(a==="table-page"){changeTablePage(el);return}
 if(a==="member-page"){memberPage+=Number(id);setHistory();await refreshDirectory(true);return}
 if(a==="profile-tab"){profileTab=id;renderState("push",el);return}
 if(a==="settings-tab"){settingsTab=id;renderState("push",el);return}
 if(a==="payment-tab"){paymentTab=id;await renderState("push",el,true);return}
 if(a==="report-tab"){reportTab=id;renderState("push",el);return}
 if(a==="renewal-filter"){renewalFilter=id;renderState("push",el);return}
 if(a==="attendance-day"){attendanceFilters={period:"custom",start:id,end:id};await renderState("push",el,true);return}
 if(a==="quick_visit"){
  el.disabled=true;
  try{await command("visit",{member_id:id});await load();render();notify("Check-in recorded")}
  catch(error){notify(error.message)}finally{el.disabled=false}
  return;
 }
 if(a==="account"){await accountForm();return}
 if(a==="account-tab"){await accountForm("",id);return}
 if(a==="account-revoke"){
  const done=submitting(el,"Signing out…");
  try{await api("/api/account/revoke-sessions",{id});await accountForm("Session access ended.","sessions")}
  catch(error){showError(modal.querySelector("[role=alert]"),error.message)}
  finally{done()}
  return;
 }
 if(a==="receipt"){showReceipt(id);return}
 if(a==="print"){window.print();return}
 if(a==="app_invite"||a==="app_resend"){
  el.disabled=true;
  try{const result=await command(a,{id});await refreshProfile();if(page==="app_access")await load();render();showAppInvite(result.app_invite_url,result)}
  catch(error){notify(error.message)}finally{el.disabled=false}
  return;
 }
 if(a==="app-access-kpi"){
  appAccessFilters={...appAccessFilters,access_status:el.dataset.acc||"all",membership_status:el.dataset.mem||"all",payment_status:el.dataset.pay||"all",linking_status:el.dataset.lnk||"all",page:1};
  appAccessSelected.clear();
  await renderState("push",el,true);
  return;
 }
 if(a==="app-access-reset"){
  appAccessFilters={q:"",access_status:"all",membership_status:"all",payment_status:"all",linking_status:"all",plan_id:"",page:1};
  appAccessSelected.clear();
  await renderState("push",el,true);
  return;
 }
 if(a==="app-access-page"){
  appAccessFilters.page=Math.max(1,(appAccessFilters.page||1)+Number(id));
  await renderState("push",el,true);
  return;
 }
 if(a==="bulk_clear"){appAccessSelected.clear();render();return}
 if(a==="bulk-select-all"){
  const items=D.app_access?.items||[];
  if(el.checked)items.forEach(r=>appAccessSelected.add(r.member_id));
  else items.forEach(r=>appAccessSelected.delete(r.member_id));
  render();
  return;
 }
 if(a==="show_qr"){
  const qrSvg=window.lvQrSvg?window.lvQrSvg(id,220):"";
  popup("Member app QR code",`<p>Scan this QR code to open ${esc(D.gym.name)} in the Loopveil fitness app.</p><div class="codebox">${esc(id)}</div>${qrSvg?`<div class="qr-box">${qrSvg}</div>`:""}<div class="formfoot">${btn("Copy link","copy_invite",id,"primary")}${btn("Done","close")}</div>`);
  return;
 }
 if(["export","export-report","export-filtered"].includes(a)){if(isOwner())csvExport(id,a);return}
 if(a==="copy_invite"){try{await navigator.clipboard.writeText(id);notify("Invitation copied")}catch{notify("Select and copy the invitation text manually.")}return}
 if(a==="profile-day"){attendanceProfileDay=id;renderState("replace",el);return}
 if(a==="report-preset"){
  reportStart=id==="today"?D.today:D.today.slice(0,7)+"-01";
  reportEnd=D.today;await renderState("push",el,true);return;
 }
 if(a==="rejected_preview"){
  const input=pendingImport.rejected;
  const columns=Object.keys(input[0]||{row:null,reason:null});
  const field=value=>{
   let text=String(value??"");
   if(/^[=+@-]/.test(text.trimStart())||/^[\t\r\n]/.test(text))text="'"+text;
   return '"'+text.replaceAll('"','""')+'"';
  };
  const content=columns.join(",")+"\r\n"+input.map(record=>columns.map(key=>field(record[key])).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([content],{type:"text/csv"})), anchor=document.createElement("a");
  anchor.href=url;anchor.download="loopveil-rejected-rows.csv";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  return;
 }
 if(a==="confirm_action"||a==="commit_import"){
  if(busy)return;
  busy=true;el.disabled=true;
  try{
   const action=a==="commit_import"?pendingImport.action:pendingConfirm.action;
   const result=await command(action,a==="commit_import"?{csv:pendingImport.csv,commit:true}:{id:pendingConfirm.id},
    a==="commit_import"?pendingImport.requestId:pendingConfirm.requestId);
   if(action==="sign_out_all"){modal.close();D=null;page="";selected=null;history.replaceState(null,"","/");render();return}
   await load();
   if(result.invite){showInvite(result.invite);return}
   modal.close();render();notify("Saved");
   if(a==="commit_import"&&result.rejected_count)popup("Import complete",detail([["Imported",result.accepted],["Rejected",result.rejected_count]])+
     `<a class="btn" href="/api/import-rejected/${encodeURIComponent(result.id)}">Download rejected rows</a>`);
  }catch(error){const help=$("#action-error");if(help)showError(help,error.message);else notify(error.message)}
  finally{busy=false;el.disabled=false}
  return;
 }
 if(a==="visit"&&page==="overview"){
  try{
   const picker=await api("/api/workspace?view=attendance");
   if(page!=="overview")return;
   D={...D,members:picker.members,terms:picker.terms};
  }catch(error){notify(error.message);return}
 }
 formAction(a,id);
});
function updateNavigationButton(){
 const menu=$(".menu-toggle");
 if(!menu)return;
 const open=$("#sidebar").classList.contains("open");
 menu.setAttribute("aria-expanded",String(desktop.matches?!sidebarCompact:open));
 menu.setAttribute("aria-label",desktop.matches?(sidebarCompact?"Expand sidebar":"Collapse sidebar"):(open?"Close navigation":"Open navigation"));
}
function setMobileNav(open,restoreFocus=true){
 const sidebar=$("#sidebar");
 if(!sidebar)return;
 sidebar.classList.toggle("open",open);
 $(".nav-scrim").hidden=!open;
 $(".content").inert=open;
 $(".topbar .account-controls").inert=open;
 updateNavigationButton();
 if(open)$("#sidebar [aria-current]")?.focus();
 else if(restoreFocus)$(".menu-toggle")?.focus();
}
desktop.addEventListener("change",()=>setMobileNav(false,false));
document.addEventListener("keydown",e=>{
 if(modal.open||!$("#sidebar.open"))return;
 if(e.key==="Escape"){setMobileNav(false);return}
 if(e.key!=="Tab")return;
 const items=[...document.querySelectorAll("#sidebar a, #sidebar button"),$(".menu-toggle")];
 if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
 if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
});
window.addEventListener("popstate",()=>{
 if(D&&location.pathname==="/owner")navigate(location.href,{historyMode:"replace"});
});
document.addEventListener("input",e=>{
 if(e.target.id==="query"){
  search=e.target.value;memberPage=1;directoryRevision++;setHistory("replace");
  clearTimeout(directoryTimer);directoryTimer=setTimeout(refreshDirectory,180);
 }
 if(e.target.id==="attendance-search"){
  attendanceSearch=e.target.value;setHistory("replace");$("#attendance-results").innerHTML=attendanceResults();
 }
 if(e.target.id==="app-access-search"){
  appAccessFilters.q=e.target.value;appAccessFilters.page=1;setHistory("replace");
  clearTimeout(appAccessTimer);appAccessTimer=setTimeout(()=>renderState("replace",null,true),220);
 }
});
async function imageData(field){
 const file=field?.files[0];
 if(!file)return "";
 if(file.size>250000)throw new Error("Choose an image under 250 KB.");
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(new Error("Could not read the image. Choose the file again."));
  reader.readAsDataURL(file);
 });
}
document.addEventListener("change",async e=>{
 const field=e.target;
 if(field.dataset.bulkMember){
  if(field.checked)appAccessSelected.add(field.dataset.bulkMember);
  else appAccessSelected.delete(field.dataset.bulkMember);
  render();return;
 }
 if(field.name==="membership_status"&&page==="reports"){reportMembershipStatus=field.value;renderState();return}
 if(field.id==="member-sort"){memberSort=field.value;memberPage=1;setHistory();await refreshDirectory();return}
 if(field.id==="profile-month"&&field.value){attendanceProfileDay=field.value+"-01";renderState("replace");return}
 if(field.id==="csv-file"&&field.files[0])$("#action-form").csv.value=await field.files[0].text();
});
document.addEventListener("submit",async e=>{
 const form=e.target;
 if(!["report-form","payment-filter","attendance-filter","member-fields","app-access-filter-form"].includes(form.id))return;
 e.preventDefault();
 const values=Object.fromEntries(new FormData(form));
 const error=values.start&&values.end&&values.start>values.end?"Choose an end date on or after the start date.":
  form.id==="attendance-filter"&&values.period==="custom"&&(!values.start||!values.end)?"Choose both dates for a custom period.":"";
 if(error){
  let help=form.querySelector(".filter-error");
  if(!help){help=document.createElement("p");help.className="error filter-error";help.setAttribute("role","alert");form.append(help)}
  showError(help,error);return;
 }
 if(form.id==="app-access-filter-form"){appAccessFilters={...appAccessFilters,...values,page:1};appAccessSelected.clear()}
 if(form.id==="member-fields"){memberFields=values;memberPage=1;renderState();return}
 if(form.id==="report-form"){reportStart=values.start;reportEnd=values.end}
 if(form.id==="payment-filter")paymentFilters=values;
 if(form.id==="attendance-filter")attendanceFilters=values;
 await renderState("push",null,true);
 $("#"+form.id+" button[type=submit]")?.focus({preventScroll:true});
});

async function init(){
 // Remove legacy member-app shell caches on upgrade; staff data is never cached.
 if("serviceWorker" in navigator){try{const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()));if("caches" in window){const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith("loopveil-shell")).map(k=>caches.delete(k)))}}catch{}}
 app.innerHTML='<main class="recovery" id="main-content" tabindex="-1"><p role="status">Loading Loopveil…</p></main>';
 try{const info=await api("/api/health");demoEnabled=info.demo;demoAccounts=info.demo_accounts||{};recoveryEnabled=info.password_recovery;googleAvailable=info.google;autoTrial=info.trial_enabled}catch{}
 if(publicAccountRoutes.has(location.pathname)){login();return}
 const accountRoute=location.pathname==="/account", message=accountRoute?authMessage():"";
 try{
  await enterWorkspace();
  if(accountRoute)await accountForm(message,"methods");
 }catch(error){D=null;render();if(error.status!==401)notify(error.message)}
}
init();
