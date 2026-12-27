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
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not found", { status: 404 });
    } catch (e) {
      console.error(e);
      return json({ error: "שגיאת שרת", detail: e.message }, 500);
    }
  }
};
