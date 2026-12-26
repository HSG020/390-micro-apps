// Fictional SaaS ("Notely") subscription data for the demo. Payments are simulated — no Stripe/Paddle account is connected.
const PLANS=[{id:'starter',name:'Starter',m:12,y:120,c:'#7FA3C8',f:['3 projects','5 GB storage','Email support']},{id:'pro',name:'Pro',m:29,y:290,c:'#4F4BA0',f:['Unlimited projects','100 GB storage','Priority support','Integrations']},{id:'team',name:'Team',m:79,y:790,c:'#B8708F',f:['Everything in Pro','10 seats included','SSO & audit log','Admin roles']}];
const STORE='notely-billing-v2';
function seed(){let s=5;const r=()=>((s=(s*9301+49297)%233280)/233280);
 const first=['Ava','Liam','Noah','Mia','Ethan','Zoe','Lucas','Ivy','Omar','Nina','Leo','Ruby','Kai','Elena','Theo','Sara','Jonas','Maya','Felix','Aria'],co=[];['Bright','Kestrel','Pebble','Quarry','Salt','Tide','Juniper','Lumen','Field','Copper','Atlas','Harbor','Birch','Cobalt','Ember','Fjord'].forEach((a,i)=>['loop','Labs','Studio','& Co','Digital','works','Print','Ops'].forEach((b,j)=>{if((i+j)%2==0)co.push(/^[a-z]/.test(b)?a+b:a+' '+b)}));
 const subs=[];const now=Date.now();
 for(let i=0;i<64;i++){const p=PLANS[r()<.45?0:r()<.75?1:2],yr=r()<.3,st=r()<.07?'past_due':r()<.11?'canceled':r()<.16?'trialing':'active';const start=now-Math.floor(r()*330+3)*864e5;
  const fn=first[Math.floor(r()*20)],c=co.splice(Math.floor(r()*co.length),1)[0]||'Northpeak';subs.push({id:'sub_'+(1000+i),customer:fn+' '+['Hart','Silva','Kim','Novak','Ito','Brandt','Okoro','Lind'][Math.floor(r()*8)],company:c,email:fn.toLowerCase()+'@'+c.toLowerCase().replace(/[^a-z]/g,'')+'.example',plan:p.id,interval:yr?'year':'month',status:st,start,seats:p.id==='team'?10+Math.floor(r()*8):1,canceledAt:st==='canceled'?start+Math.floor((now-start)*.6):null,country:['US','GB','DE','CA','AU','NL','FR'][Math.floor(r()*7)]})}
 const inv=[];subs.forEach(su=>{const p=PLANS.find(x=>x.id===su.plan);const step=su.interval==='year'?365:30;for(let t=su.start;t<now;t+=step*864e5){const fail=su.status==='past_due'&&t+step*864e5>now;inv.push({id:'in_'+Math.floor(r()*9e5+1e5),sub:su.id,customer:su.customer,amount:su.interval==='year'?p.y:p.m,date:t,status:fail?'failed':'paid',attempts:fail?2:1})}});
 return{subs,inv:inv.sort((a,b)=>b.date-a.date),events:[]}}
let DB=JSON.parse(localStorage.getItem(STORE)||'null')||seed();const saveDB=()=>localStorage.setItem(STORE,JSON.stringify(DB));
const mrrOf=s=>{const p=PLANS.find(x=>x.id===s.plan);return s.status==='canceled'||s.status==='trialing'?0:s.interval==='year'?p.y/12:p.m};


