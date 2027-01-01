/* Browser crypto helpers. No secrets are stored in source or browser storage. */
'use strict';
window.ThresholdCrypto=(()=>{
 const enc=new TextEncoder(), dec=new TextDecoder();
 const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)};
 const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const rand=n=>crypto.getRandomValues(new Uint8Array(n));
 const subtle=()=>{if(!globalThis.crypto?.subtle)throw Error('HTTPS or localhost is required.');return crypto.subtle};
 async function passwordKey(password,salt,iterations){
  const s=subtle();const base=await s.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  return s.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 async function makeVault(password){
  const s=subtle(),keys=await s.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  const salt=rand(16),iv=rand(12),iterations=600000;
  const k=await passwordKey(password,salt,iterations);
  const secret=await s.exportKey('pkcs8',keys.privateKey);
  const ciphertext=await s.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('threshold:vault:v1')},k,secret);
  return {version:1,configured:true,kdf:{algorithm:'PBKDF2-SHA256',iterations,salt:b64(salt)},iv:b64(iv),encryptedPrivateKey:b64(ciphertext),publicKey:await s.exportKey('jwk',keys.publicKey)};
 }
 async function unlock(vault,password){
  if(vault.version!==1||vault.configured!==true||vault.kdf.algorithm!=='PBKDF2-SHA256'||vault.kdf.iterations!==600000)throw Error('Unsupported vault');
  const s=subtle(),k=await passwordKey(password,un64(vault.kdf.salt),vault.kdf.iterations);
  const raw=await s.decrypt({name:'AES-GCM',iv:un64(vault.iv),additionalData:enc.encode('threshold:vault:v1')},k,un64(vault.encryptedPrivateKey));
  return s.importKey('pkcs8',raw,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
 }
 async function seal(publicJwk,data,type){
  const s=subtle(),pub=await s.importKey('jwk',publicJwk,{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
  const k=await s.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']),iv=rand(12);
  const wrapped=await s.encrypt({name:'RSA-OAEP'},pub,await s.exportKey('raw',k));
  const ciphertext=await s.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('threshold:'+type+':v1')},k,enc.encode(JSON.stringify(data)));
  return {version:1,type,iv:b64(iv),wrappedKey:b64(wrapped),ciphertext:b64(ciphertext)};
 }
 async function open(privateKey,payload,type){
  if(payload.version!==1||payload.type!==type)throw Error('Invalid envelope');
  const s=subtle(),raw=await s.decrypt({name:'RSA-OAEP'},privateKey,un64(payload.wrappedKey));
  const key=await s.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
  const bytes=await s.decrypt({name:'AES-GCM',iv:un64(payload.iv),additionalData:enc.encode('threshold:'+type+':v1')},key,un64(payload.ciphertext));
  return JSON.parse(dec.decode(bytes));
 }
 const validTeamsUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'&&['teams.microsoft.com','teams.live.com','teams.cloud.microsoft'].includes(u.hostname)&&!u.username&&!u.password}catch{return false}};
 return {makeVault,unlock,seal,open,validTeamsUrl,rand,b64};
})();
