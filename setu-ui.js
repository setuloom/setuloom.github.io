(function(){
const S=SETU,$=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),COL={3:"#f4b22c",4:"#ff9a3c",5:"#ff7f3a",6:"#f0476f",7:"#d45bc6",8:"#8f7bff",9:"#4fb4f5"};
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const T={en:{q:"Question",of:"of about",un:"Not sure yet",say:"Read aloud",stop:"Stop reading",thr:"Class",done:"Questions done",more:"Ask 5 more",again:"Next child",start:"Start here",none:"No gaps found. This child looks ready to join.",hold:"Probably held",reb:"To rebuild or check",wks:"weeks of new ideas",hi:"Answer whichever way feels right. There are no marks.",first:"The first plank to lay",check:"Check",and:"then"},
hi:{q:"सवाल",of:"/ लगभग",un:"अभी पक्का नहीं पता",say:"पढ़कर सुनाएँ",stop:"रोकें",thr:"कक्षा",done:"सवाल पूरे हुए",more:"5 और सवाल पूछें",again:"अगला बच्चा",start:"यहाँ से शुरू करें",none:"कोई कमी नहीं मिली। यह बच्चा कक्षा में बैठने के लिए तैयार लगता है।",hold:"शायद आता है",reb:"सीखना या जाँचना है",wks:"हफ़्तों के नए विचार",hi:"जो सही लगे वही चुनें। इसमें कोई अंक नहीं हैं।",first:"पहला कदम",check:"जाँच",and:"फिर"}};
let lang="en",cs,ch,p,cur,lim=S.MAX,demo=null,days=5,plan,last=null;
const t=k=>T[lang][k],nm=c=>lang==="hi"&&c.hi?c.hi[0]:c.n,qu=c=>lang==="hi"&&c.hi?{q:c.hi[1],o:c.hi[2]||c.o,l:"hi"}:{q:c.q,o:c.o,l:"en"};
const speech=window.speechSynthesis&&window.SpeechSynthesisUtterance;
function hush(){if(speech)speechSynthesis.cancel()}
function say(){hush();const x=qu(cs[cur]),u=new SpeechSynthesisUtterance(x.q+". "+x.o.join(". "));u.lang=x.l==="hi"?"hi-IN":"en-IN";u.rate=.88;speechSynthesis.speak(u)}
function fresh(){stopDemo();hush();const to=+$("sto").value,la=$("sla");const v=la.value;la.innerHTML=Array.from({length:to-3},(_,i)=>i+3).map(c=>`<option value="${c}">Class ${c}</option>`).join("")+'<option value="0">Never went, or not known</option>';la.value=v!==""&&(+v<to)?v:String(Math.max(3,to-3));
  begin()}
function begin(){hush();cs=S.ground($("ssu").value,+$("sto").value);ch=S.child(cs,+$("sla").value,+$("saw").value);lim=S.MAX;last=null;step()}
function step(){p=ch.know();const n=ch.asked()<lim?ch.next():{i:-1};cur=n.i<0||n.gain<.06?-1:n.i;draw()}
function answer(r){last={c:cs[cur],r};hush();ch.answer(cur,r);step()}
function bridge(){const W=1200,n=cs.length,x0=96,x1=W-96,sp=(x1-x0)/n,y=u=>92+96*4*u*(1-u),r=u=>18+70*4*u*(1-u);let s="",top="",bot="";
  for(let i=0;i<=40;i++){const u=i/40,x=x0+(x1-x0)*u;top+=(i?"L":"M")+x+" "+r(u);bot+=(i?"L":"M")+x+" "+y(u)}
  cs.forEach((c,i)=>{const u=(i+.5)/n,x=x0+sp*i+sp*.1,w=sp*.8,Y=y(u),k=p[i],h=k>=.6,m=k<.4;s+=`<line x1="${x+w/2}" x2="${x+w/2}" y1="${r(u)}" y2="${Y}" stroke="#8c7fb8" stroke-width="1.2"/>`+(h?`<rect x="${x}" y="${Y-6}" width="${w}" height="20" rx="3" fill="${COL[c.cl]}"/>`:`<rect x="${x+1}" y="${Y-5}" width="${w-2}" height="18" rx="3" fill="${m?"none":COL[c.cl]}" fill-opacity=".28" stroke="${COL[c.cl]}" stroke-width="1.5" ${m?'stroke-dasharray="3 4" stroke-opacity=".75"':""}/>`)+(i===cur?`<circle cx="${x+w/2}" cy="${Y-24}" r="7" fill="#f6f1e3"/>`:"")});
  const wave=(Y,a,o)=>{let d="M0 "+Y;for(let x=0;x<W;x+=60)d+=`q15 ${-a} 30 0t30 0`;return`<path d="${d}" fill="none" stroke="#6b8fd6" stroke-opacity="${o}" stroke-width="2"/>`};
  $("sbr").innerHTML=`<svg viewBox="0 0 ${W} 300" role="img" aria-label="Bridge of ${n} ideas: ${p.filter(v=>v>=.6).length} probably held, the rest to check or rebuild">${wave(246,8,.5)}${wave(264,6,.35)}${wave(282,5,.2)}<path d="M0 86H86q14 0 14 16V300H0Z" fill="#33285a"/><path d="M${W} 86H${W-86}q-14 0-14 16V300H${W}Z" fill="#33285a"/><path d="${top}" fill="none" stroke="#c9bdf0" stroke-width="4"/><path d="${bot}" fill="none" stroke="#c9bdf0" stroke-width="2" transform="translate(0 17)"/><path d="M96 4V120M${W-96} 4V120" stroke="#c9bdf0" stroke-width="7" stroke-linecap="round"/>${s}</svg>`}
function draw(){plan=S.path(cs,p,days);bridge();const held=cs.length-plan.need.length,a=ch.asked();$("setu").lang=lang==="hi"?"hi":"en";
  $("sbl").innerHTML=`<span><b>${held}</b> ${t("hold")}</span><span><b>${plan.need.length}</b> ${t("reb")}</span>`;
  const q=$("sqb");if(cur>=0){const x=qu(cs[cur]);q.innerHTML=`<p class="mut">${t("q")} ${a+1} ${t("of")} ${lim}</p><h3 lang="${x.l}">${esc(x.q)}</h3><div class="so">${x.o.map((o,i)=>`<button data-i="${i}" lang="${x.l}">${esc(o)}</button>`).join("")}</div><div class="row"><button data-u>${t("un")}</button>${speech?`<button data-s>${t("say")}</button>`:""}</div><p class="mut" style="margin-top:14px">${t("hi")}</p>`}
  else q.innerHTML=`<p class="mut">${a} ✓</p><h3>${t("done")}</h3><div class="row">${a<cs.length?`<button data-m>${t("more")}</button>`:""}<button class="p" data-n>${t("again")}</button></div>`;
  $("spt").innerHTML=plan.need.length?`<p class="mut">${t("first")}</p><p class="sf">${esc(nm(plan.need[0]))}</p><ol>${plan.need.map((c,i)=>`<li style="--c:${COL[c.cl]}"><b>${esc(nm(c))}</b> <span>${t("thr")} ${c.cl}</span></li>`).join("")}</ol>`:`<p class="sf">${t("none")}</p>`;
  $("swk").textContent=plan.need.length?(lang==="hi"?`सप्ताह में ${days} बार आधा घंटा: ${plan.teach} ${t("wks")}`:`${days} half-hours a week: about ${plan.teach} ${plan.teach===1?"week":"weeks"} of new ideas, with short returns woven in.`):""}
$("sqb").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(!("s"in b.dataset))stopDemo();if("i"in b.dataset)answer(+b.dataset.i===cs[cur].a?"r":"w");else if("u"in b.dataset)answer("u");else if("s"in b.dataset){if(speechSynthesis.speaking)hush();else say()}else if("m"in b.dataset){lim=ch.asked()+5;const n=ch.next();cur=n.i;draw()}else if("n"in b.dataset)begin()};
$("sto").onchange=$("ssu").onchange=fresh;$("sla").onchange=$("saw").onchange=()=>{stopDemo();begin()};
$("sdy").onchange=e=>{days=+e.target.value;draw()};
$("slg").onclick=e=>{const b=e.target.closest("button");if(!b)return;hush();lang=b.dataset.v;[...$("slg").children].forEach(x=>x.setAttribute("aria-pressed",x===b));draw()};
/* an invented child, so a visitor can watch the finder work */
function stopDemo(){clearTimeout(demo);demo=null;$("sdm").textContent="Watch an example child"}
$("sdm").onclick=()=>{if(demo){stopDemo();return}$("sto").value="8";$("ssu").value="M";fresh();$("sla").value="5";$("saw").value="1";begin();const lost=new Set(["B6","B7"]);let g=1;while(g){g=0;cs.forEach(c=>{if(!lost.has(c.id)&&(c.cl>6||c.needs.some(k=>lost.has(k)))){lost.add(c.id);g=1}})}
  $("sdm").textContent="Stop the example";const go=()=>{if(cur<0){stopDemo();return}answer(lost.has(cs[cur].id)?(ch.asked()%3?"w":"u"):"r");demo=setTimeout(go,still?250:900)};demo=setTimeout(go,900)};
const title=()=>`${$("ssu").selectedOptions[0].text} path to Class ${$("sto").value}`;
const lines=()=>plan.weeks.map((w,i)=>({k:i+1,t:w.t.map(nm),r:w.r.map(nm)})).filter(w=>w.t.length||w.r.length);
const flash=(b,m)=>{const o=b.dataset.o=b.dataset.o||b.textContent;b.textContent=m;setTimeout(()=>b.textContent=o,1600)};
$("scp").onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(title()+"\n\n"+lines().map(w=>`Week ${w.k}: ${w.t.join(", ")||"no new idea"}${w.r.length?"; return to "+w.r.join(", "):""}`).join("\n"));flash(b,"Copied")}catch(x){flash(b,"Copy blocked")}};
$("spr").onclick=async e=>{const b=e.currentTarget,h=`<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8"><title>${esc(title())}</title><style>body{font:16px/1.5 "Nirmala UI","Noto Sans Devanagari",Arial,sans-serif;max-width:720px;margin:32px auto;padding:0 20px;color:#111}table{border-collapse:collapse;width:100%}td,th{border:1px solid #888;padding:8px;text-align:left;vertical-align:top}tr{break-inside:avoid}</style><h1>${esc(title())}</h1><p>Child's code (not a name): ____________ &nbsp; Started: ____________</p><p>Three half-hour sittings for each new idea, ${days} a week. The order is a suggestion; go at the child's pace.</p><h2>Week by week</h2><table><tr><th>Week</th><th>New</th><th>Five-minute return</th><th>Done</th></tr>${lines().map(w=>`<tr><td>${w.k}</td><td>${w.t.map(esc).join("<br>")||"-"}</td><td>${w.r.map(esc).join("<br>")||"-"}</td><td></td></tr>`).join("")}</table><h2>One check for each idea</h2><ol>${plan.need.map(c=>{const x=qu(c);return`<li>${esc(x.q)} (${x.o.map(esc).join(" / ")})</li>`}).join("")}</ol><h2>Answers</h2><ol>${plan.need.map(c=>`<li>${esc(qu(c).o[c.a])}</li>`).join("")}</ol></html>`;
  flash(b,await SUTRA_SAVE("setu-path.html",h,"text/html")?"Saved":"Not saved")};
fresh();
})();
if("serviceWorker"in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register("sw.js").catch(()=>{});
