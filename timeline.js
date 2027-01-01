'use strict';
// Each row describes a narrative setting, not necessarily a date of composition.
// Book(s), last chapter, section, horizon, related context, parallel, caution, source.
(()=>{
const sources={
 joel:['NET notes on Joel 1:1','https://classic.net.bible.org/passage.php?passage=Joe+1%3A1'],
 assyria:['British Museum · Lachish, p. 27','https://www.britishmuseum.org/sites/default/files/2019-09/Arab_World_Resource_Web.pdf#page=27'],
 exile:['Jerusalem and the laments','https://bible.usccb.org/bible/lamentations/0'],
 persia:['British Museum · Cyrus Cylinder, p. 7','https://www.britishmuseum.org/sites/default/files/2019-11/Persia_Greece_final%20worksheets_self-directed.pdf#page=7'],
 psalm:['Psalms and their headings','https://bible.usccb.org/bible/psalms/0'],
 daniel:['Daniel · historical setting','https://bible.usccb.org/bible/daniel/0'],
 rome:['Luke 3 · historical notes','https://bible.usccb.org/bible/luke/3'],
 paul:['Acts 18 · Gallio','https://bible.usccb.org/bible/acts/18'],
 patmos:['Revelation · introduction','https://bible.usccb.org/bible/revelation/0']
};
const spans=`
GEN|11|Beginnings|Primeval narrative|Creation, the flood and the nations lead into the story of Abraham.|Genesis 11|The narrative does not supply a secure synchronism with a dated world empire.
GEN|36|The patriarchs|Ancestral narratives|Families travel between Mesopotamia, Canaan and Egypt. City rulers make alliances and go to war.|Genesis 14|No secure identification of these rulers fixes a calendar date.
GEN|50|Joseph and his family|Egypt and Canaan|Egypt stores grain while famine brings families from Canaan to buy food.|Genesis 41|Genesis does not name the pharaoh. Proposed dynasties remain uncertain.
EXO|15|Leaving Egypt|Exodus narrative|Pharaoh’s building projects and the Israelites’ forced labor frame the departure.|Exodus 1|The identity of the pharaoh and the date are debated.
EXO LEV NUM DEU|99|Sinai and the wilderness|Before settlement in Canaan|Egypt lies behind the travelers. Edom and Moab are among the kingdoms on the route.|Numbers 20|This is a sequence within the biblical narrative.
JOS JDG RUT|99|Settlement and the judges|Before Israel’s monarchy|Local conflicts involve Moab, Midian and the Philistines. Ruth follows a family crossing the border into Moab.|Judges 3|Ruth 1 places the story in the days of the judges without naming a particular judge.
1SA|15|Samuel and Saul|Early monarchy|Pressure from the Philistines accompanies the move from judges to a king.|1 Samuel 13|The sequence is clearer than precise years.
1CH|9|Family records|Across generations|Genealogies connect Israel’s ancestors with communities returning from exile.|1 Chronicles 9|These lists span many centuries.
1SA 2SA 1CH|99|David and the kingdom|Around 1000 BC|Philistine cities compete for territory while Tyre supplies materials for David’s house.|2 Samuel 5|This is a broad period, not an exact year for the chapter.
1KI|11|Solomon’s reign|10th century BC|Tyre supplies timber and craftsmen for construction in Jerusalem.|1 Kings 5|The narrative links royal building to regional trade.
2CH|9|Solomon’s reign|10th century BC|Tyre and Jerusalem cooperate on temple construction.|2 Chronicles 2|Compare the account in 1 Kings 5.
1KI 2CH|28|Divided kingdoms|After Solomon|Israel in the north and Judah in the south have separate kings. Egypt campaigns against Jerusalem under Shishak.|1 Kings 14|The two kingdoms’ reigns overlap. This is an era marker.
2KI|16|Israel and Judah|9th–8th centuries BC|Aram threatens Israel. Assyria later intervenes in regional struggles.|2 Kings 16|The chapters cover several generations.
ISA|39|Judah under pressure|8th century BC|Assyria attacks Lachish in 701 BC. Jerusalem faces Sennacherib’s demands.|2 Kings 18|This campaign is a landmark for the period, not the date of every oracle.|assyria
JON|4|Jonah and Nineveh|Assyrian era|Nineveh is an Assyrian city. A prophet named Jonah appears during the reign of Jeroboam II.|2 Kings 14:25|The setting of the story and its composition are separate questions.
HOS AMO MIC 2KI|20|Assyria and its neighbors|8th century BC|Assyria takes Samaria and later attacks fortified towns in Judah. The Lachish campaign falls in 701 BC.|2 Kings 17|The campaign marks a point in this era, not the date of every passage.|assyria
NAM HAB ZEP|99|From Assyria to Babylon|Late 7th century BC|Nineveh faces collapse. Babylon emerges as a new threat to Judah.|2 Kings 23|Each prophet has a distinct setting. Habakkuk’s precise date is uncertain.
2KI 2CH JER LAM EZK OBA|99|Jerusalem and Babylon|Late 7th–6th centuries BC|Babylon deports Judeans and destroys Jerusalem’s temple around 587/586 BC. Communities in exile live beside Babylonian waterways.|2 Kings 25|Some texts anticipate the fall and others look back. Obadiah’s connection to this destruction is debated.|exile
DAN|99|Babylonian and Persian courts|6th century BC narrative|Babylon gives way to Persian rule. Daniel’s visions look beyond the court stories.|Daniel 5|Many scholars connect later visions with Antiochus IV in the 2nd century BC. Interpreters disagree about composition and fulfillment.|daniel
ISA EZR NEH EST HAG ZEC MAL|99|Exile and restoration|6th–5th centuries BC horizon|Cyrus takes Babylon. Persian rulers govern a territory that includes Judah, where returning families rebuild.|Ezra 1|Isaiah looks toward restoration. The Persian court stories and successive rebuilding projects occur at different points in this period.|persia
JOL|1|A harvest lost|Date disputed|Locusts devastate crops and disrupt grain and drink offerings. Priests call the community to fast.|Joel 1:13-14|An early date places this crisis in the divided monarchy. A later date puts it after the exile, when Judah lived under Persian rule.|joel
JOL|99|The day of the Lord|Date disputed|Joel describes a devastated harvest, disrupted offerings and a call to gather in Judah. No reigning king is named.|Joel 1|An early setting would place Joel in the divided monarchy. A later setting could place him in a restored temple community under Persia. Neither date identifies the force in Joel 2.|joel
JOB|99|Job in Uz|Undated wisdom narrative|The opening describes herds, caravan routes and raids by Sabeans and Chaldeans.|Job 1|An ancestral family setting does not establish the author’s date.
PSA|99|Songs of Israel|Multiple periods|Some psalms recall the monarchy. Others remember life in exile or return to Zion.|Psalm 126|A heading may suggest a setting without securely dating the poem.|psalm
PSA|150|Songs of Israel|Multiple periods|Temple worship and memories of exile appear side by side in this collection.|Psalm 137|A shared collection does not mean every song was written in the same period.|psalm
PRO ECC SNG|99|Wisdom and poetry|Israel’s royal traditions|Solomon’s court is associated with proverbs, songs and international exchanges of wisdom.|1 Kings 4|A royal association does not establish when the whole work was compiled.
MAT LUK|2|Jesus’ birth and childhood|Roman rule|The birth accounts refer to Herod’s dynasty and the administration of Augustus.|Matthew 2|The census and the precise birth year are debated.
JHN|1|The Word and John’s witness|Opening of Jesus’ ministry|John’s prologue reaches back to creation. The narrative then turns to John the Baptist. Luke places his public work under Tiberius, Pilate and Herod Antipas.|Luke 3|The late AD 20s is an approximate setting for the Baptist’s ministry, not a date for the prologue.|rome
MAT|25|Teaching and travel|Late AD 20s–early 30s|Rome governs Judea through Pilate while Herod Antipas rules Galilee.|Luke 3|Gospel writers arrange some material differently.|rome
MRK|13|Jesus’ ministry|Late AD 20s–early 30s|Galilee is under Herod Antipas. Pilate governs Judea for Rome.|Luke 3|This dates the setting broadly, not the writing of the Gospel.|rome
LUK|21|Jesus’ ministry|Late AD 20s–early 30s|Luke identifies Tiberius as emperor and names different rulers in Judea and Galilee.|Luke 3|The year of each episode is not always recoverable.|rome
JHN|11|Signs and public ministry|Late AD 20s–early 30s|Jerusalem’s festivals draw travelers from across the region under Roman rule.|John 7|The sequence of festivals provides clues, not an exact calendar.|rome
MAT MRK LUK JHN|99|Jerusalem and the resurrection|Around AD 30|Roman officials and Jerusalem’s priestly leadership exercise different kinds of authority. Passover brings pilgrims into the city.|John 18|The precise year of the crucifixion is debated.|rome
ACT|12|The Jerusalem church|AD 30s–40s|The movement spreads from Jerusalem to Antioch. Acts describes a famine under Claudius and relief sent to Judea.|Acts 11|The famine is a regional milestone within this span.
ACT|28|Paul’s journeys|AD 40s–early 60s|Corinth is a Roman provincial center. Gallio’s term as proconsul around AD 51–52 helps anchor Paul’s travels.|Acts 18|Not every journey can be assigned an exact year.|paul
ROM 1CO 2CO GAL PHP EPH COL 1TH 2TH 1TI 2TI TIT PHM|99|Paul and the churches|First-century Roman world|Roads, ports and synagogues connect the communities. Paul works in Corinth during Gallio’s term around AD 51–52.|Acts 18|This anchors Paul’s ministry. The date, place and authorship of individual letters are debated to different degrees.|paul
HEB JAS 1PE 2PE 1JN 2JN 3JN JUD|99|Early Christian communities|First-century background|Communities across the eastern Roman provinces exchange letters, receive travelers and debate teaching.|1 Peter 1|These letters address different audiences. Their exact dates and relationship to the events of AD 70 are uncertain.
REV|99|John and the seven churches|Roman Asia|John addresses seven real communities in the Roman province of Asia from Patmos.|Revelation 1|A late first-century date under Domitian is common. Some favor an earlier setting under Nero. Neither fixes a calendar for the visions.|patmos
`.trim().split('\n').map(line=>line.split('|'));
// Calendar charts use signed years. Narrative charts use ordered scenes.
// Milestones: position, label, passage. Bars: start, end, name, role, passage.
// A question mark denotes an alternative setting, not a ministry duration.
const charts=[
 ['Beginnings',0,6,'story',
 [[.3,'Creation','Genesis 1'],[1.8,'Flood','Genesis 7'],[3.2,'Babel','Genesis 11'],[4.5,'Abram leaves','Genesis 12'],[5.7,'Joseph in Egypt','Genesis 39']],
 [[0,1.1,'Adam & Eve','people','Genesis 2'],[1.4,2.6,'Noah','people','Genesis 6'],[3.9,5.15,'Abraham','people','Genesis 12'],[4.7,5.45,'Isaac','people','Genesis 21'],[5,5.94,'Jacob','people','Genesis 25'],[5.55,6,'Joseph','people','Genesis 37']]],
 ['Exodus & settlement',0,6,'story',
 [[.3,'Exodus','Exodus 12'],[1.5,'Sinai','Exodus 19'],[2.8,'Plains of Moab','Numbers 22'],[4.1,'Jordan crossed','Joshua 3'],[5.5,'Judges','Judges 2']],
 [[0,3.65,'Moses','prophet','Deuteronomy 34'],[0,2.6,'Aaron','people','Numbers 20'],[.2,2.45,'Miriam','prophet','Exodus 15:20'],[1,4.9,'Joshua','people','Exodus 17'],[5.05,6,'Local judges','ruler','Judges 2'],[5.27,5.8,'Deborah','prophet','Judges 4']]],
 ['Israel’s first kings',0,6,'story',
 [[.45,'Saul anointed','1 Samuel 10'],[1.95,'David anointed','1 Samuel 16'],[3.2,'Jerusalem taken','2 Samuel 5'],[4.55,'Temple built','1 Kings 6'],[5.85,'Kingdom splits','1 Kings 12']],
 [[0,2.35,'Samuel','prophet','1 Samuel 3'],[.45,2.75,'Saul','ruler','1 Samuel 10'],[2.8,4.1,'David','ruler','2 Samuel 5'],[3.35,4.25,'Nathan','prophet','2 Samuel 7'],[4.1,5.85,'Solomon','ruler','1 Kings 1'],[5.15,6,'Ahijah','prophet','1 Kings 11']]],
 ['Two kingdoms',0,6,'story',
 [[.15,'Kingdom splits','1 Kings 12'],[1.5,'Ahab reigns','1 Kings 16'],[2.45,'Mount Carmel','1 Kings 18'],[3.5,'Elijah taken up','2 Kings 2'],[4.6,'Jehu anointed','2 Kings 9'],[5.8,'Elisha dies','2 Kings 13']],
 [[0,1,'Jeroboam I','ruler','1 Kings 12'],[0,.8,'Rehoboam','ruler','1 Kings 14'],[1.5,3,'Ahab','ruler','1 Kings 16'],[1.85,3.5,'Elijah','prophet','1 Kings 17'],[2.7,5.8,'Elisha','prophet','1 Kings 19'],[4.6,5.4,'Jehu','ruler','2 Kings 10']]],
 ['Assyria & the prophets',-790,-680,'BC',
 [[-760,'Amos preaches','Amos 1'],[-740,'Isaiah’s call','Isaiah 6'],[-722,'Samaria falls','2 Kings 17'],[-701,'Lachish attacked','2 Kings 18']],
 [[-780,-750,'Jonah','prophet','Jonah 1'],[-760,-755,'Amos','prophet','Amos 1'],[-755,-710,'Hosea','prophet','Hosea 1'],[-739,-700,'Isaiah','prophet','Isaiah 1'],[-735,-700,'Micah','prophet','Micah 1'],[-715,-687,'Hezekiah','ruler','2 Kings 18']]],
 ['Judah & Babylon',-670,-530,'BC',
 [[-627,'Jeremiah’s call','Jeremiah 1'],[-612,'Nineveh falls','Nahum 2'],[-597,'Deportation','2 Kings 24'],[-587,'Jerusalem falls','2 Kings 25'],[-539,'Babylon falls','Daniel 5']],
 [[-660,-630,'Nahum','prophet','Nahum 1'],[-640,-625,'Zephaniah','prophet','Zephaniah 1'],[-640,-609,'Josiah','ruler','2 Kings 22'],[-627,-580,'Jeremiah','prophet','Jeremiah 1'],[-609,-605,'Habakkuk','prophet','Habakkuk 1'],[-605,-536,'Daniel · story','people','Daniel 1'],[-593,-571,'Ezekiel','prophet','Ezekiel 1'],[-586,-580,'Obadiah?','possible','Obadiah 1']]],
 ['Return & rebuilding',-550,-410,'BC',
 [[-538,'Return permitted','Ezra 1'],[-520,'Work resumes','Ezra 5'],[-515,'Temple rebuilt','Ezra 6'],[-445,'Walls repaired','Nehemiah 6']],
 [[-522,-486,'Darius I','ruler','Ezra 6'],[-520,-520,'Haggai','prophet','Haggai 1'],[-520,-518,'Zechariah · dated visions','prophet','Zechariah 1'],[-486,-465,'Xerxes I','ruler','Esther 1'],[-465,-424,'Artaxerxes I','ruler','Nehemiah 2'],[-430,-420,'Malachi?','possible','Malachi 1']]],
 ['Joel · competing dates',-900,-300,'BC',
 [[-722,'Samaria falls','2 Kings 17'],[-587,'Temple destroyed','2 Kings 25'],[-538,'Cyrus permits return','Ezra 1'],[-515,'Temple rebuilt','Ezra 6']],
 [[-900,-800,'Joel · early?','possible','Joel 1'],[-739,-700,'Isaiah','prophet','Isaiah 1'],[-627,-580,'Jeremiah','prophet','Jeremiah 1'],[-620,-580,'Joel · near exile?','possible','Joel 2'],[-593,-571,'Ezekiel','prophet','Ezekiel 1'],[-520,-520,'Haggai','prophet','Haggai 1'],[-520,-330,'Joel · late?','possible','Joel 2']]],
 ['Jesus’ early years',0,6,'story',
 [[.5,'John’s birth','Luke 1'],[1.7,'Bethlehem','Luke 2'],[3,'Flight to Egypt','Matthew 2'],[4.4,'Nazareth','Matthew 2:23'],[5.7,'Temple visit','Luke 2:41']],
 [[0,3.6,'Herod the Great','ruler','Matthew 2'],[0,6,'Augustus','ruler','Luke 2'],[0,6,'Mary & Joseph','people','Luke 2'],[1.85,2.6,'Anna & Simeon','people','Luke 2:25']]],
 ['Jesus’ public ministry',24,38,'AD',
 [[28,'John baptizes','Luke 3'],[30,'Cross & resurrection','John 20'],[36,'End of Pilate’s term','John 18']],
 [[24,37,'Tiberius ←','ruler','Luke 3'],[24,38,'Herod Antipas ↔','ruler','Luke 3'],[26,36,'Pontius Pilate','ruler','Luke 3'],[28,30,'John the Baptist','prophet','John 1'],[28,30,'Jesus · ministry','people','Mark 1'],[30,38,'Jerusalem church →','people','Acts 2']]],
 ['Acts & the early churches',28,68,'AD',
 [[30,'Pentecost','Acts 2'],[44,'Agrippa I dies','Acts 12'],[51,'Gallio in Corinth','Acts 18'],[57,'Paul arrested','Acts 21'],[60,'Paul in Rome','Acts 28']],
 [[30,44,'Peter · early Acts','people','Acts 3'],[41,54,'Claudius','ruler','Acts 11'],[46,49,'First missionary journey','people','Acts 13'],[49,52,'Second journey','people','Acts 16'],[52,57,'Third journey','people','Acts 19'],[54,68,'Nero','ruler','Acts 25'],[60,62,'Paul in Rome','people','Acts 28']]],
 ['Revelation & Rome',50,100,'AD',
 [[60,'Paul in Rome','Acts 28'],[70,'Temple destroyed','Luke 21'],[81,'Domitian rules','Revelation 1']],
 [[54,68,'Nero','ruler','Revelation 1'],[64,68,'Revelation · early?','possible','Revelation 1'],[69,79,'Vespasian','ruler','Luke 21'],[79,81,'Titus','ruler','Luke 21'],[81,96,'Domitian','ruler','Revelation 1'],[90,96,'Revelation · late?','possible','Revelation 1']]]
];
charts.push(
 ['Job’s story',0,6,'story',
 [[.4,'Losses','Job 1'],[1.6,'Friends arrive','Job 2'],[3.2,'Elihu speaks','Job 32'],[4.6,'God answers','Job 38'],[5.8,'Restoration','Job 42']],
 [[0,6,'Job','people','Job 1'],[1.6,3.1,'Eliphaz, Bildad & Zophar','people','Job 2'],[3.2,4.5,'Elihu','people','Job 32']]],
 ['Psalms · historical echoes',0,6,'story',
 [[.4,'Exodus','Psalm 114'],[1.7,'David flees','Psalm 3'],[3.1,'Temple fallen','Psalm 74'],[4.5,'Babylon','Psalm 137'],[5.7,'Return','Psalm 126']],
 [[0,1,'Moses & Aaron','people','Psalm 77'],[1.5,2.7,'David','ruler','Psalm 51'],[3,4.9,'Exiles','people','Psalm 137'],[5,6,'Return to Zion','people','Psalm 126']]]
);
function eraFor(id,c){
 if(id==='GEN')return 0;
 if(['EXO','LEV','NUM','DEU','JOS','JDG','RUT'].includes(id))return 1;
 if(id==='JOB')return 12;
 if(id==='PSA')return 13;
 if(['1SA','2SA','1CH','PRO','SNG','ECC'].includes(id))return 2;
 if(id==='1KI')return c<=11?2:3;
 if(id==='2CH')return c<=9?2:c<=24?3:c<=32?4:5;
 if(id==='2KI')return c<=13?3:c<=20?4:5;
 if(['HOS','AMO','MIC','JON'].includes(id)||id==='ISA'&&c<40)return 4;
 if(['NAM','HAB','ZEP','JER','LAM','EZK','OBA','DAN'].includes(id))return 5;
 if(['ISA','EZR','NEH','EST','HAG','ZEC','MAL'].includes(id))return 6;
 if(id==='JOL')return 7;
 if(['MAT','MRK','LUK','JHN'].includes(id))return c<=2&&['MAT','LUK'].includes(id)?8:9;
 return id==='REV'?11:10
}
const notes={
 7:'Dashed Joel bars are alternative dating windows. They do not indicate a lifespan, a length of ministry or three separate Joels.',
 9:'One approximate chronology is shown. Some date the crucifixion to AD 33. Arrows indicate periods continuing beyond this window.',
 11:'The two dashed windows are competing proposals for when Revelation was written. The visions themselves are not plotted.',
 13:'These are events recalled in the psalms. They do not establish the dates of composition.'
};
const guides={
 prophets:['Prophet chronology · p. 7','https://www.nbcbible.org/majprophets/documents/notes.pdf#page=7'],
 emperors:['Roman rulers · The Met','https://www.metmuseum.org/toah/hd/roru/hd_roru.htm'],
 missions:['Paul’s travels · Bible.org','https://bible.org/seriespage/appendix-1-pauls-final-journeys'],
 kings:['Elijah & Elisha','https://bible.usccb.org/bible/1kings/17'],
 exile:['Ezekiel’s setting','https://bible.usccb.org/bible/ezekiel/0'],
 temple:['Haggai’s setting','https://bible.usccb.org/bible/haggai/0']
};
const timeline=$('timeline');
const roleNames={prophet:'Prophets',ruler:'Rulers',people:'People & periods',possible:'Proposed dates'};
function renderTimeline(){
 const {id,chapter}=current;
 const [,limit,title,period,context,ref,note,key]=spans.find(([ids,max])=>ids.split(' ').includes(id)&&chapter<=+max);
 const home=eraFor(id,chapter);
 const summary=el('summary','Timeline · '+period);summary.prepend(glyph('book'));
 const wrap=el('div',null,'context-panel'),tools=el('div',null,'time-tools'),picker=el('select'),plot=el('div',null,'time-scroll'),info=el('div',null,'time-info'),legend=el('div',null,'time-legend'),hint=el('p',null,'time-note'),refs=el('div',null,'tools');
 picker.ariaLabel='Timeline era';
 charts.forEach(([name],i)=>picker.add(new Option(name+(i===home?' · current':''),i)));
 picker.selectedIndex=home;
 plot.tabIndex=0;plot.role='region';info.role='status';
 const scrollBy=direction=>plot.scrollBy({left:direction*plot.clientWidth*.72,behavior:'smooth'});
 const back=button('←',()=>scrollBy(-1)),next=button('→',()=>scrollBy(1));
 back.ariaLabel='Scroll to earlier events';next.ariaLabel='Scroll to later events';
 const reset=button('Current passage',()=>{picker.selectedIndex=home;paint()});
 tools.append(picker,back,next,reset);
 const update=()=>{back.disabled=plot.scrollLeft<1;next.disabled=plot.scrollLeft+plot.clientWidth>=plot.scrollWidth-1};
 plot.onscroll=update;
 let selected;
 function inspect(btn,name,date,passage){
  selected?.setAttribute('aria-pressed','false');selected=btn;btn.setAttribute('aria-pressed','true');
  info.replaceChildren(el('strong',name+(date?' · '+date:'')),button('Read '+passage+' ↗',()=>readReference(passage)));
 }
 function paint(){
  const index=picker.selectedIndex,[name,start,end,scale,events,bars]=charts[index],story=scale==='story';
  const width=720,pad=70,area=width-2*pad,x=y=>Math.round(pad+area*(y-start)/(end-start)),px=n=>n+'px';
  const date=y=>story?'':scale==='BC'?Math.abs(y)+' BC':'AD '+y;
  const range=(a,b)=>a===b?date(a):story?'':scale==='BC'?(-a)+'–'+(-b)+' BC':'AD '+a+'–'+b;
  const grid=el('div',null,'time-grid');grid.style.width=px(width);plot.ariaLabel=name+' timeline, earlier to later';
  const levels=[];
  const layout=events.map(([year,label,passage])=>{
   let level=levels.findIndex(last=>x(year)-last>132);if(level<0)level=levels.length;
   levels[level]=x(year);return {year,label,passage,level}
  });
  const axis=levels.length*62+10;
  grid.style.height=px(axis+34+bars.length*39);
  const line=el('div',null,'time-axis');line.style.top=px(axis);grid.append(line);
  const divisions=story?5:scale==='AD'&&start===24?7:5;
  for(let i=0;i<=divisions;i++){
   const tick=el('span',story?(i===0?'Earlier':i===5?'Later':''):date(Math.round(start+(end-start)*i/divisions)),'time-tick');
   tick.style.left=px(pad+area*i/divisions);tick.style.top=px(axis+3);grid.append(tick)
  }
  let initial=null,first=null;
  function choose(b,label,when,passage){
   const item={b,label,when,passage};
   first??=item;
   const r=parseRef(passage);
   const rank=r.id===id?(r.chapter===chapter?3:r.chapter<=chapter?2:1):0;
   if(rank&&(!initial||rank>initial.rank||rank===2&&r.chapter>initial.chapter))initial={...item,rank,chapter:r.chapter}
  }
  for(const {year,label,passage,level} of layout){
   const pos=x(year),top=(levels.length-1-level)*62;
   const guide=el('span',null,'time-guide');guide.style.left=px(pos);guide.style.top=px(top+49);
   const point=el('span',null,'time-point');point.style.left=px(pos);point.style.top=px(axis);
   const when=story?'':(year===-587?'587/586 BC':date(year));
   const b=button('',()=>inspect(b,label,when,passage),'time-event');
   b.style.left=px(pos);b.style.top=px(top);
   if(when)b.append(el('small',when));b.append(el('strong',label));
   grid.append(guide,point,b);choose(b,label,when,passage)
  }
  bars.forEach(([a,z,label,type,passage],i)=>{
   const left=x(a),length=Math.max(9,x(z)-left),when=label.startsWith('Tiberius')?'AD 14–37':label.startsWith('Herod Antipas')?'4 BC–AD 39':range(a,z);
   const b=button('',()=>inspect(b,label,when,passage),'time-band '+type);
   b.style.top=px(axis+31+39*i);
   const fill=el('span',null,'time-fill');fill.style.left=px(left);fill.style.width=px(length);
   const caption=el('span',label,'time-caption');
   if(when)caption.append(el('small',when));
   const need=label.length*7.6+when.length*6.8+20;
   if(length>=need)caption.style.left=px(left+6);
   else if(left+length+need+8<width)caption.style.left=px(left+length+7);
   else if(left>need+7)caption.style.right=px(width-left+7);
   else caption.style.left=px(left+7);
   b.append(fill,caption);b.title=label+' · '+passage;b.ariaLabel=[label,when,passage].filter(Boolean).join(', ');
   grid.append(b);choose(b,label,when,passage)
  });
  plot.replaceChildren(grid);
  legend.replaceChildren(el('span','Events','milestone'));
  for(const [role,label] of Object.entries(roleNames))if(bars.some(row=>row[3]===role))legend.append(el('span',label,role));
  hint.textContent=(story?'Story order only. Bar lengths show narrative sequence, not elapsed time.':'Approximate dates. Overlapping bars show shared historical periods.')+' '+(notes[index]||'');
  refs.replaceChildren();
  for(const source of [index>=4&&index<=7?guides.prophets:null,index>=9&&index<=11?guides.emperors:null,({3:guides.kings,5:guides.exile,6:guides.temple,7:sources.joel,10:guides.missions,11:sources.patmos})[index]]){
   if(source)refs.append(link(source[0]+' ↗',source[1],'subtle'))
  }
  const item=[7,11].includes(index)?first:initial||first;
  inspect(item.b,item.label,item.when,item.passage);
  reset.disabled=index===home;
  function place(){
   const mark=item.b.querySelector('.time-fill')||item.b;
   plot.scrollLeft=Math.max(0,parseFloat(mark.style.left)-plot.clientWidth*.43);update()
  }
  timeline.ontoggle=()=>{if(timeline.open)requestAnimationFrame(place)};
  if(timeline.open)requestAnimationFrame(place)
 }
 picker.onchange=paint;
 const related=el('div',null,'tools');related.append(button('Read '+ref,()=>readReference(ref)));
 if(key&&key!=='joel'&&key!=='patmos')related.append(link(sources[key][0]+' ↗',sources[key][1]));
 const detail=el('details',null,'time-detail');
 detail.append(el('summary','Historical setting & interpretation'),el('p',context),el('p',note),related);
 wrap.append(el('h3',books[id].name+' '+chapter+' · '+title),tools,legend,plot,info,hint,refs,detail);
 timeline.replaceChildren(summary,wrap);paint()
}
window.renderTimeline=renderTimeline;renderTimeline();
})();