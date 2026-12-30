/* فلترة وإعادة جلب: يجلب من جديد، يفحص كل سيرفر، يصلح، يحذف الميت، ويصدّر M3U مضغوط */
var dead={},noSub={},CL=null,CL_TTL=216e5;
function clPrune(a){return a.filter(function(c){c.s=c.s.filter(function(u){return!dead[u[0]]});return c.s.length>0})}
function clHas(){for(var k in dead)return true;return false}
var clInit=init;init=function(D){clInit(D);if(clHas())all=clPrune(all)};
var clMine=mineAll;mineAll=function(){var fresh=!mc,m=clMine();if(fresh&&clHas())m=mc=clPrune(m);return m};
Promise.all([dbGet('dead'),dbGet('nosub')]).then(function(r){noSub=r[1]||{};if(!r[0])return;dead=r[0];if(clHas()){all=clPrune(all);mc=null;redraw()}});

function clFetch(u,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms);
 return fetch(u,{signal:c.signal,cache:'no-store'}).then(function(r){if(!r.ok||!r.body)throw r.status||0;var rd=r.body.getReader();
  return rd.read().then(function(x){if(!x.value||!x.value.length)throw 0;var d=new TextDecoder(),head=d.decode(x.value.slice(0,512),{stream:false}).replace(/^\uFEFF/,'').trim();
   if(head.indexOf('#EXTM3U')!==0){c.abort();return{head:head,url:r.url}}
   var text=d.decode(x.value,{stream:true});
   return(function more(){if(text.length>6e5){c.abort();return{head:head,text:text,url:r.url}}return rd.read().then(function(y){if(y.done)return{head:head,text:text,url:r.url};text+=d.decode(y.value,{stream:true});return more()})})()})
 }).then(function(x){clearTimeout(t);return x},function(e){clearTimeout(t);c.abort();throw e})}
function clLines(t){return t.split(/\r?\n/).map(function(l){return l.trim()}).filter(function(l){return l&&l[0]!=='#'})}
/* الرابط شغال فقط إذا وصلنا فعلاً لبيانات الفيديو */
/* retry = فشل مؤقت (مهلة أو شبكة أو خطأ سيرفر) يستاهل محاولة ثانية */
function clProbe(u,ms,depth,o){return clFetch(u,ms).then(function(x){
  if(!x.text)return x.head.charAt(0)==='<'?/<MPD/i.test(x.head):x.head.charAt(0)!=='{'&&!/\.m3u8(\?|$)/i.test(u);
  var list=clLines(x.text);if(!list.length||depth>2)return false;
  if(x.text.indexOf('#EXT-X-STREAM-INF')>-1){clSubs(u,x,ms);
   return clProbe(new URL(list[0],x.url).href,ms,depth+1,o).then(function(ok){return ok||list.length>1&&clProbe(new URL(list[list.length-1],x.url).href,ms,depth+1,o)})}
  if(x.text.indexOf('#EXTINF')<0)return false;
  return clProbe(new URL(list[list.length-1],x.url).href,ms,depth+1,o)
 }).catch(function(e){if(o){if(e&&(e.name==='AbortError'||e.name==='TypeError'))o.retry=o.net=true;else if(e===408||e===429||e>=500)o.retry=true}return false})}
function clSubs(master,x,ms){x.text.split(/\r?\n/).forEach(function(l){var m=/^#EXT-X-MEDIA:.*TYPE=SUBTITLES.*URI="([^"]+)"/.exec(l);if(!m)return;var s=new URL(m[1],x.url).href;
  clFetch(s,ms).then(function(y){return!y.text||!clLines(y.text).length},function(){return true}).then(function(empty){if(empty){(noSub[master]=noSub[master]||{})[s]=1;if(CL)CL.subs++}})})}

/* توحيد الرابط حتى نكشف السيرفر المكرر */
function clNorm(u){try{var x=new URL(u.trim());x.hash='';return x.href.replace(/\?$/,'')}catch(e){return u}}
function clHost(u){try{return new URL(u).host}catch(e){return u}}
/* فحص متوازي: الحاسبة 96 والموبايل 32، وبحد 6 لكل سيرفر. الموقع اللي ما يرد 12 مرة وما نجح ولا مرة نتخطى باقيه */
var CL_N=/Android/i.test(navigator.userAgent)?32:96;
function clPool(urls,ms,each,max,skip){return new Promise(function(done){var q=urls.slice(),busy={},run=0,fails=0,paused=false;max=max||CL_N;
 function step(){if(CL.stop)q.length=0;if(paused)return;
  if(q.length&&(!navigator.onLine||fails>max*3)){paused=true;return void(function wait(){fetch('https://iptv-org.github.io/api/countries.json',{cache:'no-store'}).then(function(){paused=false;fails=0;step()},function(){if(CL.stop){paused=false;return step()}CL.say('الإنترنت مقطوع أو ضعيف، أنتظر…');setTimeout(wait,5000)})})()}
  for(var i=0;i<q.length&&i<1500&&run<max;i++){var u=q[i],h=clHost(u);
   if(skip&&skip(u)){q.splice(i--,1);each(u,null);continue}
   if(CL.fail[h]>=12&&!CL.ok[h]){q.splice(i--,1);each(u,false,{gone:1});continue}
   if((busy[h]||0)>=6)continue;q.splice(i--,1);(function(u,h){busy[h]=(busy[h]||0)+1;run++;var o={};
    clProbe(u,ms,0,o).then(function(ok){busy[h]--;run--;if(ok){CL.ok[h]=1;fails=0}else if(o.net){CL.fail[h]=(CL.fail[h]||0)+1;fails++}each(u,ok,o);step()})})(u,h)}
  if(!q.length&&!run)done()}
 step()})}

function clSources(){var by={},n=0;return Promise.all(load('srcs',[]).concat(EXTRA).map(function(src){return getText(src).then(function(t){var name='';n++;t.split(/\r?\n/).forEach(function(l){l=l.trim();if(l.indexOf('#EXTINF')===0)name=bare(l.slice(l.lastIndexOf(',')+1));else if(name&&/^https?:/.test(l)){(by[name]=by[name]||[]).push(l);name=''}})}).catch(function(){})})).then(function(){return{by:by,n:n}})}

function clGroups(scope){var seen={},by={},out=[],owner={},dupC=0,dupS=0;
 mineAll().concat(all).forEach(function(c){
  if(scope==='arab'&&!isAr(c)||scope==='foreign'&&isAr(c))return;
  if(scope==='my'&&!(favs[c.id]||String(c.id).indexOf('my:')===0))return;
  var k=vkey(c)+'|'+(c.c||''),g=by[k];if(g){if(!seen[c.id])dupC++}else{g=by[k]={c:c,u:[],ids:[]};out.push(g)}seen[c.id]=1;g.ids.push(c.id);
  c.s.forEach(function(s){var n=clNorm(s[0]);if(owner[n]){dupS++;if(owner[n]!==g&&g.u.indexOf(n)<0)g.shared=1;return}owner[n]=g;g.u.push(s[0])})});
 return{list:out.filter(function(g){return g.u.length}),dupC:dupC+out.filter(function(g){return!g.u.length&&g.shared}).length,dupS:dupS}}

function cleanRun(mode){var quick=/!$/.test(mode),scope=mode.replace('!','');var box=dialog('فلترة وإعادة جلب (تنظيف)');$('sheet').onclick=null;
 var bar=el('progress'),m=el('p',''),st=el('p','');bar.max=100;bar.value=0;bar.style.width='100%';
 var x=btn('','إيقاف',function(){CL.stop=true;m.textContent='جاري الإيقاف…'});[bar,m,st,x].forEach(function(e){box.appendChild(e)});
 CL={stop:false,subs:0,fail:{},ok:{},say:function(t){m.textContent=t}};
 var res={},soft={},grp={},got=new Set(),cache={},G,S,total=0,n=0,good=0,last=0,t0,b0=0,fixed=0,prev=dead;
 function back(){dead=prev;all=clPrune(all);mc=null}
 function stat(force){var now=Date.now();if(!force&&now-last<400)return;last=now;var left=n-b0>50?Math.ceil((now-t0)/(n-b0)*(total-n)/6e4):0;
  bar.value=total?n*100/total:0;st.textContent=n+' / '+total+' سيرفر | شغال '+good+' | ميت '+(n-good)+(left?' | باقي تقريباً '+left+' دقيقة':'')}
 /* بالوضع السريع: أول سيرفر شغال يكفي للقناة */
 function skip(u){return quick&&got.has(grp[u])}
 function note(u,ok,o){n++;if(ok===null)return stat();res[u]=ok;soft[u]=!ok&&o&&o.retry&&!o.gone?1:0;if(!(o&&o.gone))cache[u]=[ok?1:0,Date.now(),soft[u]];if(ok){good++;if(grp[u])got.add(grp[u])}stat();if(n%2000===0)dbSet('chk',cache)}
 function alive(g){return g.u.some(function(u){return res[u]})}
 CL.say('1/6 أجلب القنوات من جديد من iptv-org…');
 ready.then(function(){dead={};mc=null;return fetchList().catch(function(){toast('تعذر الجلب الجديد، أكمل بالقائمة المحفوظة')})}).then(function(){
  CL.say('2/6 أدمج القنوات والسيرفرات المكررة…');return Promise.all([clSources(),dbGet('chk')])}).then(function(r){S=r[0];G=clGroups(scope);
  var urls=[],old=r[1]||{},todo=[];
  /* أول سيرفر لكل القنوات، بعدين الثاني وهكذا */
  for(var k=0,more_=true;more_;k++){more_=false;G.list.forEach(function(g){var u=g.u[k];if(u!==undefined){grp[u]=g;urls.push(u);more_=true}})}total=urls.length;t0=Date.now();
  urls.forEach(function(u){var h=old[u];/* استئناف: الفحص الأحدث من 6 ساعات ما يتعاد */ if(h&&Date.now()-h[1]<CL_TTL){res[u]=!!h[0];soft[u]=h[2]||0;cache[u]=h;n++;if(h[0]){good++;got.add(grp[u])}}else todo.push(u)});b0=n;
  CL.say('3/6 أفحص '+G.list.length+' قناة وكل سيرفراتها…');return clPool(todo,8000,note,0,skip)}).then(function(){
  if(CL.stop)return;var again=[];for(var u in res)if(!res[u]&&soft[u]&&!skip(u))again.push(u);
  CL.say('4/6 محاولة ثانية بمهلة أطول للي فشل ('+again.length+')…');n-=again.length;t0=Date.now();b0=n;return clPool(again,15000,note,CL_N/2,skip)}).then(function(){
  if(CL.stop)return;var cand={},list=[];
  G.list.forEach(function(g){if(alive(g))return;var more=(bare(g.c.name)&&S.by[bare(g.c.name)]||[]).slice(0,8);
   g.u.forEach(function(u){if(/\.m3u8(\?|$)/i.test(u))more.push(u.replace(/\.m3u8(\?|$)/i,'.ts$1'));if(/^http:/.test(u))more.push(u.replace(/^http:/,'https:'))});
   g.alt=more.filter(function(u){return!(u in res)});g.alt.forEach(function(u){if(!cand[u]){cand[u]=1;list.push(u)}})});
  total=list.length;n=good=b0=0;t0=Date.now();CL.say('5/6 أحاول أصلح القنوات الميتة بروابط بديلة…');
  return clPool(list,12000,note).then(function(){G.list.forEach(function(g){if(!g.alt)return;var ok=g.alt.filter(function(u){return res[u]});if(ok.length){fixed++;g.u=g.u.concat(ok);var c=g.c,add=ok.map(function(u){return[u,0]});found[c.id]=(found[c.id]||[]).concat(add);c.s=c.s.concat(add)}})})}).then(function(){
  dbSet('chk',cache);if(CL.stop){back();CL.say('توقف. اللي انفحص محفوظ، وإذا شغلته خلال 6 ساعات يكمل من مكانه.');x.textContent='إغلاق';x.onclick=function(){$('sheet').hidden=true};return}
  var live=G.list.filter(alive),bad=0,d={},u;
  for(u in prev)if(!res[u])d[u]=1;
  if(!live.length||live.length<G.list.length*.05){CL.say('أغلب القنوات فشلت، والأرجح المشكلة من الشبكة. ما حذفت شي.');back();dbSet('chk',{});x.textContent='إغلاق';x.onclick=function(){$('sheet').hidden=true};return}
  for(u in res)if(!res[u])d[u]=1;
  G.list.forEach(function(g){g.u.forEach(function(u){if(u in res&&!res[u])bad++})});
  dead=d;found=found||{};health={};save('health',health);
  CL.say('6/6 أحذف الميت وأجهز الملف…');
  return Promise.all([dbSet('dead',dead),dbSet('nosub',noSub),saveFound()]).then(function(){
   var lines=['#EXTM3U'];live.forEach(function(g){var c=g.c,done={};g.u.forEach(function(u){var k=clNorm(u);if(!res[u]||done[k])return;done[k]=1;
     lines.push('#EXTINF:-1 tvg-id="'+clq(c.id)+'" tvg-logo="'+clq(c.logo)+'" group-title="'+clq(c.cats[0]||'general')+'",'+String(c.name).replace(/[\r\n,]+/g,' '),u)})});
   all=clPrune(all);mc=null;bar.value=100;
   CL.say('خلص. '+live.length+' قناة شغالة، '+(G.list.length-live.length)+' انحذفت، '+fixed+' انصلحت.');
   st.textContent='سيرفرات ميتة: '+bad+' | قنوات مكررة اندمجت: '+G.dupC+' | سيرفرات مكررة: '+G.dupS+' | ترجمات فاضية انخفت: '+CL.subs;
   box.insertBefore(btn('','حفظ ملف ZIP',function(){clSave(lines.join('\n')+'\n')},'on'),x);x.textContent='تم';x.onclick=function(){$('sheet').hidden=true;render()}})
 }).catch(function(e){back();CL.say('صار خطأ: '+(e&&e.message||e));x.textContent='إغلاق';x.onclick=function(){$('sheet').hidden=true}})}
function clq(s){return String(s||'').replace(/["\r\n]/g,'')}

function clCrc(b){var t=[],i,k,c;for(i=0;i<256;i++){c=i;for(k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[i]=c>>>0}c=-1;for(i=0;i<b.length;i++)c=t[(c^b[i])&255]^c>>>8;return(c^-1)>>>0}
function clZip(name,text){var data=new TextEncoder().encode(text),nm=new TextEncoder().encode(name),packed=window.CompressionStream?new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer():Promise.resolve(data.buffer);
 return packed.then(function(p){var method=window.CompressionStream?8:0,crc=clCrc(data);
  function rec(a){var out=[];a.forEach(function(f){for(var i=0;i<f[1];i++)out.push(f[0]>>>8*i&255)});return new Uint8Array(out)}
  var common=[[20,2],[2048,2],[method,2],[0,2],[33,2],[crc,4],[p.byteLength,4],[data.length,4],[nm.length,2],[0,2]];
  var local=rec([[0x04034b50,4]].concat(common)),cen=rec([[0x02014b50,4],[20,2]].concat(common,[[0,2],[0,2],[0,2],[0,4],[0,4]]));
  var off=local.length+nm.length+p.byteLength,end=rec([[0x06054b50,4],[0,4],[1,2],[1,2],[cen.length+nm.length,4],[off,4],[0,2]]);
  return new Blob([local,nm,p,cen,nm,end],{type:'application/zip'})})}
function clSave(text){var A=window.App;
 if(A&&A.exportStart){var zip=!!A.exportZipStart,p=zip?A.exportZipStart(KEY):A.exportStart(KEY),i=0;if(!p)return toast('تعذر الحفظ على الجهاز.');toast('جاري الحفظ…');
  return void(function step(){var ok=A.exportWrite(text.slice(i,i+=60000),KEY);if(ok&&i<text.length){if(/[\uD800-\uDBFF]/.test(text.charAt(i-1))){ok=A.exportWrite(text.slice(i-1,++i),KEY)}return setTimeout(step,0)}
   ok=A.exportEnd(KEY)&&ok;toast(!ok?'تعذر الحفظ':zip?'انحفظ ZIP في '+p:'انحفظ M3U في '+p+' (ملف ZIP يحتاج تحديث APK)')})()}
 clZip('all-channels.m3u',text).then(function(b){var a=el('a');a.href=URL.createObjectURL(b);a.download='all-channels.zip';document.body.appendChild(a);a.click();a.remove()}).catch(function(){toast('تعذر ضغط الملف')})}

function clAsk(){sheet('وش تبي تفحص؟ (اترك التطبيق مفتوح)',[['arab!','العربية: سريع (سيرفر شغال لكل قناة)'],['foreign!','الأجنبية: سريع'],['all!','كل القنوات: سريع'],['my','المفضلة وقوائمي: كامل'],['arab','العربية: كامل (كل السيرفرات)'],['foreign','الأجنبية: كامل'],['all','كل القنوات: كامل (الأبطأ)']],'arab!',cleanRun)}
/* نخفي ترجمات البث الفاضية من قائمة الترجمة */
subMenu=function(){var bad=cur&&noSub[cur.s[si][0]]||{},l=[[-1,'بدون'],[-3,'الأصلية كما هي'],[-2,'عربي (ترجمة تلقائية)']];
 if(hls)hls.subtitleTracks.forEach(function(t,i){if(!bad[t.url])l.push([i,t.name||t.lang])});
 sheet('الترجمة',l,set.artr?-2:set.nosub?-1:tp>-1?tp:-3,function(x){set.artr=x===-2?1:0;set.nosub=x===-1?1:0;tp=x>-1?x:-1;save('set',set);startTr(true)})};
var clSettings=settings;settings=function(V){clSettings(V);
 V.appendChild(btn(ic('retry'),'جلب M3U نظيف (فلترة وإعادة جلب)',clAsk,'row wide'));
 if(clHas())V.appendChild(btn(ic('update'),'استرجاع القنوات المحذوفة',function(){dead={};Promise.all([dbSet('dead',dead),dbSet('chk',{})]).then(function(){location.reload()})},'row wide'))};
