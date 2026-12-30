const $=s=>document.querySelector(s),KEY="tradeguru";
const N={india:"India",gold:"Gold",crypto:"Crypto"},C=m=>m=="india"?"₹":"$";
let S={rules:{india:{cap:10000,risk:1,max:2,loss:3,target:1000},gold:{cap:100,risk:1,max:2,loss:3,target:10},crypto:{cap:100,risk:1,max:2,loss:3,target:10}},trades:[],n:0},D=[];
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open(KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore("s");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const idb=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction("s",mode),q=fn(t.objectStore("s"));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const save=async()=>{try{await idb("readwrite",o=>o.put(S,"state"));return true}catch(e){$("#msg").textContent="Save nahi hua. Phone ki storage check karo.";return false}};
const day=()=>new Date().toLocaleDateString("en-CA"),sum=a=>a.reduce((s,t)=>s+t.pnl,0),money=(m,v)=>C(m)+(+v).toFixed(2);
const esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
function status(m){
  const r=S.rules[m],all=S.trades.filter(t=>t.m==m),today=all.filter(t=>t.d==day()),pnl=sum(today),cap=+r.cap+sum(all);
  const why=today.length>=r.max?"trade limit poori":pnl<=-(cap-pnl)*r.loss/100?"loss limit hit":+r.target&&pnl>=r.target?"target mil gaya":"";
  return{today,pnl,cap,why};
}
function convince(m){
  const s=status(m),risk=s.cap*S.rules[m].risk/100;
  return `RUK JA BHAI: ${N[m]} mein ${s.why}.\nAaj ka P&L ${money(m,s.pnl)}, capital ${money(m,s.cap)}.\nEk aur trade galat gaya to kam se kam ${money(m,risk)} aur ja sakta hai. ${s.pnl>0?"Jo kamaya hai use bacha.":"Loss aaj wapas lena zaroori nahi."}\nChart band kar. Kal fresh dimaag se.`;
}
function story(){
  const t=S.trades.filter(t=>t.d==day()),last=t[t.length-1],k=!last?"flat":last.pnl<0?"loss":"win";
  const i=(Math.floor(Date.now()/864e5)+S.n)%STORY[k].length;
  $("#story").textContent=(last?`Pichla trade: ${money(last.m,last.pnl)} (${N[last.m]})\n\n`:"")+STORY[k][i];
}
function draw(){
  const ms=Object.keys(N),closed=ms.filter(m=>status(m).why);
  $("#signal").className=closed.length?"stop":"";
  $("#signal").textContent=closed.length?closed.map(m=>N[m]+": "+status(m).why).join(", ")+". Aaj band.":"Sabar se. Sirf apna setup.";
  $("#stats").innerHTML=ms.map(m=>{const s=status(m);return`<div><b>${N[m]}</b><br>${money(m,s.cap)}<br>Aaj ${money(m,s.pnl)}, ${s.today.length}/${S.rules[m].max}</div>`}).join("");
  $("#list").innerHTML=[...S.trades].reverse().map(t=>`<div class="row"><b>${N[t.m]}: ${money(t.m,t.pnl)}</b><br>${t.d} ${esc(t.note||t.setup||"")}<br>${(t.shots||[t.shot]).filter(Boolean).map(x=>`<img src="${esc(x)}" alt="Screenshot">`).join("")}<br><button data-del="${t.id}">Delete</button></div>`).join("")||"Abhi koi trade nahi. Trade mein screenshot daalo.";
  story();
}
const LABEL={cap:"Capital",risk:"Risk %",max:"Max trades",loss:"Max loss %",target:"Rukne wala profit"};
$("#rules").onchange=e=>{const{m,k}=e.target.dataset;if(e.target.value==="")return;S.rules[m][k]=+e.target.value;save();draw()};
const shrink=f=>new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,700/i.width);c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.55))};i.onerror=()=>res("");i.src=URL.createObjectURL(f)});
function market(t){return /xau|gold/i.test(t)?"gold":/usdt|btc|eth|crypto/i.test(t)?"crypto":/nifty|sensex|nse|bse|₹|\b(ce|pe)\b/i.test(t)?"india":""}
function findPnl(t){
  const L=t.replace(/[−–—]/g,"-").split("\n"),num=/([+-])?\s?[₹$]?\s?(\d[\d,]*(?:\.\d+)?)(?![\d.,]*\s?%)/;
  for(let i=0;i<L.length;i++){
    const h=L[i].match(/p\s?&\s?l|pnl|profit|loss|reali[sz]ed/i);if(!h)continue;
    const x=L[i].slice(h.index+h[0].length).match(num)||(L[i+1]||"").match(num);
    if(x){const neg=x[1]=="-"||(!x[1]&&/loss/i.test(L[i])&&!/profit|p\s?&\s?l/i.test(L[i]));return(neg?-1:1)*+x[2].replace(/,/g,"")}
  }
  return "";
}
let ocr;
const load=()=>ocr||(ocr=new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";s.onload=ok;s.onerror=()=>{ocr=null;no()};document.head.append(s)}));
async function read(f){try{await load();return(await Tesseract.recognize(f,"eng")).data.text}catch(e){return""}}
function cards(){
  $("#drafts").innerHTML=D.map((d,i)=>`<form class="row" data-i="${i}">${d.shots.map(x=>`<img src="${x}" alt="Screenshot">`).join("")}<label>Market<select name="m" required><option value="">Chuno</option>${Object.keys(N).map(m=>`<option value="${m}" ${d.m==m?"selected":""}>${N[m]}</option>`).join("")}</select></label><label>Profit ya loss (loss mein - lagao)<input name="pnl" type="number" step="any" required value="${d.pnl}"></label><label>Note<input name="note"></label><button>Sahi hai, save karo</button></form>`).join("");
}
$("#shots").onchange=async e=>{
  const files=[...e.target.files],one=$("#one").checked;e.target.value="";
  for(let i=0;i<files.length;i++){
    $("#msg").textContent=`Photo ${i+1}/${files.length} padh raha hoon...`;
    const t=await read(files[i]),img=await shrink(files[i]);if(!img)continue;
    const d={shots:[img],m:market(t),pnl:findPnl(t)};
    if(one&&i&&D.length){const p=D[D.length-1];p.shots.push(img);p.m=p.m||d.m;if(p.pnl==="")p.pnl=d.pnl}else D.push(d);
    cards();
  }
  $("#msg").textContent="Ho gaya. Har number check karo, phir save karo. Khaali ho to khud likho.";
};
$("#drafts").onsubmit=async e=>{
  e.preventDefault();
  const i=+e.target.dataset.i,f=Object.fromEntries(new FormData(e.target)),over=status(f.m).why;
  S.trades.push({m:f.m,pnl:+f.pnl,note:f.note,shots:D[i].shots,d:day(),id:Date.now()});
  if(!await save()){S.trades.pop();return}
  D.splice(i,1);cards();draw();
  $("#msg").textContent=`Naya ${N[f.m]} capital: ${money(f.m,status(f.m).cap)}\n`+(status(f.m).why?convince(f.m):+f.pnl<0?"Loss hua, koi baat nahi. Recover karne mat bhaag.":"Profit mubarak. Ise wapas mat de.")+"\n\n"+$("#story").textContent;
};
$("#pre").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),w=status(f.m).why;
  $("#verdict").textContent=w?convince(f.m):f.mood!="Shaant"?"Ruk ja: mann shaant nahi.":f.ema=="Haan"&&f.sl=="Haan"?"Checklist pass. Risk "+money(f.m,status(f.m).cap*S.rules[f.m].risk/100)+" se zyada nahi.":"Ruk ja: trend ya stop-loss clear nahi."};
$("#list").onclick=e=>{const b=e.target,id=+b.dataset.del;if(!id)return;if(b.textContent=="Delete"){b.textContent="Pakka? Dobara dabao";return}S.trades=S.trades.filter(t=>t.id!=id);save();draw()};
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,nav button").forEach(x=>x.classList.remove("on"));b.classList.add("on");$("#"+b.dataset.t).classList.add("on")});
$("#next").onclick=()=>{S.n++;save();story()};
$("#backup").onclick=()=>{if(window.Android){alert(Android.save(JSON.stringify(S))?"Backup Download folder mein save ho gaya.":"Backup save nahi hua.");return}const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));a.download="tradeguru-backup.json";a.click()};
$("#restore").onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.rules||!Array.isArray(j.trades))throw 0;S=j;if(await save())location.reload()}catch(x){alert("Ye sahi backup file nahi hai.")}};
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
(async()=>{
  try{const x=await idb("readonly",o=>o.get("state"))||JSON.parse(localStorage.getItem(KEY));if(x)Object.assign(S,x)}
  catch(e){$("#signal").textContent="Data load nahi hua. App band karke dobara kholo.";return}
  $("#rules").innerHTML=Object.keys(N).map(m=>`<details><summary>${N[m]}</summary>${Object.keys(LABEL).map(k=>`<label>${LABEL[k]}<input type="number" step="any" min="0" data-m="${m}" data-k="${k}" value="${S.rules[m][k]}"></label>`).join("")}</details>`).join("");
  draw();
})();
