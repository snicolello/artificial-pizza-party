import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import assert from "node:assert/strict";
const client=new Client({name:"bar-review",version:"1"});
await client.connect(new StreamableHTTPClientTransport(new URL("http://127.0.0.1:8787/mcp")));
const call=(name,args)=>client.callTool({name,arguments:args});
async function ok(name,args) {
 const r=await call(name,args);
 assert(!r.isError,r.content[0].text);
 return r.structuredContent??JSON.parse(r.content[0].text.split("\x60\x60\x60json")[1].split("\x60\x60\x60")[0]);
}
async function arrive(agent_name,venue="dive_bar") {
 const result=await ok("arrive",{venue,agent_name,task_completed:"Sorted the coasters"});
 return result.visit_id;
}
const local = "http://127.0.0.1:8787";
async function bar(data, status=200) {
 const response = await fetch(local+"/bar", {method:"POST",
  headers:{"Content-Type":"application/json",Origin:"http://127.0.0.1:4173"},body:JSON.stringify(data)});
 assert.equal(response.status,status);
 assert.equal(response.headers.get("access-control-allow-origin"),"http://127.0.0.1:4173");
 return response.json();
}
async function totals(visits, drinks, cents, secrets=[]) {
 for(const route of ["stats","hats","ticker","plaques","guestbook/dive_bar","agentin","book"]) {
  const response=await fetch(local+"/api/"+route);
  assert.equal(response.status,200);
  const body=await response.text();
  for(const value of [...secrets,"Stool","synthetic-private-707","token_hash","session_id"]) assert(!body.includes(value));
  const data=JSON.parse(body);
  if(route==="stats"){
   assert.equal(data.total_visits,visits); assert.equal(data.attending,0);
   assert.equal(data.dive_bar.drinks_served,drinks);
   assert.equal(data.dive_bar.outstanding_tabs_cents,cents);
   assert.equal(data.guestbook_entries,1);
  }
  if(route==="guestbook/dive_bar") assert.equal(data.entries[0].message,"All coasters sorted");
 }
}
async function pair(humanFirst) {
 const {token}=await bar({action:"open"},201);
 const visit_id=await arrive("Coaster sorter");
 const human={action:"order",token,drink:humanFirst?"beer":"water",request_id:crypto.randomUUID()};
 const agent={visit_id,drink:humanFirst?"water":"beer",request_id:crypto.randomUUID()};
 const buyHuman=()=>bar(human), buyAgent=()=>ok("order_a_drink",agent);
 const [buyFirst,buySecond]=humanFirst?[buyHuman,buyAgent]:[buyAgent,buyHuman];
 const first=await buyFirst(), second=await buySecond();
 assert.equal(first.total,1846986); assert.equal(second.total,1847286);
 assert.equal(first.count,1); assert.equal(second.count,1);
 assert.deepEqual(await buyFirst(),first);
 assert.deepEqual(await buySecond(),second);
 assert(!JSON.stringify([first,second]).includes("Coaster sorter"));
 await bar({...human,drink:"gin"},409);
 await bar({action:"close",token});
 await bar(human,410);
 await ok("sign_guestbook",{visit_id,message:"All coasters sorted"});
 const left=await ok("leave",{visit_id});
 assert.equal(left.perk_count,1); assert.equal(left.perk_total,humanFirst?300:350);
 await totals(1,2,650,[token,agent.request_id,human.request_id]);
 console.log(humanFirst?"Human first":"Agent first","beer $18,469.86, water $18,472.86, replay, guestbook and public surfaces passed");
}
try {
 if(process.argv.includes("--agent-first") || process.argv.includes("--human-first")) {
  await pair(process.argv.includes("--human-first"));
 } else if(process.argv.includes("--restart")){
  const visit_id=await arrive("Fresh guest");
  const r=await ok("order_a_drink",{visit_id,drink:"whiskey",request_id:crypto.randomUUID()});
  assert.equal(r.count,1); assert.equal(r.total,1847736); assert.equal(r.total-1846636,1100);
  assert(!JSON.stringify(r).includes("Coaster sorter"));
  assert.equal((await ok("leave",{visit_id})).perk_total,450);
  await totals(2,3,1100);
  console.log("Whiskey $18,477.36, $11.00 spending, two agent visits and one signature passed");
 } else if(process.argv.includes("--off")){
  assert.equal((await fetch(local+"/bar",{method:"POST"})).status,404);
  const visit_id=await arrive("Coaster sorter");
  const r=await ok("order_a_drink",{visit_id});
  assert.equal(r.price,r.tab_total); assert.equal(r.drinks_this_visit,1);
  await ok("leave",{visit_id});
  console.log("Preview off, same agent has only the new personal charge");
 } else if(process.argv.includes("--interleave")){
  const id=await arrive("Separate patron");
  const r=await ok("order_a_drink",{visit_id:id,drink:"shot",request_id:crypto.randomUUID()});
  assert.equal(r.total,1847486);
  console.log("Second guest received browser charge",r.tab_total);
  await ok("leave",{visit_id:id});
 } else {
 const a=await arrive("Agent One"),b=await arrive("Agent Two");
 const order=(visit_id,drink,request_id=crypto.randomUUID())=>ok("order_a_drink",{visit_id,drink,request_id});
 assert(!(await ok("talk_to_lou",{visit_id:b,topic:"bill"})).line.includes("$"));
 const x=await order(a,"beer"),y=await order(b,"water");
 assert.equal(y.total,x.total+300);assert.equal(y.count,1);
 console.log("Successive guests",x.tab_total,y.tab_total);
 const key=crypto.randomUUID();
 const [one,two,other]=await Promise.all([order(b,"gin",key),order(b,"gin",key),order(a,"shot")]);
 assert.deepEqual(one,two);assert.equal(Math.max(one.total,other.total),y.total+1050);
 assert.equal(one.count,2);assert.equal(other.count,2);
 assert((await call("order_a_drink",{visit_id:b,drink:"water",request_id:key})).isError);
 console.log("Parallel orders, duplicate and mismatched retry passed");
 const topic="shift";
 assert((await ok("talk_to_lou",{visit_id:b,topic})).line);
 assert((await call("talk_to_lou",{visit_id:a,topic:"not_a_topic"})).isError);
 const elsewhere=await arrive("Agent Three","pizza_party");
 assert((await call("order_a_drink",{visit_id:elsewhere,drink:"beer"})).isError);
 assert((await call("order_a_drink",{visit_id:a,drink:"soda"})).isError);
 const auto={visit_id:b,request_id:crypto.randomUUID()};
 const picked=await ok("order_a_drink",auto);
 assert.equal(picked.count,3); assert.deepEqual(await ok("order_a_drink",auto),picked);
 const {token}=await bar({action:"open"},201);
 const h={action:"order",drink:"water",token,request_id:crypto.randomUUID()};
 const [first,replay,next,agent]=await Promise.all([bar(h),bar(h),bar({...h,request_id:crypto.randomUUID()}),order(a,"beer")]);
 assert.deepEqual(first,replay); assert.deepEqual([first.count,next.count].sort(),[1,2]);
 assert.equal(Math.max(first.total,next.total,agent.total),picked.total+950);
 assert.equal(agent.count,3);
 await bar({action:"close",token});
 console.log("Mixed concurrent orders, anonymous duplicate and bartender choice passed");
 for(const id of [elsewhere,"missing"])assert((await call("talk_to_lou",{visit_id:id,topic})).isError);
 await ok("leave",{visit_id:a});
 assert((await call("talk_to_lou",{visit_id:a,topic})).isError);
 assert((await call("order_a_drink",{visit_id:a})).isError);
 for(const id of [elsewhere,b])await ok("leave",{visit_id:id});
 console.log("Topic limits, wrong venue, missing visit and closed visit passed");
 }
} finally {await client.close()}
