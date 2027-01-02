const allObjs = () => P.scenes.flatMap(s=>s.objects);
const objById = id => allObjs().find(o=>o.id===id) || (S && S.spawned.find(o=>o.id===id));
const itemDef = id => P.items.find(i=>i.id===id);
const itemName = id => itemDef(id)?.name || id || '(chưa chọn)';
function uid(prefix){ let n=1; while (allObjs().some(o=>o.id===prefix+n) || P.scenes.some(s=>s.id===prefix+n)) n++; return prefix+n; }
function snap(value, free){
  const size=Number($('#snapGrid').value);
  return free||!size ? Math.round(value) : Math.round(value/size)*size;
}
const displayName = o => o.type==='item' ? (o.name || itemName(o.itemId)) : o.type==='player' ? 'Xuất phát' : (o.name || o.id);
function sceneObjs(){ const sc=scene(); return mode==='play' ? sc.objects.concat(S.spawned.filter(o=>o.scene===S.scene)) : sc.objects; }
function geom(o){ const p = S && S.pos[o.id]; return p ? {x:p.x, y:p.y, w:o.w, h:o.h} : o; }

// ================= VẼ SCENE =================
function renderScene(){
  const sc = scene(), box = $('#scene');
  box.replaceChildren(); divs = Object.create(null);
  box.style.width='1px';box.style.height='1px';box.style.zoom='';$('#flash').style.display='none';
  for (const o of sceneObjs()){
    if(mode==='edit'&&o.editorHidden)continue;
    if (mode==='play'){
      if (['player','partner'].includes(o.type) || !isVis(o)) continue;
      if (o.type==='trigger' && !showTrig && !o.alwaysVisible) continue;
    }
    const gm = geom(o);
    const d = el('div',{className:'obj t-'+o.type});
    d.style.cssText = `left:${gm.x}px;top:${gm.y}px;width:${o.w}px;height:${o.h}px`;
    const col = o.type==='item' ? (itemDef(o.itemId)?.color || TYPES.item.color) : (o.color || TYPES[o.type].color);
    d.style.setProperty('--c', col);
    d.append(el('span',{className:'lb',textContent:o.type==='label'?(o.name??o.id):displayName(o)}));
    if (mode==='play' && !NOT_NEAR.includes(o.type)) d.append(el('kbd',{className:'interact-key',textContent:'E'}));
    applySkew(d, o);
    if(o.rotation) d.style.rotate=o.rotation+'deg';
    if (o.type==='guard'){
      const dir = mode==='play' ? S.guards[o.id]?.dir : (o.dir==='right'?1:-1);
      if (dir<0) d.classList.add('l');
      const c = el('div',{className:'cone',id:'cone-'+o.id}); box.append(c);
      if (mode==='edit'){
        placeCone(c, o, o, dir);
        if (num(o.patrolA) && num(o.patrolB)){
          const a=Math.min(+o.patrolA,+o.patrolB), b=Math.max(+o.patrolA,+o.patrolB);
          const pl = el('div',{className:'patrol'}); pl.style.cssText=`left:${a+o.w/2}px;width:${b-a}px;top:${o.y+o.h+8}px`; box.append(pl);
        }
      }
    }
    if (mode==='edit'){
      d.append(el('span',{className:'idt',textContent:o.id}));
      if (o.showIf) d.classList.add('cond');
      if (isSelected(o.id)) d.classList.add('sel');
      const rh = el('div',{className:'rh'});
      rh.onmousedown = e => startDrag(e,o,true);
      if(!o.editorLocked)d.append(rh);
      if (o.type==='platform'&&!o.editorLocked){
        const sh = el('div',{className:'sh',title:'Kéo lên/xuống để chỉnh độ dốc'});
        sh.onmousedown = e => startSlope(e,o);
        d.append(sh);
      }
      d.onmousedown = e => startDrag(e,o,false);
    }
    divs[o.id] = d; box.append(d);
  }
  if (mode==='play'){
    const p = el('div',{id:'player'}, el('div',{id:'held'})); box.append(p);
    if(S.partner)box.append(el('div',{id:'partnerActor',className:'actorAlt'}));if(S.dog)box.append(el('div',{id:'dogActor',className:'dogActor'}));
    box.append(el('div',{id:'proj'}));
    box.append(document.createElementNS('http://www.w3.org/2000/svg','svg')); box.lastChild.id='aimsvg';
    box.append(el('div',{id:'bubs'}));
    if (S.near && divs[S.near.id]) divs[S.near.id].classList.add('near');
    updateDynamic(); renderBubbles();
  }
  applyCamera();
}
function placeCone(c, o, gm, dir){
  const r = +o.range || 300, eye = gm.x + o.w/2;
  c.style.cssText = `left:${dir>0?eye:eye-r}px;top:${gm.y-10}px;width:${r}px;height:${o.h+15}px`;
  c.classList.toggle('l', dir<0);
}
function applySkew(d, o){
  if (o.type!=='platform') return;
  const s = +o.slope || 0;
  d.style.transformOrigin = '0 0';
  d.style.transform = s ? `skewY(${Math.atan2(s, o.w)}rad)` : '';
}
function startSlope(e,o){
  if (e.button!==0||panHeld||editorTool!=='select') return;
  e.stopPropagation(); e.preventDefault();
  select(o.id,{preserve:true});
  const start=eventWorld(e), s0 = +o.slope || 0, d = divs[o.id];
  const mv = ev => {
    o.slope = snap(s0 + eventWorld(ev).y-start.y, ev.altKey);
    applySkew(d, o);
    const si = $('#slopeIn'); if (si) si.value = o.slope;
  };
  const up = () => { removeEventListener('mousemove',mv); removeEventListener('mouseup',up);removeEventListener('blur',up); save();renderContext(); };
  addEventListener('mousemove',mv); addEventListener('mouseup',up);addEventListener('blur',up);
}
