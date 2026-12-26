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

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: HEADERS
  });

async function initialize(db) {
  const statements = SCHEMA
    .split(";")
    .map(statement => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await db.prepare(statement).run();
  }
}

async function getPlayer(request, db) {
  const token = request.headers
    .get("Authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) return null;

  return await db.prepare(`
    SELECT players.*
    FROM players
    JOIN sessions ON sessions.player_id = players.id
    WHERE sessions.token = ?
  `).bind(token).first();
}

const chatOptions = {
  hello: ["שלום! מה שלומך?", "נעים לראות אותך!", "מה חדש בעיר?"],
  work: ["איפה אתה עובד?", "איך הולך בעבודה?", "מחפש עבודה חדשה?"],
  city: ["מה דעתך על העיר?", "לאן אתה הולך עכשיו?", "יש כאן הרבה מקומות מעניינים."],
  bye: ["להתראות!", "שיהיה לך יום טוב!", "נתראה בפעם הבאה!"]
};

async function handle(request, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: HEADERS
    });
  }

  if (!env.DB) {
    return json({ error: "מסד הנתונים DB לא מחובר" }, 500);
  }

  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/health" && request.method === "GET") {
    try {
      await initialize(env.DB);

      return json({
        status: "פעיל",
        project: "TEL AVIV LIFE",
        database: "מחובר"
      });
    } catch (error) {
      return json({
        error: "שגיאה במסד הנתונים",
        details: error.message
      }, 500);
    }
  }

  try {
    await initialize(env.DB);
  } catch (error) {
    return json({
      error: "שגיאה באתחול מסד הנתונים",
      details: error.message
    }, 500);
  }

  if (path === "/api/register" && request.method === "POST") {
    try {
      const body = await request.json();
      const name = String(body.name || "").trim();

      if (name.length < 2 || name.length > 20) {
        return json({
          error: "השם חייב להכיל 2 עד 20 תווים"
        }, 400);
      }

      const id = crypto.randomUUID();
      const token = crypto.randomUUID() + crypto.randomUUID();

      await env.DB.prepare(`
        INSERT INTO players (id,name,money,location)
        VALUES (?,?,5000,'center')
      `).bind(id, name).run();

      await env.DB.prepare(`
        INSERT INTO sessions (token,player_id)
        VALUES (?,?)
      `).bind(token, id).run();

      await env.DB.prepare(`
        INSERT INTO properties (id,owner_id,name,type)
        VALUES (?,?,?,'home')
      `).bind(
        crypto.randomUUID(),
        id,
        "הבית הראשון של " + name
      ).run();

      return json({
        message: "ברוך הבא לעיר!",
        token,
        player: {
          id,
          name,
          money: 5000,
          location: "center"
        }
      });
    } catch (error) {
      return json({
        error: "שגיאה בהרשמה",
        details: error.message
      }, 500);
    }
  }

  const player = await getPlayer(request, env.DB);

  if (!player) {
    return json({
      error: "יש להירשם או להתחבר תחילה"
    }, 401);
  }

  if (path === "/api/me" && request.method === "GET") {
    const homes = await env.DB.prepare(
      "SELECT * FROM properties WHERE owner_id=?"
    ).bind(player.id).all();

    const items = await env.DB.prepare(
      "SELECT * FROM inventory WHERE player_id=?"
    ).bind(player.id).all();

    return json({
      player,
      homes: homes.results,
      inventory: items.results
    });
  }

  if (path === "/api/world" && request.method === "GET") {
    const places = await env.DB.prepare(
      "SELECT * FROM city_places"
    ).all();

    const npcs = await env.DB.prepare(
      "SELECT * FROM npcs"
    ).all();

    const otherPlayers = await env.DB.prepare(
      "SELECT id,name,location FROM players WHERE id != ?"
    ).bind(player.id).all();

    return json({
      city: "תל אביב",
      player,
      places: places.results,
      virtualPeople: npcs.results,
      otherPlayers: otherPlayers.results
    });
  }

  if (path === "/api/action" && request.method === "POST") {
    const body = await request.json();

    if (body.type === "move") {
      const place = await env.DB.prepare(
        "SELECT * FROM city_places WHERE id=?"
      ).bind(String(body.placeId || "")).first();

      if (!place) {
        return json({ error: "המקום לא נמצא" }, 404);
      }

      await env.DB.prepare(
        "UPDATE players SET location=? WHERE id=?"
      ).bind(place.id, player.id).run();

      await env.DB.prepare(`
        INSERT INTO city_actions (player_id,action,details)
        VALUES (?,?,?)
      `).bind(player.id, "move", place.id).run();

      return json({
        message: "הגעת אל " + place.name
      });
    }

    if (body.type === "work") {
      const salary = 250;

      await env.DB.prepare(
        "UPDATE players SET money=money+? WHERE id=?"
      ).bind(salary, player.id).run();

      await env.DB.prepare(`
        INSERT INTO city_actions (player_id,action,details)
        VALUES (?,?,?)
      `).bind(player.id, "work", String(salary)).run();

      return json({
        message: "עבדת וקיבלת 250 שקלים",
        earned: salary
      });
    }

    if (body.type === "buy_food") {
      const price = 30;

      if (player.money < price) {
        return json({ error: "אין מספיק כסף" }, 400);
      }

      await env.DB.prepare(
        "UPDATE players SET money=money-? WHERE id=?"
      ).bind(price, player.id).run();

      await env.DB.prepare(`
        INSERT INTO inventory (player_id,item,quantity)
        VALUES (?,'ארוחת אוכל',1)
      `).bind(player.id).run();

      await env.DB.prepare(`
        INSERT INTO city_actions (player_id,action,details)
        VALUES (?,?,?)
      `).bind(player.id, "buy_food", String(price)).run();

      return json({
        message: "קנית אוכל",
        price
      });
    }

    return json({ error: "פעולה לא מוכרת" }, 400);
  }

  if (path === "/api/chat" && request.method === "POST") {
    const body = await request.json();
    const npcId = String(body.npcId || "");
    const choiceId = String(body.choiceId || "");

    const npc = await env.DB.prepare(
      "SELECT * FROM npcs WHERE id=?"
    ).bind(npcId).first();

    if (!npc) {
      return json({ error: "הדמות לא נמצאה" }, 404);
    }

    const choices = chatOptions[choiceId];

    if (!choices) {
      return json({ error: "אפשרות שיחה לא מוכרת" }, 400);
    }

    const previous = await env.DB.prepare(`
      SELECT choice_id FROM chat_history
      WHERE player_id=? AND npc_id=?
      ORDER BY id DESC LIMIT 1
    `).bind(player.id, npcId).first();

    if (previous?.choice_id === choiceId) {
      return json({
        reply: "בוא נדבר על משהו אחר.",
        options: Object.keys(chatOptions)
          .filter(key => key !== choiceId)
          .map(key => ({
            id: key,
            label: {
              hello: "ברכות",
              work: "עבודה",
              city: "העיר",
              bye: "להיפרד"
            }[key]
          }))
      });
    }

    const reply = choices[
      Math.floor(Math.random() * choices.length)
    ];

    await env.DB.prepare(`
      INSERT INTO chat_history (player_id,npc_id,choice_id)
      VALUES (?,?,?)
    `).bind(player.id, npcId, choiceId).run();

    return json({
      npc: npc.name,
      reply,
      options: Object.keys(chatOptions).map(key => ({
        id: key,
        label: {
          hello: "ברכות",
          work: "עבודה",
          city: "העיר",
          bye: "להיפרד"
        }[key]
      }))
    });
  }

  return json({ error: "הכתובת לא נמצאה" }, 404);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      return json({
        error: "אירעה שגיאה בשרת",
        details: error.message
      }, 500);
    }
  }
};
