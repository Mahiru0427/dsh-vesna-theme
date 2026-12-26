// CSS-module roles verified against Desktop 0.2.0-rc.2. Match complete
// class tokens rather than a build-specific hash. No DOM or event replacement.
function role(name) {
  return `:is([class$="_${name}"],[class*="_${name} "])`;
}

const activeFooter = `:is(${role('root')}[data-phase=active],${role('embeddedBody')}[data-content-phase=active]) ${role('composerSeat')}[data-vesna-footer]:not(${role('composerHero')}):not(:has(${role('composerHero')}))`;

export function artCss(wallpaperUrl, stickersUrl, individualUrls) {
  // Conversation viewports also have a "frame" role: only the shell owns art.
  const sidebar = role('sidebarCol'), frame = `${role('frame')}:has(> ${sidebar})`;
  const canvas = `${role('centerCol')},${role('rightbarCol')}`;
  const newIcon = `button${role('newSession')} ${role('newSessionContent')}`;
  const send = `button${role('primary')}:is([aria-label^="发送"],[aria-label^="Send"])`;
  const stop = `button${role('primary')}:is([aria-label="停止生成"],[aria-label^="Stop"])`;
  const hello = role('fishHitbox');
  const sticker = index => `background-image:url("${individualUrls[index]}");background-size:contain;background-repeat:no-repeat;background-position:center;pointer-events:none`;
  return `
body[data-vesna-art] ${activeFooter}{isolation:isolate;background:none}
body[data-vesna-art] ${activeFooter}::before{content:"";position:absolute;left:0;right:0;bottom:0;top:var(--vesna-footer-top);z-index:-1;pointer-events:none;background:var(--vesna-glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
@media(prefers-reduced-transparency:reduce){body[data-vesna-art] ${activeFooter}::before{background:var(--dsw-alias-bg-module-platform);backdrop-filter:none}}
body[data-vesna-personal] ${stop}{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted);width:34px;height:34px;min-width:34px;border-radius:50%;border:1px solid var(--dsw-alias-brand-primary);box-shadow:none;box-sizing:border-box;display:grid;place-items:center}
body[data-vesna-personal] ${stop}>svg{width:16px;height:16px}
body[data-vesna-personal] ${stop}:hover{background:var(--dsw-alias-button-primary-hover)}
body[data-vesna-art="dark"]{background-color:#15283B;--vesna-scene:linear-gradient(90deg,rgba(21,40,59,.65),rgba(21,40,59,.61)),url("${wallpaperUrl}");--vesna-glass:rgba(21,40,59,.20)}
body[data-vesna-art="light"]{background-color:#FAF8F2;--vesna-scene:linear-gradient(90deg,rgba(250,248,242,.80),rgba(250,248,242,.76)),url("${wallpaperUrl}");--vesna-glass:rgba(250,248,242,.32)}
body[data-vesna-art]{background-image:var(--vesna-scene);background-size:cover;background-position:center;background-attachment:fixed}
body[data-vesna-art] ${frame}{background-image:var(--vesna-scene);background-size:cover;background-position:center;background-color:transparent}
body[data-vesna-art] :is(${canvas}){background:transparent}
body[data-vesna-art] ${sidebar}{background:transparent;position:relative;isolation:isolate}
body[data-vesna-art] ${sidebar}::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:var(--vesna-glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
body[data-vesna-art] ${sidebar} ${role('root')}{background:transparent}
body[data-vesna-art] ${frame}::before{background:var(--vesna-glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
body[data-vesna-art] ${role('rightbarCol')}{background:var(--vesna-glass);backdrop-filter:blur(8px)}
body[data-vesna-art="dark"]{--vesna-input-glass:rgba(16,34,50,.92)}
body[data-vesna-art="light"]{--vesna-input-glass:rgba(250,248,242,.95)}
body[data-vesna-art] ${role('card')}:has(${role('input')}){background:var(--vesna-input-glass);background-image:none;border:1px solid var(--dsw-alias-border-l2)}
body[data-vesna-art] select,body[data-vesna-art] option{background-color:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
body[data-vesna-art] dialog,body[data-vesna-art] [popover]{--dsw-alias-bg-base:var(--dsw-alias-bg-layer-1);--dsw-specific-bubble:var(--dsw-alias-bg-layer-2)}
body[data-vesna-art][data-vesna-sidebar-compat] ${sidebar}{position:static;isolation:auto;background-color:transparent;background-image:linear-gradient(var(--vesna-glass),var(--vesna-glass)),var(--vesna-scene);background-size:cover;background-position:center;background-attachment:fixed}
body[data-vesna-art][data-vesna-sidebar-compat] ${sidebar}::before{content:none;display:none}
@media(prefers-reduced-transparency:reduce){body[data-vesna-art][data-vesna-sidebar-compat] ${sidebar}{background-image:none;background-color:var(--dsw-alias-bg-module-platform)}}
@media(max-width:600px){body[data-vesna-art][data-vesna-sidebar-compat] ${sidebar}{background-position:70% center}}
body[data-vesna-art] ${role('frame')}:not(:has(> ${sidebar})){background-image:none;background-color:transparent}
body[data-vesna-personal] ${role('menu')}:has([role="listbox"]){background:var(--dsw-specific-menu);background-image:none;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 8px 28px rgba(0,0,0,.24)}
body[data-vesna-art] ${role('root')}:has(> ${role('stack')}>${role('headline')}){justify-content:flex-start;align-items:center}
body[data-vesna-personal] ${role('headline')}:has(${hello}){justify-content:flex-start;text-align:left;gap:12px;font-size:22px;line-height:1.5}
body[data-vesna-personal] ${role('titleGroup')}:has(> ${role('previewBadge')}){justify-content:flex-start;flex:1;min-width:0}
body[data-vesna-personal] ${role('titleGroup')}>${role('previewBadge')}{display:none}
body[data-vesna-personal] ${role('stack')}:has(>${role('headline')}){margin-right:auto;max-width:min(620px,100%);gap:18px}
body[data-vesna-personal] ${role('root')}:has(> ${role('stack')}){padding-left:clamp(24px,4vw,56px);padding-right:24px}
body[data-vesna-personal] ${role('composerStack')}${role('composerHero')}{--vesna-hero-wide:min(calc(100% - 48px),var(--dsh-composer-card-max-width,920px));width:38%;min-width:min(360px,calc(100% - 48px));max-width:calc(100% - 48px);align-self:flex-start;margin-left:clamp(24px,3vw,56px);container-type:inline-size;transition:width 380ms cubic-bezier(.22,1,.36,1),margin-left 380ms cubic-bezier(.22,1,.36,1)}
body[data-vesna-personal] ${role("composerStack")}${role("composerHero")}[data-vesna-draft]{width:var(--vesna-hero-wide);margin-left:max(0px,calc((100% - var(--vesna-hero-wide)) / 2))}
@media(prefers-reduced-motion:reduce){body[data-vesna-personal] ${role("composerStack")}${role("composerHero")}{transition:none}}
body[data-vesna-personal] ${role('composerHero')} ${role('card')}:has(${role('input')}){width:100%;max-width:none;box-sizing:border-box}
body[data-vesna-personal] ${role('composerHero')} ${role('input')}{min-height:clamp(52px,10cqw,160px)}
body[data-vesna-personal] ${role('composerHero')} ${role('root')}:has(> ${role('stack')}){width:100%;box-sizing:border-box;padding:0}
body[data-vesna-stickers] ${newIcon}{gap:8px;justify-content:flex-start;width:100%}
body[data-vesna-stickers] ${newIcon}::before{content:"";width:36px;height:36px;flex:none;${sticker(0)};background-size:150%;background-position:50% 35%;border-radius:50%;background-color:var(--dsw-specific-menu);box-shadow:0 0 0 1px var(--dsw-alias-border-l2)}
body[data-vesna-stickers] ${newIcon}>svg{display:none}
body[data-vesna-stickers] ${send}{position:relative;width:88px;height:46px;border-radius:12px}
body[data-vesna-stickers] ${send}>svg{visibility:hidden}
body[data-vesna-stickers] ${send}::before{content:"";position:absolute;left:3px;top:3px;width:40px;height:40px;${sticker(5)};background-size:145%;background-position:55% 75%;border-radius:50%;background-color:var(--dsw-specific-menu)}
body[data-vesna-stickers] ${send}::after{content:"发送";position:absolute;right:8px;top:50%;transform:translateY(-50%);font:500 13px/20px sans-serif;color:var(--dsw-alias-label-primary);pointer-events:none}
body[data-vesna-stickers] ${send}:disabled{opacity:.72}
body[data-vesna-stickers] button${role('newSession')}{height:48px}
body[data-vesna-stickers] ${role('collapsed')} button${role('newSession')}{width:42px;height:42px}
body[data-vesna-stickers] ${role('collapsed')} ${newIcon}::before{width:36px;height:36px}
body[data-vesna-stickers] button${role('add')}[aria-label="添加文件或调用指令"]{position:relative;width:32px;height:32px}
body[data-vesna-stickers] button${role('add')}[aria-label="添加文件或调用指令"]::before{content:"";position:absolute;left:-16px;bottom:calc(100% + 8px);width:64px;height:64px;${sticker(2)};opacity:0;visibility:hidden}
body[data-vesna-stickers] button${role('add')}[aria-label="添加文件或调用指令"]:not([aria-expanded="true"]):is(:hover,:focus-visible)::before{opacity:1;visibility:visible}
body[data-vesna-stickers] ${role('card')}:has(${role('menu')} [role="listbox"]) button${role('add')}::before{opacity:0;visibility:hidden}
body[data-vesna-stickers] button:is([aria-label="好的回答"],[aria-label="有问题的回答"]){position:relative;width:28px;height:28px}
body[data-vesna-stickers] button:is([aria-label="好的回答"],[aria-label="有问题的回答"])::before{content:"";position:absolute;left:-18px;bottom:calc(100% + 8px);width:64px;height:64px;opacity:0;visibility:hidden}
body[data-vesna-stickers] button[aria-label="好的回答"]::before{${sticker(4)}}
body[data-vesna-stickers] button[aria-label="有问题的回答"]::before{${sticker(3)}}
body[data-vesna-stickers] button:is([aria-label="好的回答"],[aria-label="有问题的回答"]):is(:hover,:focus-visible)::before{opacity:1;visibility:visible}
body[data-vesna-stickers] ${hello}{width:84px;height:84px;position:relative}
body[data-vesna-stickers] ${hello} svg{display:none}
body[data-vesna-stickers] ${hello}::before{content:"";position:absolute;inset:0;${sticker(1)}}
.vesna-button-preview{position:fixed;z-index:10000;width:80px;height:80px;padding:6px;box-sizing:content-box;background:var(--dsw-specific-menu);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.24);pointer-events:none}
.vesna-button-preview[hidden],body:not([data-vesna-stickers]) .vesna-button-preview{display:none}
.vesna-button-preview img{width:100%;height:100%;object-fit:contain}
@media(prefers-reduced-transparency:reduce){body[data-vesna-art] ${sidebar}::before,body[data-vesna-art] ${frame}::before,body[data-vesna-art] ${role('rightbarCol')},body[data-vesna-art] ${role('card')}:has(${role('input')}){background:var(--dsw-alias-bg-module-platform);backdrop-filter:none}}
@media(max-width:600px){body[data-vesna-art],body[data-vesna-art] ${frame}{background-position:70% center}body[data-vesna-stickers] ${hello}{width:64px;height:64px}body[data-vesna-stickers] ${send}{width:84px}}
`;
}

// One decorative preview shared by both buttons. Delegation survives React
// navigation; no button content, click handlers or disabled state is changed.
export function installButtonPreviews(controller, individualUrls) {
  const preview=document.createElement('div');
  preview.className='vesna-button-preview';preview.hidden=true;
  preview.setAttribute('aria-hidden','true');
  const image=document.createElement('img');image.alt='';preview.appendChild(image);
  document.body.appendChild(preview);
  const selector=`button${role('newSession')},button${role('primary')}:is([aria-label^="发送"],[aria-label^="Send"])`;
  let active;
  const hide=()=>{preview.hidden=true;active=null;};
  const identify=target=>target instanceof Element?target.closest(selector):null;
  const show=event=>{
    const button=identify(event.target),state=controller.getSnapshot();
    if(!button||!state.enabled||!state.stickers)return;
    if(active===button&&!preview.hidden)return;
    active=button;
    const send=button.matches(role('primary'));
    image.src=individualUrls[send?5:0];
    const rect=button.getBoundingClientRect(),size=94;
    const left=send?rect.right-size:rect.right+10;
    const top=send?rect.top-size-10:rect.top+(rect.height-size)/2;
    preview.style.left=Math.max(8,Math.min(left,innerWidth-size-8))+'px';
    preview.style.top=Math.max(8,Math.min(top,innerHeight-size-8))+'px';
    preview.hidden=false;
  };
  const leave=event=>{if(active===identify(event.target)&&active!==identify(event.relatedTarget))hide();};
  document.addEventListener('pointerover',show,true);document.addEventListener('pointerout',leave,true);
  document.addEventListener('focusin',show,true);document.addEventListener('focusout',leave,true);
  document.addEventListener('scroll',hide,true);document.addEventListener('keydown',hide,true);
  window.addEventListener('resize',hide);window.addEventListener('blur',hide);
  const unsubscribe=controller.subscribe(hide);
  return()=>{unsubscribe();preview.remove();document.removeEventListener('pointerover',show,true);document.removeEventListener('pointerout',leave,true);document.removeEventListener('focusin',show,true);document.removeEventListener('focusout',leave,true);document.removeEventListener('scroll',hide,true);document.removeEventListener('keydown',hide,true);window.removeEventListener('resize',hide);window.removeEventListener('blur',hide);};
}

// The host locale registry disallows overrides of existing namespaces. Change
// only the verified hero text node, retaining React's element and restoring it
// on disable/unload. Reconcile after navigation and host rerenders.
export function installHeroCopy(controller) {
  const original = new Map();
  const selector = `${role('headline')}:has(${role('fishHitbox')}) ${role('titleGroup')}>span:first-child`;
  const sentence = '找我什么事呀，亲爱的朋友~';
  let patchTimer = 0, patching = false;
  const patch = () => {
    if (patching) return;
    patching = true;
    try {
      for (const el of document.querySelectorAll(selector)) {
        if (!original.has(el)) original.set(el,el.textContent);
        if (el.textContent !== sentence) el.textContent=sentence;
      }
      for (const el of original.keys()) if (!el.isConnected) original.delete(el);
    } finally {
      patching = false;
    }
  };
  const schedulePatch = () => {
    if (patching || patchTimer) return;
    patchTimer = setTimeout(() => { patchTimer = 0; patch(); }, 150);
  };
  const observer = new MutationObserver(schedulePatch);
  const previous = document.body.getAttribute('data-vesna-personal');
  const sync = () => {
    clearTimeout(patchTimer);patchTimer=0;
    observer.disconnect();
    const enabled=controller.getSnapshot().enabled;
    document.body.toggleAttribute('data-vesna-personal',enabled);
    if (enabled) {patch();observer.observe(document.body,{subtree:true,childList:true,characterData:true});}
    else {for(const[el,text]of original)if(el.isConnected)el.textContent=text;original.clear();}
  };
  sync();
  const unsubscribe=controller.subscribe(sync);
  return () => {
    clearTimeout(patchTimer);patchTimer=0;
    unsubscribe();observer.disconnect();
    for(const[el,text]of original)if(el.isConnected)el.textContent=text;
    original.clear();
    if(previous===null)document.body.removeAttribute('data-vesna-personal');else document.body.setAttribute('data-vesna-personal',previous);
  };
}


// Align the footer backing to the real input-card bottom as its height changes.
export function installFooterAlignment(){
 const selector=role('composerSeat');
 const scope=role('root')+'[data-phase],'+role('embeddedBody')+'[data-content-phase]';
 const entries=new Map();let timer=0,disposed=false;
 const update=seat=>{const entry=entries.get(seat);if(!entry)return;const a=seat.getBoundingClientRect(),b=entry.card.getBoundingClientRect();const gap=(a.bottom-b.bottom)*seat.offsetHeight/a.height;if(!a.height||!b.height||gap<1||gap>48){seat.removeAttribute('data-vesna-footer');return}seat.setAttribute('data-vesna-footer','');seat.style.setProperty('--vesna-footer-top',(seat.offsetHeight-gap)+'px')};
 const release=seat=>{const e=entries.get(seat);if(!e)return;resize.unobserve(seat);resize.unobserve(e.card);if(e.old)seat.style.setProperty('--vesna-footer-top',e.old,e.priority);else seat.style.removeProperty('--vesna-footer-top');entries.delete(seat);seat.removeAttribute('data-vesna-footer')};
 const resize=new ResizeObserver(()=>{for(const seat of entries.keys())update(seat)});
 const scan=()=>{timer=0;if(disposed)return;const current=new Set();for(const seat of document.querySelectorAll(selector)){const host=seat.closest(scope);if((host?.dataset.phase??host?.dataset.contentPhase)!=='active'||seat.matches(role('composerHero'))||seat.querySelector(role('composerHero')))continue;const card=[...seat.querySelectorAll(role('card'))].find(x=>x.querySelector(role('input')));if(!card)continue;current.add(seat);if(entries.get(seat)?.card!==card){release(seat);entries.set(seat,{card,old:seat.style.getPropertyValue('--vesna-footer-top'),priority:seat.style.getPropertyPriority('--vesna-footer-top')});resize.observe(seat);resize.observe(card)}update(seat)}for(const seat of entries.keys())if(!current.has(seat))release(seat)};
 const mutations=new MutationObserver(()=>{if(!timer)timer=setTimeout(scan,80)});mutations.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-phase','data-content-phase']});scan();return()=>{disposed=true;clearTimeout(timer);mutations.disconnect();for(const seat of [...entries.keys()])release(seat);resize.disconnect()};
}

// Both surfaces sample a fixed wallpaper plane, so the corner has no material seam.
export function joinedMaterialCss(){return `body[data-vesna-art] :is(:is([class$="_sidebarCol"],[class*="_sidebarCol "]),${activeFooter})::before{background-color:transparent;background-image:linear-gradient(var(--vesna-glass),var(--vesna-glass)),var(--vesna-scene);background-size:cover;background-position:center;background-attachment:fixed;backdrop-filter:none;-webkit-backdrop-filter:none;filter:blur(8px);clip-path:inset(16px)}
body[data-vesna-art] :is([class$="_sidebarCol"],[class*="_sidebarCol "])::before{inset:-16px}
body[data-vesna-art] ${activeFooter}::before{left:-16px;right:-16px;bottom:-16px;top:calc(var(--vesna-footer-top) - 16px)}
@media(prefers-reduced-transparency:reduce){body[data-vesna-art] :is(:is([class$="_sidebarCol"],[class*="_sidebarCol "]),${activeFooter})::before{filter:none;background-image:none;background-color:var(--dsw-alias-bg-module-platform)}}

@media(max-width:600px){body[data-vesna-art] :is([class$="_sidebarCol"],${activeFooter})::before{background-position:70% center}}

`;}

export function installHeroDraftExpansion(){
 const hero=role('composerStack')+role('composerHero');
 const editors='[contenteditable="true"],textarea';
 const tracked=new Set(),composing=new WeakSet();
 let frame=0;
 const sync=()=>{
  frame=0;
  for(const el of tracked)if(!el.isConnected||!el.matches(hero)){el.removeAttribute('data-vesna-draft');tracked.delete(el)}
  for(const el of document.querySelectorAll(hero)){
   tracked.add(el);
   const editor=el.querySelector(role('input')+':is('+editors+')')??el.querySelector(role('input')+' :is('+editors+')');
   const text=editor?.value??editor?.textContent??'';
   const filled=!!text.replace(/[\u200B-\u200D\uFEFF]/g,'').trim();
   if(filled||!editor||!composing.has(editor))el.toggleAttribute('data-vesna-draft',filled);
  }
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
 const input=e=>{if(e.target instanceof Element&&e.target.closest(hero))schedule()};
 const start=e=>{if(e.target instanceof Element)composing.add(e.target);input(e)};
 const end=e=>{composing.delete(e.target);input(e)};
 const observer=new MutationObserver(records=>{
  if(records.some(r=>{const t=r.target instanceof Element?r.target:r.target.parentElement;return t?.closest(hero)||[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&(n.matches(hero)||n.querySelector(hero)))}))schedule();
 });
 observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 document.addEventListener('input',input,true);
 document.addEventListener('compositionstart',start,true);
 document.addEventListener('compositionend',end,true);
 sync();
 return()=>{observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener('input',input,true);document.removeEventListener('compositionstart',start,true);document.removeEventListener('compositionend',end,true);for(const el of tracked)el.removeAttribute('data-vesna-draft')};
}
