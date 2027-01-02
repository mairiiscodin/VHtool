function initActors(){
  const sc=sceneById(S.scene), marker=sc.objects.find(o=>o.type==='partner');
  S.fallLine=fallLimit(sc);S.role='tech'; S.partner=marker?{role:'runner',x:marker.x+marker.w/2,y:marker.y+marker.h,dir:1,crouch:false}:null;
  S.dog=sc.dog?{x:S.px-42,y:S.py,mode:'follow',target:null,stuck:0}:null;
}
function actorSwitch(){
  if(!S.partner)return say0('Scene này chỉ có một nhân vật.');
  if(S.caught||S.aim||S.proj||S.ladder||S.grab||!supportAt(S.px,S.py))return say0('Hãy đứng vững và kết thúc thao tác đang làm trước.');
  const p=S.partner;S.partner={role:S.role,x:S.px,y:S.py,dir:S.dir,crouch:S.crouch};S.role=p.role;S.px=p.x;S.py=p.y;S.dir=p.dir;S.crouch=p.crouch;S.standPending=false;S.vy=S.vx=0;S.near=null;
  if(!canStand())S.crouch=true;
  cameraSnap=true;log('⇄ '+roles[S.role].name);refresh();
}
function dogCommand(){
  const d=S.dog;if(!d)return say0('Scene này không có chó đồng hành.');
  if(d.target){const o=objById(d.target), held=d.mode==='hold';d.mode='follow';d.target=null;d.stuck=0;if(held&&o)runRule(o,'release');log('Chó quay lại');refresh();return;}
  const targets=sceneObjs().filter(o=>o.type==='dogpost'&&isVis(o)&&Math.abs(o.x+o.w/2-S.px)<=300&&Math.abs(o.y+o.h-d.y)<30&&Math.abs(o.x+o.w/2-d.x)<=380);
  const target=targets.sort((a,b)=>Math.abs(a.x+a.w/2-S.px)-Math.abs(b.x+b.w/2-S.px))[0];
  if(!target)return say0('Không có chốt chó trong phạm vi 300px.');
  d.target=target.id;d.mode='send';d.stuck=0;log('Chó chạy tới '+displayName(target));refresh();
}
function updateDog(dt){
  const d=S.dog;if(!d||S.caught||d.mode==='hold')return;
  const o=d.target&&objById(d.target);
  if(d.target&&(!o||!isVis(o))){d.mode='follow';d.target=null;}
  const target=d.mode==='send'&&o?o.x+o.w/2:S.px-S.dir*42;
  const dist=target-d.x, dx=Math.sign(dist)*Math.min(Math.abs(dist),185*dt);
  let moved=sweep(d.x-17,d.x+17,dx,d.y-24,d.y,null);const floor=follow(d.x+moved,d.y,moved);if(scene().groundMode==='platforms'&&floor===null)moved=0;else if(floor!==null)d.y=floor;d.x+=moved;
  if(d.mode==='send'&&o&&Math.abs(target-d.x)<3){d.mode='hold';d.stuck=0;runRule(o,'dog');}
  else if(d.mode==='send'&&Math.abs(moved)<.1){d.stuck+=dt;if(d.stuck>1){d.target=null;d.mode='follow';say0('Chó bị chặn đường. Dọn vật cản rồi thử lại.');}}else d.stuck=0;
}
function drawActors(){
  const player=$('#player');if(!player)return;player.style.background=roles[S.role]?.color||'#62a9ff';player.dataset.role=roles[S.role]?.name||'';
  const p=$('#partnerActor');if(p&&S.partner){p.style.left=(S.partner.x-PW)+'px';p.style.top=(S.partner.y-(S.partner.crouch?CROUCH:STAND))+'px';p.style.height=(S.partner.crouch?CROUCH:STAND)+'px';p.style.background=roles[S.partner.role].color;p.dataset.role=roles[S.partner.role].name;}
  const d=$('#dogActor');if(d&&S.dog){d.style.left=(S.dog.x-17)+'px';d.style.top=(S.dog.y-24)+'px';d.dataset.role=S.dog.mode==='hold'?'CHÓ · GIỮ CHỐT':S.dog.mode==='send'?'CHÓ · ĐANG ĐI':'CHÓ · THEO';d.classList.toggle('holding',S.dog.mode==='hold');}
}
function craftRecipe(a,b){
  if(P.singleItem||a===b||!S.inv.includes(a)||!S.inv.includes(b))return false;
  const r=(P.recipes||[]).find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));
  if(!r||!itemDef(r.out)||[a,b].includes(r.out)||S.inv.includes(r.out))return false;
  removeItem(a);removeItem(b);giveItem(r.out);S.sel=r.out;log('Ghép: '+itemName(a)+' + '+itemName(b)+' → '+itemName(r.out));refresh();return true;
}
function craftModal(){
  if(P.singleItem)return say0('Ghép đồ cần chế độ túi nhiều món.');
  if(S.inv.length<2)return say0('Cần ít nhất hai vật phẩm khác nhau để ghép.');
  const a=el('select'),b=el('select'),status=el('p',{className:'muted',textContent:'Chọn hai nguyên liệu.'});S.inv.forEach(i=>{a.append(el('option',{value:i,textContent:itemName(i)}));b.append(el('option',{value:i,textContent:itemName(i)}));});b.selectedIndex=1;
  const button=el('button',{className:'primary',textContent:'Ghép',onclick:()=>{if(craftRecipe(a.value,b.value))closeModal();else status.textContent='Không thể ghép cặp này.';}});
  const preview=()=>{const r=(P.recipes||[]).find(r=>[r.a,r.b].includes(a.value)&&[r.a,r.b].includes(b.value)&&a.value!==b.value);status.textContent=r?'Kết quả: '+itemName(r.out):'Chưa có công thức phù hợp.';button.disabled=!r||S.inv.includes(r?.out);};a.onchange=b.onchange=preview;preview();
  showModal('Ghép vật phẩm',el('div',{},row('Nguyên liệu A',a),row('Nguyên liệu B',b),status,button));
}
