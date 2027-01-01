// Run with node tests/recall.cjs from the project root.
const source=require('node:fs').readFileSync('desk.js','utf8');
const align=new Function(source.slice(source.indexOf('function reconcile('),source.indexOf('function practice('))+'return reconcile')();
const verse='fgsltwthghoaostewbihsnpbhel';
function check(a,b,issues){
 const aligned=align(a,b);
 const eq=(x,y)=>{if(JSON.stringify(x)!==JSON.stringify(y))throw Error(JSON.stringify({a,b,x,y}))};
 eq(aligned.filter(t=>t[1]!=null).map(t=>a[t[1]]),[...a]);
 eq(aligned.filter(t=>t[2]!=null).map(t=>b[t[2]]),[...b]);
 eq(aligned.map(t=>t[0]).filter(t=>t!=='match').sort(),issues.sort());
 for(const [kind,x,y] of aligned)if(kind==='match')eq(a[x],b[y])
}
check(verse,verse,[]);
for(let i=0;i<verse.length;i++){
 const l=verse.slice(0,i),r=verse.slice(i+1);
 check(verse,l+r,['missed']);check(verse,l+'x'+r,['wrong']);check(verse,l+'x'+verse.slice(i),['extra'])
}
check(verse,verse+'x',['extra']);
check('abbccdef','abccdexf',['missed','extra']);
check('abcdefgh','acdfgh',['missed','missed']);
check(['the','word','was','with','god'],['the','word','with','god'],['missed']);
check('aaaa','aaa',['missed']);
console.log('All recall tests passed');
