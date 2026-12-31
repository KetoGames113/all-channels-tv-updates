// رابط سيرفر Consumet الخاص بك (فاضي = معطل)، مثل: 'https://my-consumet.example.com'
var ANIME_API='',ANIME_PROVIDER='hianime';
var ANIME_JSON='https://raw.githubusercontent.com/KetoGames113/all-channels-tv-updates/main/arabic_anime.json';
var $=function(i){return document.getElementById(i)},v=$('v');
function load(k,d){try{return JSON.parse(localStorage[k])}catch(e){return d}}
function save(k,x){try{localStorage[k]=JSON.stringify(x);return true}catch(e){return false}}
function ic(n){return'<img class="ic" alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ICONS[n]||ICONS.tv)+'">'}
function art(n){var d=el('div','state wide');d.innerHTML=ic(n);return d}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(h,label,f,c){var b=el('button',c);b.innerHTML=h;if(label)b.appendChild(el('span','',label));b.onclick=f;return b}
var CATS=[['','الكل','globe'],['sports','رياضة','ball'],['music','أغاني','music'],['series','مسلسلات','film'],['movies','أفلام','film'],['animation','أنمي','spark'],['kids','أطفال','kid'],['news','أخبار','news'],['religious','دينية','moon'],['documentary','وثائقي','globe'],['entertainment','ترفيه','spark'],['general','عامة','tv'],['comedy','كوميديا','kid'],['cooking','طبخ','tv'],['education','تعليم','news'],['culture','ثقافة','globe']];
var set=Object.assign({per:40,w:150,r:'16/10',hide:3,btn:38,step:10,fit:0,speed:1,group:1,merge:1,links:0,sliders:1,hideBad:0,z:1,cols:0,artr:0,lbg:'#e9eff2'},load('set',{})),favs=load('favs',{}),recent=load('recent',[]),mine=load('mine',[]),lists=load('lists',[]),found=load('found',{});
/* التلفاز وضع خفيف: بدون فحص بالخلفية ولا دمج ولا تجميع ولا تنزيلات تلقائية */
if(set.tv===undefined&&window.App&&App.isTv&&App.isTv()){set.tv=1;save('set',set)}
function norm(s){return s.toLowerCase().replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
var AR={'ا':'a','ب':'b','ت':'t','ث':'t','ج':'g','ح':'h','خ':'k','د':'d','ذ':'d','ر':'r','ز':'z','س':'s','ش':'s','ص':'s','ض':'d','ط':'t','ظ':'z','غ':'g','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n'};
function skel(s){return norm(s).replace(/(^| )ال/g,' ').replace(/[\u0621-\u064A]/g,function(c){return AR[c]||''}).replace(/sh/g,'s').replace(/p/g,'b').replace(/v/g,'f').replace(/[cq]/g,'k').replace(/j/g,'g').replace(/[aeiouwyh\W_]/g,'').replace(/(.)\1+/g,'$1')}
var all=[],countries=[],view='home',cat='',country='',page=0,list=[],cur,si=0,hls,timer,hide,last,actx,gain,fit=0;
/* روابط .ts الخام ما يشغلها HLS: نجرب نسخة m3u8 أولاً (متوفرة في كثير من السيرفرات) ثم الرابط الأصلي */
function streams(s){s=Array.isArray(s)?s:[];return[].concat.apply([],s.map(function(x){return/\.ts(\?|$)/i.test(x[0])?[[x[0].replace(/\.ts(\?|$)/i,'.m3u8$1'),x[1]],x]:[x]}))}
function Ch(a){this.id=a[0];this.name=a[1];this.alt=a[2]||'';this.c=a[3];this.cats=a[4]||[];this.logo=a[5]||'';this.num=a[7]||0;this.s=withFound(a[0],streams(a[6]))}
Object.defineProperties(Ch.prototype,{n:{get:function(){return this._n||(this._n=norm(this.name+' '+this.alt))}},k:{get:function(){return this._k===undefined?(this._k=skel(this.name||'')):this._k}}});
function mk(a){return new Ch(a)}
/* الروابط اللي لقيناها لقنوات ما كان إلها رابط تنحفظ على الجهاز */
function withFound(id,s){(found[id]||[]).forEach(function(u){if(!s.some(function(x){return x[0]===u[0]}))s.push(u)});return s}
function init(D){var dn;try{dn=new Intl.DisplayNames(['ar'],{type:'region'})}catch(e){}
 countries=D.co.map(function(c){var n=c[1];try{n=dn.of(c[0])||n}catch(e){}return{code:c[0],name:n,n:norm(n+' '+c[1])}});
 all=D.ch.map(mk)}
var mc=null;
function mineAll(){return mc||(mc=mine.map(mk))}
function every(){return mineAll().concat(all)}
/* عربي: اسم بحروف عربية أو فيه arab، أو قناة من دولة عربية */
function isAr(c){return/[\u0621-\u064A]|arab/i.test(c.name)||/^(AE|BH|DZ|EG|IQ|JO|KW|LB|LY|MA|MR|OM|PS|QA|SA|SD|SY|TN|YE)$/.test(c.c)}
var LANGS=['الكل','عربي','أجنبي'];
function sheet(title,items,sel,cb,search){var s=$('sheet'),box=el('div'),ul=el('div'),from=document.activeElement;s.innerHTML='';s.hidden=false;ul.style.display='contents';box.appendChild(el('b','',title));
 function close(){s.hidden=true;from.focus()}
 function draw(q){ul.innerHTML='';items.forEach(function(x){if(!q||norm(x[1]).indexOf(q)>-1||(x[2]||'').indexOf(q)>-1){var o=btn('',x[1],function(){close();cb(x[0])},x[0]===sel?'on':'');if(x[3])o.insertBefore(flag(x[3]),o.firstChild);ul.appendChild(o)}})}
 if(search){var i=el('input');i.placeholder='اكتب اسم الدولة';i.oninput=function(){draw(norm(i.value))};box.appendChild(i)}
 box.appendChild(ul);s.appendChild(box);draw('');s.onclick=function(e){if(e.target===s)close()};(box.querySelector('input,.on')||ul.firstChild||box).focus()}
function card(c){var b=btn('',null,function(){last=b;if(view==='lists'&&editing&&curList()){toggleIn(curList(),c.id);render();return}open_(c)},'card'),l=el('div','logo');l.innerHTML=ic('channel-placeholder');if(c.logo){var i=el('img');i.onload=function(){l.innerHTML='';l.className='logo has';l.appendChild(i)};i.src=c.logo}b.appendChild(l);var nm=el('span','nm',c.name);nm.dir='auto';b.appendChild(nm);b.setAttribute('data-id',c.id);b.oncontextmenu=function(e){e.preventDefault();last=b;pickList(c)};if(c.c)b.appendChild(flag(c.c));badge(b,state(c.id));return b}
function groupCard(g){var m=g.m,logo=m.filter(function(c){return c.logo})[0],b=card({id:'g:'+g.key,name:g.name,logo:logo?logo.logo:''});b.onclick=function(){grp=g;grpBack={y:scrollY,page:page,shown:shown};page=0;render();scrollTo(0,0);var f=$('view').querySelector('.card');if(f)f.focus()};b.oncontextmenu=null;b.classList.add('grp');b.appendChild(el('em','num',String(m.length)));b.title=m.length+' قنوات';return b}
function closeGroup(){var key=grp.key,o=grpBack;grp=null;page=o.page;render();if(!set.per&&o.shown>shown){addCards(items.slice(shown,o.shown));shown=o.shown}var f=$('view').querySelector('[data-id="g:'+key+'"]');scrollTo(0,o.y);if(f)f.focus()}
/* ---- القوائم المخصصة ---- */
function saveLists(){if(!save('lists',lists))toast('تعذر الحفظ. مساحة الجهاز لا تكفي.')}
function toggleIn(L,id){var i=L.ids.indexOf(id);i<0?L.ids.push(id):L.ids.splice(i,1);saveLists();return i<0}
function dialog(title){var s=$('sheet'),box=el('div');s.innerHTML='';s.hidden=false;s.onclick=function(e){if(e.target===s)s.hidden=true};box.appendChild(el('b','',title));s.appendChild(box);return box}
function askName(title,old,cb){var box=dialog(title),i=el('input');i.value=old;i.placeholder='اسم القائمة';
 function ok(){var n=i.value.trim();if(!n)return i.focus();$('sheet').hidden=true;cb(n)}
 i.onkeydown=function(e){if(e.key==='Enter')ok()};[i,btn('','حفظ',ok),btn('','إلغاء',function(){$('sheet').hidden=true})].forEach(function(x){box.appendChild(x)});i.focus()}
function newList(name){var L={id:'l'+Date.now(),name:name,ids:[]};lists.push(L);saveLists();return L}
function pickList(c){var box=dialog('إضافة «'+c.name+'» إلى');
 lists.forEach(function(L){var has=function(){return L.ids.indexOf(c.id)>-1},b=btn('','',null,has()?'on':'');function txt(){b.textContent=(has()?'✓ ':'')+L.name;b.className=has()?'on':''}b.onclick=function(){toggleIn(L,c.id);txt()};txt();box.appendChild(b)});
 box.appendChild(btn(ic('plus'),'قائمة جديدة',function(){askName('قائمة جديدة','',function(n){toggleIn(newList(n),c.id);toast('انضافت القناة إلى «'+n+'»')})}));
 box.appendChild(btn('','تم',function(){$('sheet').hidden=true;if($('player').hidden){var y=scrollY;render();scrollTo(0,y)}else playBtn.focus()}));(box.querySelector('button')).focus()}
function addToList(L){var box=dialog('إضافة قنوات إلى «'+L.name+'»'),i=el('input'),r=el('div'),t;i.placeholder='ابحث عن قناة';r.style.display='contents';
 function draw(){r.innerHTML='';if(!i.value.trim())return;SMART.search(every(),i.value,null,skel).slice(0,40).forEach(function(c){var b=btn('','',null);function txt(){var h=L.ids.indexOf(c.id)>-1;b.textContent=(h?'✓ ':'+ ')+c.name+(c.c?' · '+c.c:'');b.className=h?'on':''}b.onclick=function(){toggleIn(L,c.id);txt()};txt();r.appendChild(b)})}
 i.oninput=function(){clearTimeout(t);t=setTimeout(draw,300)};var done=btn('','تم',function(){$('sheet').hidden=true;render()});[i,done,r].forEach(function(x){box.appendChild(x)});$('sheet').onclick=null;i.focus()}
function listsHome(V){$('pager').innerHTML='';list=[];items=[];
 V.appendChild(btn(ic('plus'),'قائمة جديدة',function(){askName('قائمة جديدة','',function(n){lid=newList(n).id;$('q').value='';render()})},'row wide'));
 lists.forEach(function(L){V.appendChild(btn(ic('film'),L.name+' ('+L.ids.length+')',function(){lid=L.id;page=0;$('q').value='';render()},'row wide'))});
 if(!lists.length)V.appendChild(el('p','','اعمل قائمة وضيف فيها القنوات اللي بدك ياها.'))}
function listTools(V){var L=curList();
 V.appendChild(btn(ic('back'),'كل القوائم · '+L.name,function(){lid=null;editing=false;render()},'row wide'));
 V.appendChild(btn(ic('plus'),'إضافة قنوات',function(){addToList(L)},'row wide'));
 V.appendChild(btn(ic('trash'),editing?'خلصت الإزالة':'إزالة قنوات',function(){editing=!editing;render()},'row wide'+(editing?' on':'')));
 V.appendChild(btn(ic('gear'),'تغيير اسم القائمة',function(){askName('اسم القائمة',L.name,function(n){L.name=n;saveLists();render()})},'row wide'));
 V.appendChild(btn(ic('link'),'إرسال القائمة لجهاز ثاني',function(){shareSend(L)},'row wide'));
 V.appendChild(btn(ic('trash'),'حذف القائمة',function(){var box=dialog('حذف «'+L.name+'»؟');[btn('','نعم، احذف',function(){lists=lists.filter(function(x){return x!==L});saveLists();$('sheet').hidden=true;lid=null;render()}),btn('','إلغاء',function(){$('sheet').hidden=true})].forEach(function(x){box.appendChild(x)});box.querySelector('button').focus()},'row wide'));
 if(editing)V.appendChild(el('p','','اضغط على القناة لإزالتها من القائمة.'))}
var items=[];
var NAV=[['home','home','الرئيسية'],['matches','ball','المباريات'],['fav','star','المفضلة'],['mine','plus','قنواتي'],['lists','film','قوائمي'],['settings','gear','الإعدادات']];
function go(x){if(window.animeHome)animeHome();view=x;page=0;grp=null;lid=null;editing=false;if(x==='lists')$('q').value='';render()}
var grp=null,grpBack=null,lid=null,editing=false;
function curList(){return lists.filter(function(l){return l.id===lid})[0]}
function render(){var V=$('view'),name;$('nav').innerHTML='';NAV.forEach(function(n){if(n[0]==='matches'&&!window.matches_)return;if(n[0]===view)name=n[2];$('nav').appendChild(btn(ic(n[1]),n[2],function(){go(n[0]);document.querySelector('#nav .on').focus()},n[0]===view?'on':''))});
 $('h').textContent=name;V.innerHTML='';$('pager').innerHTML='';var browse=view==='home'||view==='fav'||view==='mine'||(view==='lists'&&!!curList());
 $('q').hidden=$('co').hidden=!browse;$('cats').hidden=view!=='home'||!!grp;document.body.style.setProperty('--w',set.w+'px');document.body.style.setProperty('--r',set.r);
 document.body.style.setProperty('--z',set.z);document.body.style.setProperty('--lbg',set.lbg);V.style.gridTemplateColumns=set.cols?'repeat('+set.cols+',minmax(0,1fr))':'';V.classList.toggle('dense',set.cols>=4);
 if(view==='settings')return settings(V);if(view==='matches')return window.matches_(V);if(view==='anime')return window.anime_&&window.anime_(V);
 var co=countries.filter(function(c){return c.code===country})[0];$('co').innerHTML=co?'':ic('globe');if(co)$('co').appendChild(flag(co.code));$('co').appendChild(el('span','',co?co.name:'كل الدول'));
 var q=norm($('q').value.trim()),k=skel(q),qc={};if(q.length>2)countries.forEach(function(c){if(c.n.indexOf(q)>-1)qc[c.code]=1});
 var src=view==='mine'?mineAll():every();
 if(view==='lists'){var L=curList();if(!L)return listsHome(V);src=src.filter(function(c){return L.ids.indexOf(c.id)>-1});var seenId={};src=src.filter(function(c){return!seenId[c.id]&&(seenId[c.id]=1)})}
 list=src.filter(function(c){return!(set.hideBad&&state(c.id)===0)&&(view!=='fav'||favs[c.id])&&(view!=='home'||!cat||c.cats.indexOf(cat)>-1)&&(!country||c.c===country)&&(view==='lists'||!set.links||(set.links===1)===!!c.s.length)&&(view==='lists'||!set.alang||isAr(c)===(set.alang===1))});
 if(q)list=SMART.search(list,$('q').value,function(c){return!!qc[c.c]},skel);
 if(window.merge_&&view!=='lists')list=merge_(list);
 if(grp){list=SMART.order(list.filter(function(c){var g=SMART.group(c);return g&&g.k===grp.key}));V.appendChild(btn(ic('back'),'رجوع · '+grp.name,closeGroup,'row wide'))}
 if(window.sortList)list=sortList(list,V);
 if(view==='lists')listTools(V);
 else if(!grp){V.appendChild(btn(ic('globe'),'اللغة: '+LANGS[set.alang||0],function(){sheet('فلترة اللغة',LANGS.map(function(n,i){return[i,n]}),set.alang||0,function(x){set.alang=x;save('set',set);page=0;render()})},'row wide'+(set.alang?' on':'')));
 var LK=[[0,'كل القنوات'],[1,'اللي فيها رابط فقط'],[2,'اللي ما فيها رابط فقط']];V.appendChild(btn(ic('link'),'فلترة: '+LK[set.links||0][1],function(){sheet('فلترة حسب الرابط',LK,set.links,function(x){set.links=x;save('set',set);page=0;render()})},'row wide'+(set.links?' on':'')))}
 if(view==='mine'&&!grp){if(load('lastImp',''))V.appendChild(el('p','row wide','آخر إضافة: '+load('lastImp','')));V.appendChild(btn(ic('plus'),'رفع ملف M3U من الجهاز',function(){addUrl(true)},'row wide'));var add=btn(ic('link'),'إضافة رابط أو قائمة M3U',function(){addUrl()},'row wide');V.appendChild(add);V.appendChild(btn(ic('link'),'نسخ كل روابطي (M3U)',copyMine,'row wide'));V.appendChild(btn(ic('link'),'تصدير كل القنوات (M3U)',exportAll,'row wide'));V.appendChild(btn(ic('plus'),'استيراد نسخة مصدّرة',importAll,'row wide'))}
 if(view==='home'&&!q&&!cat&&!country&&!page&&!grp&&recent.length){var r=el('div','row wide');r.appendChild(el('b','','تابع المشاهدة'));src.filter(function(c){return recent.indexOf(c.id)>-1}).slice(0,4).forEach(function(c){r.appendChild(btn(ic('play'),c.name,function(){open_(c)}))});V.appendChild(r)}
 $('h').appendChild(el('small','count',list.length.toLocaleString('en')+' قناة'));
 items=set.group&&!set.sort&&!set.tv&&!grp&&view!=='lists'?SMART.bundle(list):list;
 var pages=set.per?Math.max(1,Math.ceil(items.length/set.per)):1;page=Math.min(page,pages-1);queue=[];
 /* "الكل": نعرض على دفعات أثناء النزول حتى ما يعلق الجهاز، ونحتفظ بالموضع بعد الرجوع من المشغل */
 var key=[view,cat,country,q,grp&&grp.key,lid].join('|');if(key!==shownKey){shownKey=key;shown=CHUNK}
 addCards(set.per?items.slice(page*set.per,(page+1)*set.per):items.slice(0,shown));
 if(!list.length)V.appendChild(art(view==='mine'||view==='lists'?'empty-channels':view==='fav'?'empty-favorites':'no-results'));
 if(!list.length)V.appendChild(el('p','',view==='mine'?'ما أضفت روابط للآن.':view==='lists'&&!q?'القائمة فاضية. اضغط «إضافة قنوات».':view==='fav'?'المفضلة فاضية. اضغط النجمة داخل المشغل.':'ما فيه نتائج. جرب اسم ثاني.'));
 if(pages>1){var turn=function(d){page=(page+d+pages)%pages;render();scrollTo(0,0);var f=V.querySelector('.card');if(f)f.focus()},p=$('pager');p.appendChild(btn('','السابق',function(){turn(-1)}));p.appendChild(btn('',(page+1)+' / '+pages,function(){var o=[];for(var i=0;i<pages;i++)o.push([i,'صفحة '+(i+1)]);sheet('اختر الصفحة',o,page,function(n){turn(n-page)})}));p.appendChild(btn('','التالي',function(){turn(1)}))}}
var CHUNK=100,shown=CHUNK,shownKey='';
function addCards(a){a.forEach(function(c){$('view').appendChild(c.m?groupCard(c):card(c))});queue=queue.concat(a.filter(function(c){return!c.m&&state(c.id)<0}));pump()}
function more(){if(set.per||!$('player').hidden||(view!=='home'&&view!=='fav'&&view!=='mine'&&view!=='lists')||shown>=items.length||innerHeight+scrollY<document.documentElement.scrollHeight-1500)return;var a=items.slice(shown,shown+CHUNK);shown+=CHUNK;addCards(a)}
addEventListener('scroll',more,{passive:true});
function settings(V){[['z','حجم الواجهة',[[.7,'70%'],[.8,'80%'],[.9,'90%'],[1,'100%'],[1.15,'115%'],[1.3,'130%'],[1.5,'150%']]],['cols','عدد القنوات في الصف',[[0,'تلقائي'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']]],['lbg','خلفية الشعارات',[['#e9eff2','فاتحة'],['#8796a8','رمادية'],['#16233a','داكنة']]],['per','عدد القنوات في الصفحة',[[20,'20'],[40,'40'],[60,'60'],[100,'100'],[200,'200'],[0,'الكل']]],['w','حجم البطاقة (عند اختيار تلقائي)',[[105,'صغير'],[150,'وسط'],[220,'كبير'],[500,'قائمة بعرض الشاشة']]],['r','شكل الصورة',[['16/10','بالعرض'],['3/4','بالطول'],['1/1','مربع']]],['hide','المشغل: إخفاء الأزرار بعد',[[2,'ثانيتين'],[3,'3 ثواني'],[5,'5 ثواني'],[10,'10 ثواني']]],['btn','المشغل: حجم الأزرار',[[32,'صغير جداً'],[38,'صغير'],[48,'وسط'],[60,'كبير للتلفاز']]],['step','المشغل: مقدار التقديم',[[5,'5 ث'],[10,'10 ث'],[15,'15 ث'],[30,'30 ث']]],['fit','المشغل: أبعاد الصورة',[[0,'الأصلية'],[1,'ملء مع قص'],[2,'تمديد']]],['speed','المشغل: السرعة الافتراضية',[[1,'1x'],[1.25,'1.25x'],[1.5,'1.5x']]],['sliders','المشغل: السحب للصوت والسطوع',[[1,'مفعل'],[0,'متوقف']]],['artr','المشغل: ترجمة عربية تلقائية',[[0,'متوقفة'],[1,'مفعلة']]],['group','تجميع القنوات المتشابهة بالاسم',[[1,'مفعل'],[0,'متوقف']]],['hideBad','القنوات المعطلة',[[0,'تظهر مع علامة'],[1,'تنخفي']]]].forEach(function(o){var now=o[2].filter(function(x){return x[0]===set[o[0]]})[0]||o[2][0];V.appendChild(btn('',o[1]+': '+now[1],function(){sheet(o[1],o[2],set[o[0]],function(x){set[o[0]]=x;save('set',set);render()})},'row wide'))});
 V.appendChild(btn(ic('subtitles'),'مفتاح الترجمة (اختياري)',askKey,'row wide'));
 V.appendChild(btn(ic('retry'),'تحديث قائمة القنوات الآن',function(){var t=this.lastChild;t.textContent='جاري التحديث…';fetchList().then(function(ok){t.textContent=ok?'تم تحديث القائمة':'تعذر التحديث'}).catch(function(){t.textContent='تعذر التحديث'})},'row wide'))}
function copyMine(){var t=['#EXTM3U'];mine.forEach(function(x){x[6].forEach(function(u){t.push('#EXTINF:-1 group-title="'+(x[2]||'')+'" tvg-logo="'+(x[5]||'')+'",'+x[1],u[0])})});
 var s=$('sheet'),box=el('div'),a=el('textarea'),m=el('p','',(t.length-1)/2+' رابط. لا ترسل روابط فيها اسم مستخدم أو كلمة سر.');a.value=t.join('\n');a.readOnly=true;a.rows=8;a.dir='ltr';s.innerHTML='';s.hidden=false;s.onclick=null;
 var c=btn(ic('link'),'نسخ',function(){a.select();m.textContent=document.execCommand('copy')?'تم النسخ':'تعذر النسخ. حدد النص وانسخه يدوياً.'});
 [a,m,c,btn('','إغلاق',function(){s.hidden=true})].forEach(function(x){box.appendChild(x)});s.appendChild(box);c.focus()}
/* يقرأ محتوى ملف TXT: اسم,رابط | اسم بسطر ورابط بعده | رابط لوحده | تصنيف,#genre# | صيغة M3U */
function parseList(t){var out=[],group='',name='',g='',logo='';t.split(/\r\n|\r|\n/).forEach(function(l){l=l.trim();if(!l)return;
  if(l.indexOf('#EXTINF')===0){var a=/group-title="([^"]*)"/.exec(l),b=/tvg-logo="([^"]*)"/.exec(l);name=l.slice(l.lastIndexOf(',')+1).trim();g=a?a[1]:'';logo=b?b[1]:'';return}
  var h=/^(.*?)[,،]\s*#genre#$/i.exec(l);if(h){group=h[1].trim();name='';return}
  if(l[0]==='#')return;
  var m=/https?:\/\/[^\s"'<>]+/i.exec(l);if(!m){name=l;g=logo='';return}
  var n=l.slice(0,m.index).replace(/[\s,،|;:=\-–]+$/,'')||name,gr=g||group;
  out.push({name:n,url:m[0].replace(/[,;|]+$/,''),group:gr,logo:logo});name=g=logo=''});return out}
/* ملفات ويندوز العربية القديمة تكون بترميز 1256 */
function decodeText(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1256').decode(buf)}}
function addUrl(pickNow){var s=$('sheet'),box=el('div'),u=el('textarea'),n=el('input'),m=el('p','');u.placeholder='روابط (كل رابط بسطر)، أو الصق محتوى ملف TXT: اسم القناة,الرابط';u.rows=5;u.dir='ltr';n.placeholder='اسم القناة (للرابط المفرد)';s.innerHTML='';s.hidden=false;
 function done(items){m.textContent='جاري الحفظ…';var fresh=0,extra=0;ready.then(function(){var at={},next=[],known={};all.concat(mine).forEach(function(c){known[vkey(c)]=1});items.forEach(function(x){var k=vkey({name:x[1],c:''});if(known[k])extra++;else{fresh++;known[k]=1}});/* الجديد أولاً حتى تنجرب روابطه قبل القديمة */items.concat(mine).forEach(function(x){var i=at[x[0]];if(i===undefined){at[x[0]]=next.length;next.push(x)}else if(next[i][4][0]==='general'&&x[4][0]!=='general')next[i]=x});
  health={};save('health',health);return setMine(next)}).then(function(ok){if(!ok){m.textContent='تعذر الحفظ. مساحة الجهاز لا تكفي.';return}var rep='عدد الروابط: '+items.length+' | قنوات جديدة: '+fresh+' | سيرفرات لقنوات موجودة: '+extra+(failed.length?' | تعذر تنزيل: '+failed.length+' قائمة':'');save('lastImp',rep);setTimeout(render,100);{box.innerHTML='';[el('b','','تمت الإضافة'),el('p','',rep),btn('','تم',function(){s.hidden=true})].forEach(function(e){box.appendChild(e)});box.querySelector('button').focus()}})}
 function one(name,url,group,logo){var t=(group+' '+name).toLowerCase(),m_=[['sports',/sport|رياض|bein|ssc|كاس|ثمانيه|ثمانية/],['kids',/kid|اطفال|أطفال|طيور/],['animation',/anime|cartoon|انمي|كرتون/],['movies',/movie|cinema|افلام|أفلام/],['series',/series|drama|مسلسل|دراما/],['music',/music|اغاني|أغاني|طرب/],['news',/news|اخبار|أخبار/],['religious',/quran|قران|قرآن|سنة/]].filter(function(r){return r[1].test(t)})[0];return['my:'+url,name,group||'','',[m_?m_[0]:'general'],logo||'',[[url,0]]]}
 box.appendChild(el('b','','إضافة قنوات'));var busy=false,failed=[];
 /* يرجع قنوات الرابط الواحد، أو null إذا تعذر تنزيل قائمة */
 function read(url,name){var single=function(){return[one(name||'قناتي '+url.split('?')[0].split('/').pop(),url,'')]};
  if(/\.(mp4|ts|mkv)(\?|$)/i.test(url))return Promise.resolve(single());
  return fetch(url).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){if(t.indexOf('#EXT-X-')>-1||t.indexOf('#EXTINF')<0)return single();var srcs=load('srcs',[]);if(srcs.indexOf(url)<0)save('srcs',srcs.concat(url));var out=[],info;t.split(/\r?\n/).forEach(function(l){if(l.indexOf('#EXTINF')===0)info=l;else if(info&&l&&l[0]!=='#'){var g=/group-title="([^"]*)"/.exec(info),lg=/tvg-logo="([^"]*)"/.exec(info);var link=l.trim();if(/get\.php/i.test(url)&&/^https?:\/\/[^\/]+\/(live\/)?[^\/]+\/[^\/]+\/\d+$/i.test(link))link+='.ts';out.push(one(info.slice(info.lastIndexOf(',')+1),link,g&&g[1],lg&&lg[1]));info=0}});return out}).catch(function(){return/\.m3u(\?|$)|get\.php|type=m3u/i.test(url)?null:single()})}
 function importText(text){var items=parseList(text),got=[],lists=[];if(!items.length){m.textContent='ما لقيت أي رابط يبدأ بـ http';return}
  busy=true;failed=[];items.forEach(function(x){if(!x.name&&/\.m3u(\?|$)|type=m3u/i.test(x.url))lists.push(x.url);else got.push(one(x.name||'قناتي '+x.url.split('?')[0].split('/').pop(),x.url,x.group,x.logo))});
  (function next(){if(!s.contains(box))return;if(!lists.length){if(!got.length){busy=false;m.textContent='تعذر تنزيل القائمة. تأكد من الرابط والإنترنت.';return}return done(got)}
   m.textContent='جاري تنزيل القوائم…';var url=lists.shift();read(url,'').then(function(a){if(a)got=got.concat(a);else failed.push(url);next()})})()}
 var f=el('input');f.type='file';f.hidden=true;
 f.onchange=function(){var file=f.files[0];if(!file||busy)return;var r=new FileReader();r.onload=function(){f.value='';importText(decodeText(r.result))};r.onerror=function(){m.textContent='تعذر قراءة الملف'};r.readAsArrayBuffer(file)};
 /* نسخ APK القديمة ما تفتح منتقي الملفات، فنعرض اللصق بدالها */
 var apk=location.protocol==='file:'&&/Android/i.test(navigator.userAgent)&&!(window.App&&App.files);
 var pick=apk?el('p','','عندك ملف TXT؟ افتحه، انسخ محتواه كله، والصقه بالمربع.'):btn(ic('link'),'رفع ملف M3U أو TXT',function(){if(!busy)f.click()});
 [pick,u,n,btn(ic('link'),'إضافة',function(){if(busy)return;if(u.value.split(/\r?\n/).some(function(l){return l.trim()&&!/^\s*https?:\/\//i.test(l)}))return importText(u.value);var urls=u.value.split(/\s+/).filter(function(x){return/^https?:\/\//.test(x)});if(!urls.length){m.textContent='اكتب رابط يبدأ بـ http';return}
  busy=true;failed=[];var got=[],i=0;(function next(){if(!s.contains(box))return;if(i===urls.length){if(!got.length){busy=false;m.textContent='تعذر تنزيل القائمة. تأكد من الرابط والإنترنت، وبعض المواقع تمنع التنزيل.';return}return done(got)}
   m.textContent='جاري التنزيل '+(i+1)+' من '+urls.length+'…';var url=urls[i++];read(url,urls.length===1?n.value.trim():'').then(function(a){if(a)got=got.concat(a);else failed.push(url);next()})})()}),
  btn(ic('trash'),'حذف كل روابطي',function(){save('srcs',[]);save('lastImp','');ready.then(function(){return setMine([])}).then(function(){s.hidden=true;render()})}),btn('','إلغاء',function(){s.hidden=true}),m,f].forEach(function(x){box.appendChild(x)});s.appendChild(box);u.focus();if(pickNow&&!apk)f.click()}
var ui=$('ui'),seekEl,title,playBtn,locked=false;
function poke(){ui.classList.remove('off');clearTimeout(hide);hide=setTimeout(function(){if(!$('sheet').hidden)return poke();if(!v.paused)ui.classList.add('off')},set.hide*1000)}
function buildUI(){ui.innerHTML='';ui.className='';locked=false;var top=el('div','top'),mid=el('div','mid'),bot=el('div','bot');
 title=el('b');title.dir='auto';top.appendChild(btn(ic('back'),null,function(){goBack()}));top.appendChild(title);
 top.appendChild(btn(ic('star'),null,function(){favs[cur.id]?delete favs[cur.id]:favs[cur.id]=1;save('favs',favs);this.className=favs[cur.id]?'on':''},favs[cur.id]?'on':''));
 top.appendChild(btn(ic('plus'),null,function(){pickList(cur)}));
 top.appendChild(btn(ic('rot'),null,function(){window.App&&App.rotate()}));
 top.appendChild(btn(ic('pip'),null,function(){window.App?App.pip():v.requestPictureInPicture()}));
 top.appendChild(btn(ic('moon'),null,function(){$('dim').style.opacity=+$('dim').style.opacity?0:.45}));
 top.appendChild(btn(ic('fit'),null,function(){v.style.objectFit=['contain','cover','fill'][++fit%3]}));
 playBtn=btn(ic('pause'),null,function(){v.paused?v.play():v.pause()});
 [btn(ic('prev'),null,function(){zap(-1)}),btn(ic('rw'),''+set.step,function(){seek(-set.step)}),playBtn,btn(ic('ff'),''+set.step,function(){seek(set.step)}),btn(ic('next'),null,function(){zap(1)})].forEach(function(b){mid.appendChild(b)});
 seekEl=el('input');seekEl.id='seek';seekEl.type='range';seekEl.max=1000;seekEl.oninput=function(){var r=v.seekable;if(r.length)v.currentTime=r.start(0)+(r.end(0)-r.start(0))*seekEl.value/1000};bot.appendChild(seekEl);
 var pick=function(t,o,s,f){sheet(t,o,s,f)};
 bot.appendChild(btn(ic('vol'),null,function(){sheet('الصوت',[50,100,150,200,300].map(function(x){return[x,x+'%']}),vol,function(x){setVol(x,true)})}));
 bot.appendChild(btn(ic('lock'),null,function(){locked=!locked;ui.classList.toggle('lock',locked);this.innerHTML=ic(locked?'unlock':'lock')},'lk'));
 bot.appendChild(btn(ic('live'),'مباشر',function(){seek(1e9)}));
 bot.appendChild(btn(ic('speed'),'السرعة',function(){pick('السرعة',[.75,1,1.25,1.5,2].map(function(x){return[x,x+'x']}),v.playbackRate,function(x){v.playbackRate=x})}));
 bot.appendChild(btn(ic('server'),'السيرفر',function(){pick('السيرفر',cur.s.map(function(s,i){return[i,'سيرفر '+(i+1)+(s[1]?' ('+s[1]+'p)':'')]}),si,play)}));
 bot.appendChild(btn(ic('quality'),'الجودة',function(){if(hls)pick('الجودة',[[-1,'تلقائي']].concat(hls.levels.map(function(l,i){return[i,l.height?l.height+'p':Math.round(l.bitrate/1000)+'k']})),hls.currentLevel,function(x){hls.currentLevel=x})}));
 bot.appendChild(btn(ic('subtitles'),'الترجمة',subMenu));
 [top,mid,bot].forEach(function(x){ui.appendChild(x)})}
function toast(t){var d=el('div','',t);d.dir='rtl';d.style.cssText='position:fixed;left:16px;right:16px;bottom:90px;z-index:999;padding:12px;border-radius:10px;background:#222;color:#fff;text-align:center';document.body.appendChild(d);setTimeout(function(){d.remove()},3000)}
function open_(c){if(!c.s||!c.s.length)return hunt(c);tp=-1;cur=c;recent=[c.id].concat(recent.filter(function(x){return x!==c.id})).slice(0,4);save('recent',recent);$('player').hidden=false;document.body.style.overflow='hidden';buildUI();fit=set.fit;v.style.objectFit=['contain','cover','fill'][fit];ui.style.setProperty('--b',set.btn+'px');v.defaultPlaybackRate=v.playbackRate=set.speed;play(0);playBtn.focus();poke()}
function stop(){fetchRun++;stopTr();clearTimeout(timer);if(hls){hls.destroy();hls=null}v.removeAttribute('src');v.load()}
function play(i){stop();si=i;var u=cur.s[i][0];title.textContent=cur.name+(cur.s.length>1?' ('+(i+1)+'/'+cur.s.length+')':'');/* القوائم السرية: ننتقل للسيرفر الثاني أسرع */var quick=cur.priv&&i+1<cur.s.length;timer=setTimeout(fail,quick?7000:15000);spin('جاري الاتصال'+(cur.s.length>1?'، سيرفر '+(i+1):''));
 if(window.Hls&&Hls.isSupported()&&!/\.(mp4|mkv|mp3|ts)(\?|$)/i.test(u)){var cfg={maxBufferLength:20,backBufferLength:set.tv?10:60,startFragPrefetch:true};
  /* نبدأ بأوطأ جودة حتى تطلع الصورة بسرعة، وبعدها ترتفع تلقائياً */if(cur.priv){cfg.startLevel=0;cfg.manifestLoadingTimeOut=quick?6000:12000;cfg.manifestLoadingMaxRetry=1}hls=new Hls(cfg);recover(hls);hls.loadSource(u);hls.attachMedia(v)}else v.src=u;startTr()}
/* محاولة استعادة البث قبل الانتقال لسيرفر ثاني */
function recover(h){var net=0,media=0;h.on(Hls.Events.FRAG_BUFFERED,function(){net=media=0});
 h.on(Hls.Events.ERROR,function(e,d){if(!d.fatal||h!==hls)return;
  if(d.type===Hls.ErrorTypes.NETWORK_ERROR&&!/^manifest/.test(d.details)&&net<3){net++;spin('انقطع البث، جاري إعادة الاتصال');setTimeout(function(){if(h===hls){h.startLoad();if(!v.paused)spin(null)}},2000*net)}
  else if(d.type===Hls.ErrorTypes.MEDIA_ERROR&&media<2){media++;h.recoverMediaError()}
  else fail()})}
/* إذا فشلت كل السيرفرات: نعيد جلب الروابط من نفس المصادر (iptv-org وقوائمك) مرة وحدة */
var refetched;
function getText(u){return Promise.race([fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}),new Promise(function(_,no){setTimeout(no,10000)})])}
var EXTRA=['https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8'];
/* اسم للمقارنة: بدون الجودة والأقواس، مع الإبقاء على رقم القناة */
function bare(n){return SMART.words(SMART.toEn(String(n).replace(/\([^)]*\)|\[[^\]]*\]|[ⒼⓈⓎ]/g,' '))).filter(function(w){return!/^(hd|fhd|uhd|sd|4k|1080p?|720p?|576p?|480p?)$/.test(w)}).join('')}
/* يدور على روابط في المصادر العامة المفتوحة (iptv-org وFree-TV) وقوائم المستخدم */
function freshLinks(c){var found_=[],same=bare(c.name),jobs=[];
 function match(n){return same.length>1&&bare(n)===same}
 every().forEach(function(x){if(x.id===c.id||(x.s.length&&(!x.c||!c.c||x.c===c.c)&&match(x.name)))found_=found_.concat(x.s)});
 if(c.id.indexOf('my:')!==0)jobs.push(getText('https://iptv-org.github.io/api/streams.json').then(function(t){JSON.parse(t).forEach(function(x){if((x.channel===c.id||(!x.channel&&x.title&&match(x.title)))&&RESTRICT.stream(x))found_.push([x.url,parseInt(x.quality)||0])})}));
 load('srcs',[]).concat(EXTRA).forEach(function(src){jobs.push(getText(src).then(function(t){var hit;t.split(/\r?\n/).forEach(function(l){if(l.indexOf('#EXTINF')===0){var id=/tvg-id="([^"@]*)/.exec(l);hit=(id&&id[1]===c.id)||match(l.slice(l.lastIndexOf(',')+1))}else if(hit&&l&&l[0]!=='#'){found_.push([l.trim(),0]);hit=false}})}))});
 return Promise.all(jobs.map(function(j){return j.catch(function(){})})).then(function(){var have={};c.s.forEach(function(u){have[u[0]]=1});return streams(found_).filter(function(u){if(have[u[0]]||!/^https?:/.test(u[0])||/youtube\.com|youtu\.be|twitch\.tv|dailymotion\.com\/video/i.test(u[0]))return false;return have[u[0]]=1})})}
var hunting=0;
function hunt(c){var s=$('sheet'),box=el('div'),m=el('p','','جاري البحث عن رابط بث…'),at=++hunting;s.innerHTML='';s.hidden=false;s.onclick=null;
 var x=btn('','إلغاء',function(){hunting++;s.hidden=true;if(last)last.focus()});[el('b','',c.name),m,x].forEach(function(y){box.appendChild(y)});s.appendChild(box);x.focus();
 function none(){m.textContent=navigator.onLine?'ما لقيت رابط لهذي القناة في المصادر المتاحة. جرب لاحقاً أو أضف قائمة M3U فيها القناة.':'ما فيه إنترنت.';x.lastChild.textContent='إغلاق'}
 if(!navigator.onLine)return none();
 freshLinks(c).then(function(u){if(at!==hunting||s.hidden||!s.contains(box))return;if(!u.length)return none();c.s=c.s.concat(u.slice(0,8));found[c.id]=c.s.slice();saveFound();s.hidden=true;open_(c)})}
function fail(){if(si+1<cur.s.length)return play(si+1);var c=cur;if(!set.tv&&refetched!==c&&navigator.onLine){refetched=c;stop();spin('جاري جلب روابط جديدة للقناة');var at=++fetchRun;freshLinks(c).then(function(u){if(at!==fetchRun||cur!==c||$('player').hidden)return;if(!u.length)return dead();var n=c.s.length;c.s=c.s.concat(u.slice(0,8));play(n)});return}dead();
 function dead(){stop();mark(cur.id,0);spin('هذي القناة ما تشتغل الآن. البث واقف أو محجوب.',true);ui.classList.remove('off')}}
var fetchRun=0;
function zap(d){var l=(list.length?list:every()).filter(function(c){return c.s.length||c.id===cur.id}),i=l.map(function(c){return c.id}).indexOf(cur.id);open_(l[(i+d+l.length)%l.length])}
function seek(d){var r=v.seekable;if(r.length)v.currentTime=Math.max(r.start(0),Math.min(r.end(r.length-1)-2,v.currentTime+d))}
v.onwaiting=function(){spin('جاري التحميل')};v.onplaying=function(){spin(null);mark(cur.id,1);clearTimeout(timer);playBtn.innerHTML=ic('pause');poke()};v.onpause=function(){playBtn.innerHTML=ic('play')};v.onerror=function(){if(!hls&&v.getAttribute('src'))fail()};
v.ontimeupdate=function(){var r=v.seekable;if(seekEl&&r.length)seekEl.value=(v.currentTime-r.start(0))/(r.end(0)-r.start(0))*1000||0};
$('player').onclick=function(e){var t=e.target;if((t===ui||t.className==='mid')&&!ui.classList.contains('off')){clearTimeout(hide);ui.classList.add('off')}else poke()};ui.oninput=poke;
window.goBack=function(){if($('sheet').hidden&&window.animeBack&&animeBack())return true;if(!$('sheet').hidden){$('sheet').hidden=true;(last&&$('player').hidden?last:playBtn||$('q')).focus();return true}if(!$('player').hidden){stop();$('player').hidden=true;document.body.style.overflow='';setTimeout(pump);if(view==='home')render();else if(last)last.focus();return true}if(grp){closeGroup();return true}if(view==='lists'&&lid){lid=null;editing=false;render();return true}if(view!=='home'){go('home');return true}return false};
var qT;$('q').oninput=function(){clearTimeout(qT);qT=setTimeout(function(){page=0;grp=null;render()},250)};$('co').onclick=function(){sheet('الدولة',[['','كل الدول']].concat(countries.map(function(c){return[c.code,c.name,c.n,c.code]})),country,function(x){country=x;page=0;render()},true)};
CATS.forEach(function(x){$('cats').appendChild(btn(ic(x[0]||'all'),x[1],function(){cat=x[0];page=0;grp=null;[].forEach.call($('cats').children,function(y){y.className=''});this.className='on';render()},x[0]?'':'on'))});
document.addEventListener('keydown',function(e){var k=e.key,a=document.activeElement;if(k==='Escape'){goBack();return}
 var playing=!$('player').hidden;if(playing){if(k==='MediaPlayPause')playBtn.click();if(k==='MediaRewind')seek(-set.step);if(k==='MediaFastForward')seek(set.step);var hidden=ui.classList.contains('off');poke();if(hidden&&$('sheet').hidden){e.preventDefault();playBtn.focus();return}}
 var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(!d||(a.tagName==='INPUT'&&d[0])||(a.tagName==='TEXTAREA'&&a.value))return;e.preventDefault();
 var r=a.getBoundingClientRect(),best,sc=1e9,root=!$('sheet').hidden?$('sheet'):playing?$('player'):$('ap')&&!$('ap').hidden?$('ap'):document;
 [].forEach.call(root.querySelectorAll('button,input,textarea'),function(x){var b=x.getBoundingClientRect();if(x===a||!b.width)return;var dx=b.left+b.width/2-r.left-r.width/2,dy=b.top+b.height/2-r.top-r.height/2,f=dx*d[0]+dy*d[1];if(f<5)return;var s=f+3*Math.abs(dx*d[1]+dy*d[0]);if(s<sc){sc=s;best=x}});
 if(best){best.focus();best.scrollIntoView({block:'nearest',inline:'nearest'})}});
var FL=window.App&&location.href.indexOf('android_asset')<0?'file:///android_asset/flags/':'flags/';
function flag(c){var i=el('img','flag');i.src=FL+(c==='UK'?'gb':c.toLowerCase())+'.svg';i.onerror=function(){i.remove()};return i}
var health=load('health',{}),queue=[],running=0;
function state(id){var h=health[id];return h&&Date.now()-h[1]<216e5?h[0]:-1}
function badge(b,s){var o=b.querySelector('.st');if(o)o.remove();b.classList.toggle('dead',s===0);if(s<0)return;var m=el('i','st');m.innerHTML=ic(s?'status-ok':'status-broken');m.title=s?'شغالة':'لا تعمل';b.appendChild(m)}
function mark(id,s){if(!s&&!navigator.onLine)return;health[id]=[s,Date.now()];save('health',health);[].forEach.call(document.querySelectorAll('.card'),function(b){if(b.getAttribute('data-id')===id)badge(b,s)})}
function test(u){var c=window.AbortController?new AbortController():null,t;return Promise.race([fetch(u,c?{signal:c.signal}:{}).then(function(r){if(!r.ok)return false;if(!/\.m3u8?(\?|$)/.test(u))return true;return r.text().then(function(x){return x.indexOf('#EXTM3U')>-1})}),new Promise(function(res){t=setTimeout(function(){res(false)},8000)})]).catch(function(){return false}).then(function(ok){clearTimeout(t);if(c)c.abort();return ok})}
function pump(){if(set.tv){queue=[];return}while(running<4&&queue.length&&$('player').hidden)(function(c){if(!c.s.length)return;running++;var i=0;(function next(){test(c.s[i][0]).then(function(ok){if(!ok&&++i<Math.min(c.s.length,3))return next();running--;mark(c.id,ok?1:0);pump()})})()})(queue.shift())}
function spin(msg,err){var l=$('load');l.hidden=msg===null;if(l.hidden)return;l.className=err?'err':'';l.innerHTML=ic(err?'stream-error':msg==='جاري التحميل'?'buffering':si?'switching-server':'connecting');l.appendChild(el('p','',msg));if(err)l.appendChild(btn(ic('retry'),'إعادة المحاولة',function(e){e.stopPropagation();refetched=null;play(0)}))}
/* ترجمة عربية: من الترجمة النصية الموجودة في البث (الصوت نفسه لا يمكن ترجمته) */
var trT,trLast,trCache={},trFail=0;
function subBox(t){var b=$('sub');if(!b){b=el('div');b.id='sub';b.dir='rtl';$('player').appendChild(b)}b.textContent=t;b.hidden=!t}
function translate(q,lang){var key=load('gkey',''),k=lang+'|'+q;if(trCache[k])return Promise.resolve(trCache[k]);
 var from=/^[a-z]{2}(-|$)/i.test(lang)?lang.slice(0,2).toLowerCase():'',get=function(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})};
 function memory(){return get('https://api.mymemory.translated.net/get?langpair='+(from||'autodetect')+'%7Car&q='+encodeURIComponent(q.slice(0,450))).then(function(j){if(+j.responseStatus!==200||j.quotaFinished)throw 0;return j.responseData.translatedText})}
 var p=key?get('https://translation.googleapis.com/language/translate/v2?format=text&target=ar&key='+encodeURIComponent(key)+'&q='+encodeURIComponent(q)).then(function(j){return j.data.translations[0].translatedText}):get('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q='+encodeURIComponent(q)).then(function(j){return j[0].map(function(x){return x[0]}).join('')}).catch(memory);
 return p.then(function(t){if(!t)throw 0;return trCache[k]=t})}
/* نرسم الترجمة بأنفسنا (أصلية أو عربية) حتى ما يضيعها وضع المسارات أو رسم الويب فيو */
var tp=-1;
function stopTr(){clearInterval(trT);trT=null;trLast=null;subBox('')}
function startTr(tell){stopTr();var waited=0,dry=0;
 trT=setInterval(function(){
  if(set.nosub&&!set.artr)return subBox('');
  var l=hls?hls.subtitleTracks:[],find=function(re){for(var i=0;i<l.length;i++)if(re.test((l[i].lang||'')+' '+(l[i].name||'')))return i;return-1},isAr=false;
  if(l.length){var ar=find(/^ar|arab|عرب/i),en=find(/^en|english/i),want=tp>-1&&tp<l.length?tp:set.artr?(ar>-1?ar:Math.max(0,en)):Math.max(0,hls.subtitleTrack);
   isAr=want===ar;if(hls.subtitleTrack!==want)hls.subtitleTrack=want;hls.subtitleDisplay=false}
  var text='',lang='',has=l.length>0;
  [].forEach.call(v.textTracks,function(t){if(t.kind!=='subtitles'&&t.kind!=='captions')return;has=true;if(!l.length&&t.mode!=='hidden')t.mode='hidden';
   if(!text&&t.mode!=='disabled'&&t.activeCues&&t.activeCues.length){lang=t.language||'';text=[].map.call(t.activeCues,function(c){return c.text}).join('\n').replace(/<[^>]*>/g,'').trim()}});
  if(!has){if(tell&&!v.paused&&++waited===20)subBox('هذي القناة ما فيها ترجمة نصية');else if(waited>33)subBox('');return}
  if(l.length&&!v.paused){var got=[].some.call(v.textTracks,function(t){return t.mode!=='disabled'&&t.cues&&t.cues.length});dry=got?0:dry+1;if(dry>33&&dry<50){trLast=null;return subBox('ملف الترجمة ما وصل من هذا السيرفر، جرب سيرفر ثاني')}}
  if(text===trLast)return;trLast=text;
  if(!text||!set.artr||isAr||/^ar/i.test(lang))return subBox(text);
  translate(text.replace(/\s+/g,' '),lang).then(function(a){if(trT&&trLast===text)subBox(a)}).catch(function(){if(!trT||trLast!==text)return;subBox(text);if(Date.now()-trFail>6e4){trFail=Date.now();hudMsg('تعذرت الترجمة (ممكن خلص الحد اليومي)')}})},300)}
function subMenu(){var l=[[-1,'بدون'],[-3,'الأصلية كما هي'],[-2,'عربي (ترجمة تلقائية)']].concat(hls?hls.subtitleTracks.map(function(t,i){return[i,t.name||t.lang]}):[]);
 sheet('الترجمة',l,set.artr?-2:set.nosub?-1:tp>-1?tp:-3,function(x){set.artr=x===-2?1:0;set.nosub=x===-1?1:0;tp=x>-1?x:-1;save('set',set);startTr(true)})}
function hudMsg(t){var h=$('hud');h.hidden=false;h.textContent=t;clearTimeout(hudT);hudT=setTimeout(function(){h.hidden=true},3000)}
function askKey(){var s=$('sheet'),box=el('div'),u=el('input');u.placeholder='مفتاح Google Cloud Translation (اختياري)';u.dir='ltr';u.value=load('gkey','');s.innerHTML='';s.hidden=false;s.onclick=null;
 [el('b','','مفتاح الترجمة'),el('p','','بدون مفتاح تُستخدم خدمة MyMemory المجانية وحدها اليومي صغير. المفتاح يُحفظ على هذا الجهاز فقط.'),u,btn('','حفظ',function(){save('gkey',u.value.trim());s.hidden=true}),btn('','إلغاء',function(){s.hidden=true})].forEach(function(x){box.appendChild(x)});s.appendChild(box);u.focus()}
var vol=100,bri=100,G=null,hudT;
function hud(i,x,max){var h=$('hud');if(i==='vol')i=!x?'mute':x>100?'vol-boost':x<40?'vol-low':'vol';else if(x<40)i='sun-low';h.hidden=false;h.innerHTML=ic(i)+'<div><i style="width:'+x/max*100+'%"></i></div><b>'+x+'%</b>';clearTimeout(hudT);hudT=setTimeout(function(){h.hidden=true},900)}
function setVol(x,end){vol=x;v.volume=Math.min(1,x/100);if(!actx&&x>100&&end){actx=new AudioContext();gain=actx.createGain();actx.createMediaElementSource(v).connect(gain);gain.connect(actx.destination)}if(actx){actx.resume();gain.gain.value=Math.max(1,x/100)}}
$('player').addEventListener('touchstart',function(e){var t=e.touches[0];G=!set.sliders||locked||e.target.closest('button,input,.vars')?null:{x:t.clientX,y:t.clientY,r:t.clientX>innerWidth/2};if(G)G.v=G.r?vol:bri},{passive:true});
$('player').addEventListener('touchmove',function(e){if(e.target.closest('.vars'))return;if(e.target.tagName!=='INPUT')e.preventDefault();if(!G)return;var t=e.touches[0],dy=G.y-t.clientY;if(!G.on&&(Math.abs(dy)<14||Math.abs(dy)<Math.abs(t.clientX-G.x)))return;G.on=true;var max=G.r?300:100,x=Math.round(Math.max(0,Math.min(max,G.v+dy/(innerHeight*.7)*(G.r?200:100))));
 if(G.r){setVol(x);hud('vol',x,300)}else{bri=x;v.style.filter='brightness('+(.3+x*.007)+')';hud('sun',x,100)}},{passive:false});
$('player').addEventListener('touchend',function(){if(G&&G.on&&G.r)setVol(vol,true);G=null});
/* تخزين دائم كبير (IndexedDB): روابط المستخدم وقائمة القنوات */
function db(mode,f){return new Promise(function(res,rej){var o=indexedDB.open('tv',1);o.onupgradeneeded=function(){o.result.createObjectStore('kv')};o.onerror=function(){rej(o.error)};o.onsuccess=function(){var d=o.result,t=d.transaction('kv',mode),r=f(t.objectStore('kv'));t.oncomplete=function(){d.close();res(r.result)};t.onerror=t.onabort=function(){d.close();rej(t.error)}}})}
function dbGet(k){return db('readonly',function(s){return s.get(k)}).catch(function(){})}
function dbSet(k,x){return db('readwrite',function(s){return s.put(x,k)}).then(function(){return true},function(){return false})}
function setMine(next){return dbSet('mine',next).then(function(ok){if(ok)localStorage.removeItem('mine');else ok=save('mine',next);if(ok){mine=next;mc=null}return ok})}
function redraw(){if(view!=='matches'&&$('player').hidden&&$('sheet').hidden&&!page&&!$('q').value)render()}
function fetchList(){return Promise.all(['channels','streams','logos','countries','blocklist'].map(function(n){return fetch('https://iptv-org.github.io/api/'+n+'.json').then(function(r){if(!r.ok)throw new Error(n+': HTTP '+r.status);return r.json()})})).then(function(d){var D=buildData(d);if(!D||!Array.isArray(D.ch)||!D.ch.length)return false;save('recv',0);init(D);redraw();return dbSet('list',{at:Date.now(),v:window.VER,D:D}).then(function(){return true})})}
/* إذا الجهاز استقبل قائمة من جهاز ثاني ما نحمّل القائمة المدمجة فوقها */
init(load('recv',0)?{ch:[],co:(window.DATA||{}).co||[]}:window.DATA||{ch:[],co:[]});window.DATA=null;render();
var ready=dbGet('mine').then(function(x){if(x){mine=x;mc=null;redraw()}else if(mine.length)return setMine(mine)});
/* القائمة المحفوظة تظهر فوراً، ولا ننزلها من جديد إلا بعد 3 أيام أو بعد تحديث التطبيق */
if(window.buildData)dbGet('list').then(function(c){if(c){init(c.D);redraw()}if(!(c&&c.fixed)&&(!c&&!set.tv||c&&(c.v!==window.VER||Date.now()-c.at>2592e5)))fetchList().catch(function(){})});
