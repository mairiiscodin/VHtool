
const results=[];
function check(condition,message){if(!condition)throw Error(message);}
function test(name,fn){
  try{fn();results.push({name,passed:true});}
  catch(error){results.push({name,passed:false,error:error.message});}
}
function keyEvent(key,type='keydown',options={}){
  document.body.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true,cancelable:true,...options}));
}
function tap(key,options){keyEvent(key,'keydown',options);keyEvent(key,'keyup',options);}
function frames(n){for(let i=0;i<n;i++)if($('#endov').style.display!=='flex')step(1/60);}
function until(predicate,limit,message){
  for(let i=0;i<limit&&!predicate();i++)frames(1);
  check(predicate(),message+' @ '+Math.round(S.px)+','+Math.round(S.py)+' · '+S.log.slice(0,4).map(l=>l.msg).join(' / '));
}
function move(key,predicate,limit=650){
  keyEvent(key);
  try{until(predicate,limit,'Di chuyển '+key);}
  finally{keyEvent(key,'keyup');}
  frames(1);
}
function go(x){if(Math.abs(x-S.px)>5)move(x>S.px?'d':'a',()=>Math.abs(x-S.px)<=5,Math.ceil(Math.abs(x-S.px)/1.5)+120);}
function climb(y,key='w'){move(key,()=>Math.abs(y-S.py)<2&&!S.ladder,300);}
function interactAt(id,x){
  const o=objById(id);
  go(x??o.x+o.w/2);
  check(S.near?.id===id,'Near '+id+' / '+S.near?.id);
  tap('e');frames(2);
}
function loadLevel(id){
  if(mode==='play')stopPlay();
  P=normalize(labLevel(id));cur=P.scenes[0].id;sceneCameras.clear();cameraScene=null;select(null);renderAll();
}
function play(id){loadLevel(id);$('#bPlay').click();frames(2);}
function win(){check($('#endov').style.display==='flex','Chưa đến đích');}
test('Workspace · Dock đúng bố cục và chuyển Scene/Game',()=>{
  loadLevel('crossing');
  const hierarchy=$('#toolbox').getBoundingClientRect();
  const viewport=$('#left').getBoundingClientRect();
  const inspector=$('#inspectorDock').getBoundingClientRect();
  const prefabs=$('#prefabDock').getBoundingClientRect();
  check(hierarchy.right<viewport.left&&viewport.right<inspector.left,'Thứ tự các dock ngang');
  check(prefabs.top>viewport.bottom&&prefabs.left===hierarchy.left&&prefabs.right===viewport.right&&inspector.bottom===prefabs.bottom,'Dock dưới Scene và Hierarchy');
  const grip=$('#hierarchyGrip');
  grip.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));
  check($('#toolbox').getBoundingClientRect().width>hierarchy.width,'Kéo rộng Hierarchy bằng bàn phím');
  grip.ondblclick();
  const search=$('#paletteSearch');
  search.value='ghi chú';search.dispatchEvent(new Event('input'));
  check($('#palette').children.length===1&&$('#palette').textContent.includes('Ghi chú'),'Tìm trong dock Prefab');
  search.value='';search.dispatchEvent(new Event('input'));
  $('#bPlay').click();frames(2);
  check(mode==='play'&&$('#inspectorTitle').textContent==='Debug'&&$('#bPlay').getAttribute('aria-pressed')==='true','Tab Game');
  $('#bEdit').click();
  check(mode==='edit'&&$('#inspectorTitle').textContent==='Inspector','Tab Scene');
});
function recipe(a,b){
  tap('g');
  const panel=$('#dialogContent');
  const fields=panel.querySelectorAll('select');
  check(fields.length===2,'Thiếu giao diện crafting');
  fields[0].value=a;fields[1].value=b;
  [...panel.querySelectorAll('button')].at(-1).click();
  check(!$('#dialog').open,'Ghép thất bại');
}
function mouse(node,type,x,y,options={}){
  node.dispatchEvent(new MouseEvent(type,{clientX:x,clientY:y,bubbles:true,cancelable:true,...options}));
}
function screen(x,y){
  const pos=worldToScreen(x,y), rect=$('#view').getBoundingClientRect();
  return [pos.x+rect.left,pos.y+rect.top];
}
function drag(node,from,to,options={}){
  mouse(node,'mousedown',...from,options);mouse(window,'mousemove',...to,options);mouse(window,'mouseup',...to,options);
}
test('Khởi động HTML và pan/zoom/toạ độ âm',()=>{
  loadLevel('crossing');const v=$('#view'),r=v.getBoundingClientRect();
  const before=JSON.stringify(P), pos={...camera};
  drag(v,[r.left+250,r.top+150],[r.left+320,r.top+190],{button:1});
  check(camera.x<pos.x&&camera.y<pos.y,'Pan giữa');
  keyEvent(' ');drag(v,[r.left+220,r.top+150],[r.left+200,r.top+125]);keyEvent(' ','keyup');
  const anchor=screenToWorld(330,160);
  v.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+330,clientY:r.top+160,deltaY:-200,cancelable:true}));
  const result=screenToWorld(330,160);
  check(Math.hypot(anchor.x-result.x,anchor.y-result.y)<.01&&JSON.stringify(P)===before,'Zoom đổi điểm neo hoặc dữ liệu');
  $('#zoomOrigin').click();check(camera.x===0&&camera.y===0,'Gốc');
});
test('Palette, sàn âm, resize, slope, Alt, nhóm, khóa, ẩn, lịch sử',()=>{
  loadLevel('tower'); const v=$('#view');zoom=1;camera={x:-1000,y:-800};applyCamera();
  const transfer=new DataTransfer();
  [...document.querySelectorAll('.pal')].find(b=>b.textContent===TYPES.hotspot.label).dispatchEvent(new DragEvent('dragstart',{dataTransfer:transfer}));
  const [clientX,clientY]=screen(-1100,-880);
  v.dispatchEvent(new DragEvent('drop',{clientX,clientY,dataTransfer:transfer,cancelable:true}));
  const a=objById(selId);check(a?.type==='hotspot'&&a.x<0,'Palette drop');
  $('#toolPlatform').click();drag(v,screen(-980,-860),screen(-850,-830));
  const b=objById(selId);check(b.type==='platform'&&b.w===130&&b.y===-860,'Vẽ platform');
  $('#toolSelect').click();
  drag(divs[b.id].querySelector('.rh'),screen(b.x+b.w,b.y+b.h),screen(b.x+b.w+21,b.y+b.h+13),{altKey:true});
  check(b.w===151&&b.h===43,'Resize tự do');
  drag(divs[b.id].querySelector('.sh'),screen(b.x+b.w,b.y),screen(b.x+b.w,b.y-30));
  check(b.slope===-30,'Độ dốc');
  document.querySelector('[title="'+a.id+'"].objectRow').click();
  document.querySelector('[title="'+b.id+'"].objectRow').dispatchEvent(new MouseEvent('click',{shiftKey:true}));
  tap('g',{ctrlKey:true});check(a.group&&a.group===b.group,'Nhóm');
  const delta=b.x-a.x;
  drag(divs[a.id],screen(a.x,a.y),screen(a.x-40,a.y+20));
  check(b.x-a.x===delta,'Giữ vị trí tương đối');
  tap('c',{ctrlKey:true});tap('v',{ctrlKey:true});check(selectedObjects().length===2&&selectedObjects()[0].group!==a.group,'Dán nhóm');
  const actions=()=>[...document.querySelectorAll('.editActions button')];
  actions().find(b=>b.textContent==='Khóa').click();
  const count=scene().objects.length;
  tap('ArrowLeft'); const locked=selectedObjects()[0];
  check(locked.editorLocked&&locked.x===a.x+40,'Khóa di chuyển');
  actions().find(b=>b.textContent==='Ẩn').click();
  check(!divs[locked.id],'Ẩn khỏi viewport');
  tap('z',{ctrlKey:true});check(divs[locked.id],'Undo ẩn');
  tap('y',{ctrlKey:true});check(!divs[locked.id]&&scene().objects.length===count,'Redo ẩn');
  $('#objType').value='platform';$('#objType').dispatchEvent(new Event('change'));
  check(!document.querySelector('[title="'+a.id+'"].objectRow'),'Lọc loại');
  $('#objType').value='';renderHierarchy();
});
test('Camera theo scene, Fit lớn, focus và khôi phục sau playtest',()=>{
  loadLevel('sluice');
  const first=cur;camera={x:-1234,y:4321};zoom=.42;applyCamera();
  const s=$('#sceneSel');s.value='outflow';s.onchange({target:s});
  camera={x:2345,y:-765};zoom=.65;applyCamera();
  s.value=first;s.onchange({target:s});
  check(camera.x===-1234&&zoom===.42,'Camera scene');
  tap('f');check(camera.x>-1000&&camera.x<800,'Focus/Fit');
  const before={...camera,z:zoom};
  $('#bPlay').click();frames(25);$('#bEdit').click();
  check(camera.x===before.x&&camera.y===before.y&&zoom===before.z,'Khôi phục editor camera');
  const far=addObj('platform',{x:-1500000,y:-2000000,w:400,h:20});fitScene();
  const point=worldToScreen(far.x,far.y);check(point.x>=0&&point.y>=0,'Fit tọa độ lớn');
});
test('06 · Tuyến vận chuyển',()=>{
  play('crossing');interactAt('route_switch');go(175);check(S.cp&&JSON.parse(S.cp).px>-400,'Checkpoint tuyến');
  interactAt('route_end');win();
});
test('07 · Tháp đo gió',()=>{
  play('tower');go(258);climb(-30);interactAt('tower_fuse');go(-262);climb(-420);
  tap('1');interactAt('tower_relay');interactAt('tower_end');win();
});
test('08 · Cống phân lưu + door + Fall Y + checkpoint',()=>{
  play('sluice');interactAt('sluice_seal');go(-200);climb(0);
  interactAt('sluice_rod');go(240);recipe('seal','rod');interactAt('sluice_socket');interactAt('sluice_door');
  check(S.scene==='outflow'&&zoom===1.15,'Chuyển scene và zoom');go(-330);
  until(()=>S.log.some(l=>l.msg.includes('Rơi khỏi địa hình')),150,'Hồi sinh');
  check(S.scene==='outflow'&&Math.abs(S.px+180)<1&&S.flags.sluice_open,'Checkpoint scene đến');
  interactAt('outflow_end');win();
});
test('01 · Trạm bơm',()=>{
  play('pump');interactAt('wire_pick');go(335);climb(350);interactAt('handle_pick');
  recipe('wire','handle');interactAt('valve');interactAt('finish_p');win();
});
test('02 · Bạn bốn chân, đẩy thùng và trèo',()=>{
  play('dog');go(365);tap('b');until(()=>S.flags.dog_hold,180,'Chó giữ chốt');
  go(675);tap('f');check(S.grab==='crate_d','Nắm thùng');
  move('d',()=>S.pos.crate_d?.x>=950);tap('f');tap('w');
  interactAt('finish_d');win();
});
test('03 · Tín hiệu, đổi nhân vật',()=>{
  play('team');interactAt('fuse_t');tap('1');interactAt('power');tap('Tab');
  check(S.role==='runner'&&camera.x===S.px,'Đổi vai và camera');
  interactAt('lever_t');interactAt('finish_t');win();
});
function toss(x,y){
  tap('r');check(S.aim,'Chế độ ngắm');
  const p=screen(x,y);mouse($('#view'),'mousedown',...p);
  check(S.proj,'Ném vật');
}
test('04 · Đêm ở ga hàng, ném và lén lút',()=>{
  play('stealth');interactAt('stone_s');go(490);tap('c');go(570);toss(1160,460);
  until(()=>S.guards.guard_s.dir===1,180,'Lính quay về tiếng động');
  tap('c');interactAt('finish_s');win();
});
test('05 · Thám hiểm giếng máy',()=>{
  play('world');interactAt('world_card');go(-240);climb(0);go(280);climb(-180);
  interactAt('world_panel');interactAt('world_finish');win();
});
test('Demo gốc · chiến hào và bản đồ trong hầm',()=>{
  play('legacy');interactAt('pliers1');interactAt('fence',364);go(480);tap('c');go(710);tap('c');
  go(815);climb(340);interactAt('bread1');interactAt('soldier');go(1365);
  tap('f');move('d',()=>S.pos.crate1?.x>=1439);tap('f');tap('w');go(1485);tap('w');
  go(1660);tap('c');go(1710);toss(2150,460);
  until(()=>S.guards.guard1.dir===1,150,'Đánh lạc hướng');
  tap('c');interactAt('bunker');check(S.scene==='bunker_in','Cửa hầm');interactAt('map');win();
});
test('JSON legacy, nhập/xuất vòng kín và schema mới hơn',()=>{
  if(mode==='play')stopPlay();
  loadLevel('legacy');
  const old=originalDemo();
  check(!structuralErrors(old).length&&old.scenes[0].width===2500,'Legacy fixture');
  const normalized=normalize(deep(old));
  const trench=normalized.scenes[0];
  const floor=trench.objects.find(o=>o.id.startsWith('legacyFloor'));
  check(normalized.schemaVersion===6&&floor?.type==='platform'&&floor.y===460&&floor.x===0&&floor.w===2500,'Sàn cũ thành platform hữu hạn');
  check(trench.objects[0].x===50&&!('width' in trench)&&!('groundMode' in trench),'Giữ tọa độ và bỏ metadata cũ');
  check(normalized.scenes[1].objects.find(o=>o.id==='exit1').targetY===460,'Giữ độ cao cửa đến');
  old.scenes[0].objects.find(o=>o.id==='fence').rules.push(R('interact','','goto bunker_in 120'));
  const rule=normalize(old).scenes[0].objects.find(o=>o.id==='fence').rules.at(-1);
  check(rule.fx==='goto bunker_in 120 460','Giữ độ cao goto cũ khi có X');
  const roundtrip=normalize(JSON.parse(JSON.stringify(normalized)));
  check(JSON.stringify(normalized)===JSON.stringify(roundtrip)&&!structuralErrors(roundtrip).length,'Roundtrip');
  check(structuralErrors({...normalized,schemaVersion:99}).length,'Schema tương lai');
});
test('Platform · Cắt nhiều hố, undo/redo, mép dốc, đáy hố và Fall Y',()=>{
  if(mode==='play')stopPlay();
  replaceProject(blank());
  const floor=scene().objects.find(o=>o.type==='platform');
  select(floor.id);
  [...$('#panel').querySelectorAll('button')].find(b=>b.textContent==='Cắt hố…').click();
  const fields=$('#dialogContent').querySelectorAll('input');
  fields[0].value='-140';fields[1].value='-60';
  [...$('#dialogContent').querySelectorAll('button')].find(b=>b.textContent==='Cắt hố').click();
  const segments=()=>scene().objects.filter(o=>o.type==='platform');
  check(segments().length===2&&!$('#dialog').open,'Cắt được từ Inspector');
  undo();check(segments().length===1,'Undo khôi phục nguyên sàn');
  redo();check(segments().length===2,'Redo khôi phục hố');
  check(cutPlatform(segments().find(o=>o.x===-60),80,180),'Cắt hố thứ hai');
  scene().objects.push(O('pit_bottom','platform',80,110,100,16));
  const ramp=O('pit_ramp','platform',400,0,300,14,{slope:-90});
  scene().objects.push(ramp);
  check(cutPlatform(ramp,500,600)&&ramp.slope===-30&&segments().some(o=>o.x===600&&o.y===-60&&o.slope===-30),'Giữ độ dốc và cao độ hai đoạn');
  scene().fallY=260;
  $('#bPlay').click();frames(1);
  move('a',()=>S.px<-85);
  until(()=>S.log.some(l=>l.msg.includes('Rơi khỏi địa hình')),100,'Hố trống hồi checkpoint');
  check(Math.abs(S.px)<3,'Về điểm xuất phát');
  move('d',()=>S.px>=120);
  until(()=>S.py===110,60,'Đứng được trên platform đáy');
  stopPlay();
});
test('Benchmark 2.000 object trên viewport desktop',()=>{
  loadLevel('crossing');
  for(let i=0;i<2000;i++)scene().objects.push(O('bench_'+i,'platform',(i%100)*300-15000,Math.floor(i/100)*130-1300,200,15));
  const t=performance.now();renderAll();fitScene();$('#view').getBoundingClientRect();const renderMs=performance.now()-t;
  check($('#scene').querySelectorAll('.obj').length>=2000,'Render thiếu object');
  const start=performance.now();for(let i=0;i<60;i++){camera.x+=50;applyCamera();}
  const cameraMs=performance.now()-start;
  const objectCount=scene().objects.length;
  $('#bPlay').click();
  const gameplayStart=performance.now();frames(60);const gameplayMs=performance.now()-gameplayStart;
  $('#bEdit').click();
  $('#benchmarkMetrics').textContent=JSON.stringify({renderMs,cameraMs,gameplayMs,objects:objectCount});
});
function mechanicsMouse(type,x,y){
  const local=worldToScreen(x,y), view=$('#view').getBoundingClientRect();
  const target=type==='mouseup'?window:$('#view');
  target.dispatchEvent(new MouseEvent(type,{button:0,bubbles:true,cancelable:true,
    clientX:view.left+local.x,clientY:view.top+local.y}));
}
function enterMechanics(){
  play('mechanics');
  check(mode==='play' && !lint(P).some(e=>e.level==='error'),'Màn thử phải hợp lệ');
}
function placeForMechanics(x,y=460){
  S.px=x; S.py=y; S.vx=S.vy=0; cameraSnap=true; frames(2);
}
test('M01 · A/D, gia tốc, Shift và animation đi/chạy',()=>{
  enterMechanics();
  const x=S.px;
  keyEvent('d');frames(1);check(S.px>x&&S.vx<240&&$('#player').classList.contains('moving'),'Gia tốc đi');
  keyEvent('shift');frames(14);check(S.vx===340&&$('#player').classList.contains('running'),'Chạy');
  keyEvent('shift','keyup');keyEvent('d','keyup');frames(14);
  const end=S.px;
  keyEvent('a');frames(8);keyEvent('a','keyup');frames(10);
  check(S.px<end&&S.vx===0,'Đi trái và dừng');
});
test('M02 · Cúi, giới hạn trần, tốc độ và tự đứng',()=>{
  enterMechanics();
  move('d',()=>S.px>=165);
  check(playerH()===60,'Hitbox đứng');
  tap('s');keyEvent('d');frames(25);keyEvent('d','keyup');
  check(S.px>180&&playerH()===30&&S.vx===110,'Hitbox và tốc độ cúi');
  tap('w');check(S.crouch&&S.standPending,'Không đứng xuyên trần');
  move('d',()=>!S.crouch);
  check(playerH()===60,'Tự đứng khi đủ khoảng trống');
});
test('M03 · Trigger ẩn, một lần, lặp lại, tiếng báo và cutscene',()=>{
  enterMechanics();
  const hits=()=>S.log.filter(l=>l.msg==='⚙ test_goal · enter').length;
  check(hits()===1&&!divs.test_goal&&cueContext,'Trigger ẩn, phát luật và cue');
  const t=objById('test_goal');
  t.rules.push(R('exit','','set intro_exit'));
  placeForMechanics(125);check(S.flags.intro_exit,'Exit của lượt đầu');
  delete S.flags.intro_exit;
  placeForMechanics(75);placeForMechanics(125);
  check(hits()===1&&!S.flags.intro_exit,'Bỏ qua lượt hai');
  placeForMechanics(735);placeForMechanics(990);placeForMechanics(735);
  check(S.log.filter(l=>l.msg==='⚙ test_zoom · enter').length===2,'Trigger lặp lại');
  exec('cutscene 2 Đoạn chuyển cảnh',null);
  const x=S.px;keyEvent('d');frames(10);keyEvent('d','keyup');
  check(S.px===x&&$('#prompt').textContent.includes('Esc'),'Khóa điều khiển trong cutscene');
  tap('escape');check(S.cutsceneUntil===0,'Bỏ qua cutscene');
});
test('M04 · Bong bóng mục tiêu chữ, hình, hết hạn và xóa',()=>{
  enterMechanics();
  check($('.bub.goal')?.textContent.includes('trần thấp'),'Mục tiêu xuất hiện trên nhân vật');
  exec('objectivepic 1 practice_key + ?',null);
  check($('.bub.goal .tile'),'Mục tiêu bằng hình');
  S.objective.until=performance.now()-1;frames(1);
  check(!$('.bub.goal'),'Hết hạn');
  exec('objective Mục tiêu mới\nobjective',null);
  check(!S.objective&&!$('.bub.goal'),'Xóa mục tiêu bằng luật');
});
test('M05 · W trèo bậc 30 px, giới hạn chiều cao và animation',()=>{
  enterMechanics();placeForMechanics(360);
  scene().climbMax=29;tap('w');check(!S.climb,'Bậc cao hơn giới hạn');
  scene().climbMax=30;scene().climbReach=5;placeForMechanics(330);
  tap('w');check(!S.climb,'Bậc ngoài khoảng cách trèo');
  placeForMechanics(360);tap('w');frames(3);
  check($('#player').classList.contains('climbing'),'Animation');
  frames(13);check(!S.climb&&S.py===430&&S.px===390,'Đứng trên bậc');
});
test('M06 · Kéo/thả ná dưới zoom, đường chấm, giới hạn và hủy',()=>{
  enterMechanics();S.flags.practice_open=true;refresh();placeForMechanics(780);frames(65);
  giveItem('practice_pebble');refresh();
  mechanicsMouse('mousedown',780,390);mechanicsMouse('mousemove',665,425);frames(1);
  check(S.aim==='sling'&&$('#aimsvg polyline')?.getAttribute('stroke-dasharray'),'Đường ngắm khi zoom');
  mechanicsMouse('mouseup',665,425);check(!heldItem()&&S.proj,'Thả chuột để bắn');
  until(()=>S.flags.practice_hit,90,'Ná trúng đích');
  const def=itemDef('practice_pebble');def.throwRange=100;giveItem(def.id);refresh();
  mechanicsMouse('mousedown',780,390);mechanicsMouse('mousemove',630,450);mechanicsMouse('mouseup',630,450);
  const origin=S.proj.originX;
  until(()=>!S.proj,100,'Đạn rơi');
  check(S.spawned.at(-1).x+15<=origin+101,'Tầm bắn giới hạn');
  giveItem(def.id);mechanicsMouse('mousedown',780,390);tap('escape');mechanicsMouse('mouseup',630,450);
  check(!S.proj&&heldItem()===def.id,'Esc giữ đạn');
});
test('M07 · Điểm tương tác, khoảng cách riêng và gợi ý E',()=>{
  enterMechanics();placeForMechanics(550);
  check(S.near?.id!=='test_lock','Ngoài tầm tương tác');
  placeForMechanics(580);
  check(S.near?.id==='test_lock'&&$('.near .interact-key')?.textContent==='E','Gợi ý trong tầm');
  giveItem('practice_key');tap('e');frames(1);
  check(S.flags.practice_open&&!divs.test_gate&&!heldItem(),'E dùng chìa, lấy khỏi tay và mở cổng');
});
test('M08 · Zoom theo vùng, tốc độ, điểm neo và quay về zoom scene',()=>{
  enterMechanics();scene().playZoom=.9;
  objById('test_zoom').rules.find(r=>r.on==='exit').fx='zoom reset 7';
  placeForMechanics(750);frames(1);
  check(zoom>1&&zoom<1.3,'Easing qua nhiều khung hình');
  frames(70);check(zoom===1.3&&Math.abs(camera.x-865)<1&&Math.abs(camera.y-410)<1,'Zoom và điểm neo');
  placeForMechanics(990);frames(80);check(zoom===.9,'Về zoom của scene');
  placeForMechanics(750);frames(80);check(zoom===1.3,'Zoom khi quay lại vùng');
});
test('M09 · Một slot, nhặt món mới, thả, nhặt lại và dùng',()=>{
  enterMechanics();placeForMechanics(490);
  interactAt('test_key');check(heldItem()==='practice_key','Nhặt chìa');
  S.flags.practice_open=true;refresh();placeForMechanics(750);
  tap('e');check(S.inv.length===1&&heldItem()==='practice_pebble'&&S.spawned.some(o=>o.itemId==='practice_key'),'Nhặt sỏi, tự thả chìa');
  placeForMechanics(805);
  tap('q');check(!heldItem(),'Q thả món');
  const drop=S.spawned.find(o=>o.itemId==='practice_pebble');
  placeForMechanics(drop.x+15);tap('e');check(S.inv.length===1&&heldItem()==='practice_pebble','Nhặt lại đúng món');
});
test('M10 · R/click, va chạm, vật liệu, tiếng động AI và kết thúc',()=>{
  enterMechanics();S.flags.practice_open=true;giveItem('practice_pebble');
  refresh();placeForMechanics(900);
  tap('r');mechanicsMouse('mousemove',1130,410);frames(1);
  check($('#aimsvg polyline'),'Đường ném tay');
  mechanicsMouse('mousedown',1130,410);until(()=>S.flags.practice_hit,90,'Ném trúng đích');
  const guard=S.guards.test_guard;
  check(guard.st==='investigate','Lính nghe va chạm');
  guard.st='patrol';noise(1110,460,1);check(guard.st==='patrol','Tiếng quá xa');
  const wall=objById('test_gate'); delete S.flags.practice_open;
  const hitWall=impact=>{
    wall.impact=impact;
    const p={item:'practice_pebble',x:670,y:390,vx:400,vy:0,originX:670,range:600,skip:[]};
    return {result:projStep(p,1/30),vx:p.vx};
  };
  check(hitWall('soft').result?.type==='land'&&hitWall('hard').vx<0,'Hấp thụ và nảy');
  S.flags.practice_open=true;refresh();placeForMechanics(1035);tap('e');win();
});
test('09 · Chơi từ điểm xuất phát tới kết thúc bằng phím và chuột',()=>{
  enterMechanics();
  go(155);tap('s');go(333);tap('w');go(360);tap('w');
  until(()=>!S.climb&&S.py===430,30,'Trèo qua bậc');
  interactAt('test_key');interactAt('test_lock');
  check(S.flags.practice_open,'Mở cổng bằng chìa vừa nhặt');
  interactAt('test_pebble');go(780);frames(45);
  mechanicsMouse('mousedown',780,390);mechanicsMouse('mousemove',665,425);frames(1);
  mechanicsMouse('mouseup',665,425);until(()=>S.flags.practice_hit,90,'Bắn trúng đích');
  interactAt('test_finish');win();
});
test('Trigger Zone · Kéo prefab, chỉnh Note, kéo Show/Hide và chạy luật vào/ra',()=>{
  loadLevel('mechanics');
  const zone=objById('test_goal');
  zone.once=false;
  zone.rules=[R('enter','',''),R('exit','','hide reveal_note')];
  const revealed=O('reveal_note','label',25,285,130,42,{name:'Đang ẩn',startHidden:true});
  const hidden=O('hide_note','label',120,285,130,42,{name:'Đang hiện'});
  scene().objects.push(revealed,hidden);
  select(hidden.id);
  const saveButton=[...$('#panel').querySelectorAll('button')].find(b=>b.textContent==='Lưu object thành prefab');
  saveButton.click();
  check(P.prefabs.length===1&&P.prefabs[0].object.w===130,'Lưu mẫu từ object');
  select(zone.id);
  const dispatch=(node,type,transfer)=>node.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer:transfer,clientY:node.getBoundingClientRect().top}));
  const drag=(source,target)=>{
    const data=new DataTransfer();dispatch(source,'dragstart',data);dispatch(target,'dragover',data);dispatch(target,'drop',data);
  };
  const rule=()=>$('#panel .rule');
  drag($('#palette [data-prefab]'),rule().querySelector('.action-drop'));
  const setField=(block,label,value)=>{
    const group=[...block.querySelectorAll('.row')].find(r=>r.querySelector('label').textContent===label);
    const field=group.querySelector('input,select,textarea');field.value=value;field.dispatchEvent(new Event('change'));
  };
  const action=name=>rule().querySelector('[data-action="'+name+'"]');
  setField(action('create'),'ID mới','created_note');
  setField(action('create'),'Vị trí X','230');
  setField(action('create'),'Vị trí Y','270');
  setField(action('create'),'Góc xoay (°)','20');
  setField(action('create'),'Tỉ lệ','1.5');
  const note='Nhìn  sang trái\nBấm E để mở';
  setField(action('create'),'Nội dung Note',note);
  const palette=rule().querySelector('details');palette.open=true;
  for(const [title,command,id] of [['Hiện object','show','reveal_note'],['Ẩn object','hide','hide_note']]){
    const chip=[...palette.querySelectorAll('button')].find(b=>b.textContent===title);
    drag(chip,rule().querySelector('.action-drop'));
    setField(action(command),'Object',id);
  }
  drag(action('hide').querySelector('.action-handle'),action('create'));
  check(zone.rules[0].fx.startsWith('hide hide_note\ncreate '),'Kéo đổi thứ tự');
  check(!lint(P).some(issue=>issue.level==='error'),'Luật hợp lệ và JSON roundtrip');
  const json=JSON.parse(JSON.stringify(P));
  check(!structuralErrors(json).length&&json.prefabs[0].id===P.prefabs[0].id,'Lưu prefab và hành động');
  $('#bPlay').click();
  check(divs.hide_note&&!divs.reveal_note,'Trạng thái trước khi vào vùng');
  frames(2);
  const created=objById('created_note'), div=divs.created_note;
  check(!divs.hide_note&&divs.reveal_note,'Hiện / ẩn khi vào vùng');
  check(created.x===230&&created.y===270&&created.w===195&&created.h===63&&div.style.rotate==='20deg','Create theo transform');
  check(div.querySelector('.lb').textContent===note,'Note giữ xuống dòng và dấu cách');
  placeForMechanics(135);
  check(!divs.reveal_note,'Ẩn khi rời vùng');
  frames(2);check(S.spawned.filter(o=>o.id==='created_note').length===1,'Không tạo lặp ngoài vùng');
  stopPlay();check(!objById('created_note'),'Create chỉ tồn tại khi chơi');
});
async function testJsonButtons(){
  if(mode==='play')stopPlay();
  const messages=[];
  const oldAlert=window.alert,oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL,oldClick=HTMLAnchorElement.prototype.click;
  let exported,download;
  const input=$('#fileIn');
  async function importFile(data){
    const transfer=new DataTransfer();
    transfer.items.add(new File([data],'puzzle.json',{type:'application/json'}));
    input.files=transfer.files;
    await input.onchange({target:input});
  }
  window.alert=message=>messages.push(message);
  try{
    await importFile(JSON.stringify(originalDemo()));
    check(!messages.length&&P.schemaVersion===6&&P.scenes[0].objects[0].x===50,'Nhập file legacy');
    URL.createObjectURL=blob=>{exported=blob;return 'blob:qa';};
    URL.revokeObjectURL=()=>{};
    HTMLAnchorElement.prototype.click=function(){download=this.download;};
    $('#bExport').click();
    check(download==='puzzle-project.json'&&exported?.type==='application/json','Nút xuất');
    const json=await exported.text(), saved=JSON.stringify(P);
    await importFile(json);
    check(JSON.stringify(P)===saved,'Nhập lại JSON đã xuất');
    await importFile('{"schemaVersion":99}');
    check(messages.length===1&&JSON.stringify(P)===saved,'File lỗi giữ nguyên project');
    await importFile(JSON.stringify(labLevel('mechanics')));
    $('#bExport').click();
    const mechanics=JSON.parse(await exported.text());
    check(mechanics.scenes[0].climbMax===30&&mechanics.items.some(i=>i.slingshot&&i.noiseRadius===320),
      'Xuất/nhập giữ giới hạn trèo và cấu hình ná');
  }finally{
    window.alert=oldAlert;URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;HTMLAnchorElement.prototype.click=oldClick;
  }
}
testJsonButtons().then(
  ()=>results.push({name:'Nút Nhập/Xuất JSON, file legacy và từ chối file lỗi',passed:true}),
  error=>results.push({name:'Nút Nhập/Xuất JSON, file legacy và từ chối file lỗi',passed:false,error:error.message})
).finally(()=>document.querySelector('#qaResults').textContent=JSON.stringify(results));
