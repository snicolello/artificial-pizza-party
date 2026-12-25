import {expect,test} from "vitest";
import {conversation} from "../src/bar/conversation";
import {facts,lines,menu,money,opening,receipt,topics,type Drink} from "../src/bar/house";

const info=facts(opening+350,1);
const options=lines("bill",info);
test("two visitors, one balance, distinct rounds",()=>{
 const a=receipt("beer",opening,1);
 const b=receipt("water",a.total,1);
 expect(b.total).toBe(1847286);
 expect(b.count).toBe(1);
 for(const code of Object.keys(menu) as Drink[])
   expect(receipt(code,0,1).total).toBe(menu[code].cents);
 expect(()=>receipt("water",Number.MAX_SAFE_INTEGER,1)).toThrow();
 expect(money(9007199254740990)).toBe("$90,071,992,547,409.90");
});
test("only authored choices and minimal facts reach the selector",async()=>{
 const session=conversation(async request=>{
  expect(Object.keys(request).sort()).toEqual(["facts","options","topic"]);
  expect(Object.keys(request.facts).sort()).toEqual(["clock","count","record","total","track"]);
  expect(Object.isFrozen(request.facts)).toBe(true);
  return 1;
 },1);
 expect(await session.reply("bill",info,options,0)).toBe(options[1]);
 expect(await session.reply("bill",info,options,0)).toBe(options[0]);
});
test("disconnected, malformed, timed-out and unavailable providers stay in character",async()=>{
 for(const select of [undefined,async()=>-1,async()=>100,async()=>.5,async()=>{throw Error()},()=>new Promise<number>(()=>{})]){
  const s=conversation(select,1,5);
  expect(await s.reply("bill",info,options,0)).toBe(options[0]);
 }
});
test("busy and stopped adapters never schedule another exchange",async()=>{
 let calls=0;
 const s=conversation(()=>{calls++;return new Promise<number>(()=>{})});
 const first=s.reply("bill",info,options,0);
 expect(await s.reply("bill",info,options,0)).toBe(options[0]);
 s.stop();
 expect(await first).toBe(options[0]);
 expect(await s.reply("bill",info,options,0)).toBe(options[0]);
 expect(calls).toBe(1);
});
test("no early disclosure or markup, bounded speech",()=>{
 for(const topic of topics)for(const line of lines(topic,facts(null,0))){
  expect(line).not.toMatch(/[$<>]|18,466/);
  expect(line.length).toBeLessThan(180);
 }
});
