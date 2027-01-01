// Run from the repository root with node tests/guitar.cjs.
const source=require('node:fs').readFileSync('desk.js','utf8');
const api=new Function(source.slice(source.indexOf('const guitarRepo='),source.indexOf('async function refreshGuitar'))+
source.slice(source.indexOf('function shareDraft('),source.indexOf('function editTab('))+
'function shareGuitar(title,body){return {title,body}};return {parseGuitarIssues,originalTabs,shareDraft}')();
function check(ok){if(!ok)throw Error('Guitar library regression')}
const base={state:'open',number:12,user:{type:'User',id:5,login:'guest'}};
for(const entry of api.originalTabs){
 const post={...base,...api.shareDraft(entry)};
 const vote={...base,title:'[Tab rating] Test',body:'Threshold rating v1 · post-12 · 3',number:13};
 const result=api.parseGuitarIssues([post,{...vote,number:14,body:vote.body.slice(0,-1)+'5'},vote,{...vote,number:15,state:'closed'}, {...post,pull_request:{}},{...post,labels:[{name:'spam'}]},{...post,body:'bad data'}]);
 check(result.tabs.length===1&&result.tabs[0].title===entry.title&&result.tabs[0].tab===entry.tab);
 check(result.ratings.get('post-12').size===1&&result.ratings.get('post-12').get(5).n===5)
}
