/* Turns the library into syllabuses the engine can plan, and into one graph running from Class 6 to Class 12. */
(function(G){
const E=G.ENGINE,D=G.DATA,L=G.LIBRARY,PAL=D.palette;
const FAM=[{k:"M",n:"Maths",c:"#f4b22c",y:0},{k:"P",n:"Physics",c:"#ff7f3a",y:1},{k:"C",n:"Chemistry",c:"#f0476f",y:2},{k:"B",n:"Biology",c:"#7fce5a",y:3},{k:"K",n:"Computer science",c:"#27c4b0",y:4},{k:"G",n:"Geography",c:"#4fb4f5",y:5},{k:"Y",n:"History",c:"#d98f5c",y:6},{k:"L",n:"Politics",c:"#8f7bff",y:7},{k:"E",n:"Economics",c:"#d45bc6",y:8},{k:"A",n:"Accountancy",c:"#e8d9a0",y:9},{k:"Z",n:"Business",c:"#b9c7bd",y:10},{k:"N",n:"English",c:"#ff9fb8",y:11},{k:"I",n:"Hindi",c:"#d8dd4a",y:12}];
const fam=(id,u)=>{const k=id[0];if(k==="S")return /matter|chem/i.test(u)?"C":/living|bio/i.test(u)?"B":"P";if(k==="H")return /land|earth|geo/i.test(u)?"G":/past|hist|cult|scientist/i.test(u)?"Y":/econ/i.test(u)?"E":"L";return k};
const seed=s=>{let h=7;for(const c of s)h=Math.imul(h,31)+c.charCodeAt(0)|0;return h>>>0};
const mix=(id,q)=>{const a=seed(id)%4,o=q.slice(2);o.splice(a,0,q[1]);return{q:q[0],o,a}}; // place the right answer by a hash of the id, so it never moves
const all=[],by={},SYS={CBSE:{n:"CBSE and NCERT",lv:[6,7,8,9,10,11,12]},IB:{n:"IB",lv:[10,12]},US:{n:"US and AP",lv:[6,7,8,9,10,11,12]}};
const ap=n=>/^AP /.test(n.s),lev=n=>n.sys==="IB"?(n.cl<12?"MYP":"DP"):n.sys==="US"?(ap(n)?"AP":"Grade "+n.cl):"Class "+n.cl,sh=n=>n.sys==="CBSE"?n.cl:n.sys==="US"&&!ap(n)?"Gr "+n.cl:lev(n),money=(s,t)=>t==="CBSE"?s:s.replace(/₹/g,"$");
L.forEach(b=>b.c.forEach((c,i)=>{const id=b.id+"."+(i+1),n={id,n:c[0],unit:c[1],needs:c[2],...(typeof c[3]==="string"?{same:c[3].slice(1)}:mix(id,c[3])),hard:c[4],cl:b.cl,book:b.id,sys:b.sys,s:b.s,f:/science/i.test(b.s)&&b.sys!=="CBSE"&&b.fam!=="K"&&b.id!=="uEn"?fam("S",c[1]):b.fam||fam(b.id,c[1]),no:i};all.push(n);by[id]=n}));
const J=D.join;D.phys.concepts.filter(c=>c.u!=="prior").forEach((c,i)=>{const id="P12."+c.id,n={id,n:c.n,unit:D.phys.units.find(u=>u.k===c.u).n,needs:[...new Set(c.needs.flatMap(k=>J.root[k]||["P12."+k]).concat(J.more[c.id]||[]))],q:c.q,o:c.o,a:c.a,hard:c.hard,cl:12,book:"P12",sys:"CBSE",s:"Physics",f:"P",no:i};all.push(n);by[id]=n});
all.forEach(n=>n.needs=n.needs.filter(k=>by[k]));
all.forEach(n=>{let r=n,k=0;while(r.same&&k++<5)r=by[r.same];n.eq=r.id;if(r!==n){n.q=r.q;n.o=r.o;n.a=r.a;n.hard=n.hard||r.hard}});
all.forEach(n=>{if(n.sys!=="CBSE"){n.q=money(n.q,n.sys);n.o=n.o.map(x=>money(x,n.sys));if(n.hard)n.hard=n.hard.map(x=>money(x,n.sys))}n.lv=lev(n);n.full=(ap(n)?"":n.lv+" ")+n.s;n.sh=sh(n)});
const books=L.map(b=>({id:b.id,cl:b.cl,s:b.s,bk:b.bk,sys:b.sys,fam:b.fam,n:b.c.length})).concat({id:"P12",sys:"CBSE",cl:12,s:"Physics",bk:"NCERT Physics",n:44});
const forClass=(c,sys="CBSE")=>sys!=="CBSE"?books.filter(b=>b.sys===sys&&(b.cl===c||(b.id==="uE"&&c<9)||(b.id==="uE2"&&c>8))):books.filter(b=>b.sys==="CBSE").filter(b=>b.cl===c||(b.id==="N8"&&c<9)||(b.id==="N10"&&(c===9||c===10))||(b.id==="N12"&&c>10)||(b.id==="I10"&&c<11)).sort((a,b)=>FAM.findIndex(f=>f.k===fam(a.id,""))-FAM.findIndex(f=>f.k===fam(b.id,"")));
const ALL=E.compile({id:"all",name:"Classes 6 to 12",units:FAM.map(f=>({...f})),concepts:all.map(n=>({...n,u:n.f,ch:n.book,p:1}))});
const PER=(n,sys)=>Math.min(24,Math.max(4,Math.floor((sys==="IB"?230:sys==="US"?125:150)/n)));
function book(id){
  if(id==="P12"){const S=E.compile(D.phys),r={vec:"P11.3",cal:"M11.12",wen:"P11.5",cir:"P11.4",osc:"P11.14"};S.cs.forEach(c=>c.gid=r[c.id]||"P12."+c.id);S.book="P12";S.sys="CBSE";return S}
  const b=books.find(x=>x.id===id),own=all.filter(n=>n.book===id),us=[...new Set(own.map(n=>n.unit))],ext=[...new Set(own.flatMap(n=>n.needs.filter(k=>by[k].book!==id)))].map(k=>by[k]).sort((a,b)=>a.cl-b.cl),set=new Set([...own,...ext].map(n=>n.id)),p=b.sys==="CBSE"?Math.min(16,PER(own.length)):PER(own.length,b.sys),marks=b.sys==="CBSE"?80:100;
  const S=E.compile({id,name:(/^[NI]|^uE/.test(id)||/^AP /.test(b.s)?"":lev(b)+" ")+b.s,sys:b.sys,board:b.bk,est:true,units:[{k:"prior",n:"From earlier classes",c:"#cfc8b4"},...us.map((u,i)=>({k:"u"+i,n:u,c:PAL[i*(us.length<5?2:1)%PAL.length]}))],
    concepts:[...ext.map(n=>({...n,u:"prior",ch:0,p:0,w:0,n:n.n+" ("+n.sh+")",needs:n.needs.filter(k=>set.has(k)&&by[k].book!==id)})),...own.map(n=>({...n,u:"u"+us.indexOf(n.unit),ch:n.no+1,p,w:marks/own.length}))],total:marks});
  // teach in book order, but never before what a chapter needs
  S.cs.forEach(c=>c.gid=c.id);S.book=id;return S}
function up(id){const s=new Set(),w=k=>by[k].needs.forEach(j=>{if(!s.has(j)){s.add(j);w(j)}});w(id);return s}
const kids={};all.forEach(n=>n.needs.forEach(k=>(kids[k]=kids[k]||[]).push(n.id)));
function down(id){const s=new Set(),w=k=>(kids[k]||[]).forEach(j=>{if(!s.has(j)){s.add(j);w(j)}});w(id);return s}
/* Changing boards: what a student who finished `cl` in one system already has, still lacks, and will meet new in a target course. */
function bridge(sys,cl,to){const have=new Set(all.filter(n=>n.sys===sys&&n.cl<=cl).map(n=>n.eq)),own=all.filter(n=>n.book===to),pre=new Set(),w=k=>{const n=by[k];if(n.book===to){n.needs.forEach(w);return}if(pre.has(k))return;pre.add(k);if(!have.has(n.eq))n.needs.forEach(w)}; // stop digging as soon as something is already held
  own.forEach(n=>n.needs.forEach(w));const P=[...pre].map(k=>by[k]).sort((a,b)=>a.cl-b.cl);
  return{ready:P.filter(n=>have.has(n.eq)),gaps:P.filter(n=>!have.has(n.eq)&&n.cl>cl-3),old:P.filter(n=>!have.has(n.eq)&&n.cl<=cl-3),ahead:own.filter(n=>have.has(n.eq)),fresh:own.filter(n=>!have.has(n.eq))}}
G.LIB={SYS,lev,bridge,FAM,all,by,books,forClass,book,ALL,up,down};
})(typeof window!=="undefined"?window:globalThis);
