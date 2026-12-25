/* Setu, the bridge: finds which earlier ideas a child who missed school still holds, in about a dozen questions, and orders the rest into a path. */
(function(G){
const L=G.LIB;
// Ideas from before Class 6. Fields: id, class, English name, needs, question, options, right answer, Hindi name, Hindi question, Hindi options (only where words change)
const BASE=[
["B1",3,"Place value",[],"In 3,482 the digit 4 stands for",["40","400","4","4000"],1,"स्थानीय मान","3,482 में अंक 4 का मान है"],
["B2",3,"Adding, with carrying",["B1"],"47 + 38 equals",["75","715","85","81"],2,"हासिल वाला जोड़","47 + 38 बराबर है"],
["B3",3,"Subtracting, with borrowing",["B2"],"52 − 27 equals",["25","35","29","79"],0,"उधार वाला घटाव","52 − 27 बराबर है"],
["B4",3,"Times tables",["B2"],"7 × 8 equals",["54","63","48","56"],3,"पहाड़े","7 × 8 बराबर है"],
["B5",4,"Multiplying bigger numbers",["B4"],"23 × 14 equals",["322","92","312","37"],0,"बड़ी संख्याओं का गुणा","23 × 14 बराबर है"],
["B6",4,"Sharing equally",["B4","B3"],"96 sweets are shared equally by 4 children. Each gets",["22","24","32","92"],1,"बराबर बाँटना","96 टॉफ़ियाँ 4 बच्चों में बराबर बाँटी गईं। हर बच्चे को मिलीं"],
["B7",4,"Halves and quarters",["B6"],"A roti is cut into 4 equal parts and you eat 1 part. You ate",["1/2","4/1","1/4","1/3"],2,"आधा और चौथाई","एक रोटी के 4 बराबर टुकड़े किए। आपने 1 टुकड़ा खाया। आपने कितनी रोटी खाई?"],
["B8",3,"Money and change",["B3"],"You buy a ₹35 notebook with a ₹50 note. Your change is",["₹25","₹85","₹5","₹15"],3,"पैसे का हिसाब","₹35 की कॉपी के लिए आपने ₹50 का नोट दिया। कितने पैसे वापस मिलेंगे?"],
["B9",4,"Time",["B2"],"School runs from 8:30 in the morning to 1:00 in the afternoon. That is",["5 h 30 min","4 h 30 min","7 h 30 min","3 h 30 min"],1,"समय","स्कूल सुबह 8:30 से दोपहर 1:00 बजे तक चलता है। कुल समय है",["5 घंटे 30 मिनट","4 घंटे 30 मिनट","7 घंटे 30 मिनट","3 घंटे 30 मिनट"]],
["B10",4,"Measuring",["B1"],"2 metres 50 centimetres is",["250 cm","25 cm","2050 cm","52 cm"],0,"माप","2 मीटर 50 सेंटीमीटर बराबर है",["250 सेमी","25 सेमी","2050 सेमी","52 सेमी"]],
["B11",3,"Shapes",[],"Which shape has exactly three sides?",["square","circle","triangle","rectangle"],2,"आकृतियाँ","किस आकृति की ठीक तीन भुजाएँ होती हैं?",["वर्ग","वृत्त","त्रिभुज","आयत"]],
["B12",5,"Choosing what to do",["B5","B6"],"6 boxes hold 12 pencils each. To find how many pencils there are, you",["add 6 and 12","divide 12 by 6","take 6 from 12","multiply 6 by 12"],3,"कौन-सी क्रिया करें","6 डिब्बों में 12-12 पेंसिलें हैं। कुल पेंसिलें जानने के लिए आप",["6 और 12 जोड़ेंगे","12 को 6 से भाग देंगे","12 में से 6 घटाएँगे","6 को 12 से गुणा करेंगे"]]];
const JOIN={"M6.1":["B4"],"M6.2":["B11"],"M6.3":["B1"],"M6.4":["B4"],"M6.5":["B6"],"M6.6":["B5","B10","B11"],"M6.7":["B7"],"M6.10":["B3"],"M7.1":["B1"],"M7.2":["B12"],"M8.7":["B8"]};
const HI={
"M6.1":["संख्याओं के पैटर्न","1, 4, 9, 16 के बाद अगली वर्ग संख्या है"],
"M6.2":["रेखाएँ और कोण","120° का कोण कहलाता है",["अधिक कोण","न्यून कोण","समकोण","प्रतिवर्ती कोण"]],
"M6.3":["संख्याओं का खेल","कौन-सी संख्या उलटी पढ़ने पर भी वही रहती है?"],
"M6.4":["आँकड़े सँभालना","एक चित्रालेख में एक चिह्न 5 किताबें दिखाता है। चार चिह्न दिखाते हैं",["4 किताबें","9 किताबें","20 किताबें","25 किताबें"]],
"M6.5":["अभाज्य संख्याएँ","इनमें से अभाज्य संख्या कौन-सी है?"],
"M6.6":["परिमाप और क्षेत्रफल","एक आयत 6 सेमी लंबा और 4 सेमी चौड़ा है। उसका क्षेत्रफल है",["24 वर्ग सेमी","20 वर्ग सेमी","10 वर्ग सेमी","48 वर्ग सेमी"]],
"M6.7":["भिन्न","कौन-सी भिन्न 1/2 के बराबर है?"],
"M6.8":["रचनाएँ","वृत्त के सभी बिंदु किससे बराबर दूरी पर होते हैं?",["व्यास","जीवा","केंद्र","किनारा"]],
"M6.9":["सममिति","एक वर्ग में कितनी सममिति रेखाएँ होती हैं?"],
"M6.10":["शून्य के दूसरी ओर","सबसे छोटी संख्या कौन-सी है?"],
"M7.1":["बड़ी संख्याएँ","एक करोड़ बराबर है",["100 लाख","10 लाख","1000 लाख","1 लाख"]],
"M7.2":["अंकगणितीय व्यंजक","6 + 4 × 3 का मान है"],
"M7.3":["दशमलव","सबसे बड़ा दशमलव कौन-सा है?"],
"M7.4":["अक्षर-संख्याएँ","यदि a = 3 है, तो 2a + 1 है"],
"M7.5":["समांतर और प्रतिच्छेदी रेखाएँ","दो रेखाएँ एक-दूसरे को काटती हैं। एक कोण 70° है। उसका शीर्षाभिमुख कोण है"],
"M7.6":["सम और विषम","दो विषम संख्याओं का योग हमेशा होता है",["विषम","सम","अभाज्य","4 का गुणज"]],
"M7.7":["त्रिभुज","एक त्रिभुज के दो कोण 50° और 60° हैं। तीसरा कोण है"],
"M7.8":["भिन्नों का गुणा","2/3 × 3/4 बराबर है"],
"M7.9":["सर्वांगसम त्रिभुज","त्रिभुजों को सर्वांगसम सिद्ध करने के लिए कौन-सा काफ़ी नहीं है?"],
"M7.10":["पूर्णांकों पर संक्रियाएँ","(−4) × (−3) बराबर है"],
"M7.11":["गुणनखंड और गुणज","12 और 18 का महत्तम समापवर्तक (HCF) है"],
"M7.12":["दशमलव का गुणा","0.2 × 0.3 बराबर है"],
"M7.13":["औसत और फैलाव","3, 9, 5, 7, 1 की माध्यिका है"],
"M7.14":["रचनाएँ और टाइलें","कौन-सा सम बहुभुज अकेले समतल फ़र्श को पूरा नहीं ढक सकता?",["पंचभुज","त्रिभुज","वर्ग","षट्भुज"]],
"M7.15":["अज्ञात संख्या खोजना","यदि 3x + 5 = 20 है, तो x है"],
"M8.1":["वर्ग और घन","125 का घनमूल है"],
"M8.2":["घातांक","2³ × 2⁴ बराबर है"],
"M8.3":["संख्याओं की कहानी","आधार 2 में संख्या 101 का मान है"],
"M8.4":["चतुर्भुज","चतुर्भुज के चारों कोणों का योग है"],
"M8.5":["विभाज्यता","कोई संख्या 9 से तभी विभाजित होती है जब 9 से विभाजित हो",["उसका अंतिम अंक","उसके अंकों का योग","उसका आधा","उसका पहला अंक"]],
"M8.6":["वितरण गुण","(a + b)² बराबर है"],
"M8.7":["समानुपात 1","3 पेन ₹24 के हैं, तो 5 पेन कितने के होंगे?"],
"M8.8":["प्रतिशत","80 का 25% है"],
"M8.9":["बौधायन-पाइथागोरस प्रमेय","समकोण त्रिभुज की दो छोटी भुजाएँ 6 और 8 हैं। कर्ण है"],
"M8.10":["समानुपात 2","6 मज़दूर एक काम 10 दिन में करते हैं। उसी गति से 12 मज़दूर कितने दिन लेंगे?",["20 दिन","8 दिन","12 दिन","5 दिन"]],
"M8.11":["ठोस आकृतियाँ","एक घन में कितने किनारे होते हैं?"],
"M8.12":["रेखा ग्राफ़","रेखा ग्राफ़ सबसे अच्छा क्या दिखाता है?",["पूरे के हिस्से","समय के साथ बदलाव","नाम","कोण"]],
"M8.13":["बीजगणित का खेल","यदि 2x − 3 = x + 4 है, तो x है"],
"M8.14":["क्षेत्रफल","एक त्रिभुज का आधार 10 सेमी और ऊँचाई 6 सेमी है। उसका क्षेत्रफल है",["60 वर्ग सेमी","16 वर्ग सेमी","15 वर्ग सेमी","30 वर्ग सेमी"]]};
const N={};
BASE.forEach(b=>N[b[0]]={id:b[0],cl:b[1],n:b[2],needs:b[3],q:b[4],o:b[5],a:b[6],hi:b.slice(7)});
L.all.forEach(n=>{if(n.sys==="CBSE")N[n.id]={id:n.id,cl:n.cl,n:n.n,needs:n.needs.concat(JOIN[n.id]||[]),q:n.q,o:n.o,a:n.a,hi:HI[n.id]}});
/* Every idea from before class `to` that some chapter of that class leans on, earliest first. */
function ground(sub,to){const s=new Set(),w=k=>N[k]&&N[k].needs.forEach(j=>{if(!s.has(j)&&N[j]){s.add(j);w(j)}});Object.values(N).filter(n=>n.cl===to&&n.id.startsWith(sub+to+".")).forEach(n=>w(n.id));
  const out=[],seen=new Set(),put=k=>{if(seen.has(k))return;seen.add(k);N[k].needs.forEach(j=>s.has(j)&&put(j));if(N[k].cl<to)out.push(N[k])};[...s].sort((a,b)=>N[a].cl-N[b].cl||s0(a)-s0(b)).forEach(put);return out}
const s0=k=>+k.replace(/^\D+\d*\./,"").replace(/\D/g,"");
const RIGHT=[.2,.92],WRONG=[.4,.05],UNSURE=[.4,.03],LIK={r:RIGHT,w:WRONG,u:UNSURE};
/* 1,400 imagined children. Each knows some set of ideas; knowing an idea is unlikely without the ones under it. */
function child(cs,last,away,rnd=Math.random,K=1400){
  const n=cs.length,at={};cs.forEach((c,i)=>at[c.id]=i);const par=cs.map(c=>c.needs.map(k=>at[k]).filter(k=>k!==undefined)),kid=cs.map(()=>[]);par.forEach((p,i)=>p.forEach(k=>kid[k].push(i)));
  const keep=[.85,.68,.5][away],base=cs.map(c=>c.cl<=last?keep:.14),ev=[],X=Array.from({length:K},()=>new Uint8Array(n));
  const pr=(x,i)=>{for(const k of par[i])if(!x[k])return base[i]*.15;return base[i]};
  X.forEach(x=>{for(let i=0;i<n;i++)x[i]=rnd()<pr(x,i)?1:0});
  const sweep=()=>X.forEach(x=>{for(let i=0;i<n;i++){let a=1,b=1;for(const v of[1,0]){x[i]=v;let p=pr(x,i);p=v?p:1-p;if(ev[i])p*=LIK[ev[i]][v];for(const k of kid[i]){const q=pr(x,k);p*=x[k]?q:1-q}if(v)a=p;else b=p}x[i]=rnd()*(a+b)<a?1:0}});
  const know=()=>{const p=new Float64Array(n);X.forEach(x=>{for(let i=0;i<n;i++)p[i]+=x[i]});return p.map(v=>v/K)};
  const H=p=>p<=0||p>=1?0:-(p*Math.log2(p)+(1-p)*Math.log2(1-p));
  /* the question expected to settle the most, summed over every idea */
  function next(){const p=know();let best=-1,g=-1;const pair=new Float64Array(n);
    for(let i=0;i<n;i++){if(ev[i])continue;pair.fill(0);for(const x of X)if(x[i])for(let j=0;j<n;j++)pair[j]+=x[j];let s=0;
      for(const l of[RIGHT,WRONG,UNSURE]){const py=l[1]*p[i]+l[0]*(1-p[i]);if(py<=0)continue;for(let j=0;j<n;j++){const b=pair[j]/K,q=(l[1]*b+l[0]*(p[j]-b))/py;s-=py*H(q)}}
      for(let j=0;j<n;j++)s+=H(p[j]);if(s>g){g=s;best=i}}
    return{i:best,gain:g}}
  function answer(i,r){ev[i]=r;const w=X.map(x=>LIK[r][x[i]]),t=w.reduce((a,b)=>a+b),old=X.map(x=>x.slice());let u=rnd()/K,c=w[0]/t,j=0;for(let k=0;k<K;k++){while(u>c&&j<K-1)c+=w[++j]/t;X[k].set(old[j]);u+=1/K}sweep();sweep()}
  return{know,next,answer,par,ev,asked:()=>ev.filter(Boolean).length}}
const MAX=12;
/* one new idea at a time, three sittings each, then short returns one and three weeks later */
function path(cs,p,days){const need=cs.filter((c,i)=>p[i]<.6),wk=[];need.forEach((c,i)=>{const w=Math.floor((i*3+2)/days);(wk[w]=wk[w]||{t:[],r:[]}).t.push(c);for(const d of[1,3])(wk[w+d]=wk[w+d]||{t:[],r:[]}).r.push(c)});return{need,weeks:Array.from(wk,w=>w||{t:[],r:[]}),teach:Math.ceil(need.length*3/days)}}
G.SETU={N,HI,BASE,ground,child,path,MAX};
})(typeof window!=="undefined"?window:globalThis);
