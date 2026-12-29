var LG=[['ksa.1','الدوري السعودي','ثمانية',/thmanyah|ثماني/i],['eng.1','الدوري الإنجليزي','beIN Sports',/\bbe\s?in\b.*(sport|رياض)|بي\s*[إا]ن/i],['esp.1','الدوري الإسباني','beIN Sports',/\bbe\s?in\b.*(sport|رياض)|بي\s*[إا]ن/i],['uefa.champions','دوري أبطال أوروبا','beIN Sports',/\bbe\s?in\b.*(sport|رياض)|بي\s*[إا]ن/i],['ita.1','الدوري الإيطالي','STARZPLAY',/starzplay/i],['fra.1','الدوري الفرنسي','beIN Sports',/\bbe\s?in\b.*(sport|رياض)|بي\s*[إا]ن/i]];
/* قنوات الناقل من قنواتك: بدون قنوات الأخبار، والعربية أول، وبالترتيب الرقمي */
function chans(re){function rank(n){return/france|français|\bfr\b|turk|türk|\busa?\b|australia|malaysia|asia|indonesia|thai/i.test(n)?2:/[\u0621-\u064A]|\bar\b|arab|mena/i.test(n)?0:1}
 return every().filter(function(k){return re.test(k.name)&&!/news|xtra|haber|أخبار|اخبار|الإخبار|الاخبار/i.test(k.name)}).sort(function(a,b){return rank(a.name)-rank(b.name)||a.name.localeCompare(b.name,'en',{numeric:true})})}
/* مصدر احتياطي (TheSportsDB المجاني): يعطي المباراة الجاية بس من كل بطولة */
var DB={'ksa.1':[4668,/saudi/i],'eng.1':[4328,/premier league/i],'esp.1':[4335,/la liga/i],'uefa.champions':[4480,/champions league/i],'ita.1':[4332,/serie a/i],'fra.1':[4334,/ligue 1/i]};
function backup(l){var d=DB[l[0]];return fetch('https://www.thesportsdb.com/api/v1/json/123/eventsnextleague.php?id='+d[0]).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
 return(j.events||[]).filter(function(x){return d[1].test(x.strLeague||'')}).map(function(x){var iso=(x.strTimestamp||x.dateEvent+'T'+(x.strTime||'00:00:00')).replace(/(Z|\+00:00)?$/,'Z');
  return{l:l,e:{id:'db'+x.idEvent,date:iso,status:{type:{state:'pre'}},competitions:[{competitors:[{team:{displayName:x.strHomeTeam,logo:x.strHomeTeamBadge}},{team:{displayName:x.strAwayTeam,logo:x.strAwayTeamBadge}}]}]}}})}).catch(function(){return null})}
window.matches_=function(V){var wait=el('p','','جاري جلب المباريات…');V.appendChild(wait);
function ymd(d){return new Date(Date.now()+d*864e5).toISOString().slice(0,10).replace(/-/g,'')}
/* ESPN صار يرفض مدى التواريخ: نطلب بالشهر، وإذا فشل نطلب يوم يوم */
function get(l,d){return fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/'+l[0]+'/scoreboard?limit=300&dates='+d).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return j.events||[]})}
var days=[-1,0,1,2,3,4,5,6,7].map(ymd),months=days.map(function(d){return d.slice(0,6)}).filter(function(x,i,a){return a.indexOf(x)===i});
function league(l){function all_(ds){return Promise.all(ds.map(function(d){return get(l,d).catch(function(){return null})})).then(function(a){if(a.every(function(x){return!x}))throw 0;return[].concat.apply([],a.filter(Boolean))})}
 return Promise.all(months.map(function(d){return get(l,d)})).then(function(a){return[].concat.apply([],a)}).catch(function(){return all_(days)}).then(function(ev){var seen={};
  return ev.filter(function(e){var k=new Date(e.date).toISOString().slice(0,10).replace(/-/g,'');if(seen[e.id]||k<days[0]||k>days[8])return false;return seen[e.id]=true}).map(function(e){return{e:e,l:l}})}).catch(function(){return null})}
var note='';
Promise.all(LG.map(league)).then(function(a){if(!a.every(function(x){return!x})){save('matches',{at:Date.now(),a:a});return a}
 return Promise.all(LG.map(backup)).then(function(b){if(b.some(function(x){return x&&x.length})){note='المصدر الأساسي ما رد. هذا احتياطي: المباراة الجاية بس من كل بطولة. ';return b}
  var c=load('matches',null);if(c){note='بدون اتصال بالمصادر. آخر جدول محفوظ بتاريخ '+new Date(c.at).toLocaleDateString('ar')+'. ';return c.a}return a})}).then(function(a){if(view!=='matches'||!wait.parentNode)return;
var m=[].concat.apply([],a.filter(Boolean)).filter(function(x){return x.e.status.type.state!=='post'||Date.now()-new Date(x.e.date)<864e5/4}).sort(function(x,y){return new Date(x.e.date)-new Date(y.e.date)});
wait.textContent=note+(m.length?'الأوقات بتوقيت جهازك. الناقل حسب حقوق البطولة في الشرق الأوسط، وممكن يختلف رقم القناة.':a.every(function(x){return!x})?'تعذر جلب المباريات. تأكد من الإنترنت.':'ما فيه مباريات خلال 7 أيام.');
if(!m.length)V.appendChild(art('no-matches'));
var now0=Date.now(),ticks=[];
function crest(t){var i=el('img','crest');i.loading='lazy';i.alt='';i.src=(t.logo||'').replace(/^http:/,'https:');i.onerror=function(){i.style.visibility='hidden'};return i}
function clk(sec){sec=Math.max(0,Math.round(sec));var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s2=sec%60;return(h?h+':':'')+(h?String(m).padStart(2,'0'):m)+':'+String(s2).padStart(2,'0')}
m.forEach(function(x){var c=x.e.competitions[0].competitors,home=c[0],away=c[1],st=x.e.status.type.state,d=new Date(x.e.date);
 var card=el('div','match'),head=el('div','mhead'),mclock=el('div','mclock'),pill=el('div','pill'),sub=el('small','sub');
 function side(t,sc){var w=el('div','mside');w.appendChild(crest(t.team));var n=el('span','',t.team.displayName);n.dir='auto';w.appendChild(n);if(sc!==null){var s_=el('b','mscore',sc);w.appendChild(s_)}return w}
 if(st==='pre'){pill.className='pill pre';var diff=(d-now0)/1000;
   if(diff<864e2){pill.textContent=clk(diff);ticks.push(function(){diff=(d-Date.now())/1000;pill.textContent=diff>0?clk(diff):'الآن'})}
   else pill.textContent=d.toLocaleDateString('ar',{day:'numeric',month:'short'});
   sub.textContent=d.toLocaleTimeString('ar',{hour:'numeric',minute:'2-digit'});
   head.appendChild(side(home,null));head.appendChild(mclock);head.appendChild(side(away,null))}
 else{var live=st==='in',base=0,t0=now0;if(live){var dc=/(\d+)\D+(\d+)/.exec(x.e.status.displayClock||'');if(dc)base=(+dc[1])*60+(+dc[2])}
  pill.className='pill '+(live?'live':'post');pill.textContent=live?clk(base):(x.e.status.type.shortDetail||'انتهت');
  if(live)ticks.push(function(){pill.textContent=clk(base+(Date.now()-t0)/1000)});
  sub.textContent=live?'مباشر الآن':'انتهت';
  head.appendChild(side(home,String(home.score||0)));head.appendChild(mclock);head.appendChild(side(away,String(away.score||0)))}
 mclock.appendChild(pill);mclock.appendChild(sub);card.appendChild(head);
 var foot=el('div','mfoot wide'),info=el('span','',x.l[1]+' · على '+x.l[2]);info.innerHTML=ic(x.l[1]==='الدوري السعودي'?'ball':'ball')+info.innerHTML;foot.appendChild(info);
 var id=x.e.id;
 function watch(k){var m_=load('matchCh',{});m_[id]=k.id;save('matchCh',m_);open_(k)}
 function list(ch){sheet(ch.length?'القنوات الناقلة ('+x.l[2]+')':'ما عندك قناة '+x.l[2]+'. أضف اشتراكك من «قنواتي»',ch.length?ch.map(function(k,i){return[i,k.name]}):[[-1,'حسناً']],-2,function(i){if(i>-1)watch(ch[i])})}
 function tap(){var ch=chans(x.l[3]),last_=load('matchCh',{})[id],k=ch.filter(function(c){return c.id===last_})[0];
  if(st!=='in'||!ch.length)return list(ch);watch(k||ch[0])}
 if(st!=='post'){card.tabIndex=0;card.style.cursor='pointer';card.onclick=tap;card.onkeydown=function(e){if(e.key==='Enter'&&e.target===card)tap()};
  foot.appendChild(btn(ic('tv'),'القنوات',function(e){e.stopPropagation();list(chans(x.l[3]))}))}
 card.appendChild(foot);V.appendChild(card)});
 if(ticks.length){var iv=setInterval(function(){if(view!=='matches'||!V.isConnected)return clearInterval(iv);ticks.forEach(function(f){f()})},1000)}})};
