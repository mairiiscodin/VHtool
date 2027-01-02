const PREFAB_TYPES=['label','hotspot','npc','item','door','platform','ladder','blocker','lowceil','crate','cover','trigger','dogpost'];
function prefabChoices(project=P){
  return [
    ...PREFAB_TYPES.map(type=>['type:'+type,TYPES[type].label]),
    ['type:ramp','Dốc'],
    ...(project.prefabs||[]).map(prefab=>['saved:'+prefab.id,prefab.name]),
  ];
}
function prefabTemplate(project,key){
  const [kind,id]=String(key||'').split(':');
  if(kind==='saved') return project.prefabs?.find(p=>p.id===id)?.object;
  if(kind==='type'&&id==='ramp')return {type:'platform',name:'Dốc',w:240,h:14,slope:-120};
  if(kind==='type'&&PREFAB_TYPES.includes(id)){
    const type=TYPES[id];
    return {type:id,name:type.label,w:type.w,h:type.h};
  }
  return undefined;
}
function readCreate(text){
  try{
    const data=JSON.parse(text);
    return data&&typeof data==='object'&&!Array.isArray(data)?data:null;
  }catch{return null;}
}
function createAction(key='type:label'){
  return {prefab:key,rotation:0,scale:1};
}
function createFromPrefab(data,self){
  const template=data&&prefabTemplate(P,data.prefab);
  if(!template) return log('Create: không tìm thấy prefab.',true);
  if(data.id&&(!idOk(data.id)||objById(data.id))) return log('Create: ID không hợp lệ hoặc đã tồn tại.',true);
  let id=data.id;
  if(!id) do { id='created'+S.nid++; } while(objById(id));
  const object=structuredClone(template);
  const origin=self?geom(self):{x:S.px,y:S.py};
  const scale=setting(data.scale,1,.05,20);
  Object.assign(object,{
    id,scene:S.scene,x:Number.isFinite(data.x)?data.x:origin.x,
    y:Number.isFinite(data.y)?data.y:origin.y,
    w:Math.max(6,object.w*scale),h:Math.max(6,object.h*scale),
    rotation:setting(data.rotation,0,-3600,3600),
  });
  if(Number.isFinite(object.slope)) object.slope*=scale;
  if(typeof data.text==='string') object.name=data.text;
  if(template.id&&object.rules){
    for(const rule of object.rules)rule.fx=(rule.fx||'').split('\n').map(line=>{
      const {command,args}=actionParts(line);
      if(['show','hide'].includes(command)&&args===template.id)return command+' '+id;
      if(['say','pic'].includes(command)&&args.split(/\s+/)[0]==='@'+template.id)
        return command+' @'+id+args.slice(template.id.length+1);
      return line;
    }).join('\n');
  }
  if(object.type==='item'){
    object.itemId=data.itemId||object.itemId||P.items[0]?.id;
    if(!itemDef(object.itemId)) return log('Create: hãy chọn vật phẩm hợp lệ.',true);
  }
  if(object.type==='door'){
    object.target=data.target||object.target;
    if(!sceneById(object.target)) return log('Create: hãy chọn scene đến.',true);
  }
  delete object.editorHidden; delete object.editorLocked; delete object.group;
  delete object.startHidden;
  S.spawned.push(object);
  log('＋ Create '+id+' · '+displayName(object));
}
function savePrefab(o){
  P.prefabs??=[];
  let n=1;
  while(P.prefabs.some(p=>p.id==='prefab'+n)) n++;
  const object=structuredClone(o);
  delete object.x; delete object.y; delete object.editorHidden; delete object.editorLocked; delete object.group;
  P.prefabs.push({id:'prefab'+n,name:displayName(o),object});
  save();renderPanel();renderPrefabDock();
}
const ACTION_LABELS={
  create:'Create · Tạo object',show:'Hiện object',hide:'Ẩn object',
  say:'Thoại',pic:'Bong bóng hình',objective:'Mục tiêu chữ',objectivepic:'Mục tiêu hình',
  set:'Bật cờ',unset:'Tắt cờ',give:'Đưa vật phẩm',take:'Lấy vật phẩm',
  goto:'Chuyển scene',checkpoint:'Lưu checkpoint',noise:'Tạo tiếng động',
  zoom:'Zoom camera',sound:'Âm báo',cutscene:'Chuyển cảnh',end:'Kết thúc',
};
function actionParts(line){
  const match=line.trim().match(/^(\S+)(?:\s+([\s\S]*))?$/);
  return {command:match?.[1].toLowerCase()||'',args:match?.[2]||''};
}
function renderActions(rule){
  const wrap=el('div',{className:'rule-actions'});
  const lines=(rule.fx||'').split('\n').filter(line=>line.trim());
  const sync=()=>{rule.fx=lines.join('\n');save();};
  const add=(command,index=lines.length,prefab)=>{
    const defaults={create:JSON.stringify(createAction(prefab)),sound:'chime',zoom:'reset 7',cutscene:'2'};
    lines.splice(index,0,command+(defaults[command]?' '+defaults[command]:''));
    sync();draw();
  };
  const drop=(event,index)=>{
    const data=event.dataTransfer;
    const prefab=data.getData('application/x-puzzle-prefab');
    const command=data.getData('application/x-puzzle-action');
    const owner=data.getData('application/x-puzzle-sort');
    if(prefab||Object.hasOwn(ACTION_LABELS,command)||owner) {event.preventDefault();event.stopPropagation();}
    if(prefab&&prefabTemplate(P,prefab)) add('create',index,prefab);
    else if(Object.hasOwn(ACTION_LABELS,command)) add(command,index);
    else if(owner===wrap.dataset.sort){
      const from=Number(data.getData('application/x-puzzle-index'));
      if(!Number.isInteger(from)||from<0||from>=lines.length) return;
      const [line]=lines.splice(from,1);
      lines.splice(index>from?index-1:index,0,line);sync();draw();
    }
  };
  wrap.dataset.sort=String(++actionListId);
  const allowDrop=e=>{
    if(Array.from(e.dataTransfer.types).some(type=>['application/x-puzzle-prefab','application/x-puzzle-action','application/x-puzzle-sort'].includes(type))) e.preventDefault();
  };
  const palette=el('details',{className:'action-library'},el('summary',{textContent:'Thêm hành động'}));
  const chips=el('div',{className:'action-palette'});
  for(const [command,label] of Object.entries(ACTION_LABELS)){
    const button=el('button',{type:'button',textContent:label,draggable:true,onclick:()=>add(command)});
    button.ondragstart=e=>e.dataTransfer.setData('application/x-puzzle-action',command);
    chips.append(button);
  }
  palette.append(chips);
  const list=el('div',{className:'action-list'});
  const draw=()=>{
    list.replaceChildren();
    lines.forEach((line,index)=>{
      const {command,args}=actionParts(line);
      const block=el('div',{className:'action-block'});
      block.dataset.action=command;
      block.ondragover=allowDrop;
      block.ondrop=e=>{
        const rect=block.getBoundingClientRect();
        drop(e,index+(e.clientY>rect.top+rect.height/2?1:0));
      };
      const handle=el('span',{className:'action-handle',textContent:'⠿',draggable:true,title:'Kéo để đổi thứ tự'});
      handle.ondragstart=e=>{
        e.dataTransfer.setData('application/x-puzzle-sort',wrap.dataset.sort);
        e.dataTransfer.setData('application/x-puzzle-index',String(index));
      };
      const move=offset=>{
        const to=index+offset;
        if(to<0||to>=lines.length)return;
        [lines[index],lines[to]]=[lines[to],lines[index]];
        sync();draw();
      };
      const header=el('div',{className:'action-head'},handle,el('strong',{textContent:ACTION_LABELS[command]||'Dòng luật cũ'}),
        el('button',{textContent:'↑',title:'Đưa lên',disabled:index===0,onclick:()=>move(-1)}),
        el('button',{textContent:'↓',title:'Đưa xuống',disabled:index===lines.length-1,onclick:()=>move(1)}),
        el('button',{textContent:'×',title:'Xóa hành động',onclick:()=>{lines.splice(index,1);sync();draw();}}));
      block.append(header);
      const update=value=>{lines[index]=command+(value?' '+value:'');sync();};
      if(command==='create') renderCreateFields(block,args,update,draw);
      else if(Object.hasOwn(ACTION_LABELS,command)) renderActionFields(block,command,args,update,lines.slice(0,index));
      else block.append(el('code',{textContent:line}));
      list.append(block);
    });
    const tail=el('div',{className:'action-drop',textContent:'Thả hành động hoặc prefab vào đây'});
    tail.ondragover=allowDrop;
    tail.ondrop=e=>drop(e,lines.length);
    list.append(tail);
  };
  wrap.append(palette,list);draw();return wrap;
}
let actionListId=0;
function actionInput(label,value,update,options={}){
  const input=el('input',{value:value??'',...options});
  input.onchange=()=>update(input.value);
  return row(label,input);
}
function actionSelect(label,options,value,update){
  const field=el('select');
  if(value&&!options.some(([id])=>id===value))options=[...options,[value,value+' (đã lưu)']];
  for(const [id,title] of options)field.append(el('option',{value:id,textContent:title}));
  field.value=value||options[0]?.[0]||'';
  field.onchange=()=>update(field.value);
  return row(label,field);
}
function renderCreateFields(block,args,update,redraw){
  const data=readCreate(args)||createAction();
  const template=prefabTemplate(P,data.prefab);
  const set=(key,value)=>{if(value===undefined)delete data[key];else data[key]=value;update(JSON.stringify(data));};
  block.append(actionSelect('Prefab',prefabChoices(),data.prefab,value=>{set('prefab',value);redraw();}));
  block.append(actionInput('ID mới',data.id,value=>{
    set('id',value.trim()||undefined);redraw();
  },{placeholder:'Tự đặt ID'}));
  for(const [key,label,step,placeholder] of [['x','Vị trí X','any','X của vùng'],['y','Vị trí Y','any','Y của vùng'],['rotation','Góc xoay (°)','any','0'],['scale','Tỉ lệ','any','1']]){
    block.append(actionInput(label,data[key],value=>set(key,value!==''&&Number.isFinite(+value)?+value:undefined),{type:'number',step,placeholder}));
  }
  if(template?.type==='item')block.append(actionSelect('Vật phẩm',itemOpts('Theo prefab'),data.itemId,value=>set('itemId',value||undefined)));
  if(template?.type==='door')block.append(actionSelect('Scene đến',[['','Theo prefab'],...P.scenes.map(s=>[s.id,s.name])],data.target,value=>set('target',value||undefined)));
  if(template?.type==='label'){
    const input=el('textarea',{rows:3,value:data.text??template.name??''});
    input.onchange=()=>set('text',input.value);
    block.append(row('Nội dung Note',input));
  }else block.append(actionInput('Tên hiển thị',data.text,value=>set('text',value||undefined),{placeholder:template?.name||''}));
}
function renderActionFields(block,command,args,update,earlier){
  const objects=scene().objects.map(o=>[o.id,displayName(o)+' ('+o.id+')']);
  for(const id of authoredCreateIds(scene(),earlier)){
    if(!objects.some(([known])=>known===id)) objects.push([id,id+' (từ Create)']);
  }
  const [first='',...rest]=args.split(/\s+/);
  if(['show','hide'].includes(command)){
    block.append(actionSelect('Object',[['','Chính object chạy luật'],...objects],args,update));
  }else if(['give','take'].includes(command)){
    block.append(actionSelect('Vật phẩm',itemOpts('Chọn vật phẩm'),args,update));
  }else if(command==='sound'){
    block.append(actionSelect('Âm',[['chime','Tiếng báo'],['tap','Tiếng gõ']],args,update));
  }else if(command==='goto'){
    const values=[first,...rest];
    const change=(i,value)=>{values[i]=value;update(values.map(v=>v||'').join(' ').trim());};
    block.append(actionSelect('Scene',[['','Chọn scene'],...P.scenes.map(s=>[s.id,s.name])],first,value=>change(0,value)));
    block.append(actionInput('X đến',values[1],value=>change(1,value)),actionInput('Y đến',values[2],value=>change(2,value)));
  }else if(['say','pic','objective','objectivepic','cutscene'].includes(command)){
    const targetable=['say','pic'].includes(command);
    const prefix=targetable?(first.startsWith('@')?first:''):(num(first)?first:'');
    let head=prefix, text=prefix?rest.join(' '):args;
    const change=()=>update([head,text].filter(Boolean).join(' '));
    if(targetable){
      block.append(actionSelect('Hiện trên',[['','Mặc định'],['@player','Người chơi'],...objects.map(([id,name])=>['@'+id,name])],head,value=>{head=value;change();}));
    }else block.append(actionInput('Giây',head,value=>{head=value;change();},{type:'number',step:'any'}));
    block.append(actionInput(command.includes('pic')?'Hình / item (+)':'Nội dung',text,value=>{text=value;change();}));
  }else if(command==='zoom'){
    const values=[first||'reset',...rest];
    for(const [i,label] of ['Tỉ lệ hoặc reset','Tốc độ','Neo X','Neo Y'].entries()){
      block.append(actionInput(label,values[i],value=>{
        values[i]=value;
        if(i>=2&&!values[1])values[1]='7';
        update(values.map(v=>v||'').join(' ').trim());
      }));
    }
  }else if(['set','unset','end'].includes(command)){
    block.append(actionInput(command==='end'?'Nội dung':'Tên cờ',args,update));
  }
}
function authoredCreateIds(sc,extra=[]){
  const lines=[...extra,...sc.objects.flatMap(o=>(o.rules||[]).flatMap(r=>(r.fx||'').split('\n')))];
  const ids=new Set();
  for(const line of lines){
    const {command,args}=actionParts(line);
    const data=command==='create'&&readCreate(args);
    if(data?.id)ids.add(data.id);
  }
  return ids;
}
