const T={en:{title:"A History of Money",sub:"From coins to fiat money",tl:"Timeline",ch:"Charts",ca:"Calculator",qz:"Quiz",gl:"Glossary",all:"All",g:"Gold",f:"Fiat / paper",b:"Banks",live:"Gold today",off:"Live price unavailable offline",fiat:"When did fiat money start?",fiatT:"There is no single date. China used unbacked paper in the 13th century, the US used it temporarily in 1862, and the dollar lost its last official link to gold in 1971.",today:"On this day in 1913, the Federal Reserve Act was signed.",c1:"Gold price, $ per ounce (log scale)",c2:"What $1 of 1913 is still worth",c3:"US money supply M2, $ billions (log scale)",n:"2026 figures are partial or estimated. Sources: Minneapolis Fed (CPI), meltvalue.com (gold), FRED (M2, January values).",amt:"Amount in $",from:"From",to:"To",res:"has the buying power of",oz:"Ounces of gold it bought",score:"Score",again:"Try again",tap:"Tap a point on the chart"},
fr:{title:"Histoire de la monnaie",sub:"Des pièces à la monnaie fiduciaire",tl:"Chronologie",ch:"Graphiques",ca:"Calculateur",qz:"Quiz",gl:"Glossaire",all:"Tout",g:"Or",f:"Fiduciaire / papier",b:"Banques",live:"L'or aujourd'hui",off:"Cours en direct indisponible hors ligne",fiat:"Quand a commencé la monnaie fiduciaire ?",fiatT:"Il n'y a pas de date unique. La Chine a utilisé du papier sans couverture au XIIIe siècle, les États-Unis provisoirement en 1862, et le dollar a perdu son dernier lien officiel avec l'or en 1971.",today:"Ce jour-là en 1913, la loi créant la Réserve fédérale était signée.",c1:"Prix de l'or, $ l'once (échelle log)",c2:"Ce que vaut encore 1 $ de 1913",c3:"Masse monétaire M2 des États-Unis, milliards de $ (échelle log)",n:"Les chiffres 2026 sont partiels ou estimés. Sources : Fed de Minneapolis (prix), meltvalue.com (or), FRED (M2, valeurs de janvier).",amt:"Montant en $",from:"De",to:"Vers",res:"a le même pouvoir d'achat que",oz:"Onces d'or achetables",score:"Score",again:"Recommencer",tap:"Touchez la courbe"}};
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let lang=store("lang")||((navigator.language||"").startsWith("fr")?"fr":"en"),tab="tl",filter="all",qi=0,score=0,live=null,calc={a:100,f:1913,t:2026};
const $=s=>document.querySelector(s),t=k=>T[lang][k],num=(v,d=0)=>v.toLocaleString(lang,{maximumFractionDigits:d,minimumFractionDigits:d});
function chart(data,log,dec){
 const ys=Object.keys(data).map(Number),vs=ys.map(y=>data[y]),W=340,H=170,f=v=>log?Math.log(v):v;
 const lo=log?f(Math.min(...vs)):0,hi=f(Math.max(...vs)),x=y=>8+(y-ys[0])/(ys.at(-1)-ys[0])*(W-16),Y=v=>H-20-(f(v)-lo)/(hi-lo)*(H-40);
 const pts=ys.map(y=>x(y)+","+Y(data[y])).join(" ");
 const mark=ys[0]<1971?`<line x1="${x(1971)}" x2="${x(1971)}" y1="14" y2="${H-20}" class="mk"/><text x="${x(1971)+3}" y="22">1971</text>`:"";
 return `<svg viewBox="0 0 ${W} ${H}" data-s="${encodeURIComponent(JSON.stringify(data))}" data-d="${dec}">${mark}<polyline points="${pts}"/><text x="8" y="${H-5}">${ys[0]}</text><text x="${W-8}" y="${H-5}" text-anchor="end">${ys.at(-1)}</text><text x="8" y="10">max ${num(Math.max(...vs),dec)}</text></svg><p class="tip">${t("tap")}</p>`;
}
const views={
 tl(){const today=new Date(),d=today.getMonth()==11&&today.getDate()==23;
  return (d?`<div class="card hl">${t("today")}</div>`:"")+`<div class="card"><h3>${t("fiat")}</h3><p>${t("fiatT")}</p></div><div class="chips">${["all","g","f","b"].map(k=>`<button data-fl="${k}" class="${filter==k?"on":""}">${t(k)}</button>`).join("")}</div><ol>${EVENTS.filter(e=>filter=="all"||e[1]==filter).map(e=>`<li class="${e[1]}"><details><summary><b>${lang=="fr"?e[0].replace("c. 600 BC","v. 600 av. J.-C."):e[0]}</b> ${e[lang=="fr"?3:2]}</summary><p>${e[lang=="fr"?5:4]}</p></details></li>`).join("")}</ol>`},
 ch(){const pp={};for(const y in CPI)pp[y]=CPI[1913]/CPI[y];
  return [["c1",GOLD,1,0],["c2",pp,0,2],["c3",M2,1,0]].map(([k,d,l,dc])=>`<div class="card"><h3>${t(k)}</h3>${chart(d,l,dc)}</div>`).join("")+`<p class="note">${t("n")}</p>`},
 ca(){const opt=s=>Object.keys(CPI).map(y=>`<option ${y==s?"selected":""}>${y}</option>`).join("");
  return `<div class="card"><label>${t("amt")}<input id="a" type="number" inputmode="decimal" value="${calc.a}"></label><label>${t("from")}<select id="f">${opt(calc.f)}</select></label><label>${t("to")}<select id="t">${opt(calc.t)}</select></label><div id="out"></div></div><p class="note">${t("n")}</p>`},
 qz(){const q=QUIZ[lang];if(qi>=q.length)return `<div class="card"><h3>${t("score")} : ${score} / ${q.length}</h3><button id="re">${t("again")}</button></div>`;
  return `<div class="card"><p>${qi+1} / ${q.length}</p><h3>${q[qi][0]}</h3>${q[qi][1].map((a,i)=>`<button class="ans" data-a="${i}">${a}</button>`).join("")}</div>`},
 gl(){return GLOSS.map(g=>`<div class="card"><h3>${g[lang=="fr"?1:0]}</h3><p>${g[lang=="fr"?3:2]}</p></div>`).join("")}
};
function output(){calc={a:+$("#a").value||0,f:+$("#f").value,t:+$("#t").value};const r=calc.a*CPI[calc.t]/CPI[calc.f];
 $("#out").innerHTML=`<p>$${num(calc.a,2)} (${calc.f}) ${t("res")}</p><p class="big">$${num(r,2)} (${calc.t})</p><p>${t("oz")} : ${num(calc.a/GOLD[calc.f],3)} (${calc.f}) → ${num(r/GOLD[calc.t],3)} (${calc.t})</p>`}
function gold(){$("#live").innerHTML=live?`${t("live")} : <b>$${num(live,0)}</b> / oz · <a href="https://xaus.com" target="_blank" rel="noopener">xaus.com</a>`:t("off")}
function render(){document.documentElement.lang=lang;document.title=t("title");$("h1").textContent=t("title");$("#sub").textContent=t("sub");$("#lg").textContent=lang=="en"?"FR":"EN";
 $("main").innerHTML=views[tab]();document.querySelectorAll("nav button").forEach(b=>{b.textContent=t(b.dataset.t);b.className=b.dataset.t==tab?"on":""});if(tab=="ca")output();gold()}
document.addEventListener("click",e=>{const b=e.target.closest("button"),s=e.target.closest("svg");
 if(s){const d=JSON.parse(decodeURIComponent(s.dataset.s)),ys=Object.keys(d).map(Number),r=s.getBoundingClientRect(),p=((e.clientX-r.left)/r.width*340-8)/324,w=ys[0]+p*(ys.at(-1)-ys[0]),y=ys.reduce((a,c)=>Math.abs(c-w)<Math.abs(a-w)?c:a);s.nextElementSibling.textContent=`${y} : ${num(d[y],+s.dataset.d)}`;return}
 if(!b)return;
 if(b.id=="lg"){lang=lang=="en"?"fr":"en";store("lang",lang)}else if(b.dataset.t){tab=b.dataset.t;scrollTo(0,0)}else if(b.dataset.fl)filter=b.dataset.fl;else if(b.id=="re"){qi=0;score=0}
 else if(b.dataset.a){const right=QUIZ[lang][qi][2];if(+b.dataset.a==right)score++;document.querySelectorAll(".ans").forEach((x,i)=>{x.disabled=true;if(i==right)x.classList.add("ok");else if(x==b)x.classList.add("no")});setTimeout(()=>{qi++;if(tab=="qz")render()},1100);return}
 render()});
document.addEventListener("input",e=>{if(tab=="ca")output()});
render();
fetch("https://xaus.com/api/v1/spot").then(r=>r.json()).then(j=>{live=j.spot_usd_oz||j.xau.price;gold()}).catch(()=>{});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
