const map=Function(require('fs').readFileSync('paths.js','utf8')+';return campusMap')()
let fail=0
for(let id of Object.keys(map.paths)){
 try {map.route(id);console.log('Pass',id)}catch(e){console.log(id,e.message);fail++}
}
for(let path of [[[307,840],[449,711]],[[1644,832],[1268,640]],[[905,817],[410,349]],[[307,840],[75,775]]]){
 try{map.validate(path);fail++}catch(e){}
}
process.exitCode=fail
