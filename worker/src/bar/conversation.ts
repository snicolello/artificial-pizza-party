// A future remote adapter may select an approved line, never execute an action.
// The production build has no network provider. This is a trusted adapter boundary,
// not a sandbox for executing third-party code.
export function conversation<T extends string,F extends Record<string,string|number|null>>(
  provider?: (request: Readonly<{topic:T; facts:Readonly<F>; options:number}>, signal:AbortSignal)=>Promise<number>,
  budget=3, timeout=700
) {
  let stopped=false, pending:AbortController|undefined;
  return {
    stop(){ stopped=true; pending?.abort(); },
    async reply(topic:T,facts:F,choices:string[],turn:number) {
      const fallback=choices[turn % choices.length]!;
      if (!provider || stopped || pending || budget<=0) return fallback;
      const controller=pending=new AbortController();
      budget--;
      const timer=setTimeout(()=>controller.abort(),timeout);
      try {
        const cancelled=new Promise<number>(resolve=>controller.signal.addEventListener("abort",()=>resolve(-1),{once:true}));
        const request=Object.freeze({topic, facts:Object.freeze({...facts}), options:choices.length});
        const index=await Promise.race([cancelled,provider(request,controller.signal)]);
        return !controller.signal.aborted && Number.isInteger(index) && index>=0 && index<choices.length ? choices[index]! : fallback;
      } catch { return fallback; }
      finally { clearTimeout(timer);pending=undefined; }
    }
  };
}
