// Serves the site, and keeps what people ask for. Only the words and the date are stored, nothing about who sent them.
const say = (status, body = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export default {
  async fetch(request, env) {
    const { pathname, host } = new URL(request.url);
    if (pathname !== "/api/requests") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return say(405);
    // Only from our own page, and only in small bites.
    let from;
    try {
      from = new URL(request.headers.get("Origin")).host;
    } catch {}
    if (from !== host) return say(403);
    if (+(request.headers.get("Content-Length") ?? 9999) > 2000) return say(413);
    let body;
    try {
      body = await request.json();
    } catch {
      return say(400);
    }
    const wish = String(body?.wish ?? "")
      .replace(/[\p{Cc}\p{Cf}\s]+/gu, " ")
      .trim();
    if (wish.length < 2 || wish.length > 140) return say(400);
    if (body.website) return say(200); // A field people can't see. Only bots fill it in.
    if (
      !(await env.LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "local" })).success
    )
      return say(429);
    // A ceiling for one day, so nobody can fill the table up.
    const { meta } = await env.DB.prepare(
      "INSERT INTO requests (wish) SELECT ?1 WHERE (SELECT count(*) FROM requests WHERE created_at > datetime('now', '-1 day')) < 1000",
    )
      .bind(wish)
      .run();
    return meta.changes ? say(200) : say(429);
  },
};
