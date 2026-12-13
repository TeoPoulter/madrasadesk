// Phone menu: shows the main navigation on small screens.
(()=>{const h=document.querySelector('.header');if(!h)return;const nav=h.querySelector('nav');if(!nav)return;nav.id=nav.id||'main-nav';
const b=document.createElement('button');b.type='button';b.className='menu-btn';b.setAttribute('aria-controls',nav.id);b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open menu');
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
nav.before(b);const set=o=>{h.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',String(o));b.setAttribute('aria-label',o?'Close menu':'Open menu')};
b.addEventListener('click',()=>set(!h.classList.contains('menu-open')));nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&h.classList.contains('menu-open')){set(false);b.focus()}});
document.addEventListener('click',e=>{if(!h.contains(e.target))set(false)})})();
