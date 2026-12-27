const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, name TEXT NOT NULL, money INTEGER NOT NULL DEFAULT 5000, location TEXT NOT NULL DEFAULT 'center', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS accounts (username TEXT PRIMARY KEY COLLATE NOCASE, player_id TEXT NOT NULL, password_salt TEXT NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, player_id TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS inventory (id INTEGER PRIMARY KEY AUTOINCREMENT, player_id TEXT NOT NULL, item TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS city_actions (id INTEGER PRIMARY KEY AUTOINCREMENT, player_id TEXT NOT NULL, action TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP)
`;

const PLACES = ["center","market","station","park","beach","bank","gym","dizengoff","habima","azrieli","jaffa"];
const ACTIONS = {
  work: [250, "עבדת והרווחת 250 ₪"],
  delivery: [400, "המשלוח הגיע! קיבלת 400 ₪"],
  food: [-30, "קנית אוכל ב-30 ₪"],
  gym: [-50, "התאמנת בחדר הכושר"],
  taxi: [-40, "המונית הגיעה. שילמת 40 ₪"]
};

const PAGE = String.raw`<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>TEL AVIV LIFE</title>
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Widgets/widgets.css">
<script src="https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Cesium.js"></script>
<style>
*{box-sizing:border-box}
html,body,#game{margin:0;width:100%;height:100%;overflow:hidden;background:#101820;font-family:Arial,sans-serif;color:#fff}
.panel{position:absolute;z-index:5;background:#101820d9;border:1px solid #ffffff30;border-radius:14px;padding:10px}
#stats{top:10px;right:10px;font-size:13px;line-height:1.7}
#mission{top:10px;left:10px;max-width:45%;font-size:13px;color:#ffd76a}
#menu{top:125px;right:10px;width:140px;max-height:55%;overflow:auto}
button{border:0;border-radius:9px;padding:10px;background:#1caa83;color:#fff;font-weight:bold;cursor:pointer}
#menu button{width:100%;margin:3px 0;background:#263743}
#pad{position:absolute;z-index:6;bottom:30px;left:14px;display:grid;grid-template-columns:repeat(3,58px);gap:6px;direction:ltr}
#pad button{height:52px;font-size:20px;touch-action:none;user-select:none}
#side{position:absolute;z-index:6;bottom:30px;right:14px;display:flex;flex-direction:column;gap:8px}
#message{position:absolute;z-index:8;bottom:200px;left:50%;transform:translateX(-50%);background:#101820ee;padding:12px 18px;border-radius:12px;display:none;text-align:center;white-space:pre-line}
.screen{position:absolute;inset:0;z-index:20;background:#101820ee;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center}
#login{z-index:30}
#login input,#login button{width:min(320px,90vw);padding:13px;margin:5px;border-radius:9px;font-size:16px}
#login input{border:1px solid #60717d;background:#101820;color:#fff}
#loginError{color:#ff9b9b;min-height:22px}
</style>
</head>
<body>
<div id="game"></div>
<div id="loading" class="screen"><h1>TEL AVIV LIFE</h1><p id="loadingText">טוען את העיר...</p></div>
<div id="login" class="screen">
 <h1>TEL AVIV LIFE</h1><p>החיים שלך מתחילים בתל אביב</p>
 <input id="username" placeholder="שם משתמש" maxlength="20" autocomplete="username">
 <input id="password" type="password" placeholder="סיסמה" maxlength="20" autocomplete="current-password">
 <button onclick="account('login')">כניסה למשחק</button>
 <button onclick="account('register')" style="background:#344b5a">יצירת חשבון חדש</button>
 <p id="loginError"></p>
</div>
<div id="stats" class="panel"><b id="playerName">שחקן</b><br>כסף: <span id="money">0</span> ₪<br>שעה: <span id="clock"></span><br>מהירות: <span id="speed">0</span> קמ״ש</div>
<div id="mission" class="panel">לחץ על ״משלוח״ כדי לקבל משימה</div>
<div id="menu" class="panel"></div>
<div id="pad">
 <span></span><button data-k="up">▲</button><span></span>
 <button data-k="left">◀</button><button data-k="down">▼</button><button data-k="right">▶</button>
</div>
<div id="side">
 <button onclick="startDelivery()">משלוח</button>
 <button onclick="toggleDriving()">רכב</button>
 <button onclick="jump()">קפיצה</button>
 <button onclick="nextView()">מצלמה</button>
</div>
<div id="message"></div>
<script>
const places={
 center:[34.7818,32.0853,"כיכר העיר"],market:[34.7685,32.0667,"השוק"],station:[34.7845,32.0545,"התחנה המרכזית"],
 park:[34.775,32.078,"הפארק"],beach:[34.765,32.075,"חוף הים"],bank:[34.781,32.083,"הבנק"],gym:[34.779,32.08,"חדר כושר"],
 dizengoff:[34.7743,32.0778,"דיזנגוף"],habima:[34.7791,32.0731,"כיכר הבימה"],azrieli:[34.7919,32.0745,"עזריאלי"],jaffa:[34.7522,32.0548,"יפו"]
};
const $=id=>document.getElementById(id);
const keys={};
let token="",viewer,player,car,me=null,target=null,marker;
let lon=34.7818,lat=32.0853,ground=20,heading=0,speed=0,driving=false,view=0,jumpV=0,jumpH=0,last=0,frame=0;
const people=[],traffic=[],own=[];
try{token=localStorage.getItem("tal_token")||""}catch(e){}

function toast(t){const e=$("message");e.textContent=t;e.style.display="block";clearTimeout(window.tt);window.tt=setTimeout(()=>e.style.display="none",3500)}
async function api(path,body){
 const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:body?JSON.stringify(body):undefined});
 const d=await r.json();
 if(!r.ok)throw new Error(d.error||"שגיאת שרת");
 return d;
}
function setPlayer(p){
 me=p;$("playerName").textContent=p.name;$("money").textContent=Number(p.money).toLocaleString("he-IL");
 $("login").style.display="none";
}
async function account(type){
 $("loginError").textContent="מתחבר...";
 try{
  const d=await api("/api/"+type,{username:$("username").value.trim(),password:$("password").value});
  token=d.token;try{localStorage.setItem("tal_token",token)}catch(e){}
  setPlayer(d.player);teleport(d.player.location);toast("ברוך הבא!");
 }catch(e){$("loginError").textContent=e.message}
}
async function doAction(action){
 try{const d=await api("/api/action",{action});setPlayer(d.player);toast(d.message)}catch(e){toast(e.message)}
}
function teleport(name){
 const p=places[name];if(!p)return;
 lon=p[0];lat=p[1];speed=0;ground=null;
}
function go(name){teleport(name);toast("הגעת אל "+places[name][2]);api("/api/location",{location:name}).catch(()=>{})}
async function leaders(){
 try{const d=await api("/api/top");toast("העשירים בעיר\n"+d.top.map((p,i)=>(i+1)+". "+p.name+" - "+p.money+" ₪").join("\n"))}catch(e){toast(e.message)}
}
function menuButton(text,fn){const b=document.createElement("button");b.textContent=text;b.onclick=fn;$("menu").appendChild(b)}
menuButton("עבודה",()=>doAction("work"));
menuButton("קניית אוכל",()=>doAction("food"));
menuButton("אימון",()=>doAction("gym"));
menuButton("מונית למרכז",async()=>{await doAction("taxi");go("center")});
menuButton("טבלת מובילים",leaders);
Object.keys(places).forEach(k=>menuButton(places[k][2],()=>go(k)));

function meters(a,b,c,d){return Math.hypot((c-a)*94400,(d-b)*111000)}
function startDelivery(){
 if(target){toast("יש כבר משלוח פעיל");return}
 const near=Object.keys(places).filter(k=>{const m=meters(lon,lat,places[k][0],places[k][1]);return m>250&&m<1500});
 if(!near.length){toast("אין יעד קרוב מכאן, עבור למקום אחר");return}
 const k=near[Math.floor(Math.random()*near.length)];
 target=places[k];marker.show=true;
 marker.position=Cesium.Cartesian3.fromDegrees(target[0],target[1],ground||20);
}
function toggleDriving(){driving=!driving;speed=0;car.show=driving;player.show=!driving}
function jump(){if(!driving&&jumpH===0)jumpV=4.5}
function nextView(){view=(view+1)%3}

const map={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
addEventListener("keydown",e=>{if(e.target.tagName==="INPUT")return;const k=map[e.key.toLowerCase()];if(k)keys[k]=true;if(e.key===" ")jump()});
addEventListener("keyup",e=>{const k=map[e.key.toLowerCase()];if(k)keys[k]=false});
document.querySelectorAll("#pad button").forEach(b=>{
 const k=b.dataset.k;
 b.onpointerdown=e=>{e.preventDefault();keys[k]=true};
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=false;
});

function add(options){const e=viewer.entities.add(options);own.push(e);return e}
function color(c){return Cesium.Color.fromCssColorString(c)}
function sample(x,y){
 if(!viewer.scene.sampleHeightSupported)return undefined;
 return viewer.scene.sampleHeight(Cesium.Cartographic.fromDegrees(x,y),own);
}
function createWorld(){
 player=add({cylinder:{length:1.8,topRadius:.3,bottomRadius:.35,material:color("#1d4ed8")}});
 car=add({show:false,box:{dimensions:new Cesium.Cartesian3(2,4.4,1.4),material:color("#c62828"),outline:true,outlineColor:Cesium.Color.BLACK}});
 marker=add({show:false,cylinder:{length:60,topRadius:3,bottomRadius:3,material:Cesium.Color.GOLD.withAlpha(.45)}});
 const shirts=["#f5f5f5","#222831","#73808c","#2f4858","#8d6e63"];
 for(let i=0;i<14;i++)people.push({e:add({cylinder:{length:1.7,topRadius:.22,bottomRadius:.3,material:color(shirts[i%5])}}),x:(Math.random()-.5)*60,y:(Math.random()-.5)*60,a:Math.random()*6.28});
 const paints=["#eceff1","#263238","#fbc02d","#1565c0"];
 for(let i=0;i<6;i++)traffic.push({e:add({box:{dimensions:new Cesium.Cartesian3(1.9,4.2,1.3),material:color(paints[i%4])}}),d:i*30,side:i%2?1:-1});
}
function place(e,x,y,h,a){
 const p=Cesium.Cartesian3.fromDegrees(x,y,h);
 e.position=p;
 if(a!==undefined)e.orientation=Cesium.Transforms.headingPitchRollQuaternion(p,new Cesium.HeadingPitchRoll(a,0,0));
}
function loop(now){
 requestAnimationFrame(loop);
 const dt=Math.min((now-last)/1000,.05)||0;last=now;frame++;
 const max=driving?14:4;
 const want=keys.up?max:keys.down?-max/2:0;
 speed+=(want-speed)*Math.min(dt*(driving?1.5:8),1);
 heading+=((keys.right?1:0)-(keys.left?1:0))*dt*1.8;
 if(ground===null){
  const h=sample(lon,lat);
  if(h!==undefined)ground=h;
 }else if(Math.abs(speed)>.1){
  const x=lon+Math.sin(heading)*speed*dt/94400, y=lat+Math.cos(heading)*speed*dt/111000;
  const h=sample(x,y);
  if(h===undefined||h-ground<1.2){lon=x;lat=y;if(h!==undefined)ground=h}else speed=0;
 }
 const g=ground===null?20:ground;
 jumpV-=12*dt;jumpH=Math.max(0,jumpH+jumpV*dt);if(jumpH===0)jumpV=0;
 place(player,lon,lat,g+.9+jumpH);
 place(car,lon,lat,g+.8,heading);
 for(const n of people){
  n.a+=(Math.random()-.5)*dt*2;n.x+=Math.sin(n.a)*dt;n.y+=Math.cos(n.a)*dt;
  if(Math.hypot(n.x,n.y)>40)n.a+=3.14;
  place(n.e,lon+n.x/94400,lat+n.y/111000,g+.85);
 }
 for(const t of traffic){
  t.d=(t.d+dt*9)%180;
  place(t.e,lon+t.side*9/94400,lat+t.side*(t.d-90)/111000,g+.7,t.side>0?0:3.14);
 }
 viewer.camera.lookAt(Cesium.Cartesian3.fromDegrees(lon,lat,g+1.5),new Cesium.HeadingPitchRange(heading,[-.25,-.55,-1.2][view],[12,45,180][view]));
 if(frame%15===0){
  $("speed").textContent=Math.round(Math.abs(speed)*3.6);
  $("clock").textContent=new Date().toLocaleTimeString("he-IL",{timeZone:"Asia/Jerusalem",hour:"2-digit",minute:"2-digit"});
  if(target){
   const m=meters(lon,lat,target[0],target[1]);
   const deg=Math.atan2((target[0]-lon)*94400,(target[1]-lat)*111000)-heading;
   const turn=Math.atan2(Math.sin(deg),Math.cos(deg));
   $("mission").textContent="משלוח אל "+target[2]+": "+Math.round(m)+" מ׳ "+(Math.abs(turn)<.4?"ישר":turn>0?"פנה ימינה":"פנה שמאלה");
   if(m<25&&me){target=null;marker.show=false;$("mission").textContent="אפשר לקבל משלוח נוסף";doAction("delivery")}
  }
 }
}
async function start(){
 try{
  if(token){
   try{const d=await api("/api/me");setPlayer(d.player);teleport(d.player.location)}
   catch(e){token=""}
  }
  const cfg=await api("/api/config");
  Cesium.Ion.defaultAccessToken=cfg.token;
  viewer=new Cesium.Viewer("game",{animation:false,timeline:false,geocoder:false,homeButton:false,sceneModePicker:false,baseLayerPicker:false,navigationHelpButton:false,fullscreenButton:false,infoBox:false,selectionIndicator:false,baseLayer:false,shouldAnimate:true});
  viewer.scene.globe.show=false;
  viewer.scene.skyAtmosphere.show=true;
  viewer.scene.screenSpaceCameraController.enableInputs=false;
  viewer.scene.primitives.add(await Cesium.Cesium3DTileset.fromIonAssetId(2275207,{maximumScreenSpaceError:12}));
  createWorld();
  $("loading").style.display="none";
  requestAnimationFrame(loop);
 }catch(e){console.error(e);$("loadingText").textContent="לא הצלחנו לטעון את העיר: "+e.message}
}
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(console.error);
start();
</script>
</body>
</html>`;

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, "0")).join("");
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: HEADERS });
}

async function initDB(db) {
  const statements = SCHEMA.split(";").map(s => s.trim()).filter(Boolean);
  await db.batch(statements.map(s => db.prepare(s)));
}

const getById = (db, id) =>
  db.prepare("SELECT id,name,money,location FROM players WHERE id=?").bind(id).first();

async function newSession(db, playerId) {
  const token = crypto.randomUUID();
  await db.prepare("INSERT INTO sessions (token,player_id) VALUES (?,?)").bind(token, playerId).run();
  return json({ token, player: await getById(db, playerId) });
}

async function handleAPI(request, env, path) {
  if (path === "/api/config") {
    if (!env.CESIUM_TOKEN) return json({ error: "CESIUM_TOKEN חסר" }, 500);
    return json({ token: env.CESIUM_TOKEN });
  }

  const db = env.DB;
  await initDB(db);
  if (path === "/api/health") return json({ status: "פעיל", database: "מחובר" });

  if (path === "/api/register" || path === "/api/login") {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    if (username.length < 3 || username.length > 20 || !/^[\p{L}\p{N} ]+$/u.test(username))
      return json({ error: "שם המשתמש חייב להכיל 3 עד 20 אותיות, מספרים או רווחים" }, 400);
    if (password.length < 4 || password.length > 20)
      return json({ error: "הסיסמה חייבת להכיל 4 עד 20 תווים" }, 400);

    const account = await db.prepare(
      "SELECT player_id,password_salt,password_hash FROM accounts WHERE username=?").bind(username).first();

    if (path === "/api/register") {
      if (account) return json({ error: "שם המשתמש כבר תפוס" }, 409);
      const id = crypto.randomUUID();
      const salt = crypto.randomUUID();
      const hash = await hashPassword(password, salt);
      await db.batch([
        db.prepare("INSERT INTO players (id,name,money,location) VALUES (?,?,5000,'center')").bind(id, username),
        db.prepare("INSERT INTO accounts (username,player_id,password_salt,password_hash) VALUES (?,?,?,?)").bind(username, id, salt, hash)
      ]);
      return newSession(db, id);
    }

    if (!account || await hashPassword(password, account.password_salt) !== account.password_hash)
      return json({ error: "שם משתמש או סיסמה שגויים" }, 401);
    return newSession(db, account.player_id);
  }

  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const session = token && await db.prepare("SELECT player_id FROM sessions WHERE token=?").bind(token).first();
  const player = session && await getById(db, session.player_id);
  if (!player) return json({ error: "צריך להתחבר מחדש" }, 401);

  if (path === "/api/me") return json({ player });

  if (path === "/api/top") {
    const { results } = await db.prepare("SELECT name,money FROM players ORDER BY money DESC LIMIT 5").all();
    return json({ top: results });
  }

  if (path === "/api/location") {
    const { location } = await request.json();
    if (!PLACES.includes(location)) return json({ error: "יעד לא תקין" }, 400);
    await db.prepare("UPDATE players SET location=? WHERE id=?").bind(location, player.id).run();
    return json({ ok: true });
  }

  if (path === "/api/action") {
    const { action } = await request.json();
    if (!Object.hasOwn(ACTIONS, action)) return json({ error: "פעולה לא מוכרת" }, 400);
    const [amount, message] = ACTIONS[action];
    if (amount > 0) {
      const recent = await db.prepare(
        "SELECT id FROM city_actions WHERE player_id=? AND action=? AND created_at > datetime('now','-30 seconds')"
      ).bind(player.id, action).first();
      if (recent) return json({ error: "צריך לחכות חצי דקה" }, 429);
    }
    const update = await db.prepare("UPDATE players SET money=money+? WHERE id=? AND money+?>=0")
      .bind(amount, player.id, amount).run();
    if (!update.meta.changes) return json({ error: "אין לך מספיק כסף" }, 400);
    await db.prepare("INSERT INTO city_actions (player_id,action) VALUES (?,?)").bind(player.id, action).run();
    if (action === "food")
      await db.prepare("INSERT INTO inventory (player_id,item,quantity) VALUES (?,'אוכל',1)").bind(player.id).run();
    return json({ message, player: await getById(db, player.id) });
  }

  return json({ error: "כתובת לא נמצאה" }, 404);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method === "OPTIONS") return new Response(null, { headers: HEADERS });
    try {
      if (path.startsWith("/api/")) return await handleAPI(request, env, path);
      if (path === "/manifest.webmanifest")
        return new Response(JSON.stringify({ name: "TEL AVIV LIFE", short_name: "TEL AVIV LIFE", start_url: "/", display: "standalone", background_color: "#101820", theme_color: "#101820", icons: [] }),
          { headers: { "Content-Type": "application/manifest+json" } });
      if (path === "/sw.js")
        return new Response("self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));",
          { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      return new Response(PAGE, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
    } catch (e) {
      console.error(e);
      return json({ error: "שגיאת שרת", detail: e.message }, 500);
    }
  }
};
