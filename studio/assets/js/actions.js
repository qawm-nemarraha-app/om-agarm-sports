/* all interactions */
window.ACT = (function(){
  const {t,nm,esc,btn,chip,st,modal,closeModal,toast} = U;

  const SCENE_GFX = [['score','bug'],['score','bug'],[],['score'],['stats','bug'],['ticker','bug']];
  const playerList = () => [P.p1,P.p2,P.p3,P.p4,P.p5,P.p6,P.p7,P.p8];
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  function render(){ window.renderScreen(); }
  const logIt = (kind,key) => { try{ window.OA.log(kind,{ar:L[key][0],en:L[key][1]}); }catch(e){} };


  /* ---- air guard + undo stack: nothing reaches air unconfirmed or unrecoverable ---- */
  function pushUndo(){
    S.undoStack = S.undoStack || [];
    S.undoStack.push(JSON.stringify({program:S.program,preview:S.preview,
      gfx:Object.assign({},S.gfx),score:S.score.slice()}));
    const cap=S.undoDepth||10;
    while(S.undoStack.length>cap) S.undoStack.shift();
  }
  const delayOf = id => { const i=(S.cams||[]).findIndex(c=>c.id===id); const m=(window.SRCINFO||[])[i]; return m&&m.delay?(m.delay+' ms'):'—'; };
  function airGuard(label, fn){
    if(S.confirmAir===false){ pushUndo(); fn(); return; }
    A._pending = fn;
    modal({title:t('take_air_title'), sub:`${label} · ${t('src_delay')} ${delayOf(S.preview)} · ${t('take_air_body')}`,
      acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('air_confirm_yes'),{cls:'pri',act:'air-go'})}`});
  }

  const A = {
    goto: d => { location.hash = d.val; },

    lang: () => { S.lang = S.lang==='ar'?'en':'ar'; window.OA.applyLang(); window.OA.shell(); render(); },

    onair: () => {
      if(S.onAir){
        modal({title:t('off_air_warn'),sub:t('off_air_body'),
          acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('confirm'),{cls:'dang',act:'onair-confirm'})}`});
      } else { S.onAir=true; toast(t('went_on')); render(); }
    },
    'onair-confirm': () => { S.onAir=false; closeModal(); toast(t('went_off')); render(); },

    about: () => {
      const rows=[
        ['التنقل بين العشر شاشات','real'],['التابات جوه كل شاشة','real'],['النوافذ المنبثقة والتأكيدات','real'],
        ['تبديل عربي/إنجليزي واتجاه RTL/LTR','real'],['حالات فاضي/تحميل/خطأ','real'],
        ['تعديل النتيجة والأحداث والصلاحيات','real'],['ربط الشاشات (كاميرا ← مخرج، جرافيكس ← معاينة)','real'],
        ['الكاميرات والفيديو','sim'],['البث والوجهات ومفاتيح البث','sim'],['مقاييس الصوت','sim'],
        ['أي بيانات حيّة من جهاز أو منصة','sim'],
      ];
      modal({title:t('real_sim_title'),sub:t('real_sim_sub'),body:`
        <div class="legend">${rows.map(([n,k])=>`<div class="item">
          <span class="tag ${k}">${k==='real'?t('state_data'):t('sim_tag')}</span><span>${n}</span></div>`).join('')}</div>
        <div class="note" style="margin-top:12px">الحالة بتتحفظ محليًا على المتصفح (مفتاح omag-studio-v1) وبترجع زي ما كانت بعد إعادة التحميل. مفيش أي بيانات بتتبعت لأي جهاز أو منصة.</div>`,
        acts:btn(t('close'),{cls:'pri',act:'close'})});
    },

    close: () => closeModal(),

    state: d => { S.states[d.key]=d.val; render(); },

    /* cameras */
    cam: d => {
      const c = S.cams.find(x=>x.id===d.id); if(!c) return;
      const [k,l] = c.st==='live'?['ok',t('cam_live')]:c.st==='standby'?['warn',t('cam_standby')]:['idle',t('cam_off')];
      modal({title:`${c.id} — ${nm(c.name)}`,sub:t('cam_detail'),body:`
        ${U.kv(t('resolution'),'1920×1080')}${U.kv(t('fps'),'50')}${U.kv(t('iso'),c.iso?'ON':'OFF')}
        ${U.kv(t('status'),`<span class="st ${k}"><span class="d"></span>${l}</span>`)}
        <div class="sim-note" style="margin-top:8px">${t('sim_cams')}</div>`,
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('take_air'),{cls:'pri',act:'cam-air',id:c.id})}`});
    },
    'cam-air': d => { closeModal(); airGuard(`${d.id} — ${t('take_air')}`, ()=>{ S.program=d.id; S.preview=d.id; toast(`${d.id} — ${t('take_air')}`); render(); }); },
    'cam-tab': d => { S.camTab=d.val; render(); },
    'clear-log': () => { S.log=[]; toast(t('cleared')); render(); },
    preset: () => toast(t('preset_saved')),

    /* director */
    take: d => {
      const kind = d.val;
      const tr = kind==='go' ? S.transition : kind;
      airGuard(`${t(tr)} → ${S.program===''?'':''}${S.preview}`, ()=>{
        if(kind==='swap'){ const p=S.program; S.program=S.preview; S.preview=p; }
        else { S.program=S.preview; const next=S.cams.find(c=>c.id!==S.program && c.st!=='off'); if(next) S.preview=next.id; }
        S.transition = tr;
        const pg = document.querySelector('#scr-director .mon.pg');
        if(pg){ pg.classList.remove('flash'); void pg.offsetWidth; pg.classList.add('flash'); }
        toast(`${t(tr)} → ${S.program}`);
        logIt('ok','log_take');
        render();
      });
    },
    'air-go': () => { const f=A._pending; A._pending=null; closeModal(); if(f){ pushUndo(); f(); } },
    'confirm-air-toggle': () => { S.confirmAir = S.confirmAir===false; toast(S.confirmAir?t('confirm_air_on'):t('confirm_air_off')); logIt('ok','log_confirm'); render(); },

    /* scenes (design pack screen) */
    'scene-take': d => {
      const c = S.cams.find(x=>x.id===d.id); if(!c) return;
      const g = SCENE_GFX[S.cams.indexOf(c)]||[];
      airGuard(`${nm(c.name)} · ${c.id}`, ()=>{
        S.program = c.id;
        Object.keys(S.gfx).forEach(k=>{ S.gfx[k] = g.indexOf(k)>-1; });
        toast(`${t('scene_take')} → ${c.id}`); logIt('ok','log_take'); render();
      });
    },
    'scene-preview': d => { const c=S.cams.find(x=>x.id===d.id); if(!c) return; S.preview=c.id; toast(`${t('scene_preview')} → ${c.id}`); render(); },
    'scene-fallback': d => { S.fallbackCam = d.id; toast(`${t('scene_fallback_set')} → ${d.id}`); render(); },
    'scene-layout': d => { S.layout = d.val; toast(`${t('scene_take')} · ${d.val}`); render(); },
    'layout-save': d => { if(window.OA.saveLayout(d.val)){ toast(t('preset_saved')); render(); } },
    'layout-apply': d => { const ok=window.OA.applyLayout(d.val); toast(ok?t('preset_saved'):t('undo_empty')); render(); },

    /* sources (design pack screen) */
    'diag-selftest': () => { logIt('ok','log_net'); toast(t('diag_selftest')); render(); },
    'diag-retry': () => { (S.dests||[]).forEach(d=>{ if(d.st!=='on') d.st='on'; }); toast(t('src_retry_ok')); logIt('ok','log_net'); render(); },
    'diag-clear': () => { S.log=[]; toast(t('cleared')); render(); },
    'src-sel': d => { S.srcSel = d.id; render(); },
    'src-test': d => { toast(`${t('src_tested')} · ${d.id}`); logIt('ok','log_net'); render(); },
    'src-retry': d => { const c=S.cams.find(x=>x.id===d.id); if(c){ c.st='live'; toast(`${t('src_retry_ok')} · ${d.id}`); } logIt('ok','log_net'); render(); },
    'src-add-open': () => { S.srcAdd = true; render(); },
    'src-add-cancel': () => { S.srcAdd = false; render(); },
    'src-add-ok': () => {
      const nEl=document.getElementById('src-name'); const name=((nEl&&nEl.value)||'').trim();
      if(!name){ if(nEl) nEl.parentElement.classList.add('err'); return; }
      const id = /^CAM/i.test(name) ? name.toUpperCase() : 'CAM '+name;
      if(S.cams.some(c=>c.id===id)){ toast(id); return; }
      const cam = {id, name:{ar:id,en:id}, st:'standby', res:'1080p50', iso:false};
      S.cams.push(cam);
      S.camsExtra = (S.camsExtra||[]).filter(c=>c.id!==id).concat([cam]);
      S.srcAdd=false; S.srcSel=id; toast(`${t('src_added')} · ${id}`); render();
    },
    fallback: () => {
      const pref = S.fallbackCam ? S.cams.find(x=>x.id===S.fallbackCam && x.st!=='off') : null;
      const c = pref || S.cams.find(x=>x.id!==S.program && x.st!=='off');
      if(!c){ toast(t('fallback_none')); return; }
      airGuard(`${t('fallback_lbl')} → ${c.id}`, ()=>{ S.preview=c.id; S.program=c.id; toast(`${t('fallback_lbl')} → ${c.id}`); logIt('warn','log_fallback'); render(); });
    },
    'trans-settings': () => modal({title:t('trans_settings'),sub:t('transition_note'),
      body:`${U.kv(t('type'),chip(t(S.transition)))}${U.kv(t('duration'),'0.6s')}
        <div class="seg" style="margin-top:8px">${['0.3s','0.6s','1.0s'].map((v,i)=>
          `<button type="button" class="${i===1?'on':''}" data-act="toast" data-val="saved">${v}</button>`).join('')}</div>`,
      acts:btn(t('close'),{cls:'sec',act:'close'})}),

    /* graphics */
    layer: d => {
      const on = !S.gfx[d.id];
      const doIt = ()=>{ S.gfx[d.id]=on; toast(on?t('taken_air'):t('hidden_ok')); render(); };
      if(on) airGuard(`${t('layer_'+d.id)}`, doIt); else { pushUndo(); doIt(); }
    },
    'gfx-tab': d => { S.gfxTab=d.val; render(); },
    'gfx-take': () => airGuard(`${t('layer_score')} + ${t('layer_bug')}`, ()=>{ S.gfx.score=true; S.gfx.bug=true; toast(t('taken_air')); logIt('ok','log_gfx'); render(); }),
    'gfx-hide': () => { pushUndo(); Object.keys(S.gfx).forEach(k=>S.gfx[k]=false); toast(t('hidden_ok')); logIt('ok','log_hide'); render(); },
    score: d => {
      const i = d.id==='home'?0:1; const v = parseInt(d.val,10);
      S.score[i] = Math.max(0, S.score[i]+v); render();
    },

    /* match */
    event: d => {
      const type = d.val;
      const opts = playerList().map((p,i)=>`<option value="${i}">${esc(nm(p))}</option>`).join('');
      modal({title:`${t('add_event')} — ${t(type)}`,sub:t('pick_player'),body:`
        <div><span class="lbl">${t('player')}</span><div class="field"><select id="ev-p">${opts}</select></div></div>
        <div style="margin-top:9px"><span class="lbl">${t('team')}</span><div class="field"><select id="ev-t">
          <option value="home">${esc(nm(S.home))}</option><option value="away">${esc(nm(S.away))}</option></select></div></div>
        <div class="note" style="margin-top:10px">${t('minute')}: ${fmt(S.clock)}</div>`,
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('save'),{cls:'pri',act:'event-add',val:type})}`});
    },
    'event-add': d => {
      const pi = parseInt(document.getElementById('ev-p').value,10);
      const team = document.getElementById('ev-t').value;
      const p = playerList()[pi];
      S.events.unshift({m:fmt(S.clock),type:d.val,team,p});
      if(d.val==='goal') S.score[team==='home'?0:1]++;
      closeModal(); toast(t('event_added')); render();
    },
    'event-edit': d => {
      const i = parseInt(d.val,10); const e = S.events[i]; if(!e) return;
      modal({title:t('edit'),sub:`${e.m} · ${t(e.type)}`,body:`<div class="note">${esc(nm(e.p)||'—')}</div>`,
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('del'),{cls:'dang',act:'event-del',val:i})}`});
    },
    'event-del': d => { S.events.splice(parseInt(d.val,10),1); closeModal(); render(); },
    undo: () => {
      const stack = S.undoStack||[];
      if(!stack.length){ toast(t('undo_empty')); return; }
      let d=null; try{ d=JSON.parse(stack.pop()); }catch(e){ return; }
      if(d.program!==undefined) S.program=d.program;
      if(d.preview!==undefined) S.preview=d.preview;
      if(d.gfx) S.gfx=d.gfx;
      if(Array.isArray(d.score)) S.score=d.score;
      toast(t('undid')); logIt('ok','log_undo'); render();
    },
    'clock-toggle': () => { S.running=!S.running; toast(S.running?t('resume'):t('pause')); render(); },

    /* replay */
    speed: () => { toast(t('saved')); },
    'save-clip': () => {
      modal({title:t('save_moment'),sub:`${S.preview} · ${fmt(S.clock)}`,body:`
        <div><span class="lbl">${t('clip_name')}</span><div class="field"><input id="clip-name" value="${t('goal')} — ${esc(nm(S.home))} ${Math.floor(S.clock/60)}'"></div></div>`,
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('save'),{cls:'pri',act:'clip-add'})}`});
    },
    'clip-add': () => {
      const name = (document.getElementById('clip-name')||{}).value || 'Clip';
      S.clips.unshift({id:S.clipSeq++, name:{ar:name,en:name}, dur:'00:10.0', cam:S.preview, st:'ok'});
      closeModal(); toast(t('clip_saved')); render();
    },
    'clip-del': d => {
      modal({title:t('delete_clip'),sub:t('delete_clip_body'),
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('del'),{cls:'dang',act:'clip-del-ok',val:d.id})}`});
    },
    'clip-del-ok': d => { S.clips = S.clips.filter(c=>String(c.id)!==String(d.id)); closeModal(); toast(t('deleted')); render(); },

    /* audio */
    mute: d => { const c=S.chans.find(x=>x.id===d.id); if(c){ c.mute=!c.mute; } logIt('warn','log_mute'); render(); },
    solo: d => { S.chans.forEach(c=>c.mute = c.id!==d.id); render(); },
    'mute-all': () => { S.chans.forEach(c=>c.mute=true); toast(t('mute_all')); render(); },

    /* stream */
    'dest-on': d => {
      const dest = S.dests.find(x=>x.id===d.id);
      modal({title:t('start_stream'),sub:U.fill(t('start_stream_body'),{x:nm(dest.n)}),
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('start'),{cls:'pri',act:'dest-on-ok',val:d.id})}`});
    },
    'dest-on-ok': d => { const x=S.dests.find(v=>v.id===d.id); if(x){x.st='on';} closeModal(); toast(t('started')); render(); },
    'dest-off': d => {
      modal({title:t('stop')+' — '+nm(S.dests.find(x=>x.id===d.id).n),sub:t('sim_line'),
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('stop'),{cls:'dang',act:'dest-off-ok',val:d.id})}`});
    },
    'dest-off-ok': d => { const x=S.dests.find(v=>v.id===d.id); if(x){x.st='off';} closeModal(); toast(t('stopped_ok')); render(); },
    key: () => modal({title:t('key_blocked'),sub:t('key_blocked_body'),acts:btn(t('close'),{cls:'sec',act:'close'})}),

    /* config */
    'cfg-sec': d => { S.cfgSection=d.val; render(); },
    'cfg-set': d => {
      const raw=d.val, v = raw==='true'?true : raw==='false'?false : (/^-?\d+$/.test(raw)?+raw:raw);
      if(d.key==='confirmAir') S.confirmAir=v;
      else if(d.key==='autosave') S.autosave=v;
      else if(d.key==='undoDepth') S.undoDepth=v;
      else if(d.key==='lang') S.lang = (v==='English'?'en':'ar');
      else { S.cfgVals=S.cfgVals||{}; S.cfgVals[d.key]=v; }
      S.cfgDirty=true; render();
    },
    'q-autosave': () => { S.autosave = S.autosave===false; toast(S.autosave!==false?t('q_on'):t('q_off')); render(); },
    'q-set': d => {
      if(d.key==='undoDepth') S.undoDepth = parseInt(d.val,10)||10;
      if(d.key==='toastMs') S.toastMs = (parseInt(d.val,10)||2.6)*1000;
      render();
    },
    'cfg-save': () => { S.cfgDirty=false; toast(t('changes_saved')); render(); },
    'cfg-reset': () => { S.cfgDirty=false; render(); },
    profile: () => toast(t('saved')),

    /* roles */
    perm: d => {
      const r=+d.id, c=+d.val; const cur=S.perms[r][c];
      S.perms[r][c] = cur===1?0.5:(cur===0.5?0:1);
      render();
    },
    role: d => { S.roleIdx=+d.val; render(); },
    'add-role': () => modal({title:t('add_role'),body:`
        <div><span class="lbl">${t('role_name')}</span><div class="field"><input id="role-name" placeholder="${t('role_name')}"></div></div>`,
        acts:`${btn(t('cancel'),{cls:'sec',act:'close'})}${btn(t('add'),{cls:'pri',act:'role-add'})}`}),
    'role-add': () => {
      const el=document.getElementById('role-name'); const v=(el&&el.value||'').trim();
      if(!v){ if(el) el.parentElement.classList.add('err'); return; }
      S.roles.push({ar:v,en:v}); S.perms.forEach(row=>row.push(0));
      closeModal(); toast(t('role_added')); render();
    },

    toast: d => toast(t(d.val)),
  };
  return A;
})();
