const sceneById = id => P.scenes.find(s=>s.id===id);
const scene = () => sceneById(mode==='play' ? S.scene : cur);

function replaceProject(project){
  P=normalize(project);
  cur=P.scenes[0].id;
  selId=null;
  clipboard=[];
  sceneCameras.clear();
  cameraScene=null;
  save();
  renderAll();
}

$('#sceneSel').onchange=e=>{rememberCamera();cur=e.target.value;selId=null;renderAll();};
$('#bAddScene').onclick = () => {
  rememberCamera();const id=uid('scene');
  P.scenes.push({id,name:'Scene '+(P.scenes.length+1),groundMode:'platforms',climbMax:30,groundY:0,objects:[{id:uid('start'),type:'player',x:-15,y:-60,w:30,h:60},{id:uid('floor'),type:'platform',name:'Sàn bắt đầu',x:-320,y:0,w:640,h:18}]});
  cur = id; selId=null; save(); renderAll();
};
$('#bDelScene').onclick = () => {
  if (P.scenes.length<2) return alert('Phải còn ít nhất 1 scene.');
  if (!confirm('Xoá scene "'+sceneById(cur).name+'"?')) return;
  P.scenes = P.scenes.filter(s=>s.id!==cur); cur = P.scenes[0].id; selId=null; save(); renderAll();
};
