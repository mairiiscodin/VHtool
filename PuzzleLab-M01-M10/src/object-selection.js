// Editor-only selection and transforms. IDs are scoped to the active scene.
let selection = new Set();
let selectionPrimary = null;
let clipboard = [];

function isSelected(id) {
  return id === selId || (selId === selectionPrimary && selection.has(id));
}

function selectedObjects() {
  return sceneById(cur).objects.filter(o => isSelected(o.id));
}

function select(id, {toggle=false, preserve=false, group=false}={}) {
  const objects=sceneById(cur).objects;
  const object=objects.find(o=>o.id===id);
  const ids=group&&object?.group ? objects.filter(o=>o.group===object.group).map(o=>o.id) : [id];
  const next=new Set(toggle||preserve&&isSelected(id) ? selectedObjects().map(o=>o.id) : []);
  if(!id)next.clear();
  else if(toggle&&ids.every(member=>next.has(member)))ids.forEach(member=>next.delete(member));
  else ids.forEach(member=>next.add(member));
  selection=next;
  selId=selectionPrimary=next.has(id)?id:next.values().next().value??null;
  for(const [key,node] of Object.entries(divs))node.classList.toggle('sel',isSelected(key));
  renderPanel();
  renderHierarchy();
}

function startDrag(e,o,resize){
  if(e.button!==0||panHeld||editorTool!=='select')return;
  e.stopPropagation();
  e.preventDefault();
  if(e.shiftKey||e.ctrlKey||e.metaKey){select(o.id,{toggle:true,group:true});return;}
  select(o.id,{preserve:true,group:!resize});
  if(o.editorLocked)return;
  const targets=(resize?[o]:selectedObjects()).filter(target=>!target.editorLocked&&!target.editorHidden);
  const initial=targets.map(target=>({target,x:target.x,y:target.y,w:target.w,h:target.h}));
  const start=eventWorld(e);
  const mv=ev=>{
    const point=eventWorld(ev), dx=point.x-start.x, dy=point.y-start.y;
    const moveX=snap(oStart.x+dx,ev.altKey)-oStart.x;
    const moveY=snap(oStart.y+dy,ev.altKey)-oStart.y;
    for(const {target,x,y,w,h} of initial){
      const node=divs[target.id];
      if(resize){
        target.w=Math.max(10,snap(w+dx,ev.altKey));
        target.h=Math.max(6,snap(h+dy,ev.altKey));
        node.style.width=target.w+'px';
        node.style.height=target.h+'px';
        applySkew(node,target);
      }else{
        target.x=x+moveX;
        target.y=y+moveY;
        node.style.left=target.x+'px';
        node.style.top=target.y+'px';
      }
      const cone=$('#cone-'+target.id);
      if(cone)placeCone(cone,target,target,target.dir==='right'?1:-1);
    }
    $('#geo')?.querySelectorAll('input').forEach((input,i)=>input.value=[o.x,o.y,o.w,o.h][i]);
  };
  const oStart=initial.find(entry=>entry.target===o);
  const end=()=>{
    removeEventListener('mousemove',mv);
    removeEventListener('mouseup',end);
    removeEventListener('blur',end);
    save();renderScene();renderContext();
  };
  addEventListener('mousemove',mv);
  addEventListener('mouseup',end);
  addEventListener('blur',end);
}

function delSel(){
  const sc=sceneById(cur);
  sc.objects=sc.objects.filter(o=>!isSelected(o.id)||o.editorLocked);
  select(null);save();renderAll();
}

function nextGroup(){
  const used=new Set(sceneById(cur).objects.map(o=>o.group));
  let n=1;
  while(used.has('group'+n))n++;
  return 'group'+n;
}

function groupSelection(remove){
  const objects=selectedObjects();
  if(!remove&&objects.length<2)return;
  const group=nextGroup();
  for(const o of objects){
    if(remove)delete o.group;
    else o.group=group;
  }
  save();renderPanel();renderContext();
}

function copySelection(){
  clipboard=deep(selectedObjects());
}

function pasteObjects(objects){
  const sc=sceneById(cur);
  const ids=new Map(), groups=new Map();
  const alreadyPlaced=new Set(sc.objects.map(o=>o.type));
  const copies=[];
  for(const source of objects){
    if(['player','partner'].includes(source.type)&&alreadyPlaced.has(source.type))continue;
    const copy=deep(source);
    copy.id=uid(copy.type);
    copy.x+=40;
    copy.y+=20;
    delete copy.editorLocked;
    delete copy.editorHidden;
    if(copy.group){
      if(!groups.has(copy.group))groups.set(copy.group,nextGroup());
      copy.group=groups.get(copy.group);
    }
    ids.set(source.id,copy.id);
    alreadyPlaced.add(copy.type);
    sc.objects.push(copy);
    copies.push(copy);
  }
  for(const copy of copies){
    for(const rule of copy.rules||[]){
      rule.fx=(rule.fx||'').split('\n').map(line=>line.replace(
        /^(\s*(?:hide|show)\s+|\s*(?:say|pic)\s+@)([A-Za-z_][\w-]*)(?=\s|$)/i,
        (_,prefix,id)=>prefix+(ids.get(id)||id)
      )).join('\n');
    }
  }
  if(!copies.length)return;
  selection=new Set(copies.map(o=>o.id));
  selId=selectionPrimary=copies[0].id;
  save();renderAll();
}

function duplicate(){
  pasteObjects(selectedObjects());
}

function renderSelectionActions(panel){
  const objects=selectedObjects();
  const actions=el('div',{className:'editActions'});
  const button=(label,action,disabled=false)=>actions.append(el('button',{textContent:label,onclick:action,disabled}));
  if(objects.length>1)panel.append(H(objects.length+' object đã chọn'));
  button('Nhóm',()=>groupSelection(false),objects.length<2);
  button('Tách nhóm',()=>groupSelection(true),!objects.some(o=>o.group));
  function toggle(property){
    const value=!objects.every(o=>o[property]);
    for(const o of objects){
      if(value)o[property]=true;
      else delete o[property];
    }
    save();renderAll();
  }
  button(objects.every(o=>o.editorLocked)?'Mở khóa':'Khóa',()=>toggle('editorLocked'));
  button(objects.every(o=>o.editorHidden)?'Hiện':'Ẩn',()=>toggle('editorHidden'));
  button('Sao chép',()=>{copySelection();renderPanel();});
  button('Dán',()=>pasteObjects(clipboard),!clipboard.length);
  button('Nhân bản',duplicate);
  panel.append(actions);
}
