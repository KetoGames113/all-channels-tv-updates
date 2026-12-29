/* مشاركة القنوات بين الأجهزة على نفس الشبكة: المرسل يشغّل خادم مؤقت، والمستقبل يسحب ملف M3U مضغوط */
var PORT=8766;
function andStart(lines,code){var k=window.KEY||'',err=App.shareBegin(k);
 for(var i=0;!err&&i<lines.length;i+=500)err=App.shareAdd(lines.slice(i,i+500).join('\n')+'\n',k);
 err=err||App.shareServe(code,k);if(err)throw new Error(err);return true}
var LAN=window.Lan?{start:function(l,c){return Lan.start(l.join('\n')+'\n',c)},stop:function(){Lan.stop()},ips:function(){return Lan.ips()}}
 :window.App&&App.shareServe?{start:andStart,stop:function(){App.shareStop(window.KEY||'')},ips:function(){return App.localIps(window.KEY||'')}}:null;
function lanIps(){try{return LAN?JSON.parse(LAN.ips()||'[]'):[]}catch(e){return[]}}
function closeBtn(box,label,f){var b=btn('',label,function(){if(f)f();$('sheet').hidden=true;var x=$('view').querySelector('button');if(x)x.focus()});box.appendChild(b);return b}
function shareSend(L){var box=dialog(L?'إرسال قائمة «'+L.name+'»':'إرسال كل القنوات'),m=el('p','','جاري تجهيز القنوات…');box.appendChild(m);$('sheet').onclick=null;
 var x=closeBtn(box,'إغلاق',function(){if(LAN)LAN.stop()});x.focus();
 if(!LAN){m.textContent='الإرسال يحتاج آخر نسخة من ملف التطبيق (APK أو ويندوز). الاستقبال يشتغل على هذي النسخة.';return}
 /* نعطي الشاشة فرصة ترسم الرسالة قبل التجهيز */
 setTimeout(function(){if(!box.isConnected||$('sheet').hidden)return;try{
  var r=buildM3U(L||null);if(!r.n){m.textContent='ما فيه قنوات فيها روابط.';return}
  var ips=lanIps();if(!ips.length){m.textContent='ما فيه شبكة محلية. اربط الجهاز بالواي فاي.';return}
  var code=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);
  if(!LAN.start(r.lines,code))throw new Error('start');
  m.textContent=r.n+' قناة جاهزة. على الجهاز الثاني افتح «الإعدادات ← استقبال من جهاز» واكتب الرمز:';
  var big=el('h1','',code);big.style.textAlign='center';var p=el('p','','عنوان هذا الجهاز: '+ips.join(' أو '));p.dir='auto';
  [big,p,el('p','','خلي هذي النافذة مفتوحة لين يخلص الاستقبال.')].forEach(function(e){box.insertBefore(e,x)});x.textContent='إيقاف المشاركة';
  /* نوقف الخادم إذا انسكرت النافذة بأي طريقة */
  var t=setInterval(function(){if($('sheet').hidden||!box.isConnected){clearInterval(t);LAN.stop()}},1000)
 }catch(e){LAN.stop();m.textContent='تعذر تشغيل المشاركة: '+(e&&e.message||e)}},100)}
function ask_(u,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms);return fetch(u,{signal:c.signal,cache:'no-store'}).then(function(r){return r.text().then(function(x){clearTimeout(t);return{status:r.status,text:x}})},function(e){clearTimeout(t);throw e})}
/* نفتش كل عناوين الشبكة على المنفذ */
function findSenders(say){var hosts=[];lanIps().forEach(function(ip){var p=ip.slice(0,ip.lastIndexOf('.')+1);for(var i=1;i<255;i++)if(p+i!==ip&&hosts.indexOf(p+i)<0)hosts.push(p+i)});
 var found_=[],i=0;function worker(){if(i>=hosts.length)return Promise.resolve();var h=hosts[i++];say('أدور على الأجهزة… '+Math.round(i*100/hosts.length)+'%');
  return ask_('http://'+h+':'+PORT+'/ping',1200).then(function(r){if(r.text==='all-channels')found_.push(h)}).catch(function(){}).then(worker)}
 var w=[];for(var k=0;k<32;k++)w.push(worker());return Promise.all(w).then(function(){return found_})}
/* استقبال خفيف للتلفاز: نقرأ الملف سطر بسطر وهو ينزل (ينفك ضغطه أول بأول) ونخليه قائمة التلفاز */
var TV_MAX=20000;
/* substring يحجز النص الأصلي كله بالذاكرة، فنعمل نسخة مستقلة */
function own(s){return s?JSON.parse(JSON.stringify(s)):''}
function lightImport(res,say){var keep=null,skipped=0,ch=[],byId_={},info=null,meta={},rest='',dec=new TextDecoder(),ok=false;
 /* نفرّغ الذاكرة قبل التنزيل */
 all=[];mc=null;items=[];list=[];queue=[];tvCache=null;byId=null;vmap=null;$('view').innerHTML='';
 function attr(l,k){var i=l.indexOf(k+'="');if(i<0)return'';i+=k.length+2;return l.slice(i,l.indexOf('"',i))}
 /* قنوات قوائمك والمفضلة والأرقام المثبتة تدخل دائماً حتى لو امتلأ الحد */
 function wanted(id){if(!keep){keep={};(meta['X-LISTS']||[]).forEach(function(r){(r.ids||[]).forEach(function(i){keep[i]=1})});Object.keys(meta['X-PINS']||{}).forEach(function(i){keep[i]=1})}return keep[id]}
 function line(l){l=l.trim();if(!l)return;
  if(l.indexOf('#EXTM3U')===0)ok=l.indexOf('x-app="all-channels"')>-1;
  else if(l.indexOf('#X-')===0){var i=l.indexOf(':');try{meta[l.slice(1,i)]=JSON.parse(l.slice(i+1))}catch(e){}}
  else if(l.indexOf('#EXTINF')===0)info=l;
  else if(info&&/^https?:/.test(l)){var id=own(attr(info,'tvg-id')||'my:'+l),x=byId_[id];
   if(!x&&ch.length>=TV_MAX&&!wanted(id)&&!attr(info,'x-fav')){skipped++;info=null;return}
   if(!x){var at=info.lastIndexOf('",'),g=attr(info,'group-title');var logo=attr(info,'tvg-logo');x=byId_[id]=[id,own(info.slice(at+2)),'',own(attr(info,'tvg-country')),g?own(g).split(';'):['general'],logo.length<300&&!/^data:/i.test(logo)?own(logo):'',[],+attr(info,'x-num')||0];ch.push(x);if(attr(info,'x-fav'))favs[id]=1}
   if(x[6].length<2)x[6].push([own(l),+attr(info,'x-q')||0]);info=null}}
 function feed(t){var a=(rest+t).split('\n');rest=own(a.pop());a.forEach(line)}
 var got=0,reader=res.body.getReader();
 function step(){return reader.read().then(function(r){if(r.done){feed(dec.decode()+'\n');return}got+=r.value.length;feed(dec.decode(r.value,{stream:true}));say('وصل '+ch.length.toLocaleString('en')+' قناة ('+Math.round(got/1048576)+' MB)…');return step()})}
 return step().then(function(){if(!ok||!ch.length)throw'ملف غير صالح أو ناقص.';say('جاري الحفظ…');byId_=null;
  var co=countries.map(function(c){return[c.code,c.name]});
  return dbSet('list',{at:Date.now(),v:window.VER,fixed:1,D:{co:co,ch:ch}}).then(function(saved){if(!saved)throw'تعذر الحفظ. مساحة التلفاز لا تكفي.';
   var have={};ch.forEach(function(x){have[x[0]]=1});var n=ch.length;ch=null;
   (meta['X-LISTS']||[]).forEach(function(r){if(!r||!r.name||!Array.isArray(r.ids))return;var L=lists.filter(function(l){return l.name===r.name})[0]||newList(String(r.name));L.ids=r.ids});
   pins=meta['X-PINS']||{};found={};nums={};set.tl='all';save('recv',1);save('found',{});save('pins',pins);save('favs',favs);save('set',set);save('health',{});saveLists();
   return Promise.all([dbSet('found',{}),dbSet('nums',{}),dbSet('dead',{}),setMine(mine.filter(function(x){return!have[x[0]]}))]).then(function(){say('وصلت '+n.toLocaleString('en')+' قناة.'+(skipped?' أخذ التلفاز أول '+TV_MAX.toLocaleString('en')+' حتى ما يعلق. للباقي اعمل قوائم وابعتها.':'')+' جاري إعادة الفتح…');setTimeout(function(){location.reload()},skipped?6000:1500);return n})})})}
function lightPull(h,code,say){return fetch('http://'+h+':'+PORT+'/list?code='+code,{cache:'no-store'}).then(function(r){if(r.status===403)throw'الرمز غلط.';if(!r.ok||!r.body)throw'تعذر الاتصال بالجهاز.';
 return lightImport(r,say).catch(function(e){setTimeout(function(){location.reload()},4000);throw e})})}
function shareReceive(){var box=dialog('استقبال من جهاز على نفس الشبكة'),code=el('input'),ip=el('input'),m=el('p',''),busy=false;$('sheet').onclick=null;
 code.placeholder='الرمز (4 أرقام)';code.inputMode='numeric';code.dir='ltr';ip.placeholder='عنوان الجهاز المرسل (اتركه فاضي للبحث التلقائي)';ip.dir='ltr';
 function say(t){m.textContent=t}
 function pull(hosts){if(hosts.length&&set.tv)return lightPull(hosts[0],encodeURIComponent(code.value.trim()),say);if(!hosts.length)throw'ما لقيت جهاز مرسل. تأكد إنهم على نفس الشبكة، أو اكتب العنوان.';var h=hosts[0];say('جاري التنزيل من '+h+'…');
  return ask_('http://'+h+':'+PORT+'/list?code='+encodeURIComponent(code.value.trim()),600000).then(function(r){
   if(r.status===403){if(hosts.length>1)return pull(hosts.slice(1));throw'الرمز غلط.'}
   if(r.status!==200||r.text.indexOf('x-app="all-channels"')<0)throw'ملف غير صالح.';say('جاري الاستيراد…');return restore(r.text)})}
 if(set.tv)box.appendChild(el('p','','على التلفاز: القائمة المستقبلة تصير قائمة التلفاز (وضع خفيف).'));
 var go_=btn('','استقبال',function(){if(busy)return;if(!/^\d{4}$/.test(code.value.trim()))return say('اكتب الرمز الظاهر على الجهاز المرسل.');var h=ip.value.trim();
  if(!h&&!lanIps().length)return say('اكتب عنوان الجهاز المرسل.');busy=true;
  Promise.resolve(h?[h]:findSenders(say)).then(pull).then(function(n){busy=false;tvCache=null;if(set.tv)return;say(n<0?'تعذر الحفظ. مساحة الجهاز لا تكفي.':'وصلت '+n+' قناة.');if(n>=0)render()}).catch(function(e){busy=false;say(typeof e==='string'?e:'تعذر الاتصال بالجهاز.')})});
 [code,ip,go_,m].forEach(function(x){box.appendChild(x)});closeBtn(box,'إغلاق');code.focus()}
var shSettings=settings;settings=function(V){shSettings(V);
 V.appendChild(btn(ic('link'),'إرسال لجهاز على نفس الشبكة',function(){shareSend()},'row wide'));
 V.appendChild(btn(ic('plus'),'استقبال من جهاز على نفس الشبكة',shareReceive,'row wide'));
 if(load('recv',0))V.appendChild(btn(ic('update'),'حذف القائمة المستقبلة والرجوع للأصلية',function(){save('recv',0);dbSet('list',null).then(function(){location.reload()})},'row wide'))};
