/* StreamKiosk — multi-platform OBS go-live setup as a ticket vending machine: tap destination platforms (each with its own max bitrate and keyframe rule), set resolution / fps / measured upload speed; the fare display shows total upload needed vs 70% of the line (direct multi-stream) and suggests a single-upload relay when it doesn't fit; "Print ticket" slides out a paper ticket with per-platform OBS settings (encoder, bitrate, keyframe 2 s, server field, stream key placeholder — never stored); export ticket TXT and an OBS-style profile JSON. Platform limits are illustrative; nothing connects to OBS or any platform. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var P=[{k:'bili',n:'Bilibili',m:8000},{k:'dy',n:L('抖音','Douyin'),m:6000},{k:'yt',n:'YouTube',m:9000},{k:'tw',n:'Twitch',m:6000},{k:'kw',n:L('快手','Kuaishou'),m:6000},{k:'wx',n:L('视频号','Channels'),m:4000}];
var RES={'720p30':3000,'720p60':4500,'1080p30':4500,'1080p60':6000};
function seed(){ return {on:['bili','dy'],res:'1080p30',up:20,tk:0}; }
function isLegacyStreamArchive(old){
 var fields=['on','res','up','tk'];
 return old&&typeof old==='object'&&!Array.isArray(old)&&Object.keys(old).length===fields.length&&fields.every(function(k){return Object.prototype.hasOwnProperty.call(old,k);})&&
  Array.isArray(old.on)&&old.on.every(function(k){return P.some(function(p){return p.k===k;});})&&new Set(old.on).size===old.on.length&&
  typeof old.res==='string'&&Object.prototype.hasOwnProperty.call(RES,old.res)&&
  Number.isFinite(old.up)&&old.up>=1&&old.up<=1000&&(old.tk===0||old.tk===1);
}
// AI Content Studio also used onair. Prefer a dedicated save, then our valid
// legacy main archive, then the newest matching backup; leave all old keys alone.
try{if(localStorage.getItem('px_streamkiosk_v1')===null){
 var legacyKey='px_onair_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingStreamRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyStreamArchive(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingStreamRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingStreamRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_streamkiosk_v1',raw);
}}catch(ignore){}
var st=PX.store('streamkiosk',seed,1),S=st.s; function save(){ st.save(); }
function plan(){ var want=RES[S.res]; var rows=S.on.map(function(k){ var p=P.filter(function(x){return x.k===k;})[0]; return {p:p,br:Math.min(want,p.m)}; }); var tot=rows.reduce(function(a,r){return a+r.br+160;},0), cap=S.up*1000*0.7; return {rows:rows,tot:tot,cap:cap,fit:tot<=cap,relay:Math.max.apply(null,rows.map(function(r){return r.br;}).concat([0]))+160}; }
function ticket(A){ return ['== STREAMKIOSK '+L('开播票','GO-LIVE TICKET')+' ==',L('画面 ','Output ')+S.res+'  '+L('上行 ','Upload ')+S.up+' Mbps',''].concat(A.rows.map(function(r){return '['+r.p.n+']\n  '+L('编码器','Encoder')+': x264 / NVENC  CBR\n  '+L('码率','Bitrate')+': '+r.br+' kbps  '+L('音频','Audio')+': 160 kbps\n  '+L('关键帧间隔','Keyframe')+': 2 s\n  '+L('服务器','Server')+': '+L('（在平台直播后台复制）','(copy from the platform dashboard)')+'\n  '+L('推流码','Stream key')+': '+L('（自行粘贴，不在此保存）','(paste yourself — never stored here)');})).concat(['',L('总上行 ','Total upload ')+(A.tot/1000).toFixed(1)+' Mbps / '+L('可用 ','usable ')+(A.cap/1000).toFixed(1)+' Mbps',A.relay>A.cap?L('✗ 单路转推上行仍不足，请降低码率或增加上行。','✗ Even one relay upload exceeds capacity; lower bitrate or increase upload.'):A.fit?L('✓ 可直接多路推流（OBS 多路输出插件）','✓ Direct multi-stream fits (OBS multiple-output plugin)'):L('✗ 上行不够：改用单路上传到转推服务，或降低分辨率','✗ Not enough upload: send one stream to a relay service, or lower the resolution')]).join('\n'); }
function paint(){ var A=plan();
 $('#app').innerHTML=PX.ribbon(L('平台码率上限为示意值；不连接 OBS 或任何直播平台，推流码不会被保存','Platform limits are illustrative; nothing connects to OBS or any platform, and no stream key is stored'))+'<div class="st-w"><div class="st-m"><h1>STREAMKIOSK</h1><div style="font-size:14px;color:#FFF4E0">'+L('多平台开播配置 · 选目的地，出票','Multi-platform go-live setup · pick destinations, print a ticket')+'</div>'
 +'<div class="st-g"><div class="st-bd">'+P.map(function(p){return '<button class="st-p'+(S.on.indexOf(p.k)>=0?' on':'')+'" data-p="'+p.k+'">'+p.n+'<small>≤ '+p.m+' kbps</small></button>';}).join('')+'</div>'
 +'<div><div class="st-lcd">'+L('目的地 ','Destinations ')+S.on.length+'<br>'+L('需上行 ','Upload needed ')+'<b>'+(A.tot/1000).toFixed(1)+'</b> Mbps<br>'+L('可用（70%）','Usable (70%) ')+(A.cap/1000).toFixed(1)+' Mbps</div>'
 +'<div style="margin-top:8px;font-size:14px">'+(!S.on.length?'<span class="st-wn">'+L('请至少选一个平台','Pick at least one platform')+'</span>':A.relay>A.cap?'<span class="st-wn">'+L('单路转推上行仍不足；需降低码率或增加上行。','Even a single relay stream exceeds upload capacity; lower bitrate or increase upload.')+'</span>':A.fit?'<span class="st-ok">✓ '+L('上行足够，直接多路推流','Enough upload for direct multi-stream')+'</span>':'<span class="st-wn">✗ '+L('上行不够。改用转推只需 ','Not enough. A relay needs only ')+(A.relay/1000).toFixed(1)+' Mbps</span>')+'</div></div></div>'
 +'<div class="st-f"><label>'+L('分辨率/帧率','Resolution/fps')+'<select id="res">'+Object.keys(RES).map(function(r){return '<option'+(r===S.res?' selected':'')+'>'+r+'</option>';}).join('')+'</select></label><label>'+L('实测上行 Mbps','Measured upload Mbps')+'<input id="up" type="number" step="1" value="'+S.up+'"></label><div><button class="st-b" data-act="print">'+L('出票 ▼','Print ticket ▼')+'</button></div></div>'
 +'<div><button class="st-b o" data-act="txt">'+L('票据 TXT','Ticket TXT')+'</button><button class="st-b o" data-act="json">'+L('OBS 配置 JSON','OBS profile JSON')+'</button><button class="st-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div><div class="st-slot"></div></div>'
 +(S.tk&&S.on.length?'<div class="st-tk" data-noi18n>'+esc(ticket(A))+'</div>':'')+'</div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='res'){ S.res=e.target.value; } if(e.target.id==='up'){ var v=+e.target.value; if(!(v>=1&&v<=1000)){ PX.toast(L('上行范围 1–1000 Mbps','Upload must be 1–1000 Mbps')); e.target.value=S.up; return; } S.up=v; } save(); paint(); });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-p]'); if(!b) return; var d=b.dataset;
 if(d.p){ var i=S.on.indexOf(d.p); if(i>=0) S.on.splice(i,1); else S.on.push(d.p); S.tk=0; }
 else if(d.act==='print'){ if(!S.on.length){ PX.toast(L('请先选平台','Pick a platform first')); return; } S.tk=1; }
 else if(d.act==='txt'||d.act==='json'){ if(!S.on.length){ PX.toast(L('请先选平台','Pick a platform first')); return; } var A=plan(); if(d.act==='txt') HD.download('streamkiosk-ticket.txt',ticket(A)+'\n','text/plain'); else HD.download('streamkiosk-obs-profile.json',JSON.stringify({output:S.res,uploadMbps:S.up,ready:A.fit||A.relay<=A.cap,mode:A.fit?'multi-output':A.relay<=A.cap?'relay':'insufficient-bandwidth',outputs:A.rows.map(function(r){return {platform:r.p.n,encoder:'x264',rateControl:'CBR',bitrateKbps:r.br,audioKbps:160,keyframeSec:2,server:'',streamKey:''};})},null,2),'application/json'); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('平台与参数恢复示例。','Platforms and settings return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ P[1].n=L('抖音','Douyin');P[4].n=L('快手','Kuaishou');P[5].n=L('视频号','Channels'); paint(); }); paint();
})();
