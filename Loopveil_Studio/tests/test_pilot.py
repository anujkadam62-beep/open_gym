"""End-to-end HTTP regression checks with an isolated temporary database.
Run: python tests/test_pilot.py
"""
import tempfile, pathlib, sys, threading, urllib.request, urllib.error, http.cookiejar, json, uuid
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[2]/"loopveil-backend"))
import server as S
S.DB=pathlib.Path(tempfile.mkdtemp())/"test.sqlite"
S.init();S.demo()
httpd=S.ThreadingHTTPServer(("127.0.0.1",0),S.Handler)
threading.Thread(target=httpd.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{httpd.server_port}"
passed=[]
class Client:
    def __init__(self,email=None):
        self.cookies=http.cookiejar.CookieJar()
        self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.cookies))
        if email:self.post("/api/login",{"email":email,"password":"DemoPass!2026"})
    def req(self,path,body=None,status=200):
        hdrs={} if body is None else {"Content-Type":"application/json"}
        if body is not None:
            csrf=next((c.value for c in self.cookies if c.name=="lv_csrf"),"")
            if csrf:hdrs["X-CSRF-Token"]=csrf
        q=urllib.request.Request(base+path,data=None if body is None else json.dumps(body).encode(),headers=hdrs)
        try:
            with self.opener.open(q,timeout=10) as r: code=r.status; result=json.load(r)
        except urllib.error.HTTPError as e:code=e.code;result=json.load(e)
        assert code==status,(path,body,code,result,status)
        return result
    def post(self,path,data,status=200):return self.req(path,data,status)
    def data(self):return self.req("/api/data")
    def action(self,a,data,status=200,req=None):return self.post("/api/action",{"action":a,"data":data,"request_id":req or uuid.uuid4().hex},status)
def ok(name):passed.append(name);print("PASS",name)
try:
    Client().req("/api/data",status=401)
    owner=Client("owner@loopveil.demo");desk=Client("desk@loopveil.demo")
    o=owner.data();g=o["gym"]["id"]
    assert desk.data()["user"]["role"]=="reception"
    with S.connect() as c:
        assert {r["role"] for r in S.rows(c,"SELECT role FROM users")}=={"owner","reception"}
        for role in ("admin","trainer","member"):
            legacy=S.useradd(c,role,role,role+"@loopveil.demo","DemoPass!2026",None if role=="admin" else g)
            token="old-session-"+role
            S.insert(c,"sessions",token=S.digest(token),user_id=legacy,expires=int(S.time.time())+86400)
            request=urllib.request.Request(base+"/api/data",headers={"Cookie":"lv_auth="+token})
            try:
                urllib.request.urlopen(request,timeout=3);raise AssertionError("Legacy session accepted")
            except urllib.error.HTTPError as e:assert e.code==401
        legacy_invite=S.invitation(c,g,"trainer","Legacy trainer","legacy@example.test")
    for role in ("admin","trainer","member"):
        Client().post("/api/login",{"email":role+"@loopveil.demo","password":"DemoPass!2026"},401)
    Client().post("/api/join",{"code":legacy_invite,"password":"TestPass!2026"},400)
    for path in ("/admin","/member"):
        Client().req(path,status=404)
    assert not any(k in o for k in ("leads","templates","assignments","workouts","gyms"))
    assert all(r["role"] in ("owner","reception") for r in owner.data()["staff"])
    for a in ("lead","convert","template","assign","member_invite","gym_create","assign_trainer"):
        owner.action(a,{},403)
    owner.action("staff_invite",{"role":"trainer","name":"Trainer","email":"x@example.test"},400)
    ok("staff-only accounts, old sessions, URLs and removed actions blocked")
    with S.connect() as c:
        other_id=S.gymadd(c,{"name":"Other Gym","trial_days":14})
        S.useradd(c,"owner","Other Owner","other@example.test","DemoPass!2026",other_id)
    other=Client("other@example.test")
    oid=other.action("member_add",{"name":"Other Member","phone":"1234567890"})["id"]
    owner.action("member_edit",{"id":oid,"name":"Bad","phone":"1234567890"},404)
    assert not any(x["id"]==oid for x in owner.data()["members"])
    ok("cross-gym isolation")
    code=owner.action("staff_invite",{"role":"reception","name":"New Desk","email":"staff@example.test"})["invite"]
    fresh=Client();fresh.post("/api/join",{"code":code,"password":"TestPass!2026"})
    assert fresh.data()["user"]["role"]=="reception"
    Client().post("/api/join",{"code":code,"password":"TestPass!2026"},400)
    desk.action("staff_invite",{"role":"reception","name":"Blocked","email":"bad@example.test"},403)
    owner.action("revoke",{"id":fresh.data()["user"]["id"]})
    fresh.req("/api/data",status=401)
    ok("front desk invitation, single-use code, owner-only revocation")
    mid=desk.action("member_add",{"name":"Test Member","phone":"9898989898"})["id"]
    desk.action("plan",{"name":"Blocked","days":30,"fee":10,"active":1},403)
    desk.action("member_add",{"name":"Duplicate","phone":"9898989898"},409)
    ok("member registration and staff permissions")
    owner.action("plan",{"name":"Test plan","days":30,"fee":"3000","active":1})
    pid=next(p["id"] for p in owner.data()["plans"] if p["name"]=="Test plan")
    term=desk.action("term",{"member_id":mid,"plan_id":pid,"start":o["today"],"fee":3000})
    assert term["end"]==S.add_days(o["today"],29)
    desk.action("term",{"member_id":mid,"plan_id":pid,"start":o["today"],"fee":3000},409)
    r=uuid.uuid4().hex
    body={"term_id":term["id"],"amount":1000,"method":"UPI","day":o["today"]}
    desk.action("payment",body,req=r);desk.action("payment",body,req=r)
    rec=[p for p in owner.data()["payments"] if p["term_id"]==term["id"]]
    assert len(rec)==1 and rec[0]["amount"]==100000
    desk.action("payment",{**body,"amount":3000},409)
    desk.action("reverse",{"id":rec[0]["id"],"reason":"Test"},403)
    owner.action("reverse",{"id":rec[0]["id"],"reason":"Test correction"})
    owner.action("reverse",{"id":rec[0]["id"],"reason":"Duplicate"},409)
    early=desk.action("term",{"member_id":mid,"plan_id":pid,"start":S.add_days(term["end"],1),"fee":3000})
    assert early["end"]==S.add_days(term["end"],30)
    ok("inclusive dates, overlapping renewal rejected, partial payment, retry, reversal permissions")
    desk.action("visit",{"member_id":mid});desk.action("visit",{"member_id":mid},409)
    assert len([v for v in owner.data()["visits"] if v["member_id"]==mid])==1
    ok("attendance recorded once per day")
    data={"csv":"name,phone,email\nTest Member,9898989898,\nCSV Member,9876543210,\n"}
    prev=owner.action("import_members",data)
    assert prev["accepted"]==1 and prev["rejected_count"]==1
    assert not any(m["name"]=="CSV Member" for m in owner.data()["members"])
    owner.action("import_members",{**data,"commit":True})
    assert any(m["name"]=="CSV Member" for m in owner.data()["members"])
    ok("CSV preview and confirmed import")
    desk.action("contact",{"member_id":mid,"outcome":"Called","next_day":o["today"]})
    assert any(c["member_id"]==mid for c in owner.data()["contacts"])
    ok("renewal contact records")
    with S.connect() as c:S.update(c,"gyms",g,enabled=0)
    assert not owner.data()["crm"] and owner.data()["members"]
    assert not desk.data()["crm"] and "members" not in desk.data()
    desk.action("visit",{"member_id":mid},403)
    owner.action("member_add",{"name":"Blocked","phone":"1111111111"},403)
    ok("subscription gating and retained owner export")
    print(f"\\n{len(passed)} scenario groups passed.")
finally:
    httpd.shutdown();httpd.server_close()
