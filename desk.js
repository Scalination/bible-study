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
function save(){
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
function draw(){ $('account').textContent=session?session.name+' · Account':dirty?'Guest · Save profile':'Sign in';studio();shelf() }
function changed(){draw();save()}
function saveResource(item){
 let list=select(data.folders,data.folders.indexOf(folder),()=>{}),input=field('Or create a category');
 box('Save bookmark',E('p',item.title),list,input,B('Save bookmark',()=>{folder=input.value.trim()||data.folders[list.selectedIndex];if(!data.folders.includes(folder))data.folders.push(folder);if(!data.marks.some(m=>m.folder===folder&&m.title===item.title))data.marks.push({...item,folder});pop.close();changed();flash('Saved to '+folder+(session?'':' · guest session only'))},'primary'))
}
window.saveResource=saveResource;
function shelf(){
 const root=$('shelf'),list=E('div',null,'cards'),cats=bar(...data.folders.map(t=>B(t+' · '+data.marks.filter(m=>m.folder===t).length,()=>{folder=t;shelf()},t===folder?'primary':'secondary')));
 root.replaceChildren(E('h1','Bookmarks'),E('small',session?'Saved in '+session.name:'Guest bookmarks are temporary. Create a profile to keep them.'),cats,B('＋ Category',()=>{let n=field('Category name');box('New category',n,B('Create',()=>{if(!n.value.trim())return;folder=n.value.trim();if(!data.folders.includes(folder))data.folders.push(folder);pop.close();changed()}))}),list);
 for(let m of data.marks.filter(m=>m.folder===folder)){let c=E('article',null,'card');c.append(E('small',m.tag||'Scripture'),E('h3',m.title));if(m.ref)c.append(B('Open passage',()=>readReference(m.ref)));else if(m.url)c.append(link('Open resource ↗',m.url));else c.append(B('Find in library',()=>{const q=m.tag&&D.questions.some(x=>x[1]===m.title);navigate(q?'questions':'sources');if(q){$('question-topic').value='';$('question-search').value=m.title;renderQuestions()}else{$('source-search').value=m.title;renderSources()}}));c.append(B('Remove',()=>{data.marks.splice(data.marks.indexOf(m),1);changed()}));list.append(c)}
 if(!list.children.length)list.append(E('p','Choose ☆ Save on a resource or bookmark a passage to collect it here.'))
}
const colors=['Gold','Mint','Rose','Blue','Clear'];
function rowItem(row){let ref=books[current.id].name+' '+current.chapter+':'+row.dataset.verse;return {ref,text:row.querySelector('div span').textContent,version:$('scripture-credit').textContent.includes('fallback')?'KJV':$('translation').value}}
function insert(items){let p=currentPage();for(let it of items)p.items.push({...it,id:uid(),note:it.note||'',marks:it.marks||[]});tool='Select';navigate('studio');changed();requestAnimationFrame(()=>$('s'+p.items.at(-1)?.id)?.scrollIntoView({block:'nearest',inline:'nearest'}))}
function clip(){let rows=[...document.querySelectorAll('.verserow')].filter(r=>!current.start||+r.dataset.verse>=current.start&&+r.dataset.verse<=(current.end||current.start));if(rows.length)insert(rows.map(rowItem));else flash('Open a valid passage first.')}
$('clip').onclick=$('save-passage').onclick=clip;$('star').onclick=()=>saveResource({title:refText(current),ref:refText(current)});
function research(it,panel){switchPanel(panel);readReference(it.ref).then(()=>{if(refText(current)!==it.ref)return;({commentary:readCommentary,words:readWords,refs:readRefs,views:renderPassageViews})[panel]();$('research-tabs').scrollIntoView({block:'start'})})}
function menu(it,inside){
 const choices=bar(...colors.map((t,i)=>B(t,()=>{pop.close();it.marks=i===4?[]:[[0,it.text.length,i]];if(inside)changed();else insert([it])},'shade c'+i)));
 box(it.ref,E('p',it.text),E('small',inside?'Highlight verse':'Highlight and add to notebook'),choices,
 inside?act('Write a note',()=>$('n'+it.id).focus()):act('＋ Add to notebook',()=>insert([it])),
 act('☆ Bookmark',()=>saveResource({title:it.ref,ref:it.ref})),...Object.entries({commentary:'Commentary',refs:'Cross-references',words:'Original words',views:'Interpretations'}).map(([k,v])=>act(v,()=>research(it,k))))
}
window.verseMenu=row=>menu(rowItem(row),false);
$('verse-list').oncontextmenu=e=>{let r=e.target.closest('.verserow');if(r){e.preventDefault();window.verseMenu(r)}};
function formatted(it,body){let codes=Array(it.text.length).fill(4);for(let [a,b,c] of it.marks)codes.fill(c,a,b);for(let i=0,j;i<codes.length;i=j){j=i+1;while(j<codes.length&&codes[j]===codes[i])j++;body.append(E('span',it.text.slice(i,j),'c'+codes[i]))}}
function highlight(i){let sel=getSelection();if(!sel.rangeCount||sel.isCollapsed)return flash('Select words in a notebook verse first.');let r=sel.getRangeAt(0),block=r.startContainer.parentElement.closest('.quote');if(!block||!block.contains(r.endContainer))return flash('Select text within one verse.');let pre=r.cloneRange();pre.selectNodeContents(block);pre.setEnd(r.startContainer,r.startOffset);let a=pre.toString().length;let item=currentPage().items.find(t=>t.id===block.dataset.item);item.marks.push([a,a+r.toString().length,i]);changed()}
const places=new WeakMap();
let tool='Select',pen='#cf7041';
function freePage(p,root,top,title,entry,tools){
 observer.disconnect();
 const view=E('div',null,'freeview'),world=E('div',null,'world'),surface=E('canvas'),actions=bar(),hint=E('small'),saved=places.get(p)||[0,0];
 view.tabIndex=0;view.append(world);world.append(surface);p.art??=[];
 const objects=new Map(),ctx=surface.getContext('2d');let active=null;
 function mode(t){
 tool=t;world.classList.toggle('drawingMode',t!=='Select');
 for(let b of actions.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(b.dataset.tool===t));
 hint.textContent=t==='Select'?'Drag a card by its handle. Double-click empty space to write.':t==='Text'?'Tap anywhere to add a text box.':t==='Erase'?'Tap a drawn mark to remove it.':'Drag on the page to draw. Choose Select to move or edit text.'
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
 for(let it of p.items){let a=objects.get(it.id),b=objects.get(it.to);if(a&&b)shape({kind:'Line',color:'#b48b46',pts:[[a.offsetLeft+12,a.offsetTop+12],[b.offsetLeft+12,b.offsetTop+12]]})}
 for(let s of p.art)shape(s)
 }
 function resize(){
 let w=2100,h=1450;for(let a of objects.values()){w=Math.max(w,a.offsetLeft+a.offsetWidth+240);h=Math.max(h,a.offsetTop+a.offsetHeight+300)}
 for(let s of p.art)for(let [x,y] of s.pts){w=Math.max(w,x+300);h=Math.max(h,y+300)}
 world.style.width=w+'px';world.style.height=h+'px';paint()
 }
 function block(it){
 let node=E('article',null,'floating'),grip=B('⠿  '+(it.ref?it.ref+' · '+it.version:'Text'),()=>{},'grip'),note=E('textarea'),head=bar(grip);
 objects.set(it.id,node);node.id='s'+it.id;node.style.left=it.pos[0]+'px';node.style.top=it.pos[1]+'px';node.style.width=(it.width||310)+'px';
 grip.title='Drag to move · arrow keys to nudge';grip.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();move(it.pos[0]+(e.key==='ArrowRight'?10:e.key==='ArrowLeft'?-10:0),it.pos[1]+(e.key==='ArrowDown'?10:e.key==='ArrowUp'?-10:0));resize();save()};
 function move(x,y){it.pos=[Math.max(0,x),Math.max(0,y)];node.style.left=it.pos[0]+'px';node.style.top=it.pos[1]+'px';paint()}
 let offset;
 grip.onpointerdown=e=>{if(e.button)return;let [x,y]=point(e);offset=[x-it.pos[0],y-it.pos[1]];grip.setPointerCapture(e.pointerId);node.classList.add('dragging')};
 grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)){let [x,y]=point(e);move(x-offset[0],y-offset[1])}};
 grip.onlostpointercapture=()=>{node.classList.remove('dragging');resize();save()};
 node.append(head);
 if(it.ref){let q=E('div',null,'quote');q.dataset.item=it.id;formatted(it,q);node.append(q);q.oncontextmenu=e=>{e.preventDefault();menu(it,true)};head.append(B('•••',()=>menu(it,true),'more'),B(linkFrom===it.id?'Cancel':it.to?'Unlink':'Link',()=>{if(linkFrom){if(linkFrom!==it.id)p.items.find(x=>x.id===linkFrom).to=it.id;linkFrom=null}else if(it.to)delete it.to;else linkFrom=it.id;changed()},'more'))}
 head.append(B('×',()=>{if(!confirm('Remove this card?'))return;p.items=p.items.filter(x=>x!==it);for(let x of p.items)if(x.to===it.id)delete x.to;linkFrom=null;changed()},'remove'));
 note.id='n'+it.id;note.rows=it.ref?1:3;note.placeholder=it.ref?'Add a note…':'Write here…';note.value=it.note;
 function fit(){note.style.height='auto';note.style.height=note.scrollHeight+4+'px'}
 note.oninput=()=>{it.note=note.value;fit();resize();save()};node.append(note);world.append(node);fit();
 const handle=B('◢',()=>{},'sizer');handle.title='Resize width';node.append(handle);handle.onpointerdown=e=>handle.setPointerCapture(e.pointerId);handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)){it.width=Math.max(230,Math.min(1100,point(e)[0]-it.pos[0]));node.style.width=it.width+'px';fit();paint()}};handle.onlostpointercapture=()=>{resize();save()}
 }
 for(let name of ['Select','Text','Pen','Circle','Square','Rectangle','Line','Erase']){let b=B(name,()=>mode(name));b.dataset.tool=name;actions.append(b)}
 let color=E('input');color.type='color';color.value=pen;color.ariaLabel='Drawing color';color.oninput=()=>pen=color.value;
 actions.append(color,B('Undo drawing',()=>{if(p.art.length){p.art.pop();paint();save()}}),B('Home',()=>view.scrollTo(0,0)));
 tools.replaceChildren(...Array.from(tools.children).slice(0,5));tools.append(B('＋ Text',()=>{let x=view.scrollLeft+36,y=view.scrollTop+36;while(p.items.some(i=>Math.abs(i.pos[0]-x)<30&&Math.abs(i.pos[1]-y)<30)){x+=32;y+=48}addText(x,y)}));
 root.replaceChildren(top,title,entry,actions,tools,hint,view);mode(tool);
 if(linkFrom)hint.textContent='Choose Link on the second verse.';
 let y=28;
 for(let it of p.items){it.pos??=[28,y];block(it);y=Math.max(y,it.pos[1]+(objects.get(it.id).offsetHeight||200)+22)}
 view.onscroll=()=>{places.set(p,[view.scrollLeft,view.scrollTop]);paint()};
 world.ondblclick=e=>{if(e.target===world&&tool==='Select')addText(...point(e))};
 surface.onpointerdown=e=>{if(!e.isPrimary||e.button)return;let [x,y]=point(e);
 if(tool==='Text')return addText(x,y);
 if(tool==='Erase'){for(let i=p.art.length-1;i>=0;i--){shape(p.art[i]);ctx.lineWidth=18;if(ctx.isPointInStroke((x-view.scrollLeft)*2,(y-view.scrollTop)*2)){p.art.splice(i,1);save();break}}paint();return}
 surface.setPointerCapture(e.pointerId);active={kind:tool,color:pen,pts:[[x,y]]};p.art.push(active);dirty=true;paint()};
 surface.onpointermove=e=>{if(active&&surface.hasPointerCapture(e.pointerId)){if(active.kind==='Pen')active.pts.push(point(e));else active.pts[1]=point(e);paint()}};
 surface.onlostpointercapture=()=>{active=null;resize();save()};
 view.repaint=()=>{if(!view.clientWidth)return;for(let n of objects.values()){let t=n.querySelector('textarea');t.style.height='auto';t.style.height=t.scrollHeight+4+'px'}resize()};observer.observe(view);resize();view.scrollTo(...saved);requestAnimationFrame(paint)
}

function studio(){
 let p=currentPage(),root=$('workspace'),title=field('Study title',p.title),state=E('small',session?(dirty?'Saving…':session.token?'Online account':'Local profile · this browser'):'Guest · sign in to keep your work');state.id='saveState';title.oninput=()=>{p.title=title.value;pages.options[page].textContent=p.title;save()};
 let pages=select(data.pages.map(p=>p.title||'Untitled study'),page,i=>{page=i;linkFrom=null;ink=false;studio()});pages.ariaLabel='Choose study';
 let top=bar(pages,B('＋ Page',()=>{data.pages.push({title:'New study',items:[],lines:[],free:true});page=data.pages.length-1;linkFrom=null;changed();$('studyName').select()}),state,B(session?'Save now':'Create profile / Sign in',()=>session?save():account(),'primary'));
 title.id='studyName';let add=field('Add Scripture, e.g. Romans 8:1–4'),load=B('Insert Scripture',async()=>{let r=parseRef(add.value);if(!r)return flash('Enter a book and chapter or verse.');let version=$('translation').value;load.disabled=true;try{let v=chapterVerses(await api(version+'/'+r.id+'/'+r.chapter+'.simple.json')).filter(v=>!r.start||v.number>=r.start&&v.number<=(r.end||r.start));if(!v.length||p!==currentPage())throw Error();insert(v.map(v=>({ref:refText({...r,start:v.number,end:v.number}),text:v.text,version})))}catch{flash('Check the passage and your connection.')}finally{load.disabled=false}},'primary');
 add.onkeydown=e=>{if(e.key==='Enter')load.click()};
 const tools=bar(...colors.map((t,i)=>{let b=B(t,()=>highlight(i),'shade c'+i);b.onmousedown=e=>e.preventDefault();return b}),B(ink?'Finish ink':'Draw',()=>{ink=!ink;studio()},ink?'primary':'secondary'),B('Undo line',()=>{p.lines.pop();changed()}),B('＋ Note',()=>{insert([{}]);$('n'+p.items.at(-1).id).focus()}));
 let entry=bar(add,load);top.prepend(B(p.free?'Lined view':'Freeform view',()=>{p.free=!p.free;tool='Select';ink=false;linkFrom=null;changed()}));if(p.free)return freePage(p,root,top,title,entry,tools);
 let board=E('div',null,'board'),canvas=E('canvas');board.append(canvas);canvas.className=ink?'drawing':'';
 root.replaceChildren(top,title,bar(add,load),tools,E('small',linkFrom?'Choose Connect on a second verse.':ink?'Draw with your finger, pen or mouse. Finish ink to resume editing.':'Select words to highlight. Connect two verses or right-click one to research it.'),board);
 if(!p.items.length)board.append(E('p','Insert Scripture above, add a note, or bring a passage here from the reader.','empty'));
 for(let it of p.items){let card=E('div',null,'sheet');card.id='s'+it.id;let note=E('textarea');note.id='n'+it.id;note.placeholder='Write an observation or question…';note.value=it.note;note.rows=Math.max(2,Math.min(10,it.note.split('\n').length));note.oninput=()=>{it.note=note.value;save()};
 let left=E('div');if(it.ref){let body=E('div',null,'quote');body.dataset.item=it.id;formatted(it,body);left.append(bar(B(it.ref+' · '+it.version,()=>menu(it,true)),B(linkFrom===it.id?'Cancel':it.to?'Unlink':'Connect',()=>{if(linkFrom){if(linkFrom!==it.id)p.items.find(x=>x.id===linkFrom).to=it.id;linkFrom=null}else if(it.to)delete it.to;else linkFrom=it.id;changed()}),B('•••',()=>menu(it,true))),body);left.oncontextmenu=e=>{e.preventDefault();menu(it,true)};if(it.to){let dest=p.items.find(x=>x.id===it.to);if(dest)left.append(B('↳ '+dest.ref,()=>$('s'+it.to).scrollIntoView({block:'center'})))}}
 let right=E('div');right.append(note,B('Remove',()=>{if(!confirm('Remove this entry and its notes?'))return;p.items=p.items.filter(x=>x!==it);for(let x of p.items)if(x.to===it.id)delete x.to;linkFrom=null;changed()},'remove'));card.append(left,right);board.append(card)}
 function paint(){let w=board.clientWidth,h=board.clientHeight;if(!w)return;canvas.width=Math.min(w*2,2500);canvas.height=Math.min(h*2,12000);let c=canvas.getContext('2d');c.scale(canvas.width/w,canvas.height/h);c.lineWidth=2;c.strokeStyle='#a06c29';for(let t of p.items)if(t.to&&$('s'+t.to)){let a=$('s'+t.id).offsetTop+35,b=$('s'+t.to).offsetTop+35;c.beginPath();c.moveTo(34,a);c.bezierCurveTo(0,a,0,b,34,b);c.stroke();c.fillText('▶',27,b+3)}
 c.strokeStyle='#225983';c.lineCap='round';for(let line of p.lines){c.beginPath();for(let [x,y] of line)c.lineTo(x*w,y);c.stroke()}}
 function point(e){let rect=canvas.getBoundingClientRect();return [(e.clientX-rect.left)/rect.width,e.clientY-rect.top]}
 canvas.onpointerdown=e=>{if(!ink||!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);p.lines.push([point(e)]);dirty=true};canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){p.lines.at(-1).push(point(e));paint()}};canvas.onlostpointercapture=()=>save();
 observer.disconnect();board.repaint=paint;observer.observe(board);requestAnimationFrame(paint)
}
const observer=new ResizeObserver(entries=>entries.forEach(e=>e.target.repaint?.()));
function foldText(root){for(let p of root.querySelectorAll('.comm-text p,.card>p'))if(p.textContent.length>300&&!p.dataset.fold){p.dataset.fold='1';p.classList.add('short');let b=B('Read more',()=>{b.textContent=p.classList.toggle('short')?'Read more':'Show less'});p.after(b)}}
new MutationObserver(()=>foldText(document)).observe(document.querySelector('main'),{childList:true,subtree:true});
foldText(document);renderNotes();draw()
})();