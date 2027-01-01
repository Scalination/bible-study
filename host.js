'use strict';
const $=id=>document.getElementById(id),C=window.ThresholdCrypto;
$('generate').addEventListener('click',()=>{$('password').value=C.b64(C.rand(24)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');$('password').type='text';$('show-password').textContent='Hide password'});
$('show-password').addEventListener('click',()=>{const show=$('password').type==='password';$('password').type=show?'text':'password';$('show-password').textContent=show?'Hide password':'Show password'});
let generated=false;
$('setup').addEventListener('submit',async e=>{
 e.preventDefault();if(generated&&!confirm('Generate a new key and discard the current in-memory downloads?'))return;
 const password=$('password').value,teamsUrl=$('teams').value.trim(),when=$('when').value,d=new Date(when);
 if(password.length<16||!C.validTeamsUrl(teamsUrl)||!Number.isFinite(+d)){$('status').textContent='Use a strong password, valid Microsoft Teams URL and valid meeting time.';return}
 $('build').disabled=true;$('status').textContent='Generating your private encryption key…';
 try{
  const vault=await C.makeVault(password);
  const meeting=await C.seal(vault.publicKey,{name:$('name').value.trim(),teamsUrl},'meeting');
  const id=when.slice(0,10);
  const study=await C.seal(vault.publicKey,{title:$('title').value.trim(),meetingAt:d.toISOString(),reading:$('reading').value.trim(),summary:$('summary').value.trim(),questions:$('questions').value.split('\n').map(s=>s.trim()).filter(Boolean),preparation:$('preparation').value.trim()},'study');
  const entries={'vault.json':vault,'meeting.enc.json':meeting,['study-'+id+'.enc.json']:study,'study-index.json':{version:1,studies:[id]}};
  const list=$('download-list');list.replaceChildren();
  for(const [name,data] of Object.entries(entries)){
   const button=document.createElement('button');button.type='button';button.className='outline';button.textContent='Download '+name;
   button.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
   list.append(button);
  }
  $('downloads').hidden=false;generated=true;$('status').textContent='Encrypted files ready. Download all four.';$('downloads').scrollIntoView();
 }catch{$('status').textContent='Encryption could not finish. Open this page on HTTPS or localhost and retry.'}
 finally{$('build').disabled=false}
});
