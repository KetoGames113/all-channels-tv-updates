/* قوائم الأدمن للكل: تظهر من الحفظ المحلي فوراً، وتتحدث بالخلفية */
(function(){var BASE='https://raw.githubusercontent.com/KetoGames113/all-channels-tv-updates/main/lists/',ch=[],stamp=0;
function merge(){all=ch.concat(all.filter(function(c){return!c.shared}))}
function use(d){if(!d||!d.ch)return;stamp=d.v;ch=d.ch.map(function(a){var c=mk(a);c.shared=1;return c});merge();redraw()}
var i0=init;init=function(D){i0(D);merge()};
function get(f){return fetch(BASE+f+'?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()})}
function sync(){get('index.json').then(function(t){var x=JSON.parse(t);if(x.v===stamp)return;
  return Promise.all(x.lists.map(function(l){return get(l.file)})).then(function(files){var out=[],seen={};
   files.forEach(function(f){parseList(f).forEach(function(e){if(seen[e.url])return;seen[e.url]=1;out.push(['sh:'+e.url,e.name||'قناة '+(out.length+1),e.group||'','',['general'],e.logo||'',[[e.url,0]]])})});
   var d={v:x.v,ch:out};use(d);return dbSet('shared',d)})}).catch(function(){})}
use(window.BUILTIN);
dbGet('shared').then(function(d){if(d&&d.v>stamp)use(d)}).catch(function(){}).then(sync)})();
