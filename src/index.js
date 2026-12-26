const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    password TEXT NOT NULL,
    money INTEGER NOT NULL DEFAULT 5000,
    x REAL NOT NULL DEFAULT 0,
    z REAL NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    player_id TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    item TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`
];

const PAGE = String.raw`<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Tel Aviv Life</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#111;color:white;font-family:Arial}
#game{position:fixed;inset:0}
canvas{display:block}
#top{
position:absolute;top:12px;right:12px;left:12px;
display:flex;justify-content:space-between;pointer-events:none
}
.panel{
background:#101820dd;border:1px solid #ffffff30;
border-radius:12px;padding:10px 14px;
box-shadow:0 3px 15px #0007
}
#money{font-weight:bold;color:#70e69a}
#menuButton{
position:absolute;top:75px;right:12px;
border:0;border-radius:12px;padding:13px 17px;
background:#172b40;color:white;font-size:17px
}
#side{
position:absolute;top:0;right:0;bottom:0;width:260px;
background:#101820f5;z-index:5;padding:20px;
transform:translateX(110%);transition:.25s;
overflow:auto
}
#side.open{transform:translateX(0)}
#side h2{margin-top:45px}
.place{
width:100%;padding:14px;margin:6px 0;
border:1px solid #ffffff25;border-radius:10px;
background:#20364a;color:white;text-align:right;font-size:16px
}
#closeMenu{position:absolute;top:15px;left:15px;background:#394b5c;color:white;border:0;padding:10px;border-radius:8px}
#joystick{
position:absolute;bottom:28px;left:28px;
width:145px;height:145px;border-radius:50%;
background:#ffffff20;border:3px solid #ffffff55;
touch-action:none;user-select:none
}
#stick{
position:absolute;width:62px;height:62px;
left:39px;top:39px;border-radius:50%;
background:#dce8f5cc;border:2px solid white;
box-shadow:0 2px 10px #0008
}
#run{
position:absolute;bottom:55px;right:25px;
width:75px;height:75px;border-radius:50%;
background:#e0a52a;color:#111;border:3px solid #fff8;
font-size:17px;font-weight:bold
}
#minimap{
position:absolute;top:125px;left:12px;
width:155px;height:155px;border-radius:12px;
background:#152b25e8;border:2px solid #ffffff88;
overflow:hidden
}
#mapCanvas{width:100%;height:100%}
#destination{
position:absolute;top:290px;left:12px;
max-width:190px;background:#101820dd;
padding:9px 12px;border-radius:9px;font-size:13px;
display:none
}
#message{
position:absolute;bottom:190px;left:50%;
transform:translateX(-50%);
background:#101820e8;padding:12px 18px;
border-radius:12px;display:none;text-align:center
}
#login{
position:fixed;inset:0;z-index:20;background:#101820;
display:flex;align-items:center;justify-content:center;padding:20px
}
#loginBox{width:100%;max-width:360px;background:#1c2d3e;padding:25px;border-radius:18px}
#loginBox input{width:100%;padding:14px;margin:7px 0;border-radius:9px;border:0;font-size:16px}
#loginBox button{width:100%;padding:14px;margin-top:10px;background:#e0a52a;border:0;border-radius:9px;font-size:17px;font-weight:bold}
#loginError{color:#ff9b9b;min-height:20px}
#instructions{font-size:13px;color:#c5d1dc;line-height:1.6}
@media(max-width:600px){
#joystick{width:125px;height:125px;bottom:22px;left:18px}
#stick{left:31px;top:31px}
#run{width:65px;height:65px;right:18px;bottom:35px}
#minimap{width:125px;height:125px}
}
</style>
</head>
<body>
<div id="game"></div>

<div id="top">
 <div class="panel">TEL AVIV LIFE</div>
 <div class="panel">יתרה: <span id="money">₪5,000</span></div>
</div>

<button id="menuButton">☰ מקומות בעיר</button>

<div id="minimap"><canvas id="mapCanvas" width="300" height="300"></canvas></div>
<div id="destination"></div>

<div id="side">
 <button id="closeMenu">✕</button>
 <h2>לאן הולכים?</h2>
 <p>בחר יעד כדי לקבל מסלול ניווט.</p>
 <div id="places"></div>
</div>

<div id="joystick"><div id="stick"></div></div>
<button id="run">ריצה</button>
<div id="message"></div>

<div id="login">
 <div id="loginBox">
  <h1>ברוכים הבאים לעיר</h1>
  <p>היכנסו לחשבון או צרו חשבון חדש</p>
  <input id="username" placeholder="שם משתמש">
  <input id="password" type="password" placeholder="סיסמה">
  <button id="loginButton">כניסה</button>
  <button id="registerButton" style="background:#4b789e;color:white">הרשמה</button>
  <p id="loginError"></p>
  <p id="instructions">משחק תלת־ממדי: מזיזים את החוגה כדי ללכת, לוחצים על ריצה כדי לרוץ, ובוחרים יעד בתפריט.</p>
 </div>
</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const API = location.origin + '/api';
let token = localStorage.getItem('tal_token');
let player = null;

const places = [
 {id:'center',name:'כיכר העיר',x:0,z:0,color:0xe8bd43},
 {id:'market',name:'השוק העירוני',x:100,z:-80,color:0xe86d43},
 {id:'station',name:'התחנה המרכזית',x:-110,z:-70,color:0x4a9de0},
 {id:'gym',name:'מכון הכושר',x:100,z:100,color:0x9b68db},
 {id:'park',name:'הפארק העירוני',x:-100,z:100,color:0x48bd75},
 {id:'bank',name:'הבנק',x:0,z:-160,color:0xd7b64b},
 {id:'hospital',name:'בית החולים',x:190,z:0,color:0xe7eeee}
];

const game = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b9d5);
scene.fog = new THREE.Fog(0x91b9d5,250,850);

const camera = new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,1500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeeff,0x65705c,2));
const sun = new THREE.DirectionalLight(0xffffff,2.2);
sun.position.set(120,220,100);
sun.castShadow = true;
scene.add(sun);

const ground = new THREE.Mesh(
 new THREE.PlaneGeometry(1200,1200),
 new THREE.MeshStandardMaterial({color:0x668b58})
);
ground.rotation.x=-Math.PI/2;
ground.receiveShadow=true;
scene.add(ground);

function box(w,h,d,color,x,y,z){
 const mesh=new THREE.Mesh(
  new THREE.BoxGeometry(w,h,d),
  new THREE.MeshStandardMaterial({color})
 );
 mesh.position.set(x,y,z);
 mesh.castShadow=true;
 mesh.receiveShadow=true;
 scene.add(mesh);
 return mesh;
}

function road(x,z,w,d){
 box(w,.12,d,0x33383d,x,.07,z);
 if(w>d){
  for(let i=-w/2+8;i<w/2;i+=15)
   box(5,.025,.18,0xe7e0bb,x+i,.15,z);
 }else{
  for(let i=-d/2+8;i<d/2;i+=15)
   box(.18,.025,5,0xe7e0bb,x,.15,z+i);
 }
}

for(let i=-500;i<=500;i+=100){
 road(i,0,18,1100);
 road(0,i,1100,18);
}

function building(x,z,w,d,h,color){
 box(w,h,d,color,x,h/2,z);
 for(let y=4;y<h-2;y+=5){
  for(let xx=-w/2+3;xx<w/2-1;xx+=6){
   box(1.8,2.2,.12,0x9cc5d5,x+xx,y,z-d/2-.08);
  }
 }
}

for(let x=-450;x<=450;x+=100){
 for(let z=-450;z<=450;z+=100){
  if(Math.abs(x)<50||Math.abs(z)<50)continue;
  const w=25+Math.random()*25;
  const d=25+Math.random()*25;
  const h=18+Math.random()*65;
  const colors=[0xc5b9a5,0xb8c2c4,0xd0c4ad,0xa9b8bc,0xd1d0c5];
  building(x+20,z+20,w,d,h,colors[Math.floor(Math.random()*colors.length)]);
 }
}

function tree(x,z){
 const trunk=new THREE.Mesh(
  new THREE.CylinderGeometry(.6,.9,5,7),
  new THREE.MeshStandardMaterial({color:0x795033})
 );
 trunk.position.set(x,2.5,z);scene.add(trunk);
 const leaves=new THREE.Mesh(
  new THREE.SphereGeometry(3.5,8,7),
  new THREE.MeshStandardMaterial({color:0x287c3e})
 );
 leaves.position.set(x,7,z);leaves.castShadow=true;scene.add(leaves);
}
for(let x=-450;x<=450;x+=45){
 tree(x,35);tree(x,-35);
}

for(const p of places){
 const h=18;
 const b=box(27,h,27,p.color,p.x,h/2,p.z);
 box(29,1,29,0x333333,p.x,h+0.5,p.z);
 const sign=box(20,3,0.8,0xf4e8c8,p.x,h+4,p.z-14);
 const marker=new THREE.Mesh(
  new THREE.ConeGeometry(3,7,4),
  new THREE.MeshStandardMaterial({color:p.color})
 );
 marker.position.set(p.x,30,p.z);scene.add(marker);
}

const playerGroup=new THREE.Group();
scene.add(playerGroup);

const bodyMat=new THREE.MeshStandardMaterial({color:0x234f89});
const skinMat=new THREE.MeshStandardMaterial({color:0xd7a477});
const darkMat=new THREE.MeshStandardMaterial({color:0x20252c});

const body=new THREE.Mesh(new THREE.BoxGeometry(2.4,3.5,1.3),bodyMat);
body.position.y=4.2;body.castShadow=true;playerGroup.add(body);

const head=new THREE.Mesh(new THREE.SphereGeometry(1.05,16,12),skinMat);
head.position.y=6.7;head.castShadow=true;playerGroup.add(head);

for(const x of [-.7,.7]){
 const leg=new THREE.Mesh(new THREE.BoxGeometry(.8,2.8,.9),darkMat);
 leg.position.set(x,1.4,0);leg.castShadow=true;playerGroup.add(leg);
}
for(const x of [-1.7,1.7]){
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.7,2.8,.8),bodyMat);
 arm.position.set(x,4.2,0);arm.castShadow=true;playerGroup.add(arm);
}

playerGroup.position.set(0,0,20);

let yaw=0;
let cameraYaw=0;
let cameraPitch=.2;
let cameraDistance=17;
let joyX=0,joyY=0;
let running=false;
let target=null;
let route=[];
let walkTime=0;

const stick=document.getElementById('stick');
const joystick=document.getElementById('joystick');
let joyActive=false;

function joystickMove(e){
 const r=joystick.getBoundingClientRect();
 const cx=r.left+r.width/2;
 const cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy;
 const max=r.width*.34;
 const len=Math.hypot(dx,dy);
 if(len>max){dx=dx/len*max;dy=dy/len*max}
 joyX=dx/max;
 joyY=dy/max;
 stick.style.transform='translate('+dx+'px,'+dy+'px)';
}
joystick.addEventListener('pointerdown',e=>{
 joyActive=true;joystick.setPointerCapture(e.pointerId);joystickMove(e);
});
joystick.addEventListener('pointermove',e=>{if(joyActive)joystickMove(e)});
function stopJoy(){
 joyActive=false;joyX=0;joyY=0;stick.style.transform='translate(0,0)';
}
joystick.addEventListener('pointerup',stopJoy);
joystick.addEventListener('pointercancel',stopJoy);
document.getElementById('run').addEventListener('pointerdown',()=>running=true);
document.getElementById('run').addEventListener('pointerup',()=>running=false);
document.getElementById('run').addEventListener('pointerleave',()=>running=false);

let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;lastY=e.clientY}
});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('pointermove',e=>{
 if(!dragging)return;
 cameraYaw-=(e.clientX-lastX)*.006;
 cameraPitch=Math.max(-.25,Math.min(.8,cameraPitch+(e.clientY-lastY)*.004));
 lastX=e.clientX;lastY=e.clientY;
});
renderer.domElement.addEventListener('wheel',e=>{
 cameraDistance=Math.max(7,Math.min(35,cameraDistance+e.deltaY*.02));
});

function updateCamera(){
 const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
 const angle=yaw+cameraYaw;
 const horizontal=cameraDistance*Math.cos(cameraPitch);
 camera.position.set(
  playerGroup.position.x-Math.sin(angle)*horizontal,
  7+cameraDistance*Math.sin(cameraPitch),
  playerGroup.position.z-Math.cos(angle)*horizontal
 );
 camera.lookAt(playerGroup.position.x,4,playerGroup.position.z);
}

function updateRoute(){
 route=[];
 if(!target)return;
 const a=playerGroup.position;
 const dx=target.x-a.x,dz=target.z-a.z;
 const distance=Math.hypot(dx,dz);
 const steps=Math.max(2,Math.ceil(distance/10));
 for(let i=0;i<=steps;i++){
  const t=i/steps;
  route.push({x:a.x+dx*t,z:a.z+dz*t});
 }
}

function drawMap(){
 const c=document.getElementById('mapCanvas');
 const ctx=c.getContext('2d');
 ctx.clearRect(0,0,300,300);
 ctx.fillStyle='#263d32';ctx.fillRect(0,0,300,300);
 const scale=.55,centerX=150,centerY=150;
 ctx.strokeStyle='#59666a';ctx.lineWidth=9;
 for(let i=-500;i<=500;i+=100){
  ctx.beginPath();ctx.moveTo(centerX+i*scale,0);ctx.lineTo(centerX+i*scale,300);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,centerY+i*scale);ctx.lineTo(300,centerY+i*scale);ctx.stroke();
 }
 if(target){
  ctx.strokeStyle='#f6d34b';ctx.lineWidth=5;ctx.beginPath();
  route.forEach((p,i)=>{
   const x=centerX+(p.x-playerGroup.position.x)*scale;
   const y=centerY+(p.z-playerGroup.position.z)*scale;
   if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  });
  ctx.stroke();
 }
 ctx.fillStyle='#e8bd43';
 for(const p of places){
  const x=centerX+(p.x-playerGroup.position.x)*scale;
  const y=centerY+(p.z-playerGroup.position.z)*scale;
  if(x>0&&x<300&&y>0&&y<300){
   ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
  }
 }
 ctx.fillStyle='#48b9ff';ctx.beginPath();
 ctx.arc(150,150,8,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();
}

function showMessage(t){
 const m=document.getElementById('message');
 m.textContent=t;m.style.display='block';
 clearTimeout(showMessage.timer);
 showMessage.timer=setTimeout(()=>m.style.display='none',2600);
}

function choosePlace(p){
 target=p;updateRoute();
 document.getElementById('side').classList.remove('open');
 const d=document.getElementById('destination');
 d.style.display='block';
 d.textContent='יעד: '+p.name+' | המסלול מסומן בצהוב במפה';
 showMessage('המסלול ל'+p.name+' סומן במפה');
}

const placesDiv=document.getElementById('places');
places.forEach(p=>{
 const b=document.createElement('button');
 b.className='place';b.textContent='📍 '+p.name;
 b.onclick=()=>choosePlace(p);
 placesDiv.appendChild(b);
});

document.getElementById('menuButton').onclick=()=>document.getElementById('side').classList.add('open');
document.getElementById('closeMenu').onclick=()=>document.getElementById('side').classList.remove('open');

let lastSave=0;
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min(.04,(now-(animate.last||now))/1000);
 animate.last=now;

 const inputX=joyX;
 const inputZ=joyY;
 if(Math.abs(inputX)>.04||Math.abs(inputZ)>.04){
  const angle=yaw+cameraYaw;
  const forwardX=-Math.sin(angle),forwardZ=-Math.cos(angle);
  const rightX=Math.cos(angle),rightZ=-Math.sin(angle);
  let dx=rightX*inputX+forwardX*(-inputZ);
  let dz=rightZ*inputX+forwardZ*(-inputZ);
  const length=Math.hypot(dx,dz)||1;
  dx/=length;dz/=length;
  const speed=running?24:12;
  playerGroup.position.x+=dx*speed*dt;
  playerGroup.position.z+=dz*speed*dt;
  yaw=Math.atan2(dx,dz);
  walkTime+=dt*(running?13:8);
  body.position.y=4.2+Math.abs(Math.sin(walkTime))*.15;
 }else{
  body.position.y=4.2;
 }
 if(target){
  const dist=Math.hypot(target.x-playerGroup.position.x,target.z-playerGroup.position.z);
  if(dist<12){
   showMessage('הגעת אל '+target.name);
   target=null;route=[];
   document.getElementById('destination').style.display='none';
  }
 }
 updateCamera();
 drawMap();
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);

window.addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});

async function api(path,data){
 const res=await fetch(API+path,{
  method:data?'POST':'GET',
  headers:{'Content-Type':'application/json','Authorization':token?'Bearer '+token:''},
  body:data?JSON.stringify(data):undefined
 });
 return res.json();
}

async function login(register){
 const name=document.getElementById('username').value.trim();
 const password=document.getElementById('password').value;
 const error=document.getElementById('loginError');
 error.textContent='';
 if(!name||!password){error.textContent='יש למלא שם משתמש וסיסמה';return}
 try{
  const result=await api(register?'/register':'/login',{name,password});
  if(!result.token){error.textContent=result.error||'לא ניתן להתחבר';return}
  token=result.token;localStorage.setItem('tal_token',token);
  player=result.player;
  document.getElementById('login').style.display='none';
  document.getElementById('money').textContent='₪'+Number(player.money||5000).toLocaleString('he-IL');
 }catch(e){error.textContent='שגיאה בחיבור לשרת'}
}
document.getElementById('loginButton').onclick=()=>login(false);
document.getElementById('registerButton').onclick=()=>login(true);

if(token){
 try{
  const result=await api('/me');
  if(result.player){
   player=result.player;
   document.getElementById('login').style.display='none';
   playerGroup.position.x=Number(player.x)||0;
   playerGroup.position.z=Number(player.z)||20;
   document.getElementById('money').textContent='₪'+Number(player.money||5000).toLocaleString('he-IL');
  }else{localStorage.removeItem('tal_token');token=null}
 }catch(e){localStorage.removeItem('tal_token');token=null}
}
</script>
</body>
</html>`;

async function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: HEADERS });
}

async function getPlayer(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return null;

  const session = await env.DB.prepare(
    "SELECT player_id FROM sessions WHERE token = ?"
  ).bind(token).first();

  if (!session) return null;

  return await env.DB.prepare(
    "SELECT id,name,money,x,z FROM players WHERE id = ?"
  ).bind(session.player_id).first();
}

async function passwordHash(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: encoder.encode(salt),
    iterations: 100000,
    hash: "SHA-256"
  }, key, 256);

  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: HEADERS });
    }

    try {
      for (const statement of SCHEMA) {
        await env.DB.prepare(statement).run();
      }

      const url = new URL(request.url);
      const path = url.pathname;

      if (path === "/" || path === "/index.html") {
        return new Response(PAGE, {
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }

      if (path === "/api/health") {
        return json({ status: "פעיל", project: "TEL AVIV LIFE", database: "מחובר" });
      }

      if (path === "/api/register" && request.method === "POST") {
        const body = await request.json();
        const name = String(body.name || "").trim();
        const password = String(body.password || "");

        if (name.length < 2 || name.length > 24 || password.length < 4) {
          return json({ error: "שם משתמש חייב להכיל לפחות 2 תווים וסיסמה לפחות 4 תווים" }, 400);
        }

        const existing = await env.DB.prepare(
          "SELECT id FROM players WHERE name = ?"
        ).bind(name).first();

        if (existing) return json({ error: "שם המשתמש כבר תפוס" }, 409);

        const id = crypto.randomUUID();
        const salt = crypto.randomUUID();
        const hash = await passwordHash(password, salt);
        const storedPassword = salt + ":" + hash;

        await env.DB.prepare(
          "INSERT INTO players (id,name,password,money,x,z) VALUES (?,?,?,5000,0,20)"
        ).bind(id, name, storedPassword).run();

        const token = crypto.randomUUID() + crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO sessions (token,player_id) VALUES (?,?)"
        ).bind(token, id).run();

        return json({
          token,
          player: { id, name, money: 5000, x: 0, z: 20 }
        });
      }

      if (path === "/api/login" && request.method === "POST") {
        const body = await request.json();
        const name = String(body.name || "").trim();
        const password = String(body.password || "");

        const player = await env.DB.prepare(
          "SELECT * FROM players WHERE name = ?"
        ).bind(name).first();

        if (!player) return json({ error: "שם משתמש או סיסמה שגויים" }, 401);

        const [salt, savedHash] = String(player.password).split(":");
        const hash = await passwordHash(password, salt);

        if (hash !== savedHash) {
          return json({ error: "שם משתמש או סיסמה שגויים" }, 401);
        }

        const token = crypto.randomUUID() + crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO sessions (token,player_id) VALUES (?,?)"
        ).bind(token, player.id).run();

        return json({
          token,
          player: {
            id: player.id,
            name: player.name,
            money: player.money,
            x: player.x,
            z: player.z
          }
        });
      }

      if (path === "/api/me") {
        const player = await getPlayer(request, env);
        if (!player) return json({ error: "לא מחובר" }, 401);
        return json({ player });
      }

      if (path === "/api/logout" && request.method === "POST") {
        const auth = request.headers.get("Authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "");
        if (token) {
          await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
        }
        return json({ success: true });
      }

      if (path === "/api/world") {
        const player = await getPlayer(request, env);
        if (!player) return json({ error: "לא מחובר" }, 401);
        return json({ player, places: [
          { id: "center", name: "כיכר העיר", x: 0, z: 0 },
          { id: "market", name: "השוק העירוני", x: 100, z: -80 },
          { id: "station", name: "התחנה המרכזית", x: -110, z: -70 },
          { id: "gym", name: "מכון הכושר", x: 100, z: 100 },
          { id: "park", name: "הפארק העירוני", x: -100, z: 100 },
          { id: "bank", name: "הבנק", x: 0, z: -160 },
          { id: "hospital", name: "בית החולים", x: 190, z: 0 }
        ]});
      }

      if (path === "/api/position" && request.method === "POST") {
        const player = await getPlayer(request, env);
        if (!player) return json({ error: "לא מחובר" }, 401);

        const body = await request.json();
        const x = Math.max(-500, Math.min(500, Number(body.x) || 0));
        const z = Math.max(-500, Math.min(500, Number(body.z) || 0));

        await env.DB.prepare(
          "UPDATE players SET x = ?, z = ? WHERE id = ?"
        ).bind(x, z, player.id).run();

        return json({ success: true });
      }

      return json({ error: "הנתיב לא נמצא" }, 404);
    } catch (error) {
      return json({ error: "שגיאת שרת", details: String(error.message || error) }, 500);
    }
  }
};
