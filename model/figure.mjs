// The figure of a product that has a 3D model: still picture first, model on top of it, drawing one tap away.
export const modelFigure=({name,drawing='',up='',cap})=>`<figure class="m3" data-src="${up}model/shackle.min.js"><div class="stage" id="stage"><img src="${up}model/shackle.webp" width="880" height="780" alt="${name}, seen from the front left. Bow and nut in galvanized steel, bolt painted yellow."></div>${drawing&&`<div class="draw" id="draw">${drawing}</div>`}<div class="tabs" hidden>${drawing&&'<button type="button" aria-pressed="true" data-v="model">3D model</button><button type="button" aria-pressed="false" data-v="draw">Drawing with sizes</button>'}<button type="button" id="turn" hidden>Stop turning</button></div><figcaption>${cap} <span id="tip"></span></figcaption></figure>`;
export const modelScript=`<script>(()=>{const f=document.querySelector('.m3'),st=f.querySelector('.stage'),t=f.querySelector('.tabs'),b=f.querySelector('#turn'),tip=f.querySelector('#tip');
f.classList.add('js');t.hidden=false;let m=null,on=false,asked=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches||!!(navigator.connection&&navigator.connection.saveData);
const can=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}})();
const label=()=>{b.hidden=!can||f.classList.contains('drawing')||(calm&&!!m);b.textContent=!m?'Open in 3D':on?'Stop turning':'Turn by itself'};
const back=()=>{m=null;on=false;st.classList.remove('live');b.hidden=true;tip.textContent=''};
const open=auto=>{if(asked)return;asked=true;const s=document.createElement('script');s.src=f.dataset.src;s.onerror=back;s.onload=()=>{try{m=shackle3d(st,{auto});on=auto;st.classList.add('live');tip.textContent='Drag to turn it.';label()}catch{const c=st.querySelector('canvas');if(c)c.remove();back()}};document.head.append(s)};
st.addEventListener('turnstop',()=>{on=false;label()});st.addEventListener('modellost',back);
b.onclick=()=>{if(!m)return open(!calm);on=!on;m.turn(on);label()};
t.addEventListener('click',e=>{const x=e.target.closest('[data-v]');if(!x)return;t.querySelectorAll('[data-v]').forEach(y=>y.setAttribute('aria-pressed',y===x));f.classList.toggle('drawing',x.dataset.v==='draw');label()});
if(can&&calm)label();
if(can&&!calm)addEventListener('load',()=>new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();(window.requestIdleCallback||setTimeout)(()=>open(true))}},{rootMargin:'150px'}).observe(st))})()</script>`;
