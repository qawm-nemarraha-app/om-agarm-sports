/* screen renderers — pure functions of S */
window.SCR = (function(){
  const {t,nm,esc,icon,panel,kv,btn,chip,st,meter,mon,stateTabs,stateBody} = U;
  const N = v => `<span class="num">${v}</span>`;
  const teamNm = k => esc(nm(S[k]));
  const halfLabel = () => S.half===2?t('half2'):t('half1');
  const camSt = c => {
    if(c.st==='off') return ['idle', t('cam_off')];
    if(S.onAir && c.id===S.program) return ['air', t('live')];
    if(c.id===S.program) return ['warn', t('program')];
    if(c.id===S.preview) return ['ok', t('preview')];
    return c.st==='live' ? ['ok', t('cam_live')] : ['idle', t('cam_standby')];
  };
  const clockTxt = () => `${String(Math.floor(S.clock/60)).padStart(2,'0')}:${String(S.clock%60).padStart(2,'0')}`;

  const mhead = (key, en, acts) => `<div class="mhead">
      <h2>${t('nav_'+key)} <span class="en">${en}</span></h2>
      <div class="acts">${acts||''}</div></div>`;

  const simNote = txt => `<div class="sim-note"><span class="st sim">${t('sim_tag')}</span><span>${txt}</span></div>`;

  const scoreBug = () => `<div class="sbwrap"><div class="sb">
      <div class="tm"><span class="dot" style="background:${S.home.color}"></span>${teamNm('home')}</div>
      <div class="mid js-clock">${clockTxt()}</div>
      <div class="sc"><span>${S.score[0]}</span><span style="opacity:.45">-</span><span>${S.score[1]}</span></div>
      <div class="tm">${teamNm('away')}<span class="dot" style="background:${S.away.color}"></span></div>
    </div></div>`;

  /* ---------------- dashboard ---------------- */
  function dash(){
    const match = panel({title:t('match_state'),hint:t('match_comp'),body:`
      <div class="scorebox">
        <div class="team"><span class="badge" style="color:${S.home.color}">${S.home.short}</span><span class="nm">${teamNm('home')}</span></div>
        <div class="col" style="align-items:center;gap:2px">
          <div class="bigscore">${S.score[0]} <span style="opacity:.4">-</span> ${S.score[1]}</div>
          <div class="row" style="gap:6px">${chip(halfLabel())}${st(S.onAir?'air':'idle',S.onAir?t('live'):t('offline'))}</div>
        </div>
        <div class="team"><span class="badge" style="color:${S.away.color}">${S.away.short}</span><span class="nm">${teamNm('away')}</span></div>
      </div>
      <div class="row" style="justify-content:space-between">
        <span class="tiny mut">${t('clock')}</span>
        <span class="num js-clock" style="font-size:var(--fs-20)">${clockTxt()}</span>
      </div>
      <div class="row" style="gap:6px">
        ${btn(S.running?t('pause'):t('resume'),{cls:'sm sec',act:'clock-toggle'})}
        ${btn(t('nav_match'),{cls:'sm ghost',act:'goto',val:'match'})}
      </div>
      <div class="note">${t('breadcrumb')} · ${t('venue')}</div>`});

    const sig = panel({title:t('signal'),hint:'RTMP · local',body:`
      ${kv(t('uptime'),N('01:42:18'))}${kv(t('bitrate'),N('6.2 Mbps'))}${kv(t('dropped'),N('0.02%'))}
      <div class="row" style="justify-content:space-between"><span class="tiny mut">${t('signal')}</span>${st('ok',t('active'))}</div>
      ${meter([62,70,66,74,68,72,70,76,72,68,74,70,66,72,78,70])}`});

    const outs = panel({title:t('outputs'),hint:'4',body:S.dests.map(d=>`
      <div class="row sp" style="padding:4px 0">
        <span class="row" style="gap:7px"><span class="mono" style="font-size:var(--fs-9_5);color:var(--acc)">${d.code}</span>${esc(nm(d.n))}</span>
        ${st(d.st==='on'?'ok':d.st==='warn'?'warn':'idle', d.st==='on'?t('streaming'):d.st==='warn'?t('unstable'):t('stopped'))}
      </div>`).join('') + `<div class="sim-note" style="margin-top:6px">${t('sim_stream')}</div>`});

    const quick = panel({title:t('quick'),body:`<div class="quickgrid">
      ${[['director','nav_director'],['cams','nav_cams'],['gfx','nav_gfx'],['match','nav_match'],['replay','nav_replay'],['stream','nav_stream']]
        .map(([k,l])=>`<button type="button" data-act="goto" data-val="${k}"><span class="t">${t(l)}</span><span class="s">${t('sub_'+k)}</span></button>`).join('')}
    </div>`});

    const mv = panel({title:t('multiview'),hint:chip(t('live')),body:`
      <div class="mv grow-body">
        ${S.cams.map(c=>mon({cls:c.id===S.program?'pg':(c.id===S.preview?'pv':''),label:c.id,sim:true,act:'cam',id:c.id,
          cap:[c.id, c.st==='off'?t('no_signal'):c.res]})).join('')}
      </div>`});

    const alerts = panel({title:t('alerts'),body:`
      ${S.log.slice(0,3).map(l=>`<div class="logrow"><span class="t">${l.t}</span>
        <span class="st ${l.k==='err'?'err':l.k==='warn'?'warn':'ok'}"><span class="d"></span></span>
        <span class="grow">${esc(nm(l.m))}</span></div>`).join('')}
      ${btn(t('signal_log'),{cls:'sm ghost block',act:'goto',val:'cams'})}`});

    const audioMini = panel({title:t('channels'),hint:t('master'),body:S.chans.slice(0,4).map(c=>`
      <div class="row sp" style="gap:10px;padding:3px 0">
        <span class="tiny" style="min-width:70px">${esc(nm(c.n))}</span>
        <div class="grow">${meter([c.mute?2:c.lvl*0.6,c.mute?2:c.lvl*0.8,c.mute?2:c.lvl*0.7,c.mute?2:c.lvl])}</div>
        <span class="num tiny" style="min-width:38px;text-align:end">${c.mute?'—':c.db.toFixed(1)}</span>
      </div>`).join('') + `<div class="sim-note" style="margin-top:4px">${t('sim_audio')}</div>`});

    return `<div class="screen s-dash" id="scr-dash">
      ${mhead('dash','DASHBOARD', chip(t('level')+': '+t('level_center'),{dot:'background:var(--acc)'}) + chip(t('onair'),{dot:'background:var(--live)'}) + btn(t('about'),{cls:'ghost sm',act:'about'}))}
      <div class="grid g3">${match}${sig}${outs}</div>
      <div class="dash-mid">${quick}${mv}</div>
      <div class="dash-bot">${alerts}${audioMini}
        ${panel({title:t('notes'),body:`<textarea class="field" data-bind="notes" rows="3" style="height:auto;resize:none" placeholder="${t('note_ph')}">${esc(S.notes)}</textarea>
          <div class="note">${t('audit')}: 20:41 — ${t('saved_note')}</div>`})}
      </div>
    </div>`;
  }

  /* ---------------- director ---------------- */
  function director(){
    const pv = mon({cls:'pv',sim:true,label:S.preview,cap:[S.preview,`${t('preview')} · 1080p50`]});
    const pg = mon({cls:'pg',sim:true,label:S.program,cap:[S.program,`${t('program')} · 1080p50`],body: S.gfx.score?scoreBug():''});
    const trans = `<button type="button" class="btn pri take-go" data-act="take" data-val="go">
        ${t('air_go')}<small>F1</small></button>
      <span class="trans-sep"></span>
      ${[['cut','cut','F2'],['wipe','wipe','F3'],['fade','fade','F4'],['swap','swap','F5']]
        .map(([k,l,kd])=>`<button type="button" class="btn sec sm" data-act="take" data-val="${k}">
        ${t(l)}<small>${kd}</small></button>`).join('')}`;
    return `<div class="screen s-director" id="scr-director">
      ${mhead('director','LIVE DIRECTOR', chip(t('transition')+': '+t(S.transition)) + btn(t('trans_settings'),{cls:'ghost sm',act:'trans-settings'}))}
      <div class="dir-mon">${pv}${pg}</div>
      <div class="transbar">${trans}</div>
      <div class="dir-bottom">
        ${panel({title:t('multiview'),hint:chip(t('sources')),body:`<div class="mv grow-body">
          ${S.cams.map(c=>mon({cls:c.id===S.program?'pg':(c.id===S.preview?'pv':''),label:c.id,sim:true,act:'cam',id:c.id,
            cap:[c.id,c.st==='off'?t('no_signal'):c.res]})).join('')}
        </div>`})}
        <div class="col" style="gap:12px;min-height:0">
          ${panel({title:t('shortcuts'),body:`<div class="keylist">
            ${[[['F1'],t('air_go')],[['F2'],t('cut')],[['F3'],t('wipe')],[['F4'],t('fade')],[['F5'],t('swap')],[['1-6'],t('sources')],[['Ctrl+Z'],t('undo_n')],[['B'],t('fallback_lbl')]]
              .map(([k,l])=>`<div class="kv"><span class="mut">${l}</span><span class="hotrow">${k.map(x=>`<span class="keycap">${x}</span>`).join('')}</span></div>`).join('')}
          </div>`})}
          ${panel({title:t('transition'),body:`<div class="row sp"><span class="tiny mut">${t('type')}</span>${chip(t(S.transition))}</div>
            <div class="row sp"><span class="tiny mut">${t('duration')}</span><span class="num">0.6s</span></div>
            <div class="sim-note">${t('transition_note')}</div>`})}
        </div>
      </div>
    </div>`;
  }

  /* ---------------- cameras ---------------- */
  function cams(){
    const tab = S.camTab||'sources';
    const list = tab==='sources'
      ? `<div class="camlist">${S.cams.map(c=>{const [k,l]=camSt(c);return `
          <div class="camrow ${c.id===S.program?'on':''}" data-act="cam" data-id="${c.id}" role="button" tabindex="0">
            <span class="id">${c.id}</span>
            <span class="col"><span class="nm">${esc(nm(c.name))}</span><span class="meta">${c.res} · ${c.iso?t('iso'):'—'}</span></span>
            ${st(k,l)}
            <span class="acts">
              <button type="button" class="btn sm ghost" data-act="cam-air" data-id="${c.id}">${t('take_air')}</button>
              <button type="button" class="btn sm sec" data-act="cam" data-id="${c.id}">${t('details')}</button>

            </span>
          </div>`}).join('')}</div>`
      : stateBody('log', S.log.map(l=>`<div class="logrow"><span class="t">${l.t}</span>
          <span class="st ${l.k==='err'?'err':l.k==='warn'?'warn':'ok'}"><span class="d"></span></span>
          <span class="grow">${esc(nm(l.m))}</span></div>`).join(''));

    const cur = S.cams.find(c=>c.id===S.preview)||S.cams[0];
    return `<div class="screen s-cams" id="scr-cams">
      <div class="col" style="gap:12px;min-height:0">
        ${mhead('cams','CAMERAS', `<div class="tabs" style="border:0">
          <button type="button" data-act="cam-tab" data-val="sources" class="${tab==='sources'?'on':''}">${t('sources')}</button>
          <button type="button" data-act="cam-tab" data-val="log" class="${tab==='log'?'on':''}">${t('signal_log')}</button></div>`)}
        ${panel({cls:'grow-body',title:tab==='sources'?t('sources'):t('signal_log'),hint:tab==='sources'?chip(S.cams.filter(c=>c.st==='live').length+' / '+S.cams.length):btn(t('clear'),{cls:'sm ghost',act:'clear-log'}),
          body:`${simNote(t('sim_cams'))}<div class="grow-body scroll">${list}</div>`})}
      </div>
      <div class="col" style="gap:12px;min-height:0">
        ${panel({title:t('cam_detail'),hint:chip(S.preview),body:`
          ${kv(t('name'),esc(nm(cur.name)))}
          ${kv(t('resolution'),N('1920×1080'))}${kv(t('fps'),N('50'))}
          ${kv(t('iso'),cur.iso?st('ok','ON'):st('idle','OFF'))}${kv(t('tally'),st(S.onAir&&cur.id===S.program?'air':'idle',S.onAir&&cur.id===S.program?t('live'):t('offline')))}
          <div class="row" style="gap:6px;margin-top:6px">${btn(t('take_air'),{cls:'sm pri',act:'cam-air',id:S.preview})}${cur.st==='off'?btn(t('fallback_lbl'),{cls:'sm sec',act:'fallback'}):''}${btn(t('save_preset'),{cls:'sm ghost',act:'preset'})}</div>`})}
        ${panel({cls:'grow-body',title:t('signal'),body:`<div class="grow-body">${meter([40,52,48,60,55,62,58,66,60,64,58,62,55,60,64,58,62,66,60,58])}</div>
          <div class="note">${t('sim_cams')}</div>`})}
      </div>
    </div>`;
  }

  /* ---------------- graphics ---------------- */
  function gfx(){
    const layers=[['score','layer_score'],['ticker','layer_ticker'],['lineup','layer_lineup'],['stats','layer_stats'],['bug','layer_bug'],['next','layer_next'],['red','layer_red']];
    return `<div class="screen s-gfx" id="scr-gfx">
      ${panel({title:t('gfx_layers'),hint:chip(S.gfxTab==='score'?t('gfx_score'):S.gfxTab==='lineup'?t('lineup'):t('stats')),body:`
        <div class="seg tiny" style="margin-bottom:4px">
          ${[['score','gfx_score'],['lineup','lineup'],['stats','stats']].map(([k,l])=>
            `<button type="button" data-act="gfx-tab" data-val="${k}" class="${S.gfxTab===k?'on':''}">${t(l)}</button>`).join('')}
        </div>
        ${layers.map(([k,l])=>`<div class="layer ${S.gfx[k]?'on':''}">
          <span class="nm">${t(l)}</span>
          <span class="st ${S.gfx[k]?'ok':'idle'}">${S.gfx[k]?t('on_screen'):t('hidden')}</span>
          <button type="button" class="tgl ${S.gfx[k]?'on':''}" data-act="layer" data-id="${k}" aria-label="${t(l)}" aria-pressed="${!!S.gfx[k]}"></button>
        </div>`).join('')}`})}
      ${panel({title:t('program'),hint:chip(S.program),body:`
        <div class="gfx-preview grow-body">${mon({cls:'pg',sim:true,label:'CAM 01',body:`
          ${S.gfx.score?scoreBug():''}
          ${S.gfx.bug?`<div style="position:absolute;inset-block-start:10px;inset-inline-start:10px;font-family:var(--ff-num);font-size:var(--fs-13);color:var(--acc);letter-spacing:.06em">OM AGARM</div>`:''}
          ${S.gfx.next?`<div style="position:absolute;inset-block-end:36px;inset-inline-start:12px;background:var(--acc-a92);border:1px solid var(--line);border-inline-start:3px solid var(--acc);border-radius:8px;padding:5px 9px;font-size:var(--fs-10)">${t('next_event')}: ${t('goal')} — ${esc(nm(P.p1))} 23'</div>`:''}
          ${S.gfx.ticker?`<div class="tickerbar"><span style="color:var(--acc)">NEWS</span> كفر الحاج علي يقدم شوطًا ثانيًا أفضل بعد تبديل كريم السيد …</div>`:''}`})}</div>
        <div class="row" style="gap:6px">${btn(t('gfx_take'),{cls:'sm pri',act:'gfx-take'})}${btn(t('gfx_hide'),{cls:'sm ghost',act:'gfx-hide'})}</div>
        <div class="note">${t('gfx_preview_note')}</div>`})}
      ${panel({title:t('gfx_data'),body:`
        <div><span class="lbl">${t('team_home')}</span><div class="field"><input value="${esc(nm(S.home))}" data-bind="home"></div></div>
        <div><span class="lbl">${t('team_away')}</span><div class="field"><input value="${esc(nm(S.away))}" data-bind="away"></div></div>
        <div class="row" style="gap:8px">
          <div style="flex:1"><span class="lbl">${t('color_home')}</span><div class="field"><input class="mono" value="${S.home.color}" data-bind="homeColor"></div></div>
          <div style="flex:1"><span class="lbl">${t('color_away')}</span><div class="field"><input class="mono" value="${S.away.color}" data-bind="awayColor"></div></div>
        </div>
        <div class="row sp"><span class="lbl" style="margin:0">${t('score')}</span>
          <span class="row" style="gap:5px">
            <button type="button" class="btn sm sec" data-act="score" data-id="home" data-val="-1">−</button>
            <span class="num" style="font-size:var(--fs-18)">${S.score[0]} - ${S.score[1]}</span>
            <button type="button" class="btn sm sec" data-act="score" data-id="away" data-val="1">+</button>
          </span></div>
        <div class="kv"><span class="mut">${t('clock')}</span><span class="num js-clock" style="font-size:var(--fs-14)">${clockTxt()}</span></div>
        <div class="kv"><span class="mut">${t('next_event')}</span><b>${t('goal')} · ${esc(nm(P.p1))} 23'</b></div>
        <div class="sim-note">${t('sim_line')}</div>`})}
    </div>`;
  }

  /* ---------------- match ---------------- */
  function match(){
    const types=[['goal','goal','G'],['yellow','yellow','Y'],['red','red','R'],['sub','sub','S'],['pen','pen','P'],['var','var','VAR']];
    const rows = S.events.map((e,i)=>`<tr>
        <td class="mono">${e.m}</td>
        <td>${st(e.type==='goal'?'ok':e.type==='yellow'?'warn':e.type==='red'?'err':'idle', t(e.type==='pen'?'pen':e.type==='var'?'var':e.type==='kick'?'kick':e.type))}</td>
        <td>${esc(nm(S[e.team]))}</td>
        <td>${e.p?esc(nm(e.p)):'—'}${e.inp?` <span class="mut">← ${esc(nm(e.inp))}</span>`:''}</td>
        <td class="end"><button type="button" class="btn sm ghost" data-act="event-edit" data-val="${i}">${t('edit')}</button></td>
      </tr>`).join('');
    return `<div class="screen s-match" id="scr-match">
      <div class="col" style="gap:12px;min-height:0">
        ${panel({title:t('quick_log'),hint:chip(t('match_comp')),body:`<div class="eventbtns">
          ${types.map(([k,l,c])=>`<button type="button" data-act="event" data-val="${k}">
            <span class="t">${t(l)}</span><span class="s">${t('pick_player')}</span><span class="k">${c}</span></button>`).join('')}
        </div>`})}
        ${panel({cls:'grow-body',title:t('notes'),body:`<textarea class="field grow-body" data-bind="notes" style="height:auto;resize:none;min-height:70px" placeholder="${t('note_ph')}">${esc(S.notes)}</textarea>
          <div class="note">${t('audit')}: 20:41 — ${esc(nm(P.p4))} 62' ${t('yellow')}</div>`})}
      </div>
      <div class="col" style="gap:12px;min-height:0">
        ${panel({title:t('score'),hint:chip(halfLabel()),body:`
          <div class="scorebox">
            <div class="team"><span class="badge" style="color:${S.home.color}">${S.home.short}</span><span class="nm">${teamNm('home')}</span></div>
            <div class="col" style="align-items:center"><div class="bigscore">${S.score[0]} <span style="opacity:.4">-</span> ${S.score[1]}</div>
              <span class="num js-clock" style="font-size:var(--fs-15)">${clockTxt()}</span></div>
            <div class="team"><span class="badge" style="color:${S.away.color}">${S.away.short}</span><span class="nm">${teamNm('away')}</span></div>
          </div>
          <div class="row" style="gap:6px;justify-content:center">${btn(S.running?t('pause'):t('resume'),{cls:'sm sec',act:'clock-toggle'})}${btn(t('undo'),{cls:'sm ghost',act:'undo'})}</div>`})}
        ${panel({cls:'grow-body',title:t('events_log'),hint:stateTabs('events'),body:`
          <div class="grow-body scroll">${stateBody('events', `<table class="tbl">
            <thead><tr><th>${t('minute')}</th><th>${t('type')}</th><th>${t('team')}</th><th>${t('player')}</th><th class="end">${t('action')}</th></tr></thead>
            <tbody>${rows}</tbody></table>`)}</div>`})}
      </div>
    </div>`;
  }

  /* ---------------- replay ---------------- */
  function replay(){
    const clipsOk = `<table class="tbl"><thead><tr><th>${t('name')}</th><th>${t('duration')}</th><th>${t('sources')}</th><th>${t('status')}</th><th class="end">${t('action')}</th></tr></thead>
      <tbody>${S.clips.map(c=>`<tr><td>${esc(nm(c.name))}</td><td class="mono">${c.dur}</td><td class="mono">${c.cam}</td>
        <td>${st(c.st==='ok'?'ok':'idle', c.st==='ok'?t('saved'):t('loading'))}</td>
        <td class="end"><button type="button" class="btn sm ghost" data-act="clip-del" data-id="${c.id}">${t('del')}</button></td></tr>`).join('')}</tbody></table>`;
    return `<div class="screen s-replay" id="scr-replay">
      <div class="col" style="gap:12px;min-height:0">
        ${panel({title:S.preview,hint:chip('0.25×'),body:`<div class="rp-mon">${mon({cls:'pv',sim:true,label:S.preview,cap:[S.preview,'REPLAY']})}</div>`})}
        ${panel({title:t('timeline'),body:`
          <input type="range" min="0" max="60" value="34" data-bind="scrub" aria-label="${t('timeline')}">
          <div class="row sp"><span class="mono xs">20:40:04</span><span class="mono xs">20:40:34</span><span class="mono xs">20:41:04</span></div>
          <div class="row wrap" style="gap:6px;margin-top:4px">
            ${btn(t('in_mark'),{cls:'sm sec',act:'toast',val:'saved'})}${btn(t('out_mark'),{cls:'sm sec',act:'toast',val:'saved'})}
            <div class="seg tiny">${['0.25','0.5','1'].map(s=>`<button type="button" data-act="speed" data-val="${s}" class="${s==='0.25'?'on':''}">${s}×</button>`).join('')}</div>
            ${btn(t('save_moment'),{cls:'sm pri',act:'save-clip'})}
          </div>`})}
        ${panel({cls:'grow-body',title:t('sources'),body:`<div class="presets">${['CAM 01','CAM 02','CAM 03','CAM 04','CAM 05'].map((c,i)=>
          mon({cls:i===1?'pv':'',act:'cam',id:c,sim:true})).join('')}</div>`})}
      </div>
      <div class="col" style="gap:12px;min-height:0">
        ${panel({cls:'grow-body',title:t('clips'),hint:stateTabs('clips'),body:`<div class="grow-body scroll">${stateBody('clips',clipsOk)}</div>`})}
        ${panel({title:t('limits'),body:`<div class="note">${t('transition_note')}</div>
          ${kv(t('sources'),N('4 / 6'))}${kv(t('speed'),N('0.25×')+' <span class="st warn">'+t('need_verify')+'</span>')}${kv(t('duration'),N('84 GB'))}`})}
      </div>
    </div>`;
  }

  /* ---------------- audio ---------------- */
  function audio(){
    const strips = S.chans.map(c=>`<div class="strip ${c.mute?'off':''}">
        <span class="nm">${esc(nm(c.n))}</span>
        ${meter(Array.from({length:6},(_,i)=>c.mute?3:Math.max(6,c.lvl-(i*4))),'v')}
        <span class="db">${c.db==null?'—':c.db.toFixed(1)}</span>
        <input type="range" min="0" max="100" value="${c.vol}" data-bind="vol" data-id="${c.id}" aria-label="${esc(nm(c.n))}">
        <div class="row" style="gap:4px">
          <button type="button" class="btn sm ${c.mute?'dang':'sec'}" data-act="mute" data-id="${c.id}" aria-pressed="${c.mute}" style="height:22px;padding:0 6px;font-size:var(--fs-9)">M</button>
          <button type="button" class="btn sm sec" data-act="solo" data-id="${c.id}" style="height:22px;padding:0 6px;font-size:var(--fs-9)">S</button>
        </div>
      </div>`).join('');
    return `<div class="screen s-audio" id="scr-audio">
      ${mhead('audio','AUDIO', chip(t('master')+': −6.2 dB') + btn(t('mute_all'),{cls:'ghost sm',act:'mute-all'}) + btn(t('save'),{cls:'pri sm',act:'toast',val:'scene_saved'}))}
      <div class="strips">${strips}
        <div class="strip master">
          <span class="nm">${t('master')} · PROGRAM</span>
          <div class="meter v" style="flex:1;width:22px;min-height:60px">
            ${[60,72,66,80,88,70,76,64,72,68].map(v=>`<i class="${v>86?'r':'g'}" style="height:7px"></i>`).join('')}
          </div>
          <span class="num" style="font-size:var(--fs-20)">−6.2</span>
          <input type="range" min="0" max="100" value="78" data-bind="master" aria-label="${t('master')}">
          ${kv(t('bitrate'),N('128 kbps'))}${kv(t('status'),st('ok',t('saved')))}
        </div>
      </div>
      <div class="audio-foot">
        ${panel({title:t('sources'),hint:chip('CAM ← mic'),body:`<div class="row wrap" style="gap:14px">
          ${[['CAM 01','تعليق ١'],['CAM 02','تعليق ١'],['CAM 03','تعليق ٢'],['CAM 04','استاد ١'],['CAM 05','—']].map(([c,m])=>
            `<span class="tiny">${c} ← <b>${m}</b></span>`).join('')}</div>
          <div class="sim-note">${t('sim_audio')}</div>`})}
        ${panel({title:t('no_signal'),cls:'tint',body:`<div class="note">المصدر مختار في الواجهة لكن المكسر مش شايف إشارة. اتأكد من الكابل أو اختر مصدر بديل قبل ما تعتمد عليه في الهواء.</div>
          <div class="row" style="gap:6px">${btn(t('retry'),{cls:'sm sec',act:'toast',val:'saved'})}</div>`})}
      </div>
    </div>`;
  }

  /* ---------------- stream ---------------- */
  function stream(){
    const cards = S.dests.map(d=>`<div class="dest ${d.st==='warn'?'warn':d.st==='off'?'off':''}">
        <div class="top"><span class="logo">${d.code}</span>
          ${st(d.st==='on'?'ok':d.st==='warn'?'warn':'idle', d.st==='on'?t('streaming'):d.st==='warn'?t('unstable'):t('stopped'))}</div>
        <div><div class="nm">${esc(nm(d.n))}</div><div class="meta">${d.res}</div></div>
        <div class="kv" style="padding:2px 0"><span class="mut tiny">${t('bitrate')}</span><b class="mono">${d.br}</b></div>
        <div class="row" style="gap:6px">
          ${d.st==='off'
            ? `<button type="button" class="btn sm sec" data-act="dest-on" data-id="${d.id}">${t('start')}</button>
               <button type="button" class="btn sm ghost" data-act="toast" data-val="need_verify">${t('add')}</button>`
            : `<button type="button" class="btn sm sec" data-act="dest-off" data-id="${d.id}">${t('stop')}</button>
               <button type="button" class="btn sm ghost" data-act="toast" data-val="need_verify">${t('details')}</button>`}
        </div></div>`).join('');

    const connOk = `<div class="row" style="gap:10px;align-items:flex-start">
        ${S.dests.filter(d=>d.st!=='off').map(d=>`<div class="grow"><div class="tiny mut">${esc(nm(d.n))}</div>
          ${meter(Array.from({length:9},(_,i)=>d.st==='warn'?Math.max(8,42-i*4):64+((i*7)%14)))}</div>`).join('')}
      </div>
      <div class="rule"></div>
      <div class="row sp" style="background:var(--acc-05);border:1px solid var(--n-11);border-radius:10px;padding:8px 10px;flex-wrap:wrap;gap:8px">
        <span class="row" style="gap:8px;flex-wrap:wrap">${st('ok',t('backup'))}<span class="tiny mut">${t('backup_note')}</span></span>
        <button type="button" class="btn sm sec" data-act="toast" data-val="started">${t('run_manual')}</button>
      </div>
      <div class="grid g3" style="margin-top:4px">
        ${kv(t('uptime'),N('01:42:18'))}${kv(t('dropped'),N('0.02%'))}${kv(t('retry'),N('2'))}
      </div>
      <div class="sim-note">${t('sim_stream')}</div>`;

    return `<div class="screen s-stream" id="scr-stream">
      ${mhead('stream','MULTISTREAM', chip(t('unstable')+': 1',{dot:'background:var(--warn)'}) + btn(t('refresh'),{cls:'ghost sm',act:'toast',val:'saved'}))}
      <div class="destcards">${cards}</div>
      <div class="stream-bottom">
        ${panel({cls:'grow-body',title:t('connection'),hint:stateTabs('conn'),body:`<div class="grow-body scroll">${stateBody('conn',connOk)}</div>`})}
        ${panel({title:t('stream_keys'),hint:chip(t('hidden')),body:`
          ${['app','yt','fb','tt'].map(k=>{const d=S.dests.find(x=>x.id===k);return `<div class="kv">
            <span class="mut">${esc(nm(d.n))}</span>
            <span class="row" style="gap:6px"><span class="mono">•••••••••• · ${t('hidden')}</span>
            <button type="button" class="btn sm ghost" data-act="key">${t('reveal')}</button></span></div>`}).join('')}
          <div class="note">${t('key_blocked_body')}</div>`})}
      </div>
    </div>`;
  }

  /* ---------------- config ---------------- */
  const SECS=[['general','sec_general'],['ops','cfg_ops'],['gfx','sec_gfx'],['video','sec_video'],['audio','sec_audio'],['encode','sec_encode'],
    ['dest','sec_dest'],['rec','sec_rec'],['offline','cfg_offline'],['ui','cfg_ui'],['cams','sec_cams'],['keys','sec_keys'],
    ['roles','sec_roles'],['logs','sec_logs'],['backup','sec_backup']];
  /* pack P1 tabs: operator comfort, offline plan, interface */
  const L2=(a,b)=>S.lang==='en'?b:a;
  const CFG_TABS={
    ops:{title:['عمليات المشغّل','Operator'],note:['كل حاجة بترىّح المشغّل وقت البث','Everything that makes the shift easier'],fields:[
      {k:'gfxSize',t:['حجم خط الجرافيك','Graphics text size'],type:'seg',opts:['صغير 12','متوسط 14','كبير 16','أكبر 18'],def:'متوسط 14'},
      {k:'gfxDur',t:['مدة ظهور العنصر','Element on-screen time'],type:'seg',opts:['3 ثواني','5 ثواني','7 ثواني','10 ثواني'],def:'5 ثواني'},
      {k:'confirmAir',t:['تأكيد قبل الهواء','Confirm before air'],type:'toggle',own:true,hint:['مودال بيوضّح المصدر والطبقات قبل أي تحويل','A dialog shows the source and layers before anything goes live']},
      {k:'undoDepth',t:['عدد خطوات التراجع','Undo steps'],type:'seg',opts:[5,10,20],own:true},
      {k:'autosave',t:['حفظ تلقائي للحالة','Autosave state'],type:'toggle',own:true,hint:['بيسترجع المشهد والتخطيطات بعد الريلود','Restores the scene and layouts after a reload']},
      {k:'recAuto',t:['تسجيل تلقائي مع بدء البث','Record when the stream starts'],type:'toggle',def:true},
      {k:'streamDelay',t:['تأخير البث','Stream delay'],type:'ro',val:['قراءة فقط — التحكم في طبقة التوزيع','Read only — controlled by the distribution layer']}]},
    offline:{title:['الأوفلاين','Offline'],note:['لو الإنترنت وقع','If the internet drops'],fields:[
      {k:'offPlan',t:['خطة الأوفلاين','Offline plan'],type:'toggle',def:true,hint:['التسجيل بيكمل محليًا، والبث بيرجع لوحده لما الشبكة ترجع','Recording continues locally and the stream reconnects on its own']},
      {k:'offBuf',t:['مدة الاحتفاظ بالمحلي','Local retention'],type:'seg',opts:['ساعة','3 ساعات','طول المباراة'],def:'طول المباراة'},
      {k:'offNote',t:['',''],type:'note',val:['لو الإنترنت وقع: البث بيتوقف عند المشاهدين، التسجيل بيكمل، والاستوديو بيفضل شغال. أول ما الشبكة ترجع بيتم إعادة الاتصال تلقائيًا.','If the internet drops: viewers lose the stream, recording continues, the studio keeps running, and it reconnects automatically when the network returns.']}]},
    ui:{title:['الواجهة','Interface'],note:['اللغة والكثافة','Language and density'],fields:[
      {k:'lang',t:['اللغة','Language'],type:'seg',opts:['عربي','English'],own:true,def:'عربي'},
      {k:'density',t:['كثافة العرض','Density'],type:'seg',opts:['مريح','مضغوط'],def:'مريح'},
      {k:'showKeys',t:['إظهار الاختصارات على الأزرار','Show shortcuts on buttons'],type:'toggle',def:true},
      {k:'theme',t:['الثيم','Theme'],type:'ro',val:['الاستوديو غامق، والمشاهدين فاتح','Studio is dark, viewer app is light']}]}};
  function cfgVal(f){
    if(f.type==='ro') return null;
    if(f.own){ if(f.k==='lang') return S.lang==='en'?'English':'عربي'; return S[f.k]; }
    const v=(S.cfgVals||{})[f.k];
    return v===undefined?f.def:v;
  }
  function cfgTab(sec){
    const sp=CFG_TABS[sec]; if(!sp) return '';
    const rows=sp.fields.map(f=>{
      if(f.type==='note') return `<div class="note">${esc(L2(f.val[0],f.val[1]))}</div>`;
      const cur=cfgVal(f);
      let ctl='';
      if(f.type==='toggle'){
        const on = cur!==false && cur!==undefined;
        ctl=`<button type="button" class="tgl ${on?'on':''}" data-act="cfg-set" data-key="${f.k}" data-val="${on?'false':'true'}" aria-pressed="${on}" aria-label="${esc(L2(f.t[0],f.t[1]))}"></button>`;
      } else if(f.type==='seg'){
        ctl=`<div class="seg">${f.opts.map(o=>`<button type="button" class="${String(cur)===String(o)?'on':''}" data-act="cfg-set" data-key="${f.k}" data-val="${esc(String(o))}">${esc(String(o))}</button>`).join('')}</div>`;
      } else if(f.type==='ro'){
        ctl=`<span class="mono mut">${esc(L2(f.val[0],f.val[1]))}</span>`;
      }
      return `<div class="kv"><span>${esc(L2(f.t[0],f.t[1]))}${f.hint?`<span class="tiny mut" style="display:block">${esc(L2(f.hint[0],f.hint[1]))}</span>`:''}</span>${ctl}</div>`;
    }).join('');
    return panel({title:L2(sp.title[0],sp.title[1]),hint:L2(sp.note[0],sp.note[1]),body:rows});
  }
  function cfgBody(){
    const f=(label,val)=>`<div><span class="lbl">${label}</span><div class="field">${val}</div></div>`;
    if(CFG_TABS[S.cfgSection]) return cfgTab(S.cfgSection);
    switch(S.cfgSection){
      case 'video': return `<div class="cfg-grid">
        ${panel({title:t('sec_video'),body:`<div class="formgrid">
          ${f(t('resolution'),'1920×1080')}${f(t('fps'),'50')}
          ${f('مساحة اللون / Colour space','Rec.709')}${f('نسبة العرض / Aspect','16:9')}
        </div><div class="note">${t('restart_note')}</div>`})}
        ${panel({title:t('sec_encode'),body:`<div class="formgrid">
          ${f('الكوديك / Codec','H.264')}${f(t('bitrate'),'6.0 Mbps')}
          ${f('Keyframe','2s')}${f('المعالج / Encoder','GPU')}
        </div>`})}</div>`;
      case 'rec': return `<div class="cfg-grid">
        ${panel({title:t('sec_rec'),body:`${kv('مسار التسجيل','<span class="mono">D:\\OMAGARM\\REC</span>')}
          ${kv('الصيغة','MP4 · H.264')}${kv('تقسيم الملفات',N('30 min'))}${kv('المساحة',N('84 GB'))}`})}
        ${panel({title:t('sec_backup'),body:`${kv(t('status'),st('ok',t('active')))}${kv('آخر نسخة','20:00')}
          ${kv('الوجهة','NAS · 2 TB')}<div class="note">${t('sim_line')}</div>`})}</div>`;
      case 'cams': return panel({title:t('sec_cams'),body:`<div class="scroll"><table class="tbl"><thead><tr><th>${t('name')}</th><th>${t('resolution')}</th><th>${t('iso')}</th><th>${t('status')}</th></tr></thead>
        <tbody>${S.cams.map(c=>{const[k,l]=camSt(c);return `<tr><td class="mono">${c.id} · ${esc(nm(c.name))}</td><td class="mono">${c.res}</td>
          <td>${c.iso?st('ok','ON'):'—'}</td><td>${st(k,l)}</td></tr>`}).join('')}</tbody></table></div>
        <div class="sim-note">${t('sim_cams')}</div>`});
      case 'keys': return panel({title:t('sec_keys'),body:`<div class="keylist">
        ${[[['F1'],t('cut')],[['F2'],t('wipe')],[['F3'],t('fade')],[['1-6'],t('sources')],[['Space'],t('take')],[['M'],t('mute')]]
          .map(([k,l])=>`<div class="kv"><span class="mut">${l}</span><span class="hotrow">${k.map(x=>`<span class="keycap">${x}</span>`).join('')}</span></div>`).join('')}</div>`});
      case 'dest': return panel({title:t('sec_dest'),body:S.dests.map(d=>`<div class="kv"><span>${esc(nm(d.n))}</span>
        <span class="row" style="gap:6px"><span class="mono">${d.res}</span>${st(d.st==='on'?'ok':d.st==='warn'?'warn':'idle',d.st==='on'?t('streaming'):d.st==='warn'?t('unstable'):t('stopped'))}</span></div>`).join('')+`<div class="sim-note">${t('sim_stream')}</div>`});
      case 'gfx': return panel({title:t('sec_gfx'),body:Object.entries(S.gfx).map(([k,v])=>
        `<div class="kv"><span>${t('layer_'+k)}</span><span class="row" style="gap:8px">${st(v?'ok':'idle',v?t('on_screen'):t('hidden'))}
        <button type="button" class="tgl ${v?'on':''}" data-act="layer" data-id="${k}" aria-pressed="${v}"></button></span></div>`).join('')});
      case 'audio': return panel({title:t('sec_audio'),body:S.chans.map(c=>`<div class="kv"><span>${esc(nm(c.n))}</span>
        <span class="row" style="gap:8px"><span class="num">${c.mute?'—':c.db.toFixed(1)}</span><button type="button" class="tgl ${c.mute?'':'on'}" data-act="mute" data-id="${c.id}" aria-label="${esc(nm(c.n))}"></button></span></div>`).join('')});
      case 'roles': return panel({title:t('sec_roles'),body:S.roles.map(r=>`<div class="kv"><span>${esc(nm(r))}</span><span class="mut tiny">${t('active')}</span></div>`).join('')});
      case 'logs': return panel({title:t('sec_logs'),body:S.log.map(l=>`<div class="logrow"><span class="t">${l.t}</span><span class="grow">${esc(nm(l.m))}</span></div>`).join('')});
      default: return `<div class="cfg-grid">
        ${panel({title:t('profiles'),body:`<div class="profiles">
          ${[[t('active'),'1080p50 · 6 Mbps'],[t('sec_backup'),'720p50 · 3 Mbps'],['Archive','1080p50 · record only']]
            .map(([n,m],i)=>`<div class="profile ${i===0?'on':''}" data-act="profile" data-val="${i}" role="button" tabindex="0">
              <div class="row sp"><span class="tiny" style="font-weight:600">${n}</span>${i===0?st('ok',t('active')):''}</div>
              <div class="mono">${m}</div></div>`).join('')}</div>`})}
        ${panel({title:t('sec_general'),body:`${kv('المركز / Center', centerLine())}${kv('المستوى / Level',t('level_center'))}
          ${kv('اللغة','AR / EN')}${kv('البث التلقائي',st('ok','ON'))}`})}</div>`;
    }
  }
  function quickPanel(){
    const tgl = (on,act,label)=>`<button type="button" class="tgl ${on?'on':''}" data-act="${act}" aria-pressed="${on}" aria-label="${label}"></button>`;
    const seg = (key,opts,cur)=>`<div class="seg">${opts.map(v=>`<button type="button" class="${String(cur)===String(v)?'on':''}" data-act="q-set" data-key="${key}" data-val="${v}">${v}${key==='toastMs'?'s':''}</button>`).join('')}</div>`;
    return `<div class="panel" style="padding:10px 12px;gap:8px">
      <div class="row sp"><b style="font-size:var(--fs-12)">${t('quick_set')}</b><span class="sx-chip ok"><span class="dot"></span>${t('active')}</span></div>
      <div class="qgrid">
        <div class="qitem"><span class="tiny mut">${t('q_confirm')}</span>${tgl(S.confirmAir!==false,'confirm-air-toggle',t('q_confirm'))}</div>
        <div class="qitem"><span class="tiny mut">${t('q_autosave')}</span>${tgl(S.autosave!==false,'q-autosave',t('q_autosave'))}</div>
        <div class="qitem"><span class="tiny mut">${t('q_undo')}</span>${seg('undoDepth',[5,10,20],S.undoDepth||10)}</div>
        <div class="qitem"><span class="tiny mut">${t('q_toast')}</span>${seg('toastMs',[2,4,6],Math.round((S.toastMs||2600)/1000))}</div>
        <div class="qitem"><span class="tiny mut">${t('q_muteall')}</span><button type="button" class="btn sm ghost" data-act="mute-all">${t('q_muteall')}</button></div>
      </div></div>`;
  }

  function config(){
    return `<div class="screen s-config" id="scr-config">
      <div class="panel" style="padding:8px">
        <div class="pt"><h4>${t('sections')}</h4></div>
        <div class="cfg-nav">${SECS.map(([k,l])=>`<button type="button" data-act="cfg-sec" data-val="${k}" class="${S.cfgSection===k?'on':''}">
          <span>${t(l)}</span>${S.cfgSection===k?'<span class="acc">•</span>':''}</button>`).join('')}</div>
      </div>
      <div class="cfg-body">
        ${quickPanel()}
        <div class="panel" style="flex-direction:row;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <div class="col"><b style="font-size:var(--fs-13)">${CFG_TABS[S.cfgSection]?L2(CFG_TABS[S.cfgSection].title[0],CFG_TABS[S.cfgSection].title[1]):t('sec_'+S.cfgSection)}</b>
            <span class="tiny ${S.cfgDirty?'warn':'mut'}">${S.cfgDirty?t('unsaved'):t('active')}</span></div>
          <div class="row" style="gap:6px">
            <button type="button" class="btn sm ghost" data-act="cfg-reset">${t('cancel')}</button>
            <button type="button" class="btn sm pri" data-act="cfg-save">${t('save_changes')}</button>
          </div>
        </div>
        <div class="scroll" style="min-height:0">${cfgBody()}</div>
      </div>
    </div>`;
  }

  /* ---------------- roles ---------------- */
  function roles(){
    const cell = (r,c) => { const v=S.perms[r][c]; const label = v===1?'✓':v===0.5?'◐':'—';
      return `<button type="button" data-act="perm" data-id="${r}" data-val="${c}" data-v="${v}" aria-label="${esc(nm(S.roles[c]))} · ${esc(nm(S.permMods[r]))}">${label}</button>`; };
    return `<div class="screen s-roles" id="scr-roles">
      ${panel({title:t('roles_matrix'),hint:t('legend'),body:`<div class="grow-body scroll tbl-wrap"><table class="matrix">
        <thead><tr><th>${t('module')}</th>${S.roles.map(r=>`<th>${esc(nm(r))}</th>`).join('')}</tr></thead>
        <tbody>${S.permMods.map((m,r)=>`<tr><td>${esc(nm(m))}</td>${S.roles.map((_,c)=>`<td>${cell(r,c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`})}
      <div class="col" style="gap:12px;min-height:0">
        ${panel({title:t('role_detail'),hint:chip(S.roles[S.roleIdx]?nm(S.roles[S.roleIdx]):''),body:`
          <div class="rolelist">${S.roles.map((r,i)=>`<button type="button" data-act="role" data-val="${i}" class="${i===S.roleIdx?'on':''}">${esc(nm(r))}</button>`).join('')}</div>
          <div class="rule"></div>
          ${kv(t('users'),N('2'))}${kv(t('last_login'),N('20:02'))}${kv(t('locked'),st('ok','ON'))}
          ${btn(t('add_role'),{cls:'sm pri block',act:'add-role'})}`})}
        ${panel({cls:'grow-body',title:t('rules'),body:`<ul class="dots">
          <li>«مدير النظام» هو الوحيد اللي بيعدّل الأدوار والمفاتيح.</li>
          <li>«مدير البث» بيمسك الهواء والانتقالات ومش بيمسك إدارة المستخدمين.</li>
          <li>«مدير الإنتاج» بيقرأ كل حاجة وبيعدّل الإعدادات، ومش بيقطع على الهواء.</li>
          <li>أي تصحيح في إدارة المباراة بيتسجل باسم صاحبه في أثر المراجعة.</li>
        </ul>`})}
      </div>
    </div>`;
  }


  /* ---------------- scenes (design pack: sx components) ---------------- */
  const SCENE_GFX = [['score','bug'],['score','bug'],[],['score'],['stats','bug'],['ticker','bug']];
  const LAYS = [['full','ملء الشاشة','l-full'],['sbs','جنب إلى جنب','l-sbs'],['pip','صورة داخل صورة','l-pip']];

  function scenes(){
    const cams = S.cams||[];
    const prog = cams.find(c=>c.id===S.program)||cams[0]||{id:'—',name:{ar:'—',en:'—'},st:'off'};
    const prev = cams.find(c=>c.id===S.preview)||cams[1]||prog;
    const gfxOf = i => SCENE_GFX[i]||[];
    const dead = cams.filter(c=>c.st==='off');
    const savedAt = S.savedAt ? new Date(S.savedAt) : null;
    const hh = savedAt ? String(savedAt.getHours()).padStart(2,'0')+':'+String(savedAt.getMinutes()).padStart(2,'0')+':'+String(savedAt.getSeconds()).padStart(2,'0') : '';

    const strip = `<div class="sx-onair" id="strip">
      <span class="lead">${S.onAir?`<span class="sx-chip live"><span class="dot"></span>${t('onair')}</span>`:`<span class="sx-chip"><span class="dot"></span>${t('offline')}</span>`}</span>
      <span class="sep"></span>
      <span class="grp"><span class="k">${t('prog_src')}</span><span class="v mono">${esc(prog.id)}</span><span class="k">${esc(nm(prog.name))}</span></span>
      <span class="sep"></span>
      <span class="grp"><span class="k">${t('layers_on')}</span><span class="v">${gfxOf(cams.indexOf(prog)).length?gfxOf(cams.indexOf(prog)).map(k=>t('layer_'+k)).join(' · '):t('scene_no_gfx')}</span></span>
      <span class="sep"></span>
      <span class="grp"><span class="k">${t('rec_lbl')}</span><span class="v mono">${cams.some(c=>c.iso)?'ON':'OFF'}</span></span>
      <span class="sep"></span>
      <span class="grp"><span class="k">${t('stream_lbl')}</span><span class="v mono">${(S.dests||[]).filter(d=>d.st==='on').length}/4</span></span>
      <span class="spacer"></span>
      <span class="grp"><span class="k">${t('scene_preview_is')}</span><span class="v">${esc(nm(prev.name))}</span></span>
      <button type="button" class="sx-btn sm" data-act="undo">${t('undo_n')}<span class="sx-kbd">Ctrl+Z</span></button>
    </div>`;

    const banner = dead.length ? `<div class="sx-banner"><span class="acts">
        <button type="button" class="sx-btn air sm" data-act="fallback">${t('fallback_lbl')}<span class="sx-kbd">B</span></button>
      </span><span class="txt">${dead.map(c=>`<b class="mono">${esc(c.id)}</b>`).join(' · ')} — ${t('cam_off')}</span></div>` : '';

    const grid = cams.map((c,i)=>{
      const on = c.id===S.program, pv = c.id===S.preview, miss = c.st==='off';
      const g = gfxOf(i);
      const chipHtml = on?`<span class="sx-chip live"><span class="dot"></span>${t('scene_on_air')}</span>`
        : miss?`<span class="sx-chip warn"><span class="dot"></span>${t('scene_src_missing')}</span>`
        : `<span class="sx-chip ok"><span class="dot"></span>${t('scene_ready')}</span>`;
      return `<article class="scene ${on?'on':''} ${miss&&!on?'miss':''}">
        <div class="top"><h4>${esc(nm(c.name))}</h4>${chipHtml}</div>
        <div class="meta"><span class="id">${esc(c.id)}</span><span>${t(S.transition)}</span><span>${g.length?g.map(k=>t('layer_'+k)).join(' + '):t('scene_no_gfx')}</span></div>
        <div class="thumb ${miss?'dead':''}">
          <span class="pitch"></span>
          <span class="sig">${miss?`<svg viewBox="0 0 24 24"><path d="M3 7h4l2-2h6l2 2h4v12H3z"/><path d="M4 4l16 16"/></svg><span>${t('no_signal')}</span>`
            :`<svg viewBox="0 0 24 24"><path d="M3 7h4l2-2h6l2 2h4v12H3z"/><circle cx="12" cy="13" r="3.2"/></svg><span>${t('signal')} · ${esc(c.id)}</span>`}</span>
          <span class="sid mono">${esc(c.id)}</span>
          <span class="badges">${g.length?g.map(k=>`<span class="gb">${t('layer_'+k)}</span>`).join(''):`<span class="gb none">${t('scene_no_gfx')}</span>`}</span>
        </div>
        <div class="acts">
          ${on?`<span class="sx-chip"><span class="dot"></span>${t('scene_on_air')}</span>`
            :`<button type="button" class="sx-btn pri sm" data-act="scene-take" data-id="${c.id}" ${miss?'disabled':''}>${t('scene_take')}<span class="sx-kbd">${i+1}</span></button>`}
          <button type="button" class="sx-btn ${pv?'':'ghost'} sm" data-act="scene-preview" data-id="${c.id}">${pv?'✓ ':''}${t('scene_preview')}</button>
          <button type="button" class="sx-btn ghost sm" data-act="scene-fallback" data-id="${c.id}" title="${t('scene_fallback_set')}">★</button>
        </div>
      </article>`;
    }).join('');

    const lays = LAYS.map(([id,nmAr,cls])=>`<div class="lay ${cls} ${S.layout===id?'on':''}">
        <div class="dia"><i></i><i></i><i></i></div>
        <div class="nm">${nmAr}${S.layout===id?` <span class="sx-chip ok"><span class="dot"></span>${t('scene_on_air')}</span>`:''}</div>
        <button type="button" class="sx-btn sm" data-act="scene-layout" data-val="${id}">${t('scene_take')}</button>
      </div>`).join('')
      + ['1','2','3'].map(n=>`<div class="lay">
        <div class="dia"><i></i><i></i><i></i></div>
        <div class="nm">${t('scene_save_lay')} <span class="mono">Shift+${n}</span></div>
        <div class="row" style="gap:6px">
          <button type="button" class="sx-btn sm" data-act="layout-save" data-val="L${n}">${t('save')}</button>
          <button type="button" class="sx-btn ghost sm" data-act="layout-apply" data-val="L${n}">${t('scene_take')}</button>
        </div></div>`).join('');

    return `<div class="sx-shell" id="scr-scenes">
      <header class="sx-hd"><div><h1>${t('nav_scenes')}</h1><span class="sub">${t('sub_scenes')}</span></div>
        <div class="tools">
          <button type="button" class="sx-btn sm" data-act="confirm-air-toggle">${t('confirm_air_set')} <span class="sx-kbd">${S.confirmAir===false?'OFF':'ON'}</span></button>
        </div></header>
      ${strip}
      ${banner}
      <main class="sx-body">
        <section class="sx-grid">${grid}</section>
        <section class="sx-lays">${lays}</section>
      </main>
      <footer class="sx-ft">
        <span>${savedAt?`${t('scene_saved_at')}: <b class="mono">${hh}</b>`:t('scene_never_saved')}</span>
        <span class="sp"></span>
        <span>${t('scene_delay')}</span>
        <span>${t('scene_local')}</span>
      </footer>
    </div>`;
  }


  /* ---------------- sources (design pack: sx components) ---------------- */
  /* phones on the network only — capture method is an option, never a claim */
  /* centre + governorate come from the shared store (team TM-01 -> league) */
function centerLine(){
  try{
    const st=window.OMAG&&window.OMAG.store, tm=st&&st.getById&&st.getById('teams','TM-01');
    if(tm){const lg=tm.leagueId&&st.getById('leagues',tm.leagueId);
      return `مركز ${tm.center}${lg&&lg.governorate?' — '+lg.governorate:''}`;}
  }catch(e){}
  return '—';
}
const LIMITS = {delay:300, drop:0.5, batt:25, temp:42, wifi:2};
  const SRC_META = [
    {cap:'SRT',  phone:'iPhone 13', op:'أحمد س.', res:'1080p50', delay:180, bitrate:'4.5', drop:0.1, wifi:4, batt:78, temp:41},
    {cap:'RTMP', phone:'iPhone 11', op:'محمود ع.', res:'1080p25', delay:420, bitrate:'3.0', drop:0.4, wifi:3, batt:64, temp:44},
    {cap:'SRT',  phone:'iPhone 14', op:'كريم م.',  res:'1080p50', delay:90,  bitrate:'6.0', drop:0.0, wifi:5, batt:88, temp:39},
    {cap:'NDI',  phone:'iPhone 12', op:'سيد ح.',   res:'720p50',  delay:0,   bitrate:'—',   drop:0,   wifi:0, batt:41, temp:35},
    {cap:'RTMP', phone:'iPhone XR', op:'—',        res:'720p50',  delay:0,   bitrate:'—',   drop:0,   wifi:0, batt:18, temp:0},
    {cap:'SRT',  phone:'iPhone 13', op:'منى ط.',   res:'1080p50', delay:150, bitrate:'5.0', drop:0.1, wifi:5, batt:92, temp:38}];
  window.SRCINFO = SRC_META; window.SRCLIMITS = LIMITS;
  const srcWarn = m => {
    const w=[];
    if(m.delay>LIMITS.delay) w.push(t('w_delay'));
    if(m.drop>LIMITS.drop) w.push(t('w_drop'));
    if(m.batt && m.batt<LIMITS.batt) w.push(t('w_batt'));
    if(m.temp>LIMITS.temp) w.push(t('w_temp'));
    if(m.wifi && m.wifi<=LIMITS.wifi) w.push(t('w_wifi'));
    return w;
  };

  function sources(){
    const cams = S.cams||[];
    const sel = cams.find(c=>c.id===(S.srcSel||S.preview))||cams[0];
    const selI = cams.indexOf(sel);
    const meta = SRC_META[selI]||{cap:'—',phone:'—',op:'—',bitrate:'—',drop:'—',jitter:'—'};
    const stChip = c => c.st==='off'?`<span class="sx-chip warn"><span class="dot"></span>${t('src_state_lost')}</span>`
      : c.st==='standby'?`<span class="sx-chip"><span class="dot"></span>${t('src_state_standby')}</span>`
      : `<span class="sx-chip ok"><span class="dot"></span>${t('src_state_ok')}</span>`;
    const dead = cams.filter(c=>c.st==='off');

    const rows = cams.map((c,i)=>{ const m=SRC_META[i]||{cap:'—',phone:'—',op:'—',bitrate:'—',drop:'—',jitter:'—'};
      return `<tr data-act="src-sel" data-id="${c.id}" class="${c.id===sel.id?'sel':''} ${c.st==='off'?'dead':''}">
        <td><span class="id">${esc(c.id)}</span> <span class="tiny mut">· ${esc(nm(c.name))} · ${esc(m.cap)}</span></td>
        <td>${esc(m.phone)}<span class="tiny mut"> · ${esc(m.op)}</span></td>
        <td>${stChip(c)} ${c.id===S.program&&S.onAir?`<span class="sx-chip live"><span class="dot"></span>${t('scene_on_air')}</span>`:''} ${c.id===S.fallbackCam?`<span class="sx-chip pri"><span class="dot"></span>${t('src_fallback_mark')}</span>`:''}</td>
        <td class="num">${m.delay?m.delay+' ms':'—'}</td>
        <td class="num">${m.bitrate==='—'?'—':m.bitrate}<span class="tiny mut"> · ${(m.drop||0).toFixed(1)}%</span></td>
        <td>${srcWarn(m).slice(0,2).map(w=>`<span class="sx-chip warn"><span class="dot"></span>${w}</span>`).join(' ')}</td></tr>`; }).join('');

    const log = (S.log||[]).slice(0,40).map(l=>`<div class="li"><span class="t">${esc(l.t)}</span>
      <span class="sx-chip ${l.k==='warn'?'warn':l.k==='err'?'live':'ok'}"><span class="dot"></span>${l.k==='warn'?'!':l.k==='err'?'×':'✓'}</span>
      <span>${esc(l.m?nm(l.m):'')}</span></div>`).join('') || `<div class="li"><span>${t('scene_never_saved')}</span></div>`;

    const addForm = S.srcAdd ? `<section class="sx-panel">
      <div class="ph"><h3>${t('src_new')}</h3><span class="sp"></span>
        <button type="button" class="sx-btn ghost sm" data-act="src-add-cancel">${t('cancel')}</button></div>
      <div class="pb"><div class="frm">
        <div class="fld"><label>${t('name')}</label><input id="src-name" placeholder="CAM 07"></div>
        <div class="row"><div class="fld"><label>${t('cap_method')}</label><select id="src-kind"><option>NDI</option><option>RTMP</option><option>SRT</option></select></div>
          <div class="fld"><label>${t('device_op')}</label><input id="src-phone" placeholder="iPhone 13 · اسم المشغّل"></div></div>
        <button type="button" class="sx-btn pri" data-act="src-add-ok">${t('add')}</button>
      </div></div></section>` : '';

    return `<div class="sx-shell" id="scr-sources">
      <header class="sx-hd"><div><h1>${t('nav_sources')}</h1><span class="sub">${t('sub_sources')}</span></div>
        <div class="tools"><span class="sx-chip pri"><span class="dot"></span>${t('src_fallback_ready')}: ${esc(S.fallbackCam||'—')}</span>
          <button type="button" class="sx-btn pri" data-act="src-add-open">${t('src_add')}</button></div></header>
      ${dead.length?`<div class="sx-banner"><span class="acts">
        <button type="button" class="sx-btn air sm" data-act="fallback">${t('fallback_lbl')}<span class="sx-kbd">B</span></button></span>
        <span class="txt">${dead.map(c=>`<b class="mono">${esc(c.id)}</b>`).join(' · ')} — ${t('src_state_lost')}</span></div>`:''}
      <main class="src-body">
        <div class="src-main">
          <section class="sx-panel grow"><div class="ph"><h3>${t('src_list')}</h3><span class="sp"></span>
            <span class="sx-chip">${cams.length} ${t('src_count')}</span></div>
            <div class="pb"><table class="src"><thead><tr><th>${t('sources')}</th><th>${t('device_op')}</th><th>${t('status')}</th>
              <th>${t('src_delay')}</th><th>${t('src_quality')}</th><th>${t('src_alerts')}</th></tr></thead><tbody>${rows}</tbody></table></div></section>
          <section class="sx-panel log-panel"><div class="ph"><h3>${t('src_log')}</h3><span class="sp"></span>
            <span class="sx-chip">${t('src_last40')}</span></div><div class="pb"><div class="log">${log}</div></div></section>
        </div>
        <aside class="src-side">
          <section class="sx-panel"><div class="ph"><h3>${t('src_selected')}</h3></div>
            <div class="pb"><dl class="dl">
              <dt>${t('sources')}</dt><dd class="num">${esc(sel.id)}</dd>
              <dt>${t('name')}</dt><dd>${esc(nm(sel.name))}</dd>
              <dt>${t('cap_method')}</dt><dd class="mono">${esc(meta.cap)}</dd>
              <dt>${t('device_op')}</dt><dd>${esc(meta.phone)} · ${esc(meta.op)}</dd>
              <dt>${t('src_delay')}</dt><dd class="num">${meta.delay?meta.delay+' ms':'—'}</dd>
              <dt>${t('src_bitrate')}</dt><dd class="num">${meta.bitrate==='—'?'—':meta.bitrate+' Mbps'}</dd>
              <dt>${t('src_drop')}</dt><dd class="num">${(meta.drop||0).toFixed(1)}%</dd>
              <dt>Wi-Fi</dt><dd class="num">${meta.wifi?meta.wifi+'/5':'—'}</dd>
              <dt>${t('src_batt')}</dt><dd class="num">${meta.batt?meta.batt+'%':'—'}</dd>
              <dt>${t('src_temp')}</dt><dd class="num">${meta.temp?meta.temp+'°':'—'}</dd>
              <dt>${t('status')}</dt><dd>${stChip(sel)}</dd></dl>
              <div class="row" style="gap:6px;margin-top:8px">
                <button type="button" class="sx-btn pri sm" data-act="cam-air" data-id="${sel.id}">${t('src_take')}</button>
                <button type="button" class="sx-btn sm" data-act="scene-fallback" data-id="${sel.id}">${t('src_fallback_mark')}</button>
                <button type="button" class="sx-btn ghost sm" data-act="src-test" data-id="${sel.id}">${t('src_test')}</button>
                ${sel.st==='off'?`<button type="button" class="sx-btn sm" data-act="src-retry" data-id="${sel.id}">${t('src_retry')}</button>`:''}
              </div>
              <div class="dl-foot">${t('diag_limits')}: ${LIMITS.delay}ms · ${LIMITS.drop}% · ${LIMITS.batt}% · ${LIMITS.temp}° · Wi-Fi ${LIMITS.wifi}/5</div></div></section>
          ${addForm}
        </aside>
      </main></div>`;
  }


  /* ---------------- diagnostics (design pack: sx components) ---------------- */
  function diagnostics(){
    const cams=S.cams||[], dests=S.dests||[];
    const dead=cams.filter(c=>c.st==='off');
    const dWarn=dests.filter(d=>d.st!=='on');
    const live=cams.filter(c=>c.st!=='off');
    const delays=live.map(c=>(SRC_META[cams.indexOf(c)]||{}).delay||0);
    const avg=delays.length?Math.round(delays.reduce((a,b)=>a+b,0)/delays.length):0;
    const maxD=delays.length?Math.max.apply(null,delays):0;
    const totalBit=live.reduce((a,c)=>{ const b=parseFloat((SRC_META[cams.indexOf(c)]||{}).bitrate)||0; return a+b; },0).toFixed(1);
    const worstDrop=Math.max.apply(null,live.map(c=>(SRC_META[cams.indexOf(c)]||{}).drop||0).concat([0]));
    const mets=[[t('diag_connected'),live.length+'/'+cams.length,live.length!==cams.length],
      [t('diag_avg_delay'),avg+' ms',avg>300],[t('diag_max_delay'),maxD+' ms',maxD>300],
      [t('src_drop'),worstDrop.toFixed(1)+'%',worstDrop>0.5],[t('diag_total_bit'),totalBit+' Mbps',false],
      [t('nav_stream'),dests.filter(d=>d.st==='on').length+'/'+dests.length,dWarn.length>0]];
    const checks=[];
    cams.forEach(c=>{ const m=SRC_META[cams.indexOf(c)]||{}; const w=srcWarn(m);
      checks.push({nm:`${m.phone||c.id} · ${esc(nm(c.name))} — ${m.cap||'—'}`,note:`${m.res||'—'} · ${m.delay||0}ms · ${(m.drop||0).toFixed(1)}%`,ok:c.st!=='off'&&w.length===0,
      res:c.st==='off'?t('no_signal'):(w[0]||t('diag_ok'))}); });
    checks.push({nm:'Blackmagic Camera — نسخة التطبيق',note:'غير متحقق منه على الأجهزة',ok:true,res:t('diag_unverified')});
    checks.push({nm:'Wi-Fi — قوة الشبكة',note:cams.map((c,i)=>((SRC_META[i]||{}).wifi||0)+'/5').join(' · '),ok:true,res:t('diag_ok')});
    checks.push({nm:'الصوت — ميكروفون المعلق',note:'82',ok:true,res:t('diag_ok')});
    checks.push({nm:'التسجيل — مساحة ومسار',note:'D:\\OMAGARM\\rec',ok:true,res:t('diag_ok')});
    dests.forEach(d=>checks.push({nm:t('stream_lbl')+' — '+nm(d.n),note:d.res,ok:d.st==='on',res:d.st==='on'?t('diag_ok'):t('unstable')}));
    checks.push({nm:'الساعة والوقت',note:'NTP',ok:true,res:t('diag_ok')});
    checks.push({nm:'النسخة',note:t('diag_ver'),ok:true,res:t('diag_ok')});
    const bad=checks.filter(c=>!c.ok).length;
    const errs=(S.log||[]).filter(l=>l.k!=='ok').slice(0,20);

    return `<div class="sx-shell" id="scr-diag">
      <header class="sx-hd"><div><h1>${t('nav_diag')}</h1><span class="sub">${t('sub_diag2')}</span></div>
        <div class="tools"><span class="sx-chip">${t('diag_ver')}</span>
          <button type="button" class="sx-btn pri" data-act="diag-selftest">${t('diag_selftest')}</button></div></header>
      <section class="mets">${mets.map(([k,v,bad])=>`<div class="met ${bad?'bad':''}"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('')}</section>
      <main class="diag-body">
        <section class="sx-panel"><div class="ph"><h3>${t('diag_self')}</h3><span class="sp"></span>
          ${bad?`<span class="sx-chip warn"><span class="dot"></span>${bad} ${t('diag_n_need')}</span>`:`<span class="sx-chip ok"><span class="dot"></span>${t('diag_all_ok')}</span>`}</div>
          <div class="pb">${checks.map(c=>`<div class="selfrow"><span class="nm">${esc(c.nm)} <span class="note">· ${esc(c.note)}</span></span>
            ${c.ok?`<span class="sx-chip ok"><span class="dot"></span>${t('diag_ok')}</span>`:`<span class="sx-chip warn"><span class="dot"></span>${t('diag_need')}</span>`}
            <span class="res">${esc(c.res)}</span></div>`).join('')}
            <div class="fixes">${dead.length?`<div class="fx"><span class="nm">${dead.map(c=>c.id).join(' · ')} — ${t('fallback_lbl')}</span>
              <button type="button" class="sx-btn air sm" data-act="fallback">${t('fallback_lbl')}</button></div>`:''}
              ${dWarn.length?`<div class="fx"><span class="nm">${t('nav_stream')} — ${t('diag_need')}</span>
              <button type="button" class="sx-btn sm" data-act="diag-retry">${t('src_retry')}</button></div>`:''}</div>
          </div></section>
        <section class="sx-panel"><div class="ph"><h3>${t('diag_errs')}</h3><span class="sp"></span>
          <button type="button" class="sx-btn ghost sm" data-act="diag-clear">${t('diag_clear')}</button></div>
          <div class="pb"><div class="errs">${errs.length?errs.map(l=>`<div class="e"><span class="t">${esc(l.t)}</span>
            <span class="lvl"><span class="sx-chip ${l.k==='err'?'live':'warn'}"><span class="dot"></span>${l.k==='err'?'×':'!'}</span></span>
            <span class="m">${esc(l.m?nm(l.m):'')}</span></div>`).join(''):`<div class="e"><span class="m">${t('diag_all_ok')}</span></div>`}</div></div></section>
      </main></div>`;
  }

  return {dash,scenes,sources,diagnostics,director,cams,gfx,match,replay,audio,stream,config,roles,clockTxt,scoreBug};
})();
