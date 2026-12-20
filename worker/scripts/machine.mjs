import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const [action,ticket,revision,value,claim] = process.argv.slice(2);
const client = new Client({ name: "maintenance", version: "1" });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL("http://127.0.0.1:8787/mcp")));
  const args = {action,ticket,revision: revision ? Number(revision) : undefined};
  if(action==="order") Object.assign(args,{dial:value,claim:claim==="claim"});
  if(action==="handoff") args.manual=value;
  const result = await client.callTool({name:"facilities_machine", arguments:args});
  console.log(result.content[0].text);
  if(result.isError) process.exitCode=1;
} finally { await client.close(); }
