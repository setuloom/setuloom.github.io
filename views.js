/* One job on screen at a time. Every address (#loom, #check, ...) opens a page made of one or more sections. */
(function(){
const $=i=>document.getElementById(i),secs=[...document.querySelectorAll("body>section"),document.querySelector("header.hero")];
const V={top:["home"],tools:["home"],loom:["loom",1,"Plan my year"],year:["loom",1,"Plan my year"],cal:["cal",1,"Holidays and timetable"],paper:["paper",1,"Make a test"],check:["check",1,"Check papers"],stitch:["stitch",1,"Find a gap"],cards:["cards",1,"Paper cards"],setu:["setu",0,"Help a student catch up"],bridge:["bridge",0,"Changing boards"],years:["years",0,"How topics connect"],own:["own",0,"Your own syllabus"],about:["about",0,"How it works"]};
const PART={name:"about",fading:"about",how:"about",tests:"about"},MAIN={year:"loom",cal:"loom",cards:"stitch"},T0=document.title;
let picked=false,first=true;try{picked=!!localStorage.getItem("setuloom-class")}catch(e){}
const open=o=>{$("wp0").hidden=!o;$("wb").setAttribute("aria-expanded",o);$("wb").textContent=o?"Done":"Change class"};
const label=()=>{$("wh").textContent=$("hs").textContent};
function show(k){if(!V[k])k="top";const[v,c,t]=V[k],home=v==="home";document.body.dataset.view=v;
  for(const s of secs){const id=s.id||(s.classList.contains("name")?"name":"");s.hidden=!(home?id==="top"||id==="tools":v==="about"?PART[id]==="about":id===v||(c&&id==="who"))}
  if(k==="loom"||k==="year")$("loom").dataset.t=k==="year"?"year":"week";
  document.querySelectorAll("nav a,.tabs a").forEach(a=>{const h=a.hash.slice(1),on=a.closest(".tabs")?h===k:h===(MAIN[k]||k)&&!home;on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
  document.title=t?t+" | Setuloom":T0;if(c){label();open(!picked)}else open(false);
  if(!home)SETU_LAYOUT();
  if(k==="tools")$("tools").scrollIntoView();else if(!first||!home)scrollTo({top:0,behavior:"instant"});
  if(!first){const s=home?$(k):secs.find(s=>!s.hidden&&s.id!=="who"),h=s&&s.querySelector("h1,h2");if(h){h.tabIndex=-1;h.style.outline="none";h.focus({preventScroll:true})}}first=false}
window.GO=k=>{try{if(location.hash!=="#"+k)history.pushState(null,"","#"+k)}catch(e){}show(k)};
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();GO(a.getAttribute("href").slice(1))});
addEventListener("popstate",()=>show(location.hash.slice(1)));
const seen=()=>{picked=true;try{localStorage.setItem("setuloom-class","1")}catch(e){}};
$("wb").onclick=()=>{const o=$("wp0").hidden;if(!o)seen();open(o)};
$("subs").addEventListener("click",e=>{if(e.target.closest("button")){seen();label();open(false);$("wb").focus()}});
new MutationObserver(label).observe($("hs"),{childList:true,characterData:true,subtree:true});
show(location.hash.slice(1));
})();
