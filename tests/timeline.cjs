// Run with node tests/timeline.cjs from the repository root.
const fs=require('node:fs'),src=fs.readFileSync('library.js','utf8'),timeline=fs.readFileSync('timeline.js','utf8');
const {parseRef,bookRows}=new Function(src.slice(src.indexOf('const bookRows='),src.indexOf('function refText'))+'return {parseRef,bookRows}')();
const {charts,spans,eraFor}=new Function(timeline.slice(timeline.indexOf('const spans='),timeline.indexOf('const notes='))+'return {charts,spans,eraFor}')();
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
for(const [id,name,max] of bookRows)for(let c=1;c<=max;c++){
 const context=spans.find(([ids,n])=>ids.split(' ').includes(id)&&c<=+n);
 check(context&&charts[eraFor(id,c)]&&parseRef(context[5]),name+' '+c)
}
for(const [name,start,end,scale,events,bars] of charts){
 let previous=start;
 for(const [year,label,ref] of events){
  check(year>=previous&&year<=end&&parseRef(ref),name+' '+label+' '+ref);previous=year
 }
 for(const [a,b,label,type,ref] of bars)check(start<=a&&a<=b&&b<=end&&parseRef(ref),name+' '+ref)
}
check(charts[eraFor('JOL',2)][5].filter(b=>b[3]==='possible').length===3,'Joel dates');
check(eraFor('JHN',1)===9&&eraFor('2KI',18)===4&&eraFor('ACT',18)===10,'Era routing');
