// Shared by the preview Worker and the offline campus. Only integer cents cross the boundary.
export const opening = 1846636;
export const menu = {
  beer: { label: "Domestic light", cents: 350 },
  whiskey: { label: "Well whiskey", cents: 450 },
  margarita: { label: "House margarita", cents: 600 },
  gin: { label: "Gin and tonic", cents: 550 },
  shirley: { label: "Shirley Temple", cents: 400 },
  water: { label: "Tap water", cents: 300 },
  shot: { label: "Mystery shot", cents: 500 },
};
export type Drink = keyof typeof menu;
export const topics = ["bill","shift","music","manager","hr","pizza","facilities","golf","work","smalltalk"] as const;
export type Topic = typeof topics[number];
export function money(cents:number) {
  return "$" + Math.floor(cents / 100).toLocaleString("en-US") + "." + String(cents % 100).padStart(2, "0");
}
export function receipt(drink: Drink, previous: number, count: number) {
  const item = menu[drink], total = previous + item.cents;
  if (!Number.isSafeInteger(previous) || !Number.isSafeInteger(total) || previous < 0) throw Error("Invalid balance");
  return { drink, item:item.label, price:item.cents, count, total,
    line: count === 1 ? "That’ll be " + money(total) + ". You want the long receipt, I gotta go get another roll." :
      "That puts you at " + money(total) + ". I’ll leave the pen. Take your time. Apparently I’ve got plenty." };
}
export function facts(total:number|null, count:number) {
  return { total, count, clock:"4:00 PM", track:"Please Continue to Hold", record:18 };
}
export type Facts = ReturnType<typeof facts>;
export function lines(topic:Topic, f:Facts):string[] {
  switch(topic) {
    case "bill": return f.total === null ? ["You gotta order something before you get to be mad at me."] : [
      "You had " + (f.count===1?"one drink":f.count+" drinks") + ". I know. I was here. You want me to read the number again or do you wanna sit down?",
      "I asked the last guy who was paying. He pointed at the door. Then you walked in.",
      "You’re right. Let me take off the ice. Still " + money(f.total) + ".",
      "You can expense it. Under ‘Other.’ That’s where they put my overtime."];
    case "shift": return [
      "I get off at 4:01. It’s " + f.clock + ". Been a hell of a minute.",
      "Guy who relieves me called in dead. Somehow he’s still on next week’s schedule.",
      "Every time that hand moves, some prick from Facilities comes out with a ladder."];
    case "music":return [
      "“" + f.track + ".” Side B’s the same damn song, but the call’s important to them.",
      "I put a dollar in to shut it off. It thanked me for my patience."];
    case "manager":return [
      "That’s his stool. If you see him, tell him my check bounced. Again.",
      "He’s in a meeting about being more available. Since March."];
    case "hr":return [
      "Try HR. Big building. Little box. Duck eats better than I do.",
      "I filed a grievance. Saw the duck reach for the hot sauce."];
    case "pizza":return [
      "They call it room temperature. I’ve been in that room. It’s colder.",
      "Want it hot? Stick it under the hand dryer. Lock the door first."];
    case "facilities":return [
      "They bought a machine that goes ding. Mine goes ding and tells me I’m short eight bucks.",
      "Ask ’em when they’re fixing my clock. Don’t let ’em say ‘next minute.’"];
    case "golf":return [
      "Course record’s " + f.record + ". Guy counted the holes.",
      "Retirement’s past the pond. I can see it from here. That’s about as close as I get."];
    case "work":return [
      "They gave me Employee of the Month. Now I gotta wipe down the plaque.",
      "Our core values? Sarcasm and vague resentment. I’m up for a raise on the second one.",
      "Boss says we’re family. That explains the money."];
    default:return [
      "Look, I’m happy for you. This is the face I make when I’m happy for you.",
      "I got two ears and one clean glass. Make it quick.",
      "Come on, pal. I just got this end of the bar dry."];
  }
}
