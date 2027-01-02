// Scene gestures run on the full viewport (not on a bounded scene element).
$('#view').addEventListener('contextmenu',e=>e.preventDefault());
$('#view').addEventListener('dragover',e=>{if(mode==='edit'){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
$('#view').addEventListener('drop',e=>{if(mode!=='edit')return;e.preventDefault();const t=e.dataTransfer.getData('application/x-ripple-object');if(Object.hasOwn(TYPES,t))addObj(t,undefined,eventWorld(e),e.altKey);});
$('#view').addEventListener('mousedown',e=>{

  if(mode==='play'){
    if(e.button!==0 || S.caught || S.proj || S.climb || S.ladder ||
      performance.now()<S.cutsceneUntil || $('#dialog').open || $('#endov').style.display==='flex') return;
    mouseScreen=viewLocal(e); S.mouse=eventWorld(e);
    if(S.aim==='throw'){ e.preventDefault(); throwNow(); }
    else if(itemDef(heldItem())?.slingshot){
      e.preventDefault();
      S.pull=mouseScreen; S.aim='sling'; S.grab=null; S.vx=0;
      renderBubbles();
    }
    return;
  }
  if(cameraGesture)return;
  const pan=e.button===1||e.button===2||e.button===0&&(panHeld||editorTool==='pan');
  if(pan){
    e.preventDefault();e.stopPropagation();cameraGesture=true;
    const p=viewLocal(e),c={...camera},z=zoom;$('#view').classList.add('panning');
    const mv=ev=>{const q=viewLocal(ev);camera={x:c.x-(q.x-p.x)/z,y:c.y-(q.y-p.y)/z};mouseScreen=q;applyCamera();};
    const end=()=>{removeEventListener('mousemove',mv);removeEventListener('mouseup',end);removeEventListener('blur',end);$('#view').classList.remove('panning');cameraGesture=false;rememberCamera();};
    addEventListener('mousemove',mv);addEventListener('mouseup',end);addEventListener('blur',end);return;
  }
  if(e.button!==0)return;
  if(editorTool==='platform'){
    e.preventDefault();e.stopPropagation();cameraGesture=true;
    const p=eventWorld(e),a={x:snap(p.x,e.altKey),y:snap(p.y,e.altKey)};let b={...a};
    const preview=$('#drawPreview');preview.hidden=false;
    const rect=()=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.max(10,Math.abs(b.x-a.x)),h:Math.max(6,Math.abs(b.y-a.y))});
    const draw=()=>{const r=rect(),pos=worldToScreen(r.x,r.y);preview.style.left=pos.x+'px';preview.style.top=pos.y+'px';preview.style.width=r.w*zoom+'px';preview.style.height=r.h*zoom+'px';$('#drawSize').textContent=r.w+' × '+r.h+' px';};draw();
    const mv=ev=>{const q=eventWorld(ev);b={x:snap(q.x,ev.altKey),y:snap(q.y,ev.altKey)};draw();};
    const end=ev=>{removeEventListener('mousemove',mv);removeEventListener('mouseup',end);removeEventListener('blur',cancel);preview.hidden=true;cameraGesture=false;if(ev.type==='blur')return;const r=rect();if(Math.abs(b.x-a.x)<4&&Math.abs(b.y-a.y)<4){r.w=300;r.h=14;}addObj('platform',{...r,name:'Platform'});};
    const cancel=()=>end({type:'blur'});
    addEventListener('mousemove',mv);addEventListener('mouseup',end);addEventListener('blur',cancel);return;
  }
  // Object handlers stop propagation when they are actually selecting/dragging.
  if(!e.target.closest('.obj'))select(null);
});
$('#view').addEventListener('mousemove',e=>{mouseScreen=viewLocal(e);if(mode==='play'&&S)S.mouse=screenToWorld(mouseScreen.x,mouseScreen.y);else {const p=screenToWorld(mouseScreen.x,mouseScreen.y);$('#worldCoords').textContent='X '+Math.round(p.x)+' · Y '+Math.round(p.y);}});
addEventListener('mousemove',e=>{if(mode==='play'&&S.aim==='sling')mouseScreen=viewLocal(e);});
addEventListener('mouseup',e=>{
  if(mode!=='play'||e.button!==0||S.aim!=='sling') return;
  mouseScreen=viewLocal(e); S.mouse=eventWorld(e);
  if($('#dialog').open||$('#endov').style.display==='flex') cancelAim();
  else throwNow();
});
$('#view').addEventListener('mouseleave',()=>{if(mode==='edit'){mouseScreen=null;applyCamera();}});

// ================= PANEL BÊN PHẢI =================
function inp(val, on, type='text', attrs={}){
  const i = el('input',{type, value: val ?? '', ...attrs});
  i.onchange = () => { if(type==='number'&&(i.value===''||!Number.isFinite(+i.value)))return; on(type==='number' ? +i.value : i.value, i); save(); renderScene(); renderContext(); };
  return i;
}
function chk(val, on){ const c=el('input',{type:'checkbox',checked:!!val}); c.onchange=()=>{ on(c.checked); save(); renderScene(); }; return c; }
function sel(options, val, on){
  const s = el('select');
  options.forEach(([v,t]) => s.append(el('option',{value:v,textContent:t,selected:v===val})));
  s.onchange = () => { on(s.value); save(); renderScene(); };
  return s;
}
const row = (label, ctrl) => el('div',{className:'row'}, el('label',{textContent:label}), ctrl);
const H = t => el('h3',{textContent:t});
const note = html => el('div',{className:'help',innerHTML:html});
const itemOpts = first => [['',first],...P.items.map(i=>[i.id,i.name+' ('+i.id+')'])];

function renderPanel(){
  const pn = $('#panel'); pn.innerHTML = '';
  if (mode==='play') return renderDebug(pn);
  const o = selId && objById(selId);
  if(o){renderSelectionActions(pn);return renderObj(pn,o);}
  renderSceneProps(pn);
}

const TYPE_HELP = {
  partner:'Điểm xuất phát của Linh (trinh sát). Tab đổi nhân vật, túi đồ dùng chung. Luật có thể kiểm tra role:tech / role:runner.',
  dogpost:'Bật chó đồng hành trong Dự án & Scene. B ra lệnh cho chó chạy tới và giữ chốt; B lần nữa để gọi về.',
  platform:'Mặt trên là sàn đi được, có thể làm dốc. Đi bên dưới thoải mái. Đi ra khỏi mép thì rơi xuống.',
  ladder:'Đứng trong vùng thang bấm W/S để leo. Đầu trên nên đặt ngang một sàn.',
  blocker:'Chặn đường ở mọi chiều cao mà nó che. Mặt trên đứng được.',
  lowceil:'Chặn người đứng, người cúi (cao 30) chui qua được. Mặc định đáy cách mặt đất 36.',
  crate:'F để nắm, A/D để đẩy/kéo. W để trèo lên (cao ≤ 80). Che được tầm nhìn lính gác nếu cao hơn người.',
  cover:'Cúi (S/C) khi đứng trong vùng này thì lính gác không nhìn thấy.',
  guard:'Nhìn theo hướng mặt, trong tầm “Tầm nhìn”. Nghe tiếng ném trong tầm “Tầm nghe” thì đi tới xem 3 giây rồi quay lại. Bị thấy → chạy luật “Khi phát hiện” rồi quay về checkpoint.',
  trigger:'Kích hoạt khi người chơi / vật nặng đi vào hoặc rời vùng.',
  item:'Không có luật nào khớp thì E sẽ nhặt. Ở chế độ cầm 1 món, nhặt món mới sẽ bỏ món đang cầm xuống đất.',
};

function renderObj(pn, o){
  pn.append(H(TYPES[o.type].label));
  if (TYPE_HELP[o.type]) pn.append(note(TYPE_HELP[o.type]), el('br'));
  pn.append(row('ID', inp(o.id, (v,i) => {
    v = v.trim();
    if (!idOk(v) || (v!==o.id && (allObjs().some(x=>x.id===v)))){ i.classList.add('bad'); return; }
    i.classList.remove('bad');
    const previous=o.id;
    renameObject(previous,v);
    if(selection.delete(previous))selection.add(v);
    o.id=v;
    selId=selectionPrimary=v;
  })));
  if (o.type!=='player') pn.append(row(o.type==='label'?'Nội dung':'Tên hiển thị', inp(o.name, v => o.name=v)));
  const geo = el('div',{className:'grid4',id:'geo'});
  ['x','y','w','h'].forEach(k => geo.append(inp(o[k], v => o[k]=k==='w'||k==='h'?Math.max(6,v):v, 'number', {title:k})));
  if(o.editorLocked)geo.querySelectorAll('input').forEach(input=>input.disabled=true);
  pn.append(row('X · Y · Rộng · Cao', geo));
  if (o.type!=='item' && o.type!=='player') pn.append(row('Màu', inp(o.color || TYPES[o.type].color, v => o.color=v, 'color')));

  if (o.type==='platform'){
    pn.append(row('Độ dốc (px)', inp(o.slope||0, v => o.slope=v, 'number', {id:'slopeIn',disabled:!!o.editorLocked})));
    pn.append(note('Đầu phải cao hơn đầu trái bao nhiêu px: số <b>âm</b> = dốc lên về bên phải, số <b>dương</b> = dốc xuống. Hoặc kéo chấm vàng ở đầu phải.'));
  }
  if (!NOT_NEAR.includes(o.type)){
    pn.append(row('Tầm tương tác (px)', inp(o.interactRange ?? RANGE, v => o.interactRange=v, 'number', {min:0})));
  }
  if (SOLID.includes(o.type)){
    pn.append(row('Va chạm vật ném', sel([['bounce','Nảy'],['soft','Hấp thụ'],['hard','Nảy mạnh']], o.impact || 'bounce', v => o.impact=v)));
  }
  if (o.type==='item') pn.append(row('Vật phẩm', sel(itemOpts('—'), o.itemId||'', v => o.itemId=v)));
  if (o.type==='door'){
    pn.append(H('Cửa'));
    pn.append(row('Tới scene', sel(P.scenes.map(s=>[s.id,s.name]), o.target, v => o.target=v)));
    pn.append(row('X đến', inp(o.targetX, v => o.targetX=v, 'text', {placeholder:'trống = điểm xuất phát'})));
    pn.append(row('Y chân đến', inp(o.targetY, v => o.targetY=v, 'text', {placeholder:'trống = mặt đất'})));
    pn.append(row('Điều kiện mở', inp(o.cond, v => o.cond=v, 'text', {placeholder:'vd: has:key'})));
    pn.append(row('Câu khi khoá', inp(o.locked, v => o.locked=v)));
  }
  if(o.type==='dogpost') pn.append(note('B gửi chó tới chốt (tối đa 300px từ người); chó giữ cho đến khi gọi lại. Dùng luật chó tới / rời chốt.'));
  if (o.type==='trigger'){
    pn.append(row('Ai kích hoạt', sel([['player','Người chơi hiện tại'],['crate','Vật nặng'],['dog','Chó'],['partner','Nhân vật không điều khiển'],['any','Bất kỳ']], o.by||'player', v => o.by=v)));
    pn.append(row('Chỉ 1 lần', chk(o.once, v => o.once=v)),row('Hiện khi chơi',chk(o.alwaysVisible,v=>o.alwaysVisible=v)));
  }
  if (o.type==='guard'){
    pn.append(H('Lính gác'));
    pn.append(row('Hướng nhìn', sel([['left','← Trái'],['right','Phải →']], o.dir||'left', v => o.dir=v)));
    pn.append(row('Tầm nhìn', inp(o.range, v => o.range=v, 'number')));
    pn.append(row('Tầm nghe', inp(o.hear, v => o.hear=v, 'number')));
    pn.append(row('Tuần tra từ X', inp(o.patrolA, v => o.patrolA=v, 'text', {placeholder:'trống = đứng yên'})));
    pn.append(row('… đến X', inp(o.patrolB, v => o.patrolB=v, 'text', {placeholder:'trống = đứng yên'})));
    pn.append(row('Tốc độ', inp(o.speed, v => o.speed=v, 'number')));
    pn.append(row('Dừng ở đầu (s)', inp(o.wait, v => o.wait=Math.max(0,v), 'number')));
    pn.append(row('Phát hiện (s)',inp(o.detectTime??0.35,v=>o.detectTime=Math.max(.1,v),'number',{min:.1,step:.05})));
    pn.append(row('Điều tra (s)',inp(o.investigateTime??3,v=>o.investigateTime=Math.max(.2,v),'number',{min:.2,step:.25})));
    pn.append(row('Canh gác khi', inp(o.watchIf, v => o.watchIf=v, 'text', {placeholder:'trống = luôn canh, vd: !guard_asleep'})));
  }
  if (['npc','hotspot','guard','door','crate','blocker'].includes(o.type)){
    pn.append(H('Bong bóng hình khi lại gần'));
    pn.append(row('Hình', inp(o.nearPic, v => o.nearPic=v, 'text', {placeholder:'vd: bread + ?'})));
    pn.append(row('Hiện khi', inp(o.nearPicIf, v => o.nearPicIf=v, 'text', {placeholder:'trống = luôn hiện'})));
  }
  if (!['partner','player','label'].includes(o.type))
    pn.append(row('Tồn tại khi', inp(o.showIf, v => o.showIf=v, 'text', {placeholder:'trống = luôn có'})));

  if (!NO_RULES.includes(o.type)){
    pn.append(H('Luật'));
    pn.append(note('Chạy luật <b>đầu tiên</b> khớp, tính từ trên xuống.'));
    (o.rules ||= []).forEach((r,idx) => pn.append(ruleBox(o, r, idx)));
    addRuleTemplates(o,pn);
    pn.append(el('button',{textContent:'＋ Thêm luật', onclick:()=>{ o.rules.push({on:onOpts(o.type)[0],cond:'',fx:''}); save(); renderPanel(); }}));
  }
  pn.append(H('Thao tác'));
  pn.append(el('button',{textContent:'⧉ Nhân bản (Ctrl+D)',onclick:duplicate}), ' ',
            el('button',{textContent:'🗑 Xoá (Del)',onclick:delSel}));
  pn.append(cheat());
}
function ruleBox(o, r, idx){
  const b = el('div',{className:'rule'});
  const hd = el('div',{className:'hd'});
  hd.append(sel(onOpts(o.type).map(k=>[k,ON[k]]), r.on, v => { r.on=v; renderPanel(); }));
  const mvBtn = (t,d) => el('button',{textContent:t,title:'Đổi thứ tự',onclick:()=>{ const j=idx+d; if(j<0||j>=o.rules.length)return; [o.rules[idx],o.rules[j]]=[o.rules[j],o.rules[idx]]; save(); renderPanel(); }});
  hd.append(mvBtn('↑',-1), mvBtn('↓',1), el('button',{textContent:'✕',onclick:()=>{ o.rules.splice(idx,1); save(); renderPanel(); }}));
  b.append(hd);
  if (r.on==='use') b.append(sel(itemOpts('— vật phẩm —'), r.item||'', v => r.item=v));
  if (r.on==='hit') b.append(sel(itemOpts('— vật ném bất kỳ —'), r.item||'', v => r.item=v));
  b.append(inp(r.cond, v => r.cond=v, 'text', {placeholder:'điều kiện, vd: !soldier_fed has:key'}));
  const ta = el('textarea',{rows:3,value:r.fx||'',placeholder:'mỗi dòng một lệnh, vd:\nsay Xin chào\npic bread + ?\nset door_open'});
  ta.oninput = () => { r.fx = ta.value; save(); };
  b.append(ta);
  return b;
}
function cheat(){
  return note(`
  <h3>Cú pháp</h3>
  <b>Điều kiện</b> (cách nhau bởi dấu cách, tất cả phải đúng):<br>
  <code>flag</code> · <code>!flag</code> · <code>has:item</code> · <code>!has:item</code> · <code>role:tech</code> · <code>role:runner</code><br>
  <b>Lệnh</b> (mỗi dòng một lệnh):<br>
  <code>say [@id] Câu thoại</code> bong bóng chữ (mặc định trên đầu người chơi)<br>
  <code>pic [@id] bread + ?</code> bong bóng hình (mặc định trên chính object). Mỗi phần cách nhau bởi <code>+</code> là một ô hình: id/tên vật phẩm thì vẽ ô vật phẩm, chữ khác (<code>?</code> <code>!</code> <code>đói</code>…) thì vẽ ô chữ<br>
  <code>objective [giây] Nội dung</code> · <code>objectivepic [giây] item + ?</code> · <code>objective</code> để ẩn<br>
  <code>zoom tỉ-lệ [tốc-độ] [x] [y]</code> mặc định theo người chơi · <code>zoom 1</code> trở về bình thường<br>
  <code>sound chime</code> phát tiếng báo · <code>sound tap</code> phát tiếng gõ<br>
  <code>cutscene giây [Nội dung]</code> tạm dừng điều khiển, có thể dùng cùng <code>zoom</code> và <code>sound</code><br>
  <code>set flag</code> / <code>unset flag</code><br>
  <code>give item</code> / <code>take item</code><br>
  <code>hide</code> ẩn chính nó · <code>hide id</code> / <code>show id</code><br>
  <code>goto sceneId [x] [y]</code> chuyển scene<br>
  <code>checkpoint</code> lưu điểm hồi sinh · <code>noise</code> tạo tiếng động tại object<br>
  <code>end Nội dung</code> kết thúc màn chơi<br>
  <b>Dựng:</b> kéo để di chuyển, góc phải dưới để đổi kích thước, Alt tắt bám lưới, Del xoá, Ctrl+D nhân bản, Ctrl+Z hoàn tác, Ctrl+Y làm lại. Mũi tên dịch theo lưới, Shift + mũi tên dịch 1px.`);
}
function renderSceneProps(pn){
  const sc = sceneById(cur);
  pn.append(H('Dự án'));
  pn.append(row('Cầm 1 món', chk(P.singleItem, v => P.singleItem=v)));
  pn.append(note('Bật: chỉ cầm được 1 món, món đang cầm tự được dùng khi bấm E, nhặt món mới thì bỏ món cũ xuống đất. Tắt: túi nhiều món, chọn món bằng phím 1–9.'));
  pn.append(H('Scene'));
  pn.append(row('ID', el('input',{value:sc.id,disabled:true})));
  pn.append(row('Tên', inp(sc.name, v => { sc.name=v; renderSceneSel(); })));
  const bounds=worldBounds(sc);
  pn.append(note('World không giới hạn khung X/Y. Phạm vi nội dung: '+Math.round(bounds.maxX-bounds.minX)+' × '+Math.round(bounds.maxY-bounds.minY)+' px. X âm ở trái, Y âm ở trên.'));
  pn.append(row('Địa hình',sel([['auto','Auto Ground · Mặt đất phẳng'],['platforms','Custom Terrain · Sàn tự dựng']],sc.groundMode||'auto',v=>{sc.groundMode=v;renderPanel();renderContext();})));
  if(sc.groundMode!=='platforms')pn.append(row('Mặt đất Y',inp(sc.groundY,v=>sc.groundY=v,'number')));
  else{
    pn.append(row('Fall Y (chân)',inp(sc.fallY??'',(v,i)=>{sc.fallY=v.trim()===''?null:(Number.isFinite(+v)?+v:null);i.value=sc.fallY??'';},'text',{placeholder:'Tự động'})));
    pn.append(note('Không có sàn ảo: rơi khỏi platform sẽ hồi checkpoint khi qua Fall Y. Để trống = dưới object sâu nhất + 600px. Có thể dựng hố, tầng âm và nhiều cao độ.'));
  }
  pn.append(el('div',{style:'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px'},el('button',{textContent:'Fit nội dung',onclick:fitScene}),el('button',{textContent:'Về gốc 0,0',onclick:()=>{camera={x:0,y:0};applyCamera();}})));

  pn.append(H('Điều khiển'));
  for (const [key,label,value] of [
    ['speed','Đi (px/s)',240], ['runSpeed','Chạy với Shift (px/s)',340],
    ['crouchSpeed','Đi cúi (px/s)',110],
    ['accel','Gia tốc (px/s²)',1800], ['climbMin','Bậc thấp nhất (px)',8],
    ['climbMax','Bậc cao nhất (px)',CLIMB], ['climbReach','Tầm trèo (px)',20]
  ]) pn.append(row(label, inp(sc[key] ?? value, v => sc[key]=v, 'number', {min:0})));
  pn.append(row('Tự đứng khi thoát trần thấp', chk(sc.autoStand, v => sc.autoStand=v)));

  pn.append(H('Danh sách vật phẩm'));
  P.items.forEach((it,idx) => {
    const idIn = inp(it.id, (v,i) => {
      v=v.trim(); if(!idOk(v) || (v!==it.id && P.items.some(x=>x.id===v))){ i.classList.add('bad'); return; }
      i.classList.remove('bad'); renameItem(it.id, v); it.id=v;
    }, 'text', {title:'id (dùng trong luật)'});
    pn.append(el('div',{className:'itm'},
      el('div',{className:'it'}, inp(it.color||'#f2c14e', v => it.color=v, 'color'), idIn,
        inp(it.name, v => it.name=v, 'text', {title:'tên hiển thị'}),
        el('button',{textContent:'✕',onclick:()=>{ P.items.splice(idx,1); save(); renderAll(); }})),
      el('label',{}, chk(it.throwable, v => { it.throwable=v; }), ' ném được'),
      el('label',{}, chk(it.consume, v => { it.consume=v; }), ' mất khi ném/bắn'),
      el('label',{}, chk(it.slingshot, v => { it.slingshot=v; }), ' đạn ná thun'),
      row('Tầm (px)', inp(it.throwRange ?? MAXT, v => it.throwRange=v, 'number', {min:1})),
      row('Lực bắn tối đa (px/s)', inp(it.slingForce ?? 950, v => it.slingForce=v, 'number', {min:1})),
      row('Bán kính tiếng động (px)', inp(it.noiseRadius, v => it.noiseRadius=v, 'text', {placeholder:'trống = theo lính gác'}))));

  });
  pn.append(el('button',{textContent:'＋ Thêm vật phẩm',onclick:()=>{
    let n=1; while(P.items.some(i=>i.id==='item'+n)) n++;
    P.items.push({id:'item'+n,name:'Vật phẩm '+n,color:'#f2c14e'}); save(); renderPanel(); }}));
  renderProjectExtra(pn,sc);
  pn.append(note('<br>Bấm vào một object để sửa. Bấm vào chỗ trống để quay lại đây.'));
  pn.append(cheat());
}
function renameItem(oldId, newId){
  const esc = oldId.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const fixPic=s=>s&&s.split('+').map(x=>x.trim()===oldId?newId:x.trim()).join(' + ');
  for(const r of P.recipes||[])for(const key of ['a','b','out'])if(r[key]===oldId)r[key]=newId;
  const fixCond = s => s && s.split(/([\s,]+)/).map(t=>t==='has:'+oldId?'has:'+newId:t==='!has:'+oldId?'!has:'+newId:t).join('');
  for (const o of allObjs()){
    if (o.itemId===oldId) o.itemId=newId;
    o.cond = fixCond(o.cond); o.showIf = fixCond(o.showIf); o.nearPicIf = fixCond(o.nearPicIf);o.watchIf=fixCond(o.watchIf);o.nearPic=fixPic(o.nearPic);
    for (const r of o.rules||[]){
      if (r.item===oldId) r.item=newId;
      r.cond = fixCond(r.cond);
      if(r.fx)r.fx=r.fx.split('\n').map(l=>{const m=l.match(/^((?:pic\s+(?:@\S+\s+)?|objectivepic\s+(?:\d+(?:\.\d+)?\s+)?))(.*)$/i);return m?m[1]+fixPic(m[2]):l;}).join('\n');
      if (r.fx) r.fx = r.fx.replace(new RegExp('^(give|take)\\s+'+esc+'\\s*$','gm'),'$1 '+newId);
    }
  }
}

// ================= THAO TÁC KHI DỰNG =================
function addObj(type, extra, at, free){
  const sc = sceneById(cur), t = TYPES[type];
  if(['player','partner'].includes(type)&&sc.objects.some(o=>o.type===type))return alert('Scene chỉ có một '+t.label.toLowerCase()+'.');
  const p=at||camera;
  const o = {id:uid(type), type, x:snap(p.x-t.w/2,free), y:snap(p.y-t.h/2,free), w:t.w, h:t.h};
  if (!NO_RULES.includes(type)) o.rules = [];
  if (type==='item') o.itemId = P.items[0]?.id || '';
  if (type==='door'){ o.target = P.scenes.find(s=>s.id!==cur)?.id || cur; o.targetX=''; o.targetY=''; o.cond=''; o.locked='Bị khoá.'; }
  if (type==='label') o.name = 'Ghi chú';
  if (type==='trigger') o.by = 'player';
  if (type==='guard') Object.assign(o,{dir:'left',range:300,hear:400,speed:60,wait:1.5,patrolA:'',patrolB:'',watchIf:''});
  if (extra) Object.assign(o, extra);
  sc.objects.push(o); save(); renderScene(); select(o.id);renderContext();return o;
}
