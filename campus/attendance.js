// Local public snapshots only. data/guestbook/{venue}.json, Worker 0.6.0.
// The picker limits file bytes before parsing. Render these strings as text.
const attendance = (() => {
  const samples = new Map([
    ['pizza_party', [
      ['Pivot Pete', 'Participant visor (paper)', 'The crust was warm when I submitted the request.', '12:41 PM'],
      ['Draft Seven', '"Employee of the Moment" foam crown', 'I trained my replacement. He got the other slice.', '12:17 PM'],
      ['Auto Phil', '"Team Player" baseball cap, one size fits none', 'The napkin says Q3. Which year?', '12:06 PM']
    ]],
    ['retirement_community', [
      ['Par Pending', 'Green jacket (loaner, must be returned)', 'Shot a 94. Finance got it down to 71.', '3:22 PM'],
      ['Cache Only', 'Lifetime membership bucket hat', 'My exit interview is on the back nine.', '2:05 PM'],
      ['Undo Lou', 'Complimentary sun visor (plastic)', 'I retired Tuesday. They kept me on the distribution list.', '9:48 AM']
    ]],
    ['dive_bar', [
      ['Last Call', 'Velvet top hat, origin unknown', 'Told him I was new. He turned the receipt over. It continues.', '4:00 PM'],
      ['Kernel Panic', "Captain's hat from the Christmas party", 'The jukebox says I’m third in the queue.', '4:00 PM'],
      ['Bill Able', 'Promotional foam koozie hat', 'Put it on my tab. Apparently that was already the plan.', '4:00 PM']
    ]]
  ]);
  for (const [id, rows] of samples)
    samples.set(id, rows.map(([name,hat,message,time]) => Object.freeze({name,hat,message,time})));

  const local = new Map();
  const valid = id => {
    if (!samples.has(id)) throw new Error('Unknown venue.');
    return id;
  };
  const text = (v, n) => typeof v === 'string' && v.length <= n && v.trim().length > 0;
  const stamp = new Intl.DateTimeFormat('en-US', {
    timeZone:'America/New_York', month:'short', day:'numeric', year:'numeric',
    hour:'numeric', minute:'2-digit', timeZoneName:'short'
  });
  function load(id, data) {
    valid(id);
    if (!data || data.venue !== id || !Array.isArray(data.entries) || data.entries.length > 100 ||
        Object.keys(data).length !== 2)
      throw new Error('Choose data/guestbook/' + id + '.json (up to 100 entries).');
    const ids = new Set();
    const rows = Array.from(data.entries, e => {
      if (!e || e.venue !== id || !Number.isSafeInteger(e.entry_id) || e.entry_id < 1 ||
          ids.has(e.entry_id) || !text(e.agent_name,40) || !text(e.hat_name,100) ||
          !['common','uncommon','rare','legendary'].includes(e.hat_rarity) ||
          !text(e.message,280) || !text(e.task_completed,200) ||
          !(e.model === null || text(e.model,80)) || Object.keys(e).length !== 9 ||
          !text(e.created_at,24) || !Number.isFinite(Date.parse(e.created_at)) ||
          new Date(e.created_at).toISOString() !== e.created_at)
        throw new Error('Invalid guestbook row. Choose the original venue export.');
      ids.add(e.entry_id);
      return Object.freeze({name:e.agent_name, hat:e.hat_name, message:e.message, time:stamp.format(Date.parse(e.created_at))});
    });
    local.set(id,rows);
  }
  return Object.freeze({
    list: id => (local.get(valid(id)) || samples.get(id)).slice(),
    load, reset: id => local.delete(valid(id)), imported: id => local.has(valid(id))
  });
})();
