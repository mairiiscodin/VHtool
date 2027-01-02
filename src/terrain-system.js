function worldBounds(sc=scene()){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const o of sc.objects){
    minX=Math.min(minX,o.x);maxX=Math.max(maxX,o.x+o.w);
    const slope=o.type==='platform'?Number(o.slope)||0:0;
    minY=Math.min(minY,o.y,o.y+slope);maxY=Math.max(maxY,o.y+o.h,o.y+slope+o.h);
  }
  if(!Number.isFinite(minX))return {minX:-320,minY:-180,maxX:320,maxY:180};
  return {minX,minY,maxX,maxY};
}
function fallLimit(sc=scene()){return Number.isFinite(sc.fallY)?sc.fallY:worldBounds(sc).maxY+600;}

function migrateTerrain(project){
  const grounds=new Map(project.scenes
    .filter(sc=>project.schemaVersion!==6&&sc.groundMode!=='platforms')
    .map(sc=>[sc.id,{y:sc.groundY??0,arrivals:[]}]));
  const ids=new Set(project.scenes.flatMap(sc=>[sc.id,...sc.objects.map(o=>o.id)]));
  let next=1;
  if(grounds.size){
    const objects=project.scenes.flatMap(sc=>sc.objects).concat((project.prefabs||[]).map(p=>p.object));
    for(const object of objects){
      if(object.type==='door'){
        const ground=grounds.get(object.target);
        if(ground&&object.targetX!==''&&object.targetX!=null&&Number.isFinite(+object.targetX)){
          ground.arrivals.push(+object.targetX);
          if(object.targetY===''||object.targetY==null)object.targetY=ground.y;
        }
      }
      for(const rule of object.rules||[]){
        if(!rule.fx)continue;
        rule.fx=rule.fx.split('\n').map(line=>{
          const match=line.trim().match(/^goto\s+(\S+)\s+(\S+)(?:\s+\S+)?$/i);
          const ground=match&&grounds.get(match[1]);
          if(!ground||!Number.isFinite(+match[2]))return line;
          ground.arrivals.push(+match[2]);
          return line.trim().split(/\s+/).length===3?line.trim()+' '+ground.y:line;
        }).join('\n');
      }
    }
  }
  for(const sc of project.scenes){
    const ground=grounds.get(sc.id);
    if(ground){
      const bounds=worldBounds(sc);
      let left=Math.min(bounds.minX,...ground.arrivals), right=Math.max(bounds.maxX,...ground.arrivals);
      if(Number.isFinite(sc.width)){
        left=left>=0?0:left-160;
        right=right<sc.width?sc.width:right+160;
      }else{
        left-=160;right+=160;
      }
      let id;
      do{id='legacyFloor'+next++;}while(ids.has(id));
      ids.add(id);
      sc.objects.push({id,type:'platform',name:'Sàn nền',x:left,y:ground.y,w:right-left,h:20});
    }
    delete sc.groundMode;delete sc.groundY;delete sc.width;delete sc.height;
  }
}

function cutPlatform(platform,left,right){
  const objects=scene().objects, end=platform.x+platform.w;
  const idx=objects.indexOf(platform);
  if(mode!=='edit'||idx<0||platform.type!=='platform'||platform.editorLocked||
    !Number.isFinite(left)||!Number.isFinite(right)||left<platform.x+6||right>end-6||right-left<6)return false;
  const grade=(Number(platform.slope)||0)/platform.w;
  const rightId=uid('platform');
  const leftWidth=left-platform.x, rightWidth=end-right;
  const rightY=platform.y+(right-platform.x)*grade;
  const rightPart={...platform,id:rightId,x:right,y:rightY,w:rightWidth,slope:rightWidth*grade};
  platform.w=leftWidth;
  platform.slope=leftWidth*grade;
  objects.splice(idx+1,0,rightPart);
  save();renderAll();
  return true;
}

function showPlatformCut(platform){
  const start=el('input',{type:'number',step:'any',value:platform.x+platform.w/3});
  const end=el('input',{type:'number',step:'any',value:platform.x+platform.w*2/3});
  const feedback=el('p',{className:'muted',textContent:'Nhập hai tọa độ X trong sàn. Mỗi đoạn còn lại và khoảng hở phải rộng ít nhất 6 px.'});
  const submit=el('button',{type:'button',textContent:'Cắt hố',onclick:()=>{
    if(start.value!==''&&end.value!==''&&cutPlatform(platform,+start.value,+end.value)){closeModal();return;}
    feedback.textContent='Tọa độ cắt không hợp lệ. Kiểm tra thứ tự X và giữ đủ 6 px ở hai đầu.';
  }});
  showModal('Cắt hố trong platform',el('div',{},row('X mép trái',start),row('X mép phải',end),feedback,submit));
}
