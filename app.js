const $=s=>document.querySelector(s),KEY="tradeguru";
const DEF={india:{cap:10000,risk:1,max:2,loss:3,target:1000},gold:{cap:100,risk:1,max:2,loss:3,target:10},crypto:{cap:100,risk:1,max:2,loss:3,target:10}};
let S={rules:DEF,trades:[],n:0};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){alert("Storage full hai. Backup lo, phir bina screenshot save karo.");return false}};
const m=()=>$("#mkt").value,R=()=>S.rules[m()],money=v=>(m()=="india"?"₹":"$")+(+v).toFixed(2);
const day=(d=new Date())=>d.toLocaleDateString("en-CA"),all=()=>S.trades.filter(t=>t.m==m()),sum=a=>a.reduce((s,t)=>s+t.pnl,0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
function status(){
  const today=all().filter(t=>t.d==day()),pnl=sum(today),cap=+R().cap+sum(all()),start=cap-pnl;
  let why="";
  if(today.length>=R().max)why="Trade limit poori";
  else if(pnl<=-start*R().loss/100)why="Loss limit hit";
  else if(+R().target&&pnl>=+R().target)why="Target mil gaya";
  return{today,pnl,cap,why};
}
function draw(){
  const s=status();
  $("#signal").className=s.why?"stop":"";
  $("#signal").textContent=s.why?"Day closed: "+s.why:"Sabar se. Sirf apna setup.";
  $("#stats").innerHTML=[["Capital",money(s.cap)],["Aaj ka P&L",money(s.pnl)],["Aaj ke trades",s.today.length+" / "+R().max],["Ek trade ka risk",money(s.cap*R().risk/100)]].map(x=>`<div>${x[0]}<br><b>${x[1]}</b></div>`).join("");
  const q=$("#find").value.toLowerCase(),list=all().filter(t=>t.setup.toLowerCase().includes(q)).reverse();
  $("#list").innerHTML=list.map(t=>`<div class="row"><b>${esc(t.setup)}: ${money(t.pnl)}</b><br>${t.d}, entry ${t.entry}, exit ${t.exit}, plan: ${t.plan}<br>${esc(t.note)}${t.shot?`<img src="${esc(t.shot)}" alt="Trade screenshot">`:""}<br><button data-del="${t.id}">Delete</button></div>`).join("")||"Abhi koi trade nahi. Likho tab se pehla trade jodo.";
  const mo={};all().forEach(t=>mo[t.d.slice(0,7)]=(mo[t.d.slice(0,7)]||0)+t.pnl);
  $("#months").innerHTML=Object.entries(mo).map(([k,v])=>`<p>${k}: <b>${money(v)}</b></p>`).join("");
  for(const k in R())$("#rules")[k].value=R()[k];
}
async function lesson(){
  const n=S.n++;save();
  const [h,b]=LESSONS[n%LESSONS.length],box=$("#lesson");
  box.innerHTML=`<b>${h}</b><p>${b}</p>`;
  try{
    const r=await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(TOPICS[n%TOPICS.length]));
    if(!r.ok)return;
    const j=await r.json();
    box.innerHTML+=`<b>${esc(j.title)}</b><p>${esc(j.extract)}</p><a href="${esc(j.content_urls.desktop.page)}" target="_blank" rel="noopener">Wikipedia par poora padho</a>`;
  }catch(e){}
}
const shrink=f=>new Promise(res=>{if(!f)return res("");const i=new Image();i.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,900/i.width);c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.6))};i.onerror=()=>res("");i.src=URL.createObjectURL(f)});
$("#pre").onsubmit=e=>{
  e.preventDefault();
  const f=Object.fromEntries(new FormData(e.target)),s=status(),stop=[];
  const gap=f.side=="Buy"?f.entry-f.sl:f.sl-f.entry;
  if(s.why)stop.push("Aaj band: "+s.why);
  if(f.mood!="Shaant")stop.push("Mann shaant nahi: "+f.mood);
  if(f.ema!=(f.side=="Buy"?"Upar":"Neeche"))stop.push("EMA trend direction se match nahi karta");
  if(gap<=0)stop.push("Stop-loss galat side par hai");
  $("#verdict").textContent=stop.length?"Ruk ja bhai.\n"+stop.join("\n"):`Checklist pass. Quantity zyada se zyada ${(s.cap*R().risk/100/gap).toFixed(4)} units (lot size aur charges khud check karo).`;
};
$("#trade").onsubmit=async e=>{
  e.preventDefault();
  const el=e.target,f=Object.fromEntries(new FormData(el));
  const over=status().why;
  S.trades.push({...f,shot:await shrink(el.shot.files[0]),pnl:+f.pnl,m:m(),d:day(),id:Date.now()});
  if(!save()){S.trades.pop();return}
  el.reset();draw();
  let msg=over?"Ye trade limit ke baad tha. Likh diya, ye imaandari achhi hai. Ab band karo.":f.plan=="Nahi"?"Plan toota. Profit hua ho tab bhi ye aadat mehngi hai. Wajah note karo.":+f.pnl<0?"Koi baat nahi bhai, plan follow kiya. Recover karne mat bhaag.":"Bahut badhiya, plan follow kiya. Profit market ko wapas mat de.";
  if(status().why)msg+="\nAaj ka din khatam. Ab: "+BREAKS[Math.floor(Math.random()*BREAKS.length)]+".";
  $("#coach").textContent=msg;
};
$("#rules").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));for(const k in f)if(f[k]!=="")R()[k]=+f[k];save();draw()};
$("#list").onclick=e=>{const b=e.target,id=+b.dataset.del;if(!id)return;if(b.textContent=="Delete"){b.textContent="Pakka delete? Dobara dabao";return}S.trades=S.trades.filter(t=>t.id!=id);save();draw()};
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,nav button").forEach(x=>x.classList.remove("on"));b.classList.add("on");$("#"+b.dataset.t).classList.add("on");draw()});
$("#backup").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));a.download="tradeguru-backup.json";a.click()};
$("#restore").onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.rules||!Array.isArray(j.trades))throw 0;S=j;save();draw()}catch(x){alert("Ye sahi backup file nahi hai.")}};
$("#mkt").onchange=()=>{$("#verdict").textContent=$("#coach").textContent="";draw()};
$("#find").oninput=draw;$("#next").onclick=lesson;
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
draw();lesson();
