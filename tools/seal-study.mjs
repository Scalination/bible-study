// Node 22+; no external packages. Encrypts one study with the public update key.
// Usage: node tools/seal-study.mjs path-to-private-draft.json YYYY-MM-DD
// Draft stays outside the repository. The script writes only encrypted study + date index.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {randomBytes,createCipheriv,publicEncrypt,createPublicKey,constants} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const [source,id]=process.argv.slice(2);
if(!source||!/^\d{4}-\d{2}-\d{2}$/.test(id||''))throw Error('Usage: node tools/seal-study.mjs <draft.json> YYYY-MM-DD');
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const vault=read(resolve(root,'vault.json'));
if(!vault.configured||vault.version!==1)throw Error('Host must configure the vault first.');
const study=read(resolve(source));
for(const key of ['title','reading','summary','preparation'])if(typeof study[key]!=='string'||!study[key].trim())throw Error('Missing '+key);
if(!Number.isFinite(Date.parse(study.meetingAt))||!Array.isArray(study.questions)||!study.questions.length||study.questions.some(q=>typeof q!=='string'||!q.trim()))throw Error('Invalid study details');
const draftPath=resolve(source),out=resolve(root,'study-'+id+'.enc.json'),idx=resolve(root,'study-index.json');
if(draftPath===out||draftPath===idx||existsSync(out))throw Error('Do not overwrite an existing encrypted study.');
const b64=b=>b.toString('base64'),key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
cipher.setAAD(Buffer.from('threshold:study:v1'));
const encrypted=Buffer.concat([cipher.update(JSON.stringify(study),'utf8'),cipher.final(),cipher.getAuthTag()]);
const wrapped=publicEncrypt({key:createPublicKey({key:vault.publicKey,format:'jwk'}),padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},key);
const index=read(idx);
if(index.version!==1||!Array.isArray(index.studies))throw Error('Invalid archive index');
writeFileSync(out,JSON.stringify({version:1,type:'study',iv:b64(iv),wrappedKey:b64(wrapped),ciphertext:b64(encrypted)},null,2)+'\n',{flag:'wx'});
index.studies=[...new Set([...index.studies,id])].sort();
writeFileSync(idx,JSON.stringify(index,null,2)+'\n');
console.log('Encrypted '+id+'; commit only encrypted study and study-index.json.');
