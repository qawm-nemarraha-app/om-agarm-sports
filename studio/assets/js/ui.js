/* small render helpers + modal + toast */
window.U = (function(){
  const t = k => (window.L[k]||[k,k])[S.lang==='ar'?0:1];
  const nm = o => o ? (o[S.lang]||o.ar) : '';
  const esc = s => String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  const ICONS = {
    dash:'M3 3h7v7H3zM14 3h7v4h-7zM14 10h7v11h-7zM3 13h7v8H3z',
    director:'M3 4h18v12H3zM8 20h8M12 16v4',
    cams:'M3 7h11v10H3zM14 10l6-3v10l-6-3',
    gfx:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
    match:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    replay:'M3 12a9 9 0 1015-6.7M3 4v5h5',
    audio:'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6',
    stream:'M5 12a7 7 0 0114 0M8 12a4 4 0 018 0M12 12v8',
    config:'M4 6h16M4 12h16M4 18h16M8 4v4M15 10v4M11 16v4',
    roles:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M17 4a4 4 0 010 8M22 21c0-3-1.6-5.6-4-6.7',
    globe:'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18',
    info:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01',
    inbox:'M3 12h5l2 3h4l2-3h5M5 5h14l2 7v7H3v-7z',
    alert:'M12 3l9 16H3zM12 9v5M12 17h.01',
    cam:'M3 7h11v10H3zM14 10l6-3v10l-6-3',
  };
  const icon = (n,cls)=>`<svg class="${cls||''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]||ICONS.dash}"/></svg>`;

  const panel = (o={}) => `<section class="panel ${o.cls||''}" ${o.id?`id="${o.id}"`:''}>
    ${o.title?`<div class="pt"><h4>${o.title}</h4>${o.hint?`<span class="x">${o.hint}</span>`:''}</div>`:''}
    ${o.body||''}</section>`;

  const kv = (k,v,cls='') => `<div class="kv ${cls}"><span class="mut">${k}</span><b>${v}</b></div>`;

  const btn = (label,o={}) => `<button type="button" class="btn ${o.cls||''}" ${o.act?`data-act="${o.act}"`:''}
    ${o.id?`data-id="${o.id}"`:''} ${o.val!==undefined?`data-val="${o.val}"`:''} ${o.dis?'disabled':''}>${label}</button>`;

  const chip = (label,o={}) => `<span class="chip2">${o.dot?`<span class="dot" style="${o.dot}"></span>`:''}${label}</span>`;

  const st = (kind,label) => `<span class="st ${kind}"><span class="d"></span>${label}</span>`;

  const meter = (levels,cls='') => `<div class="meter ${cls}">${levels.map(v=>{
    const c = v>86?'r':(v>68?'y':'g'); return `<i class="${c}" style="height:${Math.max(3,Math.min(100,v))}%"></i>`;
  }).join('')}</div>`;

  const mon = (o={}) => `<div class="mon ${o.cls||''}" ${o.act?`data-act="${o.act}" data-id="${o.id}"`:''}>
      <div class="feed"></div>
      ${o.cap?`<div class="cap"><span>${o.cap[0]}</span><span>${o.cap[1]||''}</span></div>`:''}
      ${o.label?`<div class="camlbl">${o.label}</div>`:''}
      ${o.sim?`<span class="simtag">${t('sim_tag')}</span>`:''}
      ${o.body||''}
    </div>`;

  const stateTabs = (key) => {
    const opts=[['ok','state_data'],['empty','state_empty'],['loading','state_loading'],['error','state_error']];
    return `<div class="seg tiny" role="group" aria-label="${t('states')}">${opts.map(([v,k])=>
      `<button type="button" data-act="state" data-key="${key}" data-val="${v}" class="${S.states[key]===v?'on':''}">${t(k)}</button>`).join('')}</div>`;
  };

  const stateBody = (key, okBody) => {
    const s = S.states[key];
    if(s==='ok') return okBody;
    if(s==='empty') return `<div class="emptystate"><span class="ic">${icon('inbox')}</span><b>${t('empty_title')}</b><span class="note">${t('empty_body')}</span></div>`;
    if(s==='error') return `<div class="emptystate"><span class="ic" style="color:var(--live-07)">${icon('alert')}</span><b>${t('error_title')}</b><span class="note">${t('error_body')}</span>
      ${btn(t('retry'),{cls:'sm sec',act:'state',val:'ok'})}</div>`;
    return `<div class="emptystate"><div style="width:100%;max-width:280px;display:flex;flex-direction:column;gap:8px">
      <div class="skel" style="height:12px;width:60%"></div><div class="skel" style="height:12px"></div>
      <div class="skel" style="height:12px;width:80%"></div><div class="skel" style="height:12px;width:45%"></div></div>
      <span class="note" style="margin-top:6px">${t('loading_body')}</span></div>`;
  };

  /* ---- modal ---- */
  let lastFocus=null;
  function modal(o={}){
    closeModal();
    lastFocus=document.activeElement;
    const wrap=document.createElement('div');
    wrap.className='backdrop'; wrap.id='oa-backdrop';
    wrap.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(o.title||'')}">
      <h3>${o.title||''}</h3>${o.sub?`<p class="sub">${o.sub}</p>`:''}
      <div class="modal-body">${o.body||''}</div>
      <div class="acts">${o.acts||btn(t('close'),{cls:'sec',act:'close'})}</div></div>`;
    wrap.addEventListener('click',e=>{ if(e.target===wrap) closeModal(); });
    (U.rootEl||document.body).appendChild(wrap);
    const f=wrap.querySelector('input,select,button');
    if(f) f.focus();
    return wrap;
  }
  function closeModal(){ const m=document.getElementById('oa-backdrop'); if(m) m.remove(); if(lastFocus&&lastFocus.focus) lastFocus.focus(); }

  /* ---- toast ---- */
  function toast(msg,kind='ok'){
    let box=(U.rootEl||document).querySelector('.toasts');
    if(!box){ box=document.createElement('div'); box.className='toasts'; box.setAttribute('role','status'); (U.rootEl||document.body).appendChild(box); }
    const el=document.createElement('div'); el.className='toast'+(kind==='err'?' err':''); el.textContent=msg;
    box.appendChild(el);
    const ms=(window.S&&window.S.toastMs)||2600;
    setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateY(6px)'; el.style.transition='all .25s'; },ms);
    setTimeout(()=>el.remove(),ms+300);
  }

  const fill = (s,vars) => String(s).replace(/\{(\w+)\}/g,(_,k)=>vars[k]??'');

  return {t,nm,esc,icon,panel,kv,btn,chip,st,meter,mon,stateTabs,stateBody,modal,closeModal,toast,fill};
})();
