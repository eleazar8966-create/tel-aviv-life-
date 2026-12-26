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
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS accounts (
  username TEXT PRIMARY KEY COLLATE NOCASE,
  player_id TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  item TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS city_places (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  location TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS npcs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  home TEXT NOT NULL,
  job TEXT NOT NULL,
  location TEXT NOT NULL,
  mood TEXT NOT NULL DEFAULT 'רגיל'
);

CREATE TABLE IF NOT EXISTS chat_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  npc_id TEXT NOT NULL,
  choice_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS city_actions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO city_places (id,name,type,location) VALUES
('center','כיכר העיר','public','מרכז תל אביב'),
('market','השוק העירוני','shop','מרכז תל אביב'),
('station','התחנה המרכזית','transport','דרום העיר'),
('gym','מכון הכושר','service','מרכז תל אביב'),
('park','הפארק העירוני','public','צפון העיר'),
('bank','הבנק','service','מרכז תל אביב'),
('hospital','בית החולים','service','מרכז תל אביב');

INSERT OR IGNORE INTO npcs
(id,name,home,job,location,mood) VALUES
('npc1','דוד','בית 1','מוכר בחנות','market','שמח'),
('npc2','יוסף','בית 2','נהג מונית','center','רגיל'),
('npc3','משה','בית 3','עובד במשרד','center','עסוק'),
('npc4','אברהם','בית 4','בעל מכולת','market','שמח'),
('npc5','יצחק','בית 5','עובד בעירייה','center','רגיל'),
('npc6','יעקב','בית 6','מאמן כושר','gym','שמח');
`;

const PAGE = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TEL AVIV LIFE</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#101827;color:white;font-family:Arial,sans-serif;overflow-x:hidden}
button,input{font:inherit}
button{border:0;border-radius:9px;padding:12px;background:#2563eb;color:white;font-weight:bold;cursor:pointer}
button:hover{filter:brightness(1.15)}
input{width:100%;padding:13px;border:1px solid #64748b;border-radius:8px;margin:7px 0;background:#f8fafc;color:#111827}
header{padding:14px;text-align:center;background:#172b4d}
header h1{margin:0;font-size:25px}
.panel{background:#1e293b;border:1px solid #334155;border-radius:14px;padding:18px;margin:14px 0}
main{max-width:1100px;margin:auto;padding:12px}
.hidden{display:none!important}
.notice{color:#cbd5e1;font-size:13px;line-height:1.6}
#message,#gameMessage{padding:10px;color:#fca5a5}
#game{display:none}
#hud{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;background:#172b4d;padding:12px;border-radius:12px;margin-bottom:10px}
.huditem{background:#263b5b;padding:9px 13px;border-radius:8px}
#gameArea{position:relative;width:100%;height:min(68vh,650px);min-height:380px;background:#7cc4e8;border-radius:14px;overflow:hidden;border:2px solid #64748b}
#gameCanvas{width:100%;height:100%;display:block}
#minimap{position:absolute;top:12px;right:12px;width:145px;height:145px;background:#0f172acc;border:2px solid white;border-radius:9px}
#mapLabel{position:absolute;top:165px;right:12px;background:#0f172acc;padding:6px 9px;border-radius:6px;font-size:12px}
#controls{position:absolute;bottom:12px;left:12px;background:#0f172acc;padding:10px;border-radius:9px;font-size:12px;line-height:1.7}
#interact{position:absolute;bottom:12px;right:12px}
#interact button{background:#15803d}
#taskPanel{background:#172b4d;padding:15px;border-radius:12px;margin-top:12px}
#taskPanel button{margin:4px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:9px}
.card{background:#263b5b;border-radius:9px;padding:12px}
#taskProgress{height:12px;background:#475569;border-radius:10px;overflow:hidden;margin:10px 0}
#taskBar{height:100%;width:0;background:#22c55e}
@media(max-width:600px){
 #gameArea{height:58vh;min-height:350px}
 #minimap{width:110px;height:110px}
 #mapLabel{top:130px}
 #controls{font-size:10px}
}
</style>
</head>
<body>
<header>
<h1>TEL AVIV LIFE</h1>
<p>העיר שלך. החיים שלך.</p>
</header>

<main>
<div id="auth" class="panel">
 <div id="register">
  <h2>יצירת חשבון חדש</h2>
  <input id="regName" maxlength="20" placeholder="בחר שם משתמש">
  <input id="regPass" type="password" placeholder="בחר סיסמה">
  <input id="regPass2" type="password" placeholder="הקלד שוב את הסיסמה">
  <p class="notice">בחר סיסמה ייחודית ואל תשתף אותה.</p>
  <button onclick="register()">יצירת חשבון</button>
  <hr>
  <p>כבר יש לך חשבון?</p>
  <button onclick="showLogin()">כניסה לחשבון</button>
 </div>
 <div id="login" class="hidden">
  <h2>כניסה לחשבון</h2>
  <input id="loginName" placeholder="שם משתמש">
  <input id="loginPass" type="password" placeholder="סיסמה">
  <button onclick="login()">כניסה</button>
  <button onclick="showRegister()">יצירת חשבון חדש</button>
 </div>
 <div id="message"></div>
</div>

<div id="game">
 <div id="hud">
  <div class="huditem">שלום, <b id="playerName"></b></div>
  <div class="huditem">כסף: <b id="money">5000</b> ₪</div>
  <div class="huditem">מיקום: <b id="location">כיכר העיר</b></div>
  <button onclick="logout()">יציאה</button>
 </div>

 <div id="gameArea">
  <canvas id="gameCanvas"></canvas>
  <canvas id="minimap" width="145" height="145"></canvas>
  <div id="mapLabel">המפה שלך</div>
  <div id="controls">
   תנועה: W A S D או החצים<br>
   סיבוב מצלמה: Q / E<br>
   ריצה: Shift<br>
   התקרבות: גלגלת עכבר
  </div>
  <div id="interact">
   <button onclick="interact()">פעולה</button>
  </div>
 </div>

 <div id="taskPanel">
  <h3 id="nearTitle">העיר פתוחה בפניך</h3>
  <p id="nearText">הסתובב בעיר והתקרב למקומות כדי לבצע פעולות.</p>
  <div id="taskButtons" class="grid"></div>
  <div id="gameMessage"></div>
 </div>

 <div class="panel">
  <h3>המשימות שלי</h3>
  <div id="missions">
   <p>משימה ראשונה: הסתובב בעיר והכר את המקומות.</p>
  </div>
 </div>
</div>
</main>

<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
<script>
let token=localStorage.getItem("telaviv_token")||"";
let currentPlayer=null;
let scene,camera,renderer,player,clock;
let keys={};
let yaw=0;
let cameraDistance=8;
let running=false;
let buildings=[];
let markers=[];
let activePlace=null;
let animationStarted=false;
let lastSave=0;
let taskActive=false;
let taskTarget=0;
let taskScore=0;

const places=[
 {id:"center",name:"כיכר העיר",x:0,z:0,color:0xfbbf24},
 {id:"market",name:"השוק העירוני",x:35,z:0,color:0x22c55e},
 {id:"station",name:"התחנה המרכזית",x:-35,z:0,color:0xef4444},
 {id:"gym",name:"מכון הכושר",x:0,z:35,color:0xa855f7},
 {id:"park",name:"הפארק העירוני",x:0,z:-35,color:0x16a34a},
 {id:"bank",name:"הבנק",x:35,z:35,color:0x3b82f6},
 {id:"hospital",name:"בית החולים",x:-35,z:-35,color:0xffffff}
];

function showMessage(text){
 document.getElementById("message").textContent=text;
}
function gameMessage(text){
 document.getElementById("gameMessage").textContent=text;
}
function showLogin(){
 document.getElementById("register").classList.add("hidden");
 document.getElementById("login").classList.remove("hidden");
 showMessage("");
}
function showRegister(){
 document.getElementById("login").classList.add("hidden");
 document.getElementById("register").classList.remove("hidden");
 showMessage("");
}

const BLOCKED_USERNAME_WORDS=[
 "idiot","stupid","fool",
 "\\u05d8\\u05d9\\u05e4\\u05e9",
 "\\u05de\\u05d8\\u05d5\\u05de\\u05d8\\u05dd",
 "\\u05d0\\u05e4\\u05e1",
 "\\u05e0\\u05d0\\u05e6\\u05d9"
];

function usernameHasBlockedWord(name){
 const normalized=name.normalize("NFKC").toLowerCase()
  .replace(/[\\s\\p{P}\\p{S}_-]+/gu,"");
 return BLOCKED_USERNAME_WORDS.some(word=>
  normalized.includes(word.normalize("NFKC").toLowerCase()
   .replace(/[\\s\\p{P}\\p{S}_-]+/gu,""))
 );
}

async function api(path,method="GET",data=null){
 const options={method,headers:{"Content-Type":"application/json"}};
 if(token) options.headers.Authorization="Bearer "+token;
 if(data) options.body=JSON.stringify(data);
 const response=await fetch("/api/"+path,options);
 const result=await response.json();
 if(!response.ok) throw new Error(result.error||"אירעה שגיאה");
 return result;
}

async function register(){
 const name=document.getElementById("regName").value.trim();
 const pass=document.getElementById("regPass").value;
 const pass2=document.getElementById("regPass2").value;
 if(!/^[\\p{L}\\p{N}]+(?: [\\p{L}\\p{N}]+)*$/u.test(name)||[...name].length<3||[...name].length>20){
  showMessage("שם המשתמש חייב להכיל 3 עד 20 אותיות או מספרים");
  return;
 }
 if(usernameHasBlockedWord(name)){
  showMessage("שם המשתמש מכיל מילה שאינה מותרת");
  return;
 }
 if([...pass].length<4||[...pass].length>20){
  showMessage("הסיסמה חייבת להכיל 4 עד 20 תווים");
  return;
 }
 if(pass!==pass2){
  showMessage("הסיסמאות אינן זהות");
  return;
 }
 try{
  const result=await api("register","POST",{name,password:pass});
  token=result.token;
  localStorage.setItem("telaviv_token",token);
  await loadGame();
 }catch(e){showMessage(e.message);}
}

async function login(){
 const name=document.getElementById("loginName").value.trim();
 const pass=document.getElementById("loginPass").value;
 try{
  const result=await api("login","POST",{name,password:pass});
  token=result.token;
  localStorage.setItem("telaviv_token",token);
  await loadGame();
 }catch(e){showMessage(e.message);}
}

async function logout(){
 try{await api("logout","POST",{});}catch(e){}
 token="";
 localStorage.removeItem("telaviv_token");
 document.getElementById("game").style.display="none";
 document.getElementById("auth").classList.remove("hidden");
 showRegister();
}

async function loadGame(){
 try{
  const result=await api("me");
  currentPlayer=result.player;
  document.getElementById("auth").classList.add("hidden");
  document.getElementById("game").style.display="block";
  document.getElementById("playerName").textContent=currentPlayer.name;
  document.getElementById("money").textContent=currentPlayer.money;
  document.getElementById("location").textContent=currentPlayer.location;
  if(!animationStarted) startGame();
 }catch(e){
  token="";
  localStorage.removeItem("telaviv_token");
  document.getElementById("game").style.display="none";
  document.getElementById("auth").classList.remove("hidden");
  showMessage("יש להתחבר מחדש");
 }
}

function startGame(){
 if(!window.THREE){
  gameMessage("לא ניתן לטעון את מנוע התלת־ממד. בדוק את החיבור לאינטרנט.");
  return;
 }
 animationStarted=true;
 const canvas=document.getElementById("gameCanvas");
 scene=new THREE.Scene();
 scene.background=new THREE.Color(0x87ceeb);
 scene.fog=new THREE.Fog(0x87ceeb,90,230);

 camera=new THREE.PerspectiveCamera(65,1,0.1,500);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;

 clock=new THREE.Clock();

 const hemi=new THREE.HemisphereLight(0xffffff,0x526b45,2);
 scene.add(hemi);

 const sun=new THREE.DirectionalLight(0xffffff,2);
 sun.position.set(50,90,30);
 sun.castShadow=true;
 scene.add(sun);

 const ground=new THREE.Mesh(
  new THREE.PlaneGeometry(260,260),
  new THREE.MeshStandardMaterial({color:0x6e9d58})
 );
 ground.rotation.x=-Math.PI/2;
 ground.receiveShadow=true;
 scene.add(ground);

 createRoad(0,0,260,13);
 createRoad(0,0,13,260);
 createRoad(35,0,8,260);
 createRoad(-35,0,8,260);
 createRoad(0,35,260,8);
 createRoad(0,-35,260,8);

 for(let x=-110;x<=110;x+=22){
  for(let z=-110;z<=110;z+=22){
   if(Math.abs(x)<12||Math.abs(z)<12) continue;
   if(Math.abs(x-35)<8||Math.abs(x+35)<8) continue;
   if(Math.abs(z-35)<8||Math.abs(z+35)<8) continue;
   createBuilding(x,z);
  }
 }

 createParks();
 createStreetLights();
 createPlaceBuildings();

 player=new THREE.Group();
 const body=new THREE.Mesh(
  new THREE.CapsuleGeometry(0.55,1.1,5,10),
  new THREE.MeshStandardMaterial({color:0x2563eb})
 );
 body.position.y=1.15;
 body.castShadow=true;
 player.add(body);

 const head=new THREE.Mesh(
  new THREE.SphereGeometry(0.38,16,16),
  new THREE.MeshStandardMaterial({color:0xf1c27d})
 );
 head.position.y=2.1;
 head.castShadow=true;
 player.add(head);

 const hair=new THREE.Mesh(
  new THREE.SphereGeometry(0.39,16,10,0,Math.PI*2,0,Math.PI/2),
  new THREE.MeshStandardMaterial({color:0x30231b})
 );
 hair.position.y=2.25;
 player.add(hair);

 const legs=new THREE.Mesh(
  new THREE.BoxGeometry(0.7,0.55,0.4),
  new THREE.MeshStandardMaterial({color:0x263248})
 );
 legs.position.y=0.35;
 player.add(legs);

 scene.add(player);

 const start=places.find(p=>p.id===currentPlayer.location)||places[0];
 player.position.set(start.x,0,start.z);

 places.forEach(p=>createMarker(p));

 resizeGame();
 window.addEventListener("resize",resizeGame);
 window.addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
 });
 window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
 canvas.addEventListener("wheel",e=>{
  cameraDistance=Math.max(4,Math.min(16,cameraDistance+e.deltaY*0.01));
 });
 animate();
}

function createRoad(x,z,w,d){
 const road=new THREE.Mesh(
  new THREE.PlaneGeometry(w,d),
  new THREE.MeshStandardMaterial({color:0x343a40})
 );
 road.rotation.x=-Math.PI/2;
 road.position.set(x,0.025,z);
 road.receiveShadow=true;
 scene.add(road);

 if(w>d){
  for(let a=x-w/2+3;a<x+w/2;a+=8){
   const line=new THREE.Mesh(
    new THREE.BoxGeometry(3,0.03,0.18),
    new THREE.MeshBasicMaterial({color:0xfacc15})
   );
   line.position.set(a,0.06,z);
   scene.add(line);
  }
 }
}

function createBuilding(x,z){
 const height=8+Math.random()*22;
 const width=8+Math.random()*4;
 const depth=8+Math.random()*4;
 const colors=[0xd6d3d1,0xcbd5e1,0xe2e8f0,0xd4c5a9,0xb9c4ce];
 const building=new THREE.Mesh(
  new THREE.BoxGeometry(width,height,depth),
  new THREE.MeshStandardMaterial({color:colors[Math.floor(Math.random()*colors.length)]})
 );
 building.position.set(x,height/2,z);
 building.castShadow=true;
 building.receiveShadow=true;
 scene.add(building);

 const rows=Math.floor(height/3);
 for(let y=2;y<height-1;y+=3){
  for(let side=-1;side<=1;side+=2){
   const windowMesh=new THREE.Mesh(
    new THREE.BoxGeometry(0.8,1.1,0.08),
    new THREE.MeshStandardMaterial({color:0x8bd3f7,emissive:0x183044})
   );
   windowMesh.position.set(x+side*(width/2+0.05),y,z-depth/4);
   scene.add(windowMesh);
   const window2=windowMesh.clone();
   window2.position.z=z+depth/4;
   scene.add(window2);
  }
 }
 buildings.push(building);
}

function createParks(){
 for(let i=0;i<22;i++){
  const x=-100+Math.random()*200;
  const z=-100+Math.random()*200;
  if(Math.abs(x)<18||Math.abs(z)<18) continue;
  const trunk=new THREE.Mesh(
   new THREE.CylinderGeometry(0.25,0.35,2,8),
   new THREE.MeshStandardMaterial({color:0x70452a})
  );
  trunk.position.set(x,1,z);
  trunk.castShadow=true;
  scene.add(trunk);
  const leaves=new THREE.Mesh(
   new THREE.SphereGeometry(1.7,10,10),
   new THREE.MeshStandardMaterial({color:0x237a38})
  );
  leaves.position.set(x,3,z);
  leaves.castShadow=true;
  scene.add(leaves);
 }
}

function createStreetLights(){
 for(let i=-100;i<=100;i+=25){
  for(let z of [-8,8]){
   const pole=new THREE.Mesh(
    new THREE.CylinderGeometry(0.08,0.12,5,8),
    new THREE.MeshStandardMaterial({color:0x333333})
   );
   pole.position.set(i,2.5,z);
   scene.add(pole);
   const lamp=new THREE.Mesh(
    new THREE.SphereGeometry(0.25,8,8),
    new THREE.MeshBasicMaterial({color:0xfff1b5})
   );
   lamp.position.set(i,5,z);
   scene.add(lamp);
  }
 }
}

function createPlaceBuildings(){
 places.forEach(p=>{
  const building=new THREE.Mesh(
   new THREE.BoxGeometry(9,7,9),
   new THREE.MeshStandardMaterial({color:p.color})
  );
  building.position.set(p.x,3.5,p.z);
  building.castShadow=true;
  building.receiveShadow=true;
  scene.add(building);

  const roof=new THREE.Mesh(
   new THREE.ConeGeometry(6.5,3,4),
   new THREE.MeshStandardMaterial({color:0x475569})
  );
  roof.position.set(p.x,8.5,p.z);
  roof.rotation.y=Math.PI/4;
  scene.add(roof);

  const sign=document.createElement("div");
 });
}

function createMarker(p){
 const marker=new THREE.Group();
 marker.position.set(p.x,0,p.z);
 const ring=new THREE.Mesh(
  new THREE.TorusGeometry(3,0.16,8,32),
  new THREE.MeshBasicMaterial({color:p.color})
 );
 ring.rotation.x=Math.PI/2;
 ring.position.y=0.2;
 marker.add(ring);

 const beam=new THREE.Mesh(
  new THREE.CylinderGeometry(0.12,0.12,4,8),
  new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:0.55})
 );
 beam.position.y=2;
 marker.add(beam);
 scene.add(marker);
 markers.push({mesh:marker,place:p});
}

function resizeGame(){
 if(!renderer||!camera) return;
 const area=document.getElementById("gameArea");
 const w=area.clientWidth;
 const h=area.clientHeight;
 renderer.setSize(w,h,false);
 camera.aspect=w/h;
 camera.updateProjectionMatrix();
}

function animate(){
 if(!animationStarted) return;
 requestAnimationFrame(animate);
 const delta=Math.min(clock.getDelta(),0.05);
 updatePlayer(delta);
 updateCamera();
 updateMarkers();
 updateMiniMap();
 renderer.render(scene,camera);
}

function updatePlayer(delta){
 let forward=0;
 let side=0;
 if(keys["w"]||keys["arrowup"]) forward=1;
 if(keys["s"]||keys["arrowdown"]) forward=-1;
 if(keys["a"]||keys["arrowleft"]) side=-1;
 if(keys["d"]||keys["arrowright"]) side=1;
 if(keys["q"]) yaw+=delta*1.8;
 if(keys["e"]) yaw-=delta*1.8;

 const moving=forward!==0||side!==0;
 running=!!keys["shift"];
 if(moving){
  const speed=running?13:7;
  const direction=new THREE.Vector3(
   Math.sin(yaw)*forward+Math.cos(yaw)*side,
   0,
   Math.cos(yaw)*forward-Math.sin(yaw)*side
  );
  direction.normalize();
  player.position.addScaledVector(direction,speed*delta);
  player.rotation.y=Math.atan2(direction.x,direction.z);
  player.position.x=Math.max(-120,Math.min(120,player.position.x));
  player.position.z=Math.max(-120,Math.min(120,player.position.z));
 }
 updateNearby();
}

function updateCamera(){
 const target=new THREE.Vector3(
  player.position.x-Math.sin(yaw)*cameraDistance,
  player.position.y+4.2,
  player.position.z-Math.cos(yaw)*cameraDistance
 );
 camera.position.lerp(target,0.12);
 camera.lookAt(player.position.x,player.position.y+1.4,player.position.z);
}

function updateMarkers(){
 markers.forEach(m=>{
  m.mesh.children[1].position.y=2+Math.sin(Date.now()*0.003)*0.3;
 });
}

function updateNearby(){
 let nearest=null;
 let distance=999;
 places.forEach(p=>{
  const d=Math.hypot(player.position.x-p.x,player.position.z-p.z);
  if(d<distance){distance=d;nearest=p;}
 });
 activePlace=distance<10?nearest:null;
 if(activePlace){
  document.getElementById("nearTitle").textContent=activePlace.name;
  document.getElementById("nearText").textContent="התקרבת למקום. לחץ על פעולה כדי לבדוק מה אפשר לעשות כאן.";
  showPlaceActions(activePlace);
 }else{
  document.getElementById("nearTitle").textContent="העיר פתוחה בפניך";
  document.getElementById("nearText").textContent="הסתובב בעיר והתקרב לסימנים הצבעוניים כדי להגיע למקומות.";
  document.getElementById("taskButtons").innerHTML="";
 }
}

function showPlaceActions(place){
 const box=document.getElementById("taskButtons");
 if(box.dataset.place===place.id) return;
 box.dataset.place=place.id;
 box.innerHTML="";
 const button=document.createElement("button");
 button.textContent="היכנס למקום";
 button.onclick=()=>enterPlace(place);
 box.appendChild(button);

 if(place.id==="market"){
  const clothes=document.createElement("button");
  clothes.textContent="קנה בגדים - 100 ₪";
  clothes.onclick=()=>buyItem("בגדים",100);
  box.appendChild(clothes);
  const food=document.createElement("button");
  food.textContent="קנה אוכל - 30 ₪";
  food.onclick=()=>buyItem("אוכל",30);
  box.appendChild(food);
 }
 if(place.id==="bank"){
  const balance=document.createElement("button");
  balance.textContent="בדוק חשבון";
  balance.onclick=()=>gameMessage("הכסף שלך: "+currentPlayer.money+" ₪");
  box.appendChild(balance);
 }
 if(place.id==="gym"){
  const exercise=document.createElement("button");
  exercise.textContent="התאמן";
  exercise.onclick=()=>gameMessage("סיימת אימון!");
  box.appendChild(exercise);
 }
 if(place.id==="park"){
  const rest=document.createElement("button");
  rest.textContent="נוח בפארק";
  rest.onclick=()=>gameMessage("נחת קצת בפארק.");
  box.appendChild(rest);
 }
 if(place.id==="center"){
  const job=document.createElement("button");
  job.textContent="חפש עבודה";
  job.onclick=showJobs;
  box.appendChild(job);
 }
}

async function enterPlace(place){
 try{
  const result=await api("action","POST",{type:"move",placeId:place.id});
  currentPlayer.location=place.id;
  document.getElementById("location").textContent=place.name;
  gameMessage(result.message);
 }catch(e){gameMessage(e.message);}
}

async function buyItem(item,price){
 try{
  const result=await api("action","POST",{type:"buy_item",item,price});
  currentPlayer.money-=price;
  document.getElementById("money").textContent=currentPlayer.money;
  gameMessage(result.message);
 }catch(e){gameMessage(e.message);}
}

function showJobs(){
 const box=document.getElementById("taskButtons");
 box.innerHTML="";
 const jobs=[
  {name:"שליח בעיר",description:"אסוף משלוח והבא אותו ליעד.",salary:250},
  {name:"עובד בחנות",description:"סדר מוצרים על המדפים.",salary:200},
  {name:"עובד ניקיון",description:"נקה את הרחוב.",salary:180}
 ];
 jobs.forEach(job=>{
  const button=document.createElement("button");
  button.textContent=job.name+" - "+job.salary+" ₪";
  button.onclick=()=>startJob(job);
  box.appendChild(button);
 });
 gameMessage("בחר עבודה כדי להתחיל משימה.");
}

function startJob(job){
 taskActive=true;
 taskScore=0;
 taskTarget=5;
 const panel=document.getElementById("missions");
 panel.innerHTML="";
 const title=document.createElement("h3");
 title.textContent="משימה: "+job.name;
 const desc=document.createElement("p");
 desc.textContent=job.description+" לחץ על הכפתור בכל פעם שאתה משלים שלב.";
 const progress=document.createElement("div");
 progress.id="taskProgress";
 const bar=document.createElement("div");
 bar.id="taskBar";
 progress.appendChild(bar);
 const status=document.createElement("p");
 status.id="taskStatus";
 status.textContent="התקדמות: 0 מתוך 5";
 const button=document.createElement("button");
 button.textContent="השלם שלב במשימה";
 button.onclick=async()=>{
  if(!taskActive)return;
  taskScore++;
  document.getElementById("taskBar").style.width=(taskScore/taskTarget*100)+"%";
  status.textContent="התקדמות: "+taskScore+" מתוך 5";
  if(taskScore>=taskTarget){
   taskActive=false;
   button.disabled=true;
   try{
    const result=await api("action","POST",{type:"work",salary:job.salary});
    currentPlayer.money+=job.salary;
    document.getElementById("money").textContent=currentPlayer.money;
    status.textContent="המשימה הושלמה! קיבלת "+job.salary+" ₪.";
    gameMessage(result.message);
   }catch(e){status.textContent=e.message;}
  }
 };
 panel.append(title,desc,progress,status,button);
}

function interact(){
 if(activePlace){
  enterPlace(activePlace);
 }else{
  gameMessage("התקרב לאחד המקומות המסומנים במפה.");
 }
}

function updateMiniMap(){
 const canvas=document.getElementById("minimap");
 const ctx=canvas.getContext("2d");
 ctx.clearRect(0,0,145,145);
 ctx.fillStyle="#365c43";
 ctx.fillRect(0,0,145,145);
 ctx.fillStyle="#454545";
 ctx.fillRect(0,66,145,13);
 ctx.fillRect(66,0,13,145);
 ctx.fillRect(85,66,5,79);
 ctx.fillRect(0,85,145,5);
 places.forEach(p=>{
  const x=72.5+p.x/2;
  const y=72.5+p.z/2;
  ctx.fillStyle="#facc15";
  ctx.beginPath();
  ctx.arc(x,y,4,0,Math.PI*2);
  ctx.fill();
 });
 const px=72.5+player.position.x/2;
 const py=72.5+player.position.z/2;
 ctx.fillStyle="#38bdf8";
 ctx.beginPath();
 ctx.arc(px,py,5,0,Math.PI*2);
 ctx.fill();
 ctx.strokeStyle="white";
 ctx.lineWidth=2;
 ctx.stroke();
}

if(token) loadGame();
</script>
</body>
</html>`;

async function initialize(db) {
  const statements = SCHEMA.split(";").map(s => s.trim()).filter(Boolean);
  for (const statement of statements) {
    await db.prepare(statement).run();
  }
}

function json(data,status=200){
  return new Response(JSON.stringify(data),{status,headers:HEADERS});
}

function randomToken(){
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}

function toBase64(bytes){
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function fromBase64(value){
  return Uint8Array.from(atob(value),c=>c.charCodeAt(0));
}

async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey(
    "raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]
  );
  const result=await crypto.subtle.deriveBits({
    name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"
  },key,256);
  return toBase64(result);
}

async function verifyPassword(password,salt,expected){
  return (await passwordHash(password,fromBase64(salt)))===expected;
}

const BLOCKED_USERNAME_WORDS=[
 "idiot","stupid","fool","טיפש","מטומטם","אפס","נאצי"
];

function usernameHasBlockedWord(name){
 const normalized=String(name).normalize("NFKC").toLowerCase()
  .replace(/[\s\p{P}\p{S}_-]+/gu,"");
 return BLOCKED_USERNAME_WORDS.some(word=>
  normalized.includes(word.normalize("NFKC").toLowerCase()
   .replace(/[\s\p{P}\p{S}_-]+/gu,""))
 );
}

async function getPlayer(request,db){
 const token=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
 if(!token)return null;
 const session=await db.prepare("SELECT player_id FROM sessions WHERE token=?").bind(token).first();
 if(!session)return null;
 return await db.prepare(
  "SELECT id,name,money,location,created_at FROM players WHERE id=?"
 ).bind(session.player_id).first();
}

async function handle(request,env){
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:HEADERS});
 if(!env.DB)return json({error:"מסד הנתונים DB לא מחובר"},500);

 const url=new URL(request.url);
 const path=url.pathname;

 if(path==="/"&&request.method==="GET"){
  return new Response(PAGE,{headers:{
   "Content-Type":"text/html; charset=utf-8",
   "X-Content-Type-Options":"nosniff",
   "Referrer-Policy":"strict-origin-when-cross-origin"
  }});
 }

 try{await initialize(env.DB);}
 catch(error){return json({error:"שגיאה באתחול מסד הנתונים",details:error.message},500);}

 if(path==="/api/health"&&request.method==="GET"){
  return json({status:"פעיל",project:"TEL AVIV LIFE",database:"מחובר"});
 }

 if(path==="/api/register"&&request.method==="POST"){
  try{
   const body=await request.json();
   const name=String(body.name||"").trim();
   const password=String(body.password||"");
   if(!/^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+)*$/u.test(name)||[...name].length<3||[...name].length>20){
    return json({error:"שם המשתמש חייב להכיל 3 עד 20 אותיות או מספרים, עם רווחים בין מילים"},400);
   }
   if(usernameHasBlockedWord(name))return json({error:"שם המשתמש מכיל מילה שאינה מותרת"},400);
   if([...password].length<4||[...password].length>20)return json({error:"הסיסמה חייבת להכיל 4 עד 20 תווים"},400);

   const existing=await env.DB.prepare("SELECT username FROM accounts WHERE username=? COLLATE NOCASE").bind(name).first();
   if(existing)return json({error:"שם המשתמש כבר תפוס"},409);

   const id=crypto.randomUUID();
   const token=randomToken();
   const salt=crypto.getRandomValues(new Uint8Array(16));
   const saltText=toBase64(salt);
   const hash=await passwordHash(password,salt);

   await env.DB.batch([
    env.DB.prepare("INSERT INTO players (id,name,money,location) VALUES (?,?,5000,'center')").bind(id,name),
    env.DB.prepare("INSERT INTO accounts (username,player_id,password_salt,password_hash) VALUES (?,?,?,?)").bind(name,id,saltText,hash),
    env.DB.prepare("INSERT INTO sessions (token,player_id) VALUES (?,?)").bind(token,id),
    env.DB.prepare("INSERT INTO properties (id,owner_id,name,type) VALUES (?,?,?,'home')").bind(crypto.randomUUID(),id,"הבית הראשון של "+name)
   ]);
   return json({message:"החשבון נוצר בהצלחה",token});
  }catch(error){return json({error:"שגיאה בהרשמה",details:error.message},500);}
 }

 if(path==="/api/login"&&request.method==="POST"){
  try{
   const body=await request.json();
   const name=String(body.name||"").trim();
   const password=String(body.password||"");
   const account=await env.DB.prepare("SELECT * FROM accounts WHERE username=? COLLATE NOCASE").bind(name).first();
   if(!account)return json({error:"שם משתמש או סיסמה שגויים"},401);
   if(!(await verifyPassword(password,account.password_salt,account.password_hash)))return json({error:"שם משתמש או סיסמה שגויים"},401);
   const token=randomToken();
   await env.DB.prepare("INSERT INTO sessions (token,player_id) VALUES (?,?)").bind(token,account.player_id).run();
   return json({message:"התחברת בהצלחה",token});
  }catch(error){return json({error:"שגיאה בהתחברות",details:error.message},500);}
 }

 if(path==="/api/logout"&&request.method==="POST"){
  const token=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
  if(token)await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(token).run();
  return json({message:"התנתקת"});
 }

 const player=await getPlayer(request,env.DB);
 if(!player)return json({error:"יש להתחבר תחילה"},401);

 if(path==="/api/me"&&request.method==="GET"){
  const homes=await env.DB.prepare("SELECT * FROM properties WHERE owner_id=?").bind(player.id).all();
  const items=await env.DB.prepare("SELECT * FROM inventory WHERE player_id=?").bind(player.id).all();
  return json({player,homes:homes.results,inventory:items.results});
 }

 if(path==="/api/world"&&request.method==="GET"){
  const places=await env.DB.prepare("SELECT * FROM city_places").all();
  const npcs=await env.DB.prepare("SELECT * FROM npcs").all();
  return json({city:"תל אביב",player,places:places.results,virtualPeople:npcs.results});
 }

 if(path==="/api/action"&&request.method==="POST"){
  const body=await request.json();

  if(body.type==="move"){
   const place=await env.DB.prepare("SELECT * FROM city_places WHERE id=?").bind(String(body.placeId||"")).first();
   if(!place)return json({error:"המקום לא נמצא"},404);
   await env.DB.prepare("UPDATE players SET location=? WHERE id=?").bind(place.id,player.id).run();
   await env.DB.prepare("INSERT INTO city_actions (player_id,action,details) VALUES (?,?,?)").bind(player.id,"move",place.id).run();
   return json({message:"הגעת אל "+place.name});
  }

  if(body.type==="work"){
   const salary=Math.max(100,Math.min(500,Number(body.salary)||250));
   await env.DB.prepare("UPDATE players SET money=money+? WHERE id=?").bind(salary,player.id).run();
   await env.DB.prepare("INSERT INTO city_actions (player_id,action,details) VALUES (?,?,?)").bind(player.id,"work",String(salary)).run();
   return json({message:"המשימה הושלמה וקיבלת "+salary+" שקלים"});
  }

  if(body.type==="buy_food"||body.type==="buy_item"){
   const item=body.type==="buy_food"?"אוכל":String(body.item||"").slice(0,30);
   const price=body.type==="buy_food"?30:Math.max(1,Math.min(10000,Number(body.price)||0));
   if(!item)return json({error:"המוצר לא תקין"},400);
   const result=await env.DB.prepare("UPDATE players SET money=money-? WHERE id=? AND money>=?").bind(price,player.id,price).run();
   if(!result.meta.changes)return json({error:"אין מספיק כסף"},400);
   await env.DB.prepare("INSERT INTO inventory (player_id,item,quantity) VALUES (?,?,1)").bind(player.id,item).run();
   await env.DB.prepare("INSERT INTO city_actions (player_id,action,details) VALUES (?,?,?)").bind(player.id,"buy_item",item).run();
   return json({message:"קנית "+item});
  }

  return json({error:"פעולה לא מוכרת"},400);
 }

 if(path==="/api/chat"&&request.method==="POST"){
  return json({error:"אפשרות זו אינה זמינה כרגע"},400);
 }

 return json({error:"הכתובת לא נמצאה"},404);
}

export default {
 async fetch(request,env){
  try{return await handle(request,env);}
  catch(error){return json({error:"אירעה שגיאה בשרת",details:error.message},500);}
 }
};
