/* AVISION · Rev1 — AI support button: robot icon that wiggles + blinks, and a greeting bubble.
   Works on every page that has the Customer Support button (#supBtn). */
(function(){
function init(){
const btn=document.getElementById('supBtn');
const panel=document.getElementById('supPanel');
if(!btn||btn.dataset.ai)return;
btn.dataset.ai='1';

const css=`
.support-tab .ic{position:relative}
.support-tab .ic svg.ai-bot{width:22px;height:22px;overflow:visible}
.support-tab .ai-badge{position:absolute;top:-6px;right:-9px;padding:1px 4px;border-radius:6px;background:#fff;color:#c9091d;
  font:800 8.5px/1.3 Inter,system-ui,sans-serif;letter-spacing:.04em;box-shadow:0 2px 6px rgba(0,0,0,.35)}
.support-tab .ai-bot .eye{transform-box:fill-box;transform-origin:center;animation:aiBlink 4.2s infinite}
.support-tab .ai-bot .ant{transform-box:fill-box;transform-origin:center;animation:aiAnt 1.6s ease-in-out infinite}
.support-tab .ic.ai-wiggle{animation:aiWiggle .9s ease-in-out}
.support-tab .ic::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(255,89,100,.65);opacity:0;animation:aiPing 2.6s ease-out infinite;pointer-events:none}
@keyframes aiBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes aiAnt{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes aiWiggle{0%,100%{transform:rotate(0) translateY(0)}15%{transform:rotate(-14deg) translateY(-2px)}30%{transform:rotate(12deg) translateY(-3px)}
  45%{transform:rotate(-9deg) translateY(-1px)}60%{transform:rotate(6deg)}75%{transform:rotate(-3deg)}}
@keyframes aiPing{0%{transform:scale(.9);opacity:.8}70%,100%{transform:scale(1.45);opacity:0}}
.ai-greet{position:fixed;z-index:62;max-width:min(250px,calc(100vw - 90px));padding:12px 34px 12px 14px;border-radius:16px;
  background:#fff;color:#0b1630;font:500 13px/1.45 Inter,system-ui,'Segoe UI',Arial,sans-serif;text-align:left;
  box-shadow:0 18px 40px rgba(0,0,0,.45);cursor:pointer;opacity:0;transform:translateY(8px) scale(.96);
  transition:opacity .35s,transform .35s;pointer-events:none}
.ai-greet.show{opacity:1;transform:none;pointer-events:auto}
.ai-greet b{display:block;font-size:13.5px;margin-bottom:2px;color:#c9091d}
.ai-greet .ai-x{position:absolute;top:6px;right:6px;width:24px;height:24px;border:0;border-radius:50%;background:none;color:#8590a6;
  font:400 18px/1 Arial,sans-serif;cursor:pointer;padding:0}
.ai-greet .ai-x:hover{background:#eef1f6;color:#0b1630}
.ai-greet::after{content:'';position:absolute;width:12px;height:12px;background:#fff;transform:rotate(45deg)}
.ai-greet.side::after{right:-5px;top:calc(50% - 6px)}
.ai-greet.above::after{bottom:-5px;right:20px}
.ai-greet .ai-dots{display:inline-flex;gap:3px;margin-left:4px;vertical-align:middle}
.ai-greet .ai-dots i{width:4px;height:4px;border-radius:50%;background:#c9091d;animation:aiDot 1.2s infinite}
.ai-greet .ai-dots i:nth-child(2){animation-delay:.15s}.ai-greet .ai-dots i:nth-child(3){animation-delay:.3s}
@keyframes aiDot{0%,60%,100%{opacity:.25;transform:none}30%{opacity:1;transform:translateY(-2px)}}
@media (max-width:1023.98px){
  body.at-showroom #supBtn.ai-dock{display:grid!important;place-items:center;bottom:auto!important;right:16px!important;left:auto!important;transform:none!important;
    width:58px!important;height:58px!important;padding:0!important;border-radius:50%!important;border:1px solid rgba(255,90,100,.7)!important;
    background:radial-gradient(circle at 35% 30%,#7a1a28,#2a0810 72%)!important;box-shadow:0 10px 26px rgba(0,0,0,.55),0 0 0 4px rgba(227,20,31,.18),0 0 22px rgba(255,60,75,.35)!important}
  body.at-showroom #supBtn.ai-dock .vt{display:none}
  body.at-showroom #supBtn.ai-dock .ic{width:44px;height:44px}
  body.at-showroom #supBtn.ai-dock .ic svg.ai-bot{width:28px;height:28px}
}
@media (max-width:1023.98px){body.viewing:not(.of-open) #supBtn.support-tab{display:grid!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important}
  html.rb-lock body.viewing #supBtn.support-tab{visibility:hidden!important}}
#supBtn.ai-dodged{position:fixed!important;right:auto!important;bottom:auto!important;left:var(--ax)!important;top:var(--ay)!important;transform:none!important;
  width:58px!important;height:58px!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center!important;
  border:1px solid rgba(255,90,100,.7)!important;background:radial-gradient(circle at 35% 30%,#7a1a28,#2a0810 72%)!important;
  box-shadow:0 10px 26px rgba(0,0,0,.55),0 0 0 4px rgba(227,20,31,.18),0 0 22px rgba(255,60,75,.35)!important}
#supBtn.ai-dodged.ai-run{transition:left .55s cubic-bezier(.34,1.35,.5,1),top .55s cubic-bezier(.34,1.35,.5,1)!important}
#supBtn.ai-dodged .vt{display:none!important}
#supBtn.ai-dodged .ic{width:44px!important;height:44px!important}
#supBtn.ai-dodged .ic svg.ai-bot{width:28px!important;height:28px!important}
@media (prefers-reduced-motion:reduce){#supBtn.ai-dodged.ai-run{transition:none!important}}
@media (prefers-reduced-motion:reduce){.support-tab .ai-bot .eye,.support-tab .ai-bot .ant,.support-tab .ic::after,.support-tab .ic.ai-wiggle,.ai-greet .ai-dots i{animation:none}.ai-greet{transition:none}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

// Robot icon + "AI" badge + label
const ic=btn.querySelector('.ic');
if(ic){
  ic.innerHTML='<svg class="ai-bot" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
   +'<path d="M12 3.5V6"/><circle class="ant" cx="12" cy="2.6" r="1.3" fill="#fff" stroke="none"/>'
   +'<rect x="4.5" y="6" width="15" height="12" rx="4"/><path d="M2.5 11v3M21.5 11v3"/>'
   +'<ellipse class="eye" cx="9.2" cy="11.6" rx="1.4" ry="1.6" fill="#fff" stroke="none"/><ellipse class="eye" cx="14.8" cy="11.6" rx="1.4" ry="1.6" fill="#fff" stroke="none"/>'
   +'<path d="M9.5 15.2c1.5.9 3.5.9 5 0"/></svg><span class="ai-badge" aria-hidden="true">AI</span>';
}
const vt=btn.querySelector('.vt');if(vt)vt.textContent='AI Assistant';
btn.setAttribute('aria-label','Open ASSURICH AI assistant');

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isOpen=()=>panel&&panel.classList.contains('open');
function visible(el){
  const r=el.getBoundingClientRect();if(!r.width||!r.height)return false;
  const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'&&parseFloat(cs.opacity)>0.1;
}

// Wiggle every few seconds while the chat is closed
if(ic&&!reduce){
  setInterval(()=>{
    if(isOpen()||document.hidden)return;
    ic.classList.remove('ai-wiggle');void ic.offsetWidth;ic.classList.add('ai-wiggle');
  },6500);
  ic.addEventListener('animationend',e=>{if(e.animationName==='aiWiggle')ic.classList.remove('ai-wiggle');});
}

// Home page on phones/tablets: dock the button on the right, level with the "‹ 01 / 06 ›" carousel controls
const nav=document.querySelector('.showroom-hero .showcase-navigation');
const mq=matchMedia('(max-width: 1023.98px)');
function dock(){
  const on=!!nav&&mq.matches&&document.body.classList.contains('at-showroom')&&!document.body.classList.contains('viewing');
  btn.classList.toggle('ai-dock',on);
  if(!on){btn.style.removeProperty('top');return;}
  const r=nav.getBoundingClientRect();
  btn.style.setProperty('top',Math.round(r.top+r.height/2-btn.offsetHeight/2)+'px','important');
}
if(nav){
  dock();addEventListener('scroll',dock,{passive:true});addEventListener('resize',dock);mq.addEventListener('change',dock);
  new MutationObserver(dock).observe(document.body,{attributes:true,attributeFilter:['class']});
}

// Dodge: if the button sits on top of text, pictures or buttons, it runs to a free corner (all pages)
(function(){
  const SKIP='#supBtn,#supPanel,.ai-greet,.whatsapp-tab';
  const TAGS=/^(IMG|VIDEO|CANVAS|A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|H[1-6]|P|LI|TD|TH|DT|DD|FIGCAPTION|BLOCKQUOTE|PICTURE)$/;
  const W=()=>document.documentElement.clientWidth||innerWidth,H=()=>document.documentElement.clientHeight||innerHeight;
  function isContent(el){
    for(let e=el,i=0;e&&e!==document.body&&i<4;e=e.parentElement,i++){
      const r=e.getBoundingClientRect();
      if(r.width*r.height>W()*H()*0.45)return false;          // page backgrounds and big hero art don't count
      if(TAGS.test(e.tagName))return true;
      for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim())return true;
    }
    return false;
  }
  function hits(x,y,w,h){
    let n=0;const pad=5;
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const px=x+pad+(w-2*pad)*i/3,py=y+pad+(h-2*pad)*j/3;
      if(px<0||py<0||px>=W()||py>=H()){n++;continue;}
      const el=document.elementsFromPoint(px,py).find(e=>!e.closest(SKIP));
      if(el&&isContent(el))n++;
    }
    return n;
  }
  const S=58,M=18;
  function spots(){
    const wa=document.querySelector('.whatsapp-tab');const war=wa&&wa.offsetWidth?wa.getBoundingClientRect():null;
    const aboveWa=war?war.top-14-S:H()-M-S;
    return[[W()-M-S,aboveWa],[W()-M-S,Math.round(H()/2-S/2)],[M,H()-M-S],[W()-M-S,96],[M,96]];
  }
  let busy=false,timer=0;
  function off(){return(panel&&panel.classList.contains('open'))||btn.classList.contains('ai-dock')||
    (document.body.classList.contains('at-showroom')&&!document.body.classList.contains('viewing'))||!btn.offsetWidth&&!btn.classList.contains('ai-dodged');}
  function moveTo(x,y){
    if(!btn.classList.contains('ai-dodged')){
      const r=btn.getBoundingClientRect();
      btn.style.setProperty('--ax',r.left+'px');btn.style.setProperty('--ay',r.top+'px');
      btn.classList.add('ai-dodged');void btn.offsetWidth;btn.classList.add('ai-run');
    }
    btn.style.setProperty('--ax',Math.round(x)+'px');btn.style.setProperty('--ay',Math.round(y)+'px');
    setTimeout(()=>dispatchEvent(new Event('ai-moved')),600);
  }
  function home(){
    if(!btn.classList.contains('ai-dodged'))return;
    btn.classList.remove('ai-dodged','ai-run');btn.style.removeProperty('--ax');btn.style.removeProperty('--ay');
    dispatchEvent(new Event('ai-moved'));
  }
  function check(){
    if(busy)return;busy=true;
    try{
      if(off()){if(!(panel&&panel.classList.contains('open')))home();return;}
      // where would it sit normally?
      const was=btn.classList.contains('ai-dodged');
      if(was)btn.classList.remove('ai-dodged','ai-run');
      const d=btn.getBoundingClientRect();
      if(was)btn.classList.add('ai-dodged','ai-run');
      if(d.width&&hits(d.left,d.top,d.width,d.height)===0){home();return;}
      if(was){const c=btn.getBoundingClientRect();if(hits(c.left,c.top,S,S)===0)return;}   // current hiding place is still free: stay put
      const all=spots();let best=all.find(([x,y])=>hits(x,y,S,S)===0);
      if(!best)best=all[0];               // page is full everywhere: wait in the usual corner, above WhatsApp
      moveTo(best[0],best[1]);
    }finally{busy=false;}
  }
  function soon(){clearTimeout(timer);timer=setTimeout(check,180);}
  addEventListener('scroll',soon,{passive:true,capture:true});
  addEventListener('resize',soon);
  new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(panel)new MutationObserver(soon).observe(panel,{attributes:true,attributeFilter:['class']});
  setInterval(()=>{if(!document.hidden)check();},2500);
  setTimeout(check,1200);
})();

// Greeting bubble (once per visit)
const KEY='ai-greet-seen';
let seen=false;try{seen=sessionStorage.getItem(KEY)==='1';}catch(e){}
if(seen)return;
const g=document.createElement('div');
g.className='ai-greet';g.setAttribute('role','status');
g.innerHTML='<b>Hi there! 👋</b>I’m ASSURICH’s AI assistant. Need help finding a product or getting a quote?'
  +'<span class="ai-dots" aria-hidden="true"><i></i><i></i><i></i></span>'
  +'<button class="ai-x" type="button" aria-label="Close message">×</button>';
document.body.appendChild(g);

const vw=()=>document.documentElement.clientWidth||innerWidth,vh=()=>document.documentElement.clientHeight||innerHeight;
function place(){
  const r=btn.getBoundingClientRect();
  g.style.top=g.style.bottom=g.style.left=g.style.right='';
  if(r.height>r.width*1.4||btn.classList.contains('ai-dock')){ // vertical tab on the right edge, or docked by the carousel
    g.className='ai-greet side'+(g.classList.contains('show')?' show':'');
    g.style.right=(vw()-r.left+12)+'px';
    g.style.top=Math.max(10,r.top+r.height/2-g.offsetHeight/2)+'px';
  }else{ // round button
    g.className='ai-greet above'+(g.classList.contains('show')?' show':'');
    g.style.right=Math.max(10,vw()-r.right)+'px';
    g.style.bottom=(vh()-r.top+12)+'px';
  }
}
function hide(){g.classList.remove('show');try{sessionStorage.setItem(KEY,'1');}catch(e){}setTimeout(()=>g.remove(),400);
  removeEventListener('resize',place);removeEventListener('ai-moved',place);}
g.addEventListener('click',e=>{
  if(e.target.closest('.ai-x')){e.stopPropagation();hide();return;}
  hide();if(!isOpen())btn.click();
});
btn.addEventListener('click',()=>{if(document.body.contains(g))hide();});
if(panel)new MutationObserver(()=>{if(isOpen()&&document.body.contains(g))hide();}).observe(panel,{attributes:true,attributeFilter:['class']}); // chat opened from any other button

let tries=0;
function wait(){
  tries++;
  const intro=document.getElementById('intro')||document.getElementById('gift');
  if(isOpen()){hide();return;}
  if((intro&&intro.isConnected&&visible(intro))||!visible(btn)){if(tries<40)setTimeout(wait,1000);return;}
  place();g.classList.add('show');
  addEventListener('resize',place);addEventListener('ai-moved',place);
  if(ic&&!reduce){ic.classList.remove('ai-wiggle');void ic.offsetWidth;ic.classList.add('ai-wiggle');}
  setTimeout(()=>{if(g.classList.contains('show'))hide();},14000);
}
setTimeout(wait,3500); // greet after a short pause so the page can settle
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
})();
