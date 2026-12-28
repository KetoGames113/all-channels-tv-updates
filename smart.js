/* البحث الذكي وتجميع القنوات المتشابهة (بدون اعتماد على الواجهة حتى يسهل اختباره) */
var SMART=(function(){
function low(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,function(d){return'٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[éèê]/g,'e').replace(/[áàâã]/g,'a').replace(/[íì]/g,'i').replace(/[óòôõ]/g,'o').replace(/[úùû]/g,'u').replace(/ç/g,'c').replace(/ñ/g,'n')}
function words(s){return low(s).replace(/&/g,' and ').split(/[^a-z0-9\u0621-\u064A\u0400-\u04FF\u4e00-\u9fff]+/).filter(Boolean)}
/* أسماء وكلمات مشهورة: العربي (بكل طرق كتابته) ← الإنجليزي */
var AL=[['bein','بي ان|بين|بي إن'],['sports','سبورتس|سبورت|الرياضيه|رياضيه'],['cartoon network','كرتون نتورك|كرتون نيتورك|كارتون نتورك|كارتون نيتورك|كرتون نت ورك|سي ان'],['spacetoon','سبيس تون|سبيستون|سبستون'],['crunchyroll','كرانشي رول|كرنشي رول|كرانشرول'],['mbc','ام بي سي|امبيسي'],['al jazeera','الجزيره'],['al arabiya','العربيه'],['nickelodeon','نيكلوديون|نكلوديون|نيك'],['disney','ديزني'],['national geographic','ناشيونال جيوغرافيك|ناشونال جيوغرافيك|ناشيونال'],['discovery','ديسكفري'],['rotana','روتانا'],['ssc','اس اس سي'],['alkass','الكاس'],['dubai','دبي'],['abu dhabi','ابو ظبي|ابوظبي'],['majid','ماجد'],['baraem','براعم'],['jeem','جيم'],['toyor al janah','طيور الجنه'],['karameesh','كراميش'],['sharjah','الشارقه'],['iraqia','العراقيه'],['sharqiya','الشرقيه'],['sumaria','السومريه'],['saudi','السعوديه'],['nile','النيل'],['france','فرانس'],['sky','سكاي'],['news','الاخبار|اخبار|نيوز'],['kids','كيدز'],['movies','موفيز'],['drama','دراما'],['cinema','سينما'],['max','ماكس'],['action','اكشن'],['anime','انمي']];
var PAIRS=[];AL.forEach(function(a){a[1].split('|').forEach(function(x){PAIRS.push([low(x),a[0]])})});PAIRS.sort(function(a,b){return b[0].length-a[0].length});
function toEn(s){var t=' '+words(s).join(' ')+' ';PAIRS.forEach(function(p){t=t.split(' '+p[0]+' ').join(' '+p[1]+' ')});return t.trim()}
/* كتب واللوحة على اللغة الغلط */
var EN="qwertyuiop[]asdfghjkl;'zxcvbnm,./`",AR="ضصثقفغعهخحجدشسيبلاتنمكطئءؤرﻻىةوزظذ";
var E2A={},A2E={};EN.split('').forEach(function(k,i){E2A[k]=AR[i];A2E[AR[i]]=k});
function a2e(s){return String(s).toLowerCase().replace(/لا|ﻻ|لأ|لإ/g,'b').replace(/./g,function(c){return A2E[c]!==undefined?A2E[c]:({'أ':'h','إ':'y','آ':'n'}[c]||c)})}
function e2a(s){return String(s).toLowerCase().replace(/b/g,'لا').replace(/./g,function(c){return E2A[c]||c})}
/* تحويل تقريبي للحروف: عربي ← لاتيني */
var TR={'ا':'a','ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'g','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'o','ي':'i','ء':'','ئ':'e','ؤ':'o'};
function translit(s){return low(s).replace(/[\u0621-\u064A]/g,function(c){return TR[c]===undefined?'':TR[c]})}
/* مسافة التعديل مع تبديل حرفين متجاورين */
function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;var p2,p=[],c,i,j;for(j=0;j<=b.length;j++)p[j]=j;
 for(i=1;i<=a.length;i++){c=[i];var m=i;for(j=1;j<=b.length;j++){var v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<m)m=v}if(m>max)return max+1;p2=p;p=c}return p[b.length]}
function info(c){if(!c._w){var w=words(c.n);c._w=w;c._p=' '+w.join(' ');c._c=w.join('');c._m=words(c.name).join('')}return c}
function forms(q){var out=[],seen={};function add(s,pen){var w=words(s),k=w.join(' ');if(k&&!seen[k]){seen[k]=1;out.push({w:w,c:w.join(''),s:k,pen:pen})}}
 add(q,0);add(toEn(q),1);
 if(/[\u0621-\u064A]/.test(q)){add(translit(toEn(q)),12);var e=a2e(q);if(/^[a-z0-9 ]+$/.test(e))add(e,8)}else{var a=e2a(q);if(/[\u0621-\u064A]{2}/.test(a)){add(a,8);add(toEn(a),9)}}
 return out}
/* يرجع القنوات المطابقة مرتبة من الأقرب للأبعد */
function search(src,q,extra,skel){var fs=forms(q);if(!fs.length)return src;
 var vocab={};src.forEach(function(c){info(c)._w.forEach(function(w){vocab[w]=1})});var V=Object.keys(vocab);
 fs.forEach(function(f){f.z=f.w.map(function(t){var hit={},max=t.length>=7?2:t.length>=4?1:0;V.forEach(function(w){if(w.indexOf(t)===0)hit[w]=2;else if(t.length>2&&w.indexOf(t)>-1)hit[w]=1.5;else if(max&&w.length>2&&!/\d/.test(t)){var d=dist(t,w,max);if(d<=max)hit[w]=1-d*.2-(w[0]!==t[0]?.35:0);else if(w.length>t.length&&dist(t,w.slice(0,t.length),1)<=1&&t.length>4)hit[w]=.5}});return hit});f.k=skel?skel(f.s):''});
 var out=[];src.forEach(function(c,n){var best=0;fs.forEach(function(f){var s=0;
   if(c._m===f.c)s=100;else if(c._m.indexOf(f.c)===0)s=92;else if(c._p.indexOf(' '+f.s)>-1)s=85;else if(f.c.length>2&&c._c.indexOf(f.c)>-1)s=75;
   else{var sum=0,all=f.z.every(function(h){var m=0;c._w.forEach(function(w){if(h[w]>m)m=h[w]});sum+=m;return m>0});if(all)s=40+sum/f.z.length*12;else if(f.k.length>3&&c.k.indexOf(f.k)>-1)s=35;else if(f.c.length>5&&dist(f.c,c._m.slice(0,f.c.length+1),2)<=(f.c.length>7?2:1))s=38}
   if(s)s-=f.pen;if(s>best)best=s});
  if(!best&&extra&&extra(c))best=20;if(best)out.push([best,n,c])});
 /* إذا فيه نتائج قوية نخفي التخمينات البعيدة */
 var top=out.reduce(function(m,x){return Math.max(m,x[0])},0);if(top>=75)out=out.filter(function(x){return x[0]>=55||x[0]===20});
 return out.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).map(function(x){return x[2]})}
/* ---- التجميع ---- */
var BRANDS=['beIN Sports','beIN Movies','beIN','Cartoon Network','Cartoonito','Spacetoon','Crunchyroll','Nickelodeon','Nick Jr','Disney','MBC','Al Jazeera','Al Arabiya','Rotana','SSC','Alkass','Dubai Sports','Abu Dhabi Sports','National Geographic','Discovery','Sky Sports','Sky Cinema','Fox Sports','ESPN','Eurosport','DAZN','HBO','Boomerang','Animax','Baby TV','CNN','BBC','France 24','OSN'];
var BK=BRANDS.map(function(b){return[words(b).join(' '),b]}).sort(function(a,b){return b[0].length-a[0].length});
var NOISE=/^(hd|fhd|uhd|sd|4k|8k|1080p?|720p?|576p?|480p?|hevc|h265|raw|vip|backup|plus|arabic|arabia|arab|english|french|francais|spanish|espanol|latino|german|deutsch|italian|italia|turkish|turkiye|turk|hindi|russian|portuguese|brasil|brazil|polska|poland|romania|nordic|asia|africa|europe|mena|usa|us|uk|india|japan|korea|east|west|pacific|international|int|عربي|العربيه)$/;
var GENERIC=/^(tv|the|channel|canal|kanal|tele|television|radio|live|news|sport|sports|music|cinema|movies|kids|one|star|super|new|first|city|life|max|club|al|el|la|le|mtv1|قناه|قنوات|قناتي)$/;
function group(c){if(c._g!==undefined)return c._g;var raw=String(c.name).replace(/\([^)]*\)|\[[^\]]*\]/g,' '),w=words(toEn(raw)),s=w.join(' ')+' ';
 for(var i=0;i<BK.length;i++)if(s.indexOf(BK[i][0]+' ')===0)return c._g={k:BK[i][0],n:BK[i][1]};
 var w2=w.slice();while(w2.length>1&&(NOISE.test(w2[w2.length-1])||/^\d{1,2}$/.test(w2[w2.length-1])))w2.pop();
 var k=w2.join(' ');if(k.length<3||/^\d+$/.test(k)||w2.every(function(x){return GENERIC.test(x)}))return c._g=null;
 var nm=raw.trim().split(/\s+/);while(nm.length>1&&words(nm.join(' ')).length>w2.length)nm.pop();
 return c._g={k:k,n:nm.join(' ')}}
/* قائمة قنوات ← بطاقات: القناة المنفردة كما هي، والمتشابهة في مجموعة بمكان أول ظهور */
function bundle(list){var by={},out=[];list.forEach(function(c){var g=group(c);if(!g)return out.push(c);var x=by[g.k];if(!x){x=by[g.k]={key:g.k,name:g.n,m:[]};out.push(x)}x.m.push(c)});
 return out.map(function(x){return x.m?x.m.length>1?x:x.m[0]:x})}
function order(a){return a.slice().sort(function(x,y){return(y.s.length?1:0)-(x.s.length?1:0)||x.name.localeCompare(y.name,'en',{numeric:true})})}
return{search:search,bundle:bundle,group:group,order:order,words:words,toEn:toEn}})();
if(typeof module!=='undefined')module.exports=SMART;
