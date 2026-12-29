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
  var r=buildM3U(L);if(!r.n){m.textContent='ما فيه قنوات فيها روابط.';return}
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
function shareReceive(){var box=dialog('استقبال من جهاز على نفس الشبكة'),code=el('input'),ip=el('input'),m=el('p',''),busy=false;$('sheet').onclick=null;
 code.placeholder='الرمز (4 أرقام)';code.inputMode='numeric';code.dir='ltr';ip.placeholder='عنوان الجهاز المرسل (اتركه فاضي للبحث التلقائي)';ip.dir='ltr';
 function say(t){m.textContent=t}
 function pull(hosts){if(!hosts.length)throw'ما لقيت جهاز مرسل. تأكد إنهم على نفس الشبكة، أو اكتب العنوان.';var h=hosts[0];say('جاري التنزيل من '+h+'…');
  return ask_('http://'+h+':'+PORT+'/list?code='+encodeURIComponent(code.value.trim()),600000).then(function(r){
   if(r.status===403){if(hosts.length>1)return pull(hosts.slice(1));throw'الرمز غلط.'}
   if(r.status!==200||r.text.indexOf('x-app="all-channels"')<0)throw'ملف غير صالح.';say('جاري الاستيراد…');return restore(r.text)})}
 var go_=btn('','استقبال',function(){if(busy)return;if(!/^\d{4}$/.test(code.value.trim()))return say('اكتب الرمز الظاهر على الجهاز المرسل.');var h=ip.value.trim();
  if(!h&&!lanIps().length)return say('اكتب عنوان الجهاز المرسل.');busy=true;
  Promise.resolve(h?[h]:findSenders(say)).then(pull).then(function(n){busy=false;tvCache=null;say(n<0?'تعذر الحفظ. مساحة الجهاز لا تكفي.':'وصلت '+n+' قناة.');if(n>=0)render()}).catch(function(e){busy=false;say(typeof e==='string'?e:'تعذر الاتصال بالجهاز.')})});
 [code,ip,go_,m].forEach(function(x){box.appendChild(x)});closeBtn(box,'إغلاق');code.focus()}
var shSettings=settings;settings=function(V){shSettings(V);
 V.appendChild(btn(ic('link'),'إرسال لجهاز على نفس الشبكة',function(){shareSend()},'row wide'));
 V.appendChild(btn(ic('plus'),'استقبال من جهاز على نفس الشبكة',shareReceive,'row wide'))};
