/* دمج النسخ، تصدير واستيراد M3U، تحديث الروابط، البحث عن ترجمة، والبحث بالذكاء الاصطناعي */
/* ---- حفظ الروابط المكتشفة (IndexedDB لأنها ممكن تكبر) ---- */
function saveFound(){return dbSet('found',found).then(function(ok){if(ok)localStorage.removeItem('found');else ok=save('found',found);return ok})}
function addLinks(c,u,quiet){var have={},add=[];c.s.forEach(function(x){have[x[0]]=1});
 u.forEach(function(x){if(add.length+c.s.length<15&&!have[x[0]]){have[x[0]]=1;add.push(x)}});
 if(add.length){c.s=c.s.concat(add);found[c.id]=(found[c.id]||[]).concat(add);delete health[c.id];if(!quiet){save('health',health);saveFound()}}return add.length}
dbGet('found').then(function(f){if(!f)return;Object.keys(f).forEach(function(id){found[id]=f[id]});all.forEach(function(c){withFound(c.id,c.s)});mc=null;redraw()});
/* ---- دمج النسخ: نفس القناة بلغات وجودات مختلفة ---- */
var TAG=/^(hd|fhd|uhd|sd|4k|8k|\d{3,4}p|hevc|h265|raw|vip|backup|arabic|arab|arabia|english|french|francais|spanish|espanol|latino|german|deutsch|italian|italia|turkish|turkiye|turk|turkey|hindi|russian|portuguese|brasil|brazil|polska|poland|indonesia|romania|nordic|asia|africa|europe|mena|usa|us|uk|india|japan|korea|east|west|pacific|international|intl|int|عربي|العربيه)$/;
var BRAND=/^(bein|cartoon network|cartoonito|spacetoon|crunchyroll|nickelodeon|nick jr|disney|mbc|al jazeera|al arabiya|rotana|ssc|alkass|dubai|abu dhabi|national geographic|discovery|sky|fox|espn|eurosport|dazn|hbo|boomerang|animax|baby tv|cnn|bbc|france 24|osn)\b/;
function cleanName(n){return String(n).replace(/^\s*[A-Z]{2,3}\s*[|:]\s*/,'').replace(/\([^)]*\)|\[[^\]]*\]|[ⒼⓈⓎ]/g,' ').replace(/\s+/g,' ').trim()||String(n)}
function vkey(c){if(c._v!==undefined)return c._v;var w=SMART.words(SMART.toEn(cleanName(c.name)));while(w.length>1&&TAG.test(w[w.length-1]))w.pop();var s=w.join(' ').replace(/^bein sport\b/,'bein sports').replace(/^arabiya$/,'al arabiya');w=s.split(' ');
 /* الأسماء غير المشهورة ما تندمج بين الدول حتى ما نخلط قنوات مختلفة */
 return c._v=w.join('')+(BRAND.test(s)?'':'|'+(c.c||''))}
var ARABC=/^(AE|BH|DZ|EG|IQ|JO|KW|LB|LY|MA|MR|OM|PS|QA|SA|SD|SY|TN|YE)$/,pref=load('pref',{}),vmap,vm1,vm2;
function variantsOf(c){if(set.tv)return[c.base||c];mineAll();if(!vmap||vm1!==all||vm2!==mc){vm1=all;vm2=mc;vmap={};var seen={};every().forEach(function(x){if(seen[x.id])return;seen[x.id]=1;var k=vkey(x);(vmap[k]=vmap[k]||[]).push(x)})}return vmap[vkey(c)]||[c]}
function rank(c){return(c.s.length?100:0)+(isMine(c)?200:0)+(pref[vkey(c)]===c.id?50:0)+(state(c.id)===1?20:state(c.id)===0?-30:0)+(/arab|عرب/i.test(c.name)?9:0)+(ARABC.test(c.c)?5:0)}
window.merge_=function(a){if(!set.merge||set.tv)return a;var by={},out=[];a.forEach(function(c){var k=vkey(c);if(!by[k]){by[k]=[];out.push(by[k])}by[k].push(c)});
 return out.map(function(m){if(m.length<2)return m[0];var best=m.slice().sort(function(x,y){return rank(y)-rank(x)})[0],o=Object.create(best);o.base=best;o.nv=m.length;o.name=cleanName(best.name);o._g=undefined;return o})};
var card0=card;card=function(c){var b=card0(c);if(c.nv>1){var e=el('em','num vn','×'+c.nv);e.title=c.nv+' نسخ';b.appendChild(e)}return b};
function isMine(c){return String(c.id).indexOf('my:')===0}
var open0=open_;open_=function(c){var t=c.base||c,seen={},links=[],add=function(x){x.s.forEach(function(u){if(!seen[u[0]]){seen[u[0]]=1;links.push(u)}})};
 variantsOf(t).filter(isMine).forEach(add);if(links.length){add(t);t=Object.create(t);t.s=links}open0(t)};
function switchTo(c){pref[vkey(c)]=c.id;save('pref',pref);open_(c)}
zap=function(d){var seen={},l=(list.length?list:every()).map(function(c){return c.base||c}).filter(function(c){var k=vkey(c);if(seen[k]||!c.s.length)return false;return seen[k]=1});
 var i=l.map(vkey).indexOf(vkey(cur));if(l.length)open_(l[((i<0?0:i+d)+l.length)%l.length])};
/* ---- أزرار المشغل ---- */
function cname(code){var x=countries.filter(function(c){return c.code===code})[0];return x?x.name:code}
var ui0=buildUI;buildUI=function(){ui0();if(cur.priv)return;var bot=ui.querySelector('.bot'),vs=variantsOf(cur);
 $('player').classList.toggle('hasvars',vs.length>1);
 if(vs.length>1){var r=el('div','vars');r.dir='rtl';vs.slice().sort(function(a,b){return a.name.localeCompare(b.name,'en',{numeric:true})}).forEach(function(c){var b=btn('','',function(){if(c!==cur)switchTo(c)},c.id===cur.id?'on':'');b.textContent=c.name+(c.s.length?'':' (بلا رابط)');if(c.c){var f=flag(c.c);f.style.cssText='position:static;width:20px;margin-inline-start:6px';f.title=cname(c.c);b.appendChild(f)}r.appendChild(b)});ui.querySelector('.top').appendChild(r)}
 bot.appendChild(btn(ic('retry'),'جلب سيرفرات',moreServers));
 bot.appendChild(btn(ic('subtitles'),'بحث عن ترجمة',findSubs));
 bot.appendChild(btn(ic('spark'),'بحث AI',function(){aiAsk(cur.name,cur)}))};
var busyLinks=false;
function moreServers(){var c=cur;if(busyLinks)return;if(!navigator.onLine)return toast('ما فيه إنترنت.');busyLinks=true;toast('جاري جلب سيرفرات لـ '+c.name+'…');
 freshLinks(c).then(function(u){return Promise.all(u.slice(0,12).map(function(x){return test(x[0]).then(function(ok){return[x,ok]})}))}).then(function(r){
  var n=addLinks(c,r.sort(function(a,b){return b[1]-a[1]}).map(function(x){return x[0]})),ok=r.filter(function(x){return x[1]}).length;
  toast(n?'انضاف '+n+' سيرفر ('+ok+' استجاب للفحص). افتح «السيرفر» واختار.':'ما لقيت سيرفرات جديدة. جرب «بحث AI».');
  if(cur===c&&n&&!$('player').hidden)title.textContent=c.name+' ('+(si+1)+'/'+c.s.length+')'}).catch(function(){toast('تعذر الجلب.')}).then(function(){busyLinks=false})}
/* ---- البحث عن ترجمة في كل السيرفرات والنسخ ---- */
function findSubs(){var c=cur,run=fetchRun;if(busyLinks)return;busyLinks=true;toast('أدور على ترجمة في كل السيرفرات والنسخ…');
 function collect(){var j=[];[c].concat(variantsOf(c).filter(function(x){return x.id!==c.id})).forEach(function(x){x.s.forEach(function(u,i){if(/\.m3u8?(\?|$)/i.test(u[0])&&j.length<30)j.push({c:x,i:i,u:u[0]})})});return j}
 function scan(j){return Promise.all(j.map(function(o){return getText(o.u).then(function(t){var subs=t.split('\n').filter(function(l){return/^#EXT-X-MEDIA:.*TYPE=(SUBTITLES|CLOSED-CAPTIONS)/.test(l)});if(!subs.length)return;o.score=subs.some(function(l){return/LANGUAGE="ar|NAME="[^"]*(arab|عرب)/i.test(l)})?3:subs.some(function(l){return/TYPE=SUBTITLES/.test(l)})?2:1;return o}).catch(function(){})})).then(function(r){return r.filter(Boolean).sort(function(a,b){return b.score-a.score})[0]})}
 scan(collect()).then(function(o){return o||freshLinks(c).then(function(u){addLinks(c,u);return scan(collect())})}).then(function(o){busyLinks=false;
  if($('player').hidden||cur!==c||fetchRun<run)return;
  if(!o)return toast('ما فيه ولا سيرفر لهذي القناة بترجمة نصية. ترجمة الصوت نفسه غير مدعومة.');
  set.artr=1;set.nosub=0;tp=-1;save('set',set);if(o.c!==c){open_(o.c)}if(o.i||o.c===c)play(o.i);startTr(true);toast(o.score===3?'لقيت ترجمة عربية.':'لقيت ترجمة، رح تتحول للعربي.')}).catch(function(){busyLinks=false;toast('تعذر البحث.')})}
/* ---- إعادة جلب الروابط لكل القنوات ---- */
function refreshAll(){var box=dialog('تحديث روابط كل القنوات'),m=el('p','','جاري تحديث قائمة القنوات…');$('sheet').onclick=null;box.appendChild(m);var x=btn('','إخفاء',function(){$('sheet').hidden=true});box.appendChild(x);x.focus();
 fetchList().catch(function(){return false}).then(function(){m.textContent='جاري تنزيل المصادر…';
  var byId={},byName={},got=0,srcs=load('srcs',[]).concat(EXTRA);
  return Promise.all(srcs.map(function(u){return getText(u).then(function(t){got++;var k,id;t.split(/\r?\n/).forEach(function(l){if(l.indexOf('#EXTINF')===0){var a=/tvg-id="([^"@]*)/.exec(l);id=a&&a[1];k=bare(l.slice(l.lastIndexOf(',')+1))}else if(k!==undefined&&/^https?:/.test(l)&&!/youtube\.com|youtu\.be|twitch\.tv/.test(l)){var x=[l.trim(),0];if(id)(byId[id]=byId[id]||[]).push(x);if(k.length>1)(byName[k]=byName[k]||[]).push(x);k=undefined}})}).catch(function(){})})).then(function(){
   m.textContent='جاري دمج الروابط…';var names={},ev=every();ev.forEach(function(c){var k=bare(c.name);if(c.s.length&&k.length>1)(names[k]=names[k]||[]).push(c)});
   var more=0,first=0;ev.forEach(function(c){var k=bare(c.name),had=c.s.length,u=(byId[c.id]||[]).slice();(byName[k]||[]).forEach(function(z){u.push(z)});(names[k]||[]).forEach(function(o){if(o!==c&&(!o.c||!c.c||o.c===c.c))u=u.concat(o.s)});
    if(u.length&&addLinks(c,streams(u),true)){more++;if(!had)first++}});
   health={};save('health',health);return saveFound().then(function(ok){mc=null;m.textContent='خلص. '+more+' قناة أخذت سيرفرات إضافية، منها '+first+' صار إلها رابط لأول مرة. ('+got+' من '+srcs.length+' مصادر اشتغلت)'+(ok?'':' تعذر الحفظ على الجهاز.');x.textContent='تم';x.onclick=function(){$('sheet').hidden=true;render()}})})}).catch(function(){m.textContent='تعذر التحديث. تأكد من الإنترنت.'})}
/* ---- تصدير واستيراد كل القنوات ---- */
function q_(s){return String(s||'').replace(/["\r\n]/g,' ')}
function buildM3U(only){var t=['#EXTM3U x-app="all-channels"'],seen={},n=0,no={};tvAll().forEach(function(x){no[x.c.id]=x.n});
 t.push('#X-LISTS:'+JSON.stringify(lists.filter(function(l){return!only||l===only}).map(function(l){return{name:l.name,ids:l.ids}})));t.push('#X-PINS:'+JSON.stringify(pins));
 every().forEach(function(c){if(seen[c.id]||!c.s.length||only&&only.ids.indexOf(c.id)<0)return;seen[c.id]=1;n++;
  var inl=lists.filter(function(l){return l.ids.indexOf(c.id)>-1}).map(function(l){return q_(l.name).replace(/\|/g,' ')}).join('|');
  (only===undefined?c.s:c.s.slice(0,3)).forEach(function(u){t.push('#EXTINF:-1 tvg-id="'+q_(c.id)+'" tvg-logo="'+q_(only===undefined||c.logo.length<300&&!/^data:/i.test(c.logo)?c.logo:'')+'" tvg-country="'+q_(c.c)+'" group-title="'+q_(c.cats.join(';'))+'"'+(u[1]?' x-q="'+u[1]+'"':'')+(favs[c.id]?' x-fav="1"':'')+(inl&&!only?' x-lists="'+inl+'"':'')+(no[c.id]?' x-num="'+no[c.id]+'"':'')+','+q_(c.name),u[0])})});return{lines:t,n:n}}
/* التصدير يحتاج APK جديد: نعرض رقم المثبت ونثبّت من هنا إذا النسخة تدعم */
function needApk(){var v=App.apkVersion?App.apkVersion():0,box=dialog('التصدير يحتاج تحديث ملف التطبيق (APK)');
 box.appendChild(el('p','','المثبت عندك: '+(v||'نسخة قديمة')+' · المطلوب: 50 أو أحدث. '+(App.installApk?'':'نزّله من ketogames113.github.io/all-channels-tv-download وثبّته فوق الحالي، بدون حذف القديم.')));
 if(App.installApk)box.appendChild(btn('','تنزيل وتثبيت',function(){if(!window.KEY)return toast('انتظر ثواني وجرب مرة ثانية.');apkStatus('جاري تنزيل التحديث…');App.installApk(DL+'?t='+Date.now(),KEY)}));
 var x=btn('','إغلاق',function(){$('sheet').hidden=true});box.appendChild(x);(box.querySelector('button')||x).focus()}
var exporting=false;
function writeOut(r){if(exporting)return;var p=App.exportStart(KEY),i=0;if(!p)return toast('تعذر الحفظ على الجهاز.');exporting=true;toast('جاري التصدير…');
 (function step(){var ok=App.exportWrite(r.lines.slice(i,i+500).join('\n')+'\n',KEY);i+=500;if(ok&&i<r.lines.length)return setTimeout(step,0);
  ok=App.exportEnd(KEY)&&ok;exporting=false;toast(ok?'انحفظ '+r.n+' قناة في '+p:'تعذر الحفظ على الجهاز.')})()}
function exportAll(){var r=buildM3U(),name='all-channels.m3u';if(!r.n)return toast('ما فيه قنوات للتصدير.');
 if(window.App&&/Android/i.test(navigator.userAgent)){
  if(!App.exportStart)return needApk();
  /* المفتاح يوصل بعد اكتمال تحميل الصفحة: ننتظره بدل ما نقول إن النسخة قديمة */
  if(!window.KEY)window.stop();
  var save_=function(left){if(!window.KEY){if(left)return setTimeout(function(){save_(left-1)},1000);return toast('التطبيق لسا يحمّل. سكره وافتحه وجرب مرة ثانية.')}writeOut(r)};return save_(10)}
 var a=el('a');a.href=URL.createObjectURL(new Blob([r.lines.join('\n')],{type:'audio/x-mpegurl'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('تصدير '+r.n+' قناة: '+name)}
/* يرجع نفس القنوات: المعروفة تاخذ روابطها، والباقي ينضاف لقنواتي، مع المفضلة والقوائم */
function restore(text){var ch={},order=[],cur_;text.split(/\r?\n/).forEach(function(l){l=l.trim();if(l.indexOf('#EXTINF')===0){var g=function(k){var m=new RegExp(k+'="([^"]*)"').exec(l);return m?m[1]:''},name=l.slice(l.lastIndexOf('",')>-1?l.lastIndexOf('",')+2:l.indexOf(',')+1).trim();cur_={id:g('tvg-id'),name:name,logo:g('tvg-logo'),c:g('tvg-country'),cats:g('group-title'),q:+g('x-q')||0,fav:g('x-fav'),lists:g('x-lists'),num:+g('x-num')||0}}
   else if(cur_&&/^https?:/.test(l)){var id=cur_.id||'my:'+l;if(!ch[id]){ch[id]=cur_;cur_.id=id;cur_.u=[];order.push(cur_)}ch[id].u.push([l,cur_.q]);cur_=null}});
 return ready.then(function(){var known={};all.concat(mine.map(mk)).forEach(function(c){known[c.id]=c});var add=[];
  order.forEach(function(x){var c=known[x.id];if(c){var have={};c.s.forEach(function(u){have[u[0]]=1});var u=x.u.filter(function(z){return!have[z[0]]});if(u.length){c.s=c.s.concat(u);found[c.id]=(found[c.id]||[]).concat(u)}}
    else add.push([x.id,x.name,'',x.c,x.cats?x.cats.split(';'):['general'],x.logo,x.u]);
    if(x.num)nums[x.id]=x.num;if(x.fav)favs[x.id]=1;if(x.lists)x.lists.split('|').forEach(function(n){var L=lists.filter(function(l){return l.name===n})[0]||newList(n);if(L.ids.indexOf(x.id)<0)L.ids.push(x.id)})});
  /* ترتيب القوائم وأرقامها كما هي عند المرسل */
  var meta=function(tag){var m=new RegExp('^#'+tag+':(.*)$','m').exec(text);try{return m?JSON.parse(m[1]):null}catch(e){return null}};
  (meta('X-LISTS')||[]).forEach(function(r){if(!r||!r.name||!Array.isArray(r.ids))return;var L=lists.filter(function(l){return l.name===r.name})[0]||newList(String(r.name));L.ids=r.ids.concat(L.ids.filter(function(i){return r.ids.indexOf(i)<0}))});
  var p=meta('X-PINS')||{};Object.keys(p).forEach(function(k){pins[k]=+p[k]});savePins();dbSet('nums',nums);
  save('favs',favs);saveLists();return saveFound().then(function(a){return add.length?setMine(mine.concat(add)):a}).then(function(ok){mc=null;return ok?order.length:-1})})}
function importAll(){var f=el('input');f.type='file';f.hidden=true;document.body.appendChild(f);
 f.onchange=function(){var file=f.files[0];f.remove();if(!file)return;var r=new FileReader();r.onload=function(){var t=decodeText(r.result);if(t.indexOf('x-app="all-channels"')<0){addUrl();var a=$('sheet').querySelector('textarea');a.value=t;toast('ملف M3U عادي. اضغط «إضافة».');return}
   toast('جاري الاستيراد…');restore(t).then(function(n){render();toast(n<0?'تعذر الحفظ. مساحة الجهاز لا تكفي.':'رجعت '+n+' قناة.')})};r.readAsArrayBuffer(file)};f.click()}
/* ---- البحث بالذكاء الاصطناعي ---- */
var AIP='You find live TV stream links. Search the web for the channel(s) the user asks for. Return ONLY publicly available streams published by the broadcaster itself or listed in open free-to-air playlists. Never return pirated restreams of paid channels, leaked IPTV accounts or URLs containing usernames or passwords. Never invent URLs. Answer with JSON only: {"channels":[{"name":"...","urls":["https://....m3u8"]}],"playlists":["https://....m3u"]}';
function post(u,h,b){h['content-type']='application/json';return Promise.race([fetch(u,{method:'POST',headers:h,body:JSON.stringify(b)}).then(function(r){return r.json().then(function(j){if(!r.ok){var e=new Error((j.error&&j.error.message)||('HTTP '+r.status));e.status=r.status;throw e}return j})}),new Promise(function(_,no){setTimeout(function(){no(new Error('انتهت المهلة'))},90000)})])}
/* نجرب أكثر من اسم موديل حتى ما يتعطل الزر لو تغيرت الأسماء */
function tryModels(a,f){return f(a[0]).catch(function(e){if(a.length>1&&(e.status===404||e.status===400))return tryModels(a.slice(1),f);throw e})}
function callAI(key,ask){
 if(/^sk-ant-/.test(key))return tryModels(['claude-haiku-5-5','claude-sonnet-5-6'],function(m){return post('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},{model:m,max_tokens:4000,system:AIP,messages:[{role:'user',content:ask}],tools:[{type:'web_search_20250305',name:'web_search',max_uses:5}]}).then(function(j){return j.content.map(function(x){return x.text||''}).join('')})});
 if(/^sk-or-/.test(key))return post('https://openrouter.ai/api/v1/chat/completions',{authorization:'Bearer '+key},{model:'openrouter/auto',plugins:[{id:'web'}],messages:[{role:'system',content:AIP},{role:'user',content:ask}]}).then(function(j){return j.choices[0].message.content});
 if(/^sk-/.test(key))return tryModels(['gpt-5.4-mini','gpt-5.6-luna','gpt-4.1-mini'],function(m){return post('https://api.openai.com/v1/responses',{authorization:'Bearer '+key},{model:m,instructions:AIP,input:ask,tools:[{type:'web_search'}]}).then(function(j){return(j.output||[]).map(function(o){return(o.content||[]).map(function(c){return c.text||''}).join('')}).join('')})});
 return tryModels(['gemini-flash-latest','gemini-3.8-flash','gemini-3.5-flash'],function(m){return post('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{'x-goog-api-key':key},{systemInstruction:{parts:[{text:AIP}]},contents:[{role:'user',parts:[{text:ask}]}],tools:[{google_search:{}}]}).then(function(j){return j.candidates[0].content.parts.map(function(p){return p.text||''}).join('')})})}
function okUrl(u){return typeof u==='string'&&/^https?:\/\/[^\s"'<>]+$/.test(u)&&!/(username|password)=|\/\/[^\/]*@|\/(live|movie|series)\/[^\/]+\/[^\/]+\/\d+|youtube\.com|youtu\.be|twitch\.tv/i.test(u)}
function parseAI(t){var a=t.indexOf('{'),b=t.lastIndexOf('}');return JSON.parse(t.slice(a,b+1))}
/* لا نضيف إلا الروابط اللي استجابت للفحص */
function aiRun(key,ask,target,say){say('الذكاء الاصطناعي يبحث… ممكن ياخذ دقيقة.');
 return callAI(key,ask).then(function(t){var j=parseAI(t),items=[];(j.channels||[]).forEach(function(c){(c.urls||[]).forEach(function(u){items.push({n:c.name,u:u})})});
  return Promise.all((j.playlists||[]).filter(okUrl).slice(0,3).map(function(p){return getText(p).then(function(x){var k=target&&bare(target.name);parseList(x).forEach(function(e){if(target?bare(e.name)===k:items.length<300)items.push({n:e.name,u:e.url})})}).catch(function(){})})).then(function(){return items})}).then(function(items){
  var seen={};items=items.filter(function(x){return okUrl(x.u)&&!seen[x.u]&&(seen[x.u]=1)}).slice(0,60);say('جاري فحص '+items.length+' رابط…');
  var good=[],i=0;function worker(){if(i>=items.length)return Promise.resolve();var x=items[i++];return test(x.u).then(function(ok){if(ok)good.push(x);return worker()})}
  return Promise.all([worker(),worker(),worker(),worker()]).then(function(){return ready}).then(function(){
   var idx={},add={},newm=[],links=0,chs={};every().forEach(function(c){var k=bare(c.name);if(k&&!idx[k])idx[k]=c});
   good.forEach(function(x){var k=bare(x.n||''),c=target||idx[k];if(c){if(addLinks(c,[[x.u,0]],true)){links++;chs[c.id]=1}}else{var m=add[k];if(!m){m=add[k]=['my:'+x.u,x.n||'قناة AI','AI','',['general'],'',[]];newm.push(m)}m[6].push([x.u,0]);links++}});
   save('health',health);return saveFound().then(function(){return newm.length?setMine(mine.concat(newm)):true}).then(function(){mc=null;return{links:links,ch:Object.keys(chs).length+newm.length,tried:items.length}})})})}
function aiKey(then){var box=dialog('مفتاح الذكاء الاصطناعي'),u=el('input');u.type='password';u.dir='ltr';u.placeholder='Gemini أو OpenAI أو Claude أو OpenRouter';u.value=load('aikey','');
 var p=el('p','','المفتاح يُحفظ على هذا الجهاز فقط وينرسل لشركته فقط. البحث ممكن يكلفك حسب خطتك.');
 [p,u,btn('','حفظ',function(){save('aikey',u.value.trim());$('sheet').hidden=true;if(then&&u.value.trim())then()}),btn('','إلغاء',function(){$('sheet').hidden=true})].forEach(function(x){box.appendChild(x)});u.focus()}
function aiAsk(text,target){var key=load('aikey','');if(!key)return aiKey(function(){aiAsk(text,target)});
 var box=dialog(target?'بحث AI عن روابط «'+target.name+'»':'بحث AI عن قنوات'),i=el('input'),m=el('p',''),running=false;$('sheet').onclick=null;i.value=text||'';i.placeholder='مثال: قنوات أطفال عربية مجانية';
 var go_=btn(ic('spark'),'ابحث',function(){if(running||!i.value.trim())return;running=true;
   aiRun(key,target?'Find working live stream links for the TV channel "'+target.name+'"'+(target.c?' ('+target.c+')':'')+'. '+(i.value!==target.name?i.value:''):i.value,target,function(s){m.textContent=s}).then(function(r){running=false;m.textContent=r.links?'انضاف '+r.links+' رابط في '+r.ch+' قناة.':'ما لقيت روابط مجانية شغالة (فحصت '+r.tried+').';if(target&&cur===target&&!$('player').hidden&&r.links)title.textContent=cur.name+' ('+(si+1)+'/'+cur.s.length+')'}).catch(function(e){running=false;m.textContent='تعذر البحث: '+(e.message||e)})});
 [i,go_,btn('','تغيير المفتاح',function(){aiKey(function(){aiAsk(i.value,target)})}),btn('','إغلاق',function(){$('sheet').hidden=true;if($('player').hidden)render();else playBtn.focus()}),m].forEach(function(x){box.appendChild(x)});go_.focus()}
/* ---- الإعدادات ---- */
var set0=settings;settings=function(V){set0(V);
 V.appendChild(btn('','دمج نسخ القناة الواحدة: '+(set.merge?'مفعل':'متوقف'),function(){set.merge=set.merge?0:1;save('set',set);render()},'row wide'));
 [['retry','إعادة جلب الروابط لكل القنوات',refreshAll],['link','تصدير كل القنوات (M3U)',exportAll],['plus','استيراد ملف M3U',importAll],['spark','بحث AI عن قنوات',function(){aiAsk('',null)}],['gear','مفتاح الذكاء الاصطناعي',function(){aiKey()}]].forEach(function(o){V.appendChild(btn(ic(o[0]),o[1],o[2],'row wide'))})};
render();
