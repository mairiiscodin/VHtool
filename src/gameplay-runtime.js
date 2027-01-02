function throwOrigin(){ return {x:S.px + S.dir*8, y:S.py - playerH() + 12}; }
function throwVel(o, t, range){
  let dx = t.x-o.x, dy = t.y-o.y, d = Math.hypot(dx,dy);
  if (d > range){ dx *= range/d; dy *= range/d; d = range; }
  const T = 0.4 + d/1000;
  return {vx: dx/T, vy: (dy - 0.5*TG*T*T)/T};
}
function aimedShot(){
  const item = heldItem(), def = itemDef(item);
  if (!S.mouse || (S.aim==='sling' ? !def?.slingshot : !def?.throwable)) return null;
  const range = setting(def.throwRange,MAXT,1,3000);
  const sling = S.aim==='sling';
  const dx = sling ? (S.pull?.x-mouseScreen?.x)/zoom : S.mouse.x-S.px;
  const dy = sling ? (S.pull?.y-mouseScreen?.y)/zoom : 0;
  const drag = Math.hypot(dx,dy);
  if (sling && !(drag>=6)) return null;
  S.dir = dx>=0 ? 1 : -1;
  const o = throwOrigin();
  const power = setting(def.slingForce,950,1,2400)/Math.max(120,drag);
  const v = sling ? {vx:dx*power,vy:dy*power} : throwVel(o,S.mouse,range);
  return {item,...o,...v,originX:o.x,range:sling || num(def.throwRange) ? range : Infinity,skip:[]};
}
function projStep(p, dt){
  const sub = 4, h = dt/sub, sc = scene();
  for (let i=0; i<sub; i++){
    const oy = p.y; p.vy += TG*h; p.x += p.vx*h; p.y += p.vy*h;
    if (Math.abs(p.x-p.originX)>p.range){ p.x=clamp(p.x,p.originX-p.range,p.originX+p.range); p.vx=0; }
    if (p.vy>0){ const s = landOn(p.x, oy, p.y); if (s){ p.y = s.y; return {type:'land', top:s.y}; } }
    for (const o of sceneObjs()){
      if (!isVis(o) || p.skip.includes(o.id) || ['player','trigger','label','ladder','cover','platform','item'].includes(o.type)) continue;
      const g = geom(o);
      if (p.x<g.x || p.x>g.x+o.w || p.y<g.y || p.y>g.y+o.h) continue;
      const rule = findRule(o, 'hit', p.item);
      if (rule) return {type:'hit', o, rule};
      if (SOLID.includes(o.type)){
        if (o.impact==='soft') return {type:'land',top:surfaceBelow(p.x,p.y)};
        p.x -= p.vx*h; p.vx *= o.impact==='hard' ? -.65 : -.25; p.skip.push(o.id);
      }
    }
    if (p.y > (S.fallLine??fallLimit(sc))) return {type:'void'};
  }
  return null;
}
function startAim(){
  if(S.proj) return say0('Chờ vật đang bay rơi xuống.');
  const it = heldItem();
  if (!it) return say0('Không cầm gì để ném.');
  if (!itemDef(it)?.throwable) return say0(itemName(it)+' không ném được.');
  if (S.climb || S.ladder) return;
  S.aim = 'throw'; S.pull = null; S.grab = null; S.vx = 0;
  if (!S.mouse) S.mouse = {x:S.px + S.dir*250, y:S.py-40};
  renderBubbles();
}
function cancelAim(){
  S.aim = false; S.pull = null;
  renderBubbles();
}
function throwNow(){
  const p = aimedShot(), sling = S.aim==='sling';
  cancelAim();
  if (!p || S.caught || S.proj) return;
  removeItem(p.item);
  S.proj = p;
  log((sling?'➶ bắn ná ':'➶ ném ')+itemName(p.item));
  renderHud();
}

function projEnd(ev){
  const p = S.proj, sid=S.scene; S.proj = null;
  if (ev.type==='hit'){
    log(`💥 trúng ${ev.o.id}`); exec(ev.rule.fx, ev.o);
  }
  if(S.scene!==sid)return;
  const top = ev.type==='land' ? ev.top : ev.type==='void'?null:surfaceBelow(p.x,p.y);
  if(top===null){if(!itemDef(p.item)?.consume)spawnDrop(p.item,S.px,S.py);log('Vật rơi xuống vực.',true);refresh();return;}
  playCue('tap');
  noise(p.x, top, setting(itemDef(p.item)?.noiseRadius,Infinity,0,3000));

  if (itemDef(p.item)?.consume) log(itemName(p.item)+' đã mất');
  else spawnDrop(p.item, p.x, top);
  refresh();
}
function noise(x, y, radius=Infinity){
  log('🔊 tiếng động tại x='+Math.round(x));
  for (const o of sceneObjs()){
    if (o.type!=='guard' || !isVis(o) || !cond(o.watchIf)) continue;
    const g = geom(o), G = S.guards[o.id];
    if (Math.abs(g.x+o.w/2 - x) <= setting(o.hear,400,0,3000) && Math.abs(g.y+o.h - y) < 220 && Math.hypot(g.x+o.w/2-x,g.y+o.h-y) <= radius){
      G.st = 'investigate'; G.tx = x - o.w/2; bubble(o.id,'pic','?',1500);
      log('👂 '+o.id+' đi xem tiếng động');
    }
  }
}

// ---- lính gác ----
function updateGuards(dt){
  for (const o of sceneObjs()){
    if (o.type!=='guard' || !isVis(o)) continue;
    const G = S.guards[o.id]; if (!G) continue;
    let x = geom(o).x; const sp = +o.speed || 60;
    const hasP = num(o.patrolA) && num(o.patrolB) && +o.patrolA !== +o.patrolB;
    const walk = tx => { const d=tx-x;if(Math.abs(d)<.1)return true;G.dir=Math.sign(d);const wish=G.dir*Math.min(Math.abs(d),sp*dt);const dx=sweep(x,x+o.w,wish,o.y,o.y+o.h,o.id);x+=dx;return Math.abs(tx-x)<.1||Math.abs(dx-wish)>.1; };
    if (!cond(o.watchIf)) { S.pos[o.id] = {x, y:o.y}; continue; }
    if (G.st==='patrol'){
      if (hasP){ const a=Math.min(+o.patrolA,+o.patrolB), b=Math.max(+o.patrolA,+o.patrolB); if (walk(G.dir>0?b:a)){ G.st='wait'; G.t = num(o.wait)?+o.wait:1.5; } }
    } else if (G.st==='wait'){ G.t -= dt; if (G.t<=0){ G.dir = -G.dir; G.st='patrol'; } }
    else if (G.st==='investigate'){ if (walk(G.tx)){ G.st='look'; G.t=Math.max(.2,+o.investigateTime||3); } }
    else if (G.st==='look'){ G.t -= dt; if (G.t<=0) G.st='return'; }
    else if (G.st==='return'){ if (hasP) G.st='patrol'; else if (walk(G.homeX)){ G.dir = G.homeDir; G.st='patrol'; } }
    S.pos[o.id] = {x, y:o.y};
  }
}
function seenBy(o){
  if (!isVis(o) || !cond(o.watchIf)) return false;
  const G = S.guards[o.id];if(!G)return false;const g = geom(o), eye = g.x+o.w/2, r = +o.range || 300;
  const x1 = G.dir>0 ? eye : eye-r, x2 = G.dir>0 ? eye+r : eye, y1 = g.y-10, y2 = g.y+o.h+5;
  const pt = S.py-playerH(), pb = S.py;
  if (S.px+PW < x1 || S.px-PW > x2 || pb < y1 || pt > y2) return false;
  if (S.crouch && sceneObjs().some(c => { if (c.type!=='cover' || !isVis(c)) return false; const k=geom(c); return S.px>=k.x && S.px<=k.x+c.w && S.py>=k.y && S.py<=k.y+c.h+2; })) return false;
  const lo = Math.min(eye,S.px), hi = Math.max(eye,S.px);
  for (const s of solids()) if (s.x+s.w > lo && s.x < hi && s.y <= pt+2 && s.y+s.h >= pb-2) return false;
  return true;
}
function caught(o){
  S.caught = true; S.grab = null; S.aim = false; S.proj = null;
  log('🚨 Bị '+displayName(o)+' phát hiện!', true);
  bubble(o.id,'pic','!',1300);
  runRule(o,'spot');
  const f = $('#flash'); if (f) f.style.display='block';
  const token=runToken;setTimeout(() => { if (runToken===token && mode==='play' && S && S.caught && $('#endov').style.display!=='flex') restoreCP(); }, 1300);
}

// ---- vòng lặp ----
const keys = new Set(); let last = performance.now();
const kd = (...k) => k.some(x=>keys.has(x));
function tick(now){
  const dt = Math.min(.05,(now-last)/1000); last = now;
  if (mode==='play' && !$('#dialog').open && $('#endov').style.display!=='flex') step(dt);
  requestAnimationFrame(tick);
}
function step(dt){
  if (S.needCP){ S.needCP=false; cpSave(); }
  if (performance.now()<S.cutsceneUntil){
    updateDynamic(dt);
    return;
  }
  const sc = scene();
  if(S.grab&&(!objById(S.grab)||!isVis(objById(S.grab))))S.grab=null;
  if(S.ladder&&(!objById(S.ladder)||!isVis(objById(S.ladder))))S.ladder=null;
  const left = kd('a','arrowleft'), right = kd('d','arrowright'), up = kd('w','arrowup'), down = kd('s','arrowdown');
  const dir = (right?1:0) - (left?1:0);
  S.running = !S.crouch && kd('shift') && !!dir;

  if (!S.caught){
    if (S.climb){
      const c = S.climb;
      c.t = Math.min(1,c.t+dt/.22);
      const lift = 1-(1-Math.min(1,c.t*2))**2;
      const across = Math.max(0,c.t*2-1);
      S.py = c.fromY+(c.y-c.fromY)*lift;
      S.px = c.fromX+(c.nx-c.fromX)*across;
      if (c.t===1) S.climb = null;
    } else if (S.ladder){
      const L = sceneObjs().find(o=>o.id===S.ladder), g = geom(L);
      S.py += ((down?1:0)-(up?1:0)) * 150 * dt;
      if (S.py <= g.y){ S.py = g.y; S.ladder = null; }
      else if (S.py >= g.y+L.h){ S.py = g.y+L.h; S.ladder = null; }
    } else if (!S.aim){
      const Lu = up && ladderAvail(true), Ld = down && ladderAvail(false);
      const L = Lu || Ld;
      if (L && boxFree(geom(L).x+L.w/2, S.py-STAND, S.py)){ S.ladder = L.id; S.vx = 0; S.px = geom(L).x+L.w/2; S.crouch = false; S.grab = null; }
      else if (S.grab){
        S.vx = 0;
        const C = sceneObjs().find(o=>o.id===S.grab), g = geom(C);
        let dx = dir*100*dt;
        const dc = sweep(g.x, g.x+C.w, dx, g.y, g.y+C.h, C.id);
        const dp = sweep(S.px-PW, S.px+PW, dx, S.py-STAND, S.py, C.id);
        dx = dir>0 ? Math.min(dc,dp) : Math.max(dc,dp);
        let ny = g.y;
        if (dx){ const f = follow(g.x+dx+C.w/2, g.y+C.h, dx, C.id); if (f!==null) ny = f - C.h; }
        S.pos[C.id] = {x:g.x+dx, y:ny};
        if (dx){ S.px += dx; const f = follow(S.px, S.py, dx, C.id); if (f!==null) S.py = f; }
        S.dir = (g.x+C.w/2) > S.px ? 1 : -1;
        if (!supportAt(g.x+dx+C.w/2, ny+C.h, C.id)) S.grab = null;
      } else {
        if (dir) S.dir = dir;
        const speed = S.crouch ? crouchSpeed() : S.running
          ? setting(sc.runSpeed,340,1,1200) : setting(sc.speed,S.role==='runner'?265:240,1,900);
        const target = dir*speed;
        const dv = setting(sc.accel,1800,1,10000)*dt;
        S.vx += clamp(target-S.vx,-dv,dv);
        const onGround = !!supportAt(S.px, S.py);
        const wanted = S.vx*dt;
        const dx = sweep(S.px-PW,S.px+PW,wanted,S.py-playerH(),S.py);
        if (dx!==wanted) S.vx = 0;
        S.px += dx;
        if (onGround && dx){ const f = follow(S.px, S.py, dx); if (f!==null) S.py = f; }
      }
    }
  }
  if (S.standPending && canStand()) setCrouch(false);
  // trọng lực người chơi
  if (!S.ladder && !S.climb){
    if (!supportAt(S.px, S.py)){
      S.vy += GR*dt; let ny = S.py + S.vy*dt;
      const s = landOn(S.px, S.py, ny); if (s){ ny = s.y; S.vy = 0; }
      S.py = ny; S.grab = null;
    } else S.vy = 0;
  }
  if(S.py>(S.fallLine??fallLimit(sc))){log('Rơi khỏi địa hình · về checkpoint',true);restoreCP();return;}
  // trọng lực vật nặng
  for (const c of sceneObjs()){
    if (c.type!=='crate' || !isVis(c) || S.grab===c.id) continue;
    const g = geom(c), cx = g.x+c.w/2, b = g.y+c.h;
    if (supportAt(cx, b, c.id)){ S.cv[c.id]=0; continue; }
    let vy = (S.cv[c.id]||0) + GR*dt, nb = b + vy*dt;
    const s = landOn(cx, b, nb, c.id); if (s){ nb = s.y; vy = 0; }
    if(nb>(S.fallLine??fallLimit(sc))){log('Vật nặng rơi khỏi địa hình · về checkpoint',true);restoreCP();return;}
    S.cv[c.id] = vy; S.pos[c.id] = {x:g.x, y:nb-c.h};
  }
  // vật đang bay
  if (S.proj){ const ev = projStep(S.proj, dt); if (ev) projEnd(ev); }
  if(S.scene!==sc.id)return;
  // lính gác
  updateGuards(dt);
  if (!S.caught){
    let seen=null;S.spotT=0;
    for(const o of sceneObjs()){
      if(o.type!=='guard'||!S.guards[o.id])continue;
      const G=S.guards[o.id], visible=seenBy(o), threshold=Math.max(.1,+o.detectTime||.35);
      G.suspicion=visible?(G.suspicion||0)+dt:Math.max(0,(G.suspicion||0)-dt*2);
      if(visible&&(!seen||G.suspicion>S.spotT)){seen=o;S.spotT=G.suspicion;}
      if(visible&&G.suspicion>=threshold){S.seen=o;caught(o);break;}
    }
    if(!S.caught)S.seen=seen;
  }
  updateDog(dt);if(S.scene!==sc.id)return;
  // vùng kích hoạt
  if (!S.caught) for (const t of sceneObjs()){
    if (t.type!=='trigger' || !isVis(t)) continue;
    const g = geom(t), by = t.by || 'player';
    let inside = ['player','any'].includes(by) && S.px>=g.x && S.px<=g.x+t.w && S.py>=g.y && S.py<=g.y+t.h+2;
    if(!inside&&['partner','any'].includes(by)&&S.partner){const p=S.partner;inside=p.x>=g.x&&p.x<=g.x+t.w&&p.y>=g.y&&p.y<=g.y+t.h+2;}
    if(!inside&&['dog','any'].includes(by)&&S.dog){const d=S.dog;inside=d.x>=g.x&&d.x<=g.x+t.w&&d.y>=g.y&&d.y<=g.y+t.h+2;}
    if (!inside && ['crate','any'].includes(by)) inside = sceneObjs().some(c => { if (c.type!=='crate'||!isVis(c)) return false; const k=geom(c), cx=k.x+c.w/2, b=k.y+c.h; return cx>=g.x && cx<=g.x+t.w && b>=g.y && b<=g.y+t.h+2; });
    if (inside && !S.inside[t.id]){
      S.inside[t.id] = true;
      if (t.once && S.fired[t.id]) S.inside[t.id] = 'skip';
      else { S.fired[t.id] = true; runRule(t,'enter'); }
      if (S.scene!==sc.id) break;
    } else if (!inside && S.inside[t.id]){
      const skipped=S.inside[t.id]==='skip';
      delete S.inside[t.id];
      if(!skipped) runRule(t,'exit');
      if(S.scene!==sc.id) break;
    }
    if(performance.now()<S.cutsceneUntil) break;
  }
  if(S.scene!==sc.id||$('#endov').style.display==='flex')return;
  // object gần nhất
  let best = null, bd = 1e9;
  if (!S.ladder && !S.caught) for (const o of sceneObjs()){
    if (NOT_NEAR.includes(o.type) || !isVis(o)) continue;
    const g = geom(o);
    const range = setting(o.interactRange,RANGE,0,1000);
    if (S.px < g.x-range || S.px > g.x+o.w+range) continue;

    if (g.y > S.py+5 || g.y+o.h < S.py-playerH()-15) continue;
    const gx=g.x+o.w/2, lo=Math.min(S.px,gx),hi=Math.max(S.px,gx),eye=S.py-playerH()/2; if(solids(o.id).some(k=>k.x<hi&&k.x+k.w>lo&&eye>k.y&&eye<k.y+k.h))continue;
    const d = Math.abs(S.px-gx); if (d<bd){ bd=d; best=o; }
  }
  if (best!==S.near){
    if (S.near && divs[S.near.id]) divs[S.near.id].classList.remove('near');
    S.near = best; if (best && divs[best.id]) divs[best.id].classList.add('near');
    renderBubbles();
  }
  // bong bóng hết hạn
  const nowT = performance.now(); let exp = false;
  for (const [k,b] of Object.entries(S.bubbles)) if (b.until < nowT){ delete S.bubbles[k]; exp = true; }
  if (S.objective?.until && S.objective.until<=nowT){ S.objective=null; exp=true; }
  if (exp) renderBubbles();
  updateDynamic(dt);
  if (S.logDirty && !document.activeElement?.closest?.('aside')){ S.logDirty=false; renderPanel(); }
}
function updateDynamic(dt=0){
  const p = $('#player'); if (!p) return;
  const H = playerH();
  p.style.left = (S.px-PW)+'px'; p.style.top = (S.py-H)+'px'; p.style.height = H+'px';
  p.classList.toggle('flip', S.dir<0); p.classList.toggle('crouch', S.crouch); p.classList.toggle('ladder', !!S.ladder);
  p.classList.toggle('moving', !S.caught && !S.climb && !S.ladder && Math.abs(S.vx)>3);
  p.classList.toggle('running', S.running && Math.abs(S.vx)>3);
  p.classList.toggle('climbing', !!S.climb);
  const h = $('#held'), it = heldItem();

  h.style.display = it ? 'block' : 'none'; if (it) h.style.background = itemDef(it)?.color || '#f2c14e';
  for (const o of sceneObjs()){
    if ((o.type==='crate' || o.type==='guard') && divs[o.id]){
      const g = geom(o); divs[o.id].style.left = g.x+'px'; divs[o.id].style.top = g.y+'px';
      if (o.type==='guard'){
        const G = S.guards[o.id], c = $('#cone-'+o.id);
        divs[o.id].classList.toggle('l', G.dir<0);
        const threshold=Math.max(.1,+o.detectTime||.35);divs[o.id].dataset.ai=G.st.toUpperCase()+(G.suspicion>0?' · '+Math.min(100,Math.round(G.suspicion/threshold*100))+'%':'');
        if (c){ placeCone(c, o, g, G.dir); c.style.display = cond(o.watchIf) ? '' : 'none'; c.classList.toggle('alert', S.seen===o || (S.caught && S.bubbles[o.id])); }
      }
    }
  }
  const pr = $('#proj');
  if (S.proj){ pr.style.display='block'; pr.style.left=S.proj.x+'px'; pr.style.top=S.proj.y+'px'; pr.style.background=itemDef(S.proj.item)?.color||'#fff'; }
  else pr.style.display='none';
  drawActors();
  updateGameplayCamera(dt);
  applyCamera();if(mouseScreen&&S.aim)S.mouse=screenToWorld(mouseScreen.x,mouseScreen.y);
  drawAim();positionBubbles();
  const pt = promptText(); if ($('#prompt').textContent !== pt) $('#prompt').textContent = pt;
}
function drawAim(){
  const svg = $('#aimsvg'); if (!svg) return;
  const p=S.aim && aimedShot();
  if(!p){ svg.innerHTML=''; return; }
  svg.setAttribute('width',1);svg.setAttribute('height',1);
  const pts=[[p.x,p.y]];
  let ev = null;
  for (let i=0; i<240 && !ev; i++){ ev = projStep(p, 1/60); pts.push([p.x,p.y]); }
  const ns = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '';
  const pl = document.createElementNS(ns,'polyline');
  pl.setAttribute('points', pts.map(q=>q.join(',')).join(' '));
  pl.setAttribute('fill','none'); pl.setAttribute('stroke','#fff'); pl.setAttribute('stroke-width','2'); pl.setAttribute('stroke-dasharray','6 6');
  const c = document.createElementNS(ns,'circle');
  c.setAttribute('cx',p.x); c.setAttribute('cy',p.y); c.setAttribute('r',9);
  c.setAttribute('fill', ev?.type==='hit' ? 'rgba(255,90,90,.6)' : 'rgba(255,255,255,.35)'); c.setAttribute('stroke','#fff');
  svg.append(pl, c);
}
function promptText(){
  if (S.caught) return '🚨 Bị phát hiện!';
  if (performance.now()<S.cutsceneUntil) return 'Đang xem đoạn chuyển cảnh · Esc bỏ qua';
  if (S.aim==='sling') return 'Kéo ngược hướng bắn · Thả chuột trái để bắn · Esc huỷ';
  if (S.aim) return 'Di chuột để ngắm · Click để ném · R/Esc huỷ';
  const a = [];
  if (S.near){
    const h = heldItem(), n = displayName(S.near);
    if (h && findRule(S.near,'use',h)) a.push(`E: dùng ${itemName(h)} lên ${n}`);
    else if (S.near.type==='item') a.push(`E: nhặt ${n}` + (P.singleItem && h ? ` (bỏ ${itemName(h)})` : ''));
    else if (h && !P.singleItem) a.push(`E: ${n}`);
    else a.push(`E: ${n}`);
  }
  if (S.grab) a.push('F: thả'); else if (crateAdj()) a.push('F: nắm để đẩy/kéo');
  if (S.ladder || ladderAvail(true) || ladderAvail(false)) a.push('W/S: leo thang');
  else if (findClimb()) a.push('W: trèo lên');
  if (itemDef(heldItem())?.slingshot) a.push('Kéo chuột trái: ná thun');
  if (S.crouch) a.push('đang cúi');

  return a.join('   ·   ');
}
requestAnimationFrame(tick);

// ---- HUD + debug ----
function refresh(){ renderScene(); renderHud(); renderPanel(); renderContext(); }
function renderHud(){
  const inv = $('#inv'); inv.innerHTML='';
  if (!S) return;
  const actions=$('#actorActions');actions.replaceChildren();if(S.partner)actions.append(el('button',{textContent:'Tab · '+roles[S.role].name,onclick:actorSwitch}));if(S.dog)actions.append(el('button',{textContent:S.dog.target?'B · Gọi chó':'B · Sai chó',onclick:dogCommand}));if(!P.singleItem&&P.recipes.length)actions.append(el('button',{textContent:'G · Ghép',onclick:craftModal}));
  if (P.singleItem){
    const it = S.inv[0];
    const s = el('div',{className:'slot'+(it?' sel':'')});
    if (it){ const sw=el('i'); sw.style.background=itemDef(it)?.color||'#f2c14e'; s.append(el('small',{textContent:'Đang cầm'}), sw, itemName(it)); }
    else s.append(el('small',{textContent:'Tay không'}));
    inv.append(s); return;
  }
  if (!S.inv.length) inv.append(el('span',{className:'help',textContent:'Túi đồ trống'}));
  S.inv.forEach((id,i) => {
    const s = el('div',{className:'slot'+(S.sel===id?' sel':'')});
    const sw = el('i'); sw.style.background = itemDef(id)?.color || '#f2c14e';
    s.append(el('small',{textContent:i+1}), sw, itemName(id));
    s.onclick = () => { S.sel = S.sel===id ? null : id; renderHud(); };
    inv.append(s);
  });
}
function knownFlags(){
  const f = new Set(Object.keys(S.flags));
  const scan = s => (s||'').split(/[\s,]+/).forEach(t => { t=t.replace(/^!/,''); if (t && !t.startsWith('has:')&&!t.startsWith('role:')) f.add(t); });
  for (const o of allObjs()){
    scan(o.showIf); scan(o.cond); scan(o.watchIf); scan(o.nearPicIf);
    for (const r of o.rules||[]){ scan(r.cond); (r.fx||'').split('\n').forEach(l => { const m=l.trim().match(/^(set|unset)\s+(\S+)/); if(m) f.add(m[2]); }); }
  }
  return [...f].sort();
}
function renderDebug(pn){
  pn.append(H('Đang ở: '+scene().name));pn.append(el('div',{className:'debugState',textContent:'Vai trò: '+roles[S.role].name+(S.dog?' · Chó: '+S.dog.mode:'')}));
  pn.append(el('button',{textContent:'↺ Về checkpoint',onclick:restoreCP}));
  pn.append(H(P.singleItem ? 'Đang cầm' : 'Túi đồ'));
  S.inv.forEach(id => pn.append(el('div',{className:'flag'}, el('span',{style:'flex:1',textContent:itemName(id)}),
    el('button',{textContent:'✕',onclick:()=>{ removeItem(id); refresh(); }}))));
  const add = el('select'); add.append(el('option',{value:'',textContent:'＋ đưa vật phẩm (cheat)'}));
  P.items.forEach(i => add.append(el('option',{value:i.id,textContent:i.name})));
  add.onchange = () => { if (add.value) giveItem(add.value); refresh(); };
  pn.append(add);
  pn.append(H('Flags (bấm để bật/tắt)'));
  const fl = knownFlags();
  if (!fl.length) pn.append(note('Chưa có flag nào'));
  fl.forEach(f => {
    const c = el('input',{type:'checkbox',checked:!!S.flags[f]});
    c.onchange = () => { if (c.checked) S.flags[f]=true; else delete S.flags[f]; log('cheat flag '+f+'='+c.checked); refresh(); };
    pn.append(el('label',{className:'flag'}, c, f));
  });
  pn.append(H('Đi tới scene (cheat)'));
  pn.append(el('div',{}, ...P.scenes.map(s => el('button',{textContent:s.name,style:'margin:0 4px 4px 0',onclick:()=>{ goto(s.id); refresh(); }}))));
  pn.append(H('Nhật ký'));
  const lg = el('div',{id:'log'});
  S.log.forEach(l => lg.append(el('div',{className:l.warn?'w':'',textContent:l.msg})));
  pn.append(lg);
}

// ================= THANH CÔNG CỤ =================
