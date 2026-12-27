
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
#auth{position:fixed;inset:0;z-index:20;background:linear-gradient(#153a55,#75a9b8);display:flex;align-items:center;justify-content:center;padding:20px}
.panel{background:white;border-radius:18px;padding:25px;width:min(390px,100%);box-shadow:0 12px 40px #0004}
h1{margin-top:0;text-align:center}
input,button{width:100%;padding:13px;margin:6px 0;border:0;border-radius:9px;font-size:16px}
input{border:1px solid #ccd5df}
button{background:#1769d2;color:white;font-weight:bold;cursor:pointer}
button.secondary{background:#475569}
.hidden{display:none!important}
#message{color:#b42318;min-height:22px;font-size:14px}
#top{position:fixed;top:12px;right:12px;left:12px;display:flex;justify-content:space-between;gap:8px;pointer-events:none;z-index:4}
.pill{background:#102c40df;color:white;padding:10px 14px;border-radius:12px;font-size:14px}
#menuButton{pointer-events:auto;width:auto;margin:0}
#side{position:fixed;top:0;right:0;height:100%;width:270px;max-width:85vw;background:#102c40f2;color:white;padding:20px;z-index:10;transform:translateX(105%);transition:.25s;overflow:auto}
#side.open{transform:translateX(0)}
#side h2{margin-top:45px}
#side button{margin:5px 0}
#close{background:#475569}
#help{position:fixed;bottom:12px;right:12px;background:#102c40dd;color:white;padding:10px 14px;border-radius:12px;font-size:13px;z-index:4}
#joystick{position:fixed;bottom:24px;left:24px;width:130px;height:130px;border-radius:50%;background:#102c4066;border:2px solid #ffffff88;touch-action:none;z-index:5}
#stick{position:absolute;width:48px;height:48px;left:39px;top:39px;border-radius:50%;background:#fff;border:3px solid #2563eb;pointer-events:none}
#ride{position:fixed;bottom:35px;left:175px;width:115px;height:55px;border-radius:14px;z-index:5}
#target{position:fixed;top:65px;left:12px;background:#102c40dd;color:white;padding:9px 12px;border-radius:10px;z-index:4}
#toast{position:fixed;bottom:15px;left:50%;transform:translateX(-50%);background:#102c40ee;color:white;padding:12px 18px;border-radius:12px;display:none;z-index:30}
#mapBox{position:fixed;bottom:15px;right:15px;width:190px;height:190px;background:#e8e5d8;border:3px solid white;border-radius:12px;overflow:hidden;z-index:4;box-shadow:0 3px 15px #0008}
#mapCanvas{width:100%;height:100%;display:block}
#mapLabel{position:absolute;top:5px;right:7px;background:#102c40d9;color:white;padding:4px 7px;border-radius:5px;font-size:11px}
#status{position:fixed;top:65px;right:12px;background:#102c40dd;color:white;padding:8px 11px;border-radius:9px;font-size:12px;z-index:4}
@media(max-width:600px){
 #help{display:none}
 #top{top:7px;right:7px;left:7px}
 .pill{font-size:12px;padding:8px}
 #mapBox{width:145px;height:145px;bottom:12px;right:12px}
 #joystick{width:115px;height:115px;bottom:18px;left:15px}
 #stick{left:32px;top:32px}
 #ride{left:140px;bottom:28px;width:95px}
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
 <p>ברוך הבא לתל אביב!</p>
 <button id="homeBtn">🏠 הבית שלי</button>
 <button id="shopBtn">🛒 חנות</button>
 <button id="workBtn">💼 עבודה</button>
 <button id="centerBtn">📍 מרכז תל אביב</button>
 <button id="rideBtn">🚗 כניסה / יציאה מרכב</button>
 <hr>
 <p>החשבון שלי</p>
 <button id="logoutBtn" class="secondary">יציאה מהחשבון</button>
</div>

<div id="target" class="hidden">יעד: <span id="targetName">מרכז תל אביב</span></div>
<div id="status" class="hidden">טוען את העיר...</div>
<div id="joystick" class="hidden"><div id="stick"></div></div>
<button id="ride" class="hidden">🚗 רכב</button>
<div id="help" class="hidden">WASD לתנועה · עכבר לסיבוב · גלגלת לזום · E להיכנס לרכב</div>
<div id="mapBox" class="hidden">
 <canvas id="mapCanvas" width="380" height="380"></canvas>
 <div id="mapLabel">מפת תל אביב</div>
</div>
<div id="toast"></div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

let token=localStorage.getItem("telaviv_token")||"";
let player=null,money=5000;
let scene,camera,renderer,character,vehicle;
let cars=[];
let angle=0,pitch=.22,cameraDistance=8;
let moveX=0,moveZ=0,lastTime=0;
let dragging=false,lastPointerX=0,lastPointerY=0;
let driving=false;
let mapData=null;
let mapCenter={lat:32.075,lon:34.775};
let worldReady=false;
let destination=null;

const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function message(t){$("message").textContent=t}
function toast(t){
 $("toast").textContent=t;
 $("toast").style.display="block";
 clearTimeout(toast.timer);
 toast.timer=setTimeout(()=>$("toast").style.display="none",2600);
}

function status(t){$("status").textContent=t}

async function api(path,method="GET",data=null){
 const options={method,headers:{"Content-Type":"application/json"}};
 if(token)options.headers.Authorization="Bearer "+token;
 if(data)options.body=JSON.stringify(data);
 const response=await fetch("/api/"+path,options);
 let result;
 try{result=await response.json()}catch(e){throw Error("השרת החזיר תשובה לא תקינה")}
 if(!response.ok)throw Error(result.details?result.error+" – "+result.details:result.error||"שגיאה");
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
  message("שם המשתמש חייב להכיל 3 עד 20 תווים");return;
 }
 if(password.length<4||password.length>20){
  message("הסיסמה חייבת להכיל 4 עד 20 תווים");return;
 }
 if(password!==$("regPass2").value){
  message("הסיסמאות אינן זהות");return;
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
  ["top","joystick","ride","help","target","mapBox","status"].forEach(id=>$(id).classList.remove("hidden"));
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
 setDestination(0,0,"הבית שלי");
};
$("centerBtn").onclick=()=>{
 $("side").classList.remove("open");
 setDestination(0,0,"מרכז תל אביב");
};
$("rideBtn").onclick=toggleDriving;
$("ride").onclick=toggleDriving;

function setDestination(x,z,name){
 destination=new THREE.Vector3(x,0,z);
 $("targetName").textContent=name;
 $("side").classList.remove("open");
 toast("היעד נבחר במפה");
}

/* יצירת עולם תלת-ממדי */
function mat(color,roughness=.85){
 return new THREE.MeshStandardMaterial({color,roughness});
}
function addBox(w,h,d,color,x,y,z,material=null){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material||mat(color));
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 scene.add(m);
 return m;
}
function addLine(points,color,width=1){
 const geo=new THREE.BufferGeometry().setFromPoints(points);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color,linewidth:width}));
 scene.add(line);
 return line;
}
function addTree(x,z){
 const trunk=new THREE.Mesh(
  new THREE.CylinderGeometry(.13,.23,2.2,9),
  mat(0x654329)
 );
 trunk.position.set(x,1.1,z);
 trunk.castShadow=true;
 scene.add(trunk);
 for(let i=0;i<5;i++){
  const crown=new THREE.Mesh(
   new THREE.IcosahedronGeometry(.65+Math.random()*.35,2),
   new THREE.MeshStandardMaterial({color:[0x315e32,0x39743c,0x477d3b][i%3],roughness:1})
  );
  crown.position.set(x+(Math.random()-.5)*.65,2.2+Math.random()*1.1,z+(Math.random()-.5)*.65);
  crown.scale.set(1,1.15,1);
  crown.castShadow=true;
  scene.add(crown);
 }
}
function addBuilding(x,z,w,d,h,color){
 const building=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,.8));
 building.position.set(x,h/2,z);
 building.castShadow=true;
 building.receiveShadow=true;
 scene.add(building);

 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.18,d+.12),mat(0xc9c3b7));
 roof.position.set(x,h+.08,z);
 scene.add(roof);

 const floors=Math.max(1,Math.floor(h/3));
 const cols=Math.max(1,Math.floor(w/1.8));
 for(let f=0;f<floors;f++){
  for(let c=0;c<cols;c++){
   const wx=x-w/2+.9+c*1.8;
   const wy=1.1+f*2.8;
   if(wy>h-.6)continue;
   const win=new THREE.Mesh(
    new THREE.PlaneGeometry(.85,1.15),
    new THREE.MeshStandardMaterial({color:0x7199a8,metalness:.25,roughness:.25})
   );
   win.position.set(wx,wy,z-d/2-.012);
   scene.add(win);
   const win2=win.clone();
   win2.position.z=z+d/2+.012;
   win2.rotation.y=Math.PI;
   scene.add(win2);
  }
 }
}
function addRoad(points,width=7){
 if(points.length<2)return;
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p.x,.055,p.z)));
 const mesh=new THREE.Mesh(
  new THREE.TubeGeometry(curve,Math.max(12,points.length*3),width/2,4,false),
  mat(0x35383b)
 );
 mesh.scale.y=.02;
 mesh.position.y=.03;
 mesh.receiveShadow=true;
 scene.add(mesh);
}
function makeCharacter(){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.85,5,10),mat(0x244e91));
 body.position.y=1.25;
 body.castShadow=true;
 g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),mat(0xd9ad85));
 head.position.y=2.12;
 head.castShadow=true;
 g.add(head);
 const legs=new THREE.Mesh(new THREE.BoxGeometry(.58,.7,.32),mat(0x252b35));
 legs.position.y=.4;
 g.add(legs);
 g.position.set(0,0,0);
 scene.add(g);
 return g;
}
function makeCar(color=0xb72c24){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.9,.65,3.7),mat(color,.45));
 body.position.y=.75;
 body.castShadow=true;
 g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.5,.72,1.9),new THREE.MeshStandardMaterial({color:0x8ca7b2,metalness:.3,roughness:.2}));
 cabin.position.set(0,1.35,-.15);
 cabin.castShadow=true;
 g.add(cabin);
 for(const x of [-.95,.95]){
  for(const z of [-1.2,1.2]){
   const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),mat(0x171717));
   wheel.rotation.z=Math.PI/2;
   wheel.position.set(x,.4,z);
   g.add(wheel);
  }
 }
 scene.add(g);
 return g;
}
function makeCars(){
 const colors=[0xc53d30,0xe4e4df,0x273d56,0xd2b34d,0x222222,0x477d72];
 for(let i=0;i<12;i++){
  const car=makeCar(colors[i%colors.length]);
  const axis=i%2;
  car.position.set(axis?(-55+i*9):(-65+i*11),0,axis?(-60+i*11):(-55+i*9));
  car.rotation.y=axis?Math.PI/2:0;
  cars.push({mesh:car,axis,speed:2.5+Math.random()*2,offset:i*13});
 }
}

/* מיקום גיאוגרפי -> מיקום בעולם */
const SCALE=90000;
function project(lat,lon){
 return {
  x:(lon-mapCenter.lon)*Math.cos(mapCenter.lat*Math.PI/180)*SCALE,
  z:-(lat-mapCenter.lat)*SCALE
 };
}
function createOSMBuilding(el){
 if(!el.geometry||el.geometry.length<3)return;
 const pts=el.geometry.map(p=>project(p.lat,p.lon));
 const center=pts.reduce((a,p)=>({x:a.x+p.x/pts.length,z:a.z+p.z/pts.length}),{x:0,z:0});
 const shape=new THREE.Shape();
 shape.moveTo(pts[0].x-center.x,-(pts[0].z-center.z));
 for(let i=1;i<pts.length;i++)shape.lineTo(pts[i].x-center.x,-(pts[i].z-center.z));
 shape.closePath();
 const height=parseFloat(el.tags?.height)||((parseInt(el.tags?.["building:levels"])||3)*3);
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});
 const mesh=new THREE.Mesh(geometry,mat(0xd4c6ae));
 mesh.rotation.x=-Math.PI/2;
 mesh.position.set(center.x,0,center.z);
 mesh.castShadow=true;
 mesh.receiveShadow=true;
 scene.add(mesh);
}
function createOSMRoad(el){
 if(!el.geometry||el.geometry.length<2)return;
 const pts=el.geometry.map(p=>project(p.lat,p.lon));
 const points=pts.map(p=>new THREE.Vector3(p.x,.07,p.z));
 const type=el.tags?.highway;
 const width=type==="primary"?9:type==="secondary"?7:type==="tertiary"?6:4.5;
 const curve=new THREE.CatmullRomCurve3(points);
 const mesh=new THREE.Mesh(
  new THREE.TubeGeometry(curve,Math.max(8,points.length*2),width/2,5,false),
  mat(0x393b3e)
 );
 mesh.scale.y=.02;
 mesh.position.y=.04;
 mesh.receiveShadow=true;
 scene.add(mesh);
}
function createFallbackCity(){
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),mat(0x81916c));
 ground.rotation.x=-Math.PI/2;
 ground.receiveShadow=true;
 scene.add(ground);
 for(let i=-5;i<=5;i++){
  const p=i*22;
  addBox(7,.08,260,0x36393c,p,.05,0);
  addBox(260,.08,7,0x36393c,0,.05,p);
  addBox(1,.1,260,0xc3bba7,p-5,.06,0);
  addBox(1,.1,260,0xc3bba7,p+5,.06,0);
 }
 for(let x=-110;x<=110;x+=22){
  for(let z=-110;z<=110;z+=22){
   if(Math.abs(x)<15&&Math.abs(z)<15)continue;
   addBuilding(x+7,z+7,10,10,9+(Math.abs(x+z)%4)*3,0xd7c6ae);
   if((x+z)%2===0)addTree(x-4,z+4);
  }
 }
}
async function loadOSMCity(){
 status("טוען רחובות ובניינים מתל אביב...");
 const query=\`[out:json][timeout:25];
 (
 way["highway"~"^(primary|secondary|tertiary|residential|living_street|service)$"](32.065,34.755,32.09,34.795);
 way["building"](32.065,34.755,32.09,34.795);
 );
 out body geom;\`;
 try{
  const response=await fetch("https://overpass-api.de/api/interpreter",{
   method:"POST",
   headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},
   body:"data="+encodeURIComponent(query)
  });
  if(!response.ok)throw Error("שירות המפות לא זמין");
  const data=await response.json();
  const elements=data.elements||[];
  let roads=0,buildings=0;
  for(const el of elements){
   if(el.tags?.building){
    createOSMBuilding(el);buildings++;
   }else if(el.tags?.highway){
    createOSMRoad(el);roads++;
   }
  }
  if(roads===0||buildings===0)throw Error("לא התקבלו מספיק נתוני מפה");
  status("תל אביב נטענה · "+buildings+" מבנים · "+roads+" רחובות");
  mapData=elements;
  return true;
 }catch(e){
  console.warn("OSM unavailable:",e);
  status("נתוני תל אביב לא נטענו · מוצגת עיר חלופית");
  createFallbackCity();
  toast("לא הצלחנו לטעון את מפת תל אביב. מוצגת מפה חלופית.");
  return false;
 }
}

function setupLights(){
 scene.background=new THREE.Color(0x9fc8df);
 scene.fog=new THREE.Fog(0x9fc8df,100,360);
 scene.add(new THREE.HemisphereLight(0xffffff,0x65745c,2));
 const sun=new THREE.DirectionalLight(0xfff0d8,2.4);
 sun.position.set(-80,120,60);
 sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 sun.shadow.camera.left=-150;
 sun.shadow.camera.right=150;
 sun.shadow.camera.top=150;
 sun.shadow.camera.bottom=-150;
 scene.add(sun);
}
function startWorld(){
 const root=$("game");
 root.innerHTML="";
 scene=new THREE.Scene();
 camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,900);
 renderer=new THREE.WebGLRenderer({antialias:true});
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.1;
 root.appendChild(renderer.domElement);
 setupLights();
 character=makeCharacter();
 vehicle=makeCar(0x1764a4);
 vehicle.visible=false;
 makeCars();
 createFallbackCity();
 loadOSMCity().then(ok=>{
  if(ok){
   // המפה האמיתית מוצגת בנוסף למשטח העירוני.
   // הרחובות והמבנים נטענים מנתוני OpenStreetMap.
  }
 });
 angle=0;
 pitch=.22;
 cameraDistance=8;
 lastTime=performance.now();
 worldReady=true;
 requestAnimationFrame(loop);
 setupPointerControls();
}

function toggleDriving(){
 if(!vehicle||!character)return;
 if(!driving){
  if(character.position.distanceTo(vehicle.position)>5){
   vehicle.position.copy(character.position);
   vehicle.position.y=0;
   vehicle.rotation.y=character.rotation.y;
  }
  driving=true;
  vehicle.visible=true;
  character.visible=false;
  toast("נכנסת לרכב. השתמש בחצים או ב-WASD לנהיגה.");
 }else{
  character.position.copy(vehicle.position);
  character.position.x+=2;
  character.visible=true;
  vehicle.visible=false;
  driving=false;
  toast("יצאת מהרכב");
 }
}
function loop(now){
 requestAnimationFrame(loop);
 if(!renderer||!character)return;
 const dt=Math.min((now-lastTime)/1000,.05);
 lastTime=now;
 const forward=moveZ;
 const sideways=moveX;
 const speed=(driving?17:5.5)*dt;
 const direction=new THREE.Vector3(
  Math.sin(angle)*forward+Math.cos(angle)*sideways,
  0,
  Math.cos(angle)*forward-Math.sin(angle)*sideways
 );
 if(direction.length()>0){
  direction.normalize();
  if(driving){
   vehicle.position.addScaledVector(direction,speed);
   vehicle.rotation.y=Math.atan2(direction.x,direction.z);
  }else{
   character.position.addScaledVector(direction,speed);
   character.rotation.y=Math.atan2(direction.x,direction.z);
  }
 }
 if(driving){
  vehicle.position.x=clamp(vehicle.position.x,-160,160);
  vehicle.position.z=clamp(vehicle.position.z,-160,160);
 }else{
  character.position.x=clamp(character.position.x,-160,160);
  character.position.z=clamp(character.position.z,-160,160);
 }
 const subject=driving?vehicle:character;
 cars.forEach(car=>{
  car.offset+=car.speed*dt;
  if(car.axis===0){
   car.mesh.position.x+=car.speed*dt;
   if(car.mesh.position.x>140)car.mesh.position.x=-140;
  }else{
   car.mesh.position.z+=car.speed*dt;
   if(car.mesh.position.z>140)car.mesh.position.z=-140;
  }
 });
 const horizontal=Math.cos(pitch)*cameraDistance;
 const vertical=Math.sin(pitch)*cameraDistance;
 const desired=new THREE.Vector3(
  subject.position.x-Math.sin(angle)*horizontal,
  subject.position.y+vertical+1.2,
  subject.position.z-Math.cos(angle)*horizontal
 );
 camera.position.lerp(desired,.16);
 camera.lookAt(
  subject.position.x,
  subject.position.y+(driving?1.2:1.5),
  subject.position.z
 );
 if(destination&&subject.position.distanceTo(destination)<4){
  toast("הגעת ליעד!");
  destination=null;
 }
 drawMiniMap(subject);
 renderer.render(scene,camera);
}

/* שליטה במצלמה: סיבוב מהיר, 360 מעלות והטיה למעלה/למטה */
function setupPointerControls(){
 const el=renderer.domElement;
 el.style.touchAction="none";
 el.addEventListener("pointerdown",e=>{
  if(e.target.closest("button"))return;
  dragging=true;
  lastPointerX=e.clientX;
  lastPointerY=e.clientY;
  el.setPointerCapture(e.pointerId);
 });
 el.addEventListener("pointermove",e=>{
  if(!dragging)return;
  const dx=e.clientX-lastPointerX;
  const dy=e.clientY-lastPointerY;
  lastPointerX=e.clientX;
  lastPointerY=e.clientY;
  angle-=dx*.012;
  pitch=clamp(pitch+dy*.009,-.45,1.25);
 });
 el.addEventListener("pointerup",()=>dragging=false);
 el.addEventListener("pointercancel",()=>dragging=false);
 el.addEventListener("wheel",e=>{
  e.preventDefault();
  cameraDistance=clamp(cameraDistance+e.deltaY*.012,3,22);
 },{passive:false});
}

function drawMiniMap(subject){
 const canvas=$("mapCanvas");
 const ctx=canvas.getContext("2d");
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 ctx.fillStyle="#e7e4d8";
 ctx.fillRect(0,0,w,h);
 const scale=1.15;
 ctx.save();
 ctx.translate(w/2-subject.position.x*scale,h/2-subject.position.z*scale);
 ctx.strokeStyle="#b7b4a9";
 ctx.lineWidth=4;
 if(mapData){
  for(const el of mapData){
   if(!el.tags?.highway||!el.geometry)continue;
   ctx.beginPath();
   el.geometry.forEach((p,i)=>{
    const q=project(p.lat,p.lon);
    if(i===0)ctx.moveTo(q.x*scale,q.z*scale);
    else ctx.lineTo(q.x*scale,q.z*scale);
   });
   ctx.stroke();
  }
 }else{
  ctx.strokeStyle="#aaa69b";
  ctx.lineWidth=7;
  for(let p=-140;p<=140;p+=22){
   ctx.beginPath();ctx.moveTo(p*scale,-180*scale);ctx.lineTo(p*scale,180*scale);ctx.stroke();
   ctx.beginPath();ctx.moveTo(-180*scale,p*scale);ctx.lineTo(180*scale,p*scale);ctx.stroke();
  }
 }
 ctx.restore();
 ctx.fillStyle="#df2727";
 ctx.beginPath();
 ctx.arc(w/2,h/2,9,0,Math.PI*2);
 ctx.fill();
 ctx.strokeStyle="white";
 ctx.lineWidth=3;
 ctx.stroke();
 ctx.fillStyle="#183f8c";
 ctx.font="bold 20px Arial";
 ctx.textAlign="center";
 ctx.fillText("▲",w/2,h/2-13);
}

/* מקלדת */
const keys={};
window.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 keys[k]=true;
 if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();
 if(k==="e")toggleDriving();
});
window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false});

function readKeys(){
 if(joyPointer!==null)return;
 moveZ=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 moveX=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
}
setInterval(readKeys,30);

/* חוגת תנועה: שמאל שמאלה וימין ימינה */
const joy=$("joystick"),stick=$("stick");
let joyPointer=null;
let joyCenter=window.innerWidth<600?32:39;
function updateJoy(e){
 const r=joy.getBoundingClientRect();
 let x=e.clientX-(r.left+r.width/2);
 let y=e.clientY-(r.top+r.height/2);
 const max=42,len=Math.hypot(x,y);
 if(len>max){x=x/len*max;y=y/len*max}
 stick.style.left=(joyCenter+x)+"px";
 stick.style.top=(joyCenter+y)+"px";
 moveX=x/max;
 moveZ=-y/max;
}
joy.addEventListener("pointerdown",e=>{
 joyPointer=e.pointerId;
 joy.setPointerCapture(joyPointer);
 updateJoy(e);
});
joy.addEventListener("pointermove",e=>{
 if(e.pointerId===joyPointer)updateJoy(e);
});
function resetJoy(){
 joyPointer=null;
 stick.style.left=joyCenter+"px";
 stick.style.top=joyCenter+"px";
 moveX=0;moveZ=0;
}
joy.addEventListener("pointerup",resetJoy);
joy.addEventListener("pointercancel",resetJoy);

window.addEventListener("resize",()=>{
 if(!camera||!renderer)return;
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 joyCenter=innerWidth<600?32:39;
});

if(token)enterGame();
</script>
</body>
</html>`;

function json(data,status=200){
 return new Response(JSON.stringify(data),{status,headers:HEADERS});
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
  "raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]
 );
 const bits=await crypto.subtle.deriveBits({
  name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"
 },key,256);
 return base64(bits);
}
async function verifyPassword(password,salt,expected){
 const actual=await passwordHash(password,fromBase64(salt));
 return actual===expected;
}

async function initialize(db){
 await db.prepare(\`
  CREATE TABLE IF NOT EXISTS players (
   id TEXT PRIMARY KEY,
   name TEXT NOT NULL,
   money INTEGER NOT NULL DEFAULT 5000,
   location TEXT NOT NULL DEFAULT 'center',
   created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
 \`).run();

 await db.prepare(\`
  CREATE TABLE IF NOT EXISTS sessions (
   token TEXT PRIMARY KEY,
   player_id TEXT NOT NULL,
   created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
 \`).run();

 await db.prepare(\`
  CREATE TABLE IF NOT EXISTS accounts (
   username TEXT PRIMARY KEY COLLATE NOCASE,
   player_id TEXT NOT NULL UNIQUE,
   password_salt TEXT NOT NULL,
   password_hash TEXT NOT NULL,
   created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
 \`).run();
}

async function getPlayer(request,db){
 const token=request.headers.get("Authorization")?.replace(/^Bearer\\s+/i,"");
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
 if(!env.DB)return json({error:"מסד הנתונים DB לא מחובר"},500);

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
  return json({error:"שגיאה באתחול מסד הנתונים",details:e.message},500);
 }

 if(path==="/api/health"&&request.method==="GET"){
  return json({status:"פעיל",project:"TEL AVIV LIFE",database:"מחובר"});
 }

 if(path==="/api/register"&&request.method==="POST"){
  try{
   const body=await request.json();
   const name=String(body.name||"").trim();
   const password=String(body.password||"");

   if(!/^[\\p{L}\\p{N} _-]{3,20}$/u.test(name)){
    return json({error:"שם המשתמש חייב להכיל 3 עד 20 אותיות, מספרים או רווחים"},400);
   }
   if(password.length<4||password.length>20){
    return json({error:"הסיסמה חייבת להכיל 4 עד 20 תווים"},400);
   }

   const existing=await env.DB.prepare(
    "SELECT username FROM accounts WHERE username=? COLLATE NOCASE"
   ).bind(name).first();
   if(existing)return json({error:"שם המשתמש כבר תפוס"},409);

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

   return json({message:"החשבון נוצר בהצלחה",token});
  }catch(e){
   return json({error:"שגיאה בהרשמה",details:e.message},500);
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

   if(!account)return json({error:"שם משתמש או סיסמה שגויים"},401);
   if(!await verifyPassword(password,account.password_salt,account.password_hash)){
    return json({error:"שם משתמש או סיסמה שגויים"},401);
   }

   const token=randomToken();
   await env.DB.prepare(
    "INSERT INTO sessions(token,player_id) VALUES(?,?)"
   ).bind(token,account.player_id).run();

   return json({message:"התחברת בהצלחה",token});
  }catch(e){
   return json({error:"שגיאה בהתחברות",details:e.message},500);
  }
 }

 if(path==="/api/logout"&&request.method==="POST"){
  const token=request.headers.get("Authorization")?.replace(/^Bearer\\s+/i,"");
  if(token){
   await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(token).run();
  }
  return json({message:"התנתקת"});
 }

 const player=await getPlayer(request,env.DB);
 if(!player)return json({error:"יש להתחבר תחילה"},401);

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
   return json({message:"עבדת וקיבלת 250 שקלים",money:updated.money});
  }

  if(body.type==="buy_food"){
   const result=await env.DB.prepare(
    "UPDATE players SET money=money-30 WHERE id=? AND money>=30"
   ).bind(player.id).run();
   if(!result.meta.changes)return json({error:"אין מספיק כסף"},400);
   const updated=await env.DB.prepare(
    "SELECT money FROM players WHERE id=?"
   ).bind(player.id).first();
   return json({message:"קנית אוכל ב-30 שקלים",money:updated.money});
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
   return json({error:"אירעה שגיאה בשרת",details:error.message},500);
  }
 }
};
