/* PinTrack — a job-hunt corkboard. Paste a job posting and the parser pulls out title, company, city and salary; the card gets pinned to "Saved". Move cards across Saved → Applied → Interview → Offer / Closed; applied cards with no reply for 7+ days get a nudge flag. Duplicates (same company + title) and a salary range with min above max are caught. Filter by city, skip days ahead, export CSV. Fictional postings; nothing is scraped from real sites. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var COLS=['saved','applied','iv','offer','closed'];
function CN(){ return {saved:L('收藏','Saved'),applied:L('已投递','Applied'),iv:L('面试中','Interview'),offer:L('Offer','Offer'),closed:L('已结束','Closed')}; }
function seed(){ var j=function(t,c,city,lo,hi,col,d){ return {id:PX.uid('j'),t:t,c:c,city:city,lo:lo,hi:hi,col:col,d:d,note:''}; };
 return {today:10,city:'',err:null,jobs:[
  j({zh:'前端工程师',en:'Front-end Engineer'},{zh:'青柠科技',en:'Lime Tech'},'sh',25,35,'applied',1),
  j({zh:'产品运营',en:'Product Operations'},{zh:'山海文旅',en:'Shanhai Travel'},'hz',15,20,'applied',6),
  j({zh:'数据分析师',en:'Data Analyst'},{zh:'北极星零售',en:'Polaris Retail'},'sh',20,28,'iv',4),
  j({zh:'UI 设计师',en:'UI Designer'},{zh:'松果工作室',en:'Pinecone Studio'},'sz',18,25,'saved',9),
  j({zh:'全栈工程师',en:'Full-stack Engineer'},{zh:'远帆物流',en:'Farsail Logistics'},'hz',28,40,'offer',2),
  j({zh:'测试工程师',en:'QA Engineer'},{zh:'晨光教育',en:'Dawn Education'},'sz',14,18,'closed',0)]}; }
var st=PX.store('pintrack',seed,1),S=st.s; function save(){ st.save(); }
function CITY(){ return {sh:L('上海','Shanghai'),hz:L('杭州','Hangzhou'),sz:L('深圳','Shenzhen'),bj:L('北京','Beijing'),rm:L('远程','Remote')}; }
function cityOf(t){ var m={sh:/上海|shanghai/i,hz:/杭州|hangzhou/i,sz:/深圳|shenzhen/i,bj:/北京|beijing/i,rm:/远程|remote/i}; for(var k in m) if(m[k].test(t)) return k; return ''; }
function parse(t){ var g=function(re){ var m=t.match(re); return m?m[1].trim():''; };
 var title=g(/(?:职位|岗位|Title|Role)\s*[:：]\s*([^\n]+)/i),comp=g(/(?:公司|Company)\s*[:：]\s*([^\n]+)/i),sal=t.match(/(\d{1,3})\s*[kK千]?\s*[-–~至to]+\s*(\d{1,3})\s*[kK千]/);
 return {t:title,c:comp,city:cityOf(t),lo:sal?+sal[1]:null,hi:sal?+sal[2]:null}; }
function errText(){ return {title:L('没找到职位名称（写成「职位：xxx」）','No job title found (use “Title: …”)'),comp:L('没找到公司名（写成「公司：xxx」）','No company found (use “Company: …”)'),sal:L('薪资下限比上限还高，检查一下','Salary minimum is above the maximum—check it'),dup:L('这个公司的这个职位已经钉过了','You already pinned this role at this company'),empty:L('先粘贴一段招聘信息','Paste a job posting first')}[S.err]||''; }
var KEEP=null;
function sample(){ return L('职位：后端工程师\n公司：蓝鲸咖啡\n地点：上海\n薪资：22-30K\n要求：Go / PostgreSQL，3 年以上','Title: Back-end Engineer\nCompany: Bluewhale Café\nLocation: Shanghai\nSalary: 22-30K\nNeeds: Go / PostgreSQL, 3+ years'); }
function paint(){ var C=CN(),CI=CITY(),ta=document.getElementById('ptIn'); if(ta&&ta.dataset.ed) KEEP=ta.value;
 var vis=S.jobs.filter(function(j){return !S.city||j.city===S.city;}),stale=S.jobs.filter(function(j){return j.col==='applied'&&S.today-j.d>=7;}).length;
 var board=COLS.map(function(c){ var js=vis.filter(function(j){return j.col===c;}); return '<section class="pt-col c-'+c+'"><h2>'+C[c]+' <span>'+js.length+'</span></h2>'+(js.length?js.map(function(j){ var age=S.today-j.d,nud=j.col==='applied'&&age>=7,i=COLS.indexOf(c); return '<article class="pt-card'+(nud?' nudge':'')+'"><i class="pin" aria-hidden="true"></i><h3>'+PX.esc(tx(j.t))+'</h3><p>'+PX.esc(tx(j.c))+(j.city?' · '+CI[j.city]:'')+'</p><p class="pt-sal">'+(j.lo!=null?j.lo+'–'+j.hi+'K':L('薪资面议','Salary not listed'))+'</p><p class="pt-age">'+(j.col==='saved'?L('收藏于 '+age+' 天前','Saved '+age+' d ago'):L(age+' 天前更新','Updated '+age+' d ago'))+(nud?' · <b>'+L('7 天没回音，跟进一下','No reply in 7 days—follow up')+'</b>':'')+'</p><div class="pt-mv">'+(i>0?'<button data-mv="'+j.id+'" data-dir="-1" aria-label="'+L('左移','Move left')+'">←</button>':'')+(i<COLS.length-1?'<button data-mv="'+j.id+'" data-dir="1" aria-label="'+L('右移','Move right')+'">→</button>':'')+'<button data-del="'+j.id+'" aria-label="'+L('取下','Unpin')+'">×</button></div></article>'; }).join(''):'<p class="pt-empty">'+L('这一栏还空着','Nothing here yet')+'</p>')+'</section>'; }).join('');
 $('#app').innerHTML=PX.ribbon(L('演示：招聘信息虚构，不抓取任何真实网站','Demo: fictional postings; no real sites are scraped'))
 +'<div class="pt-w"><header><h1>PinTrack</h1><span>'+L('求职软木板：粘贴招聘信息，钉上去，一路跟到 Offer','A job-hunt corkboard: paste a posting, pin it, follow it to an offer')+'</span><div class="pt-day">'+L('第 '+S.today+' 天','Day '+S.today)+' <button class="pt-b o" data-act="next">'+L('过一天','Next day')+'</button></div></header>'
 +'<div class="pt-top"><div class="pt-paste"><label for="ptIn">'+L('粘贴招聘信息','Paste a job posting')+'</label><textarea id="ptIn" rows="5">'+PX.esc(KEEP!=null?KEEP:sample())+'</textarea>'+(S.err?'<p class="pt-err" role="alert">'+errText()+'</p>':'')+'<button class="pt-b" data-act="pin">'+L('解析并钉到「收藏」','Parse & pin to Saved')+'</button></div>'
 +'<div class="pt-stats"><div><b>'+S.jobs.filter(function(j){return j.col!=='saved';}).length+'</b><span>'+L('已投递过','Applied')+'</span></div><div><b>'+S.jobs.filter(function(j){return j.col==='iv';}).length+'</b><span>'+L('面试中','Interviewing')+'</span></div><div class="'+(stale?'warn':'')+'"><b>'+stale+'</b><span>'+L('待跟进','To follow up')+'</span></div>'
 +'<label class="pt-city">'+L('城市','City')+'<select id="ptC"><option value="">'+L('全部','All')+'</option>'+Object.keys(CI).map(function(k){return '<option value="'+k+'"'+(S.city===k?' selected':'')+'>'+CI[k]+'</option>';}).join('')+'</select></label>'
 +'<div class="pt-btns"><button class="pt-b o" data-act="csv"'+(S.jobs.length?'':' disabled')+'>'+L('导出 CSV','Export CSV')+'</button><button class="pt-b o" data-act="clear"'+(S.jobs.length?'':' disabled')+'>'+L('全部取下','Clear board')+'</button><button class="pt-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div>'
 +'<div class="pt-board">'+board+'</div></div>';
 if(KEEP!=null){ var t2=document.getElementById('ptIn'); t2.dataset.ed=1; } }
document.addEventListener('input',function(e){ if(e.target.id==='ptIn') e.target.dataset.ed=1; });
document.addEventListener('change',function(e){ if(e.target.id==='ptC'){ S.city=e.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-mv],[data-del],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.mv){ var j=S.jobs.filter(function(x){return x.id===d.mv;})[0],i=COLS.indexOf(j.col)+(+d.dir); j.col=COLS[i]; j.d=S.today; if(j.col==='offer') PX.confetti(); }
 else if(d.del){ S.jobs=S.jobs.filter(function(x){return x.id!==d.del;}); }
 else if(d.act==='next') S.today++;
 else if(d.act==='pin'){ var raw=$('#ptIn').value.trim(); if(!raw){ S.err='empty'; save(); paint(); return; } var p=parse(raw);
  S.err=!p.t?'title':!p.c?'comp':(p.lo!=null&&p.lo>p.hi)?'sal':S.jobs.some(function(x){return tx(x.c)===p.c&&tx(x.t)===p.t;})?'dup':null;
  if(!S.err){ S.jobs.push({id:PX.uid('j'),t:p.t,c:p.c,city:p.city,lo:p.lo,hi:p.hi,col:'saved',d:S.today,note:''}); KEEP=null; $('#ptIn').dataset.ed=''; PX.toast(L('已钉到「收藏」','Pinned to Saved')); } }
 else if(d.act==='csv'){ var C=CN(),CI=CITY(); PX.csv('pintrack.csv',[[L('职位','Title'),L('公司','Company'),L('城市','City'),L('薪资(K)','Salary (K)'),L('状态','Stage'),L('最近更新','Last update')]].concat(S.jobs.map(function(j){return [tx(j.t),tx(j.c),j.city?CI[j.city]:'',j.lo!=null?j.lo+'-'+j.hi:'',C[j.col],L('第 '+j.d+' 天','Day '+j.d)];}))); return; }
 else if(d.act==='clear'){ PX.confirm(L('全部取下？','Clear the board?'),L('所有卡片都会删除。','Every card will be removed.'),L('取下','Clear'),function(){ S.jobs=[]; save(); paint(); },true); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('卡片和日期回到示例。','Cards and day return to the sample.'),L('恢复','Restore'),function(){ KEEP=null; var t=$('#ptIn'); if(t) t.dataset.ed=''; S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; if(KEEP===sample()) KEEP=null; paint(); }); paint();
})();
