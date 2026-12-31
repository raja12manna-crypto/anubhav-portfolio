/* On phones and tablets the controls share one small panel, so the model never scrolls out of view */
(()=>{const panel=document.querySelector('.panel'),panes=[...panel.querySelectorAll('.pane')],hero=panel.closest('.hero'),bar=document.createElement('div');
bar.className='tabs';bar.setAttribute('role','group');bar.setAttribute('aria-label','Controls');
const show=i=>panes.forEach((p,k)=>{p.classList.toggle('on',k===i);bar.children[k].setAttribute('aria-pressed',k===i)});
/* if the model is partly off screen, bring model and controls back together */
const frame=()=>{if(innerWidth>1100)return;const h=hero.getBoundingClientRect(),s=hero.querySelector('.stage').getBoundingClientRect();if(s.top<-20||h.bottom>innerHeight+20)hero.scrollIntoView({block:'end',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
panes.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.dataset.tab;b.onclick=()=>{show(i);frame()};bar.append(b)});
panel.prepend(bar);show(0);panel.addEventListener('click',e=>{if(!e.target.closest('.tabs'))frame()});
window.showTab=name=>show(panes.findIndex(p=>p.dataset.tab===name));window.frameModel=frame})();
