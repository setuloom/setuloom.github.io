/* Every number in the "Stress tests" section comes from this file: node stress.js */
require('./data.js');require('./engine.js');const fs=require('fs'),E=ENGINE,S=E.compile(DATA.phys),M0=E.P0;
const O={start:"2026-04-01",exam:"2027-02-15",per:6,breaks:[["2026-05-18","2026-06-30","Summer break"],["2026-10-17","2026-10-23","Dussehra"],["2026-11-06","2026-11-11","Diwali"],["2026-12-28","2027-01-08","Winter break"]]};
const c=E.calendar(O),out={},pc=x=>+(x*100).toFixed(1),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const ev=(p,cal=c,M=M0,s=S)=>{const r=E.run(s,cal,E.layout(s,cal,p.order,p.m,M0),p.warm,M,true);return{exam:pc(r.score),ready:pc(r.ready),year:pc(r.year),J:r.J}};
const an=(cal,m,o={})=>{const a=E.annealer(S,cal,m,o);a.step(1e9);return a.best};
const plans={book:E.planBook(S,c),random:E.planPolicy(S,c,2,E.randomly(S,E.rng(1))),faded:E.planPolicy(S,c,2,E.faded(S)),sutra:an(c,2)};
out.slots=c.days.length;out.plans={};for(const k in plans)out.plans[k]=ev(plans[k]);
out.byWarm=[0,1,2,3,4].map(m=>({m,...ev(an(c,m)),fin:E.layout(S,c,E.bookOrder(S),m,M0).finished}));
// wrong assumptions: plans are fixed, the memory model underneath is redrawn
{const r=E.rng(11),U=(a,b)=>a*Math.pow(b/a,r());let n=400,w={book:0,random:0,faded:0},gap=[],ex=[];
 for(let k=0;k<n;k++){const M={...M0,h0:U(12,75),gain:U(.4,2),imp:U(.05,.7),fix:U(.3,.75),floor:U(.05,.24),priorH:U(30,150)},R={};for(const q in plans)R[q]=ev(plans[q],c,M);for(const q in w)if(R.sutra.ready>R[q].ready)w[q]++;gap.push(R.sutra.ready-R.book.ready);ex.push(R.sutra.exam-R.book.exam)}
 gap.sort((a,b)=>a-b);ex.sort((a,b)=>a-b);out.wrong={n,winBook:pc(w.book/n),winRandom:pc(w.random/n),winFaded:pc(w.faded/n),gapMed:gap[n/2],gap5:gap[n*.05|0],examMed:ex[n/2],exam5:ex[n*.05|0],exam95:ex[n*.95|0],examWorse:pc(ex.filter(x=>x<0).length/n)}}
// wrong links: a quarter of the needs links moved at random
{const r=E.rng(5);let n=200,w=0,wf=0,g=[];for(let k=0;k<n;k++){const D=JSON.parse(JSON.stringify(DATA.phys));D.concepts.forEach((x,i)=>x.needs=[...new Set(x.needs.map(j=>r()<.25&&i>0?D.concepts[r()*i|0].id:j))]);const s=E.compile(D);const a=ev(plans.sutra,c,M0,s),b=ev(plans.book,c,M0,s),f=ev(plans.faded,c,M0,s);if(a.ready>b.ready)w++;if(a.ready>f.ready)wf++;g.push(a.ready-b.ready)}g.sort((a,b)=>a-b);out.links={n,winBook:pc(w/n),winFaded:pc(wf/n),gapMed:g[n/2]}}
// lost weeks
{const r=E.rng(8);let n=60,A=[],B=[],K=[];for(let k=0;k<n;k++){const lost=new Set();while(lost.size<1+k%3){const w=3+(r()*36|0);if(c.wk[w].n)lost.add(w)}const cal=E.calendar({...O,lost}),shift=E.carry(S,cal,plans.sutra,2),fix=an(cal,2,{from:shift,N:8000}),bk=E.planBook(S,cal);A.push(ev(shift,cal).ready);B.push(ev(fix,cal).ready);K.push(ev(bk,cal).ready)}out.lost={n,shift:+avg(A).toFixed(1),fixed:+avg(B).toFixed(1),book:+avg(K).toFixed(1)}}
// diagnosis over every concept with at least 6 upstream
{const R=E.run(S,c,plans.book.L,plans.book.warm,M0,true),prior=S.cs.map((x,i)=>Math.max(.35,Math.min(.9,R.Q[i][30]||.6))),T=S.cs.filter(x=>!x.prior&&E.diagnoser(S,prior,x.i,5,1).ids.length>=7).map(x=>x.i),H={smart:Array(9).fill(0),rand:Array(9).fill(0),back:Array(9).fill(0)};let n=0;
 T.forEach((t,ti)=>{for(let k=0;k<20;k++){const r=E.rng(ti*100+k+1),w=E.diagnoser(S,prior,t,2500,77+k);let s;do s=w.sample(r);while(s.root<0||s.x(t));n++;
  for(const mode in H){const d=E.diagnoser(S,prior,t,2500,5);d.answer(t,.3);const back=[...d.ids].reverse().filter(i=>i!==t);for(let q=0;q<9;q++){H[mode][q]+=d.roots()[0].i===s.root?1:0;const left=d.ids.filter(i=>!d.asked.has(i));if(!left.length)continue;const i=mode==='smart'?d.next().i:mode==='rand'?left[r()*left.length|0]:back[q]??left[0];d.answer(i,E.respond(s.x(i),r))}}}});
 out.diag={targets:T.length,n};for(const m in H)out.diag[m]=H[m].map(x=>pc(x/n))}
// cards: code level, then pixels
{const r=E.rng(4),B=E.cards();out.code=[];for(let f=0;f<=6;f++){let ok=0,bad=0,n=20000;for(let k=0;k<n;k++){const id=r()*B.length|0,t=r()*4|0;let b=B[id][t],s=new Set();while(s.size<f)s.add(r()*25|0);for(const i of s)b^=1<<i;const d=E.decode(b>>>0);if(d){if(d.id===id&&d.turn===t)ok++;else bad++}}out.code.push({f,ok:pc(ok/n),bad:+(bad/n*100).toFixed(2)})}
 out.pix=[];for(const size of[18,22,26,32,44,60]){let ok=0,bad=0,n=0;for(let im=0;im<6;im++){const W=960,H=640,img={width:W,height:H,data:new Uint8ClampedArray(W*H*4)};for(let p=0;p<W*H;p++){const v=90+60*Math.sin(p%W/150)+30*Math.cos(p/W/90);img.data.set([v,v*.95,v*.85,255],p*4)}
   const truth={};let id=0;const cw=size*1.9,cols=Math.min(8,W/cw|0);for(let k=0;k<Math.min(40,cols*(H/cw|0));k++){const cx=(k%cols+.5)*W/cols,cy=((k/cols|0)+.5)*cw,a=(r()-.5)*.5,z=size/2,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const X=x*(.8+.2*r()),Y=y*(.86+.14*r());return[cx+z*(X*Math.cos(a)-Y*Math.sin(a)),cy+z*(X*Math.sin(a)+Y*Math.cos(a))]});const ans=r()*4|0;E.paint(img,id,ans,q,{light:.55+.45*r()});truth[id++]=ans}
   for(let p=0;p<W*H*4;p+=4){const e=(r()+r()+r()-1.5)*16;for(let j=0;j<3;j++)img.data[p+j]+=e}
   const s=E.scan(img);n+=id;for(const o of s.cards)truth[o.id]===o.ans?ok++:bad++}out.pix.push({size,n,read:pc(ok/n),wrong:bad})}}
fs.writeFileSync('results.js','window.RESULTS='+JSON.stringify(out));console.log(JSON.stringify(out,null,1).replace(/\n\s{3,}/g,' '));
