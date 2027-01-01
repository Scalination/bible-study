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
const tracks=[
 ['GEN',[['Beginnings','Genesis 1'],['Abram leaves home','Genesis 12'],['Joseph in Egypt','Genesis 39']]],
 ['EXO LEV NUM DEU JOS JDG RUT',[['Exodus','Exodus 12'],['Sinai','Exodus 19'],['Jordan crossing','Joshua 3'],['Judges','Judges 2']]],
 ['1SA 2SA 1CH 1KI 2CH PRO SNG ECC',[['Saul','1 Samuel 10'],['David','2 Samuel 5'],['Solomon','1 Kings 1'],['Kingdom divides','1 Kings 12']]],
 ['EZR NEH EST HAG ZEC MAL',[['Cyrus permits return','Ezra 1'],['Temple rebuilt','Ezra 6'],['Persian court','Esther 1'],['Walls repaired','Nehemiah 6']]],
 ['MAT MRK LUK JHN',[['John baptizes','Luke 3'],['Galilee','Mark 1'],['Jerusalem','John 12'],['Resurrection','John 20']]],
 ['ACT ROM 1CO 2CO GAL PHP EPH COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV',[['Pentecost','Acts 2'],['Antioch','Acts 11'],['Corinth','Acts 18'],['Paul in Rome','Acts 28']]],
 ['PSA JOB',[['Ancestors','Genesis 12'],['Monarchy','2 Samuel 5'],['Exile','Psalm 137'],['Return','Psalm 126']]],
 ['', [['Divided kingdom','1 Kings 12'],['Samaria falls','2 Kings 17'],['Jerusalem falls','2 Kings 25'],['Return','Ezra 1']]]
];
const dates={
 '2 Samuel 5':'c. 1000 BC','1 Kings 1':'10th c. BC','1 Kings 12':'10th c. BC','2 Kings 17':'8th c. BC','2 Kings 25':'587/586 BC','Ezra 1':'6th c. BC','Ezra 6':'6th c. BC','Esther 1':'5th c. BC','Nehemiah 6':'5th c. BC','Luke 3':'Late AD 20s','Mark 1':'c. AD 30','John 12':'c. AD 30','John 20':'c. AD 30','Acts 2':'c. AD 30','Acts 11':'AD 40s','Acts 18':'AD 51–52','Acts 28':'Early AD 60s'
};
const timeline=$('timeline');
function renderTimeline(){
 const {id,chapter}=current;
 const [,limit,title,period,context,ref,note,key]=spans.find(([ids,max])=>ids.split(' ').includes(id)&&chapter<=+max);
 const steps=tracks.find(([ids])=>!ids||ids.split(' ').includes(id))[1];
 const summary=el('summary','Timeline · '+period);summary.prepend(glyph('book'));
 const wrap=el('div',null,'context-panel'),rail=el('div',null,'context-rail');
 for(const [label,passage] of steps){
  const b=button('',()=>readReference(passage),'context-event');
  if(dates[passage])b.append(el('small',dates[passage],'era-label'));b.append(el('strong',label),el('small',passage));rail.append(b)
 }
 const head=el('h3',books[id].name+' '+chapter+' · '+title);
 const related=el('div',null,'tools');related.append(button('Read '+ref,()=>readReference(ref)));
 if(key)related.append(link(sources[key][0]+' ↗',sources[key][1]));
 wrap.append(head,el('p',context),el('small',id==='JOL'?'Possible settings':'Dating and interpretation','eyebrow'),el('p',note),related,el('small','Explore related events in sequence','eyebrow'),rail);
 timeline.replaceChildren(summary,wrap)
}
window.renderTimeline=renderTimeline;renderTimeline();
})();