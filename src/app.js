function renderSceneSel(){
  const s = $('#sceneSel'); s.innerHTML='';
  P.scenes.forEach(sc => s.append(el('option',{value:sc.id,textContent:sc.name,selected:sc.id===cur})));
}
const prefabGlyphs={player:'♙',partner:'♟',dogpost:'◆',item:'◇',hotspot:'◎',npc:'●',
  door:'⇥',platform:'▬',ladder:'≡',blocker:'■',lowceil:'▔',crate:'▣',cover:'◒',
  guard:'◈',trigger:'⌗',label:'T'};
function renderPrefabDock(){
  const host=$('#palette');
  const category=$('#paletteCategory').value;
  const query=$('#paletteSearch').value.trim().toLocaleLowerCase();
  const typeEntries=Object.entries(TYPES).map(([type,def])=>({type,label:def.label,key:type}));
  typeEntries.splice(typeEntries.findIndex(entry=>entry.type==='platform')+1,0,{type:'platform',label:'Dốc',key:'ramp'});
  const savedEntries=(P.prefabs||[]).map(prefab=>({type:prefab.object.type,label:prefab.name,prefab:'saved:'+prefab.id}));
  const entries=category==='saved'?savedEntries:category==='built-in'?typeEntries:[...typeEntries,...savedEntries];
  host.replaceChildren();
  for(const {type,label,key,prefab} of entries){
    if(query&&!(label+' '+type+' '+(prefab||key)).toLocaleLowerCase().includes(query))continue;
    const glyph=el('span',{className:'prefabGlyph'});
    glyph.dataset.glyph=key==='ramp'?'◢':prefabGlyphs[type];
    glyph.setAttribute('aria-hidden','true');
    glyph.style.setProperty('--prefab-color',TYPES[type].color);
    const card=el('button',{type:'button',className:'pal',title:label,disabled:mode!=='edit',
      draggable:mode==='edit',
      onclick:()=>placePaletteObject(key,prefab)
    },glyph,el('span',{textContent:label}));
    if(prefab) card.dataset.prefab=prefab;
    card.ondragstart=e=>{
      if(mode!=='edit'){e.preventDefault();return;}
      if(key)e.dataTransfer.setData('application/x-ripple-object',key);
      if(prefab)e.dataTransfer.setData('application/x-puzzle-prefab',prefab);
      else if(PREFAB_TYPES.includes(type))e.dataTransfer.setData('application/x-puzzle-prefab','type:'+(key==='ramp'?key:type));
      e.dataTransfer.effectAllowed='copy';
    };
    host.append(card);
  }
  $('#prefabEmpty').hidden=!!host.childElementCount;
}
function placePaletteObject(key,prefab,at,free){
  if(mode!=='edit')return;
  if(key==='ramp')return addObj('platform',{name:'Dốc',w:240,slope:-120},at,free);
  if(Object.hasOwn(TYPES,key))return addObj(key,undefined,at,free);
  const source=prefabTemplate(P,prefab);
  if(!source)return;
  const {id, x, y, ...object}=structuredClone(source);
  const center=at||camera;
  return addObj(object.type,{...object,x:snap(center.x-object.w/2,free),y:snap(center.y-object.h/2,free)},at,free);
}
function renderAll(){
  if(mode==='edit'&&!selId){selection.clear();selectionPrimary=null;}
  document.body.classList.toggle('play', mode==='play');
  document.body.classList.toggle('edit', mode==='edit');
  $('#bEdit').classList.toggle('on', mode==='edit'); $('#bPlay').classList.toggle('on', mode==='play');
  $('#bEdit').setAttribute('aria-pressed',String(mode==='edit'));
  $('#bPlay').setAttribute('aria-pressed',String(mode==='play'));
  $('#playControl').textContent=mode==='edit'?'▶ Chơi thử':'■ Dừng';
  $('#bRestart').style.display = $('#trigWrap').style.display = mode==='play' ? '' : 'none';
  document.querySelectorAll('.pal, #bAddScene, #bDelScene, #sceneSel, #bUndo, #bImport, #bDemo, #bNew').forEach(b => b.disabled = mode==='play');
  renderSceneSel();measureViewport();if(mode==='edit'&&cameraScene!==cur)restoreEditorCamera();renderScene();renderPanel();renderHud();renderContext();renderPrefabDock();updateViewportSize();updateToolUI();
}
$('#bEdit').onclick = () => mode==='play' && stopPlay();
$('#bPlay').onclick = () => mode==='edit' && startPlay();
$('#playControl').onclick=()=>mode==='edit'?startPlay():stopPlay();
$('#bRestart').onclick = $('#endBtn').onclick = () => startPlay();
$('#endEdit').onclick = () => stopPlay();
$('#showTrig').onchange = e => { showTrig = e.target.checked; renderScene(); };
$('#bUndo').onclick = undo;
$('#bExport').onclick = () => {
  const a = el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(P,null,2)],{type:'application/json'})),download:'puzzle-project.json'});
  a.click(); URL.revokeObjectURL(a.href);
};
$('#bImport').onclick = () => $('#fileIn').click();
$('#fileIn').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  const projectBefore=P;
  try {
    const d=JSON.parse(await f.text());
    if(mode!=='edit'||P!==projectBefore)return;
    const issues=structuralErrors(d);
    if(issues.length)throw Error(issues.slice(0,5).join('\n'));
    replaceProject(d);
  }
  catch(e) { alert('File JSON không hợp lệ.\n'+(e.message||'')); }
  finally { e.target.value=''; }
};
$('#bDemo').onclick = () => { if (confirm('Thay project hiện tại bằng demo?'))replaceProject(demo()); };
$('#bNew').onclick = () => { if (confirm('Tạo project trống? (Nhớ xuất JSON trước nếu cần)'))replaceProject(blank()); };

addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  const k = e.key.toLowerCase();
  if (mode==='play'){
    if (typing||$('#dialog').open) return;
    if (performance.now()<S.cutsceneUntil){
      if (k==='escape') S.cutsceneUntil=0;
      e.preventDefault();
      return;
    }
    if (['a','d','w','s','shift','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){ keys.add(k); e.preventDefault(); }
    if (e.repeat || S.caught || S.climb || $('#endov').style.display==='flex') return;
    if (S.aim && !['r','escape'].includes(k)) return;
    if ((k==='w'||k==='arrowup') && !S.ladder && !ladderAvail(true)){
      if (S.crouch) setCrouch(false);
      else { const c = findClimb(); if (c){ S.climb={...c,fromX:S.px,fromY:S.py,t:0}; S.vx=S.vy=0; log('⤴ trèo lên'); } }
    }
    if ((k==='s'||k==='arrowdown') && !S.ladder && !ladderAvail(false)) setCrouch(true);
    if (k==='c') setCrouch(!S.crouch);
    if(k==='tab'&&S.partner){e.preventDefault();actorSwitch();}
    if(k==='b')dogCommand();
    if(k==='g')craftModal();
    if (k==='e' || k===' '){ e.preventDefault(); if (!S.aim) interact(); }
    if (k==='f'){ if (S.grab) S.grab=null; else { const c = crateAdj(); if (c) S.grab = c.id; } }
    if (k==='r'){ if (S.aim){ cancelAim(); } else startAim(); }
    if (k==='q'){ const it = heldItem(); if (it){ dropHeld(it); refresh(); } }
    if (/^[1-9]$/.test(k) && !P.singleItem){ const id=S.inv[+k-1]; if (id){ S.sel = S.sel===id?null:id; renderHud(); } }
    if (k==='escape'){ if (S.aim){ cancelAim(); } else { S.sel=null; renderHud(); } }
    return;
  }
  if (typing||$('#dialog').open) return;
  if(k===' '){e.preventDefault();panHeld=true;updateToolUI();return;}
  if(!e.ctrlKey&&!e.metaKey){if(k==='v')setEditorTool('select');if(k==='h')setEditorTool('pan');if(k==='p')setEditorTool('platform');if(k==='f'){e.preventDefault();const o=selId&&objById(selId);o?focusObject(o):fitScene();}if(k==='home'){e.preventDefault();fitScene();}if(k==='escape'){setEditorTool('select');select(null);}}
  if ((k==='delete' || k==='backspace') && selId){ e.preventDefault(); delSel(); }
  if ((e.ctrlKey||e.metaKey) && k==='d'){ e.preventDefault(); duplicate(); }
  if (e.ctrlKey && k==='z'){ e.preventDefault(); e.shiftKey?redo():undo(); }
  if(e.ctrlKey&&k==='y'){e.preventDefault();redo();}
  if((e.ctrlKey||e.metaKey)&&k==='c'&&selId){e.preventDefault();copySelection();}
  if((e.ctrlKey||e.metaKey)&&k==='v'&&clipboard.length){e.preventDefault();pasteObjects(clipboard);}
  if((e.ctrlKey||e.metaKey)&&k==='g'&&selId){e.preventDefault();groupSelection(e.shiftKey);}
  if(!panHeld&&selId&&['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
    e.preventDefault();
    const size=e.shiftKey||e.altKey?1:(Number($('#snapGrid').value)||1);
    const dx=k==='arrowright'?size:k==='arrowleft'?-size:0;
    const dy=k==='arrowdown'?size:k==='arrowup'?-size:0;
    for(const o of selectedObjects())if(!o.editorLocked&&!o.editorHidden){o.x+=dx;o.y+=dy;}
    save();renderScene();renderPanel();renderContext();
  }
});
addEventListener('keyup', e => {keys.delete(e.key.toLowerCase());if(e.key===' '){panHeld=false;updateToolUI();}});
addEventListener('blur',()=>{keys.clear();panHeld=false;if(S?.aim==='sling')cancelAim();updateToolUI();});
$('#dialog').addEventListener('close',()=>keys.clear());

$('#sceneSettings').onclick=()=>{if(mode==='edit')select(null);};
$('#bRedo').onclick=redo;
$('#bCheck').onclick=showChecks;
$('#bLevels').onclick=chooseLevel;
$('#bHint').onclick=showHints;
$('#dialogClose').onclick=closeModal;
$('#zoomIn').onclick=()=>setZoom(zoom*1.25);
$('#zoomOut').onclick=()=>setZoom(zoom/1.25);
$('#zoomFit').onclick=()=>{if(mode==='play'){camera={x:S.px,y:S.py-90};applyCamera();}else fitScene();};
$('#zoomFocus').onclick=()=>{const o=selId&&objById(selId);o?focusObject(o):fitScene();};
$('#zoomOrigin').onclick=()=>{camera={x:0,y:0};applyCamera();};
$('#toolSelect').onclick=()=>setEditorTool('select');
$('#toolPan').onclick=()=>setEditorTool('pan');
$('#toolPlatform').onclick=()=>setEditorTool('platform');
for(const [type,def] of Object.entries(TYPES))$('#objType').append(el('option',{value:type,textContent:def.label}));
$('#objType').onchange=renderHierarchy;
$('#objSearch').oninput=e=>{filterText=e.target.value;renderHierarchy();};
$('#paletteSearch').oninput=renderPrefabDock;
$('#paletteCategory').onchange=renderPrefabDock;
$('#view').addEventListener('wheel',e=>{e.preventDefault();if(cameraGesture)return;const q=viewLocal(e);mouseScreen=q;if(mode==='play'){if(S.zoomCue)S.zoomCue.target=zoom=Math.max(.15,Math.min(3,zoom*Math.exp(-e.deltaY*.0018)));else zoom=Math.max(.15,Math.min(3,zoom*Math.exp(-e.deltaY*.0018)));applyCamera();return;}setZoom(zoom*Math.exp(-Math.max(-240,Math.min(240,e.deltaY))*.0018),q.x,q.y);},{passive:false});
function updateViewportSize(){measureViewport();applyCamera();}
function bindDockGrip(id,area,property,horizontal,sign,min,max){
  const grip=$(id), dock=$('#workspace');
  const resize=(size,delta)=>{
    const layout=dock.getBoundingClientRect();
    const other=horizontal?$(area==='#toolbox'?'#inspectorDock':'#toolbox').getBoundingClientRect().width:0;
    const cap=Math.min(max,horizontal?layout.width-other-250:layout.height*.48);
    dock.style.setProperty(property,clamp(size+sign*delta,min,Math.max(min,cap))+'px');
    updateViewportSize();
  };
  const size=()=>{const bounds=$(area).getBoundingClientRect();return horizontal?bounds.width:bounds.height;};
  grip.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    const start=horizontal?e.clientX:e.clientY, initial=size();
    const move=event=>resize(initial,(horizontal?event.clientX:event.clientY)-start);
    grip.addEventListener('pointermove',move);
    grip.addEventListener('lostpointercapture',()=>grip.removeEventListener('pointermove',move),{once:true});
  };
  grip.onkeydown=e=>{
    const delta=(horizontal?{ArrowLeft:-12,ArrowRight:12}:{ArrowUp:-12,ArrowDown:12})[e.key];
    if(!delta)return;
    e.preventDefault();e.stopPropagation();resize(size(),delta);
  };
  grip.ondblclick=()=>{dock.style.removeProperty(property);updateViewportSize();};
}
bindDockGrip('#hierarchyGrip','#toolbox','--hierarchy-width',true,1,128,420);
bindDockGrip('#inspectorGrip','#inspectorDock','--inspector-width',true,-1,220,530);
bindDockGrip('#prefabGrip','#prefabDock','--prefab-height',false,-1,110,360);
addEventListener('resize',updateViewportSize);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(updateViewportSize).observe($('#view'));
renderAll();
requestAnimationFrame(()=>{applyCamera();updateToolUI();});
