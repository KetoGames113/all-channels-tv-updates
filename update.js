var U=window.Up||window.App,REPO='KetoGames113/all-channels-tv-updates',RAW='https://raw.githubusercontent.com/'+REPO+'/',UP=RAW+'main/';
function get_(f){return fetch(UP+f+'?t='+Date.now()).then(function(r){if(!r.ok)throw 0;return r.text()})}
/* نثبّت التنزيل على آخر commit حتى ما تختلط النسخ القديمة المخزنة بالجديدة؛ وإذا فشل نرجع لـ main */
function pin(){return fetch('https://api.github.com/repos/'+REPO+'/commits/main?t='+Date.now(),{headers:{Accept:'application/vnd.github.sha'}}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){h=h.trim();if(!/^[0-9a-f]{40}$/.test(h))throw 0;UP=RAW+h+'/'}).catch(function(){UP=RAW+'main/'})}
var DL='https://raw.githubusercontent.com/KetoGames113/all-channels-tv-download/main/all-channels.apk';
function apkStatus(t){var s=$('sheet'),b=s.querySelector('b');if(!s.hidden&&b)b.textContent=t;else if(t.indexOf('%')<0)sheet(t,[[0,'حسناً']],0,function(){})}
/* تحديث كبير (APK): النسخ الجديدة تنزله وتثبته، والقديمة نعطيها رابط التنزيل. يرجع true إذا عرض شي */
function apkUpdate(n,manual,next){var A=window.App;if(!n.apk||!/Android/i.test(navigator.userAgent))return false;
 if(A&&A.installApk){if(n.apk<=A.apkVersion()||!window.KEY)return false;
  sheet('فيه نسخة جديدة من التطبيق',[[1,'تنزيل وتثبيت'],[0,'لاحقاً']],1,function(y){if(!y)return next();apkStatus('جاري تنزيل التحديث…');A.installApk(DL+'?t='+Date.now(),window.KEY)});return true}
 if(n.apk<=(window.VER||0)&&load('apkSeen',0)>=n.apk&&!manual)return false;
 sheet('فيه نسخة جديدة من التطبيق. نزّلها من: ketogames113.github.io/all-channels-tv-download',[[1,'حسناً']],1,function(){save('apkSeen',n.apk);next()});return true}
function check(manual){function say(t){if(manual)sheet(t,[[0,'حسناً']],0,function(){})}
 pin().then(function(){return get_('version.json')}).then(function(t){var n=JSON.parse(t);if(!apkUpdate(n,manual,web))web();
 function web(){if(!U||!U.update||n.v<=(window.VER||0))return say('عندك آخر إصدار');
 sheet('فيه تحديث جديد',[[1,'حدّث الآن'],[0,'لاحقاً']],1,function(y){if(!y)return;Promise.all(n.files.map(get_)).then(function(a){/* النسخ الجديدة تعطي KEY بعد اكتمال تحميل الصفحة: إذا ما وصل للآن نعيد المحاولة */
 (function install(left){try{var put=function(f,x){window.KEY?U.update(f,x,KEY):U.update(f,x)};a.forEach(function(x,i){put(n.files[i],x)});put('ver.js','window.VER='+n.v);window.KEY?U.apply(n.v,KEY):U.apply(n.v)}catch(e){if(left)setTimeout(function(){install(left-1)},2000);else say('تعذر تثبيت التحديث. أغلق التطبيق وافتحه وحاول مرة ثانية.')}})(30)}).catch(function(){say('تعذر تنزيل التحديث')})})}}).catch(function(){say('تعذر التحقق من التحديثات')})}
var s0=settings;settings=function(V){s0(V);V.appendChild(btn(ic('update'),'التحقق من التحديثات (الإصدار '+(window.VER||0)+')',function(){check(true)},'row wide'))};
if(U&&U.ok)U.ok();check(false);
