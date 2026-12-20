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
try {
 if(process.argv.includes("--interleave")){
  const id=await arrive("Separate patron");
  const r=await ok("order_a_drink",{visit_id:id,drink:"shot",request_id:crypto.randomUUID()});
  assert.equal(r.total,1847486);
  console.log("Second guest received browser charge",r.tab_total);
  await ok("leave",{visit_id:id});
 } else {
 const a=await arrive("Stool One"),b=await arrive("Stool Two");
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
 const elsewhere=await arrive("Stool Three","pizza_party");
 for(const id of [elsewhere,"missing"])assert((await call("talk_to_lou",{visit_id:id,topic})).isError);
 await ok("leave",{visit_id:a});
 assert((await call("talk_to_lou",{visit_id:a,topic})).isError);
 assert((await call("order_a_drink",{visit_id:a})).isError);
 for(const id of [elsewhere,b])await ok("leave",{visit_id:id});
 console.log("Topic limits, wrong venue, missing visit and closed visit passed");
 }
} finally {await client.close()}
