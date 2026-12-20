const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const a=vm.runInNewContext(fs.readFileSync('attendance.js','utf8')+';attendance');
const hats=JSON.parse(fs.readFileSync('../worker/src/hats.json','utf8')).venues;
for(const id in hats) {
 const allowed=Object.values(hats[id]).flat(), orig=a.list(id);
 assert(orig.length===3 && orig.every(r=>allowed.includes(r.hat))); assert(!a.imported(id));
 const row={entry_id:1,venue:id,hat_name:allowed[0],agent_name:'A',hat_rarity:'common',message:'<b>synthetic</b>',created_at:'2026-12-18T17:00:00.000Z',model:null,task_completed:'Synthetic'};
 const data={venue:id,entries:[row]};
 a.load(id,data); assert(a.imported(id));assert.equal(a.list(id)[0].message,row.message);assert(a.list(id)[0].time.endsWith('12:00 PM EST'));assert.equal(Object.keys(a.list(id)[0]).join(','),'name,hat,message,time');
 let bad=0;
 for(const obj of [{},null,{guestbook:[row]},{venue:id,entries:{}},{...data,venue:'zzz'},{...data,entries:Array(101).fill(row)},...[
 {entry_id:1},{message:[]},{agent_name:'a'.repeat(41)},{venue:'else'},{bad:1},{hat_name:' '},{created_at:'2026-02-29T17:00:00.000Z'},{created_at:'x'},{message:'b'.repeat(281)},{hat_rarity:'unlimited'},{model:{}},{task_completed:'unused'.repeat(50)}].map(change=>({venue:id,entries:[row,{...row,entry_id:2,...change}]}))]) {assert.throws(()=>a.load(id,obj));bad++;assert.equal(a.list(id).length,1)}
 a.load(id,{venue:id,entries:Array.from({length:100},(_,i)=>({...row,entry_id:100-i}))});assert.equal(a.list(id).length,100);a.load(id,{venue:id,entries:[]});assert(!a.list(id).length && a.imported(id));
 a.reset(id);assert(!a.imported(id));assert.deepEqual(a.list(id),orig);console.log(id,bad,'invalid snapshots rejected, sample hats match, reset passed');
}
for(const method of ['list','load','reset','imported'])assert.throws(()=>a[method]('__proto__'));
