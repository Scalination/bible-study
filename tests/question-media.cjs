const window={};
new Function('window',require('node:fs').readFileSync('library-data.js','utf8'))(window);
const {questions,questionMedia}=window.ThresholdLibrary;
for(const [,title] of questions){
 const items=questionMedia[title];
 if(items?.[0]?.[0]!=='Video')throw Error('Missing video for '+title);
 for(const [type,speaker,label,url] of items){
  if(!speaker||!label||!window.ThresholdLibrary.canLink(url))throw Error(title);
  if(type==='Video'&&!/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(url))throw Error(url)
 }
}

const {movies,publishers}=window.ThresholdLibrary;
for(const [id] of Object.values(movies))if(!Object.hasOwn(publishers,id))throw Error('Unreviewed player ID '+id);
for(const items of Object.values(questionMedia)){
 for(const provider of ['Got Questions','BibleProject']){
  if(!items.some(x=>x[0]==='Video'&&x[1]===provider))throw Error('Missing '+provider)
 }
 for(const [type,teacher,,url] of items){
  if(type!=='Video')continue;
  const source=publishers[url.split('v=')[1]];
  if(!source)throw Error('Unreviewed video '+url);
  if(teacher==='Voddie Baucham'&&!['Grace Family Baptist Church','Founders Ministries'].includes(source))throw Error('Check publisher');
  if(teacher==='BibleProject'&&source!=='BibleProject'||teacher==='Got Questions'&&source!=='Got Questions Ministries')throw Error('Mismatched publisher');
 }
}

const d=window.ThresholdLibrary;
for(const [,title] of questions){
 const pair=d.reading[title];
 if(pair?.length!==2||pair[0][0]===pair[1][0])throw Error(title);
 for(const [book,author,why] of pair){
  const url=d.amazon(book,author);
  if(!book||!author||!why||!url.startsWith('https://www.amazon.com/s?i=stripbooks&k=')||!d.canLink(url))throw Error(title)
 }
}
for(const url of [...d.guides.map(x=>x[1]),...d.media.map(x=>x[4]),...d.reviews.map(x=>x[1])])if(!d.canLink(url))throw Error(url);
for(const url of ['https://www.youtube.com/watch?v=unknown0000','https://biblethinker.org.example.com/','javascript:alert(1)','https://www.amazon.com/redirect','https://www.biblegateway.com/','https://www.youtube.com/redirect?q=bad'])if(d.canLink(url))throw Error(url);
if(/href="https?:/.test(require('node:fs').readFileSync('library.html','utf8')))throw Error('Use the shared link filter');
