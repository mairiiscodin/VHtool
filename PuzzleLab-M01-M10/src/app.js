function renderSceneSel(){
  const s = $('#sceneSel'); s.innerHTML='';
  P.scenes.forEach(sc => s.append(el('option',{value:sc.id,textContent:sc.name,selected:sc.id===cur})));
}
Object.entries(TYPES).forEach(([k,t]) => {
  const b = el('button',{textContent:t.label,className:'pal',title:t.label}); b.style.borderLeft = '4px solid '+t.color;
  b.onclick=()=>addObj(k);b.draggable=true;b.ondragstart=e=>{if(mode!=='edit'){e.preventDefault();return;}e.dataTransfer.setData('application/x-ripple-object',k);e.dataTransfer.effectAllowed='copy';};$('#palette').append(b);
  if (k==='platform'){
    const r = el('button',{textContent:'Dốc',className:'pal',title:'Sàn nghiêng, chân dốc chạm mặt đất'}); r.style.borderLeft = '4px solid '+t.color;
    r.onclick = () => addObj('platform', {name:'Dốc', w:240, slope:-120});
    $('#palette').append(r);
  }
});
function renderAll(){
  if(mode==='edit'&&!selId){selection.clear();selectionPrimary=null;}
  document.body.classList.toggle('play', mode==='play');
  document.body.classList.toggle('edit', mode==='edit');
  $('#bEdit').classList.toggle('on', mode==='edit'); $('#bPlay').classList.toggle('on', mode==='play');
  $('#bRestart').style.display = $('#trigWrap').style.display = mode==='play' ? '' : 'none';
  document.querySelectorAll('.pal, #bAddScene, #bDelScene, #sceneSel, #bUndo, #bImport, #bDemo, #bNew').forEach(b => b.disabled = mode==='play');
  renderSceneSel();if(mode==='edit'&&cameraScene!==cur)restoreEditorCamera();renderScene(); renderPanel(); renderHud();renderContext();applyCamera();updateToolUI();
}
$('#bEdit').onclick = () => mode==='play' && stopPlay();
$('#bPlay').onclick = () => startPlay();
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
$('#paletteSearch').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.pal').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q));};
$('#view').addEventListener('wheel',e=>{e.preventDefault();if(cameraGesture)return;const q=viewLocal(e);mouseScreen=q;if(mode==='play'){if(S.zoomCue)S.zoomCue.target=zoom=Math.max(.15,Math.min(3,zoom*Math.exp(-e.deltaY*.0018)));else zoom=Math.max(.15,Math.min(3,zoom*Math.exp(-e.deltaY*.0018)));applyCamera();return;}setZoom(zoom*Math.exp(-Math.max(-240,Math.min(240,e.deltaY))*.0018),q.x,q.y);},{passive:false});
function updateViewportSize(){measureViewport();applyCamera();}
addEventListener('resize',updateViewportSize);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(updateViewportSize).observe($('#view'));
renderAll();
requestAnimationFrame(()=>{applyCamera();updateToolUI();});
