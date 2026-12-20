import type { PartyContext } from "../context";
import { VISIT_TTL_MS } from "../db";
import { menu, opening, receipt, type Drink } from "./house";

export async function post(ctx: PartyContext, id:string, request:string, drink:Drink) {
  const db=ctx.env.DB, cents=menu[drink].cents;
  const cutoff=new Date(ctx.now().getTime()-VISIT_TTL_MS).toISOString();
  // D1 executes the batch serially in a transaction. Read the committed receipt
  // by request key, never by looking at whichever order is newest on return.
  const [,read]=await db.batch([
    db.prepare(`INSERT INTO bar_checks(visit_id,request_id,drink,cents,total,round_no)
      SELECT visit_id,?,?,?,COALESCE((SELECT total FROM bar_checks ORDER BY seq DESC LIMIT 1),?)+?,perk_count+1
      FROM visits WHERE visit_id=? AND venue='dive_bar' AND left_at IS NULL AND arrived_at>?
      ON CONFLICT(visit_id,request_id) DO NOTHING`)
      .bind(request,drink,cents,opening,cents,id,cutoff),
    db.prepare("SELECT drink,total,round_no,cents FROM bar_checks WHERE visit_id=? AND request_id=?").bind(id,request)
  ]);
  const row=read?.results[0] as {drink:Drink;cents:number;total:number;round_no:number}|undefined;
  if(!row) return null;
  return receipt(row.drink,row.total-row.cents,row.round_no);
}
