/* Anubhav's IFP logo as live SVG. ifpDraw(svg, pull) with pull 0 (merged) to 1 (apart). */
window.ifpDraw=(()=>{let n=0;const C=['#FFC713','#FD144E','#2AD7DB'],R=101,Y=130,W=['Art','Media','Tech'];
const L=['M-22-51H18V50H-22Z','M-48-51H47V-17H-8V-4H45V21H-8V50H-48Z','M-47-51H21A38 38 0 0 1 21 24H-7V50H-47ZM-7-19V-2H11A8.5 8.5 0 0 0 11-19Z'];
return(svg,p=0)=>{const id=svg.dataset.k||(svg.dataset.k='ifp'+(n++)),gap=158+p*72,x=[360-gap,360,360+gap];
svg.innerHTML=`<defs><clipPath id="${id}a"><circle cx="${x[0]}" cy="${Y}" r="${R}"/></clipPath><clipPath id="${id}b"><circle cx="${x[1]}" cy="${Y}" r="${R}"/></clipPath></defs>`+
x.map((c,i)=>`<circle cx="${c}" cy="${Y}" r="${R}" fill="${C[i]}"/>`).join('')+
`<circle cx="${x[1]}" cy="${Y}" r="${R}" fill="#CC2052" clip-path="url(#${id}a)"/><circle cx="${x[2]}" cy="${Y}" r="${R}" fill="#26B0BA" clip-path="url(#${id}b)"/>`+
x.map((c,i)=>`<path transform="translate(${c+[-3,0,6][i]} ${Y})" d="${L[i]}" fill="#fff" fill-rule="evenodd"/>`).join('')+
(p>.02?x.map((c,i)=>`<text x="${c}" y="262" opacity="${Math.min(1,p*1.6)}">${W[i]}</text>`).join(''):'')}})();
document.querySelectorAll('svg.ifp').forEach(s=>ifpDraw(s));
{const r=document.getElementById('ifpPull'),s=document.querySelector('.ifp-live');if(r&&s)r.addEventListener('input',()=>ifpDraw(s,r.value/100))}
