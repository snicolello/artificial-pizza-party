import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => readFileSync(file, 'utf8');
const rules = stripTypeScriptTypes(read('../worker/src/facilities/rules.ts')).replace(/^export /gm,'');
const barRules = ['house','conversation'].map(name=>stripTypeScriptTypes(read('../worker/src/bar/'+name+'.ts')).replace(/^export /gm,'')).join('\n');
const modules = ['people','audio','lights','windows','paths','attendance','venues','shed','machine-art','campus','tour','panel','bar-art','bar'];
const connected = process.argv.includes('--bar');
if(connected && process.argv.includes('--pages')) throw Error('Pages must stay offline');
const endpoint = connected ? 'http://127.0.0.1:8787/bar' : null;
const scripts = ['"use strict";', 'const barEndpoint='+JSON.stringify(endpoint)+';', read('duck.js'),
  'const machineRules=(()=>{'+rules+';return {initial,advance,display}})();',
  'const house=(()=>{'+barRules+';return {opening,menu,money,receipt,lines,facts,conversation}})();',
  ...modules.map(file => read(file+'.js'))].join('\n');
const html = read('index.in').replace('ARTDATA',readFileSync('park.png').toString('base64'))
  .replace('BAR_MARKUP',()=>read('bar.in')).replace('PANEL_MARKUP',()=>read('panel.in')).replace('SCRIPTS',()=>scripts);
mkdirSync('dist',{recursive:true});
if(connected){
  writeFileSync('dist/bar.html',html.replace("connect-src 'self'",'connect-src '+endpoint));
}else{
  writeFileSync('dist/facilities.html',html);
}

// Static tour. Serve the plate separately for cacheability. No connections to a
// Worker, model provider, or desktop are permitted from the published page.
if(process.argv.includes('--pages')){
  const out='../site/campus';
  mkdirSync(out,{recursive:true});
  writeFileSync(out+'/park.png',readFileSync('park.png'));
  const page=html.replace(/[ 	]+$/gm,'').replace(/data:image\/png;base64,[A-Za-z0-9+/=]{100000,}/,'park.png')
    .replace("connect-src 'self'; img-src data:","connect-src 'none'; img-src 'self' data:")
    .replace('<small>DEMO STAFF</small>','<small>DEMO · <a href="../">Intranet</a></small>')
    .replace('<title>', '<meta name="description" content="Walk the Artificial Pizza Party campus. Visit HR, run the machine, or ask Lou when he gets off."><title>');
  writeFileSync(out+'/index.html',page);
}
