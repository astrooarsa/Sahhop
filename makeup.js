// catch-up: put a small piece of a missed task into a later break
(()=>{
const $=id=>document.getElementById(id);
const toMin=t=>+t.slice(0,2)*60+ +t.slice(3);
const clock=m=>fa(String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0"));
const name=i=>i.el.querySelector("strong").textContent;
const SLOTS=[["09:20",20,"قبل از شیمی"],["16:50",10,"بعد از ریاضی"],["18:20",15,"وقت خودت"]];
const MOVES=["۱۰ اسکوات آرام","۲ دقیقه کشش گردن و شانه","۵ دقیقه راه رفتن","۲۰ ثانیه نگاه به دوردست و ۵ نفس عمیق","۸ شنای سوئدی روی دیوار","کشش پشت و کمر، ۱ دقیقه"];
const box=document.createElement("section");box.className="box";
box.innerHTML='<h2>جبرانی</h2><div id="mlist"></div><button type="button" id="move">خسته‌ام، یک حرکت بده</button><p id="movetext"></p>';
$("ring").closest("section").after(box);
let m=0;$("move").onclick=()=>{$("movetext").textContent="🤸 "+MOVES[m++%MOVES.length]};

function render(){
 const d=new Date(),now=(d.getHours()*60+d.getMinutes()-240+1440)%1440+240; // the day starts at 4 a.m.
 const w=get("code-wake",null),shift=w&&w.day===dayKey()?toMin(w.v)-390:0;
 const used=get("code-used",{}),today=used.day===dayKey()?used.slots:[];
 // missed: the planned end has passed and the task is not complete
 const missed=items.filter(i=>mins[i.t]&&toMin(i.at)+shift+mins[i.t]<=now&&pv(done,i.box.id)<100)
  .map(i=>({i,left:Math.round(mins[i.t]*(1-pv(done,i.box.id)/100))}));
 const root=$("mlist");root.textContent="";
 const say=t=>{const p=document.createElement("p");p.textContent=t;root.append(p)};
 if(!missed.length)return say("چیزی عقب نمانده ✦");
 const free=SLOTS.filter(([t,len])=>!today.includes(t)&&toMin(t)+shift+len>now);
 free.forEach(([t,len,label],k)=>{const x=missed[k%missed.length];if(!x||x.left<=0)return;
  const part=Math.min(len,x.left);x.left-=part;
  const row=document.createElement("div"),text=document.createElement("span"),b=document.createElement("button");
  row.className="chap";text.textContent=clock(toMin(t)+shift)+" · "+label+": "+fa(part)+" دقیقه "+name(x.i);
  b.type="button";b.textContent="انجام شد";
  b.onclick=()=>{put("code-used",{day:dayKey(),slots:[...today,t]});document.dispatchEvent(new CustomEvent("focuslog",{detail:{name:name(x.i),m:part}}));render()};
  row.append(text,b);root.append(row)});
 const rest=missed.reduce((s,x)=>s+x.left,0);
 if(rest>0)say(fa(rest)+" دقیقه در استراحت‌های امروز جا نمی‌شود. استراحتت را پر نکن، فردا جبرانش کن.");
}
const before=draw;draw=()=>{before();render()};
setInterval(render,60000);render();
})();
