const window={};
new Function('window',require('node:fs').readFileSync('library-data.js','utf8'))(window);
const {questions,questionMedia}=window.ThresholdLibrary;
for(const [,title] of questions){
 const items=questionMedia[title];
 if(items?.[0]?.[0]!=='Video'||items?.[1]?.[0]!=='Sermon')throw Error('Missing video or sermon for '+title);
 for(const [type,speaker,label,url] of items){
  if(!speaker||!label||!url.startsWith('https://'))throw Error(title);
  if(type==='Video'&&!/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(url))throw Error(url)
 }
}
