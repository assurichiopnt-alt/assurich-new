/* AVISION · Rev0 — ASSURICH AI support chat for inner pages (same as homepage widget) */
(function(){
if(document.getElementById('supBtn'))return;
const st=document.createElement('style');st.textContent="#supBtn,#supPanel{--line:#1b2a4a;--muted:#8e9ab3;--text:#eef2fa;font-family:Inter,system-ui,sans-serif;box-sizing:border-box;text-align:left}\n#supPanel *,#supBtn *{box-sizing:border-box;margin:0}\n#supBtn{font:inherit;font-family:Inter,system-ui,sans-serif;color:#fff;cursor:pointer}\n.support-panel button{background:none;border:0;box-shadow:none;padding:0;font-family:inherit;color:inherit;cursor:pointer;min-width:0;min-height:0;text-transform:none;letter-spacing:normal}\n.support-panel input{font-family:inherit}\n.support-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:60;width:54px;padding:15px 0 16px;\n  display:flex;flex-direction:column;align-items:center;gap:11px;border:1px solid rgba(255,75,85,.34);border-right:0;\n  border-radius:16px 0 0 16px;background:linear-gradient(180deg,rgba(76,19,29,.98),rgba(34,9,16,.98));color:#fff;\n  box-shadow:0 12px 30px rgba(0,0,0,.38),inset 1px 0 rgba(255,255,255,.08);\n  transition:transform .2s,box-shadow .2s,border-color .2s}\n.support-tab:hover,.support-tab:focus-visible{transform:translate(-4px,-50%);border-color:rgba(255,75,85,.7);\n  box-shadow:0 14px 34px rgba(0,0,0,.46),0 0 18px rgba(227,20,31,.24)}\n.support-tab:active{transform:translate(-2px,-50%) scale(.98)}\n.support-tab:focus-visible{outline:2px solid #fff;outline-offset:4px}\n.support-tab .ic{width:34px;height:34px;border-radius:50%;background:linear-gradient(145deg,#ff5964,#c9091d);display:grid;place-items:center;\n  box-shadow:0 0 0 4px rgba(227,20,31,.16),inset 0 0 0 1px rgba(255,255,255,.2)}\n.support-tab .vt{writing-mode:vertical-rl;transform:rotate(180deg);font-size:11px;font-weight:700;letter-spacing:.1em}\n.support-panel{position:fixed;right:66px;top:50%;transform:translate(20px,-50%);opacity:0;pointer-events:none;z-index:61;width:min(380px,calc(100vw - 88px));height:min(560px,calc(100vh - 40px));\n  display:flex;flex-direction:column;overflow:hidden;background:#0b1630;border:1px solid var(--line);border-radius:20px;padding:0;transition:opacity .3s,transform .3s;box-shadow:0 30px 60px rgba(0,0,0,.6)}\n.support-panel.open{opacity:1;pointer-events:auto;transform:translate(0,-50%)}\n.support-panel .sp-head{display:flex;align-items:center;gap:11px;padding:16px 52px 15px 16px;background:linear-gradient(135deg,#10264a,#0b1630);border-bottom:1px solid var(--line);flex:none}\n.support-panel .sp-avatar{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:13px;background:linear-gradient(145deg,#2c88cf,#1855a0);box-shadow:0 0 18px rgba(48,145,230,.22)}\n.support-panel .sp-head h4{font-family:Archivo,'Helvetica Neue',Arial,sans-serif;font-size:16px;margin:0 0 3px}\n.support-panel .sp-status{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:11px}\n.support-panel .sp-status i{width:7px;height:7px;border-radius:50%;background:#67b7ff;box-shadow:0 0 8px rgba(103,183,255,.45)}\n.support-panel .sp-close{position:absolute;right:12px;top:12px;width:30px;height:30px;border-radius:50%;color:var(--muted);font-size:21px;line-height:1}\n.support-panel .sp-close:hover{background:#1b2a4a;color:var(--text)}\n.support-panel .sp-preview{padding:7px 12px;text-align:center;background:rgba(255,210,63,.07);border-bottom:1px solid rgba(255,210,63,.12);color:#e6cf87;font-size:10px;letter-spacing:.02em;flex:none}\n.support-panel .sp-messages{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:15px}\n.support-panel .sp-message{max-width:90%;padding:10px 12px;border:1px solid rgba(255,255,255,.06);border-radius:14px;background:#12213d;color:#e8edf7;font-size:12.5px;line-height:1.55;overflow-wrap:anywhere}\n.support-panel .sp-message.user{align-self:flex-end;border-color:rgba(67,145,235,.25);border-bottom-right-radius:4px;background:linear-gradient(135deg,#1c5792,#174275)}\n.support-panel .sp-message.assistant{border-bottom-left-radius:4px;white-space:pre-line}\n.support-panel .sp-message.rich{white-space:normal;padding:12px;display:flex;flex-direction:column;gap:8px;max-width:94%}\n.support-panel .sp-intro{font-weight:600;color:#fff}\n.support-panel .sp-sec{border-top:1px solid rgba(255,255,255,.1);padding-top:8px}\n.support-panel .sp-sec-h{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#8fb4e6;font-weight:700;margin-bottom:5px}\n.support-panel .sp-sec p{margin:0 0 4px}\n.support-panel .sp-card{display:flex;flex-direction:column;gap:2px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:8px 10px;margin-bottom:6px}\n.support-panel .sp-card b{color:#fff;font-size:13px}\n.support-panel .sp-card span{color:#b9c6dc}\n.support-panel .sp-message.rich a{color:#ff6b73;font-weight:600;text-decoration:none}\n.support-panel .sp-message.rich a:hover{text-decoration:underline}\n.support-panel .sp-promo{border-top-color:rgba(227,20,31,.35)}\n.support-panel .sp-promo .sp-sec-h{color:#ff8a90}\n.support-panel .sp-ask{border-top:1px solid rgba(255,255,255,.1);padding-top:8px;font-weight:600;color:#ffd7d9}\n.support-panel .sp-message.rich .sp-sec-h{display:none}\n.support-panel .sp-message.rich .sp-sec:first-child,.support-panel .sp-message.rich .sp-ask:first-child{border-top:0;padding-top:0}\n.support-panel .sp-message.rich{gap:6px;padding:10px 12px}\n.support-panel .sp-card{margin-bottom:0;padding:7px 9px}\n.support-panel .sp-promo p::before{content:'★ ';color:#ff8a90}\n@media (max-width:600px){.sp-message{font-size:13px}.sp-message.rich{max-width:92%}#supPanel.chatting .sp-suggestions{display:none}}\n.support-panel .sp-suggestions{display:flex;flex-wrap:wrap;gap:7px;padding:0 15px 12px;flex:none}\n.support-panel .sp-suggestions button{padding:7px 10px;border:1px solid #2a4268;border-radius:999px;color:#cbd8ef;font-size:11px;transition:background .2s,border-color .2s}\n.support-panel .sp-suggestions button:hover{background:#172a4a;border-color:#4c74aa}\n.support-panel .sp-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--line);background:#09142a;flex:none}\n.support-panel .sp-input{flex:1;min-width:0;height:42px;padding:0 12px;border:1px solid #293b5d;border-radius:12px;outline:none;background:#0d1b35;color:var(--text);font:inherit;font-size:13px}\n.support-panel .sp-input::placeholder{color:#7d8aa4}\n.support-panel .sp-input:focus{border-color:#438ddd;box-shadow:0 0 0 3px rgba(67,141,221,.12)}\n.support-panel .sp-send{width:42px;height:42px;flex:none;display:grid;place-items:center;border-radius:12px;background:linear-gradient(145deg,#318fdb,#1b5eb4);box-shadow:0 5px 14px rgba(20,83,157,.28);transition:filter .2s,transform .2s}\n.support-panel .sp-send:hover{filter:brightness(1.12);transform:translateY(-1px)}\n.support-panel .sp-send:disabled{opacity:.55;cursor:wait;transform:none}\n.support-panel .sp-contact{padding:0 14px 12px;text-align:center;color:var(--muted);font-size:10.5px;flex:none}\n.support-panel .sp-contact a{color:#9fcaff;text-decoration:underline;text-underline-offset:2px}@media (max-width:900px){.support-tab{width:44px}.support-panel{right:52px;width:min(300px,80vw)}}";document.head.appendChild(st);
const wrap=document.createElement('div');wrap.innerHTML='<button class="support-tab" id="supBtn" type="button" aria-label="Open AI customer support" aria-controls="supPanel" aria-expanded="false">\n  <span class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1v-6h3zM3 19a2 2 0 002 2h1v-6H3z"/></svg></span>\n  <span class="vt">Customer Support</span>\n</button>\n<div class="support-panel" id="supPanel" role="dialog" aria-label="ASSURICH AI Support" aria-hidden="true">\n  <button class="sp-close" id="supClose" type="button" aria-label="Close customer support">×</button>\n  <div class="sp-head">\n    <span class="sp-avatar" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2M5 9h14v9H5zM9 13h.01M15 13h.01M9 18v2M15 18v2M3 12v3M21 12v3"/></svg></span>\n    <div><h4>ASSURICH Support</h4><div class="sp-status"><i></i>Claude AI assistant</div></div>\n  </div>\n  <div class="sp-preview">Messages go to Anthropic · AI can be wrong · Don’t share sensitive data</div>\n  <div class="sp-messages" id="spMessages" role="log" aria-live="polite" aria-relevant="additions">\n    <div class="sp-message assistant">Hi! I’m ASSURICH’s AI support assistant. Ask me about our products and services, or how to contact our team.</div>\n  </div>\n  <div class="sp-suggestions" aria-label="Suggested questions">\n    <button type="button" data-question="Tell me about your products and services">Products &amp; services</button>\n    <button type="button" data-question="I would like to request a quote">Request a quote</button>\n    <button type="button" data-question="I want to talk to a person">Talk to a person</button>\n  </div>\n  <form class="sp-form" id="spForm">\n    <input class="sp-input" id="spInput" type="text" maxlength="500" placeholder="Ask about ASSURICH..." aria-label="Ask ASSURICH Support" autocomplete="off">\n    <button class="sp-send" type="submit" aria-label="Send message"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button>\n  </form>\n  <div class="sp-contact">Need a person? <a href="tel:+6564591069">Singapore</a> · <a href="tel:+6620299378">Thailand</a> · <a href="mailto:sales@assurich.com">Email us</a></div>\n</div>\n';
while(wrap.firstChild)document.body.appendChild(wrap.firstChild);
const sp=document.getElementById('supPanel');
const supBtn=document.getElementById('supBtn');
const spMessages=document.getElementById('spMessages');
const spInput=document.getElementById('spInput');
const spForm=document.getElementById('spForm');
const spSend=document.querySelector('.sp-send');
const supportHistory=[];
let supportSending=false;
function setSupportOpen(open,focus){
  sp.classList.toggle('open',open);
  sp.setAttribute('aria-hidden',String(!open));
  supBtn.setAttribute('aria-expanded',String(open));
  if(open&&focus)spInput.focus();
  if(!open&&focus)supBtn.focus();
}
function openSup(){setSupportOpen(true,true);}
supBtn.onclick=()=>setSupportOpen(!sp.classList.contains('open'),!sp.classList.contains('open'));
document.getElementById('supClose').onclick=()=>setSupportOpen(false,true);
function spLinkify(el,text,th){
  const parts=String(text).split(/(https?:\/\/[^\s|]+)/g);
  parts.forEach((part,i)=>{
    if(i%2){const a=document.createElement('a');a.href=part;a.textContent=/\/marketplace\?product=/.test(part)?(th?'ดูสินค้า →':'View product →'):(th?'เปิดลิงก์ →':'Open link →');
      if(!part.startsWith(location.origin)){a.target='_blank';a.rel='noopener';}el.appendChild(a);}
    else if(part)el.appendChild(document.createTextNode(part));
  });
}
function spRichReply(message,text){
  const lines=String(text).split(/\n+/).map(l=>l.trim()).filter(Boolean);
  const tagged=lines.filter(l=>/^@(intro|product|answer|promo|ask)\b/i.test(l));
  if(!tagged.length)return false;
  const th=/[\u0E00-\u0E7F]/.test(text);
  const L=th?{product:'แนะนำสินค้า',answer:'คำตอบ',promo:'สิทธิพิเศษ'}:{product:'Recommended',answer:'Answer',promo:'Why ASSURICH'};
  const groups={intro:[],product:[],answer:[],promo:[],ask:[]};
  lines.forEach(l=>{const m=l.match(/^@(intro|product|answer|promo|ask)\b\s*:?\s*(.*)$/i);
    if(m)groups[m[1].toLowerCase()].push(m[2]);else groups.answer.push(l);});
  const add=(cls,label)=>{const box=document.createElement('div');box.className='sp-sec '+cls;
    if(label){const h=document.createElement('div');h.className='sp-sec-h';h.textContent=label;box.appendChild(h);}
    message.appendChild(box);return box;};
  groups.intro.forEach(t=>{const p=document.createElement('div');p.className='sp-intro';p.textContent=t;message.appendChild(p);});
  if(groups.answer.length){const box=add('sp-ans',L.answer);groups.answer.forEach(t=>{const p=document.createElement('p');spLinkify(p,t,th);box.appendChild(p);});}
  if(groups.product.length){const box=add('sp-prod',L.product);
    groups.product.forEach(t=>{const [name,fact,link]=t.split('|').map(x=>(x||'').trim());
      const card=document.createElement('div');card.className='sp-card';
      const b=document.createElement('b');b.textContent=name;card.appendChild(b);
      if(fact&&!/^https?:/.test(fact)){const f=document.createElement('span');f.textContent=fact;card.appendChild(f);}
      const url=[link,fact].find(x=>/^https?:/.test(x||''));if(url)spLinkify(card,url,th);
      box.appendChild(card);});}
  if(groups.promo.length){const box=add('sp-promo','★ '+L.promo);groups.promo.forEach(t=>{const p=document.createElement('p');p.textContent=t;box.appendChild(p);});}
  groups.ask.forEach(t=>{const q=document.createElement('div');q.className='sp-ask';q.textContent=t;message.appendChild(q);});
  message.classList.add('rich');
  return true;
}
function addSupportMessage(text,type){
  const message=document.createElement('div');
  message.className='sp-message '+type;
  if(!(type==='assistant'&&spRichReply(message,text)))message.textContent=text;
  if(type==='user'){const sp=document.getElementById('supPanel');if(sp)sp.classList.add('chatting');}
  spMessages.appendChild(message);
  spMessages.scrollTop=message.classList.contains('rich')
    ?Math.max(0,message.getBoundingClientRect().top-spMessages.getBoundingClientRect().top+spMessages.scrollTop-8)
    :spMessages.scrollHeight;
  return message;
}
async function sendSupportMessage(text){
  const question=text.trim();
  if(!question||supportSending)return;
  addSupportMessage(question,'user');
  spInput.value='';
  const requestMessages=supportHistory.slice();
  while(requestMessages.length>=20)requestMessages.splice(0,2);
  requestMessages.push({role:'user',content:question});
  const waiting=addSupportMessage('Connecting to Claude…','assistant');
  supportSending=true;
  spInput.disabled=true;
  spSend.disabled=true;
  spForm.setAttribute('aria-busy','true');
  try{
    const response=await fetch('/api/chat.php',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({messages:requestMessages})
    });
    const result=await response.json();
    waiting.remove();
    if(!response.ok){
      addSupportMessage(result&&typeof result.error==='string'?result.error:'AI support request failed. Please try again or contact our team.','assistant');
      return;
    }
    if(!result||typeof result.reply!=='string'||!result.reply.trim()){
      console.error('AI support returned an invalid response.');
      addSupportMessage('AI support could not prepare a reply. Please try again or contact our team.','assistant');
      return;
    }
    const reply=result.reply.trim();
    supportHistory.splice(0,supportHistory.length,...requestMessages,{role:'assistant',content:reply});
    addSupportMessage(reply,'assistant');
  }catch(error){
    waiting.remove();
    console.error('AI support request failed:',error);
    addSupportMessage('Could not connect to AI support. Please try again or contact our team below.','assistant');
  }finally{
    supportSending=false;
    spInput.disabled=false;
    spSend.disabled=false;
    spForm.removeAttribute('aria-busy');
    if(sp.classList.contains('open'))spInput.focus();
  }
}
spForm.addEventListener('submit',event=>{
  event.preventDefault();
  sendSupportMessage(spInput.value);
});
sp.querySelectorAll('[data-question]').forEach(button=>{
  button.addEventListener('click',()=>sendSupportMessage(button.dataset.question));
});

})();
