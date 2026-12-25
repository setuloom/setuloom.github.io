/* The paper checker: one answer-sheet layout, drawn as a PDF or on a canvas, read back from a photo, then analysed. Lengths in millimetres on A4. */
(function(G){
const E=G.ENGINE,X0=12,Y0=12,X1=198,Y1=285,MS=19,R=3.5;
const MK=[[X0,Y0],[X1-MS,Y0],[X1-MS,Y1-MS],[X0,Y1-MS]]; // top-left of each corner marker, cards 44 to 47
function layout(nq,nh){const B=[];const row=(k,y,x,n,dx,lab)=>{for(let j=0;j<n;j++)B.push({k,j,x:x+j*dx,y,l:lab[j]})};
  row("tens",52,62,10,11.5,"0123456789");row("ones",61,62,10,11.5,"0123456789");row("set",70,62,2,11.5,"AB");
  for(let q=0;q<nq;q++)row("q"+q,92+q*10.2,38,4,12.5,"ABCD");for(let h=0;h<nh;h++)row("h"+h,92+h*14,138,4,12.5,"0123");return B}
const groups=B=>{const g={};B.forEach(b=>(g[b.k]=g[b.k]||[]).push(b));return g};
/* draw(target): target has rect(x,y,w,h), circle(x,y,r), text(s,x,y,size,align) in mm, so the PDF and the canvas can't disagree */
function draw(T,o){MK.forEach(([x,y],k)=>{const c=MS/7,b=E.cards()[44+k][0];for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(i%6===0||j%6===0||b>>>((j-1)*5+i-1)&1)T.rect(x+i*c,y+j*c,c,c)});
  T.text(o.title,105,20,4.6,"c");T.text(o.sub,105,27,3.4,"c");T.text("Name",38,40,3.6);T.rect(52,41,104,.25);
  T.text("Roll no. tens",38,53.2,3.2);T.text("ones",38,62.2,3.2);T.text("Set",38,71.2,3.2);T.text("Fill one bubble fully in each row, in dark pen or pencil.",38,82,3.2);if(o.nh)T.text("Teacher marks, out of 3",138,82,3.2);
  layout(o.nq,o.nh).forEach(b=>{T.circle(b.x,b.y,R);T.text(b.l,b.x,b.y+1.05,2.7,"c",.62)});for(let q=0;q<o.nq;q++)T.text(String(q+1),29,93.2+q*10.2,3.8,"r");for(let h=0;h<o.nh;h++)T.text(String(o.nq+h+1),131,93.2+h*14,3.8,"r")}
function pdf(o){const k=72/25.4,f=x=>(x*k).toFixed(2),y=v=>((297-v)*k).toFixed(2),lat=s=>String(s).replace(/[^\x20-\x7e]/g,"").replace(/[\\()]/g,"\\$&");let s="0.08 g 0.3 G 0.8 w\n";const wid=(t,z)=>t.length*z*.5;
  draw({rect:(a,b,w,h)=>s+=`${f(a-.02)} ${y(b+h+.02)} ${f(w+.04)} ${f(h+.04)} re f\n`,circle:(a,b,r)=>{const c=r*.5523;s+=`${f(a+r)} ${y(b)} m ${f(a+r)} ${y(b-c)} ${f(a+c)} ${y(b-r)} ${f(a)} ${y(b-r)} c ${f(a-c)} ${y(b-r)} ${f(a-r)} ${y(b-c)} ${f(a-r)} ${y(b)} c ${f(a-r)} ${y(b+c)} ${f(a-c)} ${y(b+r)} ${f(a)} ${y(b+r)} c ${f(a+c)} ${y(b+r)} ${f(a+r)} ${y(b+c)} ${f(a+r)} ${y(b)} c S\n`},
    text:(t,a,b,z,al,g)=>{t=lat(t);const w=wid(t,z);s+=`${g||.1} g BT /F ${f(z)} Tf ${f(al==="c"?a-w/2:al==="r"?a-w:a)} ${y(b)} Td (${t}) Tj ET 0.08 g\n`}},o);
  const O=["<</Type/Catalog/Pages 2 0 R>>","<</Type/Pages/Count 1/Kids[4 0 R]>>","<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>","<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</Font<</F 3 0 R>>>>/Contents 5 0 R>>",`<</Length ${s.length}>>stream\n${s}endstream`];let p="%PDF-1.4\n",x=[];O.forEach((b,i)=>{x.push(p.length);p+=`${i+1} 0 obj\n${b}\nendobj\n`});const at=p.length;return p+`xref\n0 6\n0000000000 65535 f \n${x.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`}
/* read one photo or scan. Returns {roll,set,q:[-1..3 or null],h:[...],unsure:[key],map} */
function read(img,nq,nh){const s=E.scan(img).cards.filter(c=>c.id>=44),m=[0,1,2,3].map(k=>s.find(c=>c.id===44+k));if(m.filter(Boolean).length<4)return{err:m.filter(Boolean).length?`Only ${m.filter(Boolean).length} of 4 corner markers are visible`:"No answer sheet found"};
  const f0=E.square(m.map((c,k)=>c.k[k])),map=(x,y)=>f0((x-X0)/(X1-X0),(y-Y0)/(Y1-Y0)),W=img.width,H=img.height,D=img.data,px=(x,y)=>{const[a,b]=map(x,y),X=Math.min(W-1,Math.max(0,a|0)),Y=Math.min(H-1,Math.max(0,b|0)),p=(Y*W+X)*4;return D[p]*.3+D[p+1]*.59+D[p+2]*.11};
  const dark=b=>{let t=0,n=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=i*R*.28,y=j*R*.28;if(x*x+y*y>R*R*.42)continue;t+=px(b.x+x,b.y+y);n++}const w=[];for(const[a,c]of[[0,-1.38],[0,1.38],[-1.1,-1.1],[1.1,1.1],[1.1,-1.1],[-1.1,1.1]])w.push(px(b.x+a*R,b.y+c*R));w.sort((p,q)=>q-p);return 1-t/n/Math.max(30,(w[0]+w[1]+w[2])/3)};
  const g=groups(layout(nq,nh)),v={},unsure=[];for(const k in g){const d=g[k].map(dark),o=d.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]),base=o[o.length-1][0];const top=o[0][0]-base,sec=o[1][0]-base;if(top<.2){v[k]=-1;if(k!=="tens"&&k!=="set"&&(top>.12||k==="ones"))unsure.push(k)}else{v[k]=o[0][1];if(sec>top*.62){v[k]=null;unsure.push(k)}else if(sec>top*.42)unsure.push(k)}}
  if(v.tens===null)unsure.includes("tens")||unsure.push("tens");const roll=v.ones>=0&&v.ones!==null?(v.tens>0?v.tens*10:0)+v.ones:null;
  return{roll,set:v.set===1?1:0,q:Array.from({length:nq},(_,i)=>v["q"+i]),h:Array.from({length:nh},(_,i)=>v["h"+i]),unsure,map}}
/* analyse: T={A:{Q:[{g,o,a}],H:[g]},B:...}, sheets=[{roll,set,q,h}] */
function analyse(T,sheets){const Qs=T[0].Q.map(q=>q.g),Hs=T[0].H,nq=Qs.length,nh=Hs.length;
  const S=sheets.map(s=>{const t=T[s.set],r=Array(nq).fill(0),pick=Array(nq).fill(-1),h=Array(nh).fill(0);t.Q.forEach((q,i)=>{const k=Qs.indexOf(q.g),a=s.q[i];if(a===null||a<0||a===undefined)return;pick[k]=q.map?q.map[a]:a;r[k]=a===q.a?1:0});t.H.forEach((g,i)=>{h[Hs.indexOf(g)]=Math.max(0,s.h[i]||0)});const mc=r.reduce((a,b)=>a+b,0),wr=h.reduce((a,b)=>a+b,0);return{roll:s.roll,r,pick,h,mc,wr,total:mc+wr}}).sort((a,b)=>b.total-a.total||a.roll-b.roll);
  const n=S.length,max=nq+3*nh,mean=n?S.reduce((a,s)=>a+s.total,0)/n:0,k3=Math.max(1,Math.round(n*.27));
  const items=Qs.map((g,k)=>{const p=S.reduce((a,s)=>a+s.r[k],0)/Math.max(1,n),by=[...S].sort((a,b)=>(b.total-b.r[k])-(a.total-a.r[k])),disc=(by.slice(0,k3).reduce((a,s)=>a+s.r[k],0)-by.slice(-k3).reduce((a,s)=>a+s.r[k],0))/k3,c=[0,0,0,0];let bl=0;S.forEach(s=>s.pick[k]>=0?c[s.pick[k]]++:bl++);const key=T[0].Q[k].a;let w=-1;c.forEach((v,i)=>{if(i!==key&&(w<0||v>c[w]))w=i});return{g,p,disc,c,bl,key,w,wn:c[w]}});
  const hard=Hs.map((g,k)=>({g,m:S.reduce((a,s)=>a+s.h[k],0)/Math.max(1,n)}));
  const mcm=S.reduce((a,s)=>a+s.mc,0)/Math.max(1,n),vr=S.reduce((a,s)=>a+(s.mc-mcm)**2,0)/Math.max(1,n),kr=nq>1&&vr>0?nq/(nq-1)*(1-items.reduce((a,i)=>a+i.p*(1-i.p),0)/vr):0;
  const st=S.map(s=>s.total).sort((a,b)=>a-b),med=n?(st[(n-1)>>1]+st[n>>1])/2:0;return{S,items,hard,n,max,mean,med,kr,nq,nh}}
/* reteach groups: each student goes with the earliest idea they missed that others they missed depend on */
function regroup(A,up){const G2={};A.S.forEach(s=>{const miss=A.items.filter((_,k)=>!s.r[k]).map(i=>i.g);if(!miss.length)return;let b=null,bs=-1;miss.forEach(g=>{const c=miss.filter(x=>x!==g&&up(x).has(g)).length*2+(1-A.items.find(i=>i.g===g).p);if(c>bs){bs=c;b=g}});(G2[b]=G2[b]||[]).push(s.roll)});return Object.entries(G2).sort((a,b)=>b[1].length-a[1].length)}
G.MARKS={layout,groups,draw,pdf,read,analyse,regroup,R};
})(typeof window!=="undefined"?window:globalThis);
