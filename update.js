var U=window.Up||window.App,REPO='KetoGames113/all-channels-tv-updates',RAW='https://raw.githubusercontent.com/'+REPO+'/',UP=RAW+'main/';
function get_(f){return fetch(UP+f+'?t='+Date.now()).then(function(r){if(!r.ok)throw 0;return r.text()})}
/* نثبّت التنزيل على آخر commit حتى ما تختلط النسخ القديمة المخزنة بالجديدة؛ وإذا فشل نرجع لـ main */
function pin(){return fetch('https://api.github.com/repos/'+REPO+'/commits/main?t='+Date.now(),{headers:{Accept:'application/vnd.github.sha'}}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){h=h.trim();if(!/^[0-9a-f]{40}$/.test(h))throw 0;UP=RAW+h+'/'}).catch(function(){UP=RAW+'main/'})}
function check(manual){function say(t){if(manual)sheet(t,[[0,'حسناً']],0,function(){})}
 pin().then(function(){return get_('version.json')}).then(function(t){var n=JSON.parse(t);if(!U||!U.update||n.v<=(window.VER||0))return say('عندك آخر إصدار');
 sheet('فيه تحديث جديد',[[1,'حدّث الآن'],[0,'لاحقاً']],1,function(y){if(!y)return;Promise.all(n.files.map(get_)).then(function(a){/* النسخ الجديدة تعطي KEY بعد اكتمال تحميل الصفحة: إذا ما وصل للآن نعيد المحاولة */
 (function install(left){try{var put=function(f,x){window.KEY?U.update(f,x,KEY):U.update(f,x)};a.forEach(function(x,i){put(n.files[i],x)});put('ver.js','window.VER='+n.v);window.KEY?U.apply(n.v,KEY):U.apply(n.v)}catch(e){if(left)setTimeout(function(){install(left-1)},2000);else say('تعذر تثبيت التحديث. أغلق التطبيق وافتحه وحاول مرة ثانية.')}})(30)}).catch(function(){say('تعذر تنزيل التحديث')})})}).catch(function(){say('تعذر التحقق من التحديثات')})}
var s0=settings;settings=function(V){s0(V);V.appendChild(btn(ic('update'),'التحقق من التحديثات (الإصدار '+(window.VER||0)+')',function(){check(true)},'row wide'))};
if(U&&U.ok)U.ok();check(false);
