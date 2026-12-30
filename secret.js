/* المساحة السرية: تخزين مستقل ومشغل مستقل، ما تدخل في البحث ولا السجل ولا التصدير ولا المشاركة */
(function(){var data=null,box=null,stack=[],hlsS=null,picking=0,taps=0,last=0;
function load_(){return dbGet('secret').then(function(x){data=x||{name:'',lists:[]}})}
function keep(){return dbSet('secret',data).then(function(ok){if(!ok)toast('تعذر الحفظ على الجهاز')})}
$('nav').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.textContent.trim()!=='قوائمي'){taps=0;return}
 var n=Date.now();taps=n-last<1200?taps+1:1;last=n;if(taps>=5){taps=0;load_().then(function(){stack=[];data.name?show(home):show(naming)})}},true);
function show(fn){stack.push(fn);draw()}
function draw(){stopS();if(!box){box=el('div');box.id='secret';document.body.appendChild(box)}box.innerHTML='';stack[stack.length-1]()}
function exit(){stopS();if(box)box.remove();box=null;stack=[];data=null;window.App&&App.unrotate&&App.unrotate()}
function back(){stack.pop();stack.length?draw():exit()}
function head(t){var h=el('div','shead');h.appendChild(btn(ic('back'),null,back));var b=el('b','',t);b.dir='auto';h.appendChild(b);h.appendChild(btn(ic('close'),null,exit));box.appendChild(h)}
function input(ph,v){var i=el('input','wide');i.placeholder=ph;i.value=v||'';box.appendChild(i);return i}
function row(t,f){var b=btn('',t,f,'row wide');box.appendChild(b);return b}
function naming(){head('قوائمي السرية');var i=input('سمّ مساحتك السرية',data.name);row('حفظ',function(){data.name=i.value.trim()||'قوائمي السرية';keep();stack=[];show(home)})}
function home(){head(data.name);row('+ إضافة رابط أو قائمة',function(){show(adding)});row('تغيير الاسم',function(){show(naming)});
 data.lists.forEach(function(l){row(l.n+' ('+l.items.length+')',function(){show(listView(l))})});
 if(!data.lists.length)box.appendChild(el('p','','ما فيه قنوات لسا'))}
function parse(t,url){var out=[],info=null;t.split(/\r?\n/).forEach(function(s){s=s.trim();if(/^#EXTINF/i.test(s))info=s;else if(/^https?:|^rtmp:|^rtsp:/i.test(s)){out.push([info?info.slice(info.lastIndexOf(',')+1).trim():'قناة '+(out.length+1),s,info&&(/tvg-logo="([^"]*)"/i.exec(info)||[])[1]||'']);info=null}});return out}
function adding(){head('إضافة');var u=input('رابط قناة أو رابط M3U'),n=input('الاسم'),msg;
 function add(items){if(!items.length){msg.textContent='ما لقيت قنوات';return}data.lists.push({n:n.value.trim()||'قائمة '+(data.lists.length+1),items:items});msg.textContent='جاري الحفظ…';keep().then(function(){back()})}
 row('إضافة',function(){var x=u.value.trim();if(!/^(https?|rtmp|rtsp):/i.test(x)){msg.textContent='الرابط غير صحيح';return}
  var isList=/get\.php|type=m3u|\.m3u(\?|$)/i.test(x);if(!isList&&/\.(m3u8|ts|mp4|mkv)(\?|$)/i.test(x))return add([[n.value.trim()||'قناة',x,'']]);
  msg.textContent='جاري التنزيل…';fetch(x).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){if(/#EXT-X-/.test(t))return add([[n.value.trim()||'قناة',x,'']]);var p=parse(t,x);add(p.length||isList?p:[[n.value.trim()||'قناة',x,'']])}).catch(function(){msg.textContent='تعذر تنزيل القائمة'})});
 var f=el('input');f.type='file';f.hidden=true;f.onchange=function(){picking=0;var file=f.files[0];if(!file)return;var r=new FileReader();r.onload=function(){if(!n.value)n.value=file.name;add(parse(String(r.result)))};r.readAsText(file)};box.appendChild(f);
 row('رفع ملف M3U من الجهاز',function(){picking=Date.now();f.click()});msg=el('p');box.appendChild(msg)}
function listView(l){var q='',page=0;return function(){head(l.n);var s=input('ابحث',q),g=el('div');box.appendChild(g);
 function fill(){g.innerHTML='';var a=l.items.filter(function(x){return x[0].toLowerCase().indexOf(q.toLowerCase())>-1});
  a.slice(page*60,page*60+60).forEach(function(x){var b=btn('','',function(){show(player(x))},'row wide');b.textContent=x[0];b.dir='auto';g.appendChild(b)});
  if(page)g.appendChild(btn('','السابق',function(){page--;fill()},'row'));if((page+1)*60<a.length)g.appendChild(btn('','التالي',function(){page++;fill()},'row'))}
 s.oninput=function(){q=s.value;page=0;fill()};fill();
 row('عرض ملف M3U',function(){show(function(){head(l.n+'.m3u');var p=el('pre','',['#EXTM3U'].concat(l.items.slice(0,500).map(function(x){return'#EXTINF:-1,'+x[0]+'\n'+x[1]})).join('\n'));p.dir='ltr';box.appendChild(p)})});
 row('حذف القائمة',function(){show(function(){head('حذف «'+l.n+'»؟');row('نعم احذف',function(){data.lists.splice(data.lists.indexOf(l),1);keep();stack=[home];draw()})})})}}
function stopS(){if(hlsS){hlsS.destroy();hlsS=null}var v_=box&&box.querySelector('video');if(v_){v_.pause();v_.removeAttribute('src');v_.load()}}
function player(x){return function(){head(x[0]);var v_=el('video'),m=el('p','','جاري الاتصال…');v_.controls=true;v_.autoplay=true;v_.playsInline=true;v_.setAttribute('controlsList','nodownload noremoteplayback');box.appendChild(v_);box.appendChild(m);
 row('قلب الشاشة',function(){window.App&&App.rotate()});
 var urls=/\.ts(\?|$)/i.test(x[1])?[x[1].replace(/\.ts(\?|$)/i,'.m3u8$1'),x[1]]:[x[1]],i=0;
 function fail(){if(++i<urls.length)go_();else m.textContent='هذي القناة ما تشتغل الآن'}
 function go_(){if(hlsS){hlsS.destroy();hlsS=null}var u=urls[i];if(/\.m3u8(\?|$)/i.test(u)&&window.Hls&&Hls.isSupported()){hlsS=new Hls();hlsS.on(Hls.Events.ERROR,function(e,d){if(d.fatal)fail()});hlsS.loadSource(u);hlsS.attachMedia(v_)}else{v_.onerror=fail;v_.src=u}}
 v_.onplaying=function(){m.textContent=''};go_()}}
var gb=window.goBack;window.goBack=function(){if(box){back();return true}return gb()};
document.addEventListener('visibilitychange',function(){if(document.hidden&&box&&Date.now()-picking>120000)exit()});
})();
