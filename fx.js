// black and white graphics: drifting constellation, card reveal, 3D tilt
(()=>{
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
if(still)return;
const c=document.createElement("canvas");c.id="stars";c.setAttribute("aria-hidden","true");document.body.prepend(c);
const g=c.getContext("2d");let W,H,pts=[],mouse={x:-999,y:-999};
function size(){W=c.width=innerWidth;H=c.height=innerHeight;pts=Array.from({length:Math.min(80,W*H/9000|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}))}
addEventListener("resize",size);size();
addEventListener("pointermove",e=>mouse={x:e.clientX,y:e.clientY},{passive:true});
let last=0;
(function loop(ms){requestAnimationFrame(loop);if(ms-last<40)return;last=ms;
 g.clearRect(0,0,W,H);g.fillStyle="#fff";g.strokeStyle="#fff";
 for(const p of pts){p.x=(p.x+p.vx+W)%W;p.y=(p.y+p.vy+H)%H;g.globalAlpha=.7;g.fillRect(p.x,p.y,2,2)}
 for(let i=0;i<pts.length;i++){const a=pts[i];
  for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<95){g.globalAlpha=(1-d/95)*.25;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
  const m=Math.hypot(a.x-mouse.x,a.y-mouse.y);if(m<140){g.globalAlpha=(1-m/140)*.6;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(mouse.x,mouse.y);g.stroke()}}
})(0);
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");seen.unobserve(e.target)}}),{threshold:.05});
document.querySelectorAll(".box,.task").forEach(el=>{el.classList.add("reveal");seen.observe(el)});
document.querySelectorAll(".box").forEach(el=>{
 el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  el.style.transform="perspective(900px) rotateY("+x*3+"deg) rotateX("+-y*3+"deg)"},{passive:true});
 ["pointerleave","pointerup","pointercancel"].forEach(t=>el.addEventListener(t,()=>el.style.transform=""))});
})();
