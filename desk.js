'use strict';
(()=>{
const pop=$('pop'),B=button, E=el, uid=()=>crypto.randomUUID(), enc=new TextEncoder(), dec=new TextDecoder();
const fresh=()=>({pages:[{title:'My first study',items:[],lines:[],free:true}],folders:['Favorites'],marks:[]});
let data=fresh(),page=0,folder='Favorites',session=null,queue=Promise.resolve(),dirty=false,timer,linkFrom,ink=false;
const currentPage=()=>data.pages[page], cloud='', publishable='';
function flash(t){$('notice').hidden=false;$('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,4300)}
function box(title,...nodes){pop.replaceChildren(B('×',()=>pop.close(),'dismiss'),E('h2',title),...nodes);if(!pop.open)pop.showModal()}
function field(label,value=''){let i=E('input');i.placeholder=label;i.setAttribute('aria-label',label);i.value=value;return i}
function select(list,value,fn){let s=E('select');list.forEach((t,i)=>s.add(new Option(t,i)));s.selectedIndex=value;s.onchange=()=>fn(s.selectedIndex);return s}
function bar(...nodes){let a=E('div',null,'tools');a.append(...nodes);return a}
function act(title,fn){return B(title,()=>{pop.close();fn()})}
const random=n=>crypto.getRandomValues(new Uint8Array(n)), bytes=a=>new Uint8Array(a);
async function keyFor(pass,salt){let raw=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(salt)},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(s,str){let iv=random(12),blob=await crypto.subtle.encrypt({name:'AES-GCM',iv},s.key,enc.encode(str));return {salt:s.salt,iv:[...iv],cipher:btoa(Array.from(bytes(blob),n=>String.fromCharCode(n)).join(''))}}
async function remote(path,token,body,method='POST'){
 const res=await fetch(cloud+path,{method,headers:{apikey:publishable,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation'},body:body?JSON.stringify(body):undefined});
 if(!res.ok)throw Error('Account service rejected this request. Check your credentials or sign in again.');return res.json()
}
function status(t){if($('saveState'))$('saveState').textContent=t}
function save(){recordChange();
 dirty=true;status('Saving…');let s=session,str=JSON.stringify(data);
 queue=queue.then(async()=>{
 if(!s){$('account').textContent='Guest · Save profile';status('Guest · temporary until you create a profile');return}
 let payload=await seal(s,str);
 if(s.token){
 let rows=await remote('/rest/v1/studies'+(s.rev?'?revision=eq.'+s.rev:''),s.token,{owner:s.id,payload,revision:s.rev+1},s.rev?'PATCH':'POST');if(!rows.length)throw Error('Changed on another device. Export a backup before reloading.');s.rev++
 }else{if(localStorage.getItem(s.id)!==s.last)throw Error('Another tab changed this profile. Export a backup first.');localStorage.setItem(s.id,JSON.stringify(payload));s.last=JSON.stringify(payload)}
 if(session===s&&JSON.stringify(data)===str){dirty=false;status(s.token?'Saved online':'Saved in this browser')}
 }).catch(err=>{status('Unsaved · export a backup');flash(err.message)});return queue
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
async function backup(){let s=session;if(!s)return account();let blob=await seal(s,JSON.stringify(data)),a=E('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(blob)],{type:'application/json'}));a.download='Threshold-study.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function account(next){
 if(session){box(session.name,E('p',session.token?'Online account':'This profile lives only in this browser. Clearing site data removes it. Keep an encrypted backup.'),B('Download encrypted backup',backup),B('Sign out',async()=>{await queue;if(dirty)return flash('Save or back up your changes first.');pop.replaceChildren();session=null;tool='Select';data=fresh();page=0;folder='Favorites';linkFrom=null;ink=false;pop.close();draw();navigate('studio')}));return}
 let name=field('Profile name'),pass=field('Password'),error=E('p'),file=E('input'),mode=E('select');pass.type='password';pass.autocomplete='off';file.type='file';file.accept='.json';mode.add(new Option('Local profile · this browser','local'));if(cloud)mode.add(new Option('Online account · email','online'));mode.onchange=()=>name.placeholder=mode.value==='online'?'Email':'Profile name';
 async function login(create,restore=false){
 let user=name.value.trim().toLowerCase(),password=pass.value,online=mode.value==='online';
 if(!user||!password||create&&password.length<12&&!restore)return error.textContent='Enter a name and password. New passwords need at least 12 characters.';
 if((!create||restore)&&dirty&&!confirm('Replace temporary guest work? Create a new profile instead to keep it.'))return;
 pop.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
 let id='threshold.v2:'+user,token,rev=0,last=null,payload;
 if(online){let auth=await remote('/auth/v1/'+(create?'signup':'token?grant_type=password'),publishable,{email:user,password});if(!auth.access_token)throw Error('Check your email to confirm, then sign in.');id=auth.user.id;token=auth.access_token;let [row]=await remote('/rest/v1/studies?select=revision,payload',token,null,'GET');payload=row?.payload;rev=row?.revision||0}
 else{last=localStorage.getItem(id);if(create&&last)throw Error('Profile already exists. Choose a different name.');if(!create&&!last)throw Error('No such profile in this browser.');payload=JSON.parse(last)}
 if(restore){if(!file.files.length||online)throw Error('Select a backup and a new local profile name.');payload=JSON.parse(await file.files[0].text())}
 let salt=payload?.salt||[...random(16)],key=await keyFor(password,salt),loaded=data;
 if(payload){let plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(payload.iv)},key,Uint8Array.from(atob(payload.cipher),x=>x.charCodeAt(0)));loaded=JSON.parse(dec.decode(plain));if(!loaded.pages?.length||!loaded.folders?.length)throw Error('Invalid file')}
 session={id,name:user,key,salt,token,rev,last};data=loaded;page=0;folder=data.folders[0];linkFrom=null;dirty=false;pass.value='';pop.close();draw();if(!payload||restore)await save();if(next)next();else flash('Signed in as '+user)
 }catch(e){error.textContent=e.name==='OperationError'?'Incorrect password or damaged backup.':e.message}finally{pop.querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
 let restore=E('details');restore.append(E('summary','Restore encrypted backup'),E('p','Choose a new local name above and enter the original password.'),file,B('Restore as new profile',()=>login(true,true)));
 box('Your study space',mode,E('p','Local profiles stay on this device. Keep a backup and remember your password. There is no password recovery.'),name,pass,error,bar(B('Sign in',()=>login(false),'primary'),B('Create profile',()=>login(true))),restore);pass.onkeydown=e=>{if(e.key==='Enter')login(false)}
}
$('account').onclick=()=>account();
function draw(){ $('account').textContent=session?session.name+' · Account':dirty?'Guest · Save profile':'Sign in';studio();shelf();memoryHome();readState();dashboard();guitar() }
function changed(){draw();save()}
function saveResource(item){
 let list=select(data.folders,data.folders.indexOf(folder),()=>{}),input=field('Or create a category');
 box('Save bookmark',E('p',item.title),list,input,B('Save bookmark',()=>{folder=input.value.trim()||data.folders[list.selectedIndex];if(!data.folders.includes(folder))data.folders.push(folder);if(!data.marks.some(m=>m.folder===folder&&m.title===item.title)){data.marks.push({...item,folder});logStudy("bookmarks")}pop.close();changed();flash('Saved to '+folder+(session?'':' · guest session only'))},'primary'))
}
window.saveResource=saveResource;
function shelf(){
 const root=$('shelf'),list=E('div',null,'cards'),cats=bar(...data.folders.map(t=>B(t+' · '+data.marks.filter(m=>m.folder===t).length,()=>{folder=t;shelf()},t===folder?'primary':'secondary')));
 root.replaceChildren(E('h1','Bookmarks'),E('small',session?'Saved in '+session.name:'Guest bookmarks are temporary. Create a profile to keep them.'),cats,B('＋ Category',()=>{let n=field('Category name');box('New category',n,B('Create',()=>{if(!n.value.trim())return;folder=n.value.trim();if(!data.folders.includes(folder))data.folders.push(folder);pop.close();changed()}))}),list);
 for(let m of data.marks.filter(m=>m.folder===folder)){let c=E('article',null,'card');c.append(E('small',m.tag||'Scripture'),E('h3',m.title));if(m.ref)c.append(B('Open passage',()=>readReference(m.ref)));else if(m.url)c.append(D.canLink(m.url)?link('Open resource ↗',m.url):E('small','Saved title · external link unavailable'));else c.append(B('Find in library',()=>{const q=m.tag&&D.questions.some(x=>x[1]===m.title);navigate(q?'questions':'sources');if(q){$('question-topic').value='';$('question-search').value=m.title;renderQuestions()}else{$('source-search').value=m.title;renderSources()}}));c.append(B('Remove',()=>{data.marks.splice(data.marks.indexOf(m),1);changed()}));list.append(c)}
 if(!list.children.length)list.append(E('p','Choose ☆ Save on a resource or bookmark a passage to collect it here.'))
}
const colors=['Gold','Mint','Rose','Blue','Clear'];

let deck='',owner,dueTimer;
const cards=()=>data.memory??=[];
const due=c=>c.next<=Date.now();
const collections=()=>[...new Set(cards().map(c=>c.deck))];
function addMemory(ref='',version=$('translation').value){
 const profile=data,input=field('Verse or range',ref),pick=$('translation').cloneNode(true);
 pick.id='memory-version';pick.value=version;if(!pick.value)pick.selectedIndex=0;
 const group=field('Collection',deck||'My verses'),opts=E('datalist'),info=E('p');
 opts.id='collections';group.setAttribute('list',opts.id);group.maxLength=60;
 for(let n of collections())opts.append(new Option(n,n));
 function label(title,node){let l=E('label',title);l.append(node);return l}
 info.role='status';
 const submit=B('Add to Memory',async()=>{
  const r=parseRef(input.value),name=group.value.trim(),v=pick.value;
  if(!r||!name){info.textContent='Enter a collection and a passage like Psalm 23:1–3.';return}
  submit.disabled=true;info.textContent='Finding passage…';
  try{
   let verses=chapterVerses(await api(v+'/'+r.id+'/'+r.chapter+'.simple.json')).filter(x=>!r.start||x.number>=r.start&&x.number<=r.end);
   if(data!==profile||!submit.isConnected||!pop.open)return;
   if(!verses.length||r.start&&(verses[0].number!==r.start||verses.at(-1).number!==r.end)){info.textContent='Check the verse numbers for this translation.';return}
   let title=refText(r),found=cards().find(c=>c.deck===name&&c.version===v&&c.ref===title);
   if(!found){cards().push({id:uid(),ref:title,version:v,deck:name,text:verses.map(x=>x.text).join(' '),next:0,count:0,days:0});save()}
   deck=name;pop.close();navigate('memory');memoryHome();flash(found?'Already in this collection':title+' added to '+name);
  }catch{info.textContent='Unable to load that passage. Check your connection and try again.'}finally{submit.disabled=false}
 },'primary');
 box('Memorize Scripture',label('Verse, range or chapter',input),label('Translation',pick),label('Choose or name a collection',group),opts,info,submit);input.select()
}
$('memorize').onclick=()=>addMemory(refText(current),$('scripture-credit').textContent.includes('fallback')?'eng_kjv':$('translation').value);
function memoryHome(){
 if(owner!==data){deck='';owner=data}
 const root=$('memory'),all=cards(),names=collections();
 if(!names.includes(deck))deck='';
 const group=all.filter(c=>!deck||c.deck===deck).sort((a,b)=>a.next-b.next),ready=group.filter(due);
 clearTimeout(dueTimer);
 const upcoming=group.find(c=>!due(c));
 if(upcoming)dueTimer=setTimeout(()=>{if(!root.hidden)memoryHome()},Math.min(86400000,Math.max(100,upcoming.next-Date.now()+100)));
 const pick=select(['All collections',...names],names.indexOf(deck)+1,i=>{deck=names[i-1]||'';memoryHome()});pick.ariaLabel='Filter collections';
 root.replaceChildren(E('p','SCRIPTURE MEMORY','eyebrow'),E('h2',all.length?ready.length+' due for review':'Keep a passage close'));
 let tools=bar(B('＋ Add passage',()=>addMemory(),'primary'));
 if(all.length)tools.prepend(pick);
 if(ready.length)tools.prepend(B('Review due',()=>practice(ready,0,2),'primary'));
 root.append(tools);
 if(!session)root.append(E('p','Guest practice is temporary. Create a browser profile to keep your progress.'));
 if(!all.length){
  const starter=E('article',null,'memory-sheet');
  starter.append(E('h3','Start with a verse'),E('p','Read it aloud, hide words, then try typing from memory.'),bar(...['John 3:16','Psalm 23:1–3','Romans 8:1','Philippians 4:6–7'].map(ref=>B(ref,()=>addMemory(ref)))));root.append(starter)
 }
 for(const c of group){
  let row=E('article',null,'memory-line'),meta=E('div');
  meta.append(E('h3',c.ref+' · '+c.version),E('small',c.deck+' · '+(due(c)?c.count?'Due now':'New':'Review '+new Date(c.next).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}))+' · '+c.count+(c.count===1?' review':' reviews')));
  row.append(meta,bar(B('Practice',()=>practice([c],0,0)),B('Manage',()=>{
   let name=field('Collection',c.deck);name.maxLength=60;
   box(c.ref,name,bar(B('Move',()=>{if(name.value.trim()){deck=c.deck=name.value.trim();pop.close();save();memoryHome()}}),B('Remove',()=>box('Remove '+c.ref+' and its progress?',act('Remove passage',()=>{data.memory=cards().filter(x=>x!==c);save();memoryHome()}),act('Cancel',()=>{})))))
  })));root.append(row)
 }
}
window.refreshMemory=memoryHome;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('memory').hidden&&!$('memory').querySelector('.recall'))memoryHome()});
const words=s=>s.toLowerCase().normalize('NFC').match(/[\p{L}\p{M}\p{N}]+/gu)||[];
// Minimize edits first, then prefer paths retaining more matching words.
function reconcile(a,b){
 const out=[];let i=0,n=a.length,m=b.length;
 while(i<n&&i<m&&a[i]===b[i])out.push(['match',i,i++]);
 while(n>i&&m>i&&a[n-1]===b[m-1]){n--;m--}
 const width=m-i+1,height=n-i+1,unit=Math.max(width,height)+1;
 const path=new Uint8Array(width*height),row=Float64Array.from({length:width},(_,j)=>j*unit);
 for(let x=1;x<height;x++){
  let diag=row[0];row[0]=x*unit;
  for(let y=1;y<width;y++){
   const up=row[y],same=a[i+x-1]===b[i+y-1];
   const edit=diag+(same?-1:unit),skip=up+unit,extra=row[y-1]+unit;
   const best=Math.min(edit,skip,extra);
   path[x*width+y]=best===edit?(same?0:1):best===skip?2:3;
   row[y]=best;diag=up
  }
 }
 let x=height-1,y=width-1,tail=[];
 while(x||y){
  const op=!x?3:!y?2:path[x*width+y];
  tail.push([['match','wrong','missed','extra'][op],op===3?null:i+--x,op===2?null:i+--y])
 }
 while(tail.length)out.push(tail.pop());
 while(n<a.length)out.push(['match',n++,m++]);
 return out
}

function practice(list,index,step){
 clearTimeout(dueTimer);
 const c=list[index],root=$('memory'),sheet=E('article',null,'memory-sheet'),expected=words(c.text),line=E('p',null,'recall'),feedback=E('div');
 feedback.role='status';
 const modes=['Read','Hide words','First letters','Full recall'];
 const modesBar=bar(...modes.map((n,i)=>B(n,()=>practice(list,index,i),i===step?'primary':'secondary')));
 root.replaceChildren(bar(B('← Collections',memoryHome),E('small',c.deck+' · '+(index+1)+' of '+list.length)),E('h2',c.ref+' · '+c.version),modesBar,sheet);
 line.style.cssText=$('verse-list').style.cssText;
 sheet.append(line);
 if(step===0){line.textContent=c.text;sheet.append(B('Hide words →',()=>practice(list,index,1),'primary'));return}
 function reveal(){
  line.textContent=c.text;
  let choices=bar();
  for(const [grade,days] of [['Again',0],['Hard',1],['Good',Math.max(2,c.days*2)],['Easy',Math.max(4,c.days*3)]]){
   let interval=Math.min(days,365);
   choices.append(B(grade+' · '+(interval?interval+'d':'10m'),()=>{
    logStudy('reviews');c.count++;c.days=interval;c.next=Date.now()+(interval?interval*86400000:600000);save();
    if(index+1<list.length)practice(list,index+1,2);else{memoryHome();flash('Review recorded')}
   }))
  }
  feedback.append(E('h3','When should this come back?'),choices,bar(B('Retry',()=>practice(list,index,step)),step<3?B(modes[step+1]+' →',()=>practice(list,index,step+1),'primary'):''))
 }
 if(step===1){
  let level=1;
  function mask(){let i=0;line.textContent=c.text.replace(/[\p{L}\p{M}\p{N}]+/gu,w=>i++%3<level?'＿'.repeat(Math.min(w.length,5)):w)}
  mask();let more=B('Hide more',()=>{level++;mask();more.disabled=level===3});
  sheet.append(bar(more,B('Reveal',()=>{more.parentElement.remove();reveal()}),B('First letters →',()=>practice(list,index,2),'primary')))
 }else{
  line.textContent=step===2?'Type the first letter of each word. Spaces are optional.':'Type the passage from memory. Capitalization and punctuation are ignored.';
  let input=E('textarea');input.ariaLabel=modes[step];input.rows=4;input.spellcheck=false;input.autocomplete='off';input.setAttribute('autocorrect','off');
  const buttons=bar(B('Check answer',()=>{
   let a=step===2?expected.map(w=>[...w][0]):expected,b=step===2?[...words(input.value).join('')]:words(input.value);
   if(!b.length){input.focus();return}
   if(b.length>Math.max(4096,a.length*3)){feedback.textContent='That answer is much longer than this passage. Check for extra pasted text.';return}
   const result=reconcile(a,b),marks=E('p',null,'recall'),counts={match:0,wrong:0,missed:0,extra:0};
   for(const [kind,i,j] of result){
    counts[kind]++;
    const token=E(kind==='match'?'span':kind==='extra'?'del':'mark',kind==='extra'?b[j]:expected[i],kind);
    if(kind==='wrong')token.prepend(E('del',b[j]),' → ');
    if(kind==='missed')token.prepend('＋');
    marks.append(token,' ')
   }
   const accuracy=Math.round(100*counts.match/result.length);
   feedback.replaceChildren(E('h3',accuracy+'% · '+counts.match+' of '+a.length+' correct'),E('small',counts.missed+' missed · '+counts.wrong+' incorrect · '+counts.extra+' extra'),marks);
   c.score=accuracy;c.attempts=(c.attempts||0)+1;c.checked=Date.now();
   logStudy('attempts',accuracy);save();
   input.readOnly=true;buttons.remove();reveal()
  },'primary'),B('Reveal',()=>{buttons.remove();input.readOnly=true;reveal()}));
  sheet.append(input,buttons);input.focus({preventScroll:true})
 }
 sheet.append(feedback)
}

function rowItem(row){let ref=books[current.id].name+' '+current.chapter+':'+row.dataset.verse;let prev=row.previousElementSibling;return {ref,head:prev?.matches(".section-title")?prev.textContent:"",gap:prev?.matches(".para-break"),style:readingStyle,text:row.querySelector('div span').textContent,version:$('scripture-credit').textContent.includes('fallback')?'KJV':$('translation').value}}
function insert(items){
 if(items.length>1&&['reader','compact'].includes(items[0].style)){
 let first=items[0],last=items.at(-1),r=parseRef(first.ref);r.end=parseRef(last.ref).start;
 let parts=items.map(t=>({ref:t.ref,text:(first.style==='compact'?String(parseRef(t.ref).start).replace(/\d/g,n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n])+' ':'')+t.text.trim()}));items=[{...first,ref:refText(r),parts,text:parts.map((x,i)=>first.style==='compact'&&items[i].head?'\n\n'+items[i].head+'\n'+x.text:(items[i].gap?'\n\n':' ')+x.text).join('').trim(),width:Math.min(540,Math.max(235,document.documentElement.clientWidth-100))}]
 }
 let p=currentPage();for(let it of items)p.items.push({...it,id:uid(),note:it.note||'',marks:it.marks||[]});tool='Select';navigate('studio');changed();requestAnimationFrame(()=>$('s'+p.items.at(-1)?.id)?.scrollIntoView({block:'nearest',inline:'nearest'}))}
function clip(){let rows=[...document.querySelectorAll('.verserow')].filter(r=>!current.start||+r.dataset.verse>=current.start&&+r.dataset.verse<=(current.end||current.start));if(rows.length)insert(rows.map(rowItem));else flash('Open a valid passage first.')}
$('clip').onclick=$('save-passage').onclick=clip;$('star').onclick=()=>saveResource({title:refText(current),ref:refText(current)});
function research(it,panel){switchPanel(panel);readReference(it.ref).then(()=>{if(refText(current)!==it.ref)return;({commentary:readCommentary,words:readWords,refs:readRefs,views:renderPassageViews})[panel]();$('research-tabs').scrollIntoView({block:'start'})})}
function menu(it,inside){
 let target=it,which=E('select');which.ariaLabel='Passage to research';which.hidden=!it.parts;which.add(new Option(it.ref,''));
 for(let part of it.parts||[])which.add(new Option(part.ref,part.ref));which.onchange=()=>{target=which.value?{...it,ref:which.value}:it};
 const choices=bar(...colors.map((t,i)=>B(t,()=>{pop.close();it.marks=i===4?[]:[[0,it.text.length,i]];if(inside)changed();else insert([it])},'shade c'+i)));
 box(it.ref,E('p',it.text.slice(0,230)+(it.text.length>230?'…':'')),which,E('small',inside?'Highlight verse':'Highlight and add to notebook'),choices,
 inside?act('Write a note',()=>$('n'+it.id).focus()):act('＋ Add to notebook',()=>insert([it])),
 act('Memorize',()=>addMemory(target.ref,target.version==='KJV'?'eng_kjv':target.version)),act('☆ Bookmark',()=>saveResource({title:it.ref,ref:it.ref})),...Object.entries({commentary:'Commentary',refs:'Cross-references',words:'Original words',views:'Interpretations'}).map(([k,v])=>act(v,()=>research(target,k))))
}
window.verseMenu=row=>menu(rowItem(row),false);
$('verse-list').oncontextmenu=e=>{let r=e.target.closest('.verserow');if(r){e.preventDefault();window.verseMenu(r)}};
function heading(it){return it.style==='reader'?it.version:it.ref+' · '+it.version}
function formatted(it,body){if(it.style==='reader'||it.style==='compact')body.classList.add('prose');let codes=Array(it.text.length).fill(4);for(let [a,b,c] of it.marks)codes.fill(c,a,b);for(let i=0,j;i<codes.length;i=j){j=i+1;while(j<codes.length&&codes[j]===codes[i])j++;body.append(E('span',it.text.slice(i,j),'c'+codes[i]))}}
function highlight(i){if(chosen?.isConnected&&chosen.contains(getSelection().anchorNode)){document.execCommand('hiliteColor',false,['#e5b344','#70b898','#e28e9c','#70b5df','transparent'][i]);chosen.oninput();return}let sel=getSelection();if(!sel.rangeCount||sel.isCollapsed)return flash('Select words in a notebook verse first.');let r=sel.getRangeAt(0),block=r.startContainer.parentElement.closest('.quote');if(!block||!block.contains(r.endContainer))return flash('Select text within one verse.');let pre=r.cloneRange();pre.selectNodeContents(block);pre.setEnd(r.startContainer,r.startOffset);let a=pre.toString().length;let item=currentPage().items.find(t=>t.id===block.dataset.item);item.marks.push([a,a+r.toString().length,i]);changed()}
const places=new WeakMap();
let tool='Select',pen='#cf7041';
function freePage(p,root,top,title,entry,tools){
 observer.disconnect();
 const view=E('div',null,'freeview'),world=E('div',null,'world'),surface=E('canvas'),actions=bar(),hint=E('small'),saved=places.get(p)||[0,0];
 view.tabIndex=0;world.dataset.paper=p.paper||0;view.append(world);world.append(surface);p.art??=[];
 const objects=new Map(),ctx=surface.getContext('2d');let active=null,wire=null;
 p.edges??=[];for(let i of p.items)if(i.to&&!p.edges.some(e=>e.from===i.id&&e.to===i.to))p.edges.push({from:i.id,to:i.to,side:'right'});
 function endPoint(node,side){return [node.offsetLeft+(side==='right'?node.offsetWidth:0),node.offsetTop+node.offsetHeight/2]}
 function route(edge){
 let a=objects.get(edge.from),b=objects.get(edge.to);if(!a||(!b&&!edge.tip))return [];
 let dir=edge.side==='left'?-1:1,[x,y]=endPoint(a,edge.side),other=b?(b.offsetLeft+b.offsetWidth/2>x?'left':'right'):'left',[u,v]=b?endPoint(b,other):edge.tip,mid=x+dir*22,last=u+(other==='left'?-22:22);
 if((u-x)*dir>46)return [[x,y],[(x+u)/2,y],[(x+u)/2,v],[u,v]];
 let bend=b?Math.max(8,Math.min(a.offsetTop,b.offsetTop)-14):(y+v)/2;
 return [[x,y],[mid,y],[mid,bend],[last,bend],[last,v],[u,v]]
 }
 function connector(edge){let pts=route(edge);if(!pts.length)return;shape({kind:'Line',color:edge.color||'#cc984c',pts});let [u,v]=pts.at(-1),dx=pts.at(-2)[0]>u?9:-9;shape({kind:'Line',color:edge.color||'#cc984c',pts:[[u+dx,v-5],[u,v],[u+dx,v+5]]})}
 function port(it,side){
 const dot=B('',()=>{},'port '+side);dot.title='Drag to another card to connect';dot.ariaLabel=dot.title;
 dot.onpointerdown=e=>{e.preventDefault();dot.setPointerCapture(e.pointerId);wire={from:it.id,side,tip:point(e),color:pen}};
 dot.onpointermove=e=>{if(wire&&dot.hasPointerCapture(e.pointerId)){wire.tip=point(e);paint()}};
 dot.onpointerup=e=>{if(!wire)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.floating');if(target&&world.contains(target)&&target.id!=='s'+it.id){let to=target.id.slice(1);if(!p.edges.some(x=>x.from===it.id&&x.to===to)){p.edges.push({from:it.id,to,side,color:wire.color});save()}}wire=null;paint()};
 dot.onpointercancel=()=>{wire=null;paint()};return dot
 }
 function mode(t){
 tool=t;world.classList.toggle('drawingMode',t!=='Select');
 for(let b of actions.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(b.dataset.tool===t));
 hint.textContent=t==='Select'?'Drag a side dot to another card to connect them. Erase removes a line.':t==='Text'?'Tap anywhere to add a text box.':t==='Erase'?'Tap a drawn mark to remove it.':'Drag on the page to draw. Choose Select to move or edit text.'
 }
 function point(e){let r=world.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function addText(x,y){mode('Select');let item={id:uid(),note:'',marks:[],pos:[Math.max(0,x),Math.max(0,y)]};p.items.push(item);block(item);resize();save();$('n'+item.id).focus()}
 function shape(s){
 let [[x,y],...rest]=s.pts,[a,b]=rest.at(-1)||[x,y];ctx.beginPath();ctx.strokeStyle=s.color;ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
 if(s.kind==='Circle')ctx.arc(x,y,Math.hypot(a-x,b-y),0,Math.PI*2);
 else if(s.kind==='Square'){let w=Math.max(Math.abs(a-x),Math.abs(b-y));ctx.rect(x,y,a<x?-w:w,b<y?-w:w)}
 else if(s.kind==='Rectangle')ctx.rect(x,y,a-x,b-y);
 else{ctx.moveTo(x,y);for(let pt of rest)ctx.lineTo(...pt);if(!rest.length)ctx.lineTo(x+.1,y)}
 ctx.stroke()
 }
 function paint(){
 const x=view.scrollLeft,y=view.scrollTop,w=view.clientWidth,h=view.clientHeight;if(!w)return;
 if(surface.width!==2*w||surface.height!==2*h){surface.width=2*w;surface.height=2*h}
 surface.style.left=x+'px';surface.style.top=y+'px';surface.style.width=w+'px';surface.style.height=h+'px';
 ctx.setTransform(2,0,0,2,-2*x,-2*y);ctx.clearRect(x,y,w,h);
 for(let edge of p.edges)connector(edge);if(wire)connector(wire);
 for(let s of p.art)shape(s)
 }
 function resize(){
 let w=2100,h=1450;for(let a of objects.values()){w=Math.max(w,a.offsetLeft+a.offsetWidth+240);h=Math.max(h,a.offsetTop+a.offsetHeight+300)}
 for(let s of p.art)for(let [x,y] of s.pts){w=Math.max(w,x+300);h=Math.max(h,y+300)}
 world.style.width=w+'px';world.style.height=h+'px';paint()
 }
 function block(it){
 let node=E('article',null,'floating'),grip=B('',()=>{},'grip'),note=editor(it,resize),head=bar(grip);grip.ariaLabel='Move card';if(it.ref)node.setAttribute('aria-label',it.ref);
 objects.set(it.id,node);node.id='s'+it.id;node.style.left=it.pos[0]+'px';node.style.top=it.pos[1]+'px';node.style.width=(it.width||Math.min(310,Math.max(230,(view.clientWidth||document.documentElement.clientWidth)-64)))+'px';
 grip.title='Drag to move · arrow keys to nudge';grip.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();move(it.pos[0]+(e.key==='ArrowRight'?10:e.key==='ArrowLeft'?-10:0),it.pos[1]+(e.key==='ArrowDown'?10:e.key==='ArrowUp'?-10:0));resize();save()};
 function move(x,y){it.pos=[Math.max(0,x),Math.max(0,y)];node.style.left=it.pos[0]+'px';node.style.top=it.pos[1]+'px';paint()}
 let offset;
 grip.onpointerdown=e=>{if(e.button)return;let [x,y]=point(e);offset=[x-it.pos[0],y-it.pos[1]];grip.setPointerCapture(e.pointerId);node.classList.add('dragging')};
 grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)){let [x,y]=point(e);move(x-offset[0],y-offset[1])}};
 grip.onlostpointercapture=()=>{node.classList.remove('dragging');resize();save()};
 node.append(head,port(it,'left'),port(it,'right'));head.prepend(stamp(it));if(it.ref)node.append(E('small',heading(it),'citation'))
 if(it.ref){let q=E('div',null,'quote');q.dataset.item=it.id;formatted(it,q);node.append(q);q.oncontextmenu=e=>{e.preventDefault();menu(it,true)};head.append(B('•••',()=>menu(it,true),'more'))}
 head.append(B('×',()=>{if(!confirm('Remove this card?'))return;p.items=p.items.filter(x=>x!==it);if(p.edges)p.edges=p.edges.filter(x=>x.from!==it.id&&x.to!==it.id);for(let x of p.items)if(x.to===it.id)delete x.to;linkFrom=null;changed()},'remove'));
 node.append(note);world.append(node);
 const handle=B('◢',()=>{},'sizer');handle.title='Resize width';node.append(handle);handle.onpointerdown=e=>handle.setPointerCapture(e.pointerId);handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)){it.width=Math.max(230,Math.min(1100,point(e)[0]-it.pos[0]));node.style.width=it.width+'px';resize()}};handle.onlostpointercapture=()=>{resize();save()}
 }
 for(let name of ['Select','Text','Pen','Circle','Square','Rectangle','Line','Erase']){let b=B(name,()=>mode(name));b.dataset.tool=name;actions.append(b)}
 let color=E('input');color.type='color';color.value=pen;color.ariaLabel='Drawing color';color.oninput=()=>pen=color.value;
 actions.append(color,B('Undo drawing',()=>{if(p.art.length){p.art.pop();paint();save()}}),B('Home',()=>view.scrollTo(0,0)));
 tools.replaceChildren(...Array.from(tools.children).slice(0,5));tools.append(B('＋ Text',()=>{let x=view.scrollLeft+36,y=view.scrollTop+36;while(p.items.some(i=>Math.abs(i.pos[0]-x)<30&&Math.abs(i.pos[1]-y)<30)){x+=32;y+=48}addText(x,y)}));
 root.replaceChildren(top,title,entry,formatBar(),actions,tools,hint,view);dock(root,entry,actions,tools);mode(tool);
 
 let y=28;
 for(let it of p.items){it.pos??=[22,y];block(it);y=Math.max(y,it.pos[1]+(objects.get(it.id).offsetHeight||200)+22)}
 view.onscroll=()=>{places.set(p,[view.scrollLeft,view.scrollTop]);paint()};
 world.ondblclick=e=>{if(e.target===world&&tool==='Select')addText(...point(e))};
 surface.onpointerdown=e=>{if(!e.isPrimary||e.button)return;let [x,y]=point(e);
 if(tool==='Text')return addText(x,y);
 if(tool==='Erase'){for(let i=p.edges.length-1;i>=0;i--){let pts=route(p.edges[i]);if(!pts.length)continue;shape({kind:'Line',color:'#cc984c',pts});ctx.lineWidth=18;if(ctx.isPointInStroke((x-view.scrollLeft)*2,(y-view.scrollTop)*2)){let [gone]=p.edges.splice(i,1);let old=p.items.find(t=>t.id===gone.from);if(old?.to===gone.to)delete old.to;paint();save();return}}for(let i=p.art.length-1;i>=0;i--){shape(p.art[i]);ctx.lineWidth=18;if(ctx.isPointInStroke((x-view.scrollLeft)*2,(y-view.scrollTop)*2)){p.art.splice(i,1);save();break}}paint();return}
 surface.setPointerCapture(e.pointerId);active={kind:tool,color:pen,pts:[[x,y]]};p.art.push(active);dirty=true;paint()};
 surface.onpointermove=e=>{if(active&&surface.hasPointerCapture(e.pointerId)){if(active.kind==='Pen')active.pts.push(point(e));else active.pts[1]=point(e);paint()}};
 surface.onlostpointercapture=()=>{active=null;resize();save()};
 view.repaint=resize;observer.observe(view);resize();view.scrollTo(...saved);requestAnimationFrame(paint)
}

$('reading-style').addEventListener('click',()=>{if($('insert-layout'))$('insert-layout').value=readingStyle});
new MutationObserver(()=>{let picker=$('insert-version');if(!picker)return;let v=picker.value;picker.replaceChildren(...[...$('translation').options].map(o=>o.cloneNode(true)));picker.value=v}).observe($('translation'),{childList:true});
let chosen=null,kept=null;
const tags=new Set('B I U STRIKE S STRONG EM BR DIV P UL OL LI FONT SPAN SUB SUP H2 H3 BLOCKQUOTE'.split(' '));
const faces=['Georgia','Arial','Verdana','Times New Roman','Courier New','Trebuchet MS'];
function pack(n){
 if(n.nodeType===3)return n.data;
 if(!tags.has(n.tagName))return n.textContent;
 return [n.tagName,n.getAttribute('face'),n.getAttribute('size'),n.getAttribute('color')||n.style.color,n.style.textAlign||n.getAttribute('align'),Array.from(n.childNodes,pack),n.style.fontWeight,n.style.fontStyle,n.style.textDecorationLine,n.style.backgroundColor,n.style.fontFamily,n.style.fontSize]
}
function unpack(v){
 if(typeof v==='string')return document.createTextNode(v);
 if(!Array.isArray(v)||!tags.has(v[0]))return document.createTextNode('');
 let [tag,face,size,color,align,kids,weight,slant,deco,bg,family,fs]=v,n=E(tag.toLowerCase());
 if(tag==='FONT'&&faces.includes(face))n.face=face;
 if(tag==='FONT'&&/^[1-7]$/.test(size))n.size=size;
 if(color)n.style.color=color;if(align)n.style.textAlign=align;
 if(weight)n.style.fontWeight=weight;if(slant)n.style.fontStyle=slant;if(deco)n.style.textDecorationLine=deco;
 if(bg)n.style.backgroundColor=bg;if(family)n.style.fontFamily=family;if(fs)n.style.fontSize=fs;
 for(let c of kids||[])n.append(unpack(c));return n
}
function remember(){
 const sel=getSelection();if(!sel.rangeCount)return;
 const r=sel.getRangeAt(0),node=r.commonAncestorContainer,editor=(node.nodeType===1?node:node.parentElement)?.closest('.rich');
 if(editor){chosen=editor;kept=r.cloneRange()}
}
document.addEventListener('selectionchange',remember);
function editor(it,resize){
 const n=E('div',null,'rich');n.id='n'+it.id;n.contentEditable='true';n.setAttribute('role','textbox');n.setAttribute('aria-multiline','true');n.dataset.prompt=it.ref?'Add a note…':'Write here…';n.ariaLabel=n.dataset.prompt;
 if(it.rich)for(let child of it.rich)n.append(unpack(child));else n.textContent=it.note||'';
 n.onfocus=()=>{if(chosen!==n)kept=null;chosen=n};
 n.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
 n.ondrop=e=>e.preventDefault();
 n.oninput=()=>{it.note=n.innerText;it.rich=Array.from(n.childNodes,pack);remember();resize();save()};
 return n
}
function formatBar(){
 const strip=bar();strip.classList.add('typebar');strip.setAttribute('role','toolbar');strip.ariaLabel='Text formatting';
 function apply(cmd,value){
 if(!chosen?.isConnected)return flash('Click in a note or select your words first.');
 chosen.focus({preventScroll:true});if(kept&&chosen.contains(kept.commonAncestorContainer)){const s=getSelection();s.removeAllRanges();s.addRange(kept)}
 document.execCommand(cmd,false,value);remember();chosen.oninput()
 }
 function action(label,cmd,title,value){
 let b=B(label,()=>apply(cmd,value),'typebtn');b.title=title;b.ariaLabel=title;b.dataset.command=cmd;b.onmousedown=e=>e.preventDefault();strip.append(b);return b
 }
 function picker(label,opts,cmd){let s=E('select');s.ariaLabel=label;s.title=label;s.add(new Option(label,''));for(let [text,value] of opts)s.add(new Option(text,value));s.onchange=()=>{if(s.value)apply(cmd,s.value);s.selectedIndex=0};strip.append(s)}
 picker('Font',faces.map(x=>[x,x]),'fontName');picker('Size',['10','13','16','18','24','32','48'].map((x,i)=>[x+' px',i+1]),'fontSize');
 action('B','bold','Bold');action('I','italic','Italic');action('U','underline','Underline');action('S','strikeThrough','Strikethrough');
 const color=E('input');color.type='color';color.value='#ce8546';color.ariaLabel='Font color';color.title='Font color';color.onchange=()=>apply('foreColor',color.value);strip.append(color);
 for(let [cmd,title,art] of [['insertUnorderedList','Bullet list','list'],['insertOrderedList','Numbered list','numbers'],['justifyLeft','Align left','left'],['justifyCenter','Center','center'],['justifyRight','Align right','right'],['outdent','Decrease indent','outdent'],['indent','Increase indent','indent'],['removeFormat','Clear formatting','clear']])action('',cmd,title).append(glyph(art));
 return strip
}


let openTool='';
function dock(root,entry,drawTools,marks){
 let type=root.querySelector('.typebar');let sections=[entry,type,drawTools,marks],names=['Scripture','Format','Draw','Highlight'];
 if(drawTools&&tool!=='Select'&&matchMedia('(max-width:680px)').matches)openTool='Draw';const menu=bar();menu.classList.add('phoneDock');entry.before(menu);
 function update(){
 sections.forEach((section,i)=>{if(!section)return;section.classList.add('panelTool');section.classList.toggle('unfolded',openTool===names[i])});
 for(let b of menu.children)b.setAttribute('aria-expanded',String(b.textContent===openTool))
 }
 sections.forEach((s,i)=>{if(!s)return;let b=B(names[i],()=>{openTool=openTool===names[i]?'':names[i];if(drawTools&&openTool!=='Draw')drawTools.firstElementChild.click();update()},'secondary');b.onmousedown=e=>e.preventDefault();menu.append(b)});
 if(drawTools){marks.classList.add('freeMarks');const quick=B('＋ Text',()=>{drawTools.firstElementChild.click();marks.lastElementChild.click()},'secondary');quick.ariaLabel='New text card';menu.append(quick)}
 update()
}
const bookName=p=>p.book||'Personal',sectionName=p=>p.section||'General',pageTitle=p=>p.title||'Untitled page';
const layouts={'Blank':[],'Passage study':['Scripture','Observations','Interpretation','Application','Questions'],'Sermon notes':['Speaker and date','Main passage','Key points','Related Scripture','Next steps'],'Prayer journal':['Praise','Requests','Answered prayers'],'Weekly group':['Opening question','Read together','Discussion','Prayer and follow-up']};
function openPage(i,write=false){
 pop.close();page=i;tool='Select';ink=false;linkFrom=null;openTool='';if(write)changed();else studio()
}
function newPage(book,section,layout='Blank',name='New study'){
 const p={book,section,title:name,items:layouts[layout].map((label,i)=>({id:uid(),marks:[],note:label+'\n',rich:[['B',null,null,null,null,[label]],['BR',null,null,null,null,[]]],pos:[22,24+i*185]})),free:true,lines:[]};
 logStudy("edits");data.pages.push(p);openPage(data.pages.length-1,true);$('studyName').select()
}
function pageForm(kind){
 const p=currentPage(),book=field('Notebook',bookName(p)),section=field('Section',sectionName(p)),title=field('Page name',pageTitle(p)),layout=select(Object.keys(layouts),0,()=>{});
 layout.ariaLabel='Page template';
 if(kind==='Notebook'){book.value='';section.value='General'}if(kind==='Section')section.value='';
 if(kind!=='Move page')title.value='New study';
 const choices=E('datalist');choices.id='booknames';book.setAttribute('list',choices.id);
 for(let name of new Set(data.pages.map(bookName)))choices.append(new Option(name,name));
 const secs=E('datalist');secs.id='sectionnames';section.setAttribute('list',secs.id);
 function suggest(){secs.replaceChildren();for(let name of new Set(data.pages.filter(x=>bookName(x)===book.value).map(sectionName)))secs.append(new Option(name,name))}
 book.oninput=suggest;suggest();
 const label=(text,node)=>{let l=E('label',text);l.append(node);return l};
 box(kind==='Move page'?kind:'New '+kind.toLowerCase(),label('Notebook',book),choices,label('Section',section),secs,label('Page name',title),...(kind==='Move page'?[]:[label('Template',layout)]),B(kind==='Move page'?'Move page':'Create',()=>{
 if(!book.value.trim()||!section.value.trim()){(!book.value.trim()?book:section).focus();return}
 const b=book.value.trim(),s=section.value.trim(),name=title.value.trim()||'Untitled page';
 if(kind==='Move page'){Object.assign(p,{book:b,section:s,title:name});openPage(page,true)}
 else newPage(b,s,Object.keys(layouts)[layout.selectedIndex],name)
 },'primary'));(kind==='Notebook'?book:kind==='Section'?section:title).select()
}
function organize(){
 let q=field('Search all studies, notes and Scripture'),tree=E('div',null,'study-tree'),trash=E('details');
 const refresh=()=>{
 tree.replaceChildren();const term=q.value.toLowerCase().trim();
 const matches=data.pages.filter(p=>[bookName(p),sectionName(p),p.title,...p.items.flatMap(x=>[x.note,x.ref,x.text,x.tag])].join(' ').toLowerCase().includes(term));
 for(let b of new Set(matches.map(bookName))){
 let group=E('details');group.open=!!term||b===bookName(currentPage());let sum=E('summary',b);sum.prepend(glyph('book'));group.append(sum);
 let books=matches.filter(p=>bookName(p)===b);
 for(let section of new Set(books.map(sectionName))){
 let sub=E('details');sub.open=!!term||section===sectionName(currentPage());sub.append(E('summary',section));
 for(let p of books.filter(x=>sectionName(x)===section).sort((a,b)=>Number(!!b.pin)-Number(!!a.pin))){
 let node=B((p.pin?'★ ':'')+pageTitle(p),()=>openPage(data.pages.indexOf(p)),p===currentPage()?'primary':'secondary');sub.append(node)}
 group.append(sub)}
 tree.append(group)}
 if(!matches.length)tree.append(E('p','No matching pages.'))
 };
 q.oninput=refresh;refresh();trash.append(E('summary','Deleted pages ('+(data.bin||[]).length+')'));
 for(let p of data.bin||[])trash.append(B('Restore · '+pageTitle(p),()=>{data.bin.splice(data.bin.indexOf(p),1);data.pages.push(p);openPage(data.pages.length-1,true)}));
 box('Notebooks',q,bar(...['Notebook','Section','Page'].map(t=>B('＋ '+t,()=>pageForm(t)))),tree,trash);q.focus()
}
function optionsPage(){
 const p=currentPage(),paper=select(['Dots','Lined','Grid','Plain'],p.paper||0,i=>{p.paper=i;openPage(page,true)});paper.ariaLabel='Canvas paper';
 box('Page options',E('small',bookName(p)+' › '+sectionName(p)),B('Move or rename page',()=>pageForm('Move page')),B(p.pin?'Unpin page':'Pin page',()=>{p.pin=!p.pin;openPage(page,true)}),B('Duplicate page',()=>{let copy=structuredClone(p);copy.title=pageTitle(p)+' (copy)';data.pages.push(copy);openPage(data.pages.length-1,true)}),B('Create from template',()=>pageForm('Page')),E('div','Freeform paper'),paper,B('Export text and references',()=>{
 let body=[pageTitle(p),bookName(p)+' / '+sectionName(p),...p.items.map(it=>[it.ref&&it.ref+' · '+it.version,it.text,it.tag,it.note].filter(Boolean).join('\n'))].join('\n\n');
 let a=E('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));a.download='Study.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }),B('Move to deleted pages',()=>{(data.bin??=[]).push(p);data.pages.splice(page,1);if(!data.pages.length)data.pages.push(fresh().pages[0]);openPage(Math.max(0,page-1),true)}))
}
const journals=new WeakMap();
function historyOf(p){
 if(!journals.has(p))journals.set(p,{undo:[],redo:[],last:JSON.stringify(p)});
 return journals.get(p)
}
function recordChange(){
 const p=currentPage(),h=historyOf(p),now=JSON.stringify(p);
 if(h.last===now)return;logStudy("edits");
 if(!h.undo.length||!chosen?.isConnected||document.activeElement!==chosen||Date.now()-(h.time||0)>650||h.writer!==chosen){h.undo.push(h.last);if(h.undo.length>30)h.undo.shift()}
 h.time=Date.now();h.writer=chosen;h.last=now;h.redo=[]
}
function stepHistory(from,to){
 const p=currentPage(),h=historyOf(p);if(!h[from].length)return flash('Nothing to '+from);
 h[to].push(JSON.stringify(p));let state=JSON.parse(h[from].pop());for(let k of Object.keys(p))delete p[k];Object.assign(p,state);h.last=JSON.stringify(p);h.time=0;openPage(page,true)
}
function classify(it){
 box('Tag note',...['Important','Question','To do','Done','Prayer','Follow up','Remove tag'].map(t=>B(t,()=>{it.tag=t==='Remove tag'?'':t;pop.close();changed()})))
}
function stamp(it){
 let b=B(it.tag||'☆',()=>classify(it),'tagNote');b.title='Tag note';b.ariaLabel=it.tag||'Tag note';return b
}
function studio(){chosen=null;kept=null;historyOf(currentPage());
 let p=currentPage(),root=$('workspace'),title=field('Study title',p.title),state=E('small',session?(dirty?'Saving…':session.token?'Online account':'Local profile · this browser'):'Guest · sign in to keep your work');state.id='saveState';title.oninput=()=>{p.title=title.value;pages.options[page].textContent=p.title;save()};
 let pages=select(data.pages.map(x=>(x.pin?'★ ':'')+pageTitle(x)),page,i=>openPage(i));pages.ariaLabel='Choose study';
 let drawer=B('Notebooks · '+bookName(p)+' › '+sectionName(p),organize,'secondary orgButton');drawer.prepend(glyph('library'));drawer.title='Browse notebooks or search all notes';
 let top=bar(drawer,pages,B('＋ Page',()=>newPage(bookName(p),sectionName(p))),B('Page options',optionsPage),state,B(session?'Save now':'Sign in',()=>session?save():account(),'primary'));top.classList.add('organizer');
 const prev=B('↶',()=>stepHistory('undo','redo')),next=B('↷',()=>stepHistory('redo','undo'));prev.ariaLabel=prev.title='Undo';next.ariaLabel=next.title='Redo';top.append(prev,next);
 title.id='studyName';
 const versionPick=$('translation').cloneNode(true);versionPick.id='insert-version';versionPick.setAttribute('aria-label','Insert translation');versionPick.value=p.version||$('translation').value;if(!versionPick.value)versionPick.value=$('translation').value;
 const stylePick=E('select');stylePick.id='insert-layout';stylePick.ariaLabel='Insert layout';for(let label of ['Study','Compact','Reader'])stylePick.add(new Option(label+' view',label.toLowerCase()));stylePick.value=readingStyle;
 versionPick.onchange=()=>{p.version=versionPick.value;save()};stylePick.onchange=()=>setStyle(stylePick.value);
 let add=field('Add Scripture, e.g. Romans 8:1–4'),load=B('Insert Scripture',async()=>{let r=parseRef(add.value);if(!r)return flash('Enter a book and chapter or verse.');let version=versionPick.value,style=stylePick.value;load.disabled=true;try{let v=chapterVerses(await api(version+'/'+r.id+'/'+r.chapter+'.simple.json')).filter(v=>!r.start||v.number>=r.start&&v.number<=(r.end||r.start));if(!v.length||p!==currentPage())throw Error();insert(v.map(v=>({ref:refText({...r,start:v.number,end:v.number}),text:v.text,version,style})))}catch{flash('Check the passage and your connection.')}finally{load.disabled=false}},'primary');
 add.onkeydown=e=>{if(e.key==='Enter')load.click()};
 const tools=bar(...colors.map((t,i)=>{let b=B(t,()=>highlight(i),'shade c'+i);b.onmousedown=e=>e.preventDefault();return b}),B(ink?'Finish ink':'Draw',()=>{ink=!ink;studio()},ink?'primary':'secondary'),B('Undo line',()=>{p.lines.pop();changed()}),B('＋ Note',()=>{insert([{}]);$('n'+p.items.at(-1).id).focus()}));
 let entry=bar(add,versionPick,stylePick,load);top.prepend(B(p.free?'Lined view':'Freeform view',()=>{p.free=!p.free;tool='Select';ink=false;linkFrom=null;changed()}));if(p.free)return freePage(p,root,top,title,entry,tools);
 let board=E('div',null,'board'),canvas=E('canvas');board.append(canvas);canvas.className=ink?'drawing':'';
 root.replaceChildren(top,title,entry,formatBar(),tools,E('small',linkFrom?'Choose Connect on a second verse.':ink?'Draw with your finger, pen or mouse. Finish ink to resume editing.':'Select words to highlight. Connect two verses or right-click one to research it.'),board);dock(root,entry,null,tools);
 if(!p.items.length)board.append(E('p','Insert Scripture above, add a note, or bring a passage here from the reader.','empty'));
 for(let it of p.items){let card=E('div',null,'sheet');card.id='s'+it.id;let note=editor(it,()=>board.repaint?.());
 let left=E('div');if(it.ref){let body=E('div',null,'quote');body.dataset.item=it.id;formatted(it,body);left.append(bar(B(heading(it),()=>menu(it,true)),B(linkFrom===it.id?'Cancel':it.to?'Unlink':'Connect',()=>{if(linkFrom){if(linkFrom!==it.id)p.items.find(x=>x.id===linkFrom).to=it.id;linkFrom=null}else if(it.to)delete it.to;else linkFrom=it.id;changed()}),B('•••',()=>menu(it,true))),body);left.oncontextmenu=e=>{e.preventDefault();menu(it,true)};if(it.to){let dest=p.items.find(x=>x.id===it.to);if(dest)left.append(B('↳ '+dest.ref,()=>$('s'+it.to).scrollIntoView({block:'center'})))}}
 let right=E('div');right.append(stamp(it),note,B('Remove',()=>{if(!confirm('Remove this entry and its notes?'))return;p.items=p.items.filter(x=>x!==it);if(p.edges)p.edges=p.edges.filter(x=>x.from!==it.id&&x.to!==it.id);for(let x of p.items)if(x.to===it.id)delete x.to;linkFrom=null;changed()},'remove'));card.append(left,right);board.append(card)}
 function paint(){let w=board.clientWidth,h=board.clientHeight;if(!w)return;canvas.width=Math.min(w*2,2500);canvas.height=Math.min(h*2,12000);let c=canvas.getContext('2d');c.scale(canvas.width/w,canvas.height/h);c.lineWidth=2;c.strokeStyle='#a06c29';for(let t of p.items)if(t.to&&$('s'+t.to)){let a=$('s'+t.id).offsetTop+35,b=$('s'+t.to).offsetTop+35;c.beginPath();c.moveTo(34,a);c.bezierCurveTo(0,a,0,b,34,b);c.stroke();c.fillText('▶',27,b+3)}
 c.strokeStyle='#225983';c.lineCap='round';for(let line of p.lines){c.beginPath();for(let [x,y] of line)c.lineTo(x*w,y);c.stroke()}}
 function point(e){let rect=canvas.getBoundingClientRect();return [(e.clientX-rect.left)/rect.width,e.clientY-rect.top]}
 canvas.onpointerdown=e=>{if(!ink||!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);p.lines.push([point(e)]);dirty=true};canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){p.lines.at(-1).push(point(e));paint()}};canvas.onlostpointercapture=()=>save();
 observer.disconnect();board.repaint=paint;observer.observe(board);requestAnimationFrame(paint)
}
const observer=new ResizeObserver(entries=>entries.forEach(e=>e.target.repaint?.()));
function foldText(root){for(let p of root.querySelectorAll('.comm-text p,.card>p'))if(p.textContent.length>300&&!p.dataset.fold){p.dataset.fold='1';p.classList.add('short');let b=B('Read more',()=>{b.textContent=p.classList.toggle('short')?'Read more':'Show less'});p.after(b)}}
new MutationObserver(()=>foldText(document)).observe(document.querySelector('main'),{childList:true,subtree:true});
// All tracking lives inside the active study profile.
function studyDay(offset=0){
 const date=new Date();date.setDate(date.getDate()+offset);
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
function logStudy(key,score=0){
 const day=((data.activity??={})[studyDay()]??={});
 day[key]=(day[key]||0)+1;
 if(key==='attempts')day.points=(day.points||0)+score
}
const chapterKey=r=>r.id+'-'+r.chapter;
let loadedRef=null,dashTimer;
function readState(){
 const btn=$('finished'),key=chapterKey(current);
 btn.disabled=!loadedRef||loadedRef.ref!==refText(current);
 const done=!!data.completed?.[key];
 btn.textContent=done?'✓ Chapter read':'Mark chapter read';btn.setAttribute('aria-pressed',String(done))
}
function rememberReading(){
 readState();
 if($('passage').hidden||$('finished').disabled)return;
 const {ref,version}=loadedRef;
 if(data.recent?.[0]?.ref===ref&&data.recent[0].version===version)return;
 data.recent=[{ref,version},...(data.recent||[]).filter(x=>x.ref!==ref)].slice(0,12);
 if(session)save()
}
window.trackPassage=(r,version)=>{loadedRef=r?{ref:refText(r),version}:null;rememberReading()};
$('finished').onclick=()=>{
 const key=chapterKey(current),done=data.completed??={};
 if(done[key])delete done[key];else done[key]=studyDay();
 readState();save();flash(books[current.id].name+' '+current.chapter+(done[key]?' marked read':' marked unread'))
};
function resumeReading({ref,version}){
 const select=$('translation');
 if([...select.options].some(o=>o.value===version))select.value=version;
 else return flash('This translation is unavailable. Try again after translations load.');
 readReference(ref)
}
function dashboard(){
 clearTimeout(dashTimer);
 const root=$('dashboard');if(root.hidden)return;
 const all=cards(),ready=all.filter(due).sort((a,b)=>a.next-b.next),recent=data.recent||[],done=data.completed||{},days=data.activity||{};
 const completed=Object.keys(done).length,total=bookRows.reduce((sum,r)=>sum+r[2],0);
 const reviews=all.reduce((n,c)=>n+c.count,0),pages=data.pages;
 const reads={};for(const day of Object.values(done))reads[day]=(reads[day]||0)+1;
 const week=Array.from({length:7},(_,i)=>studyDay(i-6));
 const amount=d=>(reads[d]||0)+(days[d]?.reviews||0)+(days[d]?.attempts||0)+(days[d]?.bookmarks||0)+(days[d]?.edits||0);
 const today=studyDay(),active=week.filter(amount).length;
 let streak=0,offset=amount(today)?0:-1;while(amount(studyDay(offset--)))streak++;
 const header=E('div',null,'dash-intro'),grid=E('div',null,'dash-grid');
 const title=E('div');title.append(E('p',new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}),'eyebrow'),E('h1',session?session.name+'’s dashboard':'My dashboard'));
 header.append(title,B(session?'Profile & backup':'Save guest progress',()=>account()));
 root.replaceChildren(header);
 if(!session)root.append(E('p','Guest activity lasts for this session. Create a local profile to keep it in this browser.','dash-hint'));
 const hero=E('article',null,'dash-hero'),lead=E('div');
 lead.append(E('small','SCRIPTURE MEMORY'),E('h2',ready.length?ready.length+' due for review':all.length?'No reviews due':'Learn a passage'));
 const start=B(ready.length?'Start review →':all.length?'Practice →':'Add a passage →',()=>{
  if(!all.length)return addMemory();
  navigate('memory');if(ready.length)practice(ready,0,2)
 },'primary');
 hero.append(lead,start);
 root.append(hero,grid,bar(B('Guitar · '+(data.guitar?.saved.length||0)+' saved',()=>navigate('guitar')),B('Explore lessons',()=>navigate('teaching')),B('Find study resources',()=>navigate('sources'))));
 function panel(icon,label,action,fn){
  const section=E('article',null,'dash-panel'),h=E('h2',label);h.prepend(glyph(icon));section.append(h);
  if(action)section.append(B(action,fn,'dash-action'));
  grid.append(section);return section
 }
 function row(section,label,value,fn){
  const item=fn?B('',fn,'dash-row'):E('div',null,'dash-row');
  item.append(E('span',label),E('strong',value));section.append(item)
 }
 const activity=panel('dashboard','Last 7 days');
 activity.append(E('h3',streak+' day streak · '+active+' of 7 days active'));
 const strip=E('div',null,'dash-week');
 for(const d of week){
  const date=new Date(d+'T12:00:00'),label=date.toLocaleDateString(undefined,{weekday:'short'}),count=amount(d);
  const b=B('',()=>box(date.toLocaleDateString(undefined,{month:'long',day:'numeric'}),E('p',(reads[d]||0)+' chapters marked read'),E('p',(days[d]?.attempts||0)+' scored attempts'),E('p',(days[d]?.reviews||0)+' memory reviews'),E('p',(days[d]?.bookmarks||0)+' bookmarks added'),E('p',days[d]?.edits?'Notebook edited':'No notebook edits')),'dash-day'+(count?' studied':''));
  b.append(E('small',label),E('strong',date.getDate()));b.ariaLabel=label+' '+date.getDate()+(count?', active':', no activity');strip.append(b)
 }
 activity.append(strip,E('small','Select a day for details. Activity tracking starts with this update.'));
 const memory=panel('memory','Memory','Collections →',()=>navigate('memory'));
 const sum=k=>week.reduce((n,d)=>n+(days[d]?.[k]||0),0),tries=sum('attempts');
 row(memory,'Passages · reviews',all.length+' · '+reviews);
 row(memory,'7-day average score',tries?Math.round(sum('points')/tries)+'%':'No attempts');
 const weak=all.filter(c=>c.score!=null).sort((a,b)=>a.score-b.score);
 if(weak.length){
  const list=E('details');list.append(E('summary','Latest scores · lowest first'));
  for(const c of weak)row(list,c.ref+' · '+c.deck+' · '+c.version,c.score+'% ↗',()=>{navigate('memory');practice([c],0,2)});
  memory.append(list)
 }else memory.append(E('small','Check an answer to start tracking accuracy.'));
 const reading=panel('reader','Bible reading','Reader →',()=>navigate('passage'));
 const progress=E('progress');progress.max=total;progress.value=completed;progress.ariaLabel='Chapters marked read';
 reading.append(E('h3',completed+' of '+total.toLocaleString()+' chapters'),progress);
 const byBook=E('details');byBook.append(E('summary','Progress by book'));
 for(const [id,name,max] of bookRows){
  let count=0,next=0;for(let i=1;i<=max;i++)if(done[id+'-'+i])count++;else if(!next)next=i;
  row(byBook,name,count+' / '+max+' ↗',()=>readReference(name+' '+(next||1)))
 }
 reading.append(byBook,E('small','Mark chapters read in the Reader. Select a book to open its first unread chapter.'));
 const recentPanel=panel('book','Recently opened');
 if(!recent.length)recentPanel.append(B('Open Bible',()=>navigate('bible')));
 for(const r of recent.slice(0,4))row(recentPanel,r.ref,r.version+' ↗',()=>resumeReading(r));
 const qty=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
 const studies=panel('note','Notebooks','All pages →',()=>{navigate('studio');organize()});
 studies.append(E('small',qty(new Set(pages.map(bookName)).size,'notebook')+' · '+qty(pages.length,'page')+' · '+qty(pages.reduce((n,p)=>n+p.items.length,0),'card')));
 for(const p of [...pages].sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)||pages.indexOf(b)-pages.indexOf(a)).slice(0,4)){
  row(studies,(p.pin?'★ ':'')+pageTitle(p),sectionName(p)+' ↗',()=>{openPage(pages.indexOf(p));navigate('studio')})
 }
 const marks=panel('bookmark','Bookmarks','Browse →',()=>navigate('saved'));
 marks.append(E('small',data.marks.length+' saved · '+qty(data.folders.length,'category','categories')));
 for(const name of data.folders)row(marks,name,data.marks.filter(x=>x.folder===name).length+' ↗',()=>{folder=name;shelf();navigate('saved')});
 const next=all.filter(c=>!due(c)).sort((a,b)=>a.next-b.next)[0];
 if(next)memory.append(E('small','Next review · '+new Date(next.next).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})));
 const midnight=new Date();midnight.setHours(24,0,0,100);
 dashTimer=setTimeout(dashboard,Math.max(100,Math.min(+midnight,next?.next||Infinity)-Date.now()+100))
}
window.showDashboard=dashboard;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dashboard()});

// Read public issues. Prepare new submissions locally without outbound navigation.
const guitarRepo='Scalination/bible-study';
const levels=['Beginner','Intermediate','Advanced'],tunings=['Standard','Drop D','DADGAD','Open G','Half step down'];
// Catalog metadata only. Keep IDs stable for profile saves and community votes.
const providers={
 ug:['Ultimate Guitar','https://tabs.ultimate-guitar.com/tab/'],
 st:['Songsterr','https://www.songsterr.com/a/wsa/'],
 wt:['Worship Together','https://www.worshiptogether.com/songs/']
};
const songLinks=[];
function song(key,title,artist,tab,sheet){
 for(const [format,ref] of [['Tab',tab],['Chord sheet',sheet]]){
  if(!ref)continue;
  const [code,path]=ref.split(':');
  const [source,base]=providers[code];
  songLinks.push({id:'song-'+key+(format==='Tab'?'-tab':'-sheet'),title,artist,format,source,url:base+path});
 }
}
song('oceans','Oceans (Where Feet May Fail)','Hillsong UNITED','ug:hillsong-united/oceans-where-feet-may-fail-tabs-2435171','ug:hillsong-united/oceans-where-feet-may-fail-chords-1642187');
song('goodness','Goodness of God','Bethel Music','st:bethel-music-goodness-of-god-tab-s671867','wt:goodness-of-god-bethel/');
song('christ','In Christ Alone','Keith Getty','st:keith-kristyn-getty-in-christ-alone-tab-s8082217','ug:keith-getty/in-christ-alone-chords-1161935');
song('hosanna','Hosanna','Hillsong UNITED','ug:hillsong-united/hosanna-tabs-2365437','ug:hillsong-united/hosanna-chords-2059665');
song('great','How Great Is Our God','Chris Tomlin','st:chris-tomlin-how-great-is-our-god-original-version-tab-s4727908','wt:how-great-is-our-god/');
song('here','Here I Am to Worship','Hillsong Worship','st:hillsong-worship-here-i-am-to-worship-tab-s714447');
song('here-hughes','Here I Am to Worship','Tim Hughes',null,'wt:here-i-am-to-worship/');
song('grace','Amazing Grace · Fingerstyle','Traditional','st:traditional-amazing-grace-fingerstyle-tab-s92045');
song('chains','Amazing Grace (My Chains Are Gone)','Chris Tomlin',null,'wt:amazing-grace-my-chains-are-gone/');
song('reasons','10,000 Reasons','Matt Redman','st:matt-redman-10000-reasons-guitar-tab-tab-s686770');
song('name','What a Beautiful Name','Hillsong Worship',null,'ug:hillsong-worship/what-a-beautiful-name-chords-1860751');
song('imagine','I Can Only Imagine','MercyMe','st:mercyme-i-can-only-imagine-tab-s219237');
song('need','Lord, I Need You','Matt Maher',null,'wt:lord-i-need-you-matt-maher/');
song('move','Dare You to Move','Switchfoot','st:switchfoot-dare-you-to-move-tab-s19458','st:switchfoot-dare-you-to-move-chords-s19458');
song('praise','Praise','Elevation Worship',null,'ug:elevation-worship/praise-chords-4780226');
song('our','Our God · Fingerstyle','Chris Tomlin','st:chris-tomlin-our-god-fingerstyle-tab-s1402834');
song('altar','O Come to the Altar','Elevation Worship',null,'ug:elevation-worship/o-come-to-the-altar-chords-1757938');
song('ever','Ever More','Hillsong Worship','st:hillsong-worship-ever-more-tab-s410140');
song('well','It Is Well','Bethel Music',null,'ug:bethel-music/it-is-well-chords-1478340');
song('surrender','I Surrender · Key of B','Hillsong Worship','st:hillsong-worship-i-surrender-key-of-b-tab-s4909375');
song('save','Mighty to Save','Hillsong',null,'st:hillsong-mighty-to-save-chords-s71260');
let guitarFormat=0;
const originalTabs=[
 {id:'still-water',title:'Still Water · picking exercise',level:'Beginner',tuning:'Standard',capo:0,tab:`e|--------0-------|--------3-------|
B|----1-------1---|----0-------0---|
G|--0---0---0---0-|--0---0---0---0-|
D|----------------|----------------|
A|3---------------|----------------|
E|----------------|3---------------|`},
 {id:'daybreak',title:'Daybreak · alternating bass',level:'Intermediate',tuning:'Drop D',capo:2,tab:`e|------2---------|----0-------0---|
B|--3-------3---2-|--------3-------|
G|----2-------2---|--0-------0---0-|
D|--------0-------|------2---------|
A|----------------|0---------------|
D|0---------------|----------------|`}
];
const privateTabs=()=>data.guitar??={drafts:[],stars:{},saved:[]};
let community=[],votes=new Map(),fetched=false,fetching=false,tabStatus='',guitarOwner,tabView='Library',tabQuery='',tabLevel='',tabSort=false;
function tabValid(x){
 return typeof x?.title==='string'&&x.title.trim().length>0&&x.title.length<=85&&!/[<>\r\n\u0000-\u001f]/.test(x.title)&&
 levels.includes(x.level)&&tunings.includes(x.tuning)&&Number.isInteger(x.capo)&&x.capo>=0&&x.capo<=12&&
 typeof x.tab==='string'&&x.tab.length<=12000&&/\d/.test(x.tab)&&x.tab.split('\n').filter(l=>l.includes('|')).length>=6&&!/[\u0000-\u0008\u000b-\u001f]/.test(x.tab)
}
function parseGuitarIssues(records){
 const tabs=[],ratings=new Map();
 for(const issue of records){
  if(issue.state!=='open'||issue.pull_request||!issue.user?.id||issue.user.type!=='User'||issue.labels?.some(l=>['spam','invalid','duplicate'].includes(l.name)))continue;
  const body=(issue.body||'').replace(/\r/g,'').trim();
  const rating=body.match(/^Threshold rating v1 · (still-water|daybreak|song-[a-z-]+|post-[1-9]\d*) · ([1-5])$/);
  if(rating&&(!rating[1].startsWith("song-")||songLinks.some(x=>x.id===rating[1]))&&issue.title.startsWith('[Tab rating]')){
   const [,key,n]=rating;
   if(!ratings.has(key))ratings.set(key,new Map());
   const byUser=ratings.get(key),old=byUser.get(issue.user.id);
   if(!old||old.issue<issue.number)byUser.set(issue.user.id,{issue:issue.number,n:+n});
  }else if(issue.title.startsWith('[Guitar tab] ')){
   const match=body.match(/^Threshold tab v1 · (Beginner|Intermediate|Advanced) · ([^\n·]+) · Capo (\d+)\n\n```text\n([\s\S]+)\n```\n\nI have permission to share this tab\.$/);
   if(!match)continue;
   const item={id:'post-'+issue.number,title:issue.title.slice(13),level:match[1],tuning:match[2],capo:+match[3],tab:match[4],author:issue.user.login,issue:issue.number};
   if(tabValid(item))tabs.push(item)
  }
 }
 return {tabs,ratings}
}
async function refreshGuitar(){
 if(fetching)return;
 fetching=true;tabStatus='Loading public tabs and ratings…';guitar();
 try{
  const records=[];let partial=false;
  for(let page=1;page<=10;page++){
   const response=await fetch('https://api.github.com/repos/'+guitarRepo+'/issues?state=open&per_page=100&page='+page,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error();
   const batch=await response.json();records.push(...batch);
   partial=batch.length===100;if(!partial)break
  }
  const parsed=parseGuitarIssues(records);community=parsed.tabs;votes=parsed.ratings;fetched=true;
  tabStatus=partial?'Showing the newest 1,000 open posts.':'Community updated · '+community.length+' shared tabs'
 }catch{tabStatus='Community unavailable. Local tabs still work. Refresh later.'}
 finally{fetching=false;if(!$('guitar').hidden)guitar()}
}
function shareGuitar(title,body,isTab){
 const preview=E('textarea');preview.value=body;preview.readOnly=true;preview.ariaLabel='Submission text';preview.rows=isTab?9:2;
 const wrap=E('div',null,'guitar-public');
 wrap.append(E('p','Copy the title and text for the study leader. Nothing is posted automatically.'),E('strong',title),preview);
 const copy=B('Select text',()=>{preview.focus();preview.select()});
 if(isTab){
  const rights=E('input');rights.type='checkbox';copy.disabled=true;
  const confirm=E('label');confirm.append(rights,' I created this tab or have permission to share it.');
  wrap.append(confirm);rights.onchange=()=>copy.disabled=!rights.checked
 }
 wrap.append(copy);box(isTab?'Prepare tab submission':'Prepare rating',wrap)
}
function shareDraft(x){
 return shareGuitar('[Guitar tab] '+x.title,'Threshold tab v1 · '+x.level+' · '+x.tuning+' · Capo '+x.capo+'\n\n```text\n'+x.tab+'\n```\n\nI have permission to share this tab.',true)
}
function editTab(draft){
 const title=field('Tab title',draft?.title||''),notes=E('textarea'),level=select(levels,Math.max(0,levels.indexOf(draft?.level)),()=>{}),tuning=select(tunings,Math.max(0,tunings.indexOf(draft?.tuning)),()=>{}),capo=field('Capo',draft?.capo??0);
 title.maxLength=85;capo.type='number';capo.min=0;capo.max=12;
 notes.value=draft?.tab||'';notes.maxLength=12000;notes.wrap='off';notes.rows=9;notes.spellcheck=false;notes.placeholder='Paste or type six lines of tablature…';
 const panel=E('div',null,'guitar-editor'),msg=E('p'),preview=E('pre');msg.role='status';
 function label(name,node){let l=E('label',name);l.append(node);return l}
 function update(){preview.textContent=notes.value;preview.hidden=!notes.value}
 notes.oninput=update;update();
 panel.append(label('Title',title),bar(label('Level',level),label('Tuning',tuning),label('Capo',capo)),label('Guitar tab',notes),
 B('＋ Six strings',()=>{
  const strings=['eBGDAE','eBGDAD','DAGDAD','DBGDGD','eBGDAE'][tuning.selectedIndex];
  notes.value+=(notes.value?'\n\n':'')+[...strings].map(s=>s+'|----------------|----------------|').join('\n');update();notes.focus()
 }),E('small',' Use numbers for frets, 0 for open strings and x for muted strings.'),preview,msg,
 B('Save private draft',()=>{
  const x={id:draft?.id||uid(),title:title.value.trim(),level:levels[level.selectedIndex],tuning:tunings[tuning.selectedIndex],capo:Number(capo.value),tab:notes.value.trimEnd()};
  if(!tabValid(x)){msg.textContent='Include a title, capo from 0 to 12 and at least six string lines containing | with a fret number somewhere in the tab.';return}
  if(draft)Object.assign(draft,x);else privateTabs().drafts.unshift(x);
  save();pop.close();tabView='Drafts';tabQuery=tabLevel='';guitar()
 },'primary'));
 box('Private guitar draft',panel)
}
function tabStats(x){
 const v=[...(votes.get(x.id)?.values()||[])];
 return {count:v.length,mean:v.length?v.reduce((sum,t)=>sum+t.n,0)/v.length:0}
}
function guitarCard(x,draft){
 const store=privateTabs(),item=E('article',null,'tab-sheet'),stats=tabStats(x),saved=store.saved.includes(x.id);
 if(x.url){
  const link=E('a','Open '+x.format.toLowerCase()+' on '+x.source+' ↗');
  link.href=x.url;link.target='_blank';link.rel='noopener noreferrer';
  item.append(E('small',x.format+' · '+x.source,'eyebrow'),E('h2',x.title),E('p',x.artist),link);
 }else{
 item.append(E('small','Tab · '+x.level+' · '+x.tuning+' · Capo '+x.capo,'eyebrow'),E('h2',x.title),E('small',draft?'Private draft':x.author?'Community · @'+x.author+' · Unverified':'Original practice study'));
 const pre=E('pre',x.tab);pre.tabIndex=0;pre.ariaLabel='Guitar tablature';item.append(pre);
 }
 const tools=bar();
 if(draft){
  tools.append(B('Edit',()=>editTab(x)),B('Prepare submission',()=>shareDraft(x),'primary'),B('Remove',()=>box('Remove private draft?',E('p',x.title),act('Remove draft',()=>{store.drafts.splice(store.drafts.indexOf(x),1);save();guitar()}),act('Cancel',()=>{}))))
 }else{
  const rate=E('div',null,'tab-stars'),display=E('small'),share=B('Prepare rating',()=>shareGuitar('[Tab rating] '+x.title+(x.url?' · '+x.format+' · '+x.source:''),'Threshold rating v1 · '+x.id+' · '+store.stars[x.id],false));
  function stars(){
   const n=store.stars[x.id]||0;rate.replaceChildren();share.hidden=!n;
   for(let i=1;i<=5;i++){
    const b=B(i<=n?'★':'☆',()=>{store.stars[x.id]=i;save();stars()},'tab-star');
    b.ariaLabel='Rate '+x.title+' '+i+' of 5';b.setAttribute('aria-pressed',String(i===n));rate.append(b)
   }
   display.textContent='My rating · '+(n?n+'/5':'Choose stars')+'   ·   Community · '+(stats.count?stats.mean.toFixed(1)+'/5 ('+stats.count+')':fetched?'Unrated':'Not loaded')
  }
  stars();item.append(display,rate);tools.append(share,B(saved?'✓ Saved':'☆ Save '+(x.format||'Tab').toLowerCase(),()=>{if(saved)store.saved=store.saved.filter(id=>id!==x.id);else store.saved.push(x.id);save();guitar()}));

 }
 item.append(tools);return item
}
function guitar(){
 const root=$('guitar');if(root.hidden){root.replaceChildren();return}
 if(guitarOwner!==data){guitarOwner=data;tabView='Library';tabQuery=tabLevel='';tabSort=false;guitarFormat=0}
 const store=privateTabs(),top=E('div',null,'dash-intro'),nav=bar(),list=E('div',null,'tab-list');
 top.append(E('h1','Guitar tabs & chord sheets'),B('＋ Write a tab',()=>editTab(),'primary'));
 for(let name of ['Library','Saved','Drafts'])nav.append(B(name,()=>{tabView=name;tabQuery=tabLevel='';guitar()},name===tabView?'primary':'secondary'));
 const search=field('Search songs, artists or sources',tabQuery),difficulty=select(['All levels','Beginner','Intermediate','Advanced','Unlisted level'],tabLevel==='Unlisted'?4:levels.indexOf(tabLevel)+1,i=>{tabLevel=i===4?'Unlisted':levels[i-1]||'';render()});
 difficulty.ariaLabel='Difficulty';search.oninput=()=>{tabQuery=search.value;render()};
 const refresh=B(fetched?'Refresh community':'Load community',refreshGuitar);refresh.disabled=fetching;
 const sort=select(['Library order','Highest community rating'],+tabSort,i=>{tabSort=!!i;render()});sort.ariaLabel='Sort tabs';
 root.replaceChildren(E('p','WORSHIP & PRACTICE','eyebrow'),top,E('p','Tabs show which strings and frets to play. Chord sheets show chord changes for singing and strumming. Linked songs open on the source site.'),nav);
 if(!session)root.append(E('small','Guest saves, drafts and stars are temporary. Create a profile before leaving.'));
 if(tabView!=='Drafts')root.append(bar(refresh,E('small',tabStatus||'Community submissions are public and unreviewed.')));
 const formats=bar();
 function chooseFormat(index){
  guitarFormat=index;tabLevel='';difficulty.selectedIndex=0;render()
 }
 root.append(formats,bar(search,difficulty,...(tabView==='Drafts'?[]:[sort])),list);
 function render(){
  const draft=tabView==='Drafts';
  const kind=draft?0:guitarFormat;
  if(!draft)formats.replaceChildren(...['All formats','Tabs','Chord sheets'].map((name,i)=>{
   const b=B(name,()=>chooseFormat(i),kind===i?'primary':'secondary');
   b.setAttribute('aria-pressed',String(i===kind));return b
  }));
  difficulty.hidden=kind===2;
  let rows=(draft?store.drafts:[...community,...originalTabs,...songLinks]).filter(x=>!kind||(x.format||'Tab')===(kind===1?'Tab':'Chord sheet')).filter(x=>(tabView!=='Saved'||store.saved.includes(x.id))&&(!tabLevel||(x.level||'Unlisted')===tabLevel)&&[x.title,x.artist,x.source,x.author].join(' ').toLowerCase().includes(tabQuery.trim().toLowerCase()));
  if(!draft&&tabSort)rows.sort((a,b)=>tabStats(b).mean-tabStats(a).mean);
  list.replaceChildren();
  if(!rows.length)list.append(E('p',tabQuery||tabLevel?'No matches. Try clearing the filters.':draft?'No drafts yet. Choose “Write a tab” to start.':'No saved matches. Try All formats or save an arrangement from the library.'));
  let shown=0;
  function more(){for(const x of rows.slice(shown,shown+8))list.append(guitarCard(x,draft));shown+=8;if(shown<rows.length)list.append(B('Show more',e=>{e.currentTarget.remove();more()}))}
  more()
 }
 render()
}
window.showGuitar=guitar;
if(!$('guitar').hidden)guitar();

window.rememberReading=rememberReading;
if($('verse-list').querySelector('.verserow')&&!$('scripture-credit').textContent.includes('fallback'))loadedRef={ref:refText(current),version:$('translation').value};
foldText(document);renderNotes();draw();rememberReading()
})();