/* Back returns to the page you came from, at the spot you left. Without one, it goes to the project list. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,go=y=>scrollTo({top:y,behavior:calm?'instant':'smooth'});
const ours=()=>{try{const r=new URL(document.referrer);return r.href.split('#')[0]!==location.href.split('#')[0]&&(r.origin===location.origin||r.hostname==='raja12manna-crypto.github.io'||r.hostname==='monsoon-shell.vercel.app')}catch{return false}};
document.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.target.closest('[data-back]')&&ours()&&history.length>1){e.preventDefault();history.back()}
  if(e.target.closest('[data-top]')){e.preventDefault();go(0)}});
const arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const box=document.createElement('div');box.className='ends';box.setAttribute('role','group');box.setAttribute('aria-label','Move through the page');
box.innerHTML=`<button type="button" aria-label="Go to the top" title="Go to the top">${arrow('M12 20V5M5 11l7-7 7 7')}</button><button type="button" aria-label="Go to the end" title="Go to the end">${arrow('M12 4v15M5 13l7 7 7-7')}</button>`;
document.body.append(box);const [up,down]=box.children,end=()=>document.documentElement.scrollHeight-innerHeight;
up.onclick=()=>{up.blur();go(0)};down.onclick=()=>{down.blur();go(end())};
/* on touch screens they step aside when you stop scrolling, so they never sit on top of content */
const touch=matchMedia('(hover: none)').matches;let idle;const rest=()=>{clearTimeout(idle);if(touch)idle=setTimeout(()=>box.contains(document.activeElement)?0:box.classList.remove('on'),1800)};
const show=()=>{box.classList.toggle('on',scrollY>innerHeight*.9);rest();down.disabled=scrollY>end()-40};
addEventListener('scroll',show,{passive:true});addEventListener('resize',show);show();
})();
