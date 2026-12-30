/* ترتيب القنوات: اسم / إضافة / آخر مشاهدة / شغالة / معطلة / سيرفرات */
var SORTS=[['','الافتراضي'],['az','الاسم (أ → ي)'],['za','الاسم (ي → أ)'],['new','أضفتها أنا (الأحدث أولاً)'],['seen','آخر مشاهدة'],['ok','الشغالة أولاً'],['bad','المعطلة أولاً'],['only','الشغالة فقط'],['srv','الأكثر سيرفرات']];
var seen=load('seen',{}),sortCol=new Intl.Collator(['ar','en'],{numeric:true,sensitivity:'base'});
function sortName(k){return SORTS.filter(function(x){return x[0]===(k||'')})[0][1]}
function needsTest(k){return k==='ok'||k==='bad'||k==='only'}
/* st(c): 1 شغالة، 0 معطلة، -1 ما انفحصت */
function sortBy(a,k,st,when,mineRank){
 if(k==='only')return a.filter(function(c){return st(c)===1});
 var f={az:function(x,y){return sortCol.compare(x.name,y.name)},za:function(x,y){return sortCol.compare(y.name,x.name)},
  'new':function(x,y){return mineRank(x)-mineRank(y)},seen:function(x,y){return(when[y.id]||0)-(when[x.id]||0)},
  ok:function(x,y){var r={'1':0,'-1':1,'0':2};return r[st(x)]-r[st(y)]},bad:function(x,y){var r={'0':0,'-1':1,'1':2};return r[st(x)]-r[st(y)]},
  srv:function(x,y){return y.s.length-x.s.length}}[k];
 return f?a.slice().sort(f):a}

/* فحص كل القنوات المعروضة حتى يكون الترتيب حسب الحالة صحيح */
var SW=null;
function swText(){return'جاري الفحص '+SW.n+' / '+SW.total+' | شغالة '+SW.ok+' (اضغط للإيقاف والترتيب)'}
function swStop(){if(!SW)return;SW.q=[];SW=null;save('health',health);render()}
function sweep(a){var todo=a.filter(function(c){return c.s.length&&state(c.id)<0});if(!todo.length)return;
 var me=SW={q:todo,total:todo.length,n:0,ok:0,run:0};
 (function step(){if(SW!==me)return;if(!me.q.length&&!me.run)return swStop();
  if(!$('player').hidden||!navigator.onLine)return setTimeout(step,2000);
  while(me.run<6&&me.q.length)(function(c){var i=0;me.run++;(function next(){test(c.s[i][0]).then(function(ok){if(SW!==me)return;if(!ok&&++i<Math.min(c.s.length,3))return next();
     me.run--;me.n++;if(ok)me.ok++;if(navigator.onLine){health[c.id]=[ok?1:0,Date.now()];[].forEach.call(document.querySelectorAll('#view .card'),function(b){if(b.getAttribute('data-id')===c.id)badge(b,ok?1:0)})}
     if(me.n%25===0)save('health',health);var e=$('swp');if(e&&SW===me)e.textContent=swText();step()})})()})(me.q.shift())})()}
function sortList(a,V){var k=set.sort||'',base=a;
 var rank={};mineAll().forEach(function(c,i){rank[c.id]=i});
 var out=sortBy(a,k,function(c){return state(c.id)},seen,function(c){var r=Infinity;(c.m||[c]).forEach(function(x){if(x.id in rank)r=Math.min(r,rank[x.id])});return r===Infinity?1e9:r});
 V.appendChild(btn(ic('fit'),'ترتيب: '+sortName(k),function(){sheet('ترتيب حسب',SORTS,k,function(x){set.sort=x;save('set',set);page=0;SW=null;render();if(needsTest(x))sweep(list.length&&x!=='only'?list:base)})},'row wide'+(k?' on':'')));
 var left=base.filter(function(c){return c.s.length&&state(c.id)<0}).length;
 if(SW){var p=btn('',swText(),swStop,'row wide');p.lastChild.id='swp';V.appendChild(p)}
 else if(needsTest(k)&&left)V.appendChild(btn(ic('retry'),'فحص وترتيب ('+left.toLocaleString('en')+' ما انفحصت)',function(){sweep(base);render()},'row wide'));
 return out}
var sortOpen=open_;open_=function(c){if(!c.priv){seen[c.id]=Date.now();save('seen',seen)}sortOpen(c)};
if(set.sort)render();
