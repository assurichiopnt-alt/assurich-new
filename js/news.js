/* AVISION · Rev1 — Company news ticker on the home page.
   Edit the news in data/news.json (newest first): {"date":"YYYY-MM-DD","text":"...","link":"marketplace.html?..."}  (link optional, keep links inside our site)
   Desktop: rotating line under the "Industrial Automation · Robotics" box.  Phone: the "Now serving ASEAN" line rotates with the news. */
(function(){
const css=`
@media (min-width:1024px){.showroom-intro{flex-direction:column;align-items:flex-start;gap:8px}}
.news-tk{pointer-events:auto;display:flex;align-items:center;gap:10px;max-width:calc(100% - 28px);min-height:34px;padding:6px 14px 6px 6px;border-radius:999px;
  background:rgba(5,15,34,.82);border:1px solid rgba(232,181,62,.45);box-shadow:0 8px 22px rgba(0,0,0,.4);font:600 clamp(12px,.85vw,13.5px)/1.3 Inter,system-ui,sans-serif;color:#f7faff}
.news-tk .nt-lb{flex:none;display:inline-flex;align-items:center;gap:6px;background:#e3141f;color:#fff;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:800;letter-spacing:.08em}
.news-tk .nt-lb i{width:6px;height:6px;border-radius:50%;background:#fff;animation:ntPulse 1.6s infinite}
.news-tk .nt-tx{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#f7faff;text-decoration:none;transition:opacity .35s,transform .35s}
.news-tk a.nt-tx:hover{color:#ffd760;text-decoration:underline}
.news-tk .nt-tx.out{opacity:0;transform:translateY(-6px)}
.news-tk .nt-n{flex:none;color:#8e9ab3;font-size:11px;font-weight:700}
.hero .status:has(.nt-m){flex-wrap:nowrap;justify-content:center;max-width:100%}
.hero .status:has(.nt-m) .dot{flex:none}
.status .nt-m{display:block;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:inherit;text-decoration:none;transition:opacity .35s}.status .nt-m.out{opacity:0}.status a.nt-m b{color:#ffd760}
@keyframes ntPulse{50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.news-tk .nt-lb i{animation:none}.news-tk .nt-tx,.status .nt-m{transition:none}}`;
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function safe(u){u=String(u||'');return /^(https?:|mailto:|tel:|javascript:|\/\/)/i.test(u)?'':u;}   // internal links only
async function init(){
  let items=[];
  try{const r=await fetch('data/news.json',{cache:'no-cache'});items=(await r.json()).filter(x=>x&&x.text);}catch(e){return;}
  if(!items.length)return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tag=(x,cls,inner)=>safe(x.link)?`<a class="${cls}" href="${esc(safe(x.link))}">${inner}</a>`:`<span class="${cls}">${inner}</span>`;
  // desktop
  const seo=document.querySelector('.showroom-seo');let tk=null;
  if(seo){tk=document.createElement('div');tk.className='news-tk';tk.setAttribute('aria-label','Company news');
    seo.insertAdjacentElement('afterend',tk);}
  // phone: the status line
  const status=document.querySelector('.hero .status');const orig=status?status.innerHTML:'';
  let i=0,paused=false;
  function show(){
    const x=items[i];
    if(tk){tk.innerHTML=`<span class="nt-lb"><i></i>NEWS</span>${tag(x,'nt-tx',esc(x.text))}<span class="nt-n">${i+1}/${items.length}</span>`;}
    if(status&&matchMedia('(max-width:1023.98px)').matches){
      status.innerHTML=i===-1?orig:`<i class="dot"></i>${tag(x,'nt-m','<b>News</b> · '+esc(x.text))}`;
    }
  }
  function next(){
    if(paused||document.hidden)return;
    const outs=[...document.querySelectorAll('.news-tk .nt-tx,.status .nt-m')];
    outs.forEach(o=>o.classList.add('out'));
    setTimeout(()=>{i=(i+1)%items.length;show();},reduce?0:350);
  }
  show();
  if(tk){tk.addEventListener('mouseenter',()=>paused=true);tk.addEventListener('mouseleave',()=>paused=false);}
  if(items.length>1)setInterval(next,5500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
