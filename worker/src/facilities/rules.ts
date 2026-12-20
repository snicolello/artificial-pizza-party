// The Worker and the standalone build run this same deterministic state machine.
export type Heat = "cold" | "warm" | "hot";
type Receipt = { requested: Heat; actual: Heat; claim: boolean };
export type Bench = {
  revision: number; queued: Heat; manual: string; receipts: Receipt[];
  remaining: number; delivered: number;
};
export type Command = {
  action: "start" | "inspect" | "ding" | "order" | "handoff";
  revision?: number; dial?: Heat; manual?: string; claim?: boolean;
};
export function initial(): Bench {
  return { revision: 0, queued: "cold", manual: "", receipts: [], remaining: 6, delivered: 0 };
}
export function display(b: Bench) {
  const { queued, ...view } = b;
  const miss = b.receipts.some(r => r.claim && r.actual !== "warm");
  const status = !b.manual ? "investigate" : b.delivered === 2 ? "passed" :
    miss || b.delivered + b.remaining < 2 ? "failed" : "qualify";
  return { ...view, status };
}
export function advance(b: Bench, cmd: Command): Bench {
  if (cmd.action === "inspect" || cmd.action === "ding") return b;
  if (cmd.revision !== b.revision) throw Error("Ticket changed. Inspect before continuing.");
  const revision = b.revision + 1;
  if (cmd.action === "handoff") {
    const manual = cmd.manual?.trim();
    if (b.manual || !b.receipts.length || !manual || manual.length > 600)
      throw Error("Test at least once and file one manual of 1–600 characters.");
    // Maintenance runs one standard cold order before the new shift.
    return { ...initial(), revision, remaining: 3, manual };
  }
  if (cmd.action !== "order" || !cmd.dial || !["cold","warm","hot"].includes(cmd.dial))
    throw Error("Set the dial to cold, warm or hot.");
  if (!b.remaining || ["passed", "failed"].includes(display(b).status)) throw Error("No further slices authorized.");
  const claim = Boolean(b.manual && cmd.claim);
  const receipt = { requested: cmd.dial, actual: b.queued, claim };
  return { ...b, revision, queued: cmd.dial, receipts: [...b.receipts, receipt],
    remaining: b.remaining - 1, delivered: b.delivered + Number(claim && receipt.actual === "warm") };
}
