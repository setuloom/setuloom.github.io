/* Hero: a woven cloth drawn on the GPU. The colour of every band is the engine's own memory matrix (concepts by weeks), sent in as a texture. */
(function(){
window.CLOTH={set(){} };const cv=document.getElementById("cloth"),gl=cv.getContext("webgl",{antialias:false,alpha:false,powerPreference:"low-power"});
if(!gl||!gl.getExtension("OES_standard_derivatives")){cv.style.background="repeating-linear-gradient(8deg,#f4b22c 0 5px,#0a1713 5px 9px,#f0476f 9px 15px,#0a1713 15px 19px,#4fb4f5 19px 25px,#0a1713 25px 30px)";return}
const V="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",F=`#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec2 R;uniform float t,A,N;uniform vec2 m;uniform sampler2D q;
float h1(float n){return fract(sin(n*91.7)*4375.5);}
float fold(vec2 p){float d=p.x*.86+p.y*.5;
 return .50*sin(d*3.1+.7*sin(p.y*1.5+t*.17)+t*.22)+.26*sin(d*6.7-p.y*1.9+t*.13)+.10*sin(d*13.+p.y*3.1-t*.2)+.05*sin(p.y*17.-p.x*4.)+.42*exp(-dot(p-m,p-m)*9.);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;p.x-=A*.12;
 float e=.006,h=fold(p);vec2 g=vec2(fold(p+vec2(e,0.))-h,fold(p+vec2(0.,e))-h)/e;
 vec3 n=normalize(vec3(-g*.42,1.));
 float c=cos(.24),s=sin(.24);vec2 u=mat2(c,s,-s,c)*(p+g*.018+vec2(h*.05,h*.03));
 vec2 z=vec2(u.x/(A*1.75)+.5,.5-u.y/2.55);
 float row=z.y*N,sub=4.;vec2 th=vec2(z.x*330.*A/1.6,row*sub);
 vec2 i=floor(th),f=fract(th)*2.-1.;
 float over=mod(i.x+i.y,2.);float fw=max(fwidth(th.x),fwidth(th.y));float lod=smoothstep(.95,.35,fw);
 float prof=mix(sqrt(max(0.,1.-f.x*f.x)),sqrt(max(0.,1.-f.y*f.y)),over);
 float along=mix(1.-.35*f.y*f.y,1.-.35*f.x*f.x,over);
 float ed=h1(i.y)*.05+.012*sin(row*9.);float x=clamp(z.x,0.,1.);
 vec4 k=texture2D(q,vec2(x,(floor(clamp(row,0.,N-1.))+.5)/N));
 float mem=k.a;float jit=.84+.3*h1(i.y+floor(row)*3.);
 vec3 dye=k.rgb*jit;vec3 dead=vec3(.035,.085,.07)+k.rgb*.05;
 vec3 weft=mix(dead,dye,smoothstep(.12,.92,mem));vec3 warp=mix(vec3(.05,.12,.10),dye*.42,mem*.7);
 vec3 col=mix(mix(weft,warp,.28),mix(warp,weft,over)*(.35+.75*prof*along),lod);
 float gap=smoothstep(.0,.16,fract(row))*smoothstep(1.,.88,fract(row));col*=mix(.45,1.,gap);
 vec3 L=normalize(vec3(-.55,.62,.62));float d=max(0.,dot(n,L));float sp=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),14.);
 float ao=.55+.45*smoothstep(-.75,.55,h);
 col*=(.16+1.25*d)*ao;col+=dye*sp*.55*(.3+mem)*(.5+.5*prof);
 float out1=step(-ed,z.x)*step(z.x,1.+ed)*step(0.,z.y)*step(z.y,1.);
 float fr=max(-z.x,z.x-1.);float loose=step(0.,z.y)*step(z.y,1.)*smoothstep(.45,.0,abs(f.y))*step(0.,fr)*step(fr,ed+.14*h1(i.y*1.7+3.));
 vec3 bg=vec3(.039,.090,.075)*(1.-.25*length(p)*.4);
 col=mix(bg,col,max(out1,loose*.8));gl_FragColor=vec4(pow(col,vec3(.88)),1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log("shader",gl.getShaderInfoLog(o));return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,V));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,"a");gl.vertexAttribPointer(gl.getAttribLocation(P,"a"),2,gl.FLOAT,false,0,0);
const un=n=>gl.getUniformLocation(P,n),uR=un("R"),ut=un("t"),uA=un("A"),uN=un("N"),um=un("m");let N=0,m=[9,9],mt=[9,9],vis=true,raf=0,t0=performance.now();
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
function size(){const d=Math.min(devicePixelRatio||1,1.6),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
function draw(){raf=0;if(!N)return;size();gl.viewport(0,0,cv.width,cv.height);m=m.map((v,i)=>v+(mt[i]-v)*.07);gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uA,cv.width/cv.height);gl.uniform1f(ut,still?4:(performance.now()-t0)/1000);gl.uniform1f(uN,N);gl.uniform2f(um,m[0],m[1]);gl.drawArrays(gl.TRIANGLES,0,3);if(vis&&!still)raf=requestAnimationFrame(draw)}
const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
window.CLOTH.set=(rows,weeks)=>{ // rows: [{rgb,mem:Float32Array}]
  N=rows.length;const D=new Uint8Array(N*weeks*4);rows.forEach((r,y)=>{for(let x=0;x<weeks;x++){const p=(y*weeks+x)*4;D[p]=r.rgb[0];D[p+1]=r.rgb[1];D[p+2]=r.rgb[2];D[p+3]=Math.round(r.mem[x]*255)}});gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,weeks,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);kick()};
cv.parentElement.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect(),A=r.width/r.height;mt=[((e.clientX-r.left)/r.width*2-1)*A-A*.12,1-(e.clientY-r.top)/r.height*2];if(m[0]>8)m=mt.slice()});
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(cv);addEventListener("resize",kick);
})();
