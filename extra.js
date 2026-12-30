const LINES=["India: 9:15 ka pehla jhatka dekho, turant koodo mat.","India: expiry ke din premium tez girta bhi hai. Size chhota.","India: ₹1,000 bacha lena bhi kamai hai.","Gold: badi US news ke waqt spread aur jhatke dono bade. Ruk ja.","Gold: sona dheere jama hota hai, account bhi.","Gold: ek level, ek plan. Har wick ke peeche mat bhaag.","Crypto: market 24 ghante khula hai, tumhe nahi rehna.","Crypto: 10x leverage galti ko bhi 10x karta hai.","Crypto: raat 2 baje ka trade aksar neend ka trade hota hai.","Rule pehle, rupaya baad mein.","Jo trade nahi liya, usme loss bhi nahi hua.","Aaj ka kaam account badhana nahi, aadat banana hai."];
$("#line").textContent=LINES[Math.floor(Date.now()/864e5)%LINES.length];
const chart=(price,ema,e,s,label)=>`<svg viewBox="0 0 300 130" width="100%" role="img" aria-label="${label}"><polyline points="${price}" fill="none" stroke="currentColor" stroke-width="3"/><polyline points="${ema}" fill="none" stroke="var(--go)" stroke-width="2" stroke-dasharray="6 4"/><line x1="150" x2="300" y1="${s}" y2="${s}" stroke="var(--stop)" stroke-width="2"/><circle cx="${e[0]}" cy="${e[1]}" r="6" fill="var(--go)"/><text x="${e[0]-22}" y="${e[2]}" fill="currentColor" font-size="13">Entry</text><text x="240" y="${s-5}" fill="var(--stop)" font-size="13">Stop</text></svg>`;
const SETUPS=[
["Buy: uptrend mein pullback","10,110 60,70 100,85 150,40 190,75 215,58 290,15","10,120 100,95 190,77 290,45",[215,58,42],100,"Price EMA ke upar ho, EMA tak wapas aaye, phir hari candle band ho."],
["Sell: downtrend mein pullback","10,20 60,60 100,45 150,90 190,55 215,72 290,115","10,10 100,35 190,53 290,85",[215,72,95],35,"Price EMA ke neeche ho, EMA tak upar aaye, phir laal candle band ho."],
["Buy: breakout ke baad retest","10,100 50,60 90,95 130,60 170,30 205,60 225,45 290,15","10,110 130,85 225,70 290,50",[225,45,30],90,"Resistance toote, wapas us level ko chhue aur wahan se upar band ho."]];
$("#guide").innerHTML=`<h2>Setups</h2><p>Ye seekhne ke namoone hain, live buy ya sell signal nahi. Chart khud dekho.</p>${SETUPS.map(x=>`<article><b>${x[0]}</b>${chart(x[1],x[2],x[3],x[4],x[0])}${x[5]}</article>`).join("")}
<h2>Kitna pakka hai?</h2><div id="score">${["EMA trend meri direction mein hai","Level pehle se mark tha","Candle band hone ka wait kiya","Target stop se kam se kam 2 guna door hai","Mann shaant hai"].map(x=>`<label><input type="checkbox" style="width:auto"> ${x}</label>`).join("")}<p role="status">0/5: trade mat lo.</p></div>
<details><summary>Rules</summary><p>Stop-loss pehle. Risk tay size. Loss mein average nahi. Limit ke baad band.</p></details>
<details><summary>Mindset</summary><p>Ek trade se kuch tay nahi hota. 50 trades dekho. Kaam sahi faisla lena hai, har baar jeetna nahi.</p></details>
<details><summary>Psychology</summary><p>FOMO: move nikal gaya to jaane do. Revenge: loss ke baad 30 minute door. Overconfidence: jeet ke baad size wahi.</p></details>`;
$("#score").onchange=()=>{const n=document.querySelectorAll("#score :checked").length;$("#score p").textContent=n+"/5: "+(n<5?"trade mat lo.":"checklist poori. Phir bhi profit ki guarantee nahi.")};
let rate=0;try{rate=+localStorage.getItem("usdinr")||0}catch(e){}
function total(){
  const c=m=>status(m).cap,p=m=>status(m).pnl,usd=c("gold")+c("crypto"),dp=p("gold")+p("crypto");
  $("#total").textContent=rate?`Overall: ₹${(c("india")+usd*rate).toFixed(0)}\nAaj: ₹${(p("india")+dp*rate).toFixed(0)} ($1 = ₹${rate.toFixed(2)})`:`Overall: ₹${c("india").toFixed(0)} + $${usd.toFixed(2)}`;
}
new MutationObserver(total).observe($("#stats"),{childList:true});
fetch("https://open.er-api.com/v6/latest/USD").then(r=>r.json()).then(j=>{rate=j.rates.INR||rate;try{localStorage.setItem("usdinr",rate)}catch(e){}if($("#stats").innerHTML)total()}).catch(()=>{});
