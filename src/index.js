
const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const PAGE = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>TEL AVIV LIFE</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#91b8cf;font-family:Arial,sans-serif;color:#172033}
#game{position:fixed;inset:0}
canvas{display:block}
#auth{position:fixed;inset:0;z-index:10;background:linear-gradient(#153a55,#75a9b8);display:flex;align-items:center;justify-content:center;padding:20px}
.panel{background:white;border-radius:18px;padding:25px;width:min(390px,100%);box-shadow:0 12px 40px #0004}
h1{margin-top:0;text-align:center}
input,button{width:100%;padding:13px;margin:6px 0;border:0;border-radius:9px;font-size:16px}
input{border:1px solid #ccd5df}
button{background:#1769d2;color:white;font-weight:bold;cursor:pointer}
button.secondary{background:#475569}
.hidden{display:none!important}
#message{color:#b42318;min-height:22px;font-size:14px}
#top{position:fixed;top:12px;right:12px;left:12px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}
.pill{background:#102c40df;color:white;padding:10px 14px;border-radius:12px;font-size:14px}
#menuButton{pointer-events:auto;width:auto;margin:0}
#side{position:fixed;top:0;right:0;height:100%;width:270px;max-width:85vw;background:#102c40f2;color:white;padding:20px;z-index:5;transform:translateX(105%);transition:.25s;overflow:auto}
#side.open{transform:translateX(0)}
#side h2{margin-top:45px}
#side button{margin:5px 0}
#close{background:#475569}
#help{position:fixed;bottom:12px;right:12px;background:#102c40dd;color:white;padding:10px 14px;border-radius:12px;font-size:13px}
#joystick{position:fixed;bottom:24px;left:24px;width:130px;height:130px;border-radius:50%;background:#102c4066;border:2px solid #ffffff88;touch-action:none}
#stick{position:absolute;width:48px;height:48px;left:39px;top:39px;border-radius:50%;background:#fff;border:3px solid #2563eb}
#ride{position:fixed;bottom:35px;left:175px;width:115px;height:55px;border-radius:14px}
#target{position:fixed;top:65px;left:12px;background:#102c40dd;color:white;padding:9px 12px;border-radius:10px}
#toast{position:fixed;bottom:15px;left:50%;transform:translateX(-50%);background:#102c40ee;color:white;padding:12px 18px;border-radius:12px;display:none;z-index:20}
@media(max-width:600px){
 #help{display:none}
 #top{top:7px;right:7px;left:7px}
 .pill{font-size:12px;padding:8px}
}
</style>
</head>
<body>
<div id="game"></div>

<div id="auth">
 <div class="panel">
  <h1>🏙️ TEL AVIV LIFE</h1>
  <p style="text-align:center">העיר שלך. החיים שלך.</p>
  <div id="register">
   <input id="regName" maxlength="20" placeholder="שם משתמש">
   <input id="regPass" type="password" maxlength="20" placeholder="סיסמה (4 עד 20 תווים)">
   <input id="regPass2" type="password" maxlength="20" placeholder="אימות סיסמה">
   <button id="registerBtn">יצירת חשבון וכניסה לעיר</button>
   <button class="secondary" id="showLogin">כבר יש לי חשבון</button>
  </div>
  <div id="login" class="hidden">
   <input id="loginName" maxlength="20" placeholder="שם משתמש">
   <input id="loginPass" type="password" placeholder="סיסמה">
   <button id="loginBtn">כניסה לעיר</button>
   <button class="secondary" id="showRegister">חזרה להרשמה</button>
  </div>
  <div id="message"></div>
 </div>
</div>

<div id="top" class="hidden">
 <div class="pill">👤 <span id="playerName"></span></div>
 <div class="pill">💰 <span id="money">5000</span> ₪</div>
 <button id="menuButton">☰ תפריט</button>
</div>

<div id="side">
 <button id="close">סגירת התפריט ✕</button>
 <h2>העיר שלי</h2>
 <p>ברוך הבא לעיר שלך!</p>
 <button id="homeBtn">🏠 הבית שלי</button>
 <button id="shopBtn">🛒 חנות</button>
 <button id="workBtn">💼 עבודה</button>
 <button id="mapBtn">🗺️ מרכז העיר</button>
 <button id="rideBtn">🛴 קורקינט</button>
 <hr>
 <p>החשבון שלי</p>
 <button id="logoutBtn" class="secondary">יציאה מהחשבון</button>
</div>

<div id="target" class="hidden">יעד: <span id="targetName">מרכז העיר</span></div>
<div id="joystick" class="hidden"><div id="stick"></div></div>
<button id="ride" class="hidden">🛴 קורקינט</button>
<div id="help" class="hidden">WASD או החצים לתנועה · גרירת העכבר לסיבוב המצלמה</div>
<div id="toast"></div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

let token=localStorage.getItem("telaviv_token")||"";
let player=null;
let money=5000;
let riding=false;
let scene,camera,renderer,character,scooter;
let angle=0;
let moveX=0,moveZ=0;
let lastTime=0;
let destination=null;

const $=id=>document.getElementById(id);

function message(t){$("message").textContent=t}

function toast(t){
 $("toast").textContent=t;
 $("toast").style.display="block";
 clearTimeout(toast.timer);
 toast.timer=setTimeout(()=>$("toast").style.display="none",2400);
}

async function api(path,method="GET",data=null){
 const options={method,headers:{"Content-Type":"application/json"}};
 if(token)options.headers.Authorization="Bearer "+token;
 if(data)options.body=JSON.stringify(data);
 const response=await fetch("/api/"+path,options);
 let result;
 try{result=await response.json()}
 catch(e){throw Error("השרת החזיר תשובה לא תקינה")}
 if(!response.ok)
  throw Error(result.details?result.error+" – "+result.details:result.error||"שגיאה");
 return result;
}

function showLogin(){
 $("register").classList.add("hidden");
 $("login").classList.remove("hidden");
 message("");
}

function showRegister(){
 $("login").classList.add("hidden");
 $("register").classList.remove("hidden");
 message("");
}

$("showLogin").onclick=showLogin;
$("showRegister").onclick=showRegister;

async function register(){
 const name=$("regName").value.trim();
 const password=$("regPass").value;

 if(!/^[\\p{L}\\p{N} _-]{3,20}$/u.test(name)){
  message("שם המשתמש חייב להכיל 3 עד 20 תווים");
  return;
 }
 if(password.length<4||password.length>20){
  message("הסיסמה חייבת להכיל 4 עד 20 תווים");
  return;
 }
 if(password!==$("regPass2").value){
  message("הסיסמאות אינן זהות");
  return;
 }

 try{
  const r=await api("register","POST",{name,password});
  token=r.token;
  localStorage.setItem("telaviv_token",token);
  await enterGame();
 }catch(e){message(e.message)}
}

async function login(){
 try{
  const r=await api("login","POST",{
   name:$("loginName").value.trim(),
   password:$("loginPass").value
  });
  token=r.token;
  localStorage.setItem("telaviv_token",token);
  await enterGame();
 }catch(e){message(e.message)}
}

$("registerBtn").onclick=register;
$("loginBtn").onclick=login;

async function enterGame(){
 try{
  const r=await api("me");
  player=r.player;
  money=player.money;
  $("playerName").textContent=player.name;
  $("money").textContent=money;
  $("auth").classList.add("hidden");
  ["top","joystick","ride","help","target"].forEach(id=>
   $(id).classList.remove("hidden")
  );
  startWorld();
 }catch(e){
  token="";
  localStorage.removeItem("telaviv_token");
  $("auth").classList.remove("hidden");
  message("לא הצלחנו לטעון את החשבון. נסה להתחבר מחדש.");
 }
}

async function logout(){
 try{await api("logout","POST",{})}catch(e){}
 token="";
 localStorage.removeItem("telaviv_token");
 location.reload();
}

$("logoutBtn").onclick=logout;
$("menuButton").onclick=()=>$("side").classList.add("open");
$("close").onclick=()=>$("side").classList.remove("open");

async function action(type){
 try{
  const r=await api("action","POST",{type});
  if(r.money!==undefined){
   money=r.money;
   $("money").textContent=money;
  }
  toast(r.message);
 }catch(e){toast(e.message)}
}

$("workBtn").onclick=()=>action("work");
$("shopBtn").onclick=()=>action("buy_food");

$("homeBtn").onclick=()=>{
 $("side").classList.remove("open");
 goTo(0,0,"הבית שלי");
};

$("mapBtn").onclick=()=>{
 $("side").classList.remove("open");
 goTo(0,0,"מרכז העיר");
};

$("rideBtn").onclick=toggleRide;
$("ride").onclick=toggleRide;

function material(color){
 return new THREE.MeshStandardMaterial({color,roughness:.85});
}

function box(w,h,d,color,x,y,z){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));
 mesh.position.set(x,y,z);
 mesh.castShadow=true;
 mesh.receiveShadow=true;
 scene.add(mesh);
 return mesh;
}

function cylinder(radius,height,color,x,y,z){
 const mesh=new THREE.Mesh(
  new THREE.CylinderGeometry(radius,radius,height,12),
  material(color)
 );
 mesh.position.set(x,y,z);
 mesh.castShadow=true;
 scene.add(mesh);
 return mesh;
}

function makeTree(x,z){
 cylinder(.18,2.1,0x765036,x,1,z);
 const leaves=new THREE.Mesh(
  new THREE.SphereGeometry(1.15,10,8),
  material(0x32834b)
 );
 leaves.position.set(x,2.5,z);
 leaves.castShadow=true;
 scene.add(leaves);
}

function makeBuilding(x,z,w,d,h,color,name){
 box(w,h,d,color,x,h/2,z);
 box(w+.12,.2,d+.12,0xe4d8bd,x,h+.1,z);

 for(let y=1.3;y<h-.5;y+=1.5){
  for(let xx=-w/2+.7;xx<w/2-.3;xx+=1.5){
   box(.65,.65,.08,0x8dc6d8,x+xx,y,z-d/2-.05);
  }
 }

 if(name){
  box(w*.7,.55,.12,0xf5e7bd,x,h*.55,z-d/2-.12);
 }
}

function makeCity(){
 scene.background=new THREE.Color(0x91c3dc);
 scene.fog=new THREE.Fog(0x91c3dc,45,125);

 const hemi=new THREE.HemisphereLight(0xffffff,0x637a59,2.1);
 scene.add(hemi);

 const sun=new THREE.DirectionalLight(0xffffff,2.2);
 sun.position.set(-25,45,25);
 sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);
 scene.add(sun);

 const ground=new THREE.Mesh(
  new THREE.PlaneGeometry(180,180),
  material(0x78a66b)
 );
 ground.rotation.x=-Math.PI/2;
 ground.receiveShadow=true;
 scene.add(ground);

 // כבישים ומדרכות
 for(let n=-2;n<=2;n++){
  const p=n*18;
  box(8,.08,180,0x343a40,p,.04,0);
  box(180,.08,8,0x343a40,0,.04,p);
  box(2,.12,180,0xc8c5b9,p-5,.06,0);
  box(2,.12,180,0xc8c5b9,p+5,.06,0);
  box(180,.12,2,0xc8c5b9,0,.06,p-5);
  box(180,.12,2,0xc8c5b9,0,.06,p+5);

  for(let t=-80;t<80;t+=12){
   box(.18,.04,4,0xf2e9c9,p,.11,t);
   box(4,.04,.18,0xf2e9c9,t,.11,p);
  }
 }

 // בניינים
 const colors=[
  0xd8c5a6,0xe8e0d0,0xc6d3d7,
  0xd7bda2,0xe5d5bb,0xbfc9c4
 ];
 let index=0;

 for(let x=-72;x<=72;x+=18){
  for(let z=-72;z<=72;z+=18){
   if(Math.abs(x)<12&&Math.abs(z)<12)continue;
   const h=7+(index%4)*3;
   makeBuilding(
    x+6,z+6,7,7,h,
    colors[index%colors.length],
    index%5===0?"חנות":index%5===1?"מגורים":""
   );
   if(index%2===0)makeTree(x-3,z+2);
   index++;
  }
 }

 // כיכר מרכזית
 box(15,.15,15,0xd8c9a9,0,.1,0);
 cylinder(3,.35,0x4b9fc0,0,.3,0);
 cylinder(.25,4,0xdddddd,0,2.3,0);

 const water=new THREE.Mesh(
  new THREE.CylinderGeometry(2.5,2.5,.1,24),
  material(0x4ca9ce)
 );
 water.position.set(0,.55,0);
 scene.add(water);

 makeBuilding(12,0,7,8,8,0xe7d6b7,"המכולת");
 makeBuilding(-12,0,7,8,8,0xd7c7ae,"בית קפה");
 makeBuilding(0,18,8,7,9,0xc9d8d1,"המרכז המסחרי");
}

function makeCharacter(){
 const group=new THREE.Group();

 const body=new THREE.Mesh(
  new THREE.CapsuleGeometry(.42,.9,4,8),
  material(0x2456a6)
 );
 body.position.y=1.25;
 body.castShadow=true;
 group.add(body);

 const head=new THREE.Mesh(
  new THREE.SphereGeometry(.32,12,10),
  material(0xe4b98d)
 );
 head.position.y=2.15;
 head.castShadow=true;
 group.add(head);

 const legs=new THREE.Mesh(
  new THREE.BoxGeometry(.65,.65,.35),
  material(0x26384d)
 );
 legs.position.set(0,.42,0);
 group.add(legs);

 group.position.set(0,0,4);
 scene.add(group);
 return group;
}

function makeScooter(){
 const g=new THREE.Group();
 const wheelMat=material(0x202020);

 for(const z of [-.7,.7]){
  const wheel=new THREE.Mesh(
   new THREE.TorusGeometry(.25,.08,8,16),
   wheelMat
  );
  wheel.rotation.y=Math.PI/2;
  wheel.position.set(0,.28,z);
  g.add(wheel);
 }

 const deck=new THREE.Mesh(
  new THREE.BoxGeometry(.25,.12,1.4),
  material(0x222a32)
 );
 deck.position.set(0,.55,0);
 g.add(deck);

 const stem=new THREE.Mesh(
  new THREE.BoxGeometry(.09,1.15,.09),
  material(0x999999)
 );
 stem.position.set(0,1.1,-.55);
 stem.rotation.x=-.12;
 g.add(stem);

 const handle=new THREE.Mesh(
  new THREE.BoxGeometry(.85,.08,.08),
  material(0x222222)
 );
 handle.position.set(0,1.65,-.55);
 g.add(handle);

 g.visible=false;
 scene.add(g);
 return g;
}

function startWorld(){
 const root=$("game");
 root.innerHTML="";

 scene=new THREE.Scene();
 camera=new THREE.PerspectiveCamera(
  65,innerWidth/innerHeight,.1,250
 );

 renderer=new THREE.WebGLRenderer({antialias:true});
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 root.appendChild(renderer.domElement);

 makeCity();
 character=makeCharacter();
 scooter=makeScooter();

 camera.position.set(0,5,11);
 camera.lookAt(character.position);
 lastTime=performance.now();

 requestAnimationFrame(loop);
}

function toggleRide(){
 riding=!riding;
 scooter.visible=riding;
 toast(riding?"עלית על הקורקינט":"ירדת מהקורקינט");
}

function goTo(x,z,name){
 destination=new THREE.Vector3(x,0,z);
 $("targetName").textContent=name;
 $("side").classList.remove("open");
 toast("היעד נבחר. סע לכיוון היעד.");
}

$("target").onclick=()=>goTo(0,0,"מרכז העיר");

function loop(now){
 requestAnimationFrame(loop);
 if(!renderer||!character)return;

 const dt=Math.min((now-lastTime)/1000,.05);
 lastTime=now;

 const forward=moveZ;
 const sideways=moveX;
 const speed=(riding?12:5)*dt;

 const direction=new THREE.Vector3(
  Math.sin(angle)*forward+Math.cos(angle)*sideways,
  0,
  Math.cos(angle)*forward-Math.sin(angle)*sideways
 );

 if(direction.length()>0){
  direction.normalize();
  character.position.addScaledVector(direction,speed);
  character.rotation.y=Math.atan2(direction.x,direction.z);
 }

 character.position.x=THREE.MathUtils.clamp(character.position.x,-84,84);
 character.position.z=THREE.MathUtils.clamp(character.position.z,-84,84);

 if(scooter.visible){
  scooter.position.copy(character.position);
  scooter.position.y=.1;
  scooter.rotation.y=character.rotation.y;
 }

 const behind=new THREE.Vector3(
  -Math.sin(angle)*7,
  4.3,
  -Math.cos(angle)*7
 );

 const desired=character.position.clone().add(behind);
 camera.position.lerp(desired,.09);
 camera.lookAt(
  character.position.x,
  character.position.y+1.3,
  character.position.z
 );

 renderer.render(scene,camera);
}

window.addEventListener("resize",()=>{
 if(!camera||!renderer)return;
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});

// מקלדת
const keys={};

window.addEventListener("keydown",e=>{
 keys[e.key.toLowerCase()]=true;
 if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))
  e.preventDefault();
});

window.addEventListener("keyup",e=>{
 keys[e.key.toLowerCase()]=false;
});

function readKeys(){
 moveZ=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 moveX=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
}

setInterval(readKeys,25);

// סיבוב מצלמה בעכבר
let dragging=false,lastX=0;

function rendererPointerSetup(){
 const el=$("game");

 el.addEventListener("pointerdown",e=>{
  if(e.target.closest("button"))return;
  dragging=true;
  lastX=e.clientX;
 });

 window.addEventListener("pointerup",()=>dragging=false);

 window.addEventListener("pointermove",e=>{
  if(!dragging)return;
  angle-=(e.clientX-lastX)*.006;
  lastX=e.clientX;
 });
}

rendererPointerSetup();

// חוגת תנועה
const joy=$("joystick");
const stick=$("stick");
let joyPointer=null;

joy.addEventListener("pointerdown",e=>{
 joyPointer=e.pointerId;
 joy.setPointerCapture(joyPointer);
 updateJoy(e);
});

joy.addEventListener("pointermove",e=>{
 if(e.pointerId===joyPointer)updateJoy(e);
});

function updateJoy(e){
 const r=joy.getBoundingClientRect();
 let x=e.clientX-(r.left+r.width/2);
 let y=e.clientY-(r.top+r.height/2);
 const len=Math.hypot(x,y);
 const max=42;

 if(len>max){
  x=x/len*max;
  y=y/len*max;
 }

 stick.style.left=(39+x)+"px";
 stick.style.top=(39+y)+"px";
 moveX=x/max;
 moveZ=-y/max;
}

function resetJoy(){
 joyPointer=null;
 stick.style.left="39px";
 stick.style.top="39px";
 moveX=0;
 moveZ=0;
}

joy.addEventListener("pointerup",resetJoy);
joy.addEventListener("pointercancel",resetJoy);

if(token)enterGame();
</script>
</body>
</html>`;

function json(data,status=200){
 return new Response(JSON.stringify(data),{
  status,
  headers:HEADERS
 });
}

function randomToken(){
 const b=crypto.getRandomValues(new Uint8Array(32));
 return Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
}

function base64(bytes){
 return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function fromBase64(s){
 return Uint8Array.from(atob(s),c=>c.charCodeAt(0));
}

async function passwordHash(password,salt){
 const key=await crypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(password),
  "PBKDF2",
  false,
  ["deriveBits"]
 );

 const bits=await crypto.subtle.deriveBits({
  name:"PBKDF2",
  salt,
  iterations:100000,
  hash:"SHA-256"
 },key,256);

 return base64(bits);
}

async function verifyPassword(password,salt,expected){
 const actual=await passwordHash(password,fromBase64(salt));
 return actual===expected;
}

// יצירת טבלאות בנפרד – ללא db.exec מרובה פקודות
async function initialize(db){
 await db.prepare(`
  CREATE TABLE IF NOT EXISTS players (
   id TEXT PRIMARY KEY,
   name TEXT NOT NULL,
   money INTEGER NOT NULL DEFAULT 5000,
   location TEXT NOT NULL DEFAULT 'center',
   created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
 `).run();

 await db.prepare(`
  CREATE TABLE IF NOT EXISTS sessions (
   token TEXT PRIMARY KEY,
   player_id TEXT NOT NULL,
   created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
 `).run();

 await db.prepare(`
  CREATE TABLE IF NOT EXISTS accounts (
   username TEXT PRIMARY KEY COLLATE NOCASE,
   player_id TEXT NOT NULL UNIQUE,
   password_salt TEXT NOT NULL,
   password_hash TEXT NOT NULL,
   created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
 `).run();
}

async function getPlayer(request,db){
 const token=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
 if(!token)return null;

 const session=await db.prepare(
  "SELECT player_id FROM sessions WHERE token=?"
 ).bind(token).first();

 if(!session)return null;

 return await db.prepare(
  "SELECT id,name,money,location,created_at FROM players WHERE id=?"
 ).bind(session.player_id).first();
}

async function handle(request,env){
 if(request.method==="OPTIONS"){
  return new Response(null,{status:204,headers:HEADERS});
 }

 if(!env.DB){
  return json({error:"מסד הנתונים DB לא מחובר"},500);
 }

 const url=new URL(request.url);
 const path=url.pathname;

 if(path==="/"&&request.method==="GET"){
  return new Response(PAGE,{
   headers:{"Content-Type":"text/html; charset=utf-8"}
  });
 }

 try{
  await initialize(env.DB);
 }catch(e){
  return json({
   error:"שגיאה באתחול מסד הנתונים",
   details:e.message
  },500);
 }

 if(path==="/api/health"&&request.method==="GET"){
  return json({
   status:"פעיל",
   project:"TEL AVIV LIFE",
   database:"מחובר"
  });
 }

 if(path==="/api/register"&&request.method==="POST"){
  try{
   const body=await request.json();
   const name=String(body.name||"").trim();
   const password=String(body.password||"");

   if(!/^[\p{L}\p{N} _-]{3,20}$/u.test(name)){
    return json({
     error:"שם המשתמש חייב להכיל 3 עד 20 אותיות, מספרים או רווחים"
    },400);
   }

   if(password.length<4||password.length>20){
    return json({
     error:"הסיסמה חייבת להכיל 4 עד 20 תווים"
    },400);
   }

   const existing=await env.DB.prepare(
    "SELECT username FROM accounts WHERE username=? COLLATE NOCASE"
   ).bind(name).first();

   if(existing){
    return json({error:"שם המשתמש כבר תפוס"},409);
   }

   const id=crypto.randomUUID();
   const token=randomToken();
   const salt=crypto.getRandomValues(new Uint8Array(16));
   const hash=await passwordHash(password,salt);

   await env.DB.batch([
    env.DB.prepare(
     "INSERT INTO players(id,name,money,location) VALUES(?,?,5000,'center')"
    ).bind(id,name),

    env.DB.prepare(
     "INSERT INTO accounts(username,player_id,password_salt,password_hash) VALUES(?,?,?,?)"
    ).bind(name,id,base64(salt),hash),

    env.DB.prepare(
     "INSERT INTO sessions(token,player_id) VALUES(?,?)"
    ).bind(token,id)
   ]);

   return json({
    message:"החשבון נוצר בהצלחה",
    token
   });

  }catch(e){
   return json({
    error:"שגיאה בהרשמה",
    details:e.message
   },500);
  }
 }

 if(path==="/api/login"&&request.method==="POST"){
  try{
   const body=await request.json();
   const name=String(body.name||"").trim();
   const password=String(body.password||"");

   const account=await env.DB.prepare(
    "SELECT * FROM accounts WHERE username=? COLLATE NOCASE"
   ).bind(name).first();

   if(!account){
    return json({error:"שם משתמש או סיסמה שגויים"},401);
   }

   if(!await verifyPassword(
    password,
    account.password_salt,
    account.password_hash
   )){
    return json({error:"שם משתמש או סיסמה שגויים"},401);
   }

   const token=randomToken();

   await env.DB.prepare(
    "INSERT INTO sessions(token,player_id) VALUES(?,?)"
   ).bind(token,account.player_id).run();

   return json({
    message:"התחברת בהצלחה",
    token
   });

  }catch(e){
   return json({
    error:"שגיאה בהתחברות",
    details:e.message
   },500);
  }
 }

 if(path==="/api/logout"&&request.method==="POST"){
  const token=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");

  if(token){
   await env.DB.prepare(
    "DELETE FROM sessions WHERE token=?"
   ).bind(token).run();
  }

  return json({message:"התנתקת"});
 }

 const player=await getPlayer(request,env.DB);

 if(!player){
  return json({error:"יש להתחבר תחילה"},401);
 }

 if(path==="/api/me"&&request.method==="GET"){
  return json({player});
 }

 if(path==="/api/action"&&request.method==="POST"){
  const body=await request.json();

  if(body.type==="work"){
   await env.DB.prepare(
    "UPDATE players SET money=money+250 WHERE id=?"
   ).bind(player.id).run();

   const updated=await env.DB.prepare(
    "SELECT money FROM players WHERE id=?"
   ).bind(player.id).first();

   return json({
    message:"עבדת וקיבלת 250 שקלים",
    money:updated.money
   });
  }

  if(body.type==="buy_food"){
   const result=await env.DB.prepare(
    "UPDATE players SET money=money-30 WHERE id=? AND money>=30"
   ).bind(player.id).run();

   if(!result.meta.changes){
    return json({error:"אין מספיק כסף"},400);
   }

   const updated=await env.DB.prepare(
    "SELECT money FROM players WHERE id=?"
   ).bind(player.id).first();

   return json({
    message:"קנית אוכל ב-30 שקלים",
    money:updated.money
   });
  }

  return json({error:"פעולה לא מוכרת"},400);
 }

 return json({error:"הכתובת לא נמצאה"},404);
}

export default {
 async fetch(request,env){
  try{
   return await handle(request,env);
  }catch(error){
   return json({
    error:"אירעה שגיאה בשרת",
    details:error.message
   },500);
  }
 }
};
