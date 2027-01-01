'use strict';
const $=id=>document.getElementById(id), C=window.ThresholdCrypto;
let vault,privateKey,meeting,current,index,timer;
async function json(path){const r=await fetch(path,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('Unavailable: '+path);return r.json()}
function msg(message){$('status').textContent=message}
function safeIDs(entries){return (entries||[]).filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x))}
function dateLabel(date){return new Intl.DateTimeFormat(undefined,{dateStyle:'long',timeStyle:'short'}).format(date)}
async function start(){
 try{
  vault=await json('vault.json');
  if(!vault.configured){msg('The host is preparing the first gathering.');return}
  if(!globalThis.crypto?.subtle)throw Error('Secure connection required');
  $('password').disabled=false;$('unlock').disabled=false;msg('Only invited guests can unlock meeting details.');
 }catch{msg('The invitation is temporarily unavailable. Please try again later.')}
}
$('unlock-form').addEventListener('submit',async e=>{
 e.preventDefault();if(!vault?.configured)return;
 $('unlock').disabled=true;msg('Opening the invitation…');
 try{
  privateKey=await C.unlock(vault,$('password').value);$('password').value='';
 }catch{privateKey=null;$('unlock').disabled=false;$('password').value='';msg('That password did not unlock the invitation. Please try again.');return}
 try{
  meeting=await C.open(privateKey,await json('meeting.enc.json'),'meeting');
  index=safeIDs((await json('study-index.json')).studies).sort().reverse();
  if(!index.length)throw Error('No studies');
  const activeId=index[0];
  current=await C.open(privateKey,await json('study-'+activeId+'.enc.json'),'study');
  if(!C.validTeamsUrl(meeting.teamsUrl)||!Number.isFinite(Date.parse(current.meetingAt)))throw Error('Incomplete meeting');
  showRoom(current);renderArchive(activeId);
 }catch{privateKey=null;meeting=null;current=null;$('unlock').disabled=false;msg('The password was accepted, but study details have not been published yet. Contact the host.')}
});
function showRoom(study){
 $('entrance').hidden=true;$('room').hidden=false;$('room-title').textContent=meeting.name||'The weekly gathering';
 $('meeting-date').textContent=dateLabel(new Date(current.meetingAt));
 $('join').href=meeting.teamsUrl;$('join').hidden=false;$('calendar').hidden=false;
 renderStudy(study);tick();timer=setInterval(tick,1000);$('lock').focus();window.scrollTo(0,0);
}
function tick(){
 const ms=Date.parse(current.meetingAt)-Date.now();
 if(ms<=0){$('countdown-label').textContent='Meeting time';$('countdown').textContent='Gather when you are ready.';return}
 const total=Math.floor(ms/1000),d=Math.floor(total/86400),h=Math.floor(total%86400/3600),m=Math.floor(total%3600/60),s=total%60;
 $('countdown').textContent=d+'d '+String(h).padStart(2,'0')+'h '+String(m).padStart(2,'0')+'m '+String(s).padStart(2,'0')+'s';
}
function renderStudy(study){
 $('study-title').textContent=study.title;$('reading').textContent=study.reading;$('summary').textContent=study.summary;
 $('preparation').textContent=study.preparation||'Read the passage before our meeting and bring an honest question.';
 $('questions').replaceChildren(...(Array.isArray(study.questions)?study.questions:[]).map(q=>{const li=document.createElement('li');li.textContent=q;return li}));
}
function renderArchive(active){
 $('archive').replaceChildren(...index.map(id=>{
  const b=document.createElement('button');b.className='archive-btn';b.type='button';b.textContent=new Intl.DateTimeFormat(undefined,{dateStyle:'long',timeZone:'UTC'}).format(new Date(id+'T12:00:00Z'));if(id===active)b.setAttribute('aria-current','true');
  b.addEventListener('click',async()=>{try{const study=await C.open(privateKey,await json('study-'+id+'.enc.json'),'study');if(!$('room').hidden){renderStudy(study);renderArchive(id);$('room-status').textContent=id===index[0]?'':'Viewing a previous study.'}}catch{$('room-status').textContent='This study could not be opened.'}});return b;
 }));
}
function lockRoom(){clearInterval(timer);privateKey=null;meeting=null;current=null;index=null;$('room').hidden=true;$('entrance').hidden=false;$('join').removeAttribute('href');['room-title','meeting-date','countdown','study-title','reading','summary','preparation','room-status'].forEach(id=>$(id).textContent='');$('questions').replaceChildren();$('archive').replaceChildren();$('password').value='';$('unlock').disabled=false;msg('Room locked.');$('password').focus()}
$('lock').addEventListener('click',lockRoom);
$('calendar').addEventListener('click',()=>{
 if(!current||!meeting)return;
 const utc=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const start=new Date(current.meetingAt),end=new Date(+start+60*60000);
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Threshold//Bible Study//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@threshold','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(start),'DTEND:'+utc(end),'SUMMARY:'+esc(meeting.name||'Bible Study'),'LOCATION:'+esc(meeting.teamsUrl),'DESCRIPTION:'+esc(current.reading),'END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n';
 const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),a=document.createElement('a');a.href=url;a.download='bible-study.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);
});
start();
