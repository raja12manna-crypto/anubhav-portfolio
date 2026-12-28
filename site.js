/* Headings rise into place every time they enter the view, as on the Framer site. */
(()=>{const items=document.querySelectorAll('[data-rise]');
if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
document.documentElement.classList.add('motion');
const io=new IntersectionObserver(list=>list.forEach(e=>e.target.classList.toggle('seen',e.isIntersecting)),{threshold:.01,rootMargin:'0px 0px -4% 0px'});
items.forEach(i=>io.observe(i))})();
