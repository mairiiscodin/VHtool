// ================= ĐỊNH NGHĨA =================
const TYPES = {
  partner: {label:'Nhân vật thứ hai', color:'#b48afa', w:30, h:60},
  dogpost: {label:'Chốt cho chó', color:'#e4bd67', w:50, h:20},
  player:  {label:'Điểm xuất phát', color:'#4f8cff', w:30,  h:60},
  item:    {label:'Vật phẩm',       color:'#f2c14e', w:30,  h:30},
  hotspot: {label:'Điểm tương tác', color:'#5fbf77', w:60,  h:80},
  npc:     {label:'NPC',            color:'#c678dd', w:36,  h:64},
  door:    {label:'Cửa / lối đi',   color:'#d19a66', w:50,  h:90},
  platform:{label:'Platform / Sàn',  color:'#a89a7c', w:300, h:14},
  ladder:  {label:'Thang',          color:'#c8a165', w:30,  h:120},
  blocker: {label:'Vật cản',        color:'#e06c75', w:30,  h:100},
  lowceil: {label:'Trần thấp',      color:'#b05060', w:180, h:60},
  crate:   {label:'Vật nặng',       color:'#9c7a4a', w:60,  h:50},
  cover:   {label:'Chỗ nấp',        color:'#4caf50', w:80,  h:50},
  guard:   {label:'Lính gác',       color:'#ff6b4a', w:36,  h:64},
  trigger: {label:'Vùng kích hoạt', color:'#56b6c2', w:120, h:140},
  label:   {label:'Ghi chú',        color:'#888888', w:220, h:40},
};
const ON = {dog:'Chó tới chốt',release:'Chó rời chốt',interact:'Khi tương tác (E)', use:'Khi dùng vật phẩm lên', hit:'Khi bị ném trúng',
            enter:'Khi đi vào vùng', exit:'Khi rời vùng', spot:'Khi phát hiện người chơi'};
const onOpts = t => t==='dogpost' ? ['dog','release'] : t==='trigger' ? ['enter','exit'] : t==='guard' ? ['interact','use','hit','spot'] : ['interact','use','hit'];
const NO_RULES = ['partner','player','label','platform','ladder','lowceil','cover'];
const NOT_NEAR = ['partner','dogpost','player','trigger','label','ladder','platform','lowceil','cover'];
const SOLID = ['blocker','lowceil','crate'];
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
const setting = (value,fallback,min,max) => num(value) && Number.isFinite(+value) ? clamp(+value,min,max) : fallback;
const RANGE=40, PW=15, STAND=60, CROUCH=30, GR=1800, TG=1400, MAXT=600, CLIMB=80;
const KEY = 'ripple-puzzle-lab-v5';

function demo(){
  return {
    singleItem:true,
    items:[
      {id:'pliers',name:'Kìm cắt',color:'#c0c0c0'},
      {id:'bread',name:'Bánh mì',color:'#e5a050'},
      {id:'rock',name:'Hòn đá',color:'#8d8d8d',throwable:true,consume:false},
    ],
    scenes:[
      {id:'trench',name:'Chiến hào',width:2500,height:520,groundY:460,objects:[
        {id:'start1',type:'player',x:50,y:400,w:30,h:60},
        {id:'note1',type:'label',name:'1 kìm → cắt rào · 2 bò qua đường hầm · 3 leo thang lấy bánh mì · 4 đưa lính → nhận đá · 5 đẩy thùng vào tường, trèo qua · 6 nấp bụi, ném đá ra sau lính gác, lẻn vào hầm',x:40,y:20,w:700,h:44},
        {id:'pliers1',type:'item',itemId:'pliers',x:180,y:430,w:30,h:30},
        {id:'fence',type:'blocker',name:'Rào thép gai',x:380,y:360,w:30,h:100,rules:[
          {on:'use',item:'pliers',cond:'',fx:'hide\nset fence_cut\nsay Cắt đứt hàng rào rồi!'},
          {on:'interact',cond:'',fx:'pic pliers + ?'}]},
        {id:'tunnel',type:'lowceil',name:'Đường hầm sập',x:500,y:340,w:180,h:84},
        {id:'plat1',type:'platform',name:'Tầng trên',x:780,y:340,w:380,h:14},
        {id:'ladder1',type:'ladder',name:'Thang',x:800,y:340,w:30,h:120},
        {id:'bread1',type:'item',itemId:'bread',x:1060,y:310,w:30,h:30},
        {id:'soldier',type:'npc',name:'Lính đói',x:1250,y:396,w:36,h:64,nearPic:'bread + ?',nearPicIf:'!soldier_fed',rules:[
          {on:'use',item:'bread',cond:'',fx:'take bread\nset soldier_fed\ngive rock\nsay @soldier Cảm ơn! Cầm hòn đá này, ném ra xa để đánh lạc hướng lính gác.'},
          {on:'interact',cond:'!soldier_fed',fx:'pic bread + ?'},
          {on:'interact',cond:'soldier_fed',fx:'say @soldier Đi cẩn thận nhé.'}]},
        {id:'crate1',type:'crate',name:'Thùng gỗ',x:1380,y:410,w:60,h:50},
        {id:'wall',type:'blocker',name:'Tường đổ',x:1500,y:350,w:40,h:110},
        {id:'cp1',type:'trigger',name:'Checkpoint',once:true,by:'player',x:1560,y:330,w:40,h:140,rules:[
          {on:'enter',cond:'',fx:'checkpoint\nsay Có lính gác... phải lén qua.'}]},
        {id:'bush',type:'cover',name:'Bụi cây',x:1650,y:410,w:90,h:50},
        {id:'bunker',type:'door',name:'Cửa hầm',x:1820,y:370,w:50,h:90,target:'bunker_in',targetX:120,targetY:'',cond:'',locked:''},
        {id:'guard1',type:'guard',name:'Lính gác',x:2100,y:396,w:36,h:64,dir:'left',range:430,speed:70,wait:1.5,hear:450,patrolA:'',patrolB:'',watchIf:'',rules:[
          {on:'spot',cond:'',fx:'say @guard1 Ai đó!'}]},
      ]},
      {id:'bunker_in',name:'Trong hầm',width:1000,height:520,groundY:460,objects:[
        {id:'exit1',type:'door',name:'Ra chiến hào',x:60,y:370,w:50,h:90,target:'trench',targetX:1845,targetY:'',cond:'',locked:''},
        {id:'ramp1',type:'platform',name:'Dốc',x:300,y:460,w:260,h:14,slope:-100},
        {id:'loft',type:'platform',name:'Gác',x:560,y:360,w:340,h:14},
        {id:'map',type:'hotspot',name:'Bàn bản đồ',x:720,y:290,w:90,h:70,rules:[
          {on:'interact',cond:'',fx:'set got_map\nend Bạn đã lấy được bản đồ. Hết demo!'}]},
      ]}
    ]
  };
}
function blank(){ return {schemaVersion:6,singleItem:true,items:[],scenes:[{id:'scene1',name:'Scene 1',climbMax:30,objects:[{id:'start1',type:'player',x:-15,y:-60,w:30,h:60},{id:'floor1',type:'platform',name:'Sàn bắt đầu',x:-320,y:0,w:640,h:18}]}]}; }

// ================= DỮ LIỆU / LƯU =================
// Original playtest scenarios. Each project is independently editable.
const R = (on, cond, fx, item) => ({on,cond,fx,...(item?{item}:{})});
const O = (id,type,x,y,w,h,extra={}) => ({id,type,x,y,w,h,...extra});
const I = (id,name,color,extra={}) => ({id,name,color,...extra});
function labLevel(key){
  const authored=editorLevel(key);if(authored)return authored;
  const base={schemaVersion:3,singleItem:false,items:[],recipes:[],scenes:[]};
  const finish = (id,x,y,condition,text) => O(id,'hotspot',x,y,64,75,{name:'Điểm đích',nearPic:'ĐÍCH',rules:[R('interact',condition,'end '+text),R('interact','','say Chưa hoàn thành các nhiệm vụ.') ]});
  if(key==='world'){
    return {...base,title:'05 · Thám hiểm giếng máy',singleItem:true,items:[I('keycard','Thẻ kỹ thuật','#e6c273')],scenes:[{id:'world2d',name:'Giếng máy · World 2D',groundMode:'platforms',groundY:0,objective:'Đi xuống khu trái lấy thẻ, leo lên trạm điều khiển phía trên rồi xuống lối thoát phía phải.',hints:['Từ spawn đi trái, bước khỏi mép platform để rơi xuống tầng thấp hơn và nhặt thẻ.','Quay lại thang tại X gần -240; W leo lên rồi đi phải tới thang thứ hai tại X gần 280.','W leo lên trạm trên, E dùng thẻ ở hộp điều khiển. Sau đó đi phải xuống hai platform thấp dần, E tại đích.'],objects:[
      O('world_start','player',-15,-60,30,60),
      O('world_base','platform',-260,0,570,18,{name:'Tầng bắt đầu'}),
      O('world_left','platform',-950,160,750,18,{name:'Tầng dưới · X âm'}),
      O('world_ladder_a','ladder',-255,0,30,160,{name:'Thang lên'}),
      O('world_card','item',-675,130,30,30,{itemId:'keycard'}),
      O('world_high','platform',220,-180,730,18,{name:'Tầng trên · Y âm'}),
      O('world_ladder_b','ladder',265,-180,30,180,{name:'Thang trên'}),
      O('world_panel','hotspot',600,-255,64,75,{name:'Hộp điều khiển',nearPic:'keycard + ?',rules:[R('use','','take keycard\nset relay_open\nsay Đã mở lối thoát.','keycard'),R('interact','relay_open','say Lối thoát đã mở.')]}),
      O('world_step','platform',900,40,700,18,{name:'Tầng trung gian'}),
      O('world_endplatform','platform',1550,240,800,18,{name:'Tầng thoát'}),
      finish('world_finish',2180,165,'relay_open','Đã vượt giếng máy!')] }]};
  }
  if(key==='pump'){
    return {...base,title:'01 · Trạm bơm bỏ hoang',items:[I('wire','Dây thép','#c6d4e1'),I('handle','Tay cầm','#e6a35b'),I('hook','Móc kéo','#9ad8cd')],recipes:[{a:'wire',b:'handle',out:'hook'}],
    scenes:[{id:'pump',name:'Trạm bơm',width:1420,height:520,groundY:460,objective:'Chế tạo móc kéo, mở van nước và đến điểm đích.',hints:['Nhặt dây thép và tay cầm ở hai vị trí khác nhau.','Bấm G để mở ghép đồ, chọn Dây thép + Tay cầm.','Móc kéo tự được cầm sau khi ghép. Bấm E gần Van bị kẹt rồi đi qua cửa nâng.'],objects:[
      O('start_p','player',48,400,30,60),
      O('wire_pick','item',150,430,30,30,{itemId:'wire'}),
      O('shelf','platform',310,350,190,14,{name:'Kệ kỹ thuật'}),
      O('ladder_p','ladder',320,350,32,110),
      O('handle_pick','item',434,320,30,30,{itemId:'handle'}),
      O('valve','hotspot',630,380,74,80,{name:'Van bị kẹt',nearPic:'hook + ?',nearPicIf:'!water_off',rules:[R('use','!water_off','take hook\nset water_off\nhide gate_p\nsay Van đã mở; cửa nâng lên!','hook'),R('interact','water_off','say Van đã được sửa.'),R('interact','','pic hook + ?')]}),
      O('gate_p','blocker',850,245,54,215,{name:'Cửa nâng'}),
      O('cp_p','trigger',920,340,60,120,{once:true,by:'player',rules:[R('enter','','checkpoint')]}),
      finish('finish_p',1240,385,'water_off','Trạm bơm hoạt động trở lại!')] }]};
  }
  if(key==='dog'){
    return {...base,title:'02 · Người bạn bốn chân',singleItem:true,scenes:[{id:'dogyard',name:'Kho cứu hộ',width:1560,height:520,groundY:460,dog:true,objective:'Ra lệnh cho chó giữ chốt, sau đó dùng thùng đè công tắc để mở lối thoát.',hints:['Đến gần cửa cuốn; B gửi chó tới chốt vàng trong phạm vi 300px.','Chó thấp hơn người nên chui được vào khe 28px. Giữ chó ở chốt để cửa mở.','Đi tiếp, F cạnh thùng rồi đẩy thùng lên vạch công tắc. F thả và W trèo qua thùng. Không cần thu hồi chó.'],objects:[
      O('start_d','player',45,400,30,60),
      O('shutter','lowceil',405,240,150,192,{name:'Cửa cuốn · khe 28px',showIf:'!dog_hold'}),
      O('dog_plate','dogpost',465,440,50,20,{name:'Chốt cho chó',rules:[R('dog','','set dog_hold\nsay @dog_plate Giữ chốt!'),R('release','','unset dog_hold')]}),
      O('crate_d','crate',690,410,60,50,{name:'Thùng đối trọng'}),
      O('plate_d','trigger',945,420,110,40,{name:'Công tắc áp lực',alwaysVisible:true,by:'crate',rules:[R('enter','','set weight_on'),R('exit','','unset weight_on')]}),
      O('gate_d','blocker',1120,250,50,210,{name:'Cửa thoát',showIf:'!weight_on'}),
      finish('finish_d',1410,385,'dog_hold weight_on','Cả hai đã thoát khỏi kho!')] }]};
  }
  if(key==='stealth'){
    return {...base,title:'04 · Đêm ở ga hàng',singleItem:true,items:[I('pebble','Sỏi','#a9a7a1',{throwable:true,consume:false})],scenes:[{id:'station',name:'Ga hàng',width:1700,height:520,groundY:460,objective:'Đánh lạc hướng lính gác bằng sỏi. Tiếp cận bảng tín hiệu trong vùng quan sát.',hints:['Nhặt viên sỏi, đến bụi cây trước vùng gác.','Cúi bằng C. Bấm R, ngắm điểm rơi bên phải lính gác (x gần 1160) rồi click.','Khi lính quay phải để điều tra, đứng lên và chạy tới bảng tín hiệu. Nếu bị phát hiện sẽ về checkpoint.'],objects:[
      O('start_s','player',52,400,30,60),
      O('stone_s','item',150,430,30,30,{itemId:'pebble'}),
      O('cp_s','trigger',360,350,60,110,{name:'Checkpoint',once:true,by:'player',rules:[R('enter','','checkpoint')]}),
      O('cover_s','cover',440,410,200,50,{name:'Bụi thấp'}),
      O('guard_s','guard',1000,396,36,64,{name:'Người gác',dir:'left',range:430,hear:480,speed:100,wait:1.5,detectTime:.5,investigateTime:5,rules:[R('spot','','say @guard_s Có người!')]}),
      O('finish_s','hotspot',860,385,65,75,{name:'Bảng tín hiệu',rules:[R('interact','','end Đã truyền tín hiệu từ ga hàng!')]})] }]};
  }
  if(key==='team'){
    return {...base,title:'03 · Tín hiệu cuối cùng',items:[I('fuse','Cầu chì','#dfab59')],scenes:[{id:'relay',name:'Trạm liên lạc',width:1660,height:520,groundY:460,dog:false,objective:'Kỹ thuật viên khôi phục điện. Trinh sát kéo cần tiếp sóng. Phát tín hiệu từ đài liên lạc.',hints:['Nam (kỹ thuật viên) ở bên trái: nhặt cầu chì, dùng lên tủ điện.','Bấm Tab để chuyển sang Linh (trinh sát) bên kia tường. Chỉ Linh được vận hành cần tiếp sóng.','Tủ điện + cần tiếp sóng đều bật thì cửa mở. Tới đài liên lạc và E.'],objects:[
      O('start_t','player',55,400,30,60),
      O('fuse_t','item',175,430,30,30,{itemId:'fuse'}),
      O('power','hotspot',380,380,75,80,{name:'Tủ điện',nearPic:'fuse + ?',nearPicIf:'!power_on',rules:[R('use','role:tech !power_on','take fuse\nset power_on\nsay Đã cấp điện.','fuse'),R('interact','!role:tech','say Cần kỹ thuật viên.'),R('interact','power_on','say Điện đã ổn định.'),R('interact','','pic fuse + ?')]}),
      O('wall_t','blocker',660,200,60,260,{name:'Cửa phân khu',showIf:'!relay_on'}),
      O('partner_t','partner',825,400,30,60,{name:'Linh · Trinh sát'}),
      O('lever_t','hotspot',1050,390,68,70,{name:'Cần tiếp sóng',nearPic:'TRINH SÁT',rules:[R('interact','role:runner power_on !relay_on','set relay_on\nsay Đã tiếp sóng!'),R('interact','!role:runner','say Chỉ trinh sát mới vận hành được.'),R('interact','!power_on','say Chưa có điện.'),R('interact','','say Tín hiệu đã sẵn sàng.')]}),
      finish('finish_t',1500,385,'power_on relay_on','Tín hiệu cứu hộ đã được gửi!')] }]};
  }
  return demo();
}

// ---------- V3: editor tools, authored puzzles & runtime extension ----------
let redoStack=[], zoom=1, editZoom=1, filterText='', paletteFilter='', hintStep=0, runToken=0;
let camera={x:0,y:0}, editCamera={x:0,y:0}, editorTool='select', panHeld=false, cameraScene=null, cameraSnap=true, mouseScreen=null, cameraGesture=false;
const sceneCameras=new Map();
const roles={tech:{name:'Nam · Kỹ thuật',color:'#62a9ff'},runner:{name:'Linh · Trinh sát',color:'#b48afa'}};
const idOk = v => typeof v==='string' && /^[A-Za-z_][A-Za-z0-9_-]*$/.test(v) && !['__proto__','constructor','prototype','toString','valueOf','hasOwnProperty'].includes(v);
const safeText = (v) => typeof v==='string';
const deep = x => JSON.parse(JSON.stringify(x));
function structuralErrors(p){
  const problems=[], err=x=>problems.push(x);
  if(!p || typeof p!=='object'||Array.isArray(p)) return ['Dự án phải là object JSON.'];
  if(p.schemaVersion!==undefined&&(!Number.isInteger(p.schemaVersion)||p.schemaVersion<1||p.schemaVersion>6))return ['Phiên bản schema không hỗ trợ.'];
  if(!Array.isArray(p.scenes)||!p.scenes.length) return ['Cần ít nhất một scene.'];
  if(!Array.isArray(p.items)) return ['items phải là mảng.'];
  if(p.prefabs!==undefined&&!Array.isArray(p.prefabs)) return ['prefabs phải là mảng.'];
  if(p.recipes!==undefined&&!Array.isArray(p.recipes)) return ['recipes phải là mảng.'];
  const sceneIds=new Set(), objectIds=new Set(), itemIds=new Set();
  const id=(v,set,where)=>{if(!idOk(v))err(where+': ID không hợp lệ.');else if(set.has(v))err(where+': trùng ID '+v);else set.add(v);};
  const prefabIds=new Set();
  for(const prefab of p.prefabs||[]){
    const o=prefab?.object;
    if(!prefab||!safeText(prefab.name)||!o||!PREFAB_TYPES.includes(o.type)||
      ![o.w,o.h].every(v=>Number.isFinite(v)&&v>=6)||
      (o.rules!=null&&(!Array.isArray(o.rules)||o.rules.some(r=>!r||!safeText(r.on)||!safeText(r.fx??'')||!safeText(r.cond??''))))){
      err('Prefab không hợp lệ.');continue;
    }
    id(prefab.id,prefabIds,'Prefab');
  }
  p.items.forEach((i,n)=>{ if(!i||typeof i!=='object'){err('Item '+n+' không hợp lệ.');return;} id(i.id,itemIds,'Item '+n); if(!safeText(i.name))err('Item '+n+': thiếu tên.'); });
  for(const [n,s] of p.scenes.entries()){
    if(!s||typeof s!=='object'){err('Scene '+n+' không hợp lệ.');continue;}
    id(s.id,sceneIds,'Scene '+n);
    if(!safeText(s.name))err('Scene '+n+': thiếu tên.');
    if(s.groundY!==undefined&&!Number.isFinite(s.groundY))err('Scene '+s.id+': Ground Y phải là số.');
    if(s.groundMode!==undefined&&!['auto','platforms'].includes(s.groundMode))err('Scene '+s.id+': groundMode không hợp lệ.');
    if(s.playZoom!==undefined&&(!Number.isFinite(s.playZoom)||s.playZoom<.15||s.playZoom>3))err('Gameplay zoom phải trong khoảng 0.15–3.');
    if(s.fallY!==undefined&&s.fallY!==null&&!Number.isFinite(s.fallY))err('Scene '+s.id+': Fall Y phải là số.');
    if(s.width!==undefined&&(!Number.isFinite(s.width)||s.width<=0))err('Scene '+s.id+': width legacy không hợp lệ.');
    if(s.height!==undefined&&(!Number.isFinite(s.height)||s.height<=0))err('Scene '+s.id+': height legacy không hợp lệ.');
    if(!Array.isArray(s.objects)){err('Scene '+s.id+': objects không phải mảng.');continue;}
    for(const [j,o] of s.objects.entries()){
      if(!o||typeof o!=='object'){err(s.id+' object '+j+': sai dữ liệu.');continue;}
      id(o.id,objectIds,s.id+' object '+j);
      if(!Object.hasOwn(TYPES,o.type))err(s.id+'/'+o.id+': loại object không hỗ trợ.');
      if(!['x','y','w','h'].every(k=>Number.isFinite(o[k]))||o.w<6||o.h<6)err(s.id+'/'+o.id+': hình học không hợp lệ.');
      for(const k of ['cond','showIf','watchIf','nearPicIf','nearPic','name','itemId','target','dir','locked']) if(o[k]!=null&&!safeText(o[k]))err(o.id+': '+k+' phải là text.');
      for(const k of ['editorHidden','editorLocked','startHidden']) if(o[k]!==undefined&&typeof o[k]!=='boolean')err(o.id+': '+k+' phải là boolean.');
      if(o.group!==undefined&&!idOk(o.group))err(o.id+': ID nhóm không hợp lệ.');
      if(o.slope!=null&&!Number.isFinite(Number(o.slope)))err(o.id+': độ dốc không hợp lệ.');
      if(o.rules!=null&&!Array.isArray(o.rules))err(o.id+': rules phải là mảng.');
      else for(const r of o.rules||[])if(!r||typeof r!=='object'||!safeText(r.on)||!safeText(r.fx??'')||!safeText(r.cond??''))err(o.id+': rule không hợp lệ.');
    }
    if(s.hints!==undefined&&(!Array.isArray(s.hints)||s.hints.some(h=>!safeText(h))))err(s.id+': hints phải là mảng text.');
  }
  for(const r of p.recipes||[])if(!r||typeof r!=='object'||!['a','b','out'].every(k=>safeText(r[k])))err('Công thức ghép không hợp lệ.');
  return problems;
}
function normalize(p){
  migrateTerrain(p);
  p.schemaVersion=6;
  p.singleItem=p.singleItem!==false;
  p.recipes??=[];
  p.title=typeof p.title==='string'?p.title:'Dự án puzzle';
  return p;
}
function lint(p){
  const structural=structuralErrors(p); if(structural.length)return structural.map(text=>({level:'error',text}));
  const list=[], push=(level,text,o,s)=>list.push({level,text,oid:o?.id,sid:s?.id});
  const items=new Set(p.items.map(x=>x.id)), scenes=new Set(p.scenes.map(x=>x.id)), objects=new Set(p.scenes.flatMap(s=>s.objects.map(o=>o.id)));
  const flagsSet=new Set(), flagsRead=[]; let ends=0;
  const checkCond=(str,o,s)=>{for(let t of (str||'').trim().split(/[\s,]+/).filter(Boolean)){t=t.replace(/^!/,'');if(t.startsWith('has:')){if(!items.has(t.slice(4)))push('error','Vật phẩm điều kiện không tồn tại: '+t,o,s);}else if(t.startsWith('role:')){if(!Object.hasOwn(roles,t.slice(5)))push('error','Vai trò không tồn tại: '+t,o,s);else if(t==='role:runner'&&!s.objects.some(x=>x.type==='partner'))push('warn','Vai trò trinh sát nhưng scene không có nhân vật thứ hai.',o,s);}else if(!idOk(t))push('error','Flag không hợp lệ: '+t,o,s);else flagsRead.push([t,o,s]);}};
  const recipes=new Set();
  for(const r of p.recipes){const k=[r.a,r.b].sort().join('|');if(!items.has(r.a)||!items.has(r.b)||!items.has(r.out))push('error','Công thức có item chưa khai báo.');if(r.a===r.b||[r.a,r.b].includes(r.out))push('error','Ghép yêu cầu hai nguyên liệu khác nhau và kết quả mới.');if(recipes.has(k))push('error','Cặp nguyên liệu bị lặp.');recipes.add(k);}
  if(p.singleItem&&p.recipes.length)push('warn','Ghép đồ chỉ hoạt động khi tắt Cầm 1 món.');
  for(const s of p.scenes){
    const createdIds=authoredCreateIds(s);
    const starts=s.objects.filter(o=>o.type==='player'), partners=s.objects.filter(o=>o.type==='partner');
    if(starts.length>1)push('error','Scene có nhiều điểm xuất phát.',starts[1],s);
    if(!starts.length)push('warn','Scene không có điểm xuất phát; dùng vị trí mặc định.',null,s);
    if(partners.length>1)push('error','Chỉ hỗ trợ một nhân vật thứ hai mỗi scene.',partners[1],s);
    if(!s.objects.some(o=>['platform','blocker','crate','lowceil'].includes(o.type)))push('warn','Scene không có sàn để đứng.',null,s);
    for(const o of s.objects){
      if(Number.isFinite(s.fallY)&&o.type==='player'&&o.y+o.h>=s.fallY)push('warn','Spawn đang dưới Fall Y.',o,s);
      if(o.type==='item'&&!items.has(o.itemId))push('error','Item chưa được khai báo: '+o.id,o,s);
      if(o.type==='door'&&!scenes.has(o.target))push('error','Cửa tới scene không tồn tại: '+o.target,o,s);
      if(o.type==='dogpost'&&!s.dog)push('warn','Chốt chó nhưng scene chưa bật chó đồng hành.',o,s);
      if(o.type==='door'&&[o.targetX,o.targetY].some(v=>v!=null&&v!==''&&!Number.isFinite(+v)))push('error','Tọa độ đến không hợp lệ.',o,s);
      for(const k of ['cond','showIf','watchIf','nearPicIf'])checkCond(o[k],o,s);
      let unconditional=new Set();
      for(const r of o.rules||[]){
        if(!onOpts(o.type).includes(r.on))push('error','Sự kiện không hỗ trợ: '+r.on,o,s);
        const ruleKey=r.on+'|'+(r.item||'');
        if(unconditional.has(ruleKey))push('warn','Luật bị che bởi luật không có điều kiện ở phía trên.',o,s);
        if(!r.cond?.trim())unconditional.add(ruleKey);
        if((r.on==='use'||(r.on==='hit'&&r.item))&&!items.has(r.item))push('error','Vật phẩm của luật không tồn tại.',o,s);
        checkCond(r.cond,o,s);
        for(const line of (r.fx||'').split('\n')){const t=line.trim();if(!t||t.startsWith('#'))continue;const [c,...a]=t.split(/\s+/), arg=a.join(' '), cmd=c.toLowerCase();
          if(!Object.hasOwn(ACTION_LABELS,cmd)){push('error','Hành động không hợp lệ: '+c,o,s);continue;}
          if(cmd==='create'){
            const data=readCreate(t.slice(c.length).trim()), template=data&&prefabTemplate(p,data.prefab);
            if(!template)push('error','Create cần prefab hợp lệ.',o,s);
            if(data?.id&&(!idOk(data.id)||objects.has(data.id)))push('error','ID từ Create không hợp lệ hoặc trùng object.',o,s);
            if(template?.type==='item'&&!items.has(data.itemId||template.itemId||p.items[0]?.id))push('error','Chọn vật phẩm cho Create.',o,s);
            if(template?.type==='door'&&!scenes.has(data.target||template.target))push('error','Chọn scene đến cho Create.',o,s);
          }
          if(['set','unset'].includes(cmd)){if(!idOk(arg))push('error','Flag không hợp lệ: '+arg,o,s);else if(cmd==='set')flagsSet.add(arg);}
          if(['give','take'].includes(cmd)&&!items.has(arg))push('error','Item lệnh không tồn tại: '+arg,o,s);
          if(['hide','show'].includes(cmd)&&arg&&!objects.has(arg)&&!createdIds.has(arg))push('error','Object lệnh không tồn tại: '+arg,o,s);
          if(['say','pic'].includes(cmd)&&a[0]?.startsWith('@')&&!objects.has(a[0].slice(1))&&!createdIds.has(a[0].slice(1))&&a[0]!=='@player')push('error','Đối tượng thoại không tồn tại: '+a[0],o,s);
          if(cmd==='goto'&&(!scenes.has(a[0])||a.slice(1).some(v=>!Number.isFinite(+v))||a.length>3))push('error','goto sai scene hoặc tọa độ.',o,s);
          if(cmd==='zoom'&&(a.length>4||(a[0]!==undefined&&a[0]!=='reset'&&(!Number.isFinite(+a[0])||+a[0]<.15||+a[0]>3))||a.slice(1).some(v=>!Number.isFinite(+v))||(a[1]!==undefined&&(+a[1]<.2||+a[1]>30))))push('error','zoom dùng tỉ lệ 0.15–3, tốc độ 0.2–30 và tọa độ tùy chọn.',o,s);
          if(cmd==='sound'&&!['chime','tap'].includes(arg))push('error','sound chỉ hỗ trợ chime hoặc tap.',o,s);
          if(cmd==='cutscene'&&(!Number.isFinite(+a[0])||+a[0]<.1||+a[0]>30))push('error','cutscene cần thời lượng 0.1–30 giây.',o,s);
          if(cmd==='end')ends++;
        }
      }
    }
  }
  flagsRead.forEach(([f,o,s])=>{if(!flagsSet.has(f))push('warn','Flag được đọc nhưng không có lệnh set: '+f,o,s);});
  if(!ends)push('warn','Không có lệnh end trong dự án.');
  return list;
}
// V4 world and camera. No fixed scene rectangle; viewport = world-to-screen mapping.
// Existing coordinates remain X right / Y down for old JSON compatibility.
