const CH={gold:{t:"c1",d:()=>GOLD,dec:0},usd:{t:"c2",d:()=>Object.fromEntries(Object.keys(CPI).map(y=>[y,CPI[1913]/CPI[y]])),dec:2},m2:{t:"c3",d:()=>M2,dec:0,suf:" B",dots:true}};
const money=(v,c)=>"$"+num(v,c===CH.gold&&v<100?2:c.dec)+(c.suf||"");
const short=v=>"$"+(v>=1000?+(v/1000).toFixed(1)+"k":+v.toFixed(2));
const series=c=>Object.entries(c.d()).map(([y,v])=>[+y,v]);
function at(p,y){let i=p.findIndex(q=>q[0]>=y);if(i<0)return p.at(-1)[1];if(i==0)return p[0][1];const [a,u]=p[i-1],[b,v]=p[i];return u+(v-u)*(y-a)/(b-a)}
function ticks(lo,hi,log){
 if(log){const o=[];for(let e=Math.floor(Math.log10(lo));e<=Math.ceil(Math.log10(hi));e++)for(const m of [1,2,5]){const v=m*10**e;if(v>=lo&&v<=hi)o.push(v)}
  if(o.length>7)return o.filter(v=>String(v).replace(/[0.]/g,"")!="2");return o}
 const raw=(hi-lo)/5,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw),o=[];
 for(let v=Math.ceil(lo/step)*step;v<=hi+1e-9;v+=step)o.push(v);return o}
function draw(c,a,b,W,H,sel){
 const p=series(c),vis=p.filter(q=>q[0]>=a&&q[0]<=b).map(q=>q[1]).concat(at(p,a),at(p,b));
 let lo=Math.min(...vis),hi=Math.max(...vis);const log=hi/lo>8;
 if(log){lo/=1.15;hi*=1.15}else{const m=(hi-lo)*.1||hi*.1;lo=Math.max(0,lo-m);hi+=m}
 const L=46,R=10,T=10,B=24,f=v=>log?Math.log(v):v,X=y=>L+(y-a)/(b-a)*(W-L-R),Y=v=>H-B-(f(v)-f(lo))/(f(hi)-f(lo))*(H-T-B);
 let s=ticks(lo,hi,log).map(v=>`<line class="grid" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L-5}" y="${Y(v)+4}" text-anchor="end">${short(v)}</text>`).join("");
 const span=b-a,step=[1,2,5,10,20,25].find(n=>span/n<=(W-L)/48)||25;
 for(let y=Math.ceil(a/step)*step;y<=b;y+=step)s+=`<line class="grid" x1="${X(y)}" x2="${X(y)}" y1="${T}" y2="${H-B}"/><text x="${X(y)}" y="${H-8}" text-anchor="middle">${y}</text>`;
 let g=`<polyline points="${p.map(q=>X(q[0])+","+Y(q[1])).join(" ")}"/>`;
 if(c.dots)g+=p.map(q=>`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="3"/>`).join("");
 if(a<1971&&b>1971)g+=`<line class="mk" x1="${X(1971)}" x2="${X(1971)}" y1="${T}" y2="${H-B}"/>`;
 if(sel&&sel>=a&&sel<=b){const v=c.d()[sel];g+=`<line class="cur" x1="${X(sel)}" x2="${X(sel)}" y1="${T}" y2="${H-B}"/><circle class="pick" cx="${X(sel)}" cy="${Y(v)}" r="5"/>`}
 const id="cp"+c.t+W;
 return `<svg viewBox="0 0 ${W} ${H}" width="100%"><clipPath id="${id}"><rect x="${L}" y="0" width="${W-L-R}" height="${H-B}"/></clipPath>${s}<g clip-path="url(#${id})">${g}</g></svg>`}
function card(k){const c=CH[k],p=series(c),first=p[0],last=p.at(-1);
 return `<div class="card" data-z="${k}" role="button" tabindex="0"><h3>${t(c.t)}</h3><p class="vals">${first[0]} : <b>${money(first[1],c)}</b> → ${last[0]} : <b>${money(last[1],c)}</b></p>${draw(c,first[0],last[0],340,210)}<button class="zb">⤢ ${t("zoom")}</button></div>`}
let Z=null;
function openZ(k){const c=CH[k],p=series(c);Z={c,p,min:p[0][0],max:p.at(-1)[0],sel:p.at(-1)[0]};Z.a=Z.min;Z.b=Z.max;
 const el=document.createElement("div");el.id="zoom";
 el.innerHTML=`<div class="zh"><h3>${t(c.t)}</h3><button data-c="x" aria-label="Close">✕</button></div><p id="zv"></p><div id="zg"></div><div class="zc"><button data-c="out">−</button><button data-c="in">+</button><button data-c="all">${t("all")}</button><button data-c="1971">1971→</button><button data-c="2000">2000→</button></div><p class="note">${t("hint")}</p>`;
 document.body.append(el);document.body.style.overflow="hidden";history.pushState({z:1},"");gestures(el.querySelector("#zg"));paint()}
function closeZ(){const e=document.querySelector("#zoom");if(e){e.remove();document.body.style.overflow="";Z=null}}
function paint(){const g=document.querySelector("#zg");g.innerHTML=draw(Z.c,Z.a,Z.b,g.clientWidth,g.clientHeight,Z.sel);
 document.querySelector("#zv").innerHTML=`<b>${Z.sel}</b> : <b class="big">${money(Z.c.d()[Z.sel],Z.c)}</b>`}
function view(a,span){span=Math.min(Math.max(span,5),Z.max-Z.min);Z.a=Math.min(Math.max(a,Z.min),Z.max-span);Z.b=Z.a+span;paint()}
function gestures(g){const pts=new Map();let start=null,moved=false;
 const frac=x=>{const r=g.getBoundingClientRect();return Math.min(1,Math.max(0,(x-r.left-46)/(r.width-56)))};
 const snap=()=>{const x=[...pts.values()];start={a:Z.a,span:Z.b-Z.a,x:x.reduce((s,v)=>s+v,0)/x.length,d:x.length>1?Math.abs(x[0]-x[1]):0}};
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);if(!pts.size)moved=false;pts.set(e.pointerId,e.clientX);snap()};
 g.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e.clientX);const x=[...pts.values()],mid=x.reduce((s,v)=>s+v,0)/x.length;
  if(Math.abs(mid-start.x)>6||x.length>1)moved=true;if(!moved)return;
  const span=x.length>1&&start.d?Math.min(Math.max(start.span*start.d/Math.max(Math.abs(x[0]-x[1]),10),5),Z.max-Z.min):start.span;
  view(start.a+frac(start.x)*start.span-frac(mid)*span,span)};
 const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size){snap();return}
  if(!moved&&e.type=="pointerup"){const y=Z.a+frac(e.clientX)*(Z.b-Z.a);Z.sel=Z.p.reduce((s,q)=>Math.abs(q[0]-y)<Math.abs(s-y)?q[0]:s,Z.p[0][0]);paint()}};
 g.onpointerup=up;g.onpointercancel=up;
 g.onwheel=e=>{e.preventDefault();const s=Z.b-Z.a,n=s*(e.deltaY>0?1.25:.8),f=frac(e.clientX);view(Z.a+f*s-f*n,n)}}
document.addEventListener("click",e=>{const c=e.target.closest("[data-c]");
 if(c){const k=c.dataset.c,s=Z.b-Z.a,mid=Z.sel>=Z.a&&Z.sel<=Z.b?Z.sel:Z.a+s/2;
  if(k=="x")history.back();else if(k=="in")view(mid-s/4,s/2);else if(k=="out")view(mid-s,s*2);else if(k=="all")view(Z.min,Z.max-Z.min);else view(+k,Z.max-+k);return}
 const z=e.target.closest("[data-z]");if(z)openZ(z.dataset.z)});
addEventListener("popstate",closeZ);
addEventListener("resize",()=>{if(Z)paint()});
