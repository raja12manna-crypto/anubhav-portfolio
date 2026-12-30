/* The self-portrait wakes when the light comes near, follows you with his eyes, and dozes off again */
(()=>{const cover=document.querySelector('#lights-off'),me=document.querySelector('#me');if(!cover||!me)return;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,wake=document.querySelector('#wake'),says=document.querySelector('#meSays'),st=cover.style;
const LINES=['Hi, I’m Anubhav. Half of me designs software.','This half draws, films and makes logos.','Pick anything that’s floating.','I redrew a festival’s logo with three circles. Go and find it.','To see the other half, switch the bulb back on.'];
let on=false,timer=0,n=0,hold=false;
const sky=document.querySelector('.stars');sky.innerHTML=Array.from({length:34},(_,i)=>{const s=3+(i*7)%6,c=['#f7b63b','#ea4f5c','#fff','#f7a1c4'][i%4];return`<i style="left:${4+(i*61.8)%92}%;top:${12+(i*37.3)%74}%;width:${s}px;height:${s}px;background:${c};animation-delay:-${i%5}s"></i>`}).join('');
const set=v=>{if(on===v)return;on=v;cover.classList.toggle('awake',v);wake.textContent=v?'Say something else':'Wake him up';says.textContent=v?LINES[n=0]:'Shh. He’s thinking.'};
const sleepLater=()=>{clearTimeout(timer);if(!hold)timer=setTimeout(()=>set(false),7000)};
const look=(x,y)=>{const r=me.getBoundingClientRect(),cx=r.left+r.width*.5,cy=r.top+r.height*.27;st.setProperty('--hx',Math.max(-1,Math.min(1,(x-cx)/(innerWidth*.4))));st.setProperty('--hy',Math.max(-1,Math.min(1,(y-cy)/(innerHeight*.5))));return Math.hypot(x-cx,y-cy)<r.width*.42};
cover.addEventListener('pointermove',e=>{const r=cover.getBoundingClientRect();if(e.pointerType==='mouse'){st.setProperty('--mx',e.clientX-r.left+'px');st.setProperty('--my',e.clientY-r.top+'px')}if(look(e.clientX,e.clientY))set(true);if(on)sleepLater()});
cover.addEventListener('focusin',e=>{const b=e.target.getBoundingClientRect();look(b.left+b.width/2,b.top+b.height/2);st.setProperty('--mx',b.left+b.width/2+'px');st.setProperty('--my',b.top-cover.getBoundingClientRect().top+b.height/2+'px')});
const petals=()=>{if(calm)return;const r=me.getBoundingClientRect(),c=cover.getBoundingClientRect();for(let i=0;i<18;i++){const p=document.createElement('i');p.className='burst';p.style.cssText=`left:${r.left-c.left+r.width*(.25+Math.random()*.5)}px;top:${r.top-c.top+r.height*.82}px;background:${['#f7a1c4','#f6b73c','#ea4f5c'][i%3]}`;cover.append(p);const a=(-.15-Math.random()*.7)*Math.PI,d=180+Math.random()*320;p.animate([{transform:'rotate(0) scale(.4)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${300*Math.random()}deg)`,opacity:1,offset:.45,easing:'ease-in'},{transform:`translate(${Math.cos(a)*d*1.25}px,${Math.sin(a)*d*.25}px) rotate(${700*Math.random()}deg)`,opacity:0}],{duration:2200+Math.random()*1200,easing:'cubic-bezier(.1,.8,.4,1)'}).onfinish=()=>p.remove()}};
wake.addEventListener('click',()=>{if(on){n=(n+1)%LINES.length;says.textContent=LINES[n]}else set(true);petals();sleepLater();clearTimeout(timer);if(!hold)timer=setTimeout(()=>set(false),12000)});
setInterval(()=>{if(on&&!calm){cover.classList.add('blink');setTimeout(()=>cover.classList.remove('blink'),130)}},3600);
if(calm){hold=true;set(true)}
/* on touch he wakes as soon as he is on screen */
if(matchMedia('(hover: none)').matches&&!calm)new IntersectionObserver(e=>{if(e[0].isIntersecting)setTimeout(()=>{set(true);clearTimeout(timer)},1400)},{threshold:.5}).observe(me);
})();
