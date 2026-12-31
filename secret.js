/* المساحة السرية: تخزين مستقل، ما تدخل في البحث ولا السجل ولا التصدير ولا المشاركة */
(function(){var data=null,box=null,stack=[],picking=0,taps=0,last=0,sh={},q=[],run=0,after=null,plist=[],P=$('player'),bar=null;
function load_(){return dbGet('secret').then(function(x){data=x||{name:'',lists:[]}})}
function keep(){return dbSet('secret',data).then(function(ok){if(!ok)toast('تعذر الحفظ على الجهاز')})}
$('nav').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.textContent.trim()!=='قوائمي'){taps=0;return}
 var n=Date.now();taps=n-last<1200?taps+1:1;last=n;if(taps>=5){taps=0;load_().then(function(){stack=[];data.name?show(home):show(naming)})}},true);
function show(fn){stack.push(fn);draw()}
function draw(){q=[];after=null;if(!box){box=el('div');box.id='secret';document.body.appendChild(box)}box.innerHTML='';stack[stack.length-1]()}
function exit(){closeP();q=[];if(box)box.remove();box=null;stack=[];data=null;plist=[]}
function back(){stack.pop();stack.length?draw():exit()}
function head(t){var h=el('div','shead');h.appendChild(btn(ic('back'),null,back));var b=el('b','',t);b.dir='auto';h.appendChild(b);h.appendChild(btn(ic('close'),null,exit));box.appendChild(h)}
function input(ph,v){var i=el('input','wide');i.placeholder=ph;i.value=v||'';box.appendChild(i);return i}
function row(t,f){var b=btn('',t,f,'row wide');box.appendChild(b);return b}
function naming(){head('قوائمي السرية');var i=input('سمّ مساحتك السرية',data.name);row('حفظ',function(){data.name=i.value.trim()||'قوائمي السرية';keep();stack=[];show(home)})}
function home(){head(data.name);row('+ إضافة رابط أو قائمة',function(){show(adding)});row('تغيير الاسم',function(){show(naming)});
 data.lists.forEach(function(l){var r=el('div','srow');r.appendChild(btn('',l.n+' ('+channels(l).length+')',function(){show(listView(l))},'row'));
  var d=btn('','حذف',function(){show(confirmDel(l))},'row del');r.appendChild(d);box.appendChild(r)});
 if(!data.lists.length)box.appendChild(el('p','','ما فيه قنوات لسا'))}
function confirmDel(l){return function(){head('حذف «'+l.n+'»؟');row('نعم احذف',function(){data.lists.splice(data.lists.indexOf(l),1);keep();stack=[home];draw()});row('إلغاء',back)}}
function parse(t){var out=[],info=null;t.split(/\r?\n/).forEach(function(s){s=s.trim();if(/^#EXTINF/i.test(s))info=s;else if(/^https?:|^rtmp:|^rtsp:/i.test(s)){out.push([info?info.slice(info.lastIndexOf(',')+1).trim():'قناة '+(out.length+1),s,info&&(/tvg-logo="([^"]*)"/i.exec(info)||[])[1]||'']);info=null}});return out}
function adding(){head('إضافة');var u=input('رابط قناة أو رابط M3U'),n=input('الاسم'),msg;
 function add(items){if(!items.length){msg.textContent='ما لقيت قنوات';return}data.lists.push({n:n.value.trim()||'قائمة '+(data.lists.length+1),items:items});msg.textContent='جاري الحفظ…';keep().then(back)}
 function one(x){add([[n.value.trim()||'قناة',x,'']])}
 row('إضافة',function(){var x=u.value.trim();if(!/^(https?|rtmp|rtsp):/i.test(x)){msg.textContent='الرابط غير صحيح';return}
  var isList=/get\.php|type=m3u|\.m3u(\?|$)/i.test(x);if(!isList&&/\.(m3u8|ts|mp4|mkv)(\?|$)/i.test(x))return one(x);
  msg.textContent='جاري التنزيل…';fetch(x).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){if(/#EXT-X-/.test(t))return one(x);var p=parse(t);p.length||isList?add(p):one(x)}).catch(function(){msg.textContent='تعذر تنزيل القائمة'})});
 var f=el('input');f.type='file';f.hidden=true;f.onchange=function(){picking=0;var file=f.files[0];if(!file)return;var r=new FileReader();r.onload=function(){if(!n.value)n.value=file.name;add(parse(String(r.result)))};r.readAsText(file)};box.appendChild(f);
 row('رفع ملف M3U من الجهاز',function(){picking=Date.now();f.click()});msg=el('p');box.appendChild(msg)}
/* القنوات بنفس الاسم تندمج وروابطها تصير سيرفرات. الشعار من القائمة، وإلا من الدليل المحمل على الجهاز */
function key(n){return norm(n).replace(/\b(fhd|uhd|hd|sd|4k|hevc|h265|\d{3,4}p)\b/g,'').replace(/[^a-z0-9\u0621-\u064A+]+/g,' ').trim()||n}
/* شعارات الدليل تنحسب مرة وحدة بس، مو لكل قائمة */
var LOGOS=null;function logos_(){if(!LOGOS&&all.length){LOGOS={};all.forEach(function(c){if(c.logo)LOGOS[key(c.name)]=c.logo})}return LOGOS||{}}
function channels(l){if(l._c)return l._c;var by={},out=[],logos=logos_();
 l.items.forEach(function(x){var k=key(x[0]),c=by[k];if(!c){c=by[k]={priv:1,id:'s:'+l.n+':'+k,name:x[0],logo:x[2]||'',c:'',cats:[],s:[],have:{}};out.push(c)}
  if(!c.logo)c.logo=x[2]||'';if(!c.have[x[1]]){c.have[x[1]]=1;streams([[x[1],0]]).forEach(function(s){c.s.push(s)})}});
 out.forEach(function(c){if(!c.logo)c.logo=logos[key(c.name)]||''});
 Object.defineProperty(l,'_c',{value:out,writable:true,configurable:true,enumerable:false});return out}
function paint(c){if(!box)return;[].forEach.call(box.querySelectorAll('.card'),function(b){if(b.getAttribute('data-id')===c.id)badge(b,c.id in sh?sh[c.id]:-1)})}
/* فحص قنوات الصفحة المعروضة، ويتوقف وقت المشاهدة بملء الشاشة */
function pump_(){var max=P.hidden?4:0;/* وقت المشاهدة ما نفحص: يأخر التشغيل ويستهلك اتصالات الاشتراك */while(run<max&&q.length)(function(c){if(c.id in sh)return;run++;var i=0,mine_=sh;
  (function next(){test(c.s[i][0]).then(function(ok){if(!ok&&++i<c.s.length&&i<6)return next();run--;if(navigator.onLine){mine_[c.id]=ok?1:0;if(ok&&i)c.s.unshift(c.s.splice(i,1)[0]);paint(c)}if(box&&after&&!q.length&&!run){var f=after;after=null;f()}else if(after){var e=box&&box.querySelector('.sprog');if(e)e.textContent='جاري الفحص، باقي '+(q.length+run)}pump_()})})()})(q.shift())}
setInterval(function(){if(box)pump_()},2000);
function card_(c){var b=btn('',null,function(){openP(c)},'card'),l=el('div','logo');l.innerHTML=ic('channel-placeholder');if(c.logo){var i=el('img');i.loading='lazy';i.onload=function(){l.className='logo has'};i.onerror=function(){l.innerHTML=ic('channel-placeholder')};l.innerHTML='';l.className='logo has';l.appendChild(i);i.src=c.logo}
 b.appendChild(l);var nm=el('span','nm',c.name);nm.dir='auto';b.appendChild(nm);b.setAttribute('data-id',c.id);if(c.s.length>1)b.appendChild(el('em','num','×'+c.s.length));if(c.id in sh)badge(b,sh[c.id]);return b}
function listView(l){var find='',page=0;return function(){head(l.n);var s=input('ابحث',find),sb=btn('','',function(){sheet('ترتيب حسب',SORTS.map(function(x){return x[0]==='new'?['new','عكس ترتيب القائمة (الأحدث أولاً)']:x}),data.sort||'',function(x){data.sort=x;keep();page=0;fill()})},'row wide'),pr=el('p','sprog'),g=el('div','sgrid'),pg=el('div','spg');box.appendChild(sb);box.appendChild(pr);box.appendChild(g);box.appendChild(pg);
 function fill(){g.innerHTML='';after=null;pr.textContent='';var k=data.sort||'';sb.textContent='ترتيب: '+(k==='new'?'عكس ترتيب القائمة':sortName(k));pg.innerHTML='';var f_=norm(find),ch=channels(l),found_=f_?ch.filter(function(c){return norm(c.name).indexOf(f_)>-1}):ch,at={};ch.forEach(function(c,i){at[c.id]=i});var a=sortBy(found_,k,function(c){return c.id in sh?sh[c.id]:-1},data.seen||{},function(c){return-at[c.id]}),here=a.slice(page*60,page*60+60);plist=a;
  here.forEach(function(c){g.appendChild(card_(c))});if(page)pg.appendChild(btn('','السابق',function(){page--;fill()},'row'));if((page+1)*60<a.length)pg.appendChild(btn('','التالي',function(){page++;fill()},'row'));var todo=needsTest(k)?found_.filter(function(c){return!(c.id in sh)}):[];if(todo.length){after=fill;pr.textContent='جاري الفحص، باقي '+todo.length;q=todo}else q=here.slice();pump_()}
 s.oninput=function(){find=s.value;page=0;fill()};fill();
 row('إعادة فحص القنوات',function(){sh={};fill()});
 row('عرض ملف M3U',function(){show(function(){head(l.n+'.m3u');var p=el('pre','',['#EXTM3U'].concat(l.items.slice(0,500).map(function(x){return'#EXTINF:-1,'+x[0]+'\n'+x[1]})).join('\n'));p.dir='ltr';box.appendChild(p)})});
 row('حذف القائمة',function(){show(confirmDel(l))})}}
/* المشغل الأصلي نفسه، بدون سجل ولا مفضلة ولا بحث عن روابط */
var saveT;function later(){clearTimeout(saveT);var d=data;saveT=setTimeout(function(){dbSet('secret',d)},4000)}
function openP(c){(data.seen=data.seen||{})[c.id]=Date.now();later();
 /* آخر سيرفر اشتغل يصير الأول */var b=(data.best||{})[c.id];for(var j=1;j<c.s.length;j++)if(c.s[j][0]===b){c.s.unshift(c.s.splice(j,1)[0]);break}tp=-1;cur=c;P.hidden=false;document.body.style.overflow=P.classList.contains('mini')?'':'hidden';buildUI();fit=set.fit;v.style.objectFit=['contain','cover','fill'][fit];ui.style.setProperty('--b',set.btn+'px');v.defaultPlaybackRate=v.playbackRate=set.speed;play(0);if(!P.classList.contains('mini'))playBtn.focus();poke()}
var mark0=mark;mark=function(id,s){if(cur&&cur.priv&&cur.id===id){if(s||navigator.onLine){sh[id]=s;paint(cur);if(s&&data&&cur.s[si]){(data.best=data.best||{})[id]=cur.s[si][0];later()}}return}mark0(id,s)};
var fail0=fail;fail=function(){if(!cur.priv)return fail0();if(si+1<cur.s.length)return play(si+1);stop();mark(cur.id,0);spin('هذي القناة ما تشتغل الآن',true);ui.classList.remove('off')};
var zap0=zap;zap=function(d){if(!cur.priv)return zap0(d);var i=plist.indexOf(cur);if(plist.length)openP(plist[((i<0?0:i+d)+plist.length)%plist.length])};
var vars0=variantsOf;variantsOf=function(c){return c.priv?[c]:vars0(c)};
/* المشغل المصغر: شريط تحت قائمة القنوات */
function mini(on){P.classList.toggle('mini',on);document.body.classList.toggle('has-mini',on);document.body.style.overflow=on||P.hidden?'':'hidden';if(!on&&!P.hidden)poke()}
function closeP(){if(!P.hidden){stop();P.hidden=true}mini(false);document.body.style.overflow=''}
bar=el('div');bar.id='mbar';bar.dir='ltr';
[['prev',function(){zap(-1)}],['play',function(){v.paused?v.play():v.pause()}],['next',function(){zap(1)}],['fit',function(){mini(false)}],['close',closeP]].forEach(function(a){bar.appendChild(btn(ic(a[0]),null,a[1]))});P.appendChild(bar);
var ui2=buildUI;buildUI=function(){ui2();if(set.tv)return;var b=btn('⤓',null,function(){mini(true)},'gx-mini');b.title='مشغل مصغر';ui.querySelector('.top').appendChild(b)};
var gb=window.goBack;window.goBack=function(){
 if(!$('sheet').hidden)return gb();
 if(!P.hidden&&!P.classList.contains('mini')){var r=gb();if(P.hidden)mini(false);return r}
 if(box){back();return true}
 if(!P.hidden){P.hidden=true;var h=gb();P.hidden=false;if(!h)closeP();return true}
 return gb()};
/* فوق المساحة السرية لما المشغل يعرض قناة سرية */
new MutationObserver(function(){document.body.classList.toggle('priv',!!box);if(P.hidden&&P.classList.contains('mini'))mini(false)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',function(){if(document.hidden&&box&&Date.now()-picking>120000)exit()});
})();
