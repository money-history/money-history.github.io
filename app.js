const T={en:{title:"A History of Money",sub:"From coins to fiat money",tl:"Timeline",ch:"Charts",ca:"Calculator",qz:"Quiz",gl:"Glossary",all:"All",g:"Gold",f:"Fiat / paper",b:"Banks",live:"Gold today",off:"Live price unavailable offline",fiat:"When did fiat money start?",fiatT:"There is no single date. China used unbacked paper in the 13th century, the US used it temporarily in 1862, and the dollar lost its last official link to gold in 1971.",today:"On this day in 1913, the Federal Reserve Act was signed.",c1:"Gold price, $ per ounce",c2:"What $1 of 1913 is still worth",c3:"US money supply M2, $ billions",n:"2026 figures are partial or estimated. Sources: Minneapolis Fed (CPI), meltvalue.com (gold), FRED (M2, January values).",amt:"Amount in $",from:"From",to:"To",res:"has the buying power of",oz:"Ounces of gold it bought",score:"Score",again:"Try again",zoom:"Zoom",hint:"Tap to read a value. Pinch to zoom, drag to move."},
fr:{title:"Histoire de la monnaie",sub:"Des pièces à la monnaie fiduciaire",tl:"Chronologie",ch:"Graphiques",ca:"Calculateur",qz:"Quiz",gl:"Glossaire",all:"Tout",g:"Or",f:"Fiduciaire / papier",b:"Banques",live:"L'or aujourd'hui",off:"Cours en direct indisponible hors ligne",fiat:"Quand a commencé la monnaie fiduciaire ?",fiatT:"Il n'y a pas de date unique. La Chine a utilisé du papier sans couverture au XIIIe siècle, les États-Unis provisoirement en 1862, et le dollar a perdu son dernier lien officiel avec l'or en 1971.",today:"Ce jour-là en 1913, la loi créant la Réserve fédérale était signée.",c1:"Prix de l'or, $ l'once",c2:"Ce que vaut encore 1 $ de 1913",c3:"Masse monétaire M2 des États-Unis, milliards de $",n:"Les chiffres 2026 sont partiels ou estimés. Sources : Fed de Minneapolis (prix), meltvalue.com (or), FRED (M2, valeurs de janvier).",amt:"Montant en $",from:"De",to:"Vers",res:"a le même pouvoir d'achat que",oz:"Onces d'or achetables",score:"Score",again:"Recommencer",zoom:"Agrandir",hint:"Touchez pour lire une valeur. Pincez pour zoomer, glissez pour déplacer."}};
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let lang=store("lang")||((navigator.language||"").startsWith("fr")?"fr":"en"),tab="tl",filter="all",qi=0,score=0,live=null,calc={a:100,f:1913,t:2026};
const $=s=>document.querySelector(s),t=k=>T[lang][k],num=(v,d=0)=>v.toLocaleString(lang,{maximumFractionDigits:d,minimumFractionDigits:d});
const views={
 tl(){const today=new Date(),d=today.getMonth()==11&&today.getDate()==23;
  return (d?`<div class="card hl">${t("today")}</div>`:"")+`<div class="card"><h3>${t("fiat")}</h3><p>${t("fiatT")}</p></div><div class="chips">${["all","g","f","b"].map(k=>`<button data-fl="${k}" class="${filter==k?"on":""}">${t(k)}</button>`).join("")}</div><ol>${EVENTS.filter(e=>filter=="all"||e[1]==filter).map(e=>`<li class="${e[1]}"><details><summary><b>${lang=="fr"?e[0].replace("c. 600 BC","v. 600 av. J.-C."):e[0]}</b> ${e[lang=="fr"?3:2]}</summary><p>${e[lang=="fr"?5:4]}</p></details></li>`).join("")}</ol>`},
 ch(){return ["gold","usd","m2"].map(card).join("")+`<p class="note">${t("n")}</p>`},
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
document.addEventListener("click",e=>{const b=e.target.closest("button");
 if(!b||b.classList.contains("zb")||b.dataset.c)return;
 if(b.id=="lg"){lang=lang=="en"?"fr":"en";store("lang",lang)}else if(b.dataset.t){tab=b.dataset.t;scrollTo(0,0)}else if(b.dataset.fl)filter=b.dataset.fl;else if(b.id=="re"){qi=0;score=0}
 else if(b.dataset.a){const right=QUIZ[lang][qi][2];if(+b.dataset.a==right)score++;document.querySelectorAll(".ans").forEach((x,i)=>{x.disabled=true;if(i==right)x.classList.add("ok");else if(x==b)x.classList.add("no")});setTimeout(()=>{qi++;if(tab=="qz")render()},1100);return}
 render()});
document.addEventListener("input",e=>{if(tab=="ca")output()});
render();
fetch("https://xaus.com/api/v1/spot").then(r=>r.json()).then(j=>{live=j.spot_usd_oz||j.xau.price;gold()}).catch(()=>{});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
