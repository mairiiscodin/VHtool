// ---- đồ vật ----
function spawnDrop(itemId, x, top){
  if(!Number.isFinite(top))top=S.py;
  let sy=surfaceBelow(x,top);
  if(sy===null){x=S.px;sy=surfaceBelow(x,S.py);}
  if(sy===null){const start=startPos(S.scene);x=start.x;sy=surfaceBelow(x,start.y)??start.y;log('Vật rơi khỏi địa hình: chuyển về khu vực xuất phát.',true);}
  let id;do{id='drop'+(S.nid++);}while(objById(id)); S.spawned.push({id,type:'item',itemId,x:Math.round(x-15),y:sy-30,w:30,h:30,scene:S.scene,rules:[]});
}
function dropHeld(it){ removeItem(it); spawnDrop(it, S.px + S.dir*20, S.py); log('↓ bỏ '+itemName(it)+' xuống đất'); }
function giveItem(id){
  if (!itemDef(id)){log('Vật phẩm "'+id+'" chưa khai báo', true);return;}
  if (P.singleItem){ if (S.inv[0] && S.inv[0]!==id) dropHeld(S.inv[0]); S.inv=[id]; }
  else if (!S.inv.includes(id)) S.inv.push(id);
  log('＋ '+itemName(id));
}
function removeItem(id){ S.inv = S.inv.filter(i=>i!==id); if (S.sel===id) S.sel=null; }
function pickup(o){
  if (!itemDef(o.itemId)){ log('Vật phẩm "'+o.id+'" chưa chọn loại', true); return; }
  if (S.inv.includes(o.itemId))return say0('Đã có '+itemName(o.itemId)+' trong túi.');
  if (S.spawned.includes(o)) S.spawned = S.spawned.filter(x=>x!==o); else S.vis[o.id]=false;
  if (P.singleItem && heldItem()===o.itemId) dropHeld(o.itemId);
  giveItem(o.itemId);
  bubble('player','pic',o.itemId,1400);
  refresh();
}
function interact(){
  const o = S.near; if (!o||!isVis(o)) return;
  const held = heldItem();
  if (held){
    if (runRule(o,'use',held)){ if (!P.singleItem && S.sel===held) S.sel=null; refresh(); return; }

  }
  if (runRule(o,'interact')) return;
  if (o.type==='item') return pickup(o);
  if (o.type==='door'){
    if (cond(o.cond)){ goto(o.target, o.targetX, o.targetY); refresh(); }
    else say0(o.locked || 'Không mở được.');
    return;
  }
  if (held && o.type!=='npc' && !o.nearPic) return say0(`Không dùng được ${itemName(held)} lên ${displayName(o)}.`);
  if (o.nearPic) return bubble(o.id,'pic',o.nearPic);
  say0(displayName(o)+'.');
}
function say0(t){ bubble('player','say',t); log('💬 '+t); }

// ---- vật lý ----
