
const BUILDINGS_ASSET_ID = 2275207;

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  money INTEGER NOT NULL DEFAULT 5000,
  location TEXT NOT NULL DEFAULT 'center',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS accounts (
  username TEXT PRIMARY KEY COLLATE NOCASE,
  player_id TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  item TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS city_actions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`;

const PAGE = String.raw`<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta name="theme-color" content="#101820">
<title>TEL AVIV LIFE</title>
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Widgets/widgets.css">
<script src="https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Cesium.js"></script>
<style>
*{box-sizing:border-box}
html,body,#game{margin:0;width:100%;height:100%;overflow:hidden;background:#101820;font-family:Arial,sans-serif}
#game{position:absolute;inset:0}
#loading{position:absolute;z-index:20;inset:0;background:#101820;color:white;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:25px}
#loading h1{font-size:30px;letter-spacing:2px}
#loading p{color:#b9c5ce}
.spinner{width:45px;height:45px;border:4px solid #52616b;border-top-color:#36c99b;border-radius:50%;animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
#top{position:absolute;z-index:5;top:10px;right:10px;left:10px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}
.panel{background:#101820e8;color:white;border:1px solid #40505c;border-radius:12px;padding:10px;pointer-events:auto}
#stats{font-size:13px;line-height:1.8}
#menu{position:absolute;z-index:6;right:10px;top:115px;width:165px;max-height:65%;overflow:auto}
button{border:0;border-radius:9px;padding:11px;background:#1caa83;color:white;font-weight:bold;cursor:pointer}
button:active{transform:scale(.97)}
.menuButton{width:100%;margin:4px 0;background:#263743;text-align:right}
#controls{position:absolute;z-index:6;bottom:18px;left:18px;display:flex;gap:10px;align-items:end}
#joystick{width:125px;height:125px;border-radius:50%;background:#152630bb;border:2px solid #ffffff77;position:relative;touch-action:none}
#stick{width:45px;height:45px;border-radius:50%;background:#36c99b;position:absolute;left:38px;top:38px;box-shadow:0 2px 12px #000}
#actions{display:flex;flex-direction:column;gap:8px}
#actions button{min-width:95px}
#message{position:absolute;z-index:8;bottom:155px;left:50%;transform:translateX(-50%);background:#101820e8;color:white;padding:12px 18px;border-radius:12px;display:none;text-align:center}
#login{position:absolute;z-index:30;inset:0;background:#101820ee;display:flex;align-items:center;justify-content:center;padding:20px}
#loginBox{background:#1b2a34;color:white;padding:25px;border-radius:16px;width:min(360px,100%);text-align:center}
#loginBox input{width:100%;padding:13px;margin:7px 0;border-radius:8px;border:1px solid #60717d;background:#101820;color:white;font-size:16px}
#loginBox button{width:100%;margin-top:8px}
#loginError{color:#ff9b9b;min-height:22px}
#install{position:absolute;z-index:7;top:75px;left:10px}
.cesium-viewer-bottom{display:none}
@media(max-width:600px){#menu{top:110px;width:125px}#controls{bottom:15px;left:12px}#joystick{width:112px;height:112px}#stick{left:32px;top:32px}#stats{font-size:11px}}
</style>
</head>
<body>
<div id="game"></div>

<div id="loading">
  <div class="spinner"></div>
  <h1>TEL AVIV LIFE</h1>
  <p id="loadingText">מתחבר לעיר תל אביב...</p>
</div>

<div id="login">
 <div id="loginBox">
  <h2>TEL AVIV LIFE</h2>
  <p>החיים שלך מתחילים בתל אביב</p>
  <input id="username" placeholder="שם משתמש" maxlength="20" autocomplete="username">
  <input id="password" type="password" placeholder="סיסמה" maxlength="20" autocomplete="current-password">
  <button onclick="account('login')">כניסה למשחק</button>
  <button onclick="account('register')" style="background:#344b5a">יצירת חשבון חדש</button>
  <p id="loginError"></p>
 </div>
</div>

<div id="top">
 <div class="panel" id="stats">
  <b id="playerName">שחקן</b><br>
  כסף: <span id="money">5,000</span> ₪<br>
  מצב: <span id="status">טוען</span>
 </div>
 <div class="panel">TEL AVIV LIFE</div>
</div>

<button id="install" onclick="installApp()" style="display:none">התקן אפליקציה</button>

<div id="menu" class="panel">
 <button class="menuButton" onclick="goPlace('center')">כיכר העיר</button>
 <button class="menuButton" onclick="goPlace('market')">השוק העירוני</button>
 <button class="menuButton" onclick="goPlace('station')">התחנה המרכזית</button>
 <button class="menuButton" onclick="goPlace('park')">הפארק</button>
 <button class="menuButton" onclick="goPlace('beach')">חוף הים</button>
 <button class="menuButton" onclick="goPlace('bank')">הבנק</button>
 <button class="menuButton" onclick="goPlace('gym')">חדר כושר</button>
 <button class="menuButton" onclick="doAction('work')">עבודה</button>
 <button class="menuButton" onclick="doAction('food')">קניית אוכל</button>
 <button class="menuButton" onclick="doAction('taxi')">הזמנת מונית</button>
 <button class="menuButton" onclick="toggleDriving()">כניסה לרכב</button>
</div>

<div id="controls">
 <div id="joystick"><div id="stick"></div></div>
 <div id="actions">
  <button onclick="jump()">קפיצה</button>
  <button onclick="interact()">פעולה</button>
 </div>
</div>
<div id="message"></div>

<script>
const BUILDINGS_ASSET_ID = 2275207;
let viewer=null, player=null, tileset=null;
let token=localStorage.getItem("tal_token")||"";
let playerData=null;
let moveX=0,moveY=0,heading=0;
let lastFrame=0, driving=false;
let car=null, npcEntities=[];
let deferredInstall=null;
let currentPlace="center";
let lastAction=0;

const places={
 center:[34.7818,32.0853],
 market:[34.7685,32.0667],
 station:[34.7845,32.0545],
 park:[34.775,32.078],
 beach:[34.765,32.075],
 bank:[34.781,32.083],
 gym:[34.779,32.08]
};

function status(t){document.getElementById("status").textContent=t}
function loading(t){document.getElementById("loadingText").textContent=t}
function toast(t){
 const e=document.getElementById("message");
 e.textContent=t;e.style.display="block";
 clearTimeout(window.toastTimer);
 window.toastTimer=setTimeout(()=>e.style.display="none",2800);
}

async function api(path,body){
 const r=await fetch(path,{
  method:body?"POST":"GET",
  headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
  body:body?JSON.stringify(body):undefined
 });
 const d=await r.json();
 if(!r.ok)throw new Error(d.error||"שגיאת שרת");
 return d;
}

async function account(type){
 const username=document.getElementById("username").value.trim();
 const password=document.getElementById("password").value;
 const error=document.getElementById("loginError");
 error.textContent="מתחבר...";
 try{
  const d=await api("/api/"+type,{username,password});
  token=d.token;
  localStorage.setItem("tal_token",token);
  playerData=d.player;
  updateStats();
  document.getElementById("login").style.display="none";
  toast(type==="register"?"החשבון נוצר בהצלחה!":"ברוך הבא!");
 }catch(e){error.textContent=e.message}
}

function updateStats(){
 if(!playerData)return;
 document.getElementById("playerName").textContent=playerData.name;
 document.getElementById("money").textContent=Number(playerData.money).toLocaleString("he-IL");
}

async function loadPlayer(){
 if(!token)return;
 try{
  const d=await api("/api/me");
  playerData=d.player;updateStats();
  document.getElementById("login").style.display="none";
 }catch(e){
  token="";localStorage.removeItem("tal_token");
 }
}

async function start(){
 try{
  loading("בודק חיבור...");
  await loadPlayer();

  viewer=new Cesium.Viewer("game",{
   animation:false,timeline:false,geocoder:false,
   homeButton:false,sceneModePicker:false,
   baseLayerPicker:false,navigationHelpButton:false,
   fullscreenButton:false,infoBox:false,selectionIndicator:false,
   terrainProvider:new Cesium.EllipsoidTerrainProvider(),
   imageryProvider:false,
   requestRenderMode:false
  });

  viewer.scene.globe.show=true;
  viewer.scene.backgroundColor=Cesium.Color.fromCssColorString("#9cc8e8");
  viewer.scene.globe.baseColor=Cesium.Color.fromCssColorString("#b7c6b0");
  viewer.scene.globe.depthTestAgainstTerrain=true;
  viewer.scene.screenSpaceCameraController.minimumZoomDistance=4;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance=1500;
  viewer.scene.screenSpaceCameraController.enableCollisionDetection=true;

  loading("טוען את תל אביב בתלת־ממד...");
  Cesium.Ion.defaultAccessToken=await getCesiumToken();

  tileset=await Cesium.Cesium3DTileset.fromIonAssetId(BUILDINGS_ASSET_ID,{
   maximumScreenSpaceError:16,
   maximumNumberOfLoadedTiles:1500
  });
  viewer.scene.primitives.add(tileset);
  await tileset.readyPromise;

  loading("בונה את עולם המשחק...");
  const startPos=places.center;
  const position=Cesium.Cartesian3.fromDegrees(startPos[0],startPos[1],3);
  player=viewer.entities.add({
   position,
   cylinder:{
    length:1.8,topRadius:0.32,bottomRadius:0.32,
    material:Cesium.Color.fromCssColorString("#18c99b"),
    outline:true,outlineColor:Cesium.Color.WHITE
   }
  });

  car=viewer.entities.add({
   position:Cesium.Cartesian3.fromDegrees(startPos[0]+0.0001,startPos[1],1),
   box:{dimensions:new Cesium.Cartesian3(2,4,1.3),
    material:Cesium.Color.fromCssColorString("#d63b36")}
  });
  car.show=false;

  createNPCs();
  viewer.camera.lookAt(position,new Cesium.HeadingPitchRange(0,-0.55,35));
  viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);

  loading("העיר מוכנה!");
  document.getElementById("loading").style.display="none";
  status("בעיר");
  requestAnimationFrame(gameLoop);
 }catch(e){
  console.error(e);
  loading("לא הצלחנו לטעון את העיר: "+(e.message||e));
  const p=document.querySelector("#loading p");
  p.textContent="בדוק את חיבור האינטרנט ואת הרשאת Cesium. רענן את הדף כדי לנסות שוב.";
  document.querySelector("#loading .spinner").style.display="none";
 }
}

async function getCesiumToken(){
 const r=await fetch("/api/config");
 const d=await r.json();
 if(!d.token)throw new Error("מפתח Cesium לא הוגדר ב-Cloudflare");
 return d.token;
}

function createNPCs(){
 const colors=["#f4bd5d","#d8dce4","#d77a9c","#73a5d8","#e7e0c8"];
 for(let i=0;i<12;i++){
  const lon=34.7818+(Math.random()-.5)*.0015;
  const lat=32.0853+(Math.random()-.5)*.0015;
  const ent=viewer.entities.add({
   position:Cesium.Cartesian3.fromDegrees(lon,lat,1),
   ellipsoid:{radii:new Cesium.Cartesian3(.3,.3,.85),
    material:Cesium.Color.fromCssColorString(colors[i%colors.length])}
  });
  npcEntities.push({entity:ent,lon,lat,dx:(Math.random()-.5)*.0000005,dy:(Math.random()-.5)*.0000005});
 }
}

function gameLoop(now){
 requestAnimationFrame(gameLoop);
 if(!viewer||!player)return;
 const dt=Math.min((now-lastFrame)/1000,.05)||0;
 lastFrame=now;

 if(Math.abs(moveX)+Math.abs(moveY)>.02){
  const speed=driving?.000045:.000014;
  const angle=heading;
  const east=(Math.sin(angle)*moveY+Math.cos(angle)*moveX)*speed*dt*60;
  const north=(Math.cos(angle)*moveY-Math.sin(angle)*moveX)*speed*dt*60;
  const subject=driving?car:player;
  const cart=subject.position.getValue(Cesium.JulianDate.now());
  const carto=Cesium.Cartographic.fromCartesian(cart);
  const lon=Cesium.Math.toDegrees(carto.longitude)+east;
  const lat=Cesium.Math.toDegrees(carto.latitude)+north;

  if(!blocked(lon,lat)){
   subject.position=Cesium.Cartesian3.fromDegrees(lon,lat,driving?1:1);
  }
 }
 moveNPCs(dt);
 const subject=driving?car:player;
 const pos=subject.position.getValue(Cesium.JulianDate.now());
 const carto=Cesium.Cartographic.fromCartesian(pos);
 const destination=Cesium.Cartesian3.fromRadians(carto.longitude,carto.latitude,driving?18:12);
 viewer.camera.lookAt(destination,new Cesium.HeadingPitchRange(heading,-0.42,driving?28:18));
}

function blocked(lon,lat){
 if(!tileset)return false;
 const pos=Cesium.Cartesian3.fromDegrees(lon,lat,1);
 const carto=Cesium.Cartographic.fromCartesian(pos);
 const ray=new Cesium.Ray(pos,new Cesium.Cartesian3(0,0,1));
 const hit=viewer.scene.pickFromRay(ray,[player,car]);
 return !!hit;
}

function moveNPCs(dt){
 for(const n of npcEntities){
  n.lon+=n.dx*dt*60;n.lat+=n.dy*dt*60;
  n.entity.position=Cesium.Cartesian3.fromDegrees(n.lon,n.lat,1);
 }
}

function setMove(x,y){moveX=x;moveY=y}
const joy=document.getElementById("joystick");
const stick=document.getElementById("stick");
let joyActive=false;
function joyMove(e){
 const r=joy.getBoundingClientRect();
 const p=e.touches?e.touches[0]:e;
 let x=p.clientX-(r.left+r.width/2);
 let y=p.clientY-(r.top+r.height/2);
 const max=42,dist=Math.hypot(x,y);
 if(dist>max){x=x/dist*max;y=y/dist*max}
 stick.style.left=(r.width/2-22+x)+"px";
 stick.style.top=(r.height/2-22+y)+"px";
 setMove(x/max,-y/max);
}
function joyEnd(){
 joyActive=false;setMove(0,0);
 stick.style.left="38px";stick.style.top="38px";
}
joy.addEventListener("pointerdown",e=>{joyActive=true;joy.setPointerCapture(e.pointerId);joyMove(e)});
joy.addEventListener("pointermove",e=>{if(joyActive)joyMove(e)});
joy.addEventListener("pointerup",joyEnd);
joy.addEventListener("pointercancel",joyEnd);

document.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if(k==="w"||k==="arrowup")setMove(moveX,1);
 if(k==="s"||k==="arrowdown")setMove(moveX,-1);
 if(k==="a"||k==="arrowleft")setMove(-1,moveY);
 if(k==="d"||k==="arrowright")setMove(1,moveY);
 if(k===" ")jump();
});
document.addEventListener("keyup",e=>{
 const k=e.key.toLowerCase();
 if(["w","s","arrowup","arrowdown"].includes(k))setMove(moveX,0);
 if(["a","d","arrowleft","arrowright"].includes(k))setMove(0,moveY);
});

function jump(){toast("קפיצה!");}

function toggleDriving(){
 driving=!driving;
 car.show=driving;
 player.show=!driving;
 if(driving){
  const p=player.position.getValue(Cesium.JulianDate.now());
  car.position=p;
  toast("נכנסת לרכב");
 }else{
  const p=car.position.getValue(Cesium.JulianDate.now());
  player.position=p;
  toast("יצאת מהרכב");
 }
}

async function goPlace(name){
 const p=places[name];
 if(!p)return;
 currentPlace=name;
 const subject=driving?car:player;
 const destination=Cesium.Cartesian3.fromDegrees(p[0],p[1],1);
 subject.position=destination;
 viewer.camera.flyTo({
  destination:Cesium.Cartesian3.fromDegrees(p[0],p[1],driving?25:18),
  orientation:{heading:heading,pitch:Cesium.Math.toRadians(-35),roll:0},
  duration:2
 });
 toast("מנווט אל "+placeName(name));
 try{await api("/api/location",{location:name})}catch(e){}
}

function placeName(n){
 return {center:"כיכר העיר",market:"השוק העירוני",station:"התחנה המרכזית",park:"הפארק",beach:"חוף הים",bank:"הבנק",gym:"חדר הכושר"}[n]||n;
}

async function doAction(action){
 if(Date.now()-lastAction<1000)return;
 lastAction=Date.now();
 try{
  const d=await api("/api/action",{action});
  playerData=d.player;updateStats();
  toast(d.message);
 }catch(e){toast(e.message)}
}

function interact(){
 if(currentPlace==="market")doAction("food");
 else if(currentPlace==="gym")doAction("gym");
 else if(currentPlace==="bank")toast("הגעת לבנק");
 else toast("אין כרגע פעולה זמינה במקום הזה");
}

window.addEventListener("beforeinstallprompt",e=>{
 e.preventDefault();deferredInstall=e;
 document.getElementById("install").style.display="block";
});
async function installApp(){
 if(!deferredInstall){toast("אפשר להתקין דרך תפריט הדפדפן");return}
 deferredInstall.prompt();
 await deferredInstall.userChoice;
 deferredInstall=null;
}
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(console.error);

start();
</script>
</body>
</html>`;

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: new TextEncoder().encode(salt),
    iterations: 100000,
    hash: "SHA-256"
  }, key, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, "0")).join("");
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: HEADERS });
}

async function initDB(db) {
  await db.exec(SCHEMA);
}

async function getPlayer(request, db) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const session = await db.prepare(
    "SELECT player_id FROM sessions WHERE token = ?"
  ).bind(token).first();
  if (!session) return null;
  return await db.prepare(
    "SELECT id,name,money,location FROM players WHERE id = ?"
  ).bind(session.player_id).first();
}

async function handleAPI(request, env, path) {
  const db = env.DB;
  await initDB(db);

  if (path === "/api/config" && request.method === "GET") {
    if (!env.CESIUM_TOKEN) return json({ error: "CESIUM_TOKEN חסר" }, 500);
    return json({ token: env.CESIUM_TOKEN });
  }

  if (path === "/api/health") {
    return json({ status: "פעיל", project: "TEL AVIV LIFE", database: "מחובר" });
  }

  if (path === "/api/register" || path === "/api/login") {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (username.length < 3 || username.length > 20 ||
        !/^[\p{L}\p{N} ]+$/u.test(username)) {
      return json({ error: "שם המשתמש חייב להכיל 3 עד 20 אותיות, מספרים או רווחים" }, 400);
    }
    if (password.length < 4 || password.length > 20) {
      return json({ error: "הסיסמה חייבת להכיל 4 עד 20 תווים" }, 400);
    }

    if (path === "/api/register") {
      const existing = await db.prepare(
        "SELECT username FROM accounts WHERE username = ?"
      ).bind(username).first();
      if (existing) return json({ error: "שם המשתמש כבר תפוס" }, 409);

      const id = crypto.randomUUID();
      const salt = crypto.randomUUID();
      const passwordHash = await hashPassword(password, salt);
      await db.prepare(
        "INSERT INTO players (id,name,money,location) VALUES (?,?,5000,'center')"
      ).bind(id, username).run();
      await db.prepare(
        "INSERT INTO accounts (username,player_id,password_salt,password_hash) VALUES (?,?,?,?)"
      ).bind(username, id, salt, passwordHash).run();

      const token = crypto.randomUUID();
      await db.prepare("INSERT INTO sessions (token,player_id) VALUES (?,?)")
        .bind(token, id).run();
      const player = await db.prepare(
        "SELECT id,name,money,location FROM players WHERE id=?"
      ).bind(id).first();
      return json({ token, player });
    }

    const account = await db.prepare(
      "SELECT player_id,password_salt,password_hash FROM accounts WHERE username=?"
    ).bind(username).first();
    if (!account) return json({ error: "שם משתמש או סיסמה שגויים" }, 401);
    const check = await hashPassword(password, account.password_salt);
    if (check !== account.password_hash) {
      return json({ error: "שם משתמש או סיסמה שגויים" }, 401);
    }
    const token = crypto.randomUUID();
    await db.prepare("INSERT INTO sessions (token,player_id) VALUES (?,?)")
      .bind(token, account.player_id).run();
    const player = await db.prepare(
      "SELECT id,name,money,location FROM players WHERE id=?"
    ).bind(account.player_id).first();
    return json({ token, player });
  }

  const player = await getPlayer(request, db);
  if (!player) return json({ error: "צריך להתחבר מחדש" }, 401);

  if (path === "/api/me") return json({ player });

  if (path === "/api/location") {
    const body = await request.json();
    const allowed = ["center","market","station","park","beach","bank","gym"];
    if (!allowed.includes(body.location)) return json({ error: "יעד לא תקין" }, 400);
    await db.prepare("UPDATE players SET location=? WHERE id=?")
      .bind(body.location, player.id).run();
    return json({ ok: true });
  }

  if (path === "/api/action") {
    const body = await request.json();
    const action = String(body.action || "");
    let money = player.money;
    let message = "";

    if (action === "work") {
      money += 250;
      message = "עבדת והרווחת 250 ₪";
    } else if (action === "food") {
      if (money < 30) return json({ error: "אין לך מספיק כסף לאוכל" }, 400);
      money -= 30;
      await db.prepare(
        "INSERT INTO inventory (player_id,item,quantity) VALUES (?,'אוכל',1)"
      ).bind(player.id).run();
      message = "קנית אוכל ב-30 ₪";
    } else if (action === "gym") {
      if (money < 50) return json({ error: "אין לך מספיק כסף לאימון" }, 400);
      money -= 50;
      message = "התאמנת בחדר הכושר";
    } else if (action === "taxi") {
      if (money < 40) return json({ error: "אין לך מספיק כסף למונית" }, 400);
      money -= 40;
      message = "הזמנת מונית. 40 ₪ שולמו";
    } else {
      return json({ error: "פעולה לא מוכרת" }, 400);
    }

    await db.prepare("UPDATE players SET money=? WHERE id=?")
      .bind(money, player.id).run();
    await db.prepare("INSERT INTO city_actions (player_id,action) VALUES (?,?)")
      .bind(player.id, action).run();
    return json({
      message,
      player: { ...player, money }
    });
  }

  return json({ error: "כתובת לא נמצאה" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: HEADERS });
    }

    try {
      if (path.startsWith("/api/")) {
        return await handleAPI(request, env, path);
      }

      if (path === "/manifest.webmanifest") {
        return new Response(JSON.stringify({
          name: "TEL AVIV LIFE",
          short_name: "TEL AVIV LIFE",
          start_url: "/",
          display: "standalone",
          background_color: "#101820",
          theme_color: "#101820",
          icons: []
        }), {
          headers: { "Content-Type": "application/manifest+json" }
        });
      }

      if (path === "/sw.js") {
        return new Response(
          "self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});",
          { headers: { "Content-Type": "application/javascript; charset=utf-8" } }
        );
      }

      return new Response(PAGE, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-cache"
        }
      });
    } catch (e) {
      return json({ error: "שגיאת שרת", detail: e.message }, 500);
    }
  }
};
