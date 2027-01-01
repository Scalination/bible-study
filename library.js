'use strict';
const D=window.ThresholdLibrary,$=id=>document.getElementById(id),API='https://bible.helloao.org/api/';
const bookRows=[
['GEN','Genesis',50,'gen,ge'],['EXO','Exodus',40,'ex,exod'],['LEV','Leviticus',27,'lev'],['NUM','Numbers',36,'num,nm'],['DEU','Deuteronomy',34,'deut,dt'],['JOS','Joshua',24,'josh'],['JDG','Judges',21,'judg'],['RUT','Ruth',4,'ru'],['1SA','1 Samuel',31,'1 sam,1sam,i sam'],['2SA','2 Samuel',24,'2 sam,2sam'],['1KI','1 Kings',22,'1 kgs,1ki'],['2KI','2 Kings',25,'2 kgs,2ki'],['1CH','1 Chronicles',29,'1 chr,1ch'],['2CH','2 Chronicles',36,'2 chr,2ch'],['EZR','Ezra',10,'ezr'],['NEH','Nehemiah',13,'neh'],['EST','Esther',10,'est'],['JOB','Job',42,'job'],['PSA','Psalms',150,'psalm,ps,psa'],['PRO','Proverbs',31,'prov,pr'],['ECC','Ecclesiastes',12,'eccl,ecc'],['SNG','Song of Solomon',8,'song,song of songs,sos'],['ISA','Isaiah',66,'isa,is'],['JER','Jeremiah',52,'jer'],['LAM','Lamentations',5,'lam'],['EZK','Ezekiel',48,'ezek,ezk'],['DAN','Daniel',12,'dan'],['HOS','Hosea',14,'hos'],['JOL','Joel',3,'joel'],['AMO','Amos',9,'am'],['OBA','Obadiah',1,'obad'],['JON','Jonah',4,'jon'],['MIC','Micah',7,'mic'],['NAM','Nahum',3,'nah'],['HAB','Habakkuk',3,'hab'],['ZEP','Zephaniah',3,'zeph'],['HAG','Haggai',2,'hag'],['ZEC','Zechariah',14,'zech'],['MAL','Malachi',4,'mal'],['MAT','Matthew',28,'matt,mt'],['MRK','Mark',16,'mk,mrk'],['LUK','Luke',24,'lk,lu'],['JHN','John',21,'jn,joh,jhn'],['ACT','Acts',28,'act'],['ROM','Romans',16,'rom'],['1CO','1 Corinthians',16,'1 cor,1cor,1co'],['2CO','2 Corinthians',13,'2 cor,2cor,2co'],['GAL','Galatians',6,'gal'],['EPH','Ephesians',6,'eph'],['PHP','Philippians',4,'phil,php'],['COL','Colossians',4,'col'],['1TH','1 Thessalonians',5,'1 thess,1thess,1th'],['2TH','2 Thessalonians',3,'2 thess,2thess,2th'],['1TI','1 Timothy',6,'1 tim,1tim,1ti'],['2TI','2 Timothy',4,'2 tim,2tim,2ti'],['TIT','Titus',3,'tit'],['PHM','Philemon',1,'phlm,phm'],['HEB','Hebrews',13,'heb'],['JAS','James',5,'jas,jam'],['1PE','1 Peter',5,'1 pet,1pet,1pe'],['2PE','2 Peter',3,'2 pet,2pet,2pe'],['1JN','1 John',5,'1 jn,1jn,1john'],['2JN','2 John',1,'2 jn,2jn,2john'],['3JN','3 John',1,'3 jn,3jn,3john'],['JUD','Jude',1,'jud'],['REV','Revelation',22,'rev,revelations']
];
const books=Object.fromEntries(bookRows.map(([id,name,max])=>[id,{id,name,max}]));
const aliases=new Map();const normalize=s=>s.toLowerCase().replace(/[.\s]/g,'');
for(const [id,name,max,a] of bookRows)for(const s of [id,name,...a.split(',')])aliases.set(normalize(s),id);
function parseRef(s){const m=s.trim().replace(/[–—]/g,'-').match(/^(.+?)\s*(\d+)(?::(\d+)(?:\s*-\s*(\d+))?)?$/);if(!m)return null;const id=aliases.get(normalize(m[1])),chapter=Number(m[2]),start=m[3]?Number(m[3]):null,end=m[4]?Number(m[4]):start;if(!id||chapter<1||chapter>books[id].max||start!==null&&(start<1||end<start))return null;return {id,chapter,start,end};}
function refText(r){return books[r.id].name+' '+r.chapter+(r.start?':'+r.start+(r.end&&r.end!==r.start?'-'+r.end:''):'')}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n};
function link(label,url,cls){try{const u=new URL(url);if(!['https:','http:'].includes(u.protocol))return el('span',label,cls);const a=el('a',label,cls);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a}catch{return el('span',label,cls)}}
function button(label,fn,cls='secondary'){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b}
const cache=new Map();
async function api(path){if(cache.has(path))return cache.get(path);const p=(async()=>{let r;try{const local=await fetch('data/'+path,{credentials:'same-origin',signal:AbortSignal.timeout(3500)});if(local.ok&&local.headers.get('content-type')?.includes('json'))return local.json()}catch{};r=await fetch(API+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(path.includes('complete.simple')?90000:16000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()})();cache.set(path,p);try{return await p}catch(e){cache.delete(path);throw e}}
function clean(v){if(typeof v==='string')return v;if(Array.isArray(v))return v.map(clean).join('');if(v&&typeof v==='object'){if(typeof v.text==='string')return v.text;if(typeof v.content==='string'||Array.isArray(v.content))return clean(v.content);if(v.lineBreak===true)return '\n'}return ''}
function chapterVerses(data){return (data?.chapter?.content||[]).filter(v=>v.type==='verse').map(v=>({number:Number(v.number),text:typeof v.text==='string'?v.text:clean(v.content)})).filter(v=>v.text)}
let current=parseRef('John 1:1-5'),selected=1,chapterData=null,loadID=0,researchID=0;
const pageNames=['bible','passage','search','teaching','questions','doctrine','sources','studio','saved','memory','dashboard','guitar'];
function navigate(page){if(!pageNames.includes(page))page='passage';for(const n of pageNames)$(n).hidden=n!==page;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(page==='studio'){renderNotes();if($('insert-layout'))$('insert-layout').value=readingStyle;}if(page==='sources')renderSources();if(page==='guitar')window.showGuitar?.();if(page==='dashboard')window.showDashboard?.();if(page==='passage')window.rememberReading?.();if(page==='memory')window.refreshMemory?.();if(page==='bible')showBooks();location.hash=page;window.scrollTo(0,0)}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
window.addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(pageNames.includes(p)&&$(p).hidden)navigate(p)});
async function readReference(s){const r=parseRef(s);navigate('passage');if(!r){$('passage-status').textContent='Enter a book and chapter, optionally a verse or range (for example John 3:16 or Joel 2:1-11).';return}current=r;selected=r.start||1;$('reference').value=refText(r);await loadPassage()}
$('reference-form').addEventListener('submit',e=>{e.preventDefault();readReference($('reference').value)});
document.querySelectorAll('[data-ref]').forEach(b=>b.addEventListener('click',()=>readReference(b.dataset.ref)));
function chapterMove(step){const i=bookRows.findIndex(r=>r[0]===current.id),next=current.chapter+step;if(next>=1&&next<=books[current.id].max)readReference(books[current.id].name+' '+next);else if(step===1&&i<bookRows.length-1)readReference(bookRows[i+1][1]+' 1');else if(step===-1&&i>0)readReference(bookRows[i-1][1]+' '+bookRows[i-1][2])}
$('prev').addEventListener('click',()=>chapterMove(-1));$('next').addEventListener('click',()=>chapterMove(1));
$('translation').addEventListener('change',loadPassage);$('compare').addEventListener('change',loadPassage);
const FALLBACK={JHN:{1:{1:'In the beginning was the Word, and the Word was with God, and the Word was God.',2:'The same was in the beginning with God.',3:'All things were made by him; and without him was not any thing made that was made.',4:'In him was life; and the life was the light of men.',5:'And the light shineth in darkness; and the darkness comprehended it not.'},3:{16:'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'}},JOL:{2:{1:'Blow ye the trumpet in Zion, and sound an alarm in my holy mountain: let all the inhabitants of the land tremble: for the day of the LORD cometh, for it is nigh at hand;',2:'A day of darkness and of gloominess, a day of clouds and of thick darkness, as the morning spread upon the mountains: a great people and a strong; there hath not been ever the like, neither shall be any more after it, even to the years of many generations.'}}};
async function loadPassage(){
 window.trackPassage?.(null);
 syncBible();
 const token=++loadID;researchID++;const r={...current},translation=$('translation').value,compare=$('compare').value;
 $('passage-title').textContent=books[r.id].name+' '+r.chapter;$('passage-status').textContent='Loading Scripture…';$('verse-list').replaceChildren();$('scripture-credit').replaceChildren();$('external-passage').href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(refText(r))+'&version=KJV';$('prev').disabled=r.id==='GEN'&&r.chapter===1;$('next').disabled=r.id==='REV'&&r.chapter===22;
 clearResearch();renderPassageViews();
 try{
  const primary=await api(translation+'/'+r.id+'/'+r.chapter+'.simple.json');
  const verses=chapterVerses(primary);if(!verses.length)throw Error('No verses');
  if(token!==loadID)return;
  chapterData=verses;let parallel=null,compareError=false;
  if(compare&&compare!==translation){try{parallel=new Map(chapterVerses(await api(compare+'/'+r.id+'/'+r.chapter+'.simple.json')).map(v=>[v.number,v.text]))}catch{compareError=true}}
  if(token!==loadID)return;renderVerses(verses,parallel,r);structure(r,translation,token);window.trackPassage?.(r,translation);
  $('scripture-credit').append(el('span',(primary.translation?.englishName||primary.translation?.name||translation)+' · Public-domain text via Free Use Bible API.'));
  if(parallel)$('scripture-credit').append(el('span',' Parallel: '+$('compare').selectedOptions[0].textContent+'.'));
  $('passage-status').textContent=compareError?'Primary loaded; comparison temporarily unavailable.':(r.start?'Requested verses highlighted; full chapter displayed.':'Full chapter loaded.');
  if(!verses.some(v=>v.number===selected))selected=verses[0].number;updateSelection();
 }catch(e){if(token!==loadID)return;const local=FALLBACK[r.id]?.[r.chapter];if(local){chapterData=Object.entries(local).map(([number,text])=>({number:Number(number),text}));renderVerses(chapterData,null,r);$('scripture-credit').textContent='Limited KJV public-domain excerpt (local fallback).';$('passage-status').textContent='Live data is unavailable. Showing only the available local excerpt; use Bible Gateway for the complete chapter.';if(!chapterData.some(v=>v.number===selected))selected=chapterData[0].number;updateSelection()}else{$('passage-status').textContent='Live Scripture provider unavailable. Try again or open the external Scripture link.';$('verse-list').append(el('p','No local copy of this chapter yet.','hint'))}}
}
let readingStyle='study';
try{readingStyle=localStorage.getItem('readingStyle')||'study'}catch{}
function setStyle(mode){
 readingStyle=mode; $('passage').dataset.style=mode;
 for(let b of $('reading-style').children){b.className=b.dataset.style===mode?'primary':'secondary';b.setAttribute('aria-pressed',String(b.dataset.style===mode))}
 try{localStorage.setItem('readingStyle',mode)}catch{}
}
for(let b of $('reading-style').children)b.onclick=()=>setStyle(b.dataset.style);
setStyle(readingStyle);
const typeMenu=$('reading-font'),sizeMenu=$('reading-size'),leading=$('leading');
for(let name of ['Georgia','Times New Roman','Palatino Linotype','Arial','Verdana','Trebuchet MS','System UI'])typeMenu.add(new Option(name,name));
for(let n=12;n<=40;n++)sizeMenu.add(new Option(n+' px',String(n)));
function typography(reset=false){
 if(reset){typeMenu.value='Georgia';sizeMenu.value='20';leading.value='1.75'}
 const style=$('verse-list').style;
 style.setProperty('--text-face',typeMenu.value==='System UI'?'system-ui':typeMenu.value+', Georgia, serif');
 style.setProperty('--text-size',sizeMenu.value+'px');style.setProperty('--leading',leading.value);
 try{localStorage.setItem('threshold-reading',JSON.stringify([typeMenu.value,sizeMenu.value,leading.value]))}catch{}
}
let settings=[];try{settings=JSON.parse(localStorage.getItem('threshold-reading'))||[]}catch{}
;[typeMenu,sizeMenu,leading].forEach((n,i)=>{n.value=settings[i]||['Georgia','20','1.75'][i];if(!n.value)n.value=['Georgia','20','1.75'][i];n.onchange=()=>typography()});
$('reset-type').onclick=()=>typography(true);typography();
async function structure(r,translation,token){
 let entries=[];
 try{entries=(await api(translation+'/'+r.id+'/'+r.chapter+'.json')).chapter.content}catch{}
 if(token!==loadID)return;
 let titles=[],gap=false,seen=0;
 const rows=new Map([...$('verse-list').querySelectorAll('.verserow')].map(n=>[+n.dataset.verse,n]));
 for(const item of entries){
 if(item.type==='heading'||item.type==='hebrew_subtitle'){const h=clean(item.content||item.text).trim();if(h)titles.push(h)}
 if(item.type==='line_break')gap=true;
 if(item.type!=='verse')continue;
 let row=rows.get(+item.number);if(!row)continue;
 if(titles.length){row.before(el('h3',titles.join(' · '),'section-title'));seen=0}
 else if(gap&&seen){row.before(el('div',null,'para-break'));seen=0}
 titles=[];gap=false;seen++;
 }
 let run=0;for(let row of rows.values()){
 let prev=row.previousElementSibling;if(prev&&!prev.classList.contains('verserow'))run=0;
 if(run>=6&&/[.!?…][”’"']?$/.test(prev?.querySelector('div span')?.textContent.trim()||'')){row.before(el('div',null,'para-break'));run=0}run++
 }
}
function renderVerses(verses,parallel,r){$('verse-list').classList.toggle('paired',!!parallel);$('verse-list').replaceChildren();for(const v of verses){const row=el('div',null,'verserow');row.dataset.verse=v.number;const btn=button(String(v.number),()=>{selected=v.number;current.start=v.number;current.end=v.number;$('reference').value=refText(current);updateSelection();renderPassageViews();researchID++;clearResearch();const active=document.querySelector('#research-tabs .active')?.dataset.panel;if(active==='commentary')readCommentary();else if(active==='words')readWords();else if(active==='refs')readRefs()},'verse-number');btn.setAttribute('aria-label','Study verse '+v.number);const t=el('div',null,parallel?'parallel':'');t.append(el('span',v.text));if(parallel)t.append(el('span',parallel.get(v.number)||'—'));row.tabIndex=0;row.setAttribute('aria-label','Verse '+v.number);row.onclick=e=>{if(readingStyle!=='study'&&!e.target.closest('button')&&getSelection().isCollapsed)window.verseMenu(row)};row.onkeydown=e=>{if(e.target===row&&e.key==='Enter')window.verseMenu(row)};row.append(btn,t,button('•••',e=>window.verseMenu(row,e),'more'));$('verse-list').append(row,' ')}}
function updateSelection(){versionLinks();$('selected-verse').textContent='Research focus: '+books[current.id].name+' '+current.chapter+':'+selected;document.querySelectorAll('.verserow').forEach(row=>{let n=+row.dataset.verse;row.classList.toggle('selected',current.start!==null&&n>=current.start&&n<=current.end||n===selected)});}
function clearResearch(){for(const id of ['commentary-result','word-result','refs-result','lexicon-result'])$(id).replaceChildren();$('external-cross').href='https://www.openbible.info/labs/cross-references/';}
let catalog=D.approved.map(([id,name,url,desc])=>({id,name,website:url,licenseUrl:url,description:desc,approved:true}));
const approved=new Set(D.approved.map(x=>x[0]));
function isAllowed(c){return approved.has(c.id)||/creativecommons\.org\/publicdomain\/(mark|zero)\//i.test(c.licenseUrl||'')}
function fillCommentaries(){for(const key of ['commentary-select','commentary-compare']){const node=$(key),old=node.value;node.replaceChildren();if(key.endsWith('compare'))node.append(new Option('None',''));for(const c of catalog.filter(x=>isAllowed(x)))node.append(new Option(c.name,c.id));if([...node.options].some(o=>o.value===old))node.value=old;else if(key==='commentary-select'&&[...node.options].some(o=>o.value==='matthew-henry'))node.value='matthew-henry'}}
function glyph(key){
const shapes={
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
reader:'M5 3H19V21H5ZM8 8H16M8 12H16M8 16H13',
search:'M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M15 15L21 21',
play:'M5 3L21 12L5 21Z',question:'M21 11Q21 3 12 3T3 11Q3 16 6 18L5 22L11 19Q21 19 21 11M10 9C10 6 15 6 14 9L12 12M12 15V15.2',
doctrine:'M12 3V21M6 21H18M3 6H21M6 6L2 14Q6 18 10 14ZM18 6L14 14Q18 18 22 14Z',
library:'M3 4H7V20H3ZM8 4H12V20H8ZM14 5L18 4L22 19L18 20Z',
note:'M12 4H4V21H20V12M9 16L10 12L19 3L22 6L13 15Z',guitar:'M14 7L19 2L22 5L17 10M15 9C11 6 9 8 8 11C4 11 1 15 4 19C8 24 13 21 13 17C17 16 18 13 15 9ZM9 14A1.5 1.5 0 1 0 12 14A1.5 1.5 0 1 0 9 14M12 13L20 5',dashboard:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',memory:'M3 6H17V21H3ZM7 3H21V17M6 13L9 16L14 10',bookmark:'M5 3H19V21L12 16L5 21Z',
comment:'M3 4H21V17H11L6 21V17H3ZM7 9H17M7 12H14',
school:'M2 9L12 4L22 9L12 14ZM6 12V17Q12 21 18 17V12M22 9V17',
shield:'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM8 12L11 15L16 9',
list:'M3 6H4M3 12H4M3 18H4M8 6H21M8 12H21M8 18H21',
numbers:'M2 5L4 4V10M2 14Q6 12 5 15L2 19H6M9 6H21M9 12H21M9 18H21',
left:'M3 5H21M3 10H14M3 15H21M3 20H11',center:'M3 5H21M6 10H18M3 15H21M7 20H17',right:'M3 5H21M10 10H21M3 15H21M13 20H21',
indent:'M3 4H21M11 9H21M11 15H21M3 20H21M3 9L7 12L3 15',outdent:'M3 4H21M11 9H21M11 15H21M3 20H21M7 9L3 12L7 15',
clear:'M3 5H18M11 5L6 19M13 13L21 21M21 13L13 21',menu:'M3 6H21M3 12H21M3 18H21'};
let svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','symbol');svg.setAttribute('aria-hidden','true');path.setAttribute('d',shapes[key]||shapes.book);svg.append(path);return svg
}
function playLesson(id,title,label){if(!Object.hasOwn(D.publishers,id))return;const frame=el('iframe');frame.title=title;frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';frame.allowFullscreen=true;frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';
 $('movie-name').textContent=title+' · '+label;$('player').replaceChildren(frame);$('movie-source').replaceChildren(el('span',D.publishers[id]+' · '),link('Open on YouTube ↗','https://www.youtube.com/watch?v='+id));$('watch').showModal()}
function decorate(c,title,tag,url){
 const movie=D.movies[url];
 if(movie&&Object.hasOwn(D.publishers,movie[0])){
 const [id,label]=movie;
 const poster=button('',()=>{playLesson(id,title,label)},'poster');
 const img=el('img');img.alt='';img.loading='lazy';img.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';img.onerror=()=>img.remove();let caption=el('span',label);caption.prepend(glyph('play'));poster.append(img,caption);poster.ariaLabel='Play '+title+' · '+label;c.prepend(poster)
 }else{
 let k=/commentary|read in app|license review/i.test(tag+' '+title)?'comment':/discernment/i.test(tag)?'shield':/course|training|teaching/i.test(tag+' '+title)?'school':/sermon|video/i.test(tag)?'play':/question|Q&A/i.test(tag)?'question':'book';
 const tile=el('div',null,'emblem '+k);tile.append(glyph(k));c.prepend(tile)
 }
}
$('stop-video').onclick=()=>$('watch').close();$('watch').onclose=()=>$('player').replaceChildren();
function expandNav(open){$('nav').classList.toggle('expanded',open);$('more-nav').setAttribute('aria-expanded',String(open));$('more-nav').replaceChildren(glyph('menu'),open?'Close':'More')}
$('more-nav').onclick=()=>expandNav(!$('nav').classList.contains('expanded'));
function card(title,tag,desc,url,provider){const c=el('article',null,'card');c.append(el('span',tag,'tag'),el('h3',title));if(desc){const more=el('details');more.append(el('summary','What’s inside?'),el('p',desc));c.append(more)}c.append(button('☆ Save',()=>window.saveResource({title,url,tag}),'keep'));if(provider)c.append(el('p',provider,'credit'));if(url)c.append(link(/course/i.test(tag)?'Open course ↗':/video|sermon|series|Q&A/i.test(tag)?'Open teaching ↗':'Visit source ↗',url));decorate(c,title,tag,url);return c}
async function catalogLoad(){try{const data=await api('available_commentaries.json');const rows=data.commentaries.filter(c=>c.language==='eng');if(!rows.length)throw Error();catalog=rows.map(c=>({...c,approved:isAllowed(c)}));for(const row of D.approved)if(!catalog.some(c=>c.id===row[0]))catalog.push({id:row[0],name:row[1],licenseUrl:row[2],website:row[2],description:row[3],approved:true});$('catalog-status').textContent=rows.length+' English resources found in the live catalog; '+catalog.filter(c=>isAllowed(c)).length+' enabled for in-app reading (verified public-domain editions).';}catch{$('catalog-status').textContent='Live catalog unavailable; displaying the curated starter set.'}fillCommentaries();renderSources()}
fillCommentaries();catalogLoad();
async function translationsLoad(){try{const d=await api('available_translations.json');const english=d.translations.filter(t=>t.language==='eng'&&t.license?.publicDomain===true);for(const node of [$('translation'),$('compare'),$('concordance-translation')])for(const t of english){if(![...node.options].some(o=>o.value===t.id))node.append(new Option(t.englishName||t.name,t.id))}}catch{}}translationsLoad();
let resourceTab=0;
function resourcePage(i){resourceTab=i;$('source-search').value='';renderSources()}
function renderSources(){const q=$('source-search').value.toLowerCase(),match=(...s)=>s.join(' ').toLowerCase().includes(q);const tabs=resourceNames;
$('resource-tabs').replaceChildren(...tabs.map((t,i)=>button(t,()=>resourcePage(i),!q&&resourceTab===i?'primary':'secondary')));
$('catalog-area').hidden=!q&&resourceTab!==2;$('external-area').hidden=!q&&resourceTab!==3;
const featured=$('featured');featured.replaceChildren();
if(q||resourceTab===0)for(const [title,url,desc] of D.guides)if(match(title,desc))featured.append(card(title,'Teaching & study',desc,url));
if(q||resourceTab===1)for(const [title,url,source,desc,ref] of D.reviews)if(match(title,source,desc,ref)){
 const c=card(title,'Discernment · '+source,'',url);c.insertBefore(el('p',desc),c.querySelector('button'));c.append(button(ref,()=>readReference(ref)));featured.append(c)}
if(q||resourceTab===4)for(let [title,teacher,url] of D.courses)if(match(title,teacher,'BiblicalTraining.org'))featured.append(card(title,'Course',null,url,teacher+' · BiblicalTraining.org'));
featured.hidden=!featured.children.length;
const list=$('catalog-list');list.replaceChildren();for(const c of catalog.filter(c=>match(c.name,c.description,c.licenseNotes))){const a=card(c.name,isAllowed(c)?'Read in app':'External / license review pending',c.description||((c.numberOfBooks||'')+' books · '+(c.totalNumberOfChapters||'')+' chapters'),c.website||c.licenseUrl);if(c.licenseUrl)a.append(link('Edition license ↗',c.licenseUrl,'subtle'));a.dataset.book=c.id;if(isAllowed(c))a.append(button('Read here · '+refText(current),()=>{navigate('passage');$('commentary-select').value=c.id;switchPanel('commentary');readCommentary();$('research-tabs').scrollIntoView({block:'center'})}));list.append(a)}const external=$('source-list');external.replaceChildren(...D.sources.filter(x=>match(...x)).map(x=>card(x[1],x[0],x[3],x[2])));if(!list.children.length)list.append(el('p','No integrated results.'));if(!external.children.length)external.append(el('p','No external results.'));updateResources(q)}
$('source-search').addEventListener('input',renderSources);
function switchPanel(name){document.querySelectorAll('#research-tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.panel===name)});document.querySelectorAll('.research-section').forEach(p=>p.hidden=p.id!==name)}
document.querySelectorAll('#research-tabs button').forEach(b=>b.addEventListener('click',()=>switchPanel(b.dataset.panel)));
$('load-commentary').addEventListener('click',readCommentary);
async function readCommentary(){
 const id=++researchID,r={...current},v=selected,box=$('commentary-result');box.replaceChildren(el('p','Loading licensed commentary…','hint'));
 const choices=[...new Set([$('commentary-select').value,$('commentary-compare').value].filter(Boolean))];
 const result=await Promise.all(choices.map(async c=>{const meta=catalog.find(x=>x.id===c);const out=el('section',null,'comment-entry');out.append(el('h3',meta?.name||c));out.firstChild.prepend(glyph('comment'));if(!meta||!isAllowed(meta)){out.append(el('p','Resource not cleared for in-app reading.'));return out}try{const d=await api('c/'+c+'/'+r.id+'/'+r.chapter+'.simple.json');const text=chapterVerses(d),intro=d.chapter?.introduction;const matches=text.filter(x=>x.number>=(r.start||v)&&x.number<=(r.end||v));const shown=matches.length?matches:text;out.append(el('p',matches.length?'Verse or range match':'Chapter notes (no exact verse entry)','meta'));let body=el('div',null,'comm-text');if(intro)body.append(el('p',intro));for(const entry of shown)body.append(el('p',(entry.number?'Verse '+entry.number+' — ':'')+entry.text));if(!body.children.length)body.append(el('p','This chapter has no commentary entries.'));out.append(body);if(matches.length<text.length)out.append(button('Show full chapter commentary',()=>{body.replaceChildren();if(intro)body.append(el('p',intro));for(const entry of text)body.append(el('p',(entry.number?'Verse '+entry.number+' — ':'')+entry.text))}));}catch{out.append(el('p','No chapter data available, or the provider is temporarily unreachable.','hint'))}
 out.append(link('Original source / edition ↗',meta.website||meta.licenseUrl,'subtle'),el('span',' · '),link('License ↗',meta.licenseUrl||meta.website,'subtle'));return out}));
 if(id===researchID)box.replaceChildren(...result);
}
$('load-words').addEventListener('click',readWords);
async function readWords(){const id=++researchID,r={...current},v=selected,box=$('word-result');box.replaceChildren(el('p','Loading original-language text…','hint'));try{const data=await api('d/bsb-interlinear/'+r.id+'/'+r.chapter+'.json');const words=data.chapter.content.find(x=>x.verse===v)?.words||[];if(id!==researchID)return;const grid=el('div',null,'words-grid');for(const w of words){const b=button('',()=>{if(w.strongs){$('strongs').value=w.strongs;readLexicon()}},'word-chip');b.append(el('strong',w.text),el('small',w.transliteration||''),el('small',w.gloss||''),el('small',w.strongs||''));b.title=w.parsingFull||w.parsing||'';if(!w.strongs)b.disabled=true;grid.append(b)}box.replaceChildren(el('p',books[r.id].name+' '+r.chapter+':'+v,'hint'),grid,el('p','Berean interlinear tables (public domain). Click a Strong’s number for lexicon senses.','credit'));if(!words.length)box.prepend(el('p','No aligned words found.'))}catch{if(id===researchID)box.replaceChildren(el('p','Interlinear unavailable. Use STEP Bible from the Library.','hint'))}}
$('lexicon-form').addEventListener('submit',e=>{e.preventDefault();readLexicon()});
async function readLexicon(){const val=$('strongs').value.trim().toUpperCase().match(/^([GH])(\d{1,5})$/),box=$('lexicon-result');if(!val){box.textContent='Enter a Strong’s number, e.g. G3056 or H430.';return}const key=val[1]+val[2].padStart(4,'0');box.textContent='Loading '+key+'…';try{const d=await api('d/stepbible-lexicon/lexicon/'+key+'.json');box.replaceChildren(el('h3',key));for(const s of d.entry.senses||[]){box.append(el('p',[s.lemma,s.transliteration,s.gloss].filter(Boolean).join(' · ')),el('p',s.definition||''))}box.append(el('p','STEPBible.org / Tyndale House Cambridge · CC BY 4.0 · plain-text presentation via Free Use Bible API.','credit'))}catch{box.textContent='No lexicon entry available. Check the number or use STEP Bible.'}}
$('load-refs').addEventListener('click',readRefs);
async function readRefs(){const id=++researchID,r={...current},v=selected,box=$('refs-result');box.replaceChildren(el('p','Loading cross-references…','hint'));try{const d=await api('d/open-cross-ref/'+r.id+'/'+r.chapter+'.json'),refs=d.chapter.content.find(x=>x.verse===v)?.references||[];if(id!==researchID)return;const wrap=el('div',null,'ref-grid');for(const x of refs.slice(0,60)){if(!books[x.book])continue;const label=books[x.book].name+' '+x.chapter+':'+x.verse+(x.endVerse?'-'+x.endVerse:'');wrap.append(button(label,()=>readReference(label)))}box.replaceChildren(el('p',refs.length+' suggested references for verse '+v+'. Ranked by source relevance; not doctrinal proof.','hint'),wrap,el('p','OpenBible.info cross-references via Free Use Bible API; see original dataset license.','credit'));if(!refs.length)box.append(el('p','No references found.'))}catch{if(id===researchID)box.textContent='Cross-references unavailable. Use the external tool.'}}
function cls(status){return status==='Historic heresy'?'heresy':status==='Orthodox disagreement'?'dispute':status==='Unproven interpretation'?'unknown':''}
function renderViewGroup(d,filter='',q='',compact=false){const article=el('article',null,'theology');article.append(el('p',d.topic,'eyebrow'),el('h2',d.title));const refs=el('div',null,'ref-grid');for(const r of d.refs)refs.append(button(r,()=>readReference(r)));article.append(refs);const grid=el('div',null,compact?'':'view-grid');for(const [name,status,summary,passages,reason] of d.views){if(filter&&status!==filter)continue;if(q&&!([d.title,d.topic,name,status,summary,passages,reason].join(' ').toLowerCase().includes(q)))continue;const c=el('section',null,'view-card');c.append(el('span',status,'classification '+cls(status)),el('h3',name),el('p',summary),el('p','Scripture to examine: '+passages),el('p',reason,'hint'));grid.append(c)}if(!compact){const fold=el('details');fold.append(el('summary',grid.children.length+' positions · Compare views'),grid);article.append(fold)}else article.append(grid);article.append(link(d.source[0]+' ↗',d.source[1],'subtle'));return grid.children.length?article:null}
for(let topic of new Set(D.doctrine.map(d=>d.topic)))$('doctrine-topic').add(new Option(topic,topic));
$('doctrine-topic').onchange=renderDoctrine;
function renderDoctrine(){const q=$('view-search').value.toLowerCase(),filter=$('view-filter').value;const groups=D.doctrine.filter(d=>!$('doctrine-topic').value||d.topic===$('doctrine-topic').value).map(d=>renderViewGroup(d,filter,q)).filter(Boolean);$('doctrine-list').replaceChildren(...groups);limitList('doctrine-list',groups.length,'Subjects',4);if(!groups.length)$('doctrine-list').append(el('p','No matching interpretations.'))}
function renderPassageViews(){const groups=D.doctrine.filter(d=>d.refs.some(x=>{const r=parseRef(x);return r&&r.id===current.id&&r.chapter===current.chapter})).map(d=>renderViewGroup(d,'','',true)).filter(Boolean);$('passage-views').replaceChildren(...groups);if(!groups.length)$('passage-views').append(el('p','No reviewed interpretation card has been linked to this chapter yet. Explore the full theological map.','hint'))}
$('view-search').addEventListener('input',renderDoctrine);$('view-filter').addEventListener('change',renderDoctrine);
function selectTopics(id){$(id).append(new Option('All topics',''),...D.topics.map(t=>new Option(t,t)))}
selectTopics('media-topic');selectTopics('question-topic');
function renderMedia(){const q=$('media-search').value.toLowerCase(),topic=$('media-topic').value,type=$('media-type').value;const items=D.media.filter(x=>(!topic||topic===x[0])&&(!type||type===x[1])&&x.join(' ').toLowerCase().includes(q));$('media-list').replaceChildren(...items.map(x=>card(x[3],x[1]+' · '+x[0],x[5],x[4],x[2])));limitList('media-list',items.length,'Lessons');if(!items.length)$('media-list').append(el('p','No matching resources. Try another topic.'))}
for(const id of ['media-search','media-topic','media-type'])$(id).addEventListener(id.endsWith('search')?'input':'change',renderMedia);
function questionLesson([kind,speaker,title,url]){
 const row=el('section',null,'question-lesson'),video=kind==='Video';
 const heading=el('div',video?D.publishers[url.split('v=')[1]]:kind+' · '+speaker,'lesson-type');heading.prepend(glyph(video?'play':'book'));
 row.append(heading);
 if(video){
  const id=new URL(url).searchParams.get('v');
  const watch=button('',()=>playLesson(id,title,speaker),'lesson-preview');
  const image=el('img');image.alt='';image.loading='lazy';image.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';image.onerror=()=>image.remove();
  watch.append(image,el('span','▶ Play here'));watch.ariaLabel='Play '+title+' by '+speaker;row.append(watch)
 }
 row.append(el('strong',title));
 const actions=el('div',null,'lesson-actions');
 const keep=button('☆ Save',()=>window.saveResource({title:title+' · '+speaker,tag:kind,url}),'keep');
 keep.ariaLabel='Save '+title;
 actions.append(link(video?'YouTube ↗':kind==='Panel'?'Open discussion ↗':'Open sermon ↗',url),keep);
 row.append(actions);return row
}
const videoSources=['Got Questions','BibleProject','Voddie Baucham','Mike Winger'];
const channelRail=el('div',null,'video-sources');
const tidyQuery=str=>str.toLowerCase().replace(/\.org\b/g,'').replace(/\s+/g,'');
for(const name of ['All videos',...videoSources]){
 const b=button(name,()=>{
  $('question-search').value=name==='All videos'?'':name;
  $('question-topic').selectedIndex=0;renderQuestions()
 },'secondary');
 channelRail.append(b)
}
$('questions').querySelector('.filters').before(channelRail);
const official=el('div',null,'official-videos');
official.append(link('GotQuestions.org videos ↗','https://www.youtube.com/@gotquestions/videos'),link('BibleProject video library ↗','https://bibleproject.com/videos/'));
$('questions').append(official);
function renderQuestions(){
 const q=tidyQuery($('question-search').value),topic=$('question-topic').value;
 const matches=item=>tidyQuery(item.slice(0,3).join(' ')).includes(q);
 [...channelRail.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i?tidyQuery(b.textContent)===q:!q)));
 const list=D.questions.filter(x=>(!topic||topic===x[0])&&(tidyQuery(x.slice(0,3).join(' ')).includes(q)||(D.questionMedia[x[1]]||[]).some(matches)));
 $('question-list').replaceChildren(...list.map(([t,title,r,desc,view])=>{
  const media=D.questionMedia[title]||[],c=el('article',null,'card');
  const videos=media.filter(x=>x[0]==='Video'&&Object.hasOwn(D.publishers,x[3].split('v=')[1]));
  const sermons=media.filter(x=>x[0]!=='Video');
  const top=el('div',null,'lesson-actions'),save=button('☆ Save question',()=>window.saveResource({title,tag:t}),'keep');
  top.append(el('span',t,'tag'),save);c.append(top,el('h3',title));
  if(videos.length){
   const pick=el('select'),box=el('div',null,'video-answer');
   pick.ariaLabel='Video for '+title;
   videos.forEach((v,i)=>pick.add(new Option(v[1]+' · '+v[2],i)));
   pick.selectedIndex=Math.max(0,videos.findIndex(matches));
   const show=()=>box.replaceChildren(questionLesson(videos[pick.selectedIndex]));
   pick.onchange=show;show();
   const label=el('label','Choose a video ('+videos.length+')','video-pick');
   label.append(pick);c.append(label,box)
  }
  const study=el('div',null,'lesson-actions');
  study.append(button('Study '+r,()=>readReference(r),'primary'));
  if(view)study.append(button('Compare views',()=>{$('doctrine-topic').value='';$('view-search').value=view;$('view-filter').value='';renderDoctrine();navigate('doctrine')}));
  c.append(study);
  if(sermons.length){
   const more=el('details',null,'extra-lesson');more.open=!!q&&sermons.some(matches);
   more.append(el('summary',sermons.length>1?'Sermons & discussion':'Sermon · '+sermons[0][1]),...sermons.map(questionLesson));c.append(more)
  }
  return c
 }));
 limitList('question-list',list.length,'Questions');
 if(!list.length)$('question-list').append(el('p','No matches. Try a shorter phrase or reset the topic.'))
}
for(const id of ['question-search','question-topic'])$(id).addEventListener(id.endsWith('search')?'input':'change',renderQuestions);
const noteKey='threshold-study-notes-v1';let notes=[];try{notes=JSON.parse(localStorage.getItem(noteKey)||'[]');if(!Array.isArray(notes))notes=[]}catch{}
function storeNotes(){try{localStorage.setItem(noteKey,JSON.stringify(notes));$('note-status').textContent='Saved on this device.'}catch{$('note-status').textContent='Browser storage unavailable; export notes before leaving.'}}
function renderNotes(){$('note-list').replaceChildren(...notes.map(n=>{const article=el('article',null,'note');article.append(el('h3',n.ref||'Untitled'),el('p',n.body),el('p',n.date,'hint'),button('Delete',()=>{notes=notes.filter(x=>x.id!==n.id);storeNotes();renderNotes()}));if(parseRef(n.ref||''))article.append(button('Open passage',()=>readReference(n.ref)));return article}));if(!notes.length)$('note-list').append(el('p','No notes saved yet.','hint'))}
$('note-form').addEventListener('submit',e=>{e.preventDefault();const ref=$('note-ref').value.trim(),body=$('note-body').value.trim();if(!body)return;notes.unshift({id:crypto.randomUUID(),ref,body,date:new Date().toLocaleString()});storeNotes();renderNotes();$('note-body').value=''});

$('export').addEventListener('click',()=>{const text=notes.map(n=>'# '+n.ref+'\n'+n.date+'\n\n'+n.body).join('\n\n---\n\n');const url=URL.createObjectURL(new Blob([text],{type:'text/markdown'})),a=document.createElement('a');a.href=url;a.download='threshold-notebook.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
// Keep navigation by learning goal consistent across the four sections.
const paths=[
 ['teaching','Watch & learn','play','Choose a lesson','Filter by topic or format. Play a preview here or follow the link to the full teaching.'],
 ['questions','Ask a question','question','Explore a Bible question','Choose a teacher or channel to see their videos first. Use the menu on each question to switch videos.'],
 ['doctrine','Compare beliefs','doctrine','Compare interpretations','Choose a subject and expand “Compare views” to see the claims and supporting passages.'],
 ['sources','Find resources','library','Find a study resource','Pick a collection or search all resources. Links marked ↗ open another website.']
];
for(const [id,label,icon,title,desc] of paths){
 const page=$(id),head=page.querySelector('.pagehead'),rail=el('div',null,'learn-rail');
 for(const [target,name,key] of paths){
  const b=button(name,()=>navigate(target),'learn-path');b.prepend(glyph(key));b.setAttribute('aria-pressed',String(id===target));rail.append(b)
 }
 head.querySelector('h1').textContent=title;head.querySelector('.eyebrow').textContent='Learning library';
 head.after(rail);rail.after(el('p',desc,'learn-help'));
 const filters=page.querySelector('.filters');
 const clear=button('Reset',()=>{
  for(const item of filters.querySelectorAll('input,select'))if(item.tagName==='SELECT')item.selectedIndex=0;else item.value='';
  ({teaching:renderMedia,questions:renderQuestions,doctrine:renderDoctrine,sources:renderSources})[id]()
 });
 filters.append(clear)
}
function limitList(id,count,label,limit=6){
 const list=$(id);
 $(id+'-count')?.remove();$(id+'-next')?.remove();
 if(!count)return;
 const info=el('p','','list-info');info.id=id+'-count';list.before(info);
 let visible=limit;
 const more=button('Show more',()=>{visible+=limit;update()});more.id=id+'-next';list.after(more);
 function update(){
  [...list.children].forEach((item,i)=>item.hidden=i>=visible);
  info.textContent=label+' · '+Math.min(visible,count)+' of '+count;
  more.hidden=visible>=count;more.textContent='Show '+Math.min(limit,Math.max(0,count-visible))+' more'
 }
 update()
}
const resourceNames=['Study websites','Evaluate teaching','Commentaries','Reference tools','Free courses'];
const resourceHints=['Browse starting points for Bible study.','Review specific claims and compare them with the cited verses.','Choose a commentary to study '+refText(current)+'. Editions marked external open off site.','Find dictionaries, language tools and outside reference sites.','Choose a BiblicalTraining.org course to follow at your own pace.'];
const explain=el('p','','resource-context');$('resource-tabs').after(explain);
$('source-search').placeholder='Search all collections…';
function updateResources(q){
 const area=$('catalog-area'),external=$('external-area'),n=$('featured').children.length;
 if(q){
  area.hidden=!$('catalog-list').querySelector('article');external.hidden=!$('source-list').querySelector('article');
  explain.textContent=!n&&area.hidden&&external.hidden?'Nothing matched. Reset to browse collections.':'Results across all collections. Choose a collection to clear the search.'
 }else explain.textContent=resourceTab===2?'Choose a commentary for '+refText(current)+'. “Read here” opens it beside your passage.':resourceHints[resourceTab];
 limitList('featured',n,q?'Matches':resourceNames[resourceTab]);
 limitList('catalog-list',$('catalog-list').querySelectorAll('article').length,'Commentaries');
 limitList('source-list',$('source-list').querySelectorAll('article').length,'Tools and links')
}

renderMedia();renderQuestions();renderDoctrine();renderSources();renderNotes();
const divisions=['Pentateuch','Historical Books','Poetry & Wisdom','Major Prophets','Minor Prophets','Gospels','History · Acts','Pauline Letters','General Letters & Hebrews','Apocalyptic Literature'];
let shelfFilter=-1,testament=0;
[...$('testaments').children].forEach((b,i)=>b.onclick=()=>{shelfFilter=-1;testament=i;[...$('testaments').children].forEach((x,j)=>x.className=i===j?'primary':'secondary');showBooks()});
function showBooks(){
 $('book-index').hidden=false;$('chapter-index').hidden=true;
 const q=normalize($('book-find').value),holder=$('book-groups');holder.replaceChildren();
 for(const [title,rows] of [['Old Testament',bookRows.slice(0,39)],['New Testament',bookRows.slice(39)]]){
 if(testament&&title!==(testament===1?'Old Testament':'New Testament'))continue;const group=el('div',null,'books-grid'),key=el('div',null,'book-key'),start=title==='Old Testament'?0:5;
 for(let k=start;k<start+5;k++){let b=button(divisions[k],()=>{shelfFilter=shelfFilter===k?-1:k;showBooks()},'key-item');b.dataset.shelf=k;b.setAttribute('aria-pressed',String(k===shelfFilter));key.append(b)}
 
 holder.append(el('h2',title),key);
 for(const [id,name,max] of rows){
 if(q&&!normalize(name).includes(q)&&aliases.get(q)!==id)continue;
 const b=button(name,()=>showChapters(id),'volume');b.dataset.shelf=[4,16,21,26,38,42,43,56,64,65].findIndex(i=>bookRows.findIndex(x=>x[0]===id)<=i);if(shelfFilter>=start&&shelfFilter<start+5&&+b.dataset.shelf!==shelfFilter)continue;b.append(el('small',max+' '+(max===1?'chapter':'chapters')));group.append(b)}
 if(group.childElementCount)holder.append(group);else holder.append(el('p','No matching books here.'))
 }
 
}
function showChapters(id){
 const {name,max}=books[id];$('book-index').hidden=true;$('chapter-index').hidden=false;$('chosen-book').textContent=name;
 const grid=$('chapter-grid');grid.replaceChildren();
 for(let i=1;i<=max;i++){const b=button(String(i),()=>readReference(name+' '+i),'volume');b.setAttribute('aria-label',name+' '+i);if(current.id===id&&current.chapter===i)b.setAttribute('aria-current','true');grid.append(b)}
 window.scrollTo(0,0);$('chosen-book').focus({preventScroll:true})
}
function versionLinks(){for(let v of ['esv','niv'])$(v).href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(refText(current))+'&version='+v.toUpperCase()}
function syncBible(){versionLinks();window.renderTimeline?.();
 const {name,max}=books[current.id];$('read-book').value=current.id;
 $('read-chapter').replaceChildren(...Array.from({length:max},(_,i)=>new Option(i+1,i+1)));$('read-chapter').value=current.chapter;
 $('resume-reading').textContent='Read '+name+' '+current.chapter+' →';
 $('back-ch').disabled=current.id==='GEN'&&current.chapter===1;$('forward-ch').disabled=current.id==='REV'&&current.chapter===22
}
for(const [id,name] of bookRows)$('read-book').add(new Option(name,id));
$('read-book').onchange=()=>readReference(books[$('read-book').value].name+' 1');
$('read-chapter').onchange=()=>readReference(books[current.id].name+' '+$('read-chapter').value);
$('book-find').oninput=()=>{shelfFilter=-1;showBooks()};
$('browse-all').onclick=()=>{$('book-find').value='';navigate('bible')};
$('all-books').onclick=()=>{$('book-find').value='';showBooks();window.scrollTo(0,0)};
$('resume-reading').onclick=()=>navigate('passage');
$('back-ch').onclick=()=>chapterMove(-1);$('forward-ch').onclick=()=>chapterMove(1);
function theme(dark){document.documentElement.classList.toggle('night',dark);$('theme').textContent=dark?'☀ Light':'☾ Dark';$('theme').setAttribute('aria-pressed',String(dark))}
let preference;try{preference=localStorage.getItem('threshold-theme')}catch{}
theme(preference?preference==='dark':matchMedia('(prefers-color-scheme: dark)').matches);
$('theme').onclick=()=>{const dark=!document.documentElement.classList.contains('night');theme(dark);try{localStorage.setItem('threshold-theme',dark?'dark':'light')}catch{}};
document.querySelectorAll('#nav [data-page]').forEach((b,i)=>{b.prepend(glyph(['book','reader','search','play','question','doctrine','library','note','bookmark','memory','dashboard','guitar'][i]));b.addEventListener('click',()=>expandNav(false))});expandNav(false);
document.querySelectorAll('#research-tabs button').forEach((b,i)=>b.prepend(glyph(['comment','book','library','doctrine'][i])));
const initial=new URLSearchParams(location.search).get('ref');if(initial&&parseRef(initial)){current=parseRef(initial);selected=current.start||1;$('reference').value=refText(current)}const requested=location.hash.slice(1);if(pageNames.includes(requested)&&requested!=='passage')navigate(requested);else if(!initial&&!requested)navigate('bible');loadPassage();

let concordanceMatches=[],concordanceShown=0,searchID=0;
function normalizedWords(text){return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function showConcordance(){const next=concordanceMatches.slice(concordanceShown,concordanceShown+50);for(const m of next){const article=el('article',null,'note');article.append(button(m.ref,()=>readReference(m.ref),'script-link'),el('p',m.text));$('concordance-result').append(article)}concordanceShown+=next.length;$('concordance-more').hidden=concordanceShown>=concordanceMatches.length}
$('concordance-more').addEventListener('click',showConcordance);
$('concordance-form').addEventListener('submit',async e=>{e.preventDefault();const token=++searchID,needle=normalizedWords($('concordance-query').value),version=$('concordance-translation').value,scope=$('concordance-scope').value,mode=$('concordance-mode').value;if(!needle){$('concordance-status').textContent='Enter words to search.';return}
 $('concordance-status').textContent='Loading complete Bible and searching verses…';$('concordance-result').replaceChildren();$('concordance-more').hidden=true;
 try{const data=await api(version+'/complete.simple.json');if(token!==searchID)return;const matches=[];let verses=0;for(const b of data.books||[]){const bi=bookRows.findIndex(x=>x[0]===b.id);if(bi<0||scope==='OT'&&bi>=39||scope==='NT'&&bi<39)continue;for(const item of b.chapters||[]){const c=item.chapter;for(const v of c?.content||[]){if(v.type!=='verse'||typeof v.text!=='string')continue;verses++;const hay=' '+normalizedWords(v.text)+' ';const match=mode==='terms'?needle.split(' ').every(w=>hay.includes(' '+w+' ')):hay.includes(' '+needle+' ');if(match)matches.push({ref:books[b.id].name+' '+c.number+':'+v.number,text:v.text})}}}if(!verses)throw Error('No corpus');concordanceMatches=matches;concordanceShown=0;$('concordance-status').textContent=matches.length.toLocaleString()+' matching verses across '+verses.toLocaleString()+' searched verses · '+$('concordance-translation').selectedOptions[0].textContent+'.';showConcordance();if(!matches.length)$('concordance-result').append(el('p','No matches. Try a shorter phrase or alternate translation.'))}catch{if(token===searchID)$('concordance-status').textContent='The full Bible could not be downloaded. Try again when connected, or use an external concordance.'}
});
