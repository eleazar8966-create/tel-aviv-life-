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
<title>תל אביב לייף</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#edf2f7;color:#172033;font-family:Arial,sans-serif}
header{background:#172b4d;color:white;padding:22px;text-align:center}
header h1{margin:0;font-size:30px}
main{max-width:850px;margin:25px auto;padding:15px}
.panel{background:white;border-radius:14px;padding:22px;margin-bottom:18px;box-shadow:0 3px 14px #00000010}
h2{margin-top:0}
input,button{width:100%;padding:13px;margin:7px 0;border-radius:8px;font-size:16px}
input{border:1px solid #cbd5e1}
button{border:0;background:#2563eb;color:white;cursor:pointer;font-weight:bold}
button:hover{background:#1d4ed8}
button.secondary{background:#475569}
button.green{background:#16834a}
.hidden{display:none}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}
.place{background:#f1f5f9;padding:13px;border-radius:9px}
.notice{font-size:13px;color:#475569;line-height:1.6}
#message{padding:10px;border-radius:8px;margin:10px 0}
</style>
</head>
<body>
<header>
<h1>תל אביב לייף</h1>
<p>העיר שלך. החיים שלך. ההחלטות שלך.</p>
</header>
<main>
<div id="auth" class="panel">
<div id="register">
<h2>יצירת חשבון חדש</h2>
<input id="regName" maxlength="20" placeholder="בחר שם משתמש">
<input id="regPass" type="password" placeholder="בחר סיסמה">
<input id="regPass2" type="password" placeholder="הקלד שוב את הסיסמה">
<p class="notice">מומלץ לבחור סיסמה חזקה וייחודית, עם אותיות ומספרים. אל תשתמש בסיסמה שקל לנחש, כדי למנוע מאחרים להיכנס לחשבון שלך. אל תשתף את הסיסמה עם אף אחד.</p>
<button onclick="register()">יצירת חשבון</button>
<hr>
<p>כבר יש לך חשבון?</p>
<button class="secondary" onclick="showLogin()">כניסה לחשבון</button>
</div>

<div id="login" class="hidden">
<h2>כניסה לחשבון</h2>
<input id="loginName" placeholder="שם משתמש">
<input id="loginPass" type="password" placeholder="סיסמה">
<button onclick="login()">כניסה</button>
<button class="secondary" onclick="showRegister()">יצירת חשבון חדש</button>
</div>

<div id="message"></div>
</div>

<div id="game" class="hidden">
<div class="panel">
<h2>שלום, <span id="playerName"></span>!</h2>
<div class="grid">
<div class="place">הכסף שלך: <b id="money"></b> ₪</div>
<div class="place">המיקום שלך: <b id="location"></b></div>
</div>
<button class="secondary" onclick="logout()">יציאה מהחשבון</button>
</div>

<div class="panel">
<h2>מקומות בעיר</h2>
<div id="places" class="grid"></div>
</div>

<div class="panel">
<h2>עבודה</h2>
<p>צא לעבוד ולהרוויח כסף.</p>
<button class="green" onclick="work()">צא לעבודה (+250 ₪)</button>
</div>

<div class="panel">
<h2>קניות</h2>
<p>קנה אוכל ב-30 ₪.</p>
<button onclick="buyFood()">קנה אוכל</button>
</div>

<div class="panel">
<h2>תושבי העיר</h2>
<div id="npcs" class="grid"></div>
<div id="chat"></div>
</div>

<div id="gameMessage"></div>
</div>
</main>

<script>
let token = localStorage.getItem("telaviv_token") || "";
let currentPlayer = null;

function showMessage(text){
 document.getElementById("message").textContent=text;
}

const BLOCKED_USERNAME_WORDS = [
 "idiot",
 "stupid",
 "fool",
 "\\u05d8\\u05d9\\u05e4\\u05e9",
 "\\u05de\\u05d8\\u05d5\\u05de\\u05d8\\u05dd",
 "\\u05d0\\u05e4\\u05e1",
 "\\u05e0\\u05d0\\u05e6\\u05d9"
];

function usernameHasBlockedWord(name){
 const normalized=name.normalize("NFKC").toLowerCase()
  .replace(/[\\s\\p{P}\\p{S}_-]+/gu,"");

 return BLOCKED_USERNAME_WORDS.some(word=>
  normalized.includes(
   word.normalize("NFKC").toLowerCase()
    .replace(/[\\s\\p{P}\\p{S}_-]+/gu,"")
  )
 );
}

function showGameMessage(text){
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

async function api(path,method="GET",data=null){
 const options={
  method,
  headers:{"Content-Type":"application/json"}
 };

 if(token){
  options.headers.Authorization="Bearer "+token;
 }

 if(data){
  options.body=JSON.stringify(data);
 }

 const response=await fetch("/api/"+path,options);
 const result=await response.json();

 if(!response.ok){
  throw new Error(
   result.details
    ? result.error+" – "+result.details
    : result.error||"אירעה שגיאה"
  );
 }

 return result;
}

async function register(){
 const name=document.getElementById("regName").value.trim();
 const pass=document.getElementById("regPass").value;
 const pass2=document.getElementById("regPass2").value;

 if(
  !/^[\\p{L}\\p{N}]+(?: [\\p{L}\\p{N}]+)*$/u.test(name) ||
  [...name].length<3 ||
  [...name].length>20
 ){
  showMessage("שם המשתמש חייב להכיל 3 עד 20 אותיות או מספרים, עם רווחים בין מילים");
  return;
 }

 if(usernameHasBlockedWord(name)){
  showMessage("שם המשתמש מכיל מילה שאינה מותרת");
  return;
 }

 if([...pass].length<4 || [...pass].length>20){
  showMessage("הסיסמה חייבת להכיל 4 עד 20 תווים");
  return;
 }

 if(pass!==pass2){
  showMessage("הסיסמאות אינן זהות");
  return;
 }

 try{
  const result=await api("register","POST",{
   name,
   password:pass
  });

  token=result.token;
  localStorage.setItem("telaviv_token",token);

  await loadGame();
 }catch(e){
  showMessage(e.message);
 }
}

async function login(){
 const name=document.getElementById("loginName").value.trim();
 const pass=document.getElementById("loginPass").value;

 try{
  const result=await api("login","POST",{
   name,
   password:pass
  });

  token=result.token;
  localStorage.setItem("telaviv_token",token);

  await loadGame();
 }catch(e){
  showMessage(e.message);
 }
}

async function logout(){
 try{
  await api("logout","POST",{});
 }catch(e){}

 token="";
 localStorage.removeItem("telaviv_token");

 document.getElementById("game").classList.add("hidden");
 document.getElementById("auth").classList.remove("hidden");

 showRegister();
}

async function loadGame(){
 try{
  const result=await api("me");

  currentPlayer=result.player;

  document.getElementById("auth").classList.add("hidden");
  document.getElementById("game").classList.remove("hidden");

  document.getElementById("playerName").textContent=currentPlayer.name;
  document.getElementById("money").textContent=currentPlayer.money;
  document.getElementById("location").textContent=currentPlayer.location;

  await loadWorld();
 }catch(e){
  token="";
  localStorage.removeItem("telaviv_token");

  document.getElementById("game").classList.add("hidden");
  document.getElementById("auth").classList.remove("hidden");

  showMessage("יש להתחבר מחדש");
 }
}

async function loadWorld(){
 const result=await api("world");

 const places=document.getElementById("places");
 places.innerHTML="";

 result.places.forEach(p=>{
  const div=document.createElement("div");
  div.className="place";

  const title=document.createElement("b");
  title.textContent=p.name;

  const button=document.createElement("button");
  button.textContent="עבור לכאן";
  button.onclick=()=>move(p.id);

  div.append(title,button);
  places.appendChild(div);
 });

 const npcs=document.getElementById("npcs");
 npcs.innerHTML="";

 result.virtualPeople.forEach(n=>{
  const div=document.createElement("div");
  div.className="place";

  const title=document.createElement("b");
  title.textContent=n.name;

  const desc=document.createElement("p");
  desc.textContent=n.job;

  const button=document.createElement("button");
  button.textContent="שוחח";
  button.onclick=()=>talk(n.id,"hello");

  div.append(title,desc,button);
  npcs.appendChild(div);
 });
}

async function move(placeId){
 try{
  const result=await api("action","POST",{
   type:"move",
   placeId
  });

  showGameMessage(result.message);
  await loadGame();
 }catch(e){
  showGameMessage(e.message);
 }
}

async function work(){
 try{
  const result=await api("action","POST",{
   type:"work"
  });

  showGameMessage(result.message);
  await loadGame();
 }catch(e){
  showGameMessage(e.message);
 }
}

async function buyFood(){
 try{
  const result=await api("action","POST",{
   type:"buy_food"
  });

  showGameMessage(result.message);
  await loadGame();
 }catch(e){
  showGameMessage(e.message);
 }
}

async function talk(npcId,choiceId){
 try{
  const result=await api("chat","POST",{
   npcId,
   choiceId
  });

  const area=document.getElementById("chat");
  area.innerHTML="";

  const reply=document.createElement("p");
  reply.textContent=result.npc+": "+result.reply;
  area.appendChild(reply);

  result.options.forEach(option=>{
   const button=document.createElement("button");
   button.className="secondary";
   button.textContent=option.label;
   button.onclick=()=>talk(npcId,option.id);
   area.appendChild(button);
  });
 }catch(e){
  showGameMessage(e.message);
 }
}

if(token){
 loadGame();
}
</script>
</body>
</html>`;

async function initialize(db) {
  const statements = SCHEMA.split(";")
    .map(s => s.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await db.prepare(statement).run();
  }
}

function json(data,status=200){
  return new Response(JSON.stringify(data),{
    status,
    headers:HEADERS
  });
}

function randomToken(){
  const bytes=crypto.getRandomValues(new Uint8Array(32));

  return Array.from(
    bytes,
    b=>b.toString(16).padStart(2,"0")
  ).join("");
}

function toBase64(bytes){
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function fromBase64(value){
  return Uint8Array.from(
    atob(value),
    c=>c.charCodeAt(0)
  );
}

async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const result=await crypto.subtle.deriveBits({
    name:"PBKDF2",
    salt,
    iterations:100000,
    hash:"SHA-256"
  },key,256);

  return toBase64(result);
}

async function verifyPassword(password,salt,expected){
  const actual=await passwordHash(
    password,
    fromBase64(salt)
  );

  return actual===expected;
}

async function getPlayer(request,db){
  const token=request.headers.get("Authorization")
    ?.replace(/^Bearer\s+/i,"");

  if(!token) return null;

  const session=await db.prepare(
    "SELECT player_id FROM sessions WHERE token=?"
  ).bind(token).first();

  if(!session) return null;

  return await db.prepare(
    "SELECT id,name,money,location,created_at FROM players WHERE id=?"
  ).bind(session.player_id).first();
}

const chatOptions={
  hello:[
    "שלום! מה שלומך?",
    "נעים לראות אותך!",
    "מה חדש בעיר?"
  ],
  work:[
    "איפה אתה עובד?",
    "איך הולך בעבודה?",
    "מחפש עבודה חדשה?"
  ],
  city:[
    "מה דעתך על העיר?",
    "לאן אתה הולך עכשיו?",
    "יש כאן הרבה מקומות מעניינים."
  ],
  bye:[
    "להתראות!",
    "שיהיה לך יום טוב!",
    "נתראה בפעם הבאה!"
  ]
};

const BLOCKED_USERNAME_WORDS = [
  "idiot",
  "stupid",
  "fool",
  "טיפש",
  "מטומטם",
  "אפס",
  "נאצי"
];

function usernameHasBlockedWord(name){
  const normalized=String(name)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}_-]+/gu,"");

  return BLOCKED_USERNAME_WORDS.some(word=>
    normalized.includes(
      word.normalize("NFKC")
        .toLowerCase()
        .replace(/[\s\p{P}\p{S}_-]+/gu,"")
    )
  );
}

async function handle(request,env){
  if(request.method==="OPTIONS"){
    return new Response(null,{
      status:204,
      headers:HEADERS
    });
  }

  if(!env.DB){
    return json({
      error:"מסד הנתונים DB לא מחובר"
    },500);
  }

  const url=new URL(request.url);
  const path=url.pathname;

  if(path==="/" && request.method==="GET"){
    return new Response(PAGE,{
      headers:{
        "Content-Type":"text/html; charset=utf-8",
        "X-Content-Type-Options":"nosniff",
        "Referrer-Policy":"strict-origin-when-cross-origin"
      }
    });
  }

  try{
    await initialize(env.DB);
  }catch(error){
    return json({
      error:"שגיאה באתחול מסד הנתונים",
      details:error.message
    },500);
  }

  if(path==="/api/health" && request.method==="GET"){
    return json({
      status:"פעיל",
      project:"TEL AVIV LIFE",
      database:"מחובר"
    });
  }

  if(path==="/api/register" && request.method==="POST"){
    try{
      const body=await request.json();
      const name=String(body.name||"").trim();
      const password=String(body.password||"");

      // בדיקת שם משתמש: עברית, אנגלית, מספרים ורווחים בין מילים.
      if(
        !/^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+)*$/u.test(name) ||
        [...name].length<3 ||
        [...name].length>20
      ){
        return json({
          error:"שם המשתמש חייב להכיל 3 עד 20 אותיות או מספרים, עם רווחים בין מילים"
        },400);
      }

      if(usernameHasBlockedWord(name)){
        return json({
          error:"שם המשתמש מכיל מילה שאינה מותרת"
        },400);
      }

      if([...password].length<4 || [...password].length>20){
        return json({
          error:"הסיסמה חייבת להכיל 4 עד 20 תווים"
        },400);
      }

      const existing=await env.DB.prepare(
        "SELECT username FROM accounts WHERE username=? COLLATE NOCASE"
      ).bind(name).first();

      if(existing){
        return json({
          error:"שם המשתמש כבר תפוס"
        },409);
      }

      const id=crypto.randomUUID();
      const token=randomToken();
      const salt=crypto.getRandomValues(new Uint8Array(16));
      const saltText=toBase64(salt);
      const hash=await passwordHash(password,salt);

      await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO players (id,name,money,location) VALUES (?,?,5000,'center')"
        ).bind(id,name),

        env.DB.prepare(
          "INSERT INTO accounts (username,player_id,password_salt,password_hash) VALUES (?,?,?,?)"
        ).bind(name,id,saltText,hash),

        env.DB.prepare(
          "INSERT INTO sessions (token,player_id) VALUES (?,?)"
        ).bind(token,id),

        env.DB.prepare(
          "INSERT INTO properties (id,owner_id,name,type) VALUES (?,?,?,'home')"
        ).bind(
          crypto.randomUUID(),
          id,
          "הבית הראשון של "+name
        )
      ]);

      return json({
        message:"החשבון נוצר בהצלחה",
        token
      });

    }catch(error){
      return json({
        error:"שגיאה בהרשמה",
        details:error.message
      },500);
    }
  }

  if(path==="/api/login" && request.method==="POST"){
    try{
      const body=await request.json();
      const name=String(body.name||"").trim();
      const password=String(body.password||"");

      const account=await env.DB.prepare(
        "SELECT * FROM accounts WHERE username=? COLLATE NOCASE"
      ).bind(name).first();

      if(!account){
        return json({
          error:"שם משתמש או סיסמה שגויים"
        },401);
      }

      const valid=await verifyPassword(
        password,
        account.password_salt,
        account.password_hash
      );

      if(!valid){
        return json({
          error:"שם משתמש או סיסמה שגויים"
        },401);
      }

      const token=randomToken();

      await env.DB.prepare(
        "INSERT INTO sessions (token,player_id) VALUES (?,?)"
      ).bind(token,account.player_id).run();

      return json({
        message:"התחברת בהצלחה",
        token
      });

    }catch(error){
      return json({
        error:"שגיאה בהתחברות",
        details:error.message
      },500);
    }
  }

  if(path==="/api/logout" && request.method==="POST"){
    const token=request.headers.get("Authorization")
      ?.replace(/^Bearer\s+/i,"");

    if(token){
      await env.DB.prepare(
        "DELETE FROM sessions WHERE token=?"
      ).bind(token).run();
    }

    return json({
      message:"התנתקת"
    });
  }

  const player=await getPlayer(request,env.DB);

  if(!player){
    return json({
      error:"יש להתחבר תחילה"
    },401);
  }

  if(path==="/api/me" && request.method==="GET"){
    const homes=await env.DB.prepare(
      "SELECT * FROM properties WHERE owner_id=?"
    ).bind(player.id).all();

    const items=await env.DB.prepare(
      "SELECT * FROM inventory WHERE player_id=?"
    ).bind(player.id).all();

    return json({
      player,
      homes:homes.results,
      inventory:items.results
    });
  }

  if(path==="/api/world" && request.method==="GET"){
    const places=await env.DB.prepare(
      "SELECT * FROM city_places"
    ).all();

    const npcs=await env.DB.prepare(
      "SELECT * FROM npcs"
    ).all();

    return json({
      city:"תל אביב",
      player,
      places:places.results,
      virtualPeople:npcs.results
    });
  }

  if(path==="/api/action" && request.method==="POST"){
    const body=await request.json();

    if(body.type==="move"){
      const place=await env.DB.prepare(
        "SELECT * FROM city_places WHERE id=?"
      ).bind(String(body.placeId||"")).first();

      if(!place){
        return json({
          error:"המקום לא נמצא"
        },404);
      }

      await env.DB.prepare(
        "UPDATE players SET location=? WHERE id=?"
      ).bind(place.id,player.id).run();

      await env.DB.prepare(
        "INSERT INTO city_actions (player_id,action,details) VALUES (?,?,?)"
      ).bind(player.id,"move",place.id).run();

      return json({
        message:"הגעת אל "+place.name
      });
    }

    if(body.type==="work"){
      const salary=250;

      await env.DB.prepare(
        "UPDATE players SET money=money+? WHERE id=?"
      ).bind(salary,player.id).run();

      await env.DB.prepare(
        "INSERT INTO city_actions (player_id,action,details) VALUES (?,?,?)"
      ).bind(player.id,"work",String(salary)).run();

      return json({
        message:"עבדת וקיבלת 250 שקלים"
      });
    }

    if(body.type==="buy_food"){
      const price=30;

      const result=await env.DB.prepare(
        "UPDATE players SET money=money-? WHERE id=? AND money>=?"
      ).bind(price,player.id,price).run();

      if(!result.meta.changes){
        return json({
          error:"אין מספיק כסף"
        },400);
      }

      await env.DB.prepare(
        "INSERT INTO inventory (player_id,item,quantity) VALUES (?,'אוכל',1)"
      ).bind(player.id).run();

      await env.DB.prepare(
        "INSERT INTO city_actions (player_id,action,details) VALUES (?,?,?)"
      ).bind(player.id,"buy_food",String(price)).run();

      return json({
        message:"קנית אוכל"
      });
    }

    return json({
      error:"פעולה לא מוכרת"
    },400);
  }

  if(path==="/api/chat" && request.method==="POST"){
    const body=await request.json();
    const npcId=String(body.npcId||"");
    const choiceId=String(body.choiceId||"");

    const npc=await env.DB.prepare(
      "SELECT * FROM npcs WHERE id=?"
    ).bind(npcId).first();

    if(!npc){
      return json({
        error:"הדמות לא נמצאה"
      },404);
    }

    const choices=chatOptions[choiceId];

    if(!choices){
      return json({
        error:"אפשרות שיחה לא מוכרת"
      },400);
    }

    const reply=choices[
      Math.floor(Math.random()*choices.length)
    ];

    await env.DB.prepare(
      "INSERT INTO chat_history (player_id,npc_id,choice_id) VALUES (?,?,?)"
    ).bind(player.id,npcId,choiceId).run();

    return json({
      npc:npc.name,
      reply,
      options:Object.keys(chatOptions).map(key=>({
        id:key,
        label:{
          hello:"ברכות",
          work:"עבודה",
          city:"העיר",
          bye:"להיפרד"
        }[key]
      }))
    });
  }

  return json({
    error:"הכתובת לא נמצאה"
  },404);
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
