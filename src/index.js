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
<link href="https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Widgets/widgets.css" rel="stylesheet">
<script src="https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Cesium.js"></script>
<style>
*{box-sizing:border-box}
html,body,#game{width:100%;height:100%;margin:0;overflow:hidden}
body{font-family:Arial,sans-serif;background:#b5d3e2;color:#172033}
#game{position:fixed;inset:0}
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
#toast{position:fixed;bottom:15px;left:50%;transform:translateX(-50%);background:#102c40ee;color:white;padding:12px 18px;border-radius:12px;display:none;z-index:30;max-width:90%;text-align:center}
#mapBox{position:fixed;bottom:15px;right:15px;width:175px;height:175px;background:#e8e5d8;border:3px solid white;border-radius:12px;overflow:hidden;z-index:4;box-shadow:0 3px 15px #0008}
#mapCanvas{width:100%;height:100%;display:block}
#mapLabel{position:absolute;top:5px;right:7px;background:#102c40d9;color:white;padding:4px 7px;border-radius:5px;font-size:11px}
#status{position:fixed;top:65px;right:12px;background:#102c40dd;color:white;padding:8px 11px;border-radius:9px;font-size:12px;z-index:4;max-width:80%}
#loading{position:fixed;inset:0;background:#102c40dd;color:white;display:flex;align-items:center;justify-content:center;text-align:center;z-index:15;padding:25px;font-size:18px}
@media(max-width:600px){
#help{display:none}
#top{top:7px;right:7px;left:7px}
.pill{font-size:12px;padding:8px}
#mapBox{width:135px;height:135px;bottom:12px;right:12px}
#joystick{width:115px;height:115px;bottom:18px;left:15px}
#stick{left:32px;top:32px}
#ride{left:140px;bottom:28px;width:95px}
}
</style>
</head>
<body>
<div id="game"></div>

<div id="loading">טוען את תל אביב התלת־ממדית...<br>זה עשוי לקחת מעט זמן.</div>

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
 <button id="marketBtn">🛍️ השוק</button>
 <button id="beachBtn">🏖️ חוף הים</button>
 <button id="rideBtn">🚗 כניסה / יציאה מרכב</button>
 <hr>
 <p>החשבון שלי</p>
 <button id="logoutBtn" class="secondary">יציאה מהחשבון</button>
</div>

<div id="target" class="hidden">יעד: <span id="targetName">מרכז תל אביב</span></div>
<div id="status" class="hidden">טוען את העיר...</div>
<div id="joystick" class="hidden"><div id="stick"></div></div>
<button id="ride" class="hidden">🚗 רכב</button>
<div id="help" class="hidden">WASD לתנועה · גרירת עכבר לסיבוב · גלגלת לזום · E לרכב</div>
<div id="mapBox" class="hidden">
 <canvas id="mapCanvas" width="350" height="350"></canvas>
 <div id="mapLabel">מפת תל אביב</div>
</div>
<div id="toast"></div>

<script>
const ION_TOKEN = __ION_TOKEN__;
const BUILDINGS_ASSET_ID = 96188;

let token = localStorage.getItem("telaviv_token") || "";
let player = null;
let money = 5000;
let viewer = null;
let character = null;
let vehicle = null;
let driving = false;
let angle = 0;
let pitch = -0.32;
let cameraDistance = 13;
let moveX = 0;
let moveZ = 0;
let lastTime = performance.now();
let dragging = false;
let lastPointerX = 0;
let lastPointerY = 0;
let destination = null;
let roads = [];
let pedestrians = [];
let traffic = [];
let worldReady = false;
let buildingTileset = null;
let npcClock = 0;

const CENTER = {lat:32.075,lon:34.775};
const SCALE = 1;
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

function message(t){$("message").textContent=t}
function status(t){$("status").textContent=t}
function toast(t){
 $("toast").textContent=t;
 $("toast").style.display="block";
 clearTimeout(toast.timer);
 toast.timer=setTimeout(()=>$("toast").style.display="none",2800);
}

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
  await startWorld();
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

function setDestination(lat,lon,name){
 destination={lat,lon,name};
 $("targetName").textContent=name;
 $("side").classList.remove("open");
 toast("היעד נבחר: "+name);
}
$("homeBtn").onclick=()=>setDestination(CENTER.lat,CENTER.lon,"הבית שלי");
$("centerBtn").onclick=()=>setDestination(CENTER.lat,CENTER.lon,"מרכז תל אביב");
$("marketBtn").onclick=()=>setDestination(32.0685,34.7695,"השוק");
$("beachBtn").onclick=()=>setDestination(32.0785,34.765,"חוף הים");
$("rideBtn").onclick=toggleDriving;
$("ride").onclick=toggleDriving;

function offsetPosition(lat,lon,east,north){
 const lat2=lat+north/111320;
 const lon2=lon+east/(111320*Math.cos(lat*Math.PI/180));
 return {lat:lat2,lon:lon2};
}
function movePoint(point,east,north){
 const p=offsetPosition(point.lat,point.lon,east,north);
 point.lat=p.lat;
 point.lon=p.lon;
}
function distanceMeters(a,b){
 const north=(a.lat-b.lat)*111320;
 const east=(a.lon-b.lon)*111320*Math.cos(a.lat*Math.PI/180);
 return Math.hypot(north,east);
}
function cart(lat,lon,height){
 return Cesium.Cartesian3.fromDegrees(lon,lat,height||0);
}
function setEntityPosition(entity,lat,lon,height){
 entity.position=cart(lat,lon,height||0);
}

function createHuman(lat,lon,shirtColor,skinColor,pantsColor){
 const group={lat,lon,heading:Math.random()*Math.PI*2,speed:0.45+Math.random()*0.5,phase:Math.random()*6.28,wait:0,parts:[]};
 const shirt=Cesium.Color.fromCssColorString(shirtColor);
 const skin=Cesium.Color.fromCssColorString(skinColor);
 const pants=Cesium.Color.fromCssColorString(pantsColor);

 function part(name,height,radii,color){
  const e=viewer.entities.add({
   name:name,
   position:cart(lat,lon,height),
   ellipsoid:{
    radii:new Cesium.Cartesian3(radii[0],radii[1],radii[2]),
    material:color,
    outline:true,
    outlineColor:Cesium.Color.BLACK.withAlpha(0.12)
   }
  });
  group.parts.push({entity:e,height});
  return e;
 }

 // גוף, ראש, ידיים ורגליים – דמות תלת־ממדית
 part("גוף",1.05,[0.24,0.16,0.39],shirt);
 part("ראש",1.63,[0.17,0.17,0.19],skin);
 part("רגל ימין",0.43,[0.105,0.12,0.31],pants);
 part("רגל שמאל",0.43,[0.105,0.12,0.31],pants);
 part("יד ימין",1.02,[0.085,0.09,0.31],shirt);
 part("יד שמאל",1.02,[0.085,0.09,0.31],shirt);

 group.update=function(time,dt){
  if(group.wait>0){
   group.wait-=dt;
   return;
  }
  group.phase+=dt*group.speed*5;
  if(Math.random()<0.002)group.wait=1.5+Math.random()*3;
  if(Math.random()<0.008)group.heading+=(Math.random()-.5)*1.8;

  const forward=group.speed*dt;
  const east=Math.sin(group.heading)*forward;
  const north=Math.cos(group.heading)*forward;
  movePoint(group,east,north);

  // שמירה על אזור המשחק
  if(distanceMeters(group,{lat:CENTER.lat,lon:CENTER.lon})>190){
   group.heading+=Math.PI;
   movePoint(group,-east*2,-north*2);
  }

  const side=Math.cos(group.heading);
  const front=Math.sin(group.heading);
  const swing=Math.sin(group.phase)*0.12;

  const positions=[
   [0,0,1.05],
   [0,0,1.63],
   [-0.12+swing,0,0.43],
   [0.12-swing,0,0.43],
   [-0.27-swing,0,1.02],
   [0.27+swing,0,1.02]
  ];

  group.parts.forEach((p,i)=>{
   const v=positions[i];
   const eastOffset=v[0]*side+v[1]*front;
   const northOffset=v[0]*front-v[1]*side;
   const pos=offsetPosition(group.lat,group.lon,eastOffset,northOffset);
   setEntityPosition(p.entity,pos.lat,pos.lon,v[2]);
  });
 };

 return group;
}

function createPedestrians(){
 const shirts=["#24558a","#a34b35","#387b56","#6c477f","#d0a34c","#eeeeea","#303b48","#b45b83"];
 const skins=["#d5a17d","#bd8967","#edc5a0","#95674e"];
 const pants=["#252c36","#343c48","#454545","#263b35"];

 for(let i=0;i<22;i++){
  const lat=CENTER.lat+(Math.random()-.5)*0.0026;
  const lon=CENTER.lon+(Math.random()-.5)*0.0034;
  const npc=createHuman(
   lat,lon,
   shirts[i%shirts.length],
   skins[i%skins.length],
   pants[i%pants.length]
  );
  pedestrians.push(npc);
 }
 status("התושבים נכנסו לעיר");
}

function createPlayer(){
 const shirt=Cesium.Color.fromCssColorString("#1859a9");
 const skin=Cesium.Color.fromCssColorString("#d9ad85");
 const pants=Cesium.Color.fromCssColorString("#252b35");

 character={
  lat:CENTER.lat,
  lon:CENTER.lon,
  heading:0,
  entity:viewer.entities.add({
   name:"השחקן",
   position:cart(CENTER.lat,CENTER.lon,1.05),
   ellipsoid:{
    radii:new Cesium.Cartesian3(0.32,0.32,0.78),
    material:shirt,
    outline:true,
    outlineColor:Cesium.Color.WHITE
   }
  }),
  head:viewer.entities.add({
   position:cart(CENTER.lat,CENTER.lon,1.9),
   ellipsoid:{radii:new Cesium.Cartesian3(0.22,0.22,0.23),material:skin}
  }),
  legs:viewer.entities.add({
   position:cart(CENTER.lat,CENTER.lon,0.35),
   ellipsoid:{radii:new Cesium.Cartesian3(0.27,0.27,0.38),material:pants}
  })
 };
}

function createVehicle(){
 vehicle={
  lat:CENTER.lat,
  lon:CENTER.lon,
  heading:0,
  parts:[]
 };
 const body=viewer.entities.add({
  name:"הרכב שלי",
  position:cart(vehicle.lat,vehicle.lon,0.7),
  box:{
   dimensions:new Cesium.Cartesian3(2,4,1.2),
   material:Cesium.Color.fromCssColorString("#1764a4"),
   outline:true,
   outlineColor:Cesium.Color.WHITE
  },
  orientation:Cesium.Transforms.headingPitchRollQuaternion(
   cart(vehicle.lat,vehicle.lon,0),
   new Cesium.HeadingPitchRoll(0,0,0)
  )
 });
 vehicle.entity=body;
 vehicle.visible=false;
 body.show=false;
}

function updateVehicle(){
 if(!vehicle)return;
 vehicle.entity.position=cart(vehicle.lat,vehicle.lon,0.7);
 vehicle.entity.orientation=Cesium.Transforms.headingPitchRollQuaternion(
  cart(vehicle.lat,vehicle.lon,0),
  new Cesium.HeadingPitchRoll(vehicle.heading,0,0)
 );
}

function createTraffic(){
 const colors=["#c53d30","#e4e4df","#273d56","#d2b34d","#222222","#477d72"];
 for(let i=0;i<9;i++){
  const lat=CENTER.lat+(Math.random()-.5)*0.002;
  const lon=CENTER.lon+(Math.random()-.5)*0.002;
  const entity=viewer.entities.add({
   name:"רכב עירוני",
   position:cart(lat,lon,0.55),
   box:{
    dimensions:new Cesium.Cartesian3(1.8,3.8,1.2),
    material:Cesium.Color.fromCssColorString(colors[i%colors.length])
   }
  });
  traffic.push({
   entity,lat,lon,
   heading:Math.random()*6.28,
   speed:1.5+Math.random()*2.5,
   phase:i
  });
 }
}

function updateTraffic(dt){
 traffic.forEach(car=>{
  car.phase+=dt;
  const east=Math.sin(car.heading)*car.speed*dt;
  const north=Math.cos(car.heading)*car.speed*dt;
  movePoint(car,east,north);
  if(distanceMeters(car,{lat:CENTER.lat,lon:CENTER.lon})>180){
   car.heading+=Math.PI;
  }
  car.entity.position=cart(car.lat,car.lon,0.55);
  car.entity.orientation=Cesium.Transforms.headingPitchRollQuaternion(
   cart(car.lat,car.lon,0),
   new Cesium.HeadingPitchRoll(car.heading,0,0)
  );
 });
}

async function loadRoads(){
 status("טוען כבישים ורחובות...");
 const query='[out:json][timeout:25];(way["highway"~"^(primary|secondary|tertiary|residential|living_street|service)$"](32.065,34.755,32.09,34.795););out geom;';
 const endpoints=[
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
 ];
 let data=null;

 for(const endpoint of endpoints){
  try{
   const response=await fetch(endpoint,{
    method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},
    body:"data="+encodeURIComponent(query)
   });
   if(!response.ok)continue;
   data=await response.json();
   if(data.elements&&data.elements.length)break;
  }catch(e){}
 }

 if(!data||!data.elements){
  status("הכבישים לא נטענו. המבנים עדיין יכולים להופיע.");
  return;
 }

 let count=0;
 for(const el of data.elements){
  if(!el.geometry||el.geometry.length<2)continue;
  const positions=[];
  el.geometry.forEach(p=>positions.push(p.lon,p.lat,0.12));
  const type=el.tags&&el.tags.highway;
  const width=type==="primary"?8:type==="secondary"?6:type==="tertiary"?5:3.5;
  const entity=viewer.entities.add({
   polyline:{
    positions:Cesium.Cartesian3.fromDegreesArrayHeights(positions),
    width:width,
    material:Cesium.Color.fromCssColorString("#45484b"),
    clampToGround:false
   }
  });
  roads.push(entity);
  count++;
 }
 status("הכבישים נטענו · "+count+" מקטעים");
}

async function loadBuildings(){
 status("טוען את בנייני תל אביב בתלת־ממד...");
 try{
  const tileset=await Cesium.Cesium3DTileset.fromIonAssetId(BUILDINGS_ASSET_ID);
  viewer.scene.primitives.add(tileset);
  await tileset.readyPromise;
  status("מבני תל אביב בתלת־ממד נטענו");
 }catch(e){
  console.error("Buildings error",e);
  status("לא הצלחנו לטעון את המבנים. בדוק את הרשאת Cesium ואת החיבור.");
  toast("טעינת המבנים נכשלה. בדוק שהנכס 96188 זמין לחשבון שלך.");
 }
}

async function startWorld(){
 try{
  if(!ION_TOKEN){
   throw new Error("חסר CESIUM_TOKEN בהגדרות Worker");
  }

  Cesium.Ion.defaultAccessToken=ION_TOKEN;

  viewer=new Cesium.Viewer("game",{
   animation:false,
   timeline:false,
   geocoder:false,
   homeButton:false,
   sceneModePicker:false,
   baseLayerPicker:false,
   navigationHelpButton:false,
   fullscreenButton:false,
   infoBox:false,
   selectionIndicator:false,
   shouldAnimate:true,
   terrainProvider:await Cesium.CesiumTerrainProvider.fromIonAssetId(1)
  });

  viewer.scene.globe.depthTestAgainstTerrain=false;
  viewer.scene.globe.enableLighting=true;
  viewer.scene.skyAtmosphere.show=true;
  viewer.scene.fog.enabled=true;
  viewer.scene.screenSpaceCameraController.enableRotate=false;
  viewer.scene.screenSpaceCameraController.enableTranslate=false;
  viewer.scene.screenSpaceCameraController.enableZoom=false;
  viewer.scene.screenSpaceCameraController.enableTilt=false;
  viewer.scene.screenSpaceCameraController.enableLook=false;

  viewer.imageryLayers.removeAll();
  viewer.imageryLayers.addImageryProvider(
   new Cesium.OpenStreetMapImageryProvider({
    url:"https://tile.openstreetmap.org/"
   })
  );

  viewer.camera.setView({
   destination:Cesium.Cartesian3.fromDegrees(CENTER.lon,CENTER.lat,650),
   orientation:{
    heading:0,
    pitch:Cesium.Math.toRadians(-55),
    roll:0
   }
  });

  createPlayer();
  createVehicle();
  createPedestrians();
  createTraffic();

  await loadBuildings();
  loadRoads();

  worldReady=true;
  $("loading").classList.add("hidden");
  status("העיר מוכנה · אפשר להתחיל לשחק");
  lastTime=performance.now();
  requestAnimationFrame(gameLoop);
  setupCameraControls();
 }catch(e){
  console.error(e);
  $("loading").textContent="לא הצלחנו לטעון את העיר: "+e.message+" · בדוק את CESIUM_TOKEN ואת החיבור לאינטרנט.";
  status("שגיאה בטעינת העיר");
 }
}

function toggleDriving(){
 if(!worldReady||!vehicle||!character)return;
 if(!driving){
  if(distanceMeters(character,vehicle)>5){
   vehicle.lat=character.lat;
   vehicle.lon=character.lon;
   vehicle.heading=character.heading;
  }
  driving=true;
  vehicle.visible=true;
  vehicle.entity.show=true;
  character.entity.show=false;
  character.head.show=false;
  character.legs.show=false;
  toast("נכנסת לרכב. סע באמצעות החוגה או WASD.");
 }else{
  const p=offsetPosition(vehicle.lat,vehicle.lon,2,0);
  character.lat=p.lat;
  character.lon=p.lon;
  character.heading=vehicle.heading;
  driving=false;
  vehicle.visible=false;
  vehicle.entity.show=false;
  character.entity.show=true;
  character.head.show=true;
  character.legs.show=true;
  updatePlayerPosition();
  toast("יצאת מהרכב");
 }
}
function updatePlayerPosition(){
 if(!character)return;
 setEntityPosition(character.entity,character.lat,character.lon,1.05);
 setEntityPosition(character.head,character.lat,character.lon,1.9);
 setEntityPosition(character.legs,character.lat,character.lon,0.35);
}

function updateCamera(){
 const subject=driving?vehicle:character;
 if(!subject)return;

 const meters=cameraDistance;
 const north=-Math.cos(angle)*meters;
 const east=-Math.sin(angle)*meters;
 const pos=offsetPosition(subject.lat,subject.lon,east,north);
 const height=meters*0.65+4;

 viewer.camera.setView({
  destination:Cesium.Cartesian3.fromDegrees(pos.lon,pos.lat,height),
  orientation:{
   heading:angle,
   pitch:pitch,
   roll:0
  }
 });
}

function gameLoop(now){
 if(!worldReady||!viewer)return;
 requestAnimationFrame(gameLoop);

 const dt=Math.min((now-lastTime)/1000,0.05);
 lastTime=now;
 npcClock+=dt;

 const forward=moveZ;
 const sideways=moveX;
 const speed=(driving?13:4.2)*dt;
 const subject=driving?vehicle:character;

 const east=(Math.sin(angle)*forward+Math.cos(angle)*sideways)*speed;
 const north=(Math.cos(angle)*forward-Math.sin(angle)*sideways)*speed;

 if(Math.abs(forward)+Math.abs(sideways)>0.01){
  movePoint(subject,east,north);
  subject.heading=Math.atan2(east,north);
  if(driving)updateVehicle();
  else updatePlayerPosition();
 }

 pedestrians.forEach(npc=>npc.update(npcClock,dt));
 updateTraffic(dt);

 if(destination){
  const d=distanceMeters(subject,destination);
  if(d<12){
   toast("הגעת ליעד: "+destination.name);
   destination=null;
  }
 }

 updateCamera();
 drawMiniMap(subject);
}

function setupCameraControls(){
 const canvas=viewer.canvas;
 canvas.style.touchAction="none";

 canvas.addEventListener("pointerdown",e=>{
  if(e.target.closest("button"))return;
  dragging=true;
  lastPointerX=e.clientX;
  lastPointerY=e.clientY;
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener("pointermove",e=>{
  if(!dragging)return;
  const dx=e.clientX-lastPointerX;
  const dy=e.clientY-lastPointerY;
  lastPointerX=e.clientX;
  lastPointerY=e.clientY;
  angle-=dx*0.009;
  pitch=clamp(pitch+dy*0.004,-1.05,-0.12);
 });
 canvas.addEventListener("pointerup",()=>dragging=false);
 canvas.addEventListener("pointercancel",()=>dragging=false);
 canvas.addEventListener("wheel",e=>{
  e.preventDefault();
  cameraDistance=clamp(cameraDistance+e.deltaY*0.018,5,35);
 },{passive:false});
}

function drawMiniMap(subject){
 const canvas=$("mapCanvas");
 const ctx=canvas.getContext("2d");
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 ctx.fillStyle="#e7e4d8";
 ctx.fillRect(0,0,w,h);

 const scale=42000;
 ctx.save();
 ctx.translate(w/2,h/2);
 ctx.strokeStyle="#aaa99f";
 ctx.lineWidth=3;

 roads.forEach(()=>{});
 // רשת רחובות כללית במפת העזר
 for(let i=-5;i<=5;i++){
  const p=i*35;
  ctx.beginPath();ctx.moveTo(p,-h);ctx.lineTo(p,h);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-w,p);ctx.lineTo(w,p);ctx.stroke();
 }

 const dx=(subject.lon-CENTER.lon)*111320*Math.cos(CENTER.lat*Math.PI/180)*scale/1000;
 const dy=-(subject.lat-CENTER.lat)*111320*scale/1000;
 ctx.fillStyle="#df2727";
 ctx.beginPath();
 ctx.arc(dx,dy,8,0,Math.PI*2);
 ctx.fill();
 ctx.restore();
}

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

const joy=$("joystick");
const stick=$("stick");
let joyPointer=null;
let joyCenter=window.innerWidth<600?32:39;

function updateJoy(e){
 const r=joy.getBoundingClientRect();
 let x=e.clientX-(r.left+r.width/2);
 let y=e.clientY-(r.top+r.height/2);
 const max=42;
 const len=Math.hypot(x,y);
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
 moveX=0;
 moveZ=0;
}
joy.addEventListener("pointerup",resetJoy);
joy.addEventListener("pointercancel",resetJoy);

window.addEventListener("resize",()=>{
 if(viewer)viewer.resize();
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
 if(!env.DB)return json({error:"מסד הנתונים DB לא מחובר"},500);

 const url=new URL(request.url);
 const path=url.pathname;

 if(path==="/"&&request.method==="GET"){
  const page=PAGE.replace("__ION_TOKEN__",JSON.stringify(env.CESIUM_TOKEN||""));
  return new Response(page,{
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

   if(!/^[\p{L}\p{N} _-]{3,20}$/u.test(name)){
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
   const sessionToken=randomToken();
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
    ).bind(sessionToken,id)
   ]);

   return json({message:"החשבון נוצר בהצלחה",token:sessionToken});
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

   const sessionToken=randomToken();
   await env.DB.prepare(
    "INSERT INTO sessions(token,player_id) VALUES(?,?)"
   ).bind(sessionToken,account.player_id).run();

   return json({message:"התחברת בהצלחה",token:sessionToken});
  }catch(e){
   return json({error:"שגיאה בהתחברות",details:e.message},500);
  }
 }

 if(path==="/api/logout"&&request.method==="POST"){
  const sessionToken=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
  if(sessionToken){
   await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(sessionToken).run();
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
