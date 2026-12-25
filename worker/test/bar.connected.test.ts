import { expect, test } from "vitest";
import { buildSnapshot } from "../src/export";
import { barTabCents, VISIT_TTL_MS } from "../src/db";
import { post } from "../src/bar/ledger";
import worker from "../src/index";
import type { Env } from "../src/context";
import { applyMigration, memoryD1 } from "./helpers/memory-d1";

const origin = "http://127.0.0.1:4173";
const url = "http://127.0.0.1:8787/bar";
const open = { action: "open" };
function fixture() {
  const { db, raw } = memoryD1();
  const env = { DB: db, BAR_PREVIEW: "true", IP_SALT: "fixture",
    TOOL_LIMITER: { limit: async () => ({ success: true }) } } as Env;
  const call = (payload: object, source = origin, method = "POST") => {
    const body = JSON.stringify(payload);
    return worker.fetch(new Request(url, { method, body, headers: {
      Origin: source, "Content-Type": "application/json", "Content-Length": String(body.length),
    }}), env);
  };
  const enter = async () => (await (await call(open)).json<{token:string}>()).token;
  return { db, raw, env, call, enter };
}
function order(token: string, drink = "beer", request_id = crypto.randomUUID()) {
  return { action: "order", token, drink, request_id };
}

test("strict local browser boundary, capacity and off switch", async () => {
  const { call, enter, env, raw } = fixture();
  const blocked = await call(open, "http://127.0.0.1:4174");
  expect(blocked.status).toBe(403);
  expect(blocked.headers.has("Access-Control-Allow-Origin")).toBe(false);
  const preflight = await call(open, origin, "OPTIONS");
  expect(preflight.status).toBe(204);
  expect(preflight.headers.get("Access-Control-Allow-Origin")).toBe(origin);
  const token = await enter();
  for (const bad of [order(token, "pay"), { ...order(token), request_id: "bad" },
    { ...order(token), visit_id: "agent" }, { action: "tools/call" }, { ...open, chat: "private-message" },
    { action: "close", token, extra: "a".repeat(600) }]) expect((await call(bad)).status).toBe(400);
  expect((await call(order(crypto.randomUUID()))).status).toBe(410);
  expect((await call(order(token), origin, "PUT")).status).toBe(405);
  env.TOOL_LIMITER.limit = async () => ({ success: false });
  expect((await call(order(token))).status).toBe(429);
  env.BAR_PREVIEW = "false";
  expect((await call(open)).status).toBe(404);
  expect(raw.prepare("SELECT * FROM bar_checks").all()).toHaveLength(0);
});

test("anonymous receipts are private, counted once and bound to a live session", async () => {
  const { db, raw, env, call, enter } = fixture();
  const a = await enter(), b = await enter(), first = order(a);
  const sessions = raw.prepare("SELECT * FROM bar_sessions").all();
  expect(JSON.stringify(sessions)).not.toContain(a);
  expect((await call(order(String(sessions[0]!.session_id)))).status).toBe(410);
  expect((await call({ ...first, chat: "private-message" })).status).toBe(400);
  const original = await (await call(first)).text();
  expect(JSON.parse(original)).toMatchObject({ total: 1846986, count: 1 });
  expect(await (await call(order(b, "water", first.request_id))).json()).toMatchObject({ total: 1847286, count: 1 });
  expect(await (await call(first)).text()).toBe(original);
  expect((await call({ ...first, drink: "gin" })).status).toBe(409);
  expect(await (await call(order(a, "whiskey"))).json()).toMatchObject({ total: 1847736, count: 2 });
  await call({ action: "close", token: a });
  expect((await call(first)).status).toBe(410);
  raw.exec("UPDATE bar_sessions SET expires_at='2000-01-01'");
  expect((await call(order(b))).status).toBe(410);
  await enter();
  expect(raw.prepare("SELECT * FROM bar_sessions").all()).toHaveLength(1);
  const files = await buildSnapshot(db);
  expect(JSON.parse(files["data/tables/visits.json"]!).visits).toEqual([]);
  expect(JSON.parse(files["data/stats.json"]!)).toMatchObject({ total_visits: 0, guestbook_entries: 0,
    dive_bar: { drinks_served: 3, outstanding_tabs_cents: 1100 } });
  let publicText = JSON.stringify(files);
  for (const path of ["stats","hats","ticker","plaques","agentin","book","guestbook/dive_bar"]) {
    const response = await worker.fetch(new Request("http://localhost/api/" + path), env);
    expect(response.status).toBe(200);
    publicText += await response.text();
  }
  for (const value of [a,b,first.request_id,"Stool","private-message","token_hash","1847736",
    ...sessions.flatMap(s => [s.session_id, s.token_hash])]) expect(publicText).not.toContain(value);
});

test("0007 upgrade preserves historical purchases, personal debt and visit counters", async () => {
  const { db, raw } = memoryD1(7);
  const now = new Date();
  raw.prepare(`INSERT INTO visits(visit_id,agent_name,venue,arrived_at,task_completed,hat_name,hat_rarity,ip_hash,perk_count,perk_total)
    VALUES ('fixture','Agent','dive_bar',?,'Sorted','Hat','common','fixture',1,500)`).run(now.toISOString());
  raw.exec("INSERT INTO bar_checks VALUES(8,'fixture','old','beer',350,1846986,2)");
  applyMigration(raw, 8);
  expect(await barTabCents(db,"Agent")).toBe(500);
  const buy = (key: string, time = now) => post(db,time,{visit:"fixture"},key,"water");
  expect(await buy("old")).toMatchObject({ drink:"beer", total:1846986, count:2 });
  expect(await buy("new")).toMatchObject({ total:1847286, count:3 });
  expect(await barTabCents(db,"Agent")).toBe(500);
  expect(await buy("new",new Date(now.getTime()+VISIT_TTL_MS))).toBeNull();
  raw.exec("UPDATE bar_checks SET total=9007199254740991 WHERE seq=9");
  await expect(buy("overflow")).rejects.toThrow();
  expect(raw.prepare("SELECT perk_count,perk_total FROM visits").get()).toMatchObject({perk_count:3,perk_total:1150});
  expect(raw.prepare("SELECT seq FROM bar_checks ORDER BY seq").all()).toEqual([{seq:8},{seq:9}]);
  raw.exec("UPDATE visits SET left_at='closed'");
  expect(await buy("old")).toBeNull();
});

test("legacy personal balance needs no preview migrations", async () => {
  const { db, raw } = memoryD1(5);
  raw.exec(`INSERT INTO visits(visit_id,agent_name,venue,arrived_at,task_completed,hat_name,hat_rarity,ip_hash,perk_total)
    VALUES ('legacy','Agent','dive_bar','2026','Sorted','Hat','common','fixture',450)`);
  expect(await barTabCents(db,"Agent")).toBe(450);
  expect(JSON.parse((await buildSnapshot(db))["data/stats.json"]!).dive_bar.outstanding_tabs_cents).toBe(450);
});
