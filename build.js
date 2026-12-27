function buildData(d){var st={},lg={},bad={},pay=/\b(beIN|SSC|OSN|Sky Sports|Sky Cinema|HBO|ESPN|TNT Sports|DAZN|Canal\+|Netflix|Alkass)/i;
d[4].forEach(function(b){bad[b.channel]=1});d[1].forEach(function(s){if(s.channel&&!s.referrer&&!s.user_agent)(st[s.channel]=st[s.channel]||[]).push([s.url,parseInt(s.quality)||0])});
d[2].forEach(function(l){if(!lg[l.channel])lg[l.channel]=l.url});
return{co:d[3].map(function(c){return[c.code,c.name]}),ch:d[0].filter(function(c){return st[c.id]&&!c.is_nsfw&&!bad[c.id]&&!pay.test(c.name)&&c.categories.indexOf('xxx')<0}).map(function(c){return[c.id,c.name,(c.alt_names||[]).join(' '),c.country,c.categories,lg[c.id]||'',st[c.id].sort(function(a,b){return b[1]-a[1]})]})}}
if(typeof module!=='undefined')module.exports=buildData;
