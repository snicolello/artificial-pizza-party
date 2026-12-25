import { VISIT_TTL_MS } from "../db";
import { menu, opening, receipt, type Drink } from "./house";

type Buyer = { visit: string } | { tokenHash: string };
type Line = { drink: Drink; cents: number; total: number; round_no: number };

// Resolve the owner inside both statements of one D1 transaction. A browser
// credential never selects a visit, even when its value matches a public ID.
export async function post(db: D1Database, now: Date, buyer: Buyer, request: string, drink: Drink) {
  const cents = menu[drink].cents;
  const agent = "visit" in buyer;
  const eligible = agent
    ? `SELECT visit_id, NULL AS session_id, perk_count+1 AS round_no
         FROM visits WHERE visit_id=? AND venue='dive_bar' AND left_at IS NULL AND arrived_at>?`
    : `SELECT NULL AS visit_id, session_id,
              1+COALESCE((SELECT round_no FROM bar_checks WHERE session_id=s.session_id ORDER BY seq DESC LIMIT 1),0) AS round_no
         FROM bar_sessions s WHERE token_hash=? AND expires_at>?`;
  const params = agent
    ? [buyer.visit, new Date(now.getTime() - VISIT_TTL_MS).toISOString()]
    : [buyer.tokenHash, now.toISOString()];
  const owner = agent ? "visit_id" : "session_id";
  const [, read] = await db.batch<Line>([
    db.prepare(`WITH buyer AS (${eligible})
      INSERT INTO bar_checks(visit_id,session_id,request_id,drink,cents,total,round_no)
      SELECT visit_id,session_id,?,?,?,COALESCE((SELECT total FROM bar_checks ORDER BY seq DESC LIMIT 1),?)+?,round_no
        FROM buyer WHERE NOT EXISTS (
          SELECT 1 FROM bar_checks c WHERE c.${owner}=buyer.${owner} AND c.request_id=?
        )`).bind(...params, request, drink, cents, opening, cents, request),
    db.prepare(`WITH buyer AS (${eligible})
      SELECT c.drink,c.total,c.round_no,c.cents FROM bar_checks c
      JOIN buyer USING (${owner}) WHERE c.request_id=?`).bind(...params, request),
  ]);
  const row = read?.results[0];
  if (!row) return null;
  return receipt(row.drink, row.total - row.cents, row.round_no);
}
