import { Effect } from "effect";
import { decodeGig, decodeGigInput, decodeMedia, decodeMediaInput, decodeMediaPatch, type Gig, type Media } from "@rattihy/types";
import { inngestHandler, type WorkflowEnv } from "./inngest";

interface Env extends WorkflowEnv {
  DB: D1Database;
  MEDIA: R2Bucket;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ALLOW_UNAUTH_WRITES?: string;
}

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", ...extra },
  });
const fail = (status: number, message: string) => json({ error: message }, status);

// --- Cloudflare Access JWT check (writes only) ------------------------------
const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
let certsCache: { keys: JsonWebKey[]; at: number } | null = null;
async function accessKeys(team: string): Promise<JsonWebKey[]> {
  if (certsCache && Date.now() - certsCache.at < 3_600_000) return certsCache.keys;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
  const d = (await r.json()) as { keys: JsonWebKey[] };
  certsCache = { keys: d.keys, at: Date.now() };
  return d.keys;
}
export async function verifyAccessJwt(token: string, team: string, aud?: string): Promise<boolean> {
  try {
    const [h, p, sig] = token.split(".");
    const header = JSON.parse(new TextDecoder().decode(b64url(h)));
    const payload = JSON.parse(new TextDecoder().decode(b64url(p)));
    if (payload.exp * 1000 < Date.now()) return false;
    if (aud && !(Array.isArray(payload.aud) ? payload.aud.includes(aud) : payload.aud === aud)) return false;
    const jwk = (await accessKeys(team)).find((k) => (k as { kid?: string }).kid === header.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
  } catch { return false; }
}
async function requireAuth(req: Request, env: Env): Promise<boolean> {
  if (env.ALLOW_UNAUTH_WRITES === "1") return true; // local dev only (.dev.vars)
  if (!env.ACCESS_TEAM_DOMAIN) return false;
  const t = req.headers.get("Cf-Access-Jwt-Assertion");
  return t ? verifyAccessJwt(t, env.ACCESS_TEAM_DOMAIN, env.ACCESS_AUD) : false;
}

// --- Gig store (Effect service shape, plain functions over D1) --------------
type Row = Record<string, unknown>;
const toGig = (r: Row): Gig => decodeGig({
  id: r.id, date: r.date, venue: r.venue, city: r.city, country: r.country,
  ...(r.ticket_url ? { ticketUrl: r.ticket_url } : {}),
  ...(r.rsvp_url ? { rsvpUrl: r.rsvp_url } : {}), status: r.status,
});
const listGigs = (env: Env, publishedOnly: boolean) =>
  Effect.tryPromise(async () => {
    const q = publishedOnly
      ? "SELECT * FROM gigs WHERE status='published' ORDER BY date ASC"
      : "SELECT * FROM gigs ORDER BY date ASC";
    const { results } = await env.DB.prepare(q).all();
    return (results as Row[]).map(toGig);
  });

const toMedia = (r: Row): Media => decodeMedia({
  id: r.id, ...(r.gig_id ? { gigId: r.gig_id } : {}), kind: r.kind, key: r.r2_key,
  ...(r.caption ? { caption: r.caption } : {}), status: r.status,
});
const publicUrl = (m: Media) => `https://media.rattihy-the-dj.com/${m.key}`;

async function handleMedia(req: Request, env: Env, parts: string[]): Promise<Response> {
  const id = parts[1];
  if (req.method === "GET" && !id) {
    const authed = await requireAuth(req, env);
    const q = authed ? "SELECT * FROM media ORDER BY created_at DESC" : "SELECT * FROM media WHERE status='published' ORDER BY created_at DESC";
    const { results } = await env.DB.prepare(q).all();
    const media = (results as Row[]).map(toMedia).map((m) => ({ ...m, url: publicUrl(m) }));
    return json(media, 200, { "x-total-count": String(media.length) });
  }
  if (req.method === "GET" && id) {
    const row = await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
    return row ? json({ ...toMedia(row as Row), url: publicUrl(toMedia(row as Row)) }) : fail(404, "media not found");
  }
  if (!(await requireAuth(req, env))) return fail(401, "unauthorized");
  if (req.method === "POST" && parts[1] === "upload") {
    const form = await req.formData();
    const file = form.get("file") as unknown as File | null;
    if (!file || typeof file !== "object" || !("stream" in file)) return fail(400, "file required");
    const kind = file.type.startsWith("video/") ? "clip" : file.type.startsWith("image/") ? "photo" : null;
    if (!kind) return fail(400, "only image or video files");
    const mediaId = crypto.randomUUID();
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${kind}/${mediaId}-${safe}`;
    await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
    const media: Media = { id: mediaId, kind, key, status: "draft",
      ...(form.get("gigId") ? { gigId: String(form.get("gigId")) } : {}),
      ...(form.get("caption") ? { caption: String(form.get("caption")) } : {}) };
    await env.DB.prepare("INSERT INTO media (id,gig_id,kind,r2_key,caption,status) VALUES (?,?,?,?,?,?)")
      .bind(media.id, media.gigId ?? null, media.kind, media.key, media.caption ?? null, media.status).run();
    return json({ ...media, url: publicUrl(media) }, 201);
  }
  if (req.method === "POST" && !id) {
    const input = decodeMediaInput(await req.json());
    const media: Media = { ...input, id: crypto.randomUUID(), status: (input.status ?? "draft") as Media["status"] };
    await env.DB.prepare("INSERT INTO media (id,gig_id,kind,r2_key,caption,status) VALUES (?,?,?,?,?,?)")
      .bind(media.id, media.gigId ?? null, media.kind, media.key, media.caption ?? null, media.status).run();
    return json({ ...media, url: publicUrl(media) }, 201);
  }
  if ((req.method === "PUT" || req.method === "PATCH") && id) {
    const existing = await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
    if (!existing) return fail(404, "media not found");
    const patch = decodeMediaPatch(await req.json());
    const media: Media = { ...toMedia(existing as Row), ...patch, id };
    await env.DB.prepare("UPDATE media SET gig_id=?,kind=?,r2_key=?,caption=?,status=?,updated_at=datetime('now') WHERE id=?")
      .bind(media.gigId ?? null, media.kind, media.key, media.caption ?? null, media.status, id).run();
    return json({ ...media, url: publicUrl(media) });
  }
  if (req.method === "DELETE" && id) {
    const row = await env.DB.prepare("SELECT r2_key FROM media WHERE id=?").bind(id).first();
    if (row) await env.MEDIA.delete((row as Row).r2_key as string);
    await env.DB.prepare("DELETE FROM media WHERE id=?").bind(id).run();
    return json({ id });
  }
  return fail(405, "method not allowed");
}

// --- Publish event -> Inngest (skipped until INNGEST_EVENT_KEY is set) ------
async function emit(env: Env, name: string, data: Record<string, unknown>) {
  if (env.INNGEST_EVENT_KEY) {
    await fetch(`https://inn.gs/e/${env.INNGEST_EVENT_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, data }),
    }).catch(() => undefined);
  }
  // The Inngest function (src/inngest.ts) triggers the deploy hook.
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Cf-Access-Jwt-Assertion" } });
    const url = new URL(req.url);
    if (url.pathname === "/inngest" || url.pathname === "/api/inngest") {
      // Adapter accepts (request, env) at runtime; its types model Pages context.
      return (inngestHandler(env) as unknown as (r: Request, e: Env) => Promise<Response>)(req, env);
    }
    // Admin calls arrive as admin.rattihy-the-dj.com/api/* (Access-protected,
    // same origin); public calls arrive as api.rattihy-the-dj.com/*.
    if (url.pathname.startsWith("/api/")) url.pathname = url.pathname.slice(4);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "health") return json({ ok: true });
    if (url.hostname.startsWith("media.")) {
      const obj = await env.MEDIA.get(decodeURIComponent(url.pathname.slice(1)));
      if (!obj) return fail(404, "not found");
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("Cache-Control", "public, max-age=86400");
      headers.set("Access-Control-Allow-Origin", "*");
      if (req.headers.get("range") && obj.range) headers.set("content-range", `bytes ${(obj.range as { offset: number }).offset}-${(obj.range as { offset: number }).offset + (obj.range as { length: number }).length - 1}/${obj.size}`);
      return new Response(obj.body, { headers });
    }
    if (parts[0] === "media") {
      try { return await handleMedia(req, env, parts); }
      catch (e) { return fail(400, e instanceof Error ? e.message.split("\n")[0] : "bad request"); }
    }
    if (parts[0] !== "gigs" || parts.length > 2) return fail(404, "not found");
    const id = parts[1];

    try {
      if (req.method === "GET" && !id) {
        const authed = await requireAuth(req, env);
        const gigs = await Effect.runPromise(listGigs(env, !authed));
        return json(gigs, 200, { "x-total-count": String(gigs.length) });
      }
      if (req.method === "GET" && id) {
        const row = await env.DB.prepare("SELECT * FROM gigs WHERE id=?").bind(id).first();
        return row ? json(toGig(row as Row)) : fail(404, "gig not found");
      }
      // writes
      if (!(await requireAuth(req, env))) return fail(401, "unauthorized");
      if (req.method === "POST" && !id) {
        const input = decodeGigInput(await req.json());
        const gig: Gig = { ...input, id: crypto.randomUUID(), status: (input.status ?? "draft") as Gig["status"] };
        await env.DB.prepare("INSERT INTO gigs (id,date,venue,city,country,ticket_url,rsvp_url,status) VALUES (?,?,?,?,?,?,?,?)")
          .bind(gig.id, gig.date, gig.venue, gig.city, gig.country, gig.ticketUrl ?? null, gig.rsvpUrl ?? null, gig.status).run();
        if (gig.status === "published") await emit(env, "gig/published", { id: gig.id });
        return json(gig, 201);
      }
      if ((req.method === "PUT" || req.method === "PATCH") && id) {
        const input = decodeGigInput(await req.json());
        const gig: Gig = { ...input, id, status: (input.status ?? "draft") as Gig["status"] };
        await env.DB.prepare("UPDATE gigs SET date=?,venue=?,city=?,country=?,ticket_url=?,rsvp_url=?,status=?,updated_at=datetime('now') WHERE id=?")
          .bind(gig.date, gig.venue, gig.city, gig.country, gig.ticketUrl ?? null, gig.rsvpUrl ?? null, gig.status, id).run();
        if (gig.status === "published") await emit(env, "gig/published", { id });
        return json(gig);
      }
      if (req.method === "DELETE" && id) {
        await env.DB.prepare("DELETE FROM gigs WHERE id=?").bind(id).run();
        return json({ id });
      }
      return fail(405, "method not allowed");
    } catch (e) {
      return fail(400, e instanceof Error ? e.message.split("\n")[0] : "bad request");
    }
  },
};
