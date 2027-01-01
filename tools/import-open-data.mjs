// Optional local mirror: download approved public-domain resources into data/.
// Run in a network-enabled Node 22+ environment. No API key or paid service.
// Usage: node tools/import-open-data.mjs BSB GEN 1 3
//        node tools/import-open-data.mjs c:adam-clarke GEN 1 3
// One book / chapter range per invocation; inspect license, provenance and file sizes before committing.
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..','data');
const [source,book,firstArg,lastArg]=process.argv.slice(2);
const first=Number(firstArg),last=Number(lastArg||firstArg);
if(!/^(?:c:)?[\w-]+$/.test(source||'')||!(/^[1-3A-Z][A-Z0-9]{2}$/.test(book||''))||!Number.isInteger(first)||!Number.isInteger(last)||first<1||last<first||last>150)throw Error('Supply an approved source, USFM book code and chapter range.');
const BASE='https://bible.helloao.org/api/';
async function get(p){let r=await fetch(BASE+p,{signal:AbortSignal.timeout(35000)});if(!r.ok)throw Error('HTTP '+r.status+' '+p);return r.json()}
const commentary=source.startsWith('c:'),id=commentary?source.slice(2):source;
const catalog=await get(commentary?'available_commentaries.json':'available_translations.json');
const m=(commentary?catalog.commentaries:catalog.translations).find(x=>x.id===id);
if(!m)throw Error('Unknown source');
const approved=['matthew-henry','adam-clarke','barnes','jamieson-fausset-brown','john-calvin','tsk','keil-delitzsch'];
const ok=commentary?(approved.includes(id)||/creativecommons\.org\/publicdomain\/(mark|zero)\//i.test(m.licenseUrl||'')):(m.license?.publicDomain===true||['BSB','eng_kjv'].includes(id));
if(!ok)throw Error('Edition not approved for local copying. Review source license: '+(m.licenseUrl||m.website||'unknown'));
const prefix=(commentary?'c/':'')+id+'/'+book+'/';
for(let ch=first;ch<=last;ch++){const path=prefix+ch+'.simple.json';try{const d=await get(path);if(!Array.isArray(d.chapter?.content))throw Error('Unexpected data shape');const dest=resolve(root,path);if(!dest.startsWith(root+requireSeparator()))throw Error('Invalid destination');await mkdir(dirname(dest),{recursive:true});await writeFile(dest,JSON.stringify(d));console.log('Saved '+path)}catch(e){console.error('Skipped '+path+': '+e.message);process.exitCode=1}}
function requireSeparator(){return process.platform==='win32'?'\\':'/'}
console.log('Source:',m.name,'License:',m.licenseUrl||JSON.stringify(m.license||{}));
