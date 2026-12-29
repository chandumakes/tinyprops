// Serves the site, keeps what people ask for, and counts what gets used. Only the words, the date and daily totals are stored, nothing about who sent them.
import { names } from "../src/names.js";

const say = (status, body = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const request = async (body, env, who) => {
  const wish = String(body?.wish ?? "")
    .replace(/[\p{Cc}\p{Cf}\s]+/gu, " ")
    .trim();
  if (wish.length < 2 || wish.length > 140) return say(400);
  if (body.website) return say(200); // A field people can't see. Only bots fill it in.
  if (!(await env.LIMIT.limit({ key: who })).success) return say(429);
  // A ceiling for one day, so nobody can fill the table up.
  const { meta } = await env.DB.prepare(
    "INSERT INTO requests (wish) SELECT ?1 WHERE (SELECT count(*) FROM requests WHERE created_at > datetime('now', '-1 day')) < 1000",
  )
    .bind(wish)
    .run();
  return meta.changes ? say(200) : say(429);
};

// One number per day for each of these. All but the last two also say which prop.
const count = async (body, env, who) => {
  const what = body?.what,
    prop = body?.prop ?? "";
  const known = ["open", "code", "png", "gif", "mp4"].includes(what)
    ? names.includes(prop)
    : ["install", "github"].includes(what) && prop === "";
  if (!known) return say(400);
  if (!(await env.COUNT_LIMIT.limit({ key: who })).success) return say(429);
  // Days follow India's clock.
  await env.DB.prepare(
    "INSERT INTO counts (day, what, prop) VALUES (date('now', '+330 minutes'), ?1, ?2) ON CONFLICT DO UPDATE SET n = n + 1 WHERE n < 20000",
  )
    .bind(what, prop)
    .run();
  return say(200);
};

const routes = { "/api/requests": request, "/api/count": count };

export default {
  async fetch(req, env) {
    const { pathname, host } = new URL(req.url),
      route = Object.hasOwn(routes, pathname) && routes[pathname];
    if (!route) return env.ASSETS.fetch(req);
    if (req.method !== "POST") return say(405);
    // Only from our own page, and only in small bites.
    let from;
    try {
      from = new URL(req.headers.get("Origin")).host;
    } catch {}
    if (from !== host) return say(403);
    if (+(req.headers.get("Content-Length") ?? 9999) > 2000) return say(413);
    let body;
    try {
      body = await req.json();
    } catch {
      return say(400);
    }
    return route(body, env, req.headers.get("CF-Connecting-IP") ?? "local");
  },
};
