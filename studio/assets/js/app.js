/* app shell: nav, topbar, routing, clock, events */
window.OA = (function(){
  const NAV=[['scenes','nav_scenes','s'],['sources','nav_sources','o'],['diagnostics','nav_diag','d'],['dash','nav_dash','1'],['director','nav_director','2'],['cams','nav_cams','3'],['gfx','nav_gfx','4'],
    ['match','nav_match','5'],['replay','nav_replay','6'],['audio','nav_audio','7'],['stream','nav_stream','8'],
    ['config','nav_config','9'],['roles','nav_roles','0']];
  const {t,nm,esc,btn,chip,st} = U;
  let root=null, timer=null;

  const navHTML = () => NAV.map(([k,l,key])=>`<button type="button" data-act="goto" data-val="${k}" class="${S.screen===k?'on':''}">
      ${U.icon(k,'ic')}<span class="lbl">${t(l)}</span><span class="kbd">${key}</span></button>`).join('');

  const topbarHTML = () => `
    <div class="tb-title" id="oa-title">
      <b>${t('nav_'+S.screen)}</b><span>${t('sub_'+S.screen)}</span>
    </div>
    <span class="scorechip"><span class="mono" style="font-size:var(--fs-9_5);color:var(--tx2)">${esc(nm(S.home))}</span>
      <span class="num">${S.score[0]}-${S.score[1]}</span>
      <span class="mono" style="font-size:var(--fs-9_5);color:var(--tx2)">${esc(nm(S.away))}</span></span>
    <span class="clock" id="tb-clock">${SCR.clockTxt()}</span>
    <button type="button" class="livechip ${S.onAir?'on':''}" data-act="onair" aria-pressed="${S.onAir}">
      <span class="d"></span>${S.onAir?t('onair'):t('offline')}</button>
    <button type="button" class="langbtn" data-act="lang" aria-label="${t('switch_lang')}" title="${t('switch_lang')}">
      ${U.icon('globe')} ${S.lang==='ar'?'EN':'AR'}</button>
    <button type="button" class="iconbtn" data-act="about" aria-label="${t('about')}" title="${t('about')}">${U.icon('info')}</button>`;


  const airbarHTML = () => {
    const on = Object.keys(S.gfx).filter(k=>S.gfx[k]);
    const prog = (S.cams.find(c=>c.id===S.program)||{}).name;
    const rec = (S.cams||[]).some(c=>c.iso);
    const str = (S.dests||[]).filter(d=>d.st==='on').length;
    return `<div class="airbar ${S.onAir?'on':'off'}" id="oa-airbar">
      <span class="ab-live"><span class="d"></span>${S.onAir?t('air_bar'):t('offline')}</span>
      <span class="ab-i">${t('prog_src')}: <b class="num">${esc(S.program||'—')}</b>${prog?` <span class="ab-sub">${esc(nm(prog))}</span>`:''}</span>
      <span class="ab-i">${t('layers_on')}: <b class="num">${on.length}</b>${on.length?`<span class="ab-tags">${on.map(k=>`<span class="ab-tag">${t('layer_'+k)}</span>`).join('')}</span>`:''}</span>
      <span class="ab-i">${t('src_delay')}: <b class="num">${(((window.SRCINFO||[])[(S.cams||[]).findIndex(c=>c.id===S.program)]||{}).delay)||0} ms</b></span>
      <span class="ab-i">${t('rec_lbl')}: <b class="mono">${rec?'ON':'OFF'}</b></span>
      <span class="ab-i">${t('stream_lbl')}: <b class="num">${str}</b></span>
      <span class="ab-end">
        <button type="button" class="btn sm ghost" data-act="undo">${t('undo_n')} <small>Ctrl+Z</small></button>
        <button type="button" class="btn sm ghost" data-act="fallback">${t('fallback_lbl')} <small>B</small></button>
        <button type="button" class="btn sm ghost" data-act="confirm-air-toggle" aria-pressed="${S.confirmAir!==false}">${t('confirm_air_set')} <small>${S.confirmAir===false?'OFF':'ON'}</small></button>
      </span></div>`;
  };


  function logIt(kind, msg){
    S.log = S.log || [];
    S.log.unshift({t:SCR.clockTxt(), k:kind, m:msg});
    if(S.log.length>60) S.log.length=60;
    persist();
  }
  const netHTML = () => S.netDown ? `<div class="netwarn" role="status"><span class="d"></span><b>${t('net_down')}</b></div>` : '';
  function onNet(){
    const down = (typeof navigator!=='undefined' && navigator.onLine===false);
    if(down === !!S.netDown) return;
    S.netDown = down;
    const k = down ? 'log_net' : 'net_back';
    logIt(down?'warn':'ok', {ar:L[k][0], en:L[k][1]});
    if(U && U.toast) U.toast(t(down?'net_down':'net_back'));
    if(root){ const n=root.querySelector('#oa-net'); if(n) n.innerHTML = netHTML(); }
    persist();
  }


  const statebarHTML = () => {
    const cams=S.cams||[], dests=S.dests||[];
    const dead=cams.filter(c=>c.st==='off').length;
    const dOff=dests.filter(d=>d.st!=='on').length;
    const rec=cams.some(c=>c.iso);
    const items=[
      [t('st_data'), S.home&&S.away?t('st_ok_w'):t('st_bad_w'), S.home&&S.away?'ok':'warn'],
      [t('st_src'), dead?`${dead} · ${t('st_bad_w')}`:`${cams.length} · ${t('st_ok_w')}`, dead?'live':'ok'],
      [t('st_stream'), dOff?`${dOff} · ${t('st_bad_w')}`:`${dests.length}/${dests.length} · ${t('st_ok_w')}`, dOff?'live':'ok'],
      [t('st_rec'), rec?t('st_rec_on'):t('st_rec_off'), rec?'ok':'idle'],
      [t('st_save'), S.cfgDirty?t('st_unsaved'):t('st_saved'), S.cfgDirty?'warn':'ok'],
      [t('st_sponsor'), t('st_elsewhere'), 'idle'],
      [t('st_net'), S.netDown?t('st_bad_w'):t('st_ok_w'), S.netDown?'warn':'ok']
    ];
    return `<div class="statebar" id="oa-statebar">${items.map(([k,v,kind])=>
      `<span class="sb-item"><span class="sb-k">${k}</span><span class="sb-v ${kind}"><span class="d"></span>${v}</span></span>`).join('')}</div>`;
  };

  function shell(){
    root.innerHTML = `<div class="app">
      <aside class="side">
        <div class="brand"><span class="mark"><svg viewBox="0 0 120 120" role="img" aria-label="OM AGARM SPORTS">
<title>OM AGARM SPORTS — mark</title>
<g fill="none" stroke="var(--acc)" stroke-width="8"><rect x="12" y="12" width="96" height="96"/></g><path d="M46 108 A62 62 0 0 1 108 46 L108 108 Z" fill="var(--acc)"/>
</svg></span><span class="txt"><b>${t('app_name')}</b><span>${t('app_sub')}</span></span></div>
        <nav class="nav" aria-label="${t('app_name')}">${navHTML()}</nav>
        <div class="who"><span class="av">MA</span><span class="txt"><b>Mohamed A.</b><span>${t('onair')} · Studio 1</span></span></div>
      </aside>
      <div class="main">
        <header class="topbar">${topbarHTML()}</header>
        ${airbarHTML()}
        <div id="oa-net">${netHTML()}</div>
        ${statebarHTML()}
        <div class="view" id="oa-view"></div>
      </div></div>`;
  }

  function render(){
    if(!root) return;
    const v = root.querySelector('#oa-view');
    if(v) v.innerHTML = SCR[S.screen]();
    const tb = root.querySelector('.topbar'); if(tb) tb.innerHTML = topbarHTML();
    const ab = root.querySelector('#oa-airbar'); if(ab) ab.outerHTML = airbarHTML();
    const nt = root.querySelector('#oa-net'); if(nt) nt.innerHTML = netHTML();
    const sb = root.querySelector('#oa-statebar'); if(sb) sb.outerHTML = statebarHTML();
    root.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on', b.dataset.val===S.screen));
    root.querySelectorAll('.js-clock').forEach(el=>el.textContent = SCR.clockTxt());
  }
  window.renderScreen = render;

  function applyLang(){
    const ar = S.lang==='ar';
    root.setAttribute('dir', ar?'rtl':'ltr');
    root.setAttribute('lang', S.lang);
    document.documentElement.setAttribute('dir', ar?'rtl':'ltr');
    document.documentElement.setAttribute('lang', S.lang);
  }


  /* ---- session persistence: the room comes back the way it was left ---- */
  const STORE_KEY='omag-studio-v1';
  function snapshot(){
    return {
      screen:S.screen, onAir:S.onAir, running:S.running, clock:S.clock, half:S.half,
      score:S.score, program:S.program, preview:S.preview, gfx:S.gfx, events:S.events,
      cams:S.cams.map(c=>({id:c.id,st:c.st,iso:c.iso,name:c.name,res:c.res})),
      chans:(S.chans||[]).map(c=>({id:c.id,vol:c.vol,mute:c.mute})),
      layouts:S.layouts||{}, lang:S.lang, notes:S.notes||'',
      undoStack:S.undoStack||[], confirmAir:S.confirmAir!==false, netDown:!!S.netDown,
      cfgVals:S.cfgVals||{}, savedAt:S.savedAt||null, autosave:S.autosave!==false, undoDepth:S.undoDepth||10, toastMs:S.toastMs||2600, layout:S.layout||'full', fallbackCam:S.fallbackCam||null, srcSel:S.srcSel||null, camsExtra:S.camsExtra||[]
    };
  }
  let saveT=null;
  function persist(){
    clearTimeout(saveT);
    saveT=setTimeout(function(){
      if(S.autosave===false) return;
      try{ S.savedAt = new Date().toISOString(); localStorage.setItem(STORE_KEY, JSON.stringify(snapshot())); }catch(e){}
    }, 120);
  }
  function restore(){
    let raw=null; try{ raw=localStorage.getItem(STORE_KEY); }catch(e){ return; }
    if(!raw) return;
    let d=null; try{ d=JSON.parse(raw); }catch(e){ return; }
    if(!d) return;
    ['onAir','running','clock','half','score','program','preview','gfx','events','lang','notes','layouts','undoStack','confirmAir','netDown','savedAt','layout','fallbackCam','srcSel','camsExtra','autosave','undoDepth','toastMs'].forEach(function(k){
      if(d[k]!==undefined && d[k]!==null) S[k]=d[k];
    });
    if(Array.isArray(d.camsExtra)) d.camsExtra.forEach(function(c){
      if(c && c.id && !S.cams.some(function(x){return x.id===c.id;})) S.cams.push(c);
    });
    if(Array.isArray(d.cams)) d.cams.forEach(function(c){
      const t=S.cams.find(function(x){return x.id===c.id;});
      if(t){ t.st=c.st; t.iso=c.iso; }
      else if(c && c.id){ S.cams.push({id:c.id, name:c.name||{ar:c.id,en:c.id}, st:c.st||'standby', res:c.res||'1080p50', iso:!!c.iso}); }
    });
    if(Array.isArray(d.chans)&&S.chans) d.chans.forEach(function(c){
      const t=S.chans.find(function(x){return x.id===c.id;});
      if(t){ t.vol=c.vol; t.mute=c.mute; }
    });
  }

  /* ---- saved layouts: the whole look in one key ---- */
  function saveLayout(slot){
    S.layouts = S.layouts || {};
    S.layouts[slot] = {program:S.program, preview:S.preview, gfx:Object.assign({},S.gfx), layout:S.layout};
    persist();
    return S.layouts[slot];
  }
  function applyLayout(slot){
    const L=(S.layouts||{})[slot]; if(!L) return false;
    S.program=L.program; S.preview=L.preview; S.gfx=Object.assign({},L.gfx); if(L.layout) S.layout=L.layout;
    render(); persist();
    return true;
  }

  function tick(){
    if(S.running && S.onAir){ S.clock++; }
    if(!root) return;
    const tb=root.querySelector('#tb-clock'); if(tb) tb.textContent = SCR.clockTxt();
    root.querySelectorAll('.js-clock').forEach(el=>el.textContent = SCR.clockTxt());
    if(S.running && S.onAir) persist();
  }

  function go(screen){
    if(!NAV.some(n=>n[0]===screen)) return;
    S.screen = screen;
    if(location.hash.slice(1)!==screen){ try{ history.replaceState(null,'','#'+screen); }catch(e){ location.hash=screen; } }
    render();
    const v=root.querySelector('#oa-view'); if(v) v.scrollTop=0;
  }

  function bind(){
    root.addEventListener('click', e=>{
      const el = e.target.closest('[data-act]');
      if(!el || !root.contains(el)) return;
      const act = el.dataset.act;
      if(window.ACT[act]){ e.preventDefault(); window.ACT[act](el.dataset, el); persist(); }
    });
    root.addEventListener('input', e=>{
      const el = e.target.closest('[data-bind]'); if(!el) return;
      const k = el.dataset.bind, v = el.value;
      if(k==='notes') S.notes = v;
      else if(k==='vol'){ const c=S.chans.find(x=>x.id===el.dataset.id); if(c){ c.vol=+v; c.lvl=Math.round(+v*1.05); } }
      else if(k==='master'){ /* visual only */ }
      else if(k==='home'||k==='away'){ S[k][S.lang] = v; }
      else if(k==='homeColor'){ S.home.color = v; }
      else if(k==='awayColor'){ S.away.color = v; }
      else if(k==='scrub'){ /* visual only */ }
      else { S.cfgDirty = true; }
    });
    root.addEventListener('change', e=>{
      const el = e.target.closest('[data-bind]'); if(!el) return;
      if(['home','away','homeColor','awayColor'].includes(el.dataset.bind)) render();
      if(el.tagName==='SELECT') S.cfgDirty = true;
    });
  }

  document.addEventListener('keydown', e=>{
    const tag = (e.target.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select') return;
    if(e.key==='Escape'){ U.closeModal(); return; }
    if(e.key==='F1'){ e.preventDefault(); ACT.take({val:'go'}); return; }
    if(e.key==='F2'){ e.preventDefault(); ACT.take({val:'cut'}); return; }
    if(e.key==='F3'){ e.preventDefault(); ACT.take({val:'wipe'}); return; }
    if(e.key==='F4'){ e.preventDefault(); ACT.take({val:'fade'}); return; }
    if(e.key==='F5'){ e.preventDefault(); ACT.take({val:'swap'}); return; }
    if((e.ctrlKey||e.metaKey) && (e.key==='z'||e.key==='Z')){ e.preventDefault(); ACT.undo(); persist(); return; }
    if(e.key==='b'||e.key==='B'){ e.preventDefault(); ACT.fallback(); return; }
    if(S.screen==='cams' && /^[1-6]$/.test(e.key)){
      const cam = S.cams[+e.key-1]; if(!cam) return;
      e.preventDefault();
      if(e.shiftKey){ ACT['cam-air']({id:cam.id}); return; }
      S.preview = cam.id; U.toast(`${t('preview')} → ${cam.id}`); render(); persist(); return;
    }
    if(e.shiftKey && /^[1-3]$/.test(e.key)){ e.preventDefault(); const ok=window.OA.applyLayout('L'+e.key); U.toast(ok?t('preset_saved'):t('preset_saved')); persist(); return; }
    const idx = NAV.findIndex(n=>n[2]===e.key);
    if(idx>-1){ go(NAV[idx][0]); }
  });

  window.addEventListener('hashchange', ()=>{
    const h=location.hash.slice(1);
    if(NAV.some(n=>n[0]===h) && h!==S.screen){ S.screen=h; render(); }
  });

  function mount(el){
    root = el; U.rootEl = el;
    const h = (location.hash||'').slice(1);
    if(NAV.some(n=>n[0]===h)) S.screen = h;
    restore();
    if(!S.fallbackCam && S.cams && S.cams.length){
      const alive = S.cams.filter(c=>c.st!=='off' && c.id!==S.program);
      if(alive.length) S.fallbackCam = alive[alive.length-1].id;
    }
    applyLang(); shell(); bind(); render();
    window.addEventListener('offline', onNet);
    window.addEventListener('online', onNet);
    onNet();
    if(timer) clearInterval(timer);
    timer = setInterval(tick, 1000);
    return {render, go};
  }
  return {mount, render, go, applyLang, shell, saveLayout, applyLayout, persist, log:logIt, onNet};
})();
