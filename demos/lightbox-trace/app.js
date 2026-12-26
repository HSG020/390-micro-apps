/* TraceBox — a lightbox that turns a bitmap into an SVG. Pick a sample drawing or load your own PNG/JPG (it never leaves the browser), set the threshold, cell size and invert, and the dark areas are traced into merged SVG path runs. See the overlay, the size and path count, and download the .svg. Wrong file types, oversize files and blank results each get a clear message. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var W=160,H=160;
function SAMP(){ return {leaf:L('银杏叶','Ginkgo leaf'),cat:L('猫脸','Cat face'),type:L('手写字','Handwritten word'),photo:L('灰度渐变','Grey gradient')}; }
function seed(){ return {src:'leaf',th:128,cell:2,inv:false,over:true,err:null,upName:''}; }
var st=PX.store('tracebox',seed,1),S=st.s; function save(){ st.save(); }
var up=null; /* uploaded image (memory only) */
function drawSample(c,k){ var g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,W,H); g.fillStyle='#222'; g.strokeStyle='#222';
 if(k==='leaf'){ g.beginPath(); g.moveTo(80,140); g.bezierCurveTo(20,110,10,40,40,25); g.quadraticCurveTo(80,55,80,40); g.quadraticCurveTo(80,55,120,25); g.bezierCurveTo(150,40,140,110,80,140); g.fill(); g.lineWidth=5; g.beginPath(); g.moveTo(80,135); g.lineTo(82,158); g.stroke(); g.fillStyle='#fff'; g.fillRect(78,48,4,60); }
 else if(k==='cat'){ g.beginPath(); g.arc(80,90,52,0,7); g.fill(); g.beginPath(); g.moveTo(34,70); g.lineTo(40,18); g.lineTo(70,44); g.fill(); g.beginPath(); g.moveTo(126,70); g.lineTo(120,18); g.lineTo(90,44); g.fill(); g.fillStyle='#fff'; [[60,82],[100,82]].forEach(function(p){ g.beginPath(); g.ellipse(p[0],p[1],9,12,0,0,7); g.fill(); }); g.beginPath(); g.moveTo(74,104); g.lineTo(86,104); g.lineTo(80,111); g.fill(); g.fillRect(40,112,26,3); g.fillRect(94,112,26,3); }
 else if(k==='type'){ g.font='italic 700 54px Georgia,serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('Hello',80,82); g.lineWidth=4; g.beginPath(); g.moveTo(22,118); g.quadraticCurveTo(80,134,140,114); g.stroke(); }
 else { var gr=g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#000'); gr.addColorStop(1,'#fff'); g.fillStyle=gr; g.fillRect(0,0,W,H); g.fillStyle='#fff'; g.beginPath(); g.arc(80,80,30,0,7); g.fill(); } }
function source(){ var c=document.createElement('canvas'); c.width=W; c.height=H; var g=c.getContext('2d');
 if(S.src==='up'&&up){ g.fillStyle='#fff'; g.fillRect(0,0,W,H); var r=Math.min(W/up.width,H/up.height),w=up.width*r,h=up.height*r; g.drawImage(up,(W-w)/2,(H-h)/2,w,h); } else drawSample(c,S.src==='up'?'leaf':S.src); return c; }
function trace(c){ var d=c.getContext('2d').getImageData(0,0,W,H).data,s=S.cell,p=[],n=0,on=0;
 for(var y=0;y<H;y+=s){ var x=0; while(x<W){ var run=0; while(x+run*1<W){ var xx=x+run,i=(y*W+xx)*4,l=.3*d[i]+.59*d[i+1]+.11*d[i+2],dark=S.inv?l>S.th:l<S.th; if(!dark) break; run+=s; } if(run){ p.push('M'+x+' '+y+'h'+Math.min(run,W-x)+'v'+Math.min(s,H-y)+'h-'+Math.min(run,W-x)+'z'); n++; on+=Math.min(run,W-x)*Math.min(s,H-y); x+=run; } else x+=s; } }
 var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" shape-rendering="crispEdges"><path fill="#111" d="'+p.join('')+'"/></svg>'; return {svg:svg,n:n,cov:Math.round(on/(W*H)*100)}; }
function errText(){ return {type:L('只能用 PNG 或 JPG 图片','Only PNG or JPG images work'),big:L('图片超过 5 MB，换一张小一点的','That image is over 5 MB; try a smaller one'),read:L('读不出这张图片','Couldn’t read that image')}[S.err]||''; }
function box(c,t,kb,blank,full){ return '<section class="lt-box"><div class="lt-pane"><h3>'+L('拷贝台','Lightbox')+'</h3><div class="lt-glass'+(S.over?' over':'')+'"><img alt="'+L('原图','Source')+'" src="'+c.toDataURL()+'">'+(S.over?'<div class="lt-svg">'+t.svg+'</div>':'')+'</div></div><div class="lt-pane"><h3>'+L('SVG 结果','SVG result')+'</h3><div class="lt-out">'+(blank?'<p class="lt-empty">'+L('什么都没描出来。调高阈值，或者勾选反相。','Nothing was traced. Raise the threshold or try invert.')+'</p>':t.svg)+'</div></div>'
 +'<dl class="lt-stats"><dt>'+L('路径段','Path runs')+'</dt><dd>'+t.n+'</dd><dt>'+L('覆盖率','Coverage')+'</dt><dd>'+t.cov+'%</dd><dt>'+L('文件大小','File size')+'</dt><dd>'+kb+' KB</dd></dl>'+(full?'<p class="lt-warn">'+L('几乎整张都被描成黑色了，试试调低阈值。','Almost everything traced black; try a lower threshold.')+'</p>':'')+'</section>'; }
function calc(){ var c=source(),t=trace(c); return [c,t,(new Blob([t.svg]).size/1024).toFixed(1),!t.n,t.cov>=99]; }
function paint(){ var Sm=SAMP(),c=source(),t=trace(c),kb=(new Blob([t.svg]).size/1024).toFixed(1),blank=!t.n,full=t.cov>=99;
 $('#app').innerHTML=PX.ribbon(L('演示：图片只在浏览器里处理，不会上传','Demo: images are processed in your browser and never uploaded'))
 +'<div class="lt-w"><header><h1>TraceBox</h1><span>'+L('拷贝台：把位图描成 SVG','A lightbox that traces bitmaps into SVG')+'</span></header><div class="lt-g">'
 +'<section class="lt-ctl"><h2>'+L('原图','Source')+'</h2><div class="lt-src">'+Object.keys(Sm).map(function(k){return '<button data-src="'+k+'" aria-pressed="'+(S.src===k)+'">'+Sm[k]+'</button>';}).join('')+(up?'<button data-src="up" aria-pressed="'+(S.src==='up')+'">'+L('我的图片','My image')+'</button>':'')+'</div>'
 +'<label class="lt-file">'+L('载入 PNG / JPG','Load a PNG / JPG')+'<input type="file" id="tF" accept="image/png,image/jpeg"></label>'+(S.err?'<p class="lt-err" role="alert">'+errText()+'</p>':'')
 +'<label class="lt-rng">'+L('阈值','Threshold')+' <b>'+S.th+'</b><input type="range" min="10" max="245" value="'+S.th+'" data-k="th"></label>'
 +'<label class="lt-rng">'+L('格子','Cell size')+' <b>'+S.cell+' px</b><input type="range" min="1" max="8" value="'+S.cell+'" data-k="cell"></label>'
 +'<label class="lt-chk"><input type="checkbox" data-k="inv"'+(S.inv?' checked':'')+'> '+L('反相（描亮的部分）','Invert (trace light areas)')+'</label><label class="lt-chk"><input type="checkbox" data-k="over"'+(S.over?' checked':'')+'> '+L('叠在原图上看','Overlay on source')+'</label>'
 +'<div class="lt-btns"><button class="lt-b" data-act="dl"'+(blank?' disabled':'')+'>'+L('下载 SVG','Download SVG')+'</button><button class="lt-b o" data-act="csv">'+L('参数 CSV','Settings CSV')+'</button><button class="lt-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'
 +box(c,t,kb,blank,full)+'</div></div>'; }
document.addEventListener('input',function(ev){ var k=ev.target.dataset.k; if(k==='th'||k==='cell'){ S[k]=+ev.target.value; save(); ev.target.previousElementSibling.textContent=S[k]+(k==='cell'?' px':''); var r=calc(),bx=document.querySelector('.lt-box'); bx.outerHTML=box.apply(null,r); var dl=document.querySelector('[data-act=dl]'); if(dl) dl.disabled=r[3]; } });
document.addEventListener('change',function(ev){ var t=ev.target,k=t.dataset.k; if(k==='inv'||k==='over'){ S[k]=t.checked; save(); paint(); return; }
 if(t.id==='tF'&&t.files[0]){ var f=t.files[0]; if(!/^image\/(png|jpeg)$/.test(f.type)){ S.err='type'; save(); paint(); return; } if(f.size>5*1024*1024){ S.err='big'; save(); paint(); return; }
  var img=new Image(),u=URL.createObjectURL(f); img.onload=function(){ URL.revokeObjectURL(u); up=img; S.src='up'; S.err=null; save(); paint(); }; img.onerror=function(){ URL.revokeObjectURL(u); S.err='read'; save(); paint(); }; img.src=u; } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-src],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.src){ S.src=d.src; S.err=null; }
 else if(d.act==='dl'){ HD.download('tracebox-'+S.src+'.svg',trace(source()).svg,'image/svg+xml'); return; }
 else if(d.act==='csv'){ var t=trace(source()),Sm=SAMP(); PX.csv('tracebox-settings.csv',[[L('项目','Setting'),L('值','Value')],[L('原图','Source'),S.src==='up'?L('我的图片','My image'):Sm[S.src]],[L('阈值','Threshold'),S.th],[L('格子','Cell size'),S.cell],[L('反相','Invert'),S.inv?L('是','yes'):L('否','no')],[L('路径段','Path runs'),t.n],[L('覆盖率','Coverage'),t.cov+'%']]); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('参数回到默认，载入的图片会移除。','Settings go back to default and your image is removed.'),L('恢复','Restore'),function(){ up=null; S=st.reset(); paint(); },true); return; }
 save(); paint(); });
if(S.src==='up') S.src='leaf';
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
