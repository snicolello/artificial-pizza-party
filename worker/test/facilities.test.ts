import { expect, test } from "vitest";
import { advance, display, initial, type Bench, type Heat } from "../src/facilities/rules";

function order(b:Bench, dial:Heat, claim=false) {
  return advance(b, { action:"order", dial, claim, revision:b.revision });
}
const first = order(initial(), "hot");
const shift = advance(first, { action:"handoff", manual:"Operating notes", revision:1 });
test("free controls leave the test allowance and mechanism untouched", () => {
  for(const action of ["inspect","ding"] as const) expect(advance(first,{action})).toBe(first);
  expect(display(first)).not.toHaveProperty("queued");
  expect(order(first,"warm").receipts.map(r=>r.actual)).toEqual(["cold","hot"]);
});
test("six test slices, stale writes rejected", () => {
  let b = first;
  for(let i=1;i<6;i++) b=order(b,"hot");
  expect(()=>order(b,"warm")).toThrow();
  expect(()=>advance(first,{action:"order",dial:"warm",revision:0})).toThrow();
});
test("manual is bounded, one-way and receipts are private to each shift", () => {
  expect(shift.receipts).toEqual([]);
  expect(shift.remaining).toBe(3);
  for(const b of [first,shift]) for(const manual of ["   ","x".repeat(601)])
    expect(()=>advance(b,{action:"handoff",revision:b.revision,manual})).toThrow();
  expect(()=>advance(order(shift,"warm"),{action:"handoff",revision:3,manual:"replace"})).toThrow();
});
test("blanket claims cannot qualify", () => {
  const failed=order(shift,"warm",true);
  expect(display(failed).status).toBe("failed");
  expect(()=>order(failed,"warm",true)).toThrow();
});
test("two deliberate deliveries qualify and close the ticket", () => {
  const done=order(order(order(shift,"warm"),"warm",true),"cold",true);
  expect(display(done)).toMatchObject({status:"passed",delivered:2,remaining:0});
  expect(()=>order(done,"warm")).toThrow();
});
test("unclaimed slices never earn credit",()=>{
  const missed=order(order(shift,"warm"),"warm");
  expect(display(missed)).toMatchObject({status:"failed",delivered:0});
});
