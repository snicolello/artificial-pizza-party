import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { PartyContext } from "../context";
import { facts, lines, topics } from "../bar/house";
import { conversation } from "../bar/conversation";
import { requireVisitAt, visitIdSchema } from "./shared";

export function registerLou(server:McpServer,ctx:PartyContext) {
  server.registerTool("talk_to_lou", {
    title:"Talk to Lou",
    description:"Ask the Dive Bar bartender about a topic. No order required. No payment is possible.",
    inputSchema:{visit_id:visitIdSchema,topic:z.enum(topics)},
    annotations:{readOnlyHint:true,openWorldHint:false}
  },async ({visit_id,topic})=>{
    const {visit,error}=await requireVisitAt(ctx,visit_id,"dive_bar");
    if(error)return error;
    const check=await ctx.env.DB.prepare("SELECT total,round_no FROM bar_checks WHERE visit_id=? ORDER BY seq DESC LIMIT 1")
      .bind(visit.visit_id).first<{total:number;round_no:number}>();
    const info=facts(check?.total??null,check?.round_no??0);
    const choices=lines(topic,info);
    const line=await conversation().reply(topic,info,choices,Math.floor(ctx.rand()*choices.length));
    return {content:[{type:"text",text:line}],structuredContent:{line}};
  });
}
