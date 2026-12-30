/* وضع الرسيفر: ترقيم القنوات، دليل القنوات، والتحكم بالريموت */
var byId=null,pins=load('pins',{}),nums={},tvReady=false,prevCh=null,tvCache=null;
function savePins(){save('pins',pins);tvCache=null}
/* رقم القناة ثابت: اللي تحدده بنفسك أولاً، والباقي يأخذ أول رقم فاضي ويبقى محفوظ */
function tvAll(){mineAll();if(tvCache&&tvCache.a===all&&tvCache.m===mc)return tvCache.list;
 /* قائمة مستقبَلة: الأرقام جاهزة من المرسل، ما في داعي نحسبها */
 if(all.length&&load('recv',0)){var u={},o=[],later=[],top=0,add=function(c,n){u[n]=1;top=Math.max(top,n);o.push({c:c,n:n})};every().forEach(function(c){if(!c.s.length)return;var p=pins[c.id];if(p&&!u[p])add(c,p);else if(c.num)later.push(c)});var moved=[];later.forEach(function(c){u[c.num]?moved.push(c):add(c,c.num)});moved.forEach(function(c){add(c,top+1)});o.sort(function(a,b){return a.n-b.n});var m={};o.forEach(function(x){m[x.c.id]=x.n});tvCache={a:all,m:mc,list:o,at:m};return o}
 var seen={},ids={},base=[];every().forEach(function(c){if(ids[c.id]||!c.s.length)return;ids[c.id]=1;var k=vkey(c);if(seen[k]&&!pins[c.id]&&!nums[c.id])return;seen[k]=1;base.push(c)});
 var used={},out=[],rest=[],changed=false,n=1;
 base.forEach(function(c){var p=pins[c.id];if(p&&!used[p]){used[p]=1;out.push({c:c,n:p})}else rest.push(c)});
 var free=[];rest.forEach(function(c){var p=nums[c.id];if(p&&!used[p]){used[p]=1;out.push({c:c,n:p})}else free.push(c)});
 free.forEach(function(c){while(used[n])n++;used[n]=1;nums[c.id]=n;changed=true;out.push({c:c,n:n})});
 out.sort(function(a,b){return a.n-b.n});if(changed&&tvReady)dbSet('nums',nums);var at={};out.forEach(function(x){at[x.c.id]=x.n});tvCache={a:all,m:mc,list:out,at:at};return out}
function tvSources(){return[['all','كل القنوات'],['fav','المفضلة']].concat(lists.map(function(l){return[l.id,l.name]}))}
/* قناة الرقم داخل القائمة الحالية. في قوائمك الرقم هو ترتيب القناة */
function tvList(id){id=id||set.tl||'all';if(id==='all')return tvAll();
 if(id==='fav')return tvAll().filter(function(x){return favs[x.c.id]});
 var L=lists.filter(function(l){return l.id===id})[0];if(!L)return tvAll();
 mineAll();if(!byId||byId.a!==all||byId.m!==mc){byId={a:all,m:mc,v:{}};every().forEach(function(c){if(!byId.v[c.id])byId.v[c.id]=c})}var by=byId.v;
 return L.ids.filter(function(i){return by[i]}).map(function(i,k){return{c:by[i],n:k+1}})}
function tvIndex(l,c){if(!c)return-1;for(var i=0;i<l.length;i++)if(l[i].c.id===c.id)return i;if(set.tv)return-1;var k=vkey(c.base||c);for(i=0;i<l.length;i++)if(vkey(l[i].c)===k)return i;return-1}
function tvNum(c){if((set.tl||'all')==='all'){tvAll();return tvCache.at[c.id]||''}var l=tvList(),i=tvIndex(l,c);return i<0?'':l[i].n}
function setNumber(c,n){var id=set.tl,L=lists.filter(function(l){return l.id===id})[0];n=Math.floor(+n);if(!(n>0&&n<100000))return false;
 if(L){var i=L.ids.indexOf(c.id);if(i<0)return false;L.ids.splice(i,1);L.ids.splice(Math.min(n-1,L.ids.length),0,c.id);saveLists()}
 else{Object.keys(pins).forEach(function(k){if(pins[k]===n)delete pins[k]});Object.keys(nums).forEach(function(k){if(nums[k]===n)delete nums[k]});pins[c.id]=n;delete nums[c.id];savePins();dbSet('nums',nums)}
 tvCache=null;return true}
function osd(t,sub){var d=$('osd');if(!d){d=el('div');d.id='osd';d.dir='rtl';document.body.appendChild(d)}d.innerHTML='';d.appendChild(el('b','',String(t)));if(sub)d.appendChild(el('span','',sub));d.hidden=false;clearTimeout(d.t);d.t=setTimeout(function(){d.hidden=true},3000)}
function playing(){return!$('player').hidden}
function hideUi(){clearTimeout(hide);ui.classList.add('off')}
var tvOpen0=open_;open_=function(c){if(cur&&cur.id!==c.id)prevCh=cur;tvOpen0(c);if(playing()&&cur){var n=tvNum(cur);if(n!=='')osd(n,cur.name);if(set.tv)hideUi()}};
var tvZap0=zap;zap=function(d){if(!set.tv)return tvZap0(d);var l=tvList();if(!l.length)return;var i=tvIndex(l,cur);open_(l[i<0?0:(i+d+l.length)%l.length].c)};
/* ---- إدخال رقم القناة ---- */
var typed='',typeT;
function digit(d){typed=(typed+d).slice(-5);var x=tvList().filter(function(e){return e.n===+typed})[0];osd(typed,x?x.c.name:'');clearTimeout(typeT);typeT=setTimeout(goNumber,1800)}
function goNumber(){clearTimeout(typeT);var n=+typed;typed='';if(!n)return;var x=tvList().filter(function(e){return e.n===n})[0];if(!x)return osd(n,'ما فيه قناة بهذا الرقم');closeGuide();$('sheet').hidden=true;open_(x.c)}
function keypad(){var box=dialog('رقم القناة'),i=el('input'),g=el('div','keys');i.inputMode='numeric';i.dir='ltr';g.dir='ltr';
 function go_(){$('sheet').hidden=true;typed=i.value.replace(/\D/g,'');goNumber()}
 ['1','2','3','4','5','6','7','8','9','⌫','0','OK'].forEach(function(k){g.appendChild(btn('',k,function(){if(k==='OK')return go_();i.value=k==='⌫'?i.value.slice(0,-1):i.value+k}))});
 i.onkeydown=function(e){if(e.key==='Enter')go_()};box.appendChild(i);box.appendChild(g);g.firstChild.focus()}
/* ---- دليل القنوات ---- */
var guide=null,gi=0,gl=[],ROWS=9;
function openGuide(){var g=$('guide');if(!g){g=el('div');g.id='guide';g.dir='rtl';document.body.appendChild(g)}guide=g;g.hidden=false;gl=tvList();gi=Math.max(0,tvIndex(gl,playing()?cur:null));drawGuide()}
function closeGuide(){if(guide){guide.hidden=true;guide=null}}
function drawGuide(){var g=guide,src=tvSources(),id=set.tl||'all',name=(src.filter(function(s){return s[0]===id})[0]||src[0])[1];g.innerHTML='';
 var head=el('div','ghead');head.appendChild(btn('','‹',function(){turnList(-1)}));head.appendChild(el('b','',name+' ('+gl.length+')'));head.appendChild(btn('','›',function(){turnList(1)}));g.appendChild(head);
 var from=Math.max(0,Math.min(gi-4,gl.length-ROWS));
 gl.slice(from,from+ROWS).forEach(function(x,k){var i=from+k,r=btn('',null,function(){gi=i;pickGuide()},'grow'+(i===gi?' sel':''));r.appendChild(el('i','',String(x.n)));r.appendChild(el('span','',x.c.name));g.appendChild(r)});
 if(!gl.length)g.appendChild(el('p','','القائمة فاضية.'));
 var foot=el('div','ghead');foot.appendChild(btn('','▲',function(){moveGuide(-ROWS)}));foot.appendChild(btn('','خيارات',function(){guideMenu()}));foot.appendChild(btn('','▼',function(){moveGuide(ROWS)}));foot.appendChild(btn('','إغلاق',closeGuide));g.appendChild(foot);
 g.appendChild(el('small','','OK تشغيل · OK مطوّل خيارات · يمين/يسار تبديل القائمة · اكتب الرقم'))}
function moveGuide(d){if(!gl.length)return;gi=Math.abs(d)===1?(gi+d+gl.length)%gl.length:Math.max(0,Math.min(gl.length-1,gi+d));drawGuide()}
function turnList(d){var src=tvSources(),i=src.map(function(s){return s[0]}).indexOf(set.tl||'all');set.tl=src[((i<0?0:i)+d+src.length)%src.length][0];save('set',set);gl=tvList();gi=Math.max(0,tvIndex(gl,cur));drawGuide()}
function pickGuide(){var x=gl[gi];if(!x)return;closeGuide();open_(x.c)}
function guideMenu(){var x=gl[gi];if(!x)return;var c=x.c;closeGuide();var box=dialog(x.n+' · '+c.name);
 [btn('','تشغيل',function(){$('sheet').hidden=true;open_(c)}),
  btn('','تغيير رقم القناة',function(){askNumber(c,x.n)}),
  btn('',favs[c.id]?'إزالة من المفضلة':'إضافة للمفضلة',function(){favs[c.id]?delete favs[c.id]:favs[c.id]=1;save('favs',favs);$('sheet').hidden=true;openGuide()}),
  btn('','إضافة إلى قائمة',function(){tvCache=null;pickList(c)}),
  btn('','إغلاق',function(){$('sheet').hidden=true;openGuide()})].forEach(function(b){box.appendChild(b)});box.querySelector('button').focus()}
function askNumber(c,old){var box=dialog('رقم «'+c.name+'»'),i=el('input');i.inputMode='numeric';i.dir='ltr';i.value=old;
 function ok(){if(!setNumber(c,i.value))return i.focus();$('sheet').hidden=true;osd(i.value,c.name);if(!playing())render()}
 i.onkeydown=function(e){if(e.key==='Enter')ok()};[i,btn('','حفظ',ok),btn('','إلغاء',function(){$('sheet').hidden=true})].forEach(function(x){box.appendChild(x)});i.focus();i.select()}
/* ---- الريموت ---- */
window.tvKey=function(k){if(k==='chup'||k==='chdown'){if(guide)return moveGuide(k==='chup'?-ROWS:ROWS);if(playing()){var t=set.tv;set.tv=1;zap(k==='chup'?1:-1);set.tv=t}return}
 if(k==='guide')return guide?closeGuide():openGuide();
 if(k==='menu'){if(guide)return guideMenu();var a=document.activeElement;if(a&&a.classList.contains('card')&&a.oncontextmenu)return a.oncontextmenu({preventDefault:function(){}});return openGuide()}
 if(k==='info'&&playing()){poke();playBtn.focus();return}
 if(k==='last'&&prevCh)return open_(prevCh);
 if(k==='red'&&playing()){favs[cur.id]?delete favs[cur.id]:favs[cur.id]=1;save('favs',favs);osd(favs[cur.id]?'★':'☆',cur.name)}};
var enterDown=false,enterLong=false;
function eat(e){e.preventDefault();e.stopImmediatePropagation()}
addEventListener('keydown',function(e){var k=e.key,a=document.activeElement,typing=a&&(a.tagName==='INPUT'&&a.type!=='range'||a.tagName==='TEXTAREA'),open=!$('sheet').hidden;
 if($('ap')&&!$('ap').hidden)return;
 if(k==='PageUp'||k==='PageDown'){if(!open&&(playing()||guide)){eat(e);tvKey(k==='PageUp'?'chup':'chdown')}return}
 if(k==='ContextMenu'){eat(e);tvKey('menu');return}
 if(/^\d$/.test(k)&&!typing&&!open&&!e.ctrlKey&&!e.altKey&&!e.metaKey){eat(e);digit(k);return}
 if(open)return;
 if(k==='Enter'&&typed){eat(e);goNumber();return}
 if(guide){eat(e);if(k==='ArrowUp')moveGuide(-1);else if(k==='ArrowDown')moveGuide(1);else if(k==='ArrowLeft')turnList(1);else if(k==='ArrowRight')turnList(-1);else if(k==='Escape'||k==='Backspace')closeGuide();
   else if(k==='Enter'){if(!e.repeat){enterDown=true;enterLong=false}else if(enterDown&&!enterLong){enterLong=true;guideMenu()}}return}
 if(playing()){var hidden=ui.classList.contains('off'),dead=!$('load').hidden&&$('load').className==='err';
  if((k==='ArrowUp'||k==='ArrowDown')&&(hidden||set.tv&&dead)){eat(e);tvKey(k==='ArrowUp'?'chup':'chdown')}
  else if(hidden&&(k==='Enter'||k==='ArrowLeft')){eat(e);openGuide()}return}
 /* إذا ضاع التحديد بعد إعادة رسم الشاشة نرجعه بدل ما يضيع الريموت */
 if(/^Arrow/.test(k)&&(!a||a===document.body||!a.getBoundingClientRect().width)){eat(e);var f=$('view').querySelector('.card,button')||$('nav').firstChild;if(f)f.focus()}},true);
/* نمنع نقرة الزر الأصلية وقت الدليل، ونشغّل عند رفع الإصبع حتى نميز الضغطة المطولة */
addEventListener('keyup',function(e){if(e.key!=='Enter'||!enterDown)return;enterDown=false;eat(e);if(!enterLong&&guide)pickGuide()},true);
var tvBack=window.goBack;window.goBack=function(){if(guide){closeGuide();return true}if(set.tv&&playing()&&$('sheet').hidden&&!ui.classList.contains('off')&&$('load').hidden){hideUi();return true}return tvBack()};
var tvUi=buildUI;buildUI=function(){tvUi();if(cur.priv)return;var b=ui.querySelector('.bot');b.appendChild(btn('','☰ القنوات',openGuide));b.appendChild(btn('','123 رقم',keypad))};
var tvCard=card;card=function(c){var b=tvCard(c);if(set.tv&&String(c.id).indexOf('g:')!==0){var n=tvNum(c);if(n!=='')b.appendChild(el('em','chno',String(n)))}return b};
var tvSettings=settings;settings=function(V){tvSettings(V);
 V.appendChild(btn(ic('tv'),'وضع الرسيفر (تلفاز): '+(set.tv?'مفعل':'متوقف'),function(){set.tv=set.tv?0:1;save('set',set);document.body.classList.toggle('tv',!!set.tv);render();var f=$('view').querySelector('button');if(f)f.focus()},'row wide'));
 V.appendChild(btn(ic('film'),'دليل القنوات المرقم',openGuide,'row wide'))};
/* على التلفاز يتفعل الوضع تلقائياً أول مرة، ويبدأ على آخر قناة */
if(set.tv===undefined&&window.App&&App.isTv&&App.isTv()){set.tv=1;save('set',set)}
document.body.classList.toggle('tv',!!set.tv);
Promise.all([ready,dbGet('nums'),window.buildData?dbGet('list'):null]).then(function(r){nums=r[1]||{};tvReady=true;tvCache=null;
 setTimeout(function(){if(!set.tv||playing()||!$('sheet').hidden)return;tvCache=null;var l=tvList(),x=l.filter(function(e){return e.c.id===recent[0]})[0]||l[0];if(x)open_(x.c);else render()},300)});
