/* PocketKnife — an ad-free, offline toolbox drawn as a folding knife. Each blade is a tool: JSON format/validate, Base64, URL encode, word count, timestamp, UUID, case convert, SHA-256. Tap a blade to fold it out; input is processed in the page only. Errors are explained (JSON position, bad Base64). Last 12 operations kept locally, CSV export, clear. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var TOOLS=['json','b64','url','count','ts','uuid','case','sha'];
function TN(k){ return {json:L('JSON 格式化','JSON format'),b64:'Base64',url:L('URL 编码','URL encode'),count:L('字数统计','Word count'),ts:L('时间戳','Timestamp'),uuid:'UUID',case:L('大小写/命名','Case & naming'),sha:'SHA-256'}[k]; }
function TD(k){ return {json:L('排版、校验并指出出错位置','Pretty-print, validate and point at the error'),b64:L('文本 ↔ Base64，支持中文','Text ↔ Base64, Unicode-safe'),url:L('编码或解码网址参数','Encode or decode URL parts'),count:L('字符、中文字、单词、行数','Characters, CJK, words, lines'),ts:L('Unix 秒/毫秒 ↔ 日期','Unix s/ms ↔ date'),uuid:L('一次生成 1–20 个 v4','Generate 1–20 v4 IDs'),case:L('camelCase、snake_case、kebab-case…','camelCase, snake_case, kebab-case…'),sha:L('计算文本的 SHA-256','Hash text with SHA-256')}[k]; }
function EXF(){ return {json:'{"shop":"demo","items":[1,2,3],"open":true}',b64:L('Hello, 汇点','Hello, café ☕'),url:L('name=小林&city=上海 浦东','name=Lin&city=New York&q=a+b'),count:L('The quick brown fox 跳过了懒狗。\n第二行。','The quick brown fox jumps over the lazy dog.\nSecond line here.'),ts:'1792489450',uuid:'5',case:'order total amount',sha:'hello world'}; }
var st=PX.store('pocketknife',function(){return {tool:'json',inp:{},hist:[{tool:'b64',t:'09:20',n:12},{tool:'json',t:'09:31',n:44}]};},1),S=st.s; function save(){ st.save(); }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+':'+('0'+d.getSeconds()).slice(-2); }
function b64e(s){ return btoa(String.fromCharCode.apply(null,new TextEncoder().encode(s))); }
function b64d(s){ var b=atob(s.replace(/\s+/g,'')); return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(b,function(c){return c.charCodeAt(0);})); }
function words(s){ return s.split(/[^A-Za-z0-9_\u00C0-\u024F'-]+/).filter(function(w){return w&&/[A-Za-z0-9]/.test(w);}).length; }
// Locate malformed JSON independently of engine-specific SyntaxError wording.
function jsonErrorPosition(text){
 var i=0,n=text.length;
 function bad(){throw i;}
 function ws(){while(i<n&&/[\x20\t\r\n]/.test(text[i]))i++;}
 function string(){if(text[i]!=='"')bad();i++;while(i<n){var c=text[i++];if(c==='"')return;if(c<' '){i--;bad();}if(c==='\\'){if(i>=n)bad();var e=text[i++];if(e==='u'){for(var j=0;j<4;j++){if(i>=n||!/[0-9a-f]/i.test(text[i]))bad();i++;}}else if('"\\/bfnrt'.indexOf(e)<0){i--;bad();}}}bad();}
 function value(depth){if(depth>512)bad();ws();var c=text[i];if(c==='"'){string();return;}if(c==='{'||c==='['){var object=c==='{',end=object?'}':']';i++;ws();if(text[i]===end){i++;return;}for(;;){if(object){string();ws();if(text[i]!==':')bad();i++;}value(depth+1);ws();if(text[i]===end){i++;return;}if(text[i]!==',')bad();i++;ws();} }
 if(c==='t'||c==='f'||c==='n'){var literal=c==='t'?'true':c==='f'?'false':'null';for(var a=0;a<literal.length;a++){if(text[i]!==literal[a])bad();i++;}return;}
 if(c==='-'||/[0-9]/.test(c||'')){if(c==='-')i++;if(text[i]==='0')i++;else{if(!/[1-9]/.test(text[i]||''))bad();while(/[0-9]/.test(text[i]||''))i++;}if(text[i]==='.'){i++;if(!/[0-9]/.test(text[i]||''))bad();while(/[0-9]/.test(text[i]||''))i++;}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!/[0-9]/.test(text[i]||''))bad();while(/[0-9]/.test(text[i]||''))i++;}return;}bad();}
 try{value(0);ws();if(i<n)bad();}catch(pos){return typeof pos==='number'?pos:i;}return i;
}
function run(k,v,mode){ try{
 if(k==='json'){ if(!v.trim()) throw new Error(L('输入是空的','Input is empty')); try{ var o=JSON.parse(v); return {ok:mode==='min'?JSON.stringify(o):JSON.stringify(o,null,2)}; }catch(e){ var pos=jsonErrorPosition(v),line=v.slice(0,pos).split('\n').length; return {err:L('JSON 有错','Invalid JSON')+(line?L('：第 '+line+' 行，第 '+(pos-v.lastIndexOf('\n',pos-1))+' 个字符附近',': near line '+line+', char '+(pos-v.lastIndexOf('\n',pos-1))):'')+(pos!=null?'\n'+v.slice(Math.max(0,pos-20),pos)+' ⟵ '+v.slice(pos,pos+10):'')}; } }
 if(k==='b64') return mode==='dec'?{ok:b64d(v)}:{ok:b64e(v)};
 if(k==='url') return mode==='dec'?{ok:decodeURIComponent(v.replace(/\+/g,' '))}:{ok:encodeURIComponent(v)};
 if(k==='count'){ var cjk=(v.match(/[\u4e00-\u9fff]/g)||[]).length; return {ok:L('字符 ','Characters ')+v.length+'\n'+L('不含空白 ','Without spaces ')+v.replace(/\s/g,'').length+'\n'+L('中文字 ','CJK characters ')+cjk+'\n'+L('英文单词 ','Words ')+words(v)+'\n'+L('行数 ','Lines ')+(v?v.split('\n').length:0)}; }
 if(k==='ts'){ var t=v.trim(); if(/^\d{9,13}$/.test(t)){ var ms=t.length>11?+t:+t*1000,d=new Date(ms); return {ok:'UTC   '+d.toISOString().replace('T',' ').slice(0,19)+'\n'+L('北京时间 ','UTC+8 ')+new Date(ms+8*3600e3).toISOString().replace('T',' ').slice(0,19)+'\n'+L('本机 ','Local ')+d.toLocaleString(HD.locale())}; } var d2=new Date(t.replace(' ','T')); if(isNaN(d2)) return {err:L('认不出来：请输入 10/13 位时间戳，或 2026-10-20 18:00 这样的日期','Not recognised: enter a 10/13-digit timestamp or a date like 2026-10-20 18:00')}; return {ok:L('秒 ','Seconds ')+Math.floor(d2/1000)+'\n'+L('毫秒 ','Milliseconds ')+(+d2)}; }
 if(k==='uuid'){ var n=Number(v); if(!/^\d+$/.test(v.trim())||!Number.isInteger(n)||!(n>=1&&n<=20)) return {err:L('数量请填 1 到 20','Enter a count from 1 to 20')}; var a=[]; for(var i=0;i<n;i++) a.push(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16);})); return {ok:a.join('\n')}; }
 if(k==='case'){ var w=v.trim().replace(/([a-z])([A-Z])/g,'$1 $2').split(/[\s_\-]+/).filter(Boolean).map(function(x){return x.toLowerCase();}); if(!w.length) throw new Error(L('输入是空的','Input is empty')); var cap=function(x){return x[0].toUpperCase()+x.slice(1);}; return {ok:'camelCase   '+w[0]+w.slice(1).map(cap).join('')+'\nPascalCase  '+w.map(cap).join('')+'\nsnake_case  '+w.join('_')+'\nkebab-case  '+w.join('-')+'\nCONSTANT    '+w.join('_').toUpperCase()+'\nTitle Case  '+w.map(cap).join(' ')}; }
 }catch(e){ return {err:(k==='b64'?L('不是有效的 Base64（或解出来不是 UTF-8 文本）','Not valid Base64 (or it doesn’t decode to UTF-8 text)'):k==='url'?L('解码失败：有不完整的 % 编码','Decode failed: incomplete % escape'):e.message)}; } }
var out=null,shaOut=null,runId=0;
function blade(k,i,open){ var ang=open?-(70-i*9):0; return '<button class="pk-bl'+(open?' open':'')+'" data-tool="'+k+'" style="--a:'+ang+'deg;--z:'+(open?20:10-i)+'" aria-pressed="'+open+'"><span>'+TN(k)+'</span></button>'; }
function modes(k){ return {json:[['fmt',L('格式化','Format')],['min',L('压缩','Minify')]],b64:[['enc',L('编码','Encode')],['dec',L('解码','Decode')]],url:[['enc',L('编码','Encode')],['dec',L('解码','Decode')]]}[k]||[['go',k==='uuid'?L('生成','Generate'):k==='sha'?L('计算','Hash'):L('转换','Convert')]]; }
function paint(){ var k=S.tool,v=S.inp[k]!=null?S.inp[k]:'';
 $('#app').innerHTML=PX.ribbon(L('演示：所有处理都在本页完成，数据不出浏览器','Demo: everything runs in this page; nothing leaves the browser'))
 +'<div class="pk-w"><header><h1>PocketKnife</h1><span>'+L('没有广告、不上传的随身小工具箱','A pocket toolbox with no ads and no uploads')+'</span></header><div class="pk-g">'
 +'<section class="pk-knife" aria-label="'+L('工具刀','Knife')+'"><div class="pk-blades">'+TOOLS.map(function(t,i){return blade(t,i,t===k);}).join('')+'</div><div class="pk-handle"><i class="pk-cross"></i><span>'+TOOLS.length+L(' 件工具',' tools')+'</span></div>'
 +'<div class="pk-list">'+TOOLS.map(function(t){return '<button data-tool="'+t+'" class="'+(t===k?'on':'')+'"><b>'+TN(t)+'</b><small>'+TD(t)+'</small></button>';}).join('')+'</div></section>'
 +'<section class="pk-work"><h2>'+TN(k)+'</h2><p class="pk-mute">'+TD(k)+'</p><textarea id="pkIn" rows="'+(k==='uuid'?2:7)+'" spellcheck="false" placeholder="'+(k==='uuid'?L('数量，如 5','Count, e.g. 5'):L('在这里粘贴或输入…','Paste or type here…'))+'">'+HD.esc(v)+'</textarea>'
 +'<div class="pk-btns">'+modes(k).map(function(m){return '<button class="pk-b" data-run="'+m[0]+'">'+m[1]+'</button>';}).join('')+'<button class="pk-b o" data-act="ex">'+L('示例','Example')+'</button><button class="pk-b o" data-act="clr">'+L('清空','Clear')+'</button></div>'
 +(out?(out.err?'<pre class="pk-out err" role="alert">'+HD.esc(out.err)+'</pre>':'<pre class="pk-out" id="pkOut">'+HD.esc(out.ok)+'</pre><div class="pk-btns"><button class="pk-b o" data-act="copy">'+L('复制结果','Copy result')+'</button><button class="pk-b o" data-act="use">'+L('结果放回输入框','Use as input')+'</button></div>'):'<p class="pk-empty">'+L('结果会显示在这里。','The result appears here.')+'</p>')
 +'<div class="pk-hist"><h3>'+L('最近操作','Recent')+' <small>'+L('只记工具和长度，不记内容','tool and length only, never content')+'</small></h3>'+(S.hist.length?'<ul>'+S.hist.slice(0,12).map(function(h){return '<li>'+h.t+' · '+TN(h.tool)+' · '+h.n+L(' 字符',' chars')+(h.e?' · '+L('出错','error'):'')+'</li>';}).join('')+'</ul>':'<p class="pk-mute">'+L('还没有记录。','Nothing yet.')+'</p>')+'<div class="pk-btns"><button class="pk-b o" data-act="csv"'+(S.hist.length?'':' disabled')+'>'+L('导出记录 CSV','Export log CSV')+'</button><button class="pk-b o" data-act="hclr"'+(S.hist.length?'':' disabled')+'>'+L('清空记录','Clear log')+'</button><button class="pk-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></section></div></div>'; }
function rec(k,n,e){ S.hist.unshift({tool:k,t:now(),n:n,e:e?1:0}); if(S.hist.length>12) S.hist.length=12; }
document.addEventListener('input',function(e){ if(e.target.id==='pkIn'){ S.inp[S.tool]=e.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-tool],[data-run],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,k=S.tool,v=S.inp[k]||'';
 if(d.tool){ runId++; S.tool=d.tool; out=null; save(); paint(); return; }
 if(d.run){ if(k==='sha'){var request=++runId;if(!crypto.subtle){out={err:L('当前浏览器无法使用 SHA-256，请用 HTTPS 或 localhost','SHA-256 unavailable; use HTTPS or localhost')};paint();return;}crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)).then(function(h){if(request!==runId||S.tool!==k||S.inp[k]!==v)return;out={ok:Array.from(new Uint8Array(h)).map(function(x){return ('0'+x.toString(16)).slice(-2);}).join('')};rec(k,v.length);save();paint();}).catch(function(){if(request!==runId||S.tool!==k)return;out={err:L('无法计算 SHA-256，请重试','Could not calculate SHA-256; try again')};paint();});return;}
  out=run(k,v,d.run); rec(k,v.length,out.err); save(); paint(); return; }
 var a=d.act;
 if(a==='ex'){ S.inp[k]=EXF()[k]; out=null; }
 else if(a==='clr'){ runId++; S.inp[k]=''; out=null; }
 else if(a==='copy'){ var t=out&&out.ok||''; (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ PX.toast(L('已复制','Copied')); },function(){ var r=document.createRange(),o=$('#pkOut'); r.selectNodeContents(o); getSelection().removeAllRanges(); getSelection().addRange(r); PX.toast(L('已选中，按 Ctrl/⌘+C 复制','Selected—press Ctrl/⌘+C')); }); return; }
 else if(a==='use'){ S.inp[k]=out.ok; out=null; }
 else if(a==='csv'){ var rows=[[L('时间','Time'),L('工具','Tool'),L('输入长度','Input length'),L('结果','Result')]]; S.hist.forEach(function(h){ rows.push([h.t,TN(h.tool),h.n,h.e?L('出错','error'):'ok']); }); PX.csv('pocketknife-log.csv',rows); return; }
 else if(a==='hclr'){ S.hist=[]; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('输入框和记录回到示例。','Inputs and log return to the sample.'),L('恢复','Restore'),function(){ runId++; S=st.reset(); out=null; paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; out=null; paint(); }); paint();
})();
