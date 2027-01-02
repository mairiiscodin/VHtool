// ================= CHƠI THỬ: LOGIC =================
function cond(str){
  if (!str || !str.trim()) return true;
  return str.split(/[\s,]+/).filter(Boolean).every(t => {
    const neg = t[0]==='!'; if (neg) t = t.slice(1);
    const v = t.startsWith('has:') ? S.inv.includes(t.slice(4)) : t.startsWith('role:') ? S.role===t.slice(5) : Object.hasOwn(S.flags,t)&&!!S.flags[t];
    return neg ? !v : v;
  });
}
function isVis(o){ if (Object.hasOwn(S.vis,o.id)) return S.vis[o.id]; return !o.startHidden && cond(o.showIf); }
function log(msg, warn){ S.log.unshift({msg,warn}); if (S.log.length>200) S.log.pop(); S.logDirty=true; }
const heldItem = () => P.singleItem ? S.inv[0] : S.sel;
const playerH = () => S.crouch ? CROUCH : STAND;
function startPos(sid){
  const sc = sceneById(sid), p = sc?.objects.find(o=>o.type==='player');
  if(p)return {x:p.x+p.w/2,y:p.y+p.h};
  const floor=sc?.objects.find(o=>o.type==='platform'&&!o.startHidden&&!o.showIf);
  return floor?{x:floor.x+floor.w/2,y:floor.y+(Number(floor.slope)||0)/2}:{x:60,y:0};
}
function transient(){
  return {
    vx:0,vy:0,running:false,climb:null,standPending:false,crouch:false,
    objective:null,cutsceneUntil:0,zoomCue:null,
    ladder:null,grab:null,aim:false,proj:null,pull:null,inside:{},bubbles:{},
    caught:false,spotT:0,near:null,needCP:false,cv:{},mouse:null,seen:null
  };
}
function initGuards(){
  for (const o of sceneById(S.scene).objects) if (o.type==='guard' && !S.guards[o.id]){
    const d = o.dir==='right' ? 1 : -1;
    S.guards[o.id] = {dir:d, st:'patrol', t:0, tx:0, homeX:o.x, homeDir:d, suspicion:0};
    S.pos[o.id] = {x:o.x, y:o.y};
  }
}
function cpSave(){
  S.cp = JSON.stringify({scene:S.scene,px:S.px,py:S.py,dir:S.dir,inv:S.inv,sel:S.sel,flags:S.flags,vis:S.vis,fired:S.fired,pos:S.pos,spawned:S.spawned,guards:S.guards,nid:S.nid,role:S.role,partner:S.partner,dog:S.dog,fallLine:S.fallLine,crouch:S.crouch,inside:S.inside,objective:S.objective && {...S.objective,remaining:S.objective.until && Math.max(0,S.objective.until-performance.now())},zoomCue:S.zoomCue,zoom});
}
function restoreCP(){
  if(!S?.cp)return;runToken++;keys.clear();const keep = {cp:S.cp, log:S.log};
  S = Object.assign(S, transient(), JSON.parse(S.cp), keep);cameraSnap=true;
  zoom=S.zoom??scene().playZoom??1;
  if(S.objective?.until) S.objective.until=performance.now()+S.objective.remaining;
  log('↺ Về checkpoint');
  refresh();
}
function startPlay(){
  if(mode==='edit'&&structuralErrors(P).length){showChecks();return;}
  if(mode==='edit'){editZoom=zoom;editCamera={...camera};rememberCamera();}
  runToken++;hintStep=0;keys.clear();closeModal();
  const sp = startPos(cur);
  S = Object.assign(transient(), {scene:cur, px:sp.x, py:sp.y, dir:1, inv:[], sel:null, flags:{}, vis:{}, fired:{}, pos:{}, spawned:[], guards:{}, nid:1, log:[]});
  mode = 'play';panHeld=false;cameraSnap=true;mouseScreen=null;zoom=scene().playZoom??1; $('#endov').style.display='none';
  initActors(); initGuards(); cpSave();
  log('▶ Bắt đầu tại '+sceneById(cur).name);
  renderAll();applyCamera();
}
function stopPlay(){ runToken++; keys.clear();closeModal(); mode='edit'; S=null;mouseScreen=null;camera={...editCamera};zoom=editZoom;cameraScene=cur;$('#endov').style.display='none'; renderAll();applyCamera(); }

function goto(sid, x, y){
  if (!sceneById(sid)){ log('Không có scene "'+sid+'"', true); return false; }
  if(S.proj){if(!itemDef(S.proj.item)?.consume)spawnDrop(S.proj.item,S.proj.x,surfaceBelow(S.proj.x,S.proj.y));S.proj=null;}
  if(S.dog?.mode==='hold'){const post=objById(S.dog.target);if(post){S.dog.mode='follow';S.dog.target=null;runRule(post,'release');}}
  runToken++;hintStep=0;
  const sp = startPos(sid);
  Object.assign(S, transient(), {log:S.log, cp:S.cp});
  S.scene = sid;
  zoom=scene().playZoom??1;
  S.px = num(x) ? +x : sp.x;
  S.py = num(y) ? +y : sp.y;cameraSnap=true;
  initActors(); initGuards(); S.needCP = true;
  log('🚪 → '+sceneById(sid).name);return true;
}

// ---- bong bóng ----
function bubble(target, kind, text, ms){
  ms = ms || (kind==='pic' ? 2600 : 2400 + text.length*35);
  S.bubbles[target] = {kind, text, until: performance.now()+ms};
  renderBubbles();
}
function picTiles(text){
  return text.split('+').map(s=>s.trim()).filter(Boolean).map(part => {
    const it = P.items.find(i => i.id===part || i.name.toLowerCase()===part.toLowerCase());
    const t = el('div',{className:'tile'});
    if (it){ const i=el('i'); i.style.background = it.color || '#f2c14e'; t.append(i, el('span',{textContent:it.name})); }
    else { t.append(el('span',{textContent:part})); if (part.length<=2) t.classList.add('big'); }
    return t;
  });
}
function renderBubbles(){
  const layer = $('#bubs'); if (!layer) return;
  layer.innerHTML = '';
  const list = Object.entries(S.bubbles).map(([t,b]) => [t,b]);
  const n = S.near;
  if (n && n.nearPic && cond(n.nearPicIf) && !S.bubbles[n.id] && !S.aim) list.push([n.id,{kind:'pic',text:n.nearPic}]);
  if (S.objective && !S.bubbles.player && !S.aim) list.push(['player',S.objective]);
  for (const [t,b] of list){
    const d = el('div',{className:'bub'+(b.kind==='pic'?' pic':'')});
    d.classList.toggle('goal', b===S.objective);
    d.dataset.t = t;
    if (b.kind==='pic') d.append(...picTiles(b.text)); else d.textContent = b.text;
    layer.append(d);
  }
  positionBubbles();
}
function bubbleAnchor(t){
  if (t==='player') return {x:S.px, y:S.py-playerH()-10};
  const o = sceneObjs().find(x=>x.id===t);
  if (!o || !isVis(o)) return null;
  const g = geom(o); return {x:g.x+o.w/2, y:g.y-24};
}
function positionBubbles(){
  for (const d of document.querySelectorAll('#bubs .bub')){
    const a = bubbleAnchor(d.dataset.t);
    if (!a){ d.style.display='none'; continue; }
    d.style.display=''; d.style.left=a.x+'px'; d.style.top=a.y+'px';
  }
}

// ---- lệnh ----
