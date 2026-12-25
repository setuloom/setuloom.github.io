/* Run `node setu-test.js`: 300 simulated children for each case. Hidden knowledge is drawn from a different, messier rule than the one the finder assumes. */
for(const f of ["data","engine","library","library-graph","setu"])require("./"+f+".js");
const S=globalThis.SETU;let s=11;const rnd=()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296};
const out=[];for(const[sub,to,last]of[["M",6,3],["M",8,5],["M",9,6],["S",9,6]]){const cs=S.ground(sub,to);let hit=0,tot=0,qs=0,b0=0,first=0;const T=100;
 for(let t=0;t<T;t++){const at={},k=cs.map(c=>0);cs.forEach((c,i)=>at[c.id]=i);const lvl=last-1+rnd()*3;cs.forEach((c,i)=>{const ok=c.needs.every(n=>at[n]===undefined||k[at[n]]);let p=1/(1+Math.exp((c.cl-lvl)*1.4));if(!ok)p*=.25;k[i]=rnd()<p?1:0});
  const ch=S.child(cs,last,1,rnd,700);const p0=ch.know();for(let q=0;q<S.MAX;q++){const n=ch.next();if(n.i<0||n.gain<.06)break;const i=n.i,u=rnd();ch.answer(i,k[i]?(u<.88?"r":u<.95?"w":"u"):(u<.2?"r":u<.65?"w":"u"));qs++}
  const p=ch.know();cs.forEach((c,i)=>{hit+=(p[i]>=.6)==!!k[i];b0+=(p0[i]>=.6)==!!k[i];tot++})}
 out.push({sub,to,ideas:cs.length,questions:+(qs/T).toFixed(1),right:Math.round(100*hit/tot),before:Math.round(100*b0/tot)})}
console.log(JSON.stringify(out));
