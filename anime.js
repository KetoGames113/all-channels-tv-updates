(function(){
var J='https://api.jikan.moe/v4',mem={},queue=Promise.resolve(),ar=null,seq=0,hl=null,box,vid,current;
var S={tab:'pop',q:'',type:'',page:1,open:null,from:0};
var seen=load('aw',{}),fav=load('afav',{});
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
function json(u,o){var c=window.AbortController?new AbortController():null,t;o=o||{};if(c)o.signal=c.signal;
 return Promise.race([fetch(u,o).then(function(r){if(!r.ok){var e=new Error(r.status);e.status=r.status;throw e}return r.json()}),new Promise(function(_,no){t=setTimeout(function(){if(c)c.abort();no(new Error('timeout'))},7000)})]).then(function(x){clearTimeout(t);return x},function(e){clearTimeout(t);throw e})}
/* AniList: مصدر احتياطي إذا Jikan ما رد */
var down=0,F='idMal title{romaji english} coverImage{large} averageScore description(asHtml:false) episodes status nextAiringEpisode{episode}';
function conv(m){return{mal_id:m.idMal,title:m.title.romaji,title_english:m.title.english,images:{jpg:{image_url:m.coverImage.large}},score:m.averageScore?m.averageScore/10:null,synopsis:(m.description||'').replace(/<[^>]*>/g,''),episodes:m.episodes||(m.nextAiringEpisode?m.nextAiringEpisode.episode-1:null),status:m.status==='NOT_YET_RELEASED'?'Not yet aired':m.status}}
function anilist(p){var u=new URL(J+p),id=(/\/anime\/(\d+)$/.exec(u.pathname)||[])[1],g=u.searchParams,q,v={};
 if(/episodes$/.test(u.pathname))return Promise.reject(new Error('n/a'));
 if(id){q='query($id:Int){Media(idMal:$id,type:ANIME){'+F+'}}';v.id=+id}
 else{var sort=g.get('q')?'SEARCH_MATCH':g.get('filter')==='airing'?'TRENDING_DESC':g.get('filter')==='bypopularity'?'POPULARITY_DESC':'SCORE_DESC',ty={tv:'TV',movie:'MOVIE',ova:'OVA'}[g.get('type')];
  v.page=+g.get('page')||1;var args='type:ANIME,isAdult:false,sort:'+sort;
  if(g.get('q')){v.s=g.get('q');args+=',search:$s'}if(ty)args+=',format:'+ty;if(g.get('filter')==='airing')args+=',status:RELEASING';
  q='query($page:Int'+(v.s?',$s:String':'')+'){Page(page:$page,perPage:24){pageInfo{hasNextPage}media('+args+'){'+F+'}}}'}
 return json('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query:q,variables:v})}).then(function(r){if(id)return{data:conv(r.data.Media)};var P=r.data.Page;return{data:P.media.filter(function(m){return m.idMal}).map(conv),pagination:{has_next_page:P.pageInfo.hasNextPage}}})}
function jikan(p){if(mem[p])return Promise.resolve(mem[p]);
 var keep=function(x){return mem[p]=x};
 if(Date.now()<down)return anilist(p).then(keep);
 var run=queue.then(function(){return Date.now()<down?Promise.reject(new Error('down')):json(J+p)});
 queue=run.catch(function(){}).then(function(){return wait(400)});
 return run.catch(function(e){if(e.status!==404)down=Date.now()+3e5;return anilist(p)}).then(keep)}
/* المكتبات: المدمجة + مكتبات المستخدم، وتندمج حسب رقم MAL */
function getLib(u){return json(u+(u.indexOf('?')<0?'?':'&')+'t='+Date.now()).then(function(x){if(!x||!x.anime||typeof x.anime!=='object')throw new Error('format');return x.anime})}
/* مكتبات المستخدم: روابط فيديو مباشرة فقط (بدون صفحات مضمنة) */
function direct(e){return e&&/^https?:\/\//.test(e.url)&&(e.type==='m3u8'||e.type==='mp4'||(!e.type&&/\.(m3u8|mp4|webm)(\?|$)/i.test(e.url)))}
function merge(to,lib,own){Object.keys(lib).forEach(function(id){var a=lib[id];if(!/^\d+$/.test(id)||!a)return;var t=to[id]||(to[id]={title:'',poster:'',episodes:{}});t.title=t.title||a.title||'';t.poster=t.poster||a.poster||'';
 Object.keys(a.episodes||{}).forEach(function(n){if(!/^[1-9]\d*$/.test(n)||!Array.isArray(a.episodes[n]))return;var have=t.episodes[n]||[];a.episodes[n].forEach(function(e){if((own?direct(e):e&&e.url)&&!have.some(function(h){return h.url===e.url}))have.push(e)});if(have.length)t.episodes[n]=have})});return to}
function arabic(){if(ar)return Promise.resolve(ar);var urls=[ANIME_JSON].concat(load('alib',[]));
 return Promise.all(urls.map(function(u){return getLib(u).catch(function(){return null})})).then(function(a){var all={};a.forEach(function(lib,i){if(lib)merge(all,lib,i>0)});if(a.every(Boolean))ar=all;return all})}
function libraries(){var sh=$('sheet'),b=el('div'),u=el('input'),m=el('p','');sh.innerHTML='';sh.hidden=false;sh.onclick=null;u.placeholder='رابط المكتبة (JSON) https://';u.dir='ltr';
 function done(a){if(!save('alib',a)){m.textContent='تعذر الحفظ.';return}ar=null;sh.hidden=true;S.tab='ar';S.q='';render()}
 b.appendChild(el('b','','المكتبات'));b.appendChild(u);
 b.appendChild(btn(ic('plus'),'إضافة',function(){var x=u.value.trim(),a=load('alib',[]);if(!/^https?:\/\//.test(x)){m.textContent='اكتب رابط يبدأ بـ http';return}if(a.indexOf(x)>-1){m.textContent='المكتبة مضافة من قبل.';return}m.textContent='جاري الفحص…';
  getLib(x).then(function(lib){if(sh.hidden||!b.parentNode)return;if(!Object.keys(merge({},lib,true)).length){m.textContent='ما فيه أنمي بروابط فيديو مباشرة في هذي المكتبة.';return}done(load('alib',[]).concat(x))}).catch(function(){m.textContent='ما قدرت أقرأ المكتبة. تأكد من الرابط وصيغة الملف وإعداد CORS.'})}));
 load('alib',[]).forEach(function(x){var d=btn(ic('trash'),x,function(){done(load('alib',[]).filter(function(y){return y!==x}))});d.dir='ltr';d.style.wordBreak='break-all';b.appendChild(d)});
 b.appendChild(btn('','إلغاء',function(){sh.hidden=true}));b.appendChild(m);sh.appendChild(b);u.focus()}
function info(a){var i=a.images&&a.images.jpg;return{id:a.mal_id,t:a.title,e:a.title_english||'',p:i?i.large_image_url||i.image_url:'',sc:a.score}}
function poster(x){var l=el('div','logo'),i=el('img');l.innerHTML=ic('spark');if(x.p){i.onload=function(){l.innerHTML='';l.className='logo has';l.appendChild(i)};i.src=x.p}return l}
function acard(x){var b=btn('',null,function(){open(x)},'card an');b.appendChild(poster(x));var n=el('span','',x.t);n.dir='auto';b.appendChild(n);var s=seen[x.id];b.appendChild(el('small','',s?'آخر حلقة: '+s.last:x.sc?'التقييم '+x.sc:''));return b}
function alive(n){return n===seq&&view==='anime'}
function focusFirst(e){var f=e.querySelector('button');if(f)f.focus()}

window.animeHome=function(){S.open=null};
window.anime_=function(V){if(S.open)return detail(V,S.open);
 var i=el('input','wide'),chips=el('div','row wide'),grid=el('div','wide agrid'),timer;
 i.placeholder='ابحث عن أنمي (بالإنجليزي أفضل)';i.value=S.q;i.dir='auto';
 i.oninput=function(){clearTimeout(timer);timer=setTimeout(function(){S.q=i.value.trim();S.page=1;draw()},500)};
 [['pop','الأشهر'],['air','يعرض الآن'],['top','الأعلى تقييماً'],['ar','مترجم عربي'],['fav','المفضلة']].forEach(function(t){chips.appendChild(btn('',t[1],function(){S.tab=t[0];S.q=i.value='';S.page=1;[].forEach.call(chips.children,function(c){c.classList.remove('on')});this.classList.add('on');draw()},S.tab===t[0]?'on':''))});
 var TY={'':'كل الأنواع',tv:'مسلسلات',movie:'أفلام',ova:'OVA'},tb=btn('',TY[S.type],function(){var k=Object.keys(TY);S.type=k[(k.indexOf(S.type)+1)%k.length];tb.lastChild.textContent=TY[S.type];S.page=1;draw()});chips.appendChild(tb);chips.appendChild(btn(ic('plus'),'إضافة حلقة',addEpisode));chips.appendChild(btn(ic('link'),'المكتبات',libraries));
 V.appendChild(i);V.appendChild(chips);V.appendChild(grid);
 function add(a){a.forEach(function(x){grid.appendChild(acard(x))})}
 function draw(){var n=++seq;grid.innerHTML='';var last=Object.keys(seen).map(function(k){return seen[k]}).sort(function(a,b){return b.at-a.at}).slice(0,4);
  if(!S.q&&S.tab==='pop'&&last.length){var r=el('div','row wide');r.appendChild(el('b','','تابع المشاهدة'));last.forEach(function(s){r.appendChild(btn(ic('play'),s.x.t+' ('+s.last+')',function(){open(s.x)}))});grid.appendChild(r)}
  if(!S.q&&S.tab==='fav'){var f=Object.keys(fav).map(function(k){return fav[k]});if(!f.length)grid.appendChild(el('p','wide','المفضلة فاضية. أضف من صفحة الأنمي.'));return add(f)}
  if(!S.q&&S.tab==='ar')return arabic().then(function(m){if(!alive(n))return;var k=Object.keys(m);if(!k.length)grid.appendChild(el('p','wide','ما فيه حلقات عربية مضافة للآن. أضف مكتبة من زر المكتبات.'));add(k.map(function(id){return{id:+id,t:m[id].title||'MAL '+id,p:m[id].poster||''}}))});
  page(n,S.page)}
 function page(n,p){var msg=el('p','wide','جاري التحميل…');grid.appendChild(msg);
  var path=S.q?'/anime?sfw=true&limit=24&q='+encodeURIComponent(S.q):'/top/anime?sfw=true&limit=24'+(S.tab==='air'?'&filter=airing':S.tab==='pop'?'&filter=bypopularity':'');
  jikan(path+(S.type?'&type='+S.type:'')+'&page='+p).then(function(r){if(!alive(n))return;msg.remove();add(r.data.map(info));if(!r.data.length)grid.appendChild(el('p','wide','ما فيه نتائج.'));
   if(r.pagination&&r.pagination.has_next_page){var m=btn('','المزيد',function(){m.remove();page(n,p+1)},'wide');grid.appendChild(m)}}).catch(function(){if(!alive(n))return;msg.textContent='تعذر جلب البيانات.';var b=btn(ic('retry'),'إعادة المحاولة',function(){msg.remove();b.remove();page(n,p)},'wide');grid.appendChild(b)})}
 draw()};

function open(x){S.open=x;S.from=scrollY;page=0;render();scrollTo(0,0)}
function count(a){if(a.episodes)return Promise.resolve(a.episodes);if(a.status==='Not yet aired')return Promise.resolve(0);var u='/anime/'+a.mal_id+'/episodes';return jikan(u).then(function(r){var l=r.pagination.last_visible_page;return(l>1?jikan(u+'?page='+l):Promise.resolve(r)).then(function(z){return z.data.length?z.data[z.data.length-1].mal_id:0})})}
function detail(V,x){var n=++seq,head=el('div','row wide ahead'),txt=el('div','atxt'),story=el('p','','جاري التحميل…'),eps=el('div','wide eps'),ranges=el('div','row wide');
 var back=btn(ic('back'),'رجوع',function(){goBack()});
 var fb=btn(ic('star'),'المفضلة',function(){fav[x.id]?delete fav[x.id]:fav[x.id]=x;save('afav',fav);fb.className=fav[x.id]?'on':''},fav[x.id]?'on':'');
 var h=el('h2','',x.t);h.dir='auto';story.dir='auto';
 [back,fb,h,story].forEach(function(e){txt.appendChild(e)});head.appendChild(poster(x));head.appendChild(txt);
 [head,ranges,eps].forEach(function(e){V.appendChild(e)});back.focus();
 Promise.all([jikan('/anime/'+x.id).catch(function(){return null}),arabic()]).then(function(r){if(!alive(n))return;
  var a=r[0]&&r[0].data,m=r[1][x.id],extra=Math.max.apply(null,[0].concat(Object.keys((m&&m.episodes)||{}).map(Number),Object.keys(load('alink',{})).filter(function(k){return k.split(':')[0]==x.id}).map(function(k){return+k.split(':')[1]})));
  if(a){var y=info(a);x.e=y.e;x.sc=y.sc;if(!x.p){x.p=y.p;head.replaceChild(poster(x),head.firstChild)}if(/^MAL /.test(x.t))h.textContent=x.t=y.t}
  story.textContent=a?(a.score?'التقييم '+a.score+'. ':'')+(a.synopsis||'ما فيه قصة.'):'تعذر جلب التفاصيل.';
  (a?count(a):Promise.resolve(0)).catch(function(){return 0}).then(function(c){if(!alive(n))return;var total=Math.max(c,extra);
   if(!total){eps.appendChild(el('p','wide','ما فيه حلقات متاحة.'));return}
   var last=seen[x.id]&&seen[x.id].last;
   function show(start){eps.innerHTML='';for(var i=start;i<Math.min(start+100,total+1);i++)(function(i){var s=seen[x.id];var b=btn('',String(i),function(){current={x:x,n:i,total:total,btn:b};play()},(s&&s.seen[i]?'seen ':'')+(last===i?'last':''));b.setAttribute('data-ep',i);eps.appendChild(b)})(i)}
   if(total>100)for(var s=1;s<=total;s+=100)(function(s){ranges.appendChild(btn('',s+' - '+Math.min(s+99,total),function(){show(s)}))})(s);
   show(last?Math.floor((last-1)/100)*100+1:1);var t=eps.querySelector('.last')||eps.firstChild;if(t)t.focus()})})}

/* Consumet */
function cz(p){return json(ANIME_API.replace(/\/$/,'')+'/anime/'+ANIME_PROVIDER+p)}
var ids={};
function findId(x){if(ids[x.id])return Promise.resolve(ids[x.id]);var names=[x.t,x.e].filter(Boolean).map(function(s){return norm(s).replace(/[^a-z0-9\u0621-\u064a]/g,'')});
 return cz('/'+encodeURIComponent(x.t)).then(function(r){var hit=(r.results||[]).filter(function(a){return names.indexOf(norm(String(a.title)).replace(/[^a-z0-9\u0621-\u064a]/g,''))>-1})[0];if(!hit)throw 0;return ids[x.id]=hit.id})}
function consumet(x,n){if(!ANIME_API)return Promise.resolve([]);return findId(x).then(function(id){return cz('/info?id='+encodeURIComponent(id))}).then(function(i){var e=(i.episodes||[]).filter(function(e){return+e.number===n})[0];if(!e)return[];return cz('/watch?episodeId='+encodeURIComponent(e.id)).then(function(w){return(w.sources||[]).map(function(s){return{name:'Consumet',url:s.url,quality:s.quality||'',type:s.isM3U8?'m3u8':'mp4',subs:w.subtitles}})})}).catch(function(){return[]})}

/* إضافة حلقة من رابط: يقرأ اسم الملف ويخمن الأنمي والحلقة */
function parseName(n){n=n.replace(/\.(mp4|mkv|webm|m3u8)$/i,'').replace(/\[[^\]]*\]|\([^)]*\)/g,' ').replace(/[._]+/g,' ').replace(/\b(\d{3,4}p|[xh] ?26[45]|hevc|10bit|web-?dl|bluray|fhd|hd)\b/ig,' ').trim();
 var m=/(?:\bS\d+ ?E|\bEpisode ?|\bEP? ?|الحلقة ?| - ?)(\d{1,4})(?!\d)/i.exec(n)||/(\d{1,4})(?!.*\d)/.exec(n);
 return{title:(m?n.slice(0,m.index):n).replace(/[-\s]+$/,'').trim(),ep:m?+m[1]:1}}
function addEpisode(){var sh=$('sheet'),b=el('div'),u=el('input'),t=el('input'),ep=el('input'),msg=el('p',''),res=el('div'),url='';sh.innerHTML='';sh.hidden=false;sh.onclick=null;res.style.display='contents';
 u.placeholder='رابط الحلقة https://';u.dir='ltr';t.placeholder='اسم الأنمي';t.dir='auto';ep.placeholder='رقم الحلقة';ep.type='number';
 function find(){res.innerHTML='';if(!t.value.trim()){msg.textContent='اكتب اسم الأنمي ثم اضغط بحث.';return}msg.textContent='جاري البحث…';
  jikan('/anime?sfw=true&limit=5&q='+encodeURIComponent(t.value.trim())).then(function(r){msg.textContent=r.data.length?'اختر الأنمي للحفظ:':'ما فيه نتائج. عدّل الاسم.';res.innerHTML='';r.data.map(info).forEach(function(x){res.appendChild(btn('',x.t,function(){keep(x)}))})}).catch(function(){msg.textContent='تعذر البحث.'})}
 function keep(x){var n=parseInt(ep.value,10);if(!(n>0)){msg.textContent='اكتب رقم الحلقة.';return}
  var all=load('alink',{}),k=x.id+':'+n;all[k]=[url].concat((all[k]||[]).filter(function(y){return y!==url}));if(!save('alink',all)){msg.textContent='تعذر الحفظ.';return}
  fav[x.id]=x;save('afav',fav);sh.hidden=true;open(x)}
 function read(){url=u.value.trim();if(!/^https?:\/\//.test(url)){msg.textContent='اكتب رابط يبدأ بـ http';return}
  var id=(/pixeldrain\.com\/(?:u|api\/file)\/([\w-]+)/.exec(url)||[])[1];if(id)url='https://pixeldrain.com/api/file/'+id;msg.textContent='جاري قراءة الملف…';
  (id?json(url+'/info').then(function(i){return i.name}):Promise.resolve().then(function(){return decodeURIComponent(url.split('?')[0].split('/').pop())})).then(function(name){var p=parseName(name);t.value=p.title;ep.value=p.ep;find();if(/\.mkv$/i.test(name))res.parentNode.insertBefore(el('p','','تنبيه: ملف MKV وممكن ما يشتغل.'),res)}).catch(function(){msg.textContent='ما قدرت أقرأ اسم الملف. اكتب الاسم ورقم الحلقة ثم اضغط بحث.'})}
 [el('b','','إضافة حلقة'),u,btn(ic('link'),'اقرأ الرابط',read),t,ep,btn(ic('search'),'بحث',function(){if(!url)url=u.value.trim();if(/^https?:\/\//.test(url))find();else msg.textContent='الصق الرابط أولاً.'}),msg,res,btn('','إلغاء',function(){sh.hidden=true})].forEach(function(x){b.appendChild(x)});sh.appendChild(b);u.focus()}

/* المشغل */
function stop(){if(hl){hl.destroy();hl=null}if(vid){vid.ontimeupdate=vid.onerror=vid.onplaying=null;vid.pause();vid.removeAttribute('src');vid.load();vid=null}}
function mark(){var c=current,s=seen[c.x.id]||{seen:{},pos:{}};s.x=c.x;s.last=c.n;s.at=Date.now();s.seen[c.n]=1;seen[c.x.id]=s;save('aw',seen);c.btn.classList.add('seen')}
function play(){stop();if(!box){box=el('div');box.id='ap';document.body.appendChild(box)}box.hidden=false;box.innerHTML='';document.body.style.overflow='hidden';
 var c=current,top=el('div','abar'),stage=el('div','stage'),srv=el('div','abar'),back=btn(ic('back'),null,function(){goBack()});
 top.appendChild(back);var t=el('b','',c.x.t+' - الحلقة '+c.n);t.dir='auto';top.appendChild(t);
 [-1,1].forEach(function(d){var k=c.n+d;if(k<1||k>c.total)return;top.appendChild(btn('',d<0?'السابقة':'التالية',function(){var b=document.querySelector('[data-ep="'+k+'"]')||c.btn;current={x:c.x,n:k,total:c.total,btn:b};play()}))});
 [top,stage,srv].forEach(function(e){box.appendChild(e)});back.focus();stage.appendChild(el('p','','جاري جلب السيرفرات…'));
 Promise.all([arabic(),consumet(c.x,c.n)]).then(function(r){if(current!==c||box.hidden)return;
  var m=r[0][c.x.id],list=((m&&m.episodes&&m.episodes[c.n])||[]).map(function(s,i){return{name:'عربي: '+(s.name||'سيرفر '+(i+1)),url:s.url,quality:s.quality||'',type:s.type}}).concat((load('alink',{})[c.x.id+':'+c.n]||[]).map(function(u,i){return{name:'رابطي '+(i+1),url:u,type:/\.m3u8(\?|$)/i.test(u)?'m3u8':/\/(embed|e)\//i.test(u)?'embed':'mp4'}}),r[1]).filter(function(s){return/^https?:\/\//.test(s.url)});
  var addb=btn(ic('plus'),'إضافة رابط',function(){addLink(c)});
  if(!list.length){stage.firstChild.textContent='ما فيه رابط لهذي الحلقة.';srv.appendChild(addb);addb.focus();return}
  list.forEach(function(s){srv.appendChild(btn('',s.name+(s.quality?' '+s.quality:''),function(){source(s,stage);[].forEach.call(srv.children,function(b){b.className=''});this.className='on'}))});srv.appendChild(addb);srv.firstChild.click()})}
function addLink(c){var sh=$('sheet'),b=el('div'),u=el('input'),m=el('p',''),k=c.x.id+':'+c.n;sh.innerHTML='';sh.hidden=false;sh.onclick=null;u.placeholder='https://';u.dir='ltr';
 function done(a){var all=load('alink',{});a.length?all[k]=a:delete all[k];if(!save('alink',all)){m.textContent='تعذر الحفظ.';return}sh.hidden=true;play()}
 [el('b','','رابط الحلقة '+c.n),u,btn(ic('link'),'حفظ وتشغيل',function(){var v=u.value.trim();if(!/^https?:\/\//.test(v)){m.textContent='اكتب رابط يبدأ بـ http';return}done([v].concat(load('alink',{})[k]||[]))}),btn(ic('trash'),'حذف روابطي لهذي الحلقة',function(){done([])}),btn('','إلغاء',function(){sh.hidden=true}),m].forEach(function(x){b.appendChild(x)});sh.appendChild(b);u.focus()}
function source(s,stage){stop();stage.innerHTML='';var type=s.type||(/\.m3u8(\?|$)/i.test(s.url)?'m3u8':/\.(mp4|webm|mkv)(\?|$)/i.test(s.url)?'mp4':'embed');
 if(type==='embed'){if((window.App&&!window.KEY)||(window.Up&&!Up.embed)){stage.appendChild(el('p','','هذا السيرفر يحتاج تحديث التطبيق من صفحة الإصدارات (Releases).'));return}
  mark();if(window.Up){stage.appendChild(btn(ic('play'),'افتح المشغل',function(){Up.embed(s.url)}));return}
  var f=el('iframe');f.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');f.allow='autoplay; fullscreen; encrypted-media';f.allowFullscreen=true;f.src=s.url;stage.appendChild(f);return}
 var c=current,v=vid=el('video');v.controls=true;v.poster=$('v').poster;v.autoplay=true;v.setAttribute('playsinline','');stage.appendChild(v);
 var shown=false,err=function(){if(shown||vid!==v)return;shown=true;var m=el('p','aerr','هذا السيرفر ما يشتغل. جرب غيره.');stage.appendChild(m)},started=false;
 v.onerror=err;v.onplaying=function(){if(!started){started=true;mark()}};
 v.onloadedmetadata=function(){var p=seen[c.x.id]&&seen[c.x.id].pos[c.n];if(p&&p<v.duration-30)v.currentTime=p};
 v.ontimeupdate=function(){var s=seen[c.x.id];if(started&&s&&v.currentTime>10&&Math.abs(v.currentTime-(s.pos[c.n]||0))>5){s.pos[c.n]=v.currentTime;save('aw',seen)}};
 if(type==='m3u8'&&window.Hls&&Hls.isSupported()){var h=hl=new Hls();h.on(Hls.Events.ERROR,function(e,d){if(d.fatal)err()});
  h.on(Hls.Events.MANIFEST_PARSED,function(){if(h.levels.length<2)return;var q=btn('','الجودة: تلقائي',function(){var i=h.currentLevel+1;if(i>=h.levels.length)i=-1;h.currentLevel=i;q.lastChild.textContent='الجودة: '+(i<0?'تلقائي':(h.levels[i].height||i+1)+'p')},'aq');stage.appendChild(q)});
  h.loadSource(s.url);h.attachMedia(v)}else v.src=s.url;
 (s.subs||[]).forEach(function(x){if(!/thumb/i.test(x.lang||''))fetch(x.url).then(function(r){return r.text()}).then(function(t){var k=el('track');k.kind='subtitles';k.label=x.lang;k.src=URL.createObjectURL(new Blob([t],{type:'text/vtt'}));v.appendChild(k)}).catch(function(){})})}

window.animeBack=function(){if(box&&!box.hidden){stop();box.hidden=true;box.innerHTML='';document.body.style.overflow='';current.btn.focus();return true}
 if(view==='anime'&&S.open){S.open=null;render();scrollTo(0,S.from);focusFirst($('view').querySelector('.agrid'));return true}return false};
document.addEventListener('keydown',function(e){if(!vid)return;if(e.key==='MediaPlayPause')vid.paused?vid.play():vid.pause();if(e.key==='MediaRewind')vid.currentTime-=10;if(e.key==='MediaFastForward')vid.currentTime+=10});
})();
