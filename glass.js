(function(){var P=$('player');
if(set.tv)document.documentElement.classList.add('gx-tv');
function svg(p){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#56c2ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
ICONS.tv=svg('<rect x="5" y="13" width="38" height="27" rx="8"/><path d="M16 4l8 9 8-9"/><path d="M21 21l9 5.5-9 5.5z" fill="#56c2ff"/>');
ICONS.ball=svg('<circle cx="24" cy="24" r="19"/><path d="M24 15l9 6.5-3.5 10.5h-11L15 21.500z" fill="#56c2ff"/><path d="M24 15V5M33 21l9-3M30 32l5 8M18 32l-5 8M15 21l-9-3"/>');
var ui1=buildUI;buildUI=function(){ui1();
 var top=ui.querySelector('.top'),mid=ui.querySelector('.mid'),bot=ui.querySelector('.bot');
 var t=[].filter.call(top.children,function(e){return e.tagName==='BUTTON'}); /* back star plus rot pip moon fit */
 var more=[];function tuck(b,label){if(!b)return;b.classList.add('gx-hide');more.push([label,b])}
 if(cur.priv){t[1].classList.add('gx-hide');t[2].classList.add('gx-hide')}else tuck(t[2],'إضافة لقائمة');tuck(t[4],'نافذة عائمة');tuck(t[5],'تعتيم الشاشة');tuck(t[6],'ملاءمة الصورة');
 var bs=[].slice.call(bot.querySelectorAll('button'));tuck(bs[0],'الصوت');
 bs.forEach(function(b){var x=b.textContent.trim();if(/مباشر|السرعة|الجودة|جلب|بحث|رقم/.test(x))tuck(b,x)});
 playBtn.classList.add('gx-play');
 var vs=[].slice.call(ui.querySelectorAll('.vars button'));
 function add(text,fn){var b=btn('',text,fn,'gx-extra');bot.appendChild(b)}
 if(vs.length>1)add('النسخ ('+vs.length+') ▾',function(){sheet('نسخ القناة',vs.map(function(b,i){return[i,b.textContent]}),vs.findIndex(function(b){return b.className==='on'}),function(i){vs[i].click()})});
 add('المزيد ⋯',function(){sheet('المزيد',more.map(function(m,i){return[i,m[0]]}),-1,function(i){setTimeout(function(){more[i][1].click()},60)})});
};
var spin0=spin;spin=function(msg,err){spin0(msg,err);var l=$('load');P.classList.toggle('gx-loading',msg!==null&&!err);
 if(msg===null||err)return;var s=l.querySelector('.ic'),r=el('div','gx-ring',/سيرفر/.test(msg)?String(si+1):'');if(s)s.replaceWith(r);else l.prepend(r)};
/* المشغل انقفل: ارجع لوضع التدوير الطبيعي للجهاز */
new MutationObserver(function(){if(P.hidden){P.classList.remove('gx-loading');window.App&&App.unrotate&&App.unrotate()}}).observe(P,{attributes:true,attributeFilter:['hidden']});
function ghosts(){[].forEach.call($('view').querySelectorAll('.mside'),function(w){var i=w.querySelector('.crest');if(!i||w.querySelector('.gx-ghost'))return;var g=i.cloneNode();g.className='gx-ghost';g.onerror=function(){g.remove()};w.prepend(g)})}
new MutationObserver(ghosts).observe($('view'),{childList:true,subtree:true});
render();
})();
