/* Sutradhar engine. No libraries, no network, no DOM: the same file runs in the page and in Node (see stress.js). */
(function(G){
const DAY=864e5, P0={h0:30,gain:1,imp:.3,fix:.6,floor:.2,cost:.1,rev:10,cap:400,mix:.5,priorH:60,priorAge:120};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- syllabus ---------- */
function compile(S){
  const ix={};S.concepts.forEach((c,i)=>ix[c.id]=i);
  const cs=S.concepts.map((c,i)=>({...c,i,need:c.needs.map(n=>{if(!(n in ix))throw Error('"'+c.n+'" needs "'+n+'", which is not in the list');return ix[n]}),prior:c.u==="prior"}));
  if(S.groups)S.groups.forEach(g=>{const m=cs.filter(c=>g.u.includes(c.u)),t=m.reduce((a,c)=>a+c.p,0);m.forEach(c=>c.w=g.m*c.p/t)});
  cs.forEach(c=>c.w=c.w||0);
  // cycle check, and depth for drawing
  const st=[],dep=[];const walk=i=>{if(st[i]===1)throw Error('The "needs" links form a loop through "'+cs[i].n+'"');if(st[i]===2)return dep[i];st[i]=1;let d=0;for(const j of cs[i].need)d=Math.max(d,walk(j)+1);st[i]=2;return dep[i]=d};
  cs.forEach(c=>{c.depth=walk(c.i);c.next=[]});cs.forEach(c=>c.need.forEach(j=>cs[j].next.push(c.i)));
  return{...S,cs,ix,W:cs.reduce((a,c)=>a+c.w,0),taughtN:cs.filter(c=>!c.prior).length,P:cs.reduce((a,c)=>a+c.p,0),links:cs.reduce((a,c)=>a+c.need.length,0)};
}
function parse(txt,palette){
  const units=[{k:"prior",n:"Earlier classes",c:"#cfc8b4"}],cs=[],byN={},chapters={};
  txt.split("\n").forEach((l,k)=>{l=l.trim();if(!l||l[0]==="#")return;const f=l.split("|").map(s=>s.trim());
    if(f.length<4)throw Error("Line "+(k+1)+": use unit | concept | periods | marks | needs");
    const p=+f[2],m=+f[3];if(!(p>0&&p<=200))throw Error("Line "+(k+1)+": periods must be a number above 0");if(!(m>=0&&m<=1000))throw Error("Line "+(k+1)+": marks must be a number");
    if(byN[f[1].toLowerCase()])throw Error("Line "+(k+1)+': "'+f[1]+'" appears twice');
    let u=units.findIndex(x=>x.n===f[0]);if(u<0){u=units.length;units.push({k:"u"+u,n:f[0],c:palette[(u-1)%palette.length]});chapters[u]=f[0]}
    const id="c"+cs.length;byN[f[1].toLowerCase()]=id;cs.push({id,n:f[1],u:units[u].k,ch:u,p,w:m,raw:(f[4]||"").split(",").map(s=>s.trim()).filter(Boolean),k:k+1})});
  if(cs.length<2)throw Error("Add at least two concepts");if(cs.length>120)throw Error("Keep it to 120 concepts");
  cs.forEach(c=>{c.needs=c.raw.map(r=>{const id=byN[r.toLowerCase()];if(!id)throw Error("Line "+c.k+': "'+r+'" is not a concept in this list');return id})});
  return compile({id:"own",name:"Your syllabus",units,concepts:cs,chapters,total:cs.reduce((a,c)=>a+c.w,0)});
}

/* ---------- calendar ---------- */
function calendar(o){ // {start,exam,per: periods a week,breaks:[[a,b,name]],lost:Set(week)}
  const start=Date.parse(o.start+"T00:00Z"),mon=start-((new Date(start).getUTCDay()+6)%7)*DAY,T=Math.round((Date.parse(o.exam+"T00:00Z")-mon)/DAY),weeks=Math.ceil(T/7),days=[],wk=[];
  for(let w=0;w<weeks;w++)wk.push({w,date:new Date(mon+w*7*DAY),off:"",n:0});
  for(let d=0;d<T;d++){const w=d/7|0,ts=mon+d*DAY;if((d%7>4&&!(o.perDay&&o.perDay[d%7]))||ts<start)continue;const b=(o.breaks||[]).find(b=>ts>=Date.parse(b[0]+"T00:00Z")&&ts<=Date.parse(b[1]+"T00:00Z"));
    if(b){wk[w].off=b[2];continue}if(o.lost&&o.lost.has(w)){wk[w].lost=true;continue}const g=d%7,r=(o.per||6);const k=o.perDay?o.perDay[g]||0:r>=5?1+(g<r-5?1:0):(g<r?1:0);for(let z=0;z<k;z++){days.push(d);wk[w].n++}}
  return{T,weeks,days,wk,mon};
}

/* ---------- the memory model ---------- */
const recall=(s,t)=>s.h?s.p*Math.pow(2,-(t-s.t)/s.h):0;
function touch(s,t,f,M){const p=recall(s,t);s.h=Math.min(M.cap,s.h*(1+4*M.gain*f*p*(1-p)));s.p=p+(1-p)*(M.floor+M.fix*p)*f;s.t=t}
/* A real test result at day t: set recall to what was measured, and move the half-life towards the one that would have predicted it. */
function learn(s,t,p){if(!s.h)return;const dt=t-s.t;if(dt>2){const h=p<s.p*.995?-dt/Math.log2(p/s.p):s.h*2.5;s.h=Math.sqrt(s.h*Math.min(s.h*2.5,Math.max(s.h/2.5,h)))}s.p=p;s.t=t}
function ready(S,st,c,t){if(!c.need.length)return 1;let mn=1,sum=0;for(const j of c.need){const p=recall(st[j],t);sum+=p;if(p<mn)mn=p}return .5*mn+.5*sum/c.need.length}

/* Which slots carry warm-ups, which finish a concept, which are pure revision. Depends only on order, m and the calendar. */
function layout(S,cal,order,m,M){
  const L=[];let k=0,left=order.length?S.cs[order[0]].p:0;
  cal.days.forEach((d,s)=>{const L1={d,cap:0,start:-1,done:[],rev:false};
    if(k>=order.length){L1.rev=true;L1.cap=M.rev;L.push(L1);return}
    L1.cap=s?m:0;L1.at=order[k];let e=1-M.cost*L1.cap;
    if(left===S.cs[order[k]].p)L1.start=order[k];
    while(e>1e-9&&k<order.length){const u=Math.min(e,left);e-=u;left-=u;if(left<1e-9){L1.done.push(order[k]);k++;left=k<order.length?S.cs[order[k]].p:0}}
    L.push(L1)});
  L.finished=k>=order.length;L.taught=k;return L;
}
function run(S,cal,L,warm,M,trace){
  const n=S.cs.length,st=S.cs.map(c=>c.prior?{h:M.priorH,p:1,t:-M.priorAge}:{h:0,p:0,t:0});let rd=0,rk=0;
  const Q=trace?S.cs.map(()=>new Float32Array(cal.weeks)):null,ev=[];let wi=0;const base=new Float32Array(n);
  const snap=t=>{while(wi<cal.weeks&&wi*7+4<t){for(let i=0;i<n;i++)Q[i][wi]=recall(st[i],wi*7+4);wi++}};
  const ob=cal.obs||[];let oi=0;const see=d=>{while(oi<ob.length&&ob[oi].d<=d){if(trace)snap(ob[oi].d);learn(st[ob[oi].i],ob[oi].d,ob[oi].p);oi++}};
  for(let s=0;s<L.length;s++){const l=L[s],d=l.d;see(d);if(trace)snap(d);
    const w=warm[s];if(w)for(let q=0;q<w.length&&q<l.cap;q++){const i=w[q];if(!st[i].h)continue;if(trace)ev.push({s,d,i,p:recall(st[i],d),k:l.rev?"rev":"warm"});touch(st[i],d,1,M);for(const j of S.cs[i].need)touch(st[j],d,M.imp,M)}
    for(const i of l.done){const c=S.cs[i],r=ready(S,st,c,d);rd+=r;rk++;for(const j of c.need)touch(st[j],d,M.imp,M);st[i]={h:M.h0*(.35+.65*r),p:1,t:d};if(trace){ev.push({s,d,i,k:"teach",r});base[i]=r}}}
  see(cal.T-1);if(trace)snap(1e9);
  let v=0;for(let i=0;i<n;i++)v+=S.cs[i].w*recall(st[i],cal.T);
  const J=M.mix*v/S.W+(1-M.mix)*(rk?rd/S.taughtN:0);
  return trace?{J,score:v/S.W,ready:rd/Math.max(1,rk),Q,ev,st,base,final:S.cs.map((c,i)=>recall(st[i],cal.T)),year:yr(S,cal,Q)}:J;
}

/* average recall of everything taught so far, over every teaching week. Reported, never optimised. */
function yr(S,cal,Q){let a=0,n=0;for(let w=0;w<cal.weeks;w++){let s=0,k=0;S.cs.forEach((c,i)=>{if(!c.prior&&Q[i][w]>0){s+=Q[i][w]*c.w;k+=c.w}});if(k){a+=s/k;n++}}return a/n}

/* ---------- plans ---------- */
const bookOrder=S=>S.cs.filter(c=>!c.prior).map(c=>c.i);
function planBook(S,cal,M=P0){ // teach in order, no warm-ups, then revise from chapter 1 until time runs out
  const order=bookOrder(S),L=layout(S,cal,order,0,M),warm=[];let k=0;
  L.forEach((l,s)=>{warm[s]=[];if(l.rev)for(let q=0;q<l.cap;q++)warm[s].push(order[k++%order.length])});return{order,m:0,L,warm};
}
function planPolicy(S,cal,m,pick,M=P0,order=bookOrder(S)){ // fill slots left to right with pick(state,...)
  const L=layout(S,cal,order,m,M),warm=[],st=S.cs.map(c=>c.prior?{h:M.priorH,p:1,t:-M.priorAge}:{h:0,p:0,t:0});
  const ob=cal.obs||[];let oi=0;L.forEach((l,s)=>{const w=warm[s]=[];while(oi<ob.length&&ob[oi].d<=l.d){learn(st[ob[oi].i],ob[oi].d,ob[oi].p);oi++}
    for(let q=0;q<l.cap;q++){const i=pick(st,l.d,w,s,L);if(i<0)break;w.push(i);touch(st[i],l.d,1,M);for(const j of S.cs[i].need)touch(st[j],l.d,M.imp,M)}
    for(const i of l.done){const c=S.cs[i],r=ready(S,st,c,l.d);for(const j of c.need)touch(st[j],l.d,M.imp,M);st[i]={h:M.h0*(.35+.65*r),p:1,t:l.d}}});
  return{order,m,L,warm};
}
const faded=S=>(st,d,w)=>{let b=-1,bp=2;for(let i=0;i<st.length;i++){if(!st[i].h||w.includes(i)||S.cs[i].prior)continue;const p=recall(st[i],d);if(p<bp){bp=p;b=i}}return b};
const randomly=(S,r)=>(st,d,w)=>{const a=[];for(let i=0;i<st.length;i++)if(st[i].h&&!w.includes(i)&&!S.cs[i].prior)a.push(i);return a.length?a[r()*a.length|0]:-1};
function gainful(S,cal,M){ // greedy: exam-day gain plus what the next chapters will lean on, in the objective's own units
  return(st,d,w,s,L)=>{const T=cal.T,lean={};for(let k=s;k<Math.min(L.length,s+16);k++)for(const c of L[k].done){const nd=S.cs[c].need;for(const j of nd)(lean[j]=lean[j]||[]).push([L[k].d,1/nd.length])}
    let b=-1,bv=1e-9;for(let i=0;i<st.length;i++){if(!st[i].h||w.includes(i))continue;const p=recall(st[i],d),h=Math.min(M.cap,st[i].h*(1+4*M.gain*p*(1-p))),pn=p+(1-p)*(M.floor+M.fix*p);
      const at=(t)=>pn*Math.pow(2,-(t-d)/h)-p*Math.pow(2,-(t-d)/st[i].h);let v=M.mix*S.cs[i].w/S.W*at(T);for(const[t,f]of lean[i]||[])v+=(1-M.mix)*f/S.taughtN*at(t);if(v>bv){bv=v;b=i}}return b};
}
/* Simulated annealing over the warm-up slots (and, if allowed, over chapter order). step(n) does n proposals so a page can animate it. */
function annealer(S,cal,m,o={}){
  const M=o.M||P0,r=rng(o.seed||7);let cur=o.from||planPolicy(S,cal,m,gainful(S,cal,M),M),v=run(S,cal,cur.L,cur.warm,M),best=clone(cur),bv=v,it=0;const N=o.N||16000,reorder=!!o.reorder;
  function clone(p){return{order:p.order.slice(),m:p.m,L:p.L,warm:p.warm.map(a=>a.slice())}}
  const T0=.0015,T1=.00002;
  // learned-by table so proposals never revive something not yet taught
  const known=L=>{const k=[];let a=S.cs.filter(c=>c.prior).map(c=>c.i);L.forEach((l,s)=>{k[s]=a;if(l.done.length)a=a.concat(l.done)});return k};let K=known(cur.L);
  function chapters(order){const b=[];order.forEach(i=>{const c=S.cs[i].ch;(b.length&&b[b.length-1].c===c)?b[b.length-1].a.push(i):b.push({c,a:[i]})});return b}
  function step(n){for(let z=0;z<n&&it<N;z++,it++){const t=T0*Math.pow(T1/T0,it/N);
      if(reorder&&r()<.04){const b=chapters(cur.order),x=r()*(b.length-1)|0;const A=b[x],B=b[x+1];if(B.a.some(i=>S.cs[i].need.some(j=>A.a.includes(j))))continue;
        b[x]=B;b[x+1]=A;const order=b.flatMap(q=>q.a),L=layout(S,cal,order,m,M),nk=known(L),warm=cur.warm.map((a,s)=>a.map(i=>nk[s].includes(i)?i:-1).filter(i=>i>=0));
        for(let s=0;s<L.length;s++)while(warm[s].length<L[s].cap&&nk[s].length>warm[s].length){const i=nk[s][r()*nk[s].length|0];if(!warm[s].includes(i))warm[s].push(i)}
        const nv=run(S,cal,L,warm,M);if(nv>v||r()<Math.exp((nv-v)/t)){cur={order,m,L,warm};K=nk;v=nv;if(v>bv){bv=v;best=clone(cur)}}continue}
      const s=r()*cur.L.length|0,w=cur.warm[s],cap=cur.L[s].cap;if(!cap||!K[s].length)continue;const q=r()*cap|0;
      if(r()<.35){const s2=Math.min(cur.L.length-1,Math.max(0,s+((r()*21|0)-10))),w2=cur.warm[s2];if(!w.length||!w2.length||s2===s)continue;const a=r()*w.length|0,b=r()*w2.length|0,x=w[a],y=w2[b];if(x===y||w.includes(y)||w2.includes(x)||!K[s].includes(y)||!K[s2].includes(x))continue;w[a]=y;w2[b]=x;const nv=run(S,cal,cur.L,cur.warm,M);if(nv>v||r()<Math.exp((nv-v)/t))v=nv;else{w[a]=x;w2[b]=y}}
      else{const i=K[s][r()*K[s].length|0];if(w.includes(i))continue;const old=w[q],len=w.length;if(q<len)w[q]=i;else w.push(i);const nv=run(S,cal,cur.L,cur.warm,M);if(nv>v||r()<Math.exp((nv-v)/t))v=nv;else if(q<len)w[q]=old;else w.pop()}
      if(v>bv){bv=v;best=clone(cur)}}
    return it>=N}
  return{step,get best(){return best},get score(){return bv},get it(){return it},N};
}
/* A lost week: keep the old plan's concept choices where they still fit, then repair. */
function carry(S,cal,plan,m,M=P0){const L=layout(S,cal,plan.order,m,M),by={};plan.L.forEach((l,s)=>(by[l.d]=by[l.d]||[]).push(plan.warm[s]));let a=new Set(S.cs.filter(c=>c.prior).map(c=>c.i));
  const g=gainful(S,cal,M),warm=L.map(l=>{const w=((by[l.d]||[]).shift()||[]).filter(i=>a.has(i)).slice(0,l.cap);l.done.forEach(i=>a.add(i));return w});return{order:plan.order.slice(),m,L,warm}}

/* ---------- diagnosis: weighted worlds over the needs graph ---------- */
/* Evidence is the share of the CLASS that got a question right. If the class holds the idea we expect about 78% right, if it has lost it about 35%
   (four options, so guessing alone gives 25%). One student can be lucky; thirty can't. HIT and LUCK are the chances that share lands above the midpoint. */
const UP=[.78,.12],DN=[.35,.13],HIT=.96,LUCK=.05,HOLD=.3; // HOLD: factor per missing prerequisite
const like=(s,[m,v])=>Math.exp(-.5*((s-m)/v)**2)/v+.02;
function diagnoser(S,prior,target,N=5000,seed=3){
  const r=rng(seed),anc=new Set(),w=i=>{if(anc.has(i))return;anc.add(i);S.cs[i].need.forEach(w)};w(target);
  const ids=[...anc].sort((a,b)=>S.cs[a].depth-S.cs[b].depth||a-b),pos={};ids.forEach((i,k)=>pos[i]=k);const n=ids.length,X=new Uint8Array(N*n),root=new Int16Array(N),W=new Float64Array(N).fill(1/N),asked=new Map();
  for(let z=0;z<N;z++){root[z]=-1;for(let k=0;k<n;k++){let p=Math.min(.97,Math.max(.03,prior[ids[k]]));for(const j of S.cs[ids[k]].need)if(!X[z*n+pos[j]])p*=HOLD;const x=r()<p?1:0;X[z*n+k]=x;if(!x&&root[z]<0)root[z]=k}}
  function answer(i,share){const k=pos[i],a=like(share,UP),b=like(share,DN);let t=0;for(let z=0;z<N;z++){W[z]*=X[z*n+k]?a:b;t+=W[z]}for(let z=0;z<N;z++)W[z]/=t;asked.set(i,share)}
  function held(){const o={};ids.forEach((i,k)=>{let s=0;for(let z=0;z<N;z++)if(X[z*n+k])s+=W[z];o[i]=s});return o}
  function roots(){const o=new Float64Array(n+1);for(let z=0;z<N;z++)o[root[z]<0?n:root[z]]+=W[z];return ids.map((i,k)=>({i,p:o[k]})).concat({i:-1,p:o[n]}).sort((a,b)=>b.p-a.p)}
  const H=a=>{let t=0,s=0;for(const x of a)t+=x;if(!t)return 0;for(const x of a)if(x>0)s-=x/t*Math.log2(x/t);return s};
  function next(){const o=new Float64Array(n+1);for(let z=0;z<N;z++)o[root[z]<0?n:root[z]]+=W[z];const h0=H(o);let b=null;
    for(let k=0;k<n;k++){if(asked.has(ids[k]))continue;const y=new Float64Array(n+1),e=new Float64Array(n+1);let py=0;for(let z=0;z<N;z++){const q=W[z]*(X[z*n+k]?HIT:LUCK),c=root[z]<0?n:root[z];y[c]+=q;e[c]+=W[z]-q;py+=q}
      const g=h0-py*H(y)-(1-py)*H(e);if(!b||g>b.g)b={i:ids[k],g,py}}return b}
  return{ids,answer,held,roots,next,asked,entropy(){const o=new Float64Array(n+1);for(let z=0;z<N;z++)o[root[z]<0?n:root[z]]+=W[z];return H(o)},
    sample(r2){const z=r2()*N|0;return{root:root[z]<0?-1:ids[root[z]],x:i=>X[z*n+pos[i]]}}};
}
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.28318*r());
const respond=(held,r)=>{const[m,v]=held?UP:DN;return Math.min(1,Math.max(0,m+v*gauss(r)))};

/* ---------- paper clickers: 25-bit cards, at least 7 cells apart in every rotation, so any 3 misread cells are corrected ---------- */
const rot=b=>{let o=0;for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(b>>>(y*5+x)&1)o|=1<<(x*5+4-y);return o>>>0}; // quarter turn clockwise
const pop=x=>{x-=x>>>1&0x55555555;x=(x&0x33333333)+(x>>>2&0x33333333);return Math.imul(x+(x>>>4)&0x0f0f0f0f,0x01010101)>>>24};
function codebook(n=48,dmin=7,seed=2027){const r=rng(seed),B=[],all=[];let g=0;while(B.length<n&&g++<4e6){const c=[r()*33554432>>>0];const k=pop(c[0]);if(k<9||k>16)continue;for(let i=1;i<4;i++)c.push(rot(c[i-1]));
    if(pop(c[0]^c[1])<dmin||pop(c[0]^c[2])<dmin)continue;if(all.some(a=>pop(a^c[0])<dmin))continue;B.push(c);all.push(...c)}return B}
let CB=null;const cards=()=>CB||(CB=codebook());
function decode(bits){let b={d:99};const B=cards();for(let i=0;i<B.length;i++)for(let k=0;k<4;k++){const d=pop(B[i][k]^bits);if(d<b.d)b={d,id:i,turn:k}}return b.d<=3?b:null}
/* homography from unit square to quad, 8 unknowns in closed form */
function square(q){const[x0,y0]=q[0],[x1,y1]=q[1],[x2,y2]=q[2],[x3,y3]=q[3],dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D;
  const a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;return(u,v)=>{const w=g*u+h*v+1;return[(a*u+b*v+x0)/w,(d*u+e*v+y0)/w]}}
function scan(img){ // {data,width,height} RGBA
  const W=img.width,H=img.height,D=img.data,g=new Uint8Array(W*H),I=new Float64Array((W+1)*(H+1));
  for(let y=0,p=0;y<H;y++){let s=0;for(let x=0;x<W;x++,p++){const v=(D[p*4]*77+D[p*4+1]*150+D[p*4+2]*29)>>8;g[p]=v;s+=v;I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+s}}
  const R=Math.max(8,Math.round(Math.max(W,H)/42)),mean=(x,y)=>{const a=Math.max(0,x-R),b=Math.max(0,y-R),c=Math.min(W,x+R+1),d=Math.min(H,y+R+1);return(I[d*(W+1)+c]-I[b*(W+1)+c]-I[d*(W+1)+a]+I[b*(W+1)+a])/((c-a)*(d-b))};
  const dark=new Uint8Array(W*H);for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++)dark[p]=g[p]<mean(x,y)*.88-2?1:0;
  const seen=new Uint8Array(W*H),st=new Int32Array(W*H),out=[];let blobs=0;
  for(let s=0;s<W*H;s++){if(!dark[s]||seen[s])continue;let n=0,k=0;st[k++]=s;seen[s]=1;const px=[];while(k){const p=st[--k];n++;px.push(p);const x=p%W;if(x&&dark[p-1]&&!seen[p-1]){seen[p-1]=1;st[k++]=p-1}if(x<W-1&&dark[p+1]&&!seen[p+1]){seen[p+1]=1;st[k++]=p+1}if(p>=W&&dark[p-W]&&!seen[p-W]){seen[p-W]=1;st[k++]=p-W}if(p<W*(H-1)&&dark[p+W]&&!seen[p+W]){seen[p+W]=1;st[k++]=p+W}}
    if(n<110)continue;let x0=W,x1=0,y0=H,y1=0;for(const p of px){const x=p%W,y=p/W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}const bw=x1-x0+1,bh=y1-y0+1;if(bw<14||bh<14||bw>W*.6||bh>H*.8||bw/bh>3.2||bh/bw>3.2)continue;blobs++;
    const far=(fx,fy)=>{let b=0,q=-1;for(const p of px){const x=p%W,y=p/W|0,d=(x-fx)**2+(y-fy)**2;if(d>q){q=d;b=p}}return[b%W,b/W|0]};
    const A=far((x0+x1)/2,(y0+y1)/2),C=far(A[0],A[1]);let B0=null,B1=null,m0=0,m1=0;for(const p of px){const x=p%W,y=p/W|0,c=(C[0]-A[0])*(y-A[1])-(C[1]-A[1])*(x-A[0]);if(c>m0){m0=c;B0=[x,y]}if(c<m1){m1=c;B1=[x,y]}}if(!B0||!B1)continue;
    let q=[A,B1,C,B0];const area=q.reduce((a,p,i)=>{const n=q[(i+1)%4];return a+p[0]*n[1]-n[0]*p[1]},0)/2;if(area<0)q=[A,B0,C,B1];const ar=Math.abs(area);if(ar<150||n>ar*1.15)continue;
    const c=[q.reduce((a,p)=>a+p[0],0)/4,q.reduce((a,p)=>a+p[1],0)/4];const qs=q.map(p=>[p[0]+.5+(p[0]>c[0]?.3:-.3),p[1]+.5+(p[1]>c[1]?.3:-.3)]);
    const f=square(qs),val=[];let ok=true;for(let j=0;j<7&&ok;j++)for(let i=0;i<7;i++){let s=0;for(const[a,b]of[[.5,.5],[.32,.5],[.68,.5],[.5,.32],[.5,.68]]){const[X,Y]=f((i+a)/7,(j+b)/7);const xi=X|0,yi=Y|0;if(xi<0||yi<0||xi>=W||yi>=H){ok=false;break}s+=g[yi*W+xi]}val.push(s/5)}if(!ok)continue;
    const edge=[],inn=[];val.forEach((v,k)=>{const i=k%7,j=k/7|0;(i%6&&j%6?inn:edge).push(v)});const em=edge.reduce((a,b)=>a+b,0)/24,hi=Math.max(...inn);if(hi-em<28)continue;const th=(em+[...inn].sort((a,b)=>b-a)[4])/2;if(edge.filter(v=>v<th).length<22)continue;
    let bits=0;inn.forEach((v,k)=>{if(v<th)bits|=1<<k});const d=decode(bits>>>0);if(!d)continue;
    // turn: how far the card was rotated clockwise relative to the image square starting at q[0]
    const top=(4-d.turn)%4; // index of quad corner holding the card's own top-left, before orientation
    const tl=qs[(d.turn)%4],tr=qs[(d.turn+1)%4],br=qs[(d.turn+2)%4],bl=qs[(d.turn+3)%4];
    const up=[(tl[0]+tr[0]-bl[0]-br[0])/2,(tl[1]+tr[1]-bl[1]-br[1])/2];const an=(Math.atan2(up[0],-up[1])*180/Math.PI+360)%360,turned=Math.round(an/90)%4; // quarter turns clockwise as held
    out.push({k:[tl,tr,br,bl],id:d.id,ans:(4-turned)%4,fixed:d.d,q:qs,c}) }
  const by={};for(const o of out)if(!by[o.id]||by[o.id].fixed>o.fixed)by[o.id]=o;return{cards:Object.values(by).sort((a,b)=>a.id-b.id),blobs}}
/* Draw card `id`, held so answer `ans` is on top, into an RGBA image. q = corners TL,TR,BR,BL of the white card. Used by the demo class and the tests. */
function paint(img,id,ans,q,o={}){const b=cards()[id][(4-ans)%4],W=img.width,D=img.data,xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
  // inverse map by solving the 3x3 homography
  const f=square(q),P=[f(0,0),f(1,0),f(1,1),f(0,1)],inv=(()=>{const[x0,y0]=q[0],[x1,y1]=q[1],[x2,y2]=q[2],[x3,y3]=q[3],dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,Z=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/Z,h=(dx1*sy-sx*dy1)/Z,a=x1-x0+g*x1,B=x3-x0+h*x3,c=x0,d=y1-y0+g*y1,e=y3-y0+h*y3,k=y0;
    const A=[e-k*h,c*h-B,B*k-c*e,k*g-d,a-c*g,c*d-a*k,d*h-e*g,B*g-a*h,a*e-B*d];return(x,y)=>{const w=A[6]*x+A[7]*y+A[8];return[(A[0]*x+A[1]*y+A[2])/w,(A[3]*x+A[4]*y+A[5])/w]}})();
  const ink=o.ink||[26,26,30],pap=o.paper||[246,242,232],lit=o.light||1,m=.14;
  for(let y=Math.max(0,Math.min(...ys)|0);y<=Math.min(img.height-1,Math.max(...ys)+1);y++)for(let x=Math.max(0,Math.min(...xs)|0);x<=Math.min(W-1,Math.max(...xs)+1);x++){let k=0,w=0;
    for(let s=0;s<9;s++){const[u,v]=inv(x+(s%3+.5)/3,y+((s/3|0)+.5)/3);if(u<0||v<0||u>=1||v>=1)continue;w++;const i=Math.floor((u-m)/(1-2*m)*7),j=Math.floor((v-m)/(1-2*m)*7);if(i<0||j<0||i>6||j>6)continue;if(i%6===0||j%6===0||b>>>((j-1)*5+i-1)&1)k++}
    if(!w)continue;const p=(y*W+x)*4,a=w/9;for(let c=0;c<3;c++)D[p+c]=D[p+c]*(1-a)+a*lit*((k/w)*ink[c]+(1-k/w)*pap[c])}}
G.ENGINE={paint,like,P0,rng,compile,parse,calendar,recall,layout,run,bookOrder,planBook,planPolicy,faded,randomly,gainful,annealer,carry,diagnoser,respond,HIT,LUCK,cards,decode,rot,pop,square,scan};
})(typeof window!=="undefined"?window:globalThis);
