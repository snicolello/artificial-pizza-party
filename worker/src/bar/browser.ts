import { z } from "zod";
import type { Env } from "../context";
import { VISIT_TTL_MS } from "../db";
import { hashIp } from "../lib/ids";
import { menu, type Drink } from "./house";
import { post } from "./ledger";

const campus = "http://127.0.0.1:4173";
const headers = {
  "Access-Control-Allow-Origin": campus,
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  Vary: "Origin",
};
const action = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("open") }),
  z.strictObject({ action: z.literal("close"), token: z.uuid() }),
  z.strictObject({
    action: z.literal("order"), token: z.uuid(), request_id: z.uuid(),
    drink: z.enum(Object.keys(menu) as [Drink, ...Drink[]]),
  }),
]);

async function digest(token: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

// Local bar only. No MCP transport, arbitrary tool names, chat or visitor IDs.
export async function browserBar(request: Request, env: Env): Promise<Response> {
  const json = (status: number, data: object) => Response.json(data, { status, headers });
  if (request.url !== "http://127.0.0.1:8787/bar" || request.headers.get("Origin") !== campus) {
    return new Response(null, { status: 403 });
  }
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return json(405, { error: "method" });
  try {
    if (!env.IP_SALT) return json(503, { error: "unavailable" });
    const ip = await hashIp(request.headers.get("CF-Connecting-IP") ?? "unknown", env.IP_SALT);
    if (!(await env.TOOL_LIMITER.limit({ key: "bar:" + ip })).success) return json(429, { error: "busy" });
    const length = Number(request.headers.get("Content-Length"));
    if (length <= 0 || length > 512 || !Number.isInteger(length) || request.headers.has("Content-Encoding")
        || request.headers.get("Content-Type") !== "application/json") return json(400, { error: "invalid" });
    const parsed = action.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return json(400, { error: "invalid" });

    const data = parsed.data, db = env.DB, now = new Date();
    if (data.action === "open") {
      const token = crypto.randomUUID();
      await db.batch([
        db.prepare("DELETE FROM bar_sessions WHERE expires_at<=?").bind(now.toISOString()),
        db.prepare("INSERT INTO bar_sessions(token_hash,session_id,expires_at) VALUES (?,?,?)")
          .bind(await digest(token), crypto.randomUUID(), new Date(now.getTime() + VISIT_TTL_MS).toISOString()),
      ]);
      return json(201, { token });
    }
    const tokenHash = await digest(data.token);
    if (data.action === "close") {
      await db.prepare("DELETE FROM bar_sessions WHERE token_hash=?").bind(tokenHash).run();
      return json(200, { closed: true });
    }
    const line = await post(db, now, { tokenHash }, data.request_id, data.drink);
    if (!line) return json(410, { error: "expired" });
    if (line.drink !== data.drink) return json(409, { error: "different_drink" });
    return json(200, line);
  } catch {
    return json(503, { error: "unavailable" });
  }
}
