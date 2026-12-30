(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,lamp=$('#lampFloat'),hint=$('#lampHint');
/* ----- the bulb changes the room ----- */
function setSide(d,target){
  hint.hidden=true;
  const go=()=>{applySide(d);history.replaceState(null,'',d?'#lights-off':location.pathname+location.search);
    const t=target&&$(target);if(t)t.scrollIntoView({behavior:'instant'});else scrollTo({top:0,behavior:'instant'})};
  if(d===isDark()){go();return}
  const r=lamp.getBoundingClientRect(),st=document.documentElement.style;
  st.setProperty('--lx',r.left+r.width/2+'px');st.setProperty('--ly',Math.max(0,r.top+r.height*.75)+'px');
  if(document.startViewTransition&&!calm)document.startViewTransition(go);else go()}
lamp.addEventListener('click',()=>setSide(!isDark()));
/* the header scrolls away, so a second switch follows down the page */
const mini=Object.assign(document.createElement('button'),{type:'button',id:'sideFloat',hidden:true});lamp.closest('main').before(mini);
const label=()=>mini.textContent=isDark()?'Light on':'Light off';
mini.addEventListener('click',()=>{setSide(!isDark());lamp.focus({preventScroll:true})});
addEventListener('scroll',()=>{mini.hidden=lamp.getBoundingClientRect().bottom>0;label()},{passive:true});
$$('[data-to]').forEach(b=>b.addEventListener('click',()=>setSide(b.dataset.to==='dark')));
if(isDark())hint.hidden=true;
/* links to a section on the other side switch the light first */
const other=h=>{if(!h||h.length<2)return null;let t;try{t=$(h)}catch{return null}const s=t&&t.closest('[data-side]');return s&&(s.dataset.side==='dark')!==isDark()?s.dataset.side==='dark':null};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;let h=a.getAttribute('href');
  if(h==='#work'&&isDark()&&a.closest('.nav')){e.preventDefault();$('#ifp').scrollIntoView();return}
  const o=other(h);if(o!==null){e.preventDefault();setSide(o,h)}},true);
addEventListener('hashchange',()=>{const o=other(location.hash);if(o!==null)setSide(o,location.hash)});
{const o=other(location.hash);if(o!==null)setSide(o,location.hash)}

/* ----- inspect ----- */
$('#inspect').addEventListener('click',e=>{const on=document.body.classList.toggle('inspecting');e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Show covers':'Inspect decisions'});

/* ----- torch ----- */
const wall=$('#wall');let seen=false,mine=false,t0=0;
const beam=(x,y)=>{wall.style.setProperty('--x',x+'px');wall.style.setProperty('--y',y+'px')};
const follow=e=>{mine=true;const r=wall.getBoundingClientRect();beam(e.clientX-r.left,e.clientY-r.top)};
wall.addEventListener('pointermove',follow);wall.addEventListener('pointerdown',follow);
wall.addEventListener('focusin',e=>{const a=e.target.closest('.art');if(!a||!a.matches(':focus-visible'))return;mine=true;beam(a.offsetLeft+a.offsetWidth/2,a.offsetTop+a.offsetHeight/2)});
new IntersectionObserver(l=>{seen=l[0].isIntersecting;if(seen&&!calm)requestAnimationFrame(sway)}).observe(wall);
function sway(t){if(!seen||mine)return;t0||=t;const k=(t-t0)/1000,w=wall.clientWidth,small=w<800;
  const top=Math.max(0,-wall.getBoundingClientRect().top)+innerHeight*(small?.62:.42);
  beam(w*(small?.5:.66)+Math.sin(k*.7)*w*(small?.3:.22),top+Math.sin(k*1.1)*innerHeight*.18);requestAnimationFrame(sway)}
const room=$('#roomLight'),setRoom=on=>{wall.classList.toggle('room-on',on);room.setAttribute('aria-pressed',on);room.textContent=on?'Back to the torch':'Light the whole room'};
room.addEventListener('click',()=>setRoom(!wall.classList.contains('room-on')));
if(calm)setRoom(true);
/* on touch, the torch follows the scroll again after a tap */
addEventListener('scroll',()=>{if(mine&&matchMedia('(hover: none)').matches){mine=false;if(seen&&!calm)requestAnimationFrame(sway)}},{passive:true});

/* ----- viewer for art and film ----- */
const dlg=$('#artView'),body=$('.dlg-body');
const el=(tag,o)=>Object.assign(document.createElement(tag),o);
const show=(...n)=>{body.replaceChildren(...n);dlg.showModal()};
$('.dlg-close').onclick=()=>dlg.close();dlg.addEventListener('close',()=>body.replaceChildren());
dlg.addEventListener('click',e=>{if(e.target===body||e.target===dlg)dlg.close()});
let dragged=false;
$$('.art').forEach(a=>a.addEventListener('click',e=>{if(dragged&&e.detail)return;const i=$('img',a);show(el('img',{src:i.src,alt:i.alt}),el('b',{textContent:a.dataset.title}),el('p',{textContent:a.dataset.note}))}));
$$('[data-yt]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
  const p=el('p',{}),l=el('a',{href:a.href,target:'_blank',rel:'noopener',textContent:'Open on YouTube'});p.append(l);
  const f=el('iframe',{src:`https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`,title:$('b',a).textContent,allow:'autoplay; encrypted-media; fullscreen; picture-in-picture',referrerPolicy:'strict-origin-when-cross-origin'});
  show(f,el('b',{textContent:$('b',a).textContent}),p)}));
document.addEventListener('securitypolicyviolation',e=>{const f=$('iframe',body);if(f&&/youtube/.test(e.blockedURI)){const i=el('p',{textContent:'This private preview can’t play videos inside the page. They will play here once the site is published.'});f.replaceWith(i)}});

/* ----- drag the sketchbook ----- */
{const s=$('.inks');let g=null;s.addEventListener('pointerdown',e=>{dragged=false;if(e.pointerType==='mouse')g=[e.clientX,s.scrollLeft]});
addEventListener('pointermove',e=>{if(!g)return;const d=e.clientX-g[0];if(Math.abs(d)>5)dragged=true;s.scrollLeft=g[1]-d});
addEventListener('pointerup',()=>{g=null;setTimeout(()=>dragged=false,50)})}
})();
