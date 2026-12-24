const canvas=document.querySelector('.incident canvas');
if(canvas){
 const ctx=canvas.getContext('2d'),pts=Array.from({length:83},(_,i)=>{const y=1-i/41,r=Math.sqrt(1-y*y);return [r*Math.cos(i*2.4),y,r*Math.sin(i*2.4)]});
 function draw(t){
 ctx.clearRect(0,0,900,650);
 const nodes=pts.map(([x,y,z])=>{let d=z*Math.cos(t)-x*Math.sin(t),k=255/(1-.22*d);return [450+k*(x*Math.cos(t)+z*Math.sin(t)),325+k*y,d]});
 nodes.forEach(([x,y,d],i)=>{for(let j=0;j<i;j++){let [u,v,w]=nodes[j];if(Math.hypot(x-u,y-v,(d-w)*255)>154)continue;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle='rgba(194,189,255,'+(.35+.14*(w+d))+')';ctx.lineWidth=1.8;ctx.stroke()}});
 nodes.forEach(([x,y,d],i)=>{let hot=i%11===0;ctx.beginPath();ctx.arc(x,y,(hot?11:6)+d*3,0,7);ctx.fillStyle=hot?'#ff88b8':'#dfdcff';ctx.shadowBlur=hot?30:9;ctx.shadowColor=ctx.fillStyle;ctx.fill();ctx.shadowBlur=0})
 }
 draw(.6);let angle=.6;
 canvas.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')draw(e.offsetX/canvas.clientWidth*4)});
 canvas.addEventListener('click',()=>draw(angle+=.7))
}
const buttons=document.querySelectorAll('.controls button');
buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',b===x));const outfit=['Silk shirt, jeans and suede loafers','Trench coat, jeans and rain boots','Wool coat, merino knit and boots'][i];document.querySelector('#forecast').textContent=['Sunny · 21°C','Rainy · 13°C','Cold · 2°C'][i];document.querySelector('#outfit').textContent=outfit;document.querySelector('#sample').textContent='Sample outfit · '+outfit;document.querySelector('.shirt').style.color=['#f8adc7','#edce99','#9eb7ee'][i]})

