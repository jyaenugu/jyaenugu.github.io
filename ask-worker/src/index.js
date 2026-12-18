// The blog's small backend: error reports from posts, and likes.
//
// Reports use the message API that was first made for the old Ask page (that
// page is gone, its stored messages and the lookup/admin routes remain).
//
// Every message gets a random code that only the sender sees; that code is
// the only way to read it (and its answer) back. Nothing is ever listed
// publicly. The admin (ADMIN_TOKEN secret) can read everything over the API.

const MAX_BODY = 2000;
const MAX_ANSWER = 5000;
const SEND_LIMIT_PER_HOUR = 5;
const LIKE_LIMIT_PER_HOUR = 60;
const ADMIN_FAIL_LIMIT_PER_HOUR = 10;
const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    try {
      const res = await route(request, env, ctx);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    } catch (err) {
      if (err instanceof HttpError) {
        return json({ error: err.message }, err.status, cors);
      }
      console.error(err);
      return json({ error: "server error" }, 500, cors);
    }
  },
};

async function route(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method;

  if (path === "/api/posts" && method === "POST") return createPost(request, env, ctx);
  if (path === "/api/likes" && method === "GET") return getLikes(url, env);
  if (path === "/api/likes" && method === "POST") return setLike(request, env);
  if (path === "/api/lookup" && method === "POST") return lookup(request, env);

  if (path.startsWith("/api/admin/")) {
    await requireAdmin(request, env);
    if (path === "/api/admin/posts" && method === "GET") return adminList(env);
    const m = path.match(/^\/api\/admin\/posts\/(\d+)$/);
    if (m && method === "PUT") return adminAnswer(request, env, Number(m[1]));
    if (m && method === "DELETE") return adminDelete(env, Number(m[1]));
  }

  throw new HttpError(404, "not found");
}

// ---- public ----

async function createPost(request, env, ctx) {
  const data = await readJson(request);
  // Honeypot: real visitors never see or fill this field.
  if (data.website) return json({ code: makeCode() }, 201);

  const body = String(data.body ?? "").trim();
  const visibility = "private"; // every message is private
  if (!body) throw new HttpError(400, "empty message");
  if (body.length > MAX_BODY) throw new HttpError(400, "message too long");

  await rateLimit(request, env, "send", SEND_LIMIT_PER_HOUR);

  const code = makeCode();
  await env.DB.prepare(
    `INSERT INTO messages (body, visibility, code_hash, created_at) VALUES (?, ?, ?, ?)`
  )
    .bind(body, visibility, await sha256(normalizeCode(code)), nowIso())
    .run();
  const title = String(data.title ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  ctx.waitUntil(notifyNewMessage(env, body, title));
  return json({ code }, 201);
}

async function lookup(request, env) {
  const data = await readJson(request);
  const code = normalizeCode(String(data.code ?? ""));
  if (code.length < 8) throw new HttpError(404, "no message with that code");
  const row = await env.DB.prepare(
    `SELECT id, visibility, body, answer, created_at, answered_at
       FROM messages WHERE code_hash = ?`
  )
    .bind(await sha256(code))
    .first();
  if (!row) throw new HttpError(404, "no message with that code");
  return json({ post: row });
}

// Emails the owner about a new error report via Resend. Needs the
// RESEND_API_KEY and NOTIFY_EMAIL secrets; without them it quietly does
// nothing. Failures are logged only, so sending never breaks because of email.
async function notifyNewMessage(env, body, title) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Blog <onboarding@resend.dev>",
        to: [env.NOTIFY_EMAIL],
        subject: title ? "오류 신고: " + title : "블로그에 새 메시지가 왔어요",
        text: body,
      }),
    });
    if (!res.ok) console.error("resend failed", res.status, await res.text());
  } catch (err) {
    console.error("resend error", err);
  }
}

// ---- likes ----
// One row per post and visitor. The visitor is a random id the browser makes
// up and keeps; only its hash is stored, so nobody is identifiable.

async function getLikes(url, env) {
  const path = postPath(url.searchParams.get("path"));
  return json({ count: await countLikes(env, path) });
}

async function setLike(request, env) {
  const data = await readJson(request);
  const path = postPath(data.path);
  const visitor = String(data.visitor ?? "");
  if (!/^[0-9a-f-]{36}$/.test(visitor)) throw new HttpError(400, "bad visitor id");
  await rateLimit(request, env, "like", LIKE_LIMIT_PER_HOUR);
  const key = await sha256("like|" + visitor);
  if (data.liked) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO likes (path, visitor, created_at) VALUES (?, ?, ?)`
    )
      .bind(path, key, nowIso())
      .run();
  } else {
    await env.DB.prepare(`DELETE FROM likes WHERE path = ? AND visitor = ?`).bind(path, key).run();
  }
  return json({ count: await countLikes(env, path) });
}

async function countLikes(env, path) {
  const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM likes WHERE path = ?`)
    .bind(path)
    .first();
  return row.n;
}

// "/posts/<name>/", with Korean names decoded so each post has one spelling.
function postPath(raw) {
  let path;
  try {
    path = decodeURIComponent(String(raw ?? ""));
  } catch {
    path = "";
  }
  if (path.length > 300 || !/^\/posts\/[^\/]+\/$/.test(path)) throw new HttpError(400, "bad path");
  return path;
}

// ---- admin ----

async function requireAdmin(request, env) {
  const given = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const ok =
    env.ADMIN_TOKEN &&
    given &&
    crypto.subtle.timingSafeEqual(
      new Uint8Array(await sha256Bytes(given)),
      new Uint8Array(await sha256Bytes(env.ADMIN_TOKEN))
    );
  if (!ok) {
    await rateLimit(request, env, "admin-fail", ADMIN_FAIL_LIMIT_PER_HOUR);
    throw new HttpError(401, "wrong password");
  }
}

async function adminList(env) {
  const { results } = await env.DB.prepare(
    `SELECT id, visibility, body, answer, created_at, answered_at
       FROM messages ORDER BY (answer IS NOT NULL), created_at DESC LIMIT 500`
  ).all();
  return json({ posts: results });
}

async function adminAnswer(request, env, id) {
  const data = await readJson(request);
  const answer = String(data.answer ?? "").trim();
  if (answer.length > MAX_ANSWER) throw new HttpError(400, "answer too long");
  const res = await env.DB.prepare(
    `UPDATE messages SET answer = ?, answered_at = ? WHERE id = ?`
  )
    .bind(answer || null, answer ? nowIso() : null, id)
    .run();
  if (!res.meta.changes) throw new HttpError(404, "not found");
  return json({ ok: true });
}

async function adminDelete(env, id) {
  const res = await env.DB.prepare(`DELETE FROM messages WHERE id = ?`).bind(id).run();
  if (!res.meta.changes) throw new HttpError(404, "not found");
  return json({ ok: true });
}

// ---- helpers ----

// Counts events per visitor per hour. The visitor key is a salted hash of the
// IP and the day, so raw IPs are never stored and rows are purged after a day.
async function rateLimit(request, env, kind, limit) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const key = await sha256(`${kind}|${day}|${ip}|${env.ADMIN_TOKEN || ""}`);
  const now = Date.now();
  await env.DB.prepare(`DELETE FROM rate_limits WHERE ts < ?`).bind(now - 86400000).run();
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM rate_limits WHERE key = ? AND ts > ?`
  )
    .bind(key, now - 3600000)
    .first();
  if (row.n >= limit) throw new HttpError(429, "too many tries, please wait a bit");
  await env.DB.prepare(`INSERT INTO rate_limits (key, ts) VALUES (?, ?)`).bind(key, now).run();
}

function makeCode() {
  // 12 chars from a 31-letter alphabet ≈ 59 bits, shown as xxxx-xxxx-xxxx.
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let s = "";
  for (const b of bytes) s += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

function normalizeCode(code) {
  return code.toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function sha256Bytes(text) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
}

async function sha256(text) {
  return [...new Uint8Array(await sha256Bytes(text))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function nowIso() {
  return new Date().toISOString();
}

async function readJson(request) {
  try {
    return (await request.json()) ?? {};
  } catch {
    throw new HttpError(400, "invalid JSON");
  }
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
  return allowed.includes(origin)
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
      }
    : { Vary: "Origin" };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
