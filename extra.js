// now card, mood journal, delay reasons, habits, flashcards, year map, radar, report image
(()=>{
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const card=(title,html)=>{const s=make("section","box");s.innerHTML="<h2>"+title+"</h2>"+(html||"");return s};
const btn=(text,fn,cls)=>{const b=make("button",cls,text);b.type="button";b.onclick=fn;return b};
const dk=(a=0)=>{const d=new Date(Date.now()-4*36e5-a*864e5);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const toMin=t=>+t.slice(0,2)*60+ +t.slice(3),name=i=>i.el.querySelector("strong").textContent;
const ratioOf=a=>{const o=get("code:"+dk(a),{});return items.reduce((s,i)=>s+pv(o,i.box.id)/100,0)/items.length};
const two=n=>String(n).padStart(2,"0");

/* ---------- now card: live clock and countdown of the running block ---------- */
const now=card("همین الان",'<div id="clock"></div><p id="nowname"></p><div class="bar"><i id="nowbar"></i></div><p id="nowleft"></p><div class="row2" id="nowbtns"></div>');
let current=null;
now.querySelector("#nowbtns").append(
 btn("▶ فقط ۵ دقیقه شروع کن",()=>{if(current)focusOn(name(current),Date.now()+3e5)}),
 btn("تمرکز کامل",()=>{if(current)focusOn(name(current),Date.now()+(mins[current.t]||20)*6e4)}));
function tick(){
 const d=new Date(),m=d.getHours()*60+d.getMinutes()+d.getSeconds()/60;
 const w=get("code-wake",null),shift=w&&w.day===dk(0)?toMin(w.v)-390:0;
 $("clock").textContent=fa(two(d.getHours())+":"+two(d.getMinutes())+":"+two(d.getSeconds()));
 let k=-1;items.forEach((i,n)=>{if(m>=toMin(i.at)+shift)k=n});
 current=k<0?items.at(-1):items[k];
 const start=toMin(current.at)+shift,next=items[k+1],end=next?toMin(next.at)+shift:start+450;
 const len=mins[current.t]?Math.min(mins[current.t],end-start):end-start,resting=m>=start+len&&next;
 $("nowname").textContent=resting?"استراحت ☕ بعدی: "+name(next):name(current);
 const from=resting?start+len:start,to=resting?end:start+len,left=Math.max(0,Math.round((to-m)*60));
 $("nowbar").style.width=Math.max(0,Math.min(100,(m-from)/(to-from||1)*100))+"%";
 $("nowleft").textContent=k<0?"هنوز روز شروع نشده.":fa(Math.floor(left/60)+":"+two(left%60))+" دقیقه مانده";
}

/* ---------- mood, energy and journal ---------- */
const journal=card("حال و روزنوشت",'<p>حالت</p><div class="row2" id="mood"></div><p>انرژی</p><div class="row2" id="energy"></div><textarea id="jtext" rows="4" placeholder="امروز چه چیزی خوب بود؟ فردا چه کنم؟" aria-label="روزنوشت"></textarea><p id="jinfo"></p>');
const jget=()=>get("code-journal",{}),jset=(k,v)=>{const j=jget();j[dk(0)]={...j[dk(0)],[k]:v};put("code-journal",j);jdraw()};
function jdraw(){const j=jget(),t=j[dk(0)]||{};
 [["mood",["😞","😕","😐","🙂","😄"]],["energy",["۱","۲","۳","۴","۵"]]].forEach(([k,list])=>{const root=journal.querySelector("#"+k);root.textContent="";
  list.forEach((l,n)=>root.append(btn(l,()=>jset(k,n+1),t[k]===n+1?"on":"")))});
 if(document.activeElement?.id!=="jtext")journal.querySelector("#jtext").value=t.text||"";
 const rows=Object.entries(j).filter(([,v])=>v.energy),hi=[],lo=[];
 rows.forEach(([day,v])=>{const o=get("code:"+day,{}),r=items.reduce((s,i)=>s+pv(o,i.box.id),0)/items.length;(v.energy>=4?hi:v.energy<=2?lo:[]).push(r)});
 const avg=a=>fa(Math.round(a.reduce((x,y)=>x+y,0)/a.length));
 journal.querySelector("#jinfo").textContent=hi.length&&lo.length?"روزهای پرانرژی "+avg(hi)+"٪ و روزهای کم‌انرژی "+avg(lo)+"٪ برنامه را انجام داده‌ای.":"چند روز ثبت کن تا اثر انرژی روی کارت را ببینی."}

/* ---------- why did I fall behind? ---------- */
const REASONS={"گوشی":"گوشی را ببر اتاق دیگر و با همان تایمر ۵ دقیقه‌ای شروع کن.","خستگی":"امشب زودتر بخواب و فردا درس سخت را صبح بگذار.","دیر بیدار شدم":"ساعت بیداری امروز را در «ابزار» تنظیم کن تا برنامه جابه‌جا شود.","سخت بود":"فقط یک مثال حل‌شده را بخوان. شروع کوچک کافی است.","بی‌حوصلگی":"۵ دقیقه شروع کن؛ اگر باز نخواستی، استراحت کن.","کار پیش آمد":"یک پارت را به استراحت بعدی ببر، نه همه را."};
const why=card("چرا عقب افتادم؟",'<div class="row2 wrap" id="reasons"></div><p id="advice"></p><div id="rstat"></div>');
Object.keys(REASONS).forEach(r=>why.querySelector("#reasons").append(btn(r,()=>{put("code-reasons",[...get("code-reasons",[]),{r,d:dk(0),h:new Date().getHours()}]);why.querySelector("#advice").textContent=REASONS[r];rdraw()})));
function rdraw(){const l=get("code-reasons",[]),c={};l.forEach(x=>c[x.r]=(c[x.r]||0)+1);const top=Object.entries(c).sort((a,b)=>b[1]-a[1]),root=why.querySelector("#rstat");root.textContent="";
 top.forEach(([r,n])=>{const bar=make("div","bar"),i=make("i");i.style.width=n/top[0][1]*100+"%";bar.append(i);root.append(make("p",null,r+": "+fa(n)+" بار"),bar)});
 if(l.length)root.append(btn("پاک کردن آخرین",()=>{put("code-reasons",l.slice(0,-1));rdraw()}))}

/* ---------- habits ---------- */
const habits=card("عادت‌ها",'<form id="hf"><input id="hname" placeholder="عادت تازه، مثلا ۱۰ صفحه کتاب" aria-label="عادت" maxlength="30" required><button>افزودن</button></form><div id="hlist"></div>');
function hdraw(){const list=get("code-habits",[]),root=habits.querySelector("#hlist");root.textContent="";
 list.forEach((h,n)=>{let streak=0;for(let a=h.days.includes(dk(0))?0:1;h.days.includes(dk(a));a++)streak++;
  const box=make("div","habit");box.append(make("b",null,h.n+" · 🔥 "+fa(streak)));
  const row=make("div","dots");for(let a=13;a>=0;a--){const day=dk(a),on=h.days.includes(day);
   const dot=btn("",()=>{h.days=on?h.days.filter(x=>x!==day):[...h.days,day];list[n]=h;put("code-habits",list);hdraw()},on?"on":"");
   dot.setAttribute("aria-label",h.n+" "+fa(a)+" روز پیش");row.append(dot)}
  box.append(row,btn("حذف عادت",()=>{if(confirm("حذف شود؟")){list.splice(n,1);put("code-habits",list);hdraw()}}));root.append(box)})}
habits.querySelector("#hf").onsubmit=e=>{e.preventDefault();const i=habits.querySelector("#hname"),n=i.value.trim();if(!n)return;put("code-habits",[...get("code-habits",[]),{n,days:[]}]);i.value="";hdraw()};

/* ---------- flashcards with Leitner boxes ---------- */
const flash=card("فلش‌کارت (جعبه لایتنر)",'<form id="ff"><input id="fq" placeholder="روی کارت: سؤال یا لغت" aria-label="سؤال" required><input id="fans" placeholder="پشت کارت: جواب" aria-label="جواب" required><button>ساخت کارت</button></form><div id="stage"></div>');
const GAP=[0,1,3,7,14,30],cards=()=>get("code-cards",[]);
function fdraw(){const all=cards(),due=all.filter(c=>c.due<=Date.now()),root=flash.querySelector("#stage");root.textContent="";
 root.append(make("p",null,fa(all.length)+" کارت · "+fa(due.length)+" کارت برای امروز"));
 if(!due.length)return;const c=due[0],face=btn(c.q,()=>{const back=face.classList.toggle("back");face.textContent=back?c.a:c.q},"flip");
 const grade=ok=>{const list=cards(),x=list.find(z=>z.id===c.id);x.box=ok?Math.min(5,x.box+1):1;x.due=Date.now()+(ok?GAP[x.box]*864e5-36e5:0);
  if(!ok){list.splice(list.indexOf(x),1);list.push(x)}put("code-cards",list);fdraw()};
 const row=make("div","row2");row.append(btn("بلد بودم",()=>grade(true)),btn("بلد نبودم",()=>grade(false)),btn("حذف",()=>{put("code-cards",cards().filter(z=>z.id!==c.id));fdraw()}));
 root.append(face,row)}
flash.querySelector("#ff").onsubmit=e=>{e.preventDefault();const q=flash.querySelector("#fq"),a=flash.querySelector("#fans");if(!q.value.trim()||!a.value.trim())return;
 put("code-cards",[...cards(),{id:Date.now(),q:q.value.trim(),a:a.value.trim(),box:0,due:0}]);q.value=a.value="";fdraw()};

/* ---------- year map and radar chart ---------- */
const year=card("نقشه‌ی یک سال",'<div id="yearmap"></div><p>هر مربع یک روز است. روشن‌تر یعنی کار بیشتر.</p>');
const radar=card("تعادل درس‌ها، ۷ روز",'<div id="radar"></div>');
function charts(){
 year.querySelector("#yearmap").innerHTML=Array.from({length:364},(_,k)=>"<i style='opacity:"+(.1+ratioOf(363-k)*.9).toFixed(2)+"'></i>").join("");
 const sub={};for(let a=0;a<7;a++){const o=get("code:"+dk(a),{});items.forEach(i=>{if(!mins[i.t]||i.t==="17:15")return;const s=name(i).replace(/ [۱۲۳]$/,"");sub[s]=sub[s]||[0,0];sub[s][0]+=pv(o,i.box.id)/100*mins[i.t];sub[s][1]+=mins[i.t]})}
 const list=Object.entries(sub),n=list.length;if(n<3)return;
 const pt=(k,r)=>[160+Math.sin(k/n*6.283)*r,120-Math.cos(k/n*6.283)*r].map(v=>v.toFixed(1)).join(",");
 let svg="<svg viewBox='0 0 320 250' width='100%'>";
 for(let g=1;g<=4;g++)svg+="<polygon points='"+list.map((_,k)=>pt(k,g*22)).join(" ")+"' fill='none' stroke='#fff' stroke-opacity='.2'/>";
 svg+="<polygon points='"+list.map(([,v],k)=>pt(k,88*v[0]/v[1])).join(" ")+"' fill='#fff' fill-opacity='.35' stroke='#fff' stroke-width='2'/>";
 list.forEach(([s],k)=>{const[x,y]=pt(k,110).split(",");svg+="<text x='"+x+"' y='"+y+"' fill='#fff' font-size='10' text-anchor='middle'>"+s.replace(/[<&]/g,"")+"</text>"});
 radar.querySelector("#radar").innerHTML=svg+"</svg>"}

/* ---------- report image to save or share ---------- */
const report=card("کارت گزارش امروز",'<canvas id="rcard" width="1080" height="1350"></canvas><div class="row2" id="rbtns"></div>');
function paint(){const c=report.querySelector("#rcard"),g=c.getContext("2d"),p=items.reduce((s,i)=>s+pv(done,i.box.id),0)/items.length;
 g.fillStyle="#000";g.fillRect(0,0,1080,1350);g.strokeStyle="#fff";g.lineWidth=6;g.strokeRect(40,40,1000,1270);
 g.fillStyle="#fff";g.textAlign="center";g.direction="rtl";g.font="bold 80px Vazirmatn,Tahoma";g.fillText("کُدِ روزانه",540,180);
 g.font="40px Vazirmatn,Tahoma";g.fillText(new Intl.DateTimeFormat("fa-IR",{dateStyle:"full"}).format(new Date(Date.now()-4*36e5)),540,250);
 g.lineWidth=34;g.strokeStyle="#333";g.beginPath();g.arc(540,530,200,0,6.284);g.stroke();g.strokeStyle="#fff";g.beginPath();g.arc(540,530,200,-1.571,-1.571+p/100*6.283);g.stroke();
 g.font="bold 110px Vazirmatn,Tahoma";g.fillText(fa(Math.round(p))+"٪",540,568);
 g.font="34px Vazirmatn,Tahoma";items.filter(i=>mins[i.t]).forEach((i,k)=>{const y=820+k*46;g.textAlign="right";g.fillStyle="#fff";g.fillText(name(i),980,y);
  g.fillStyle="#333";g.fillRect(100,y-24,520,20);g.fillStyle="#fff";g.fillRect(620-520*pv(done,i.box.id)/100,y-24,520*pv(done,i.box.id)/100,20)})}
report.querySelector("#rbtns").append(btn("دانلود عکس",()=>{paint();const a=make("a");a.download="report.png";a.href=report.querySelector("#rcard").toDataURL();a.click()}));
if(navigator.share)report.querySelector("#rbtns").append(btn("اشتراک‌گذاری",()=>{paint();report.querySelector("#rcard").toBlob(b=>{const f=new File([b],"report.png",{type:"image/png"});if(navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).catch(()=>{})})}));

/* ---------- a new page in the bottom menu ---------- */
const page=make("div","page");page.id="p-plus";page.append(why,journal,habits,flash);document.querySelector("main").append(page);
const tab=make("button");tab.type="button";tab.dataset.p="plus";tab.innerHTML="<i>✚</i>من";
const dock=document.querySelector(".dock");dock.insertBefore(tab,dock.lastElementChild);
tab.onclick=()=>{document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p===page));dock.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===tab));scrollTo(0,0)};
$("ring").closest("section").before(now);
$("p-stats").append(radar,year,report);
journal.querySelector("#jtext").oninput=e=>{const j=jget();j[dk(0)]={...j[dk(0)],text:e.target.value};put("code-journal",j)};
dock.querySelector("[data-p=stats]").addEventListener("click",()=>{charts();paint()});
const before=draw;draw=()=>{before();if($("p-stats").classList.contains("on")){charts();paint()}};
jdraw();rdraw();hdraw();fdraw();charts();paint();tick();setInterval(tick,1000);
})();
