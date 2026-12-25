/* Turns lib/*.txt into library.js.
   Course:  @id | level | subject | book | system | family
   Chapter: name | needs | question;right;wrong;wrong;wrong | hard question=>answer
   or       name | needs | =id  to share an idea (and its questions) with another course; an optional 4th field replaces the hard question */
const fs=require('fs'),L=[];let b,u,bad=0;const say=(...a)=>{bad++;console.log(...a)};
for(const f of['maths','science','social','commerce','ib','us'])fs.readFileSync(__dirname+'/lib/'+f+'.txt','utf8').split('\n').forEach((l,k)=>{if(!l.trim())return;const er=m=>say(f+':'+(k+1),m,l.slice(0,70));
 if(l[0]==='@'){const[id,cl,s,bk,sys,fam]=l.slice(1).split('|');b={id,cl:+cl,s,bk,sys:sys||'CBSE',fam:fam||'',c:[]};L.push(b);u='';return}if(l[0]==='#'){u=l.slice(1);return}
 const e=l.match(/^([^|]*)\|([^|]*)\|=([\w.]+)(?:\|(.*))?$/);if(e){b.c.push([e[1].trim(),u,e[2].trim(),'='+e[3],e[4]?e[4].split('=>').map(x=>x.trim()):0]);return}
 const m=l.match(/^([^|]*)\|([^|]*)\|(.*?\?*;.*?)\|(?=[^;]*=>)(.*)$/)||(/!a \|\| !b/.test(l)&&[0,...l.replace('!a || !b','!a OR !b').replace('a || b;a','a OR b;a').split('|')]);if(!m)return er('shape');const q=m[3].split(';').map(x=>x.replace(/ OR /g,' || ').trim()),h=m[4].split('=>');if(q.length!==5)er('options '+q.length);if(h.length!==2)er('hard');if(new Set(q.slice(1)).size!==4)er('dup option');
 b.c.push([m[1].trim(),u,m[2].trim(),q,h.map(x=>x.trim())])});
const ids=new Map(L.flatMap(b=>b.c.map((c,i)=>[b.id+'.'+(i+1),c])));
L.forEach(b=>b.c.forEach((c,i)=>{c[2]=c[2]?c[2].split(/\s+/).map(n=>/^\d+$/.test(n)?b.id+'.'+n:n):[];c[2].forEach(n=>{const x=L.find(x=>x.id===n.split('.')[0]);if(!ids.has(n))say('missing',b.id,i+1,n);if(x&&(x.cl>b.cl||x.sys!==b.sys))say('later class',b.id,i+1,n);if(n.startsWith(b.id+'.')&&+n.split('.')[1]>=i+1)say('order',b.id,i+1,c[0],n)});
 if(typeof c[3]==='string'){const n=c[3].slice(1);if(!ids.has(n)&&!n.startsWith('P12.'))say('no source',b.id,i+1,n);else if(process.argv[2])console.log(b.id,c[0],' = ',n,ids.has(n)?ids.get(n)[0]:'')}}));
fs.writeFileSync(__dirname+'/library.js','globalThis.LIBRARY='+JSON.stringify(L)+';\n');const by={};L.forEach(b=>by[b.sys]=(by[b.sys]||0)+b.c.length);console.log(L.length,'courses',ids.size,'chapters',JSON.stringify(by),'problems',bad);
