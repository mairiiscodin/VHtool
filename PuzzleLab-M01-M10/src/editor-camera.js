let viewportSize;
function measureViewport(){
  const v=$('#view');
  viewportSize={w:Math.max(1,v.clientWidth),h:Math.max(1,v.clientHeight)};
}
function viewSize(){
  if(!viewportSize)measureViewport();
  return viewportSize;
}
function viewLocal(e){const r=$('#view').getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
function screenToWorld(x,y){const {w,h}=viewSize();return {x:camera.x+(x-w/2)/zoom,y:camera.y+(y-h/2)/zoom};}
function worldToScreen(x,y){const {w,h}=viewSize();return {x:(x-camera.x)*zoom+w/2,y:(y-camera.y)*zoom+h/2};}
function eventWorld(e){const p=viewLocal(e);return screenToWorld(p.x,p.y);}
function applyCamera(){
  const v=$('#viewportGrid'),box=$('#scene'),{h}=viewSize(),origin=worldToScreen(0,0);
  box.style.transform='translate('+origin.x+'px,'+origin.y+'px) scale('+zoom+')';
  // Adaptive grid: minor cells stay readable as the zoom changes.
  let unit=10;while(unit*zoom<24)unit*=5;while(unit*zoom>130&&unit>1)unit/=5;
  const minor=unit*zoom,major=minor*5,mod=(n,d)=>((n%d)+d)%d;
  v.style.setProperty('--grid-size',minor+'px');v.style.setProperty('--grid-major',major+'px');
  v.style.setProperty('--grid-x',mod(origin.x,minor)+'px');v.style.setProperty('--grid-y',mod(origin.y,minor)+'px');
  v.style.setProperty('--major-x',mod(origin.x,major)+'px');v.style.setProperty('--major-y',mod(origin.y,major)+'px');
  $('#worldAxisX').style.top=origin.y+'px';$('#worldAxisY').style.left=origin.x+'px';
  const originLabel=$('#originLabel');originLabel.style.left=(origin.x+5)+'px';originLabel.style.top=(origin.y+4)+'px';
  const sc=scene(),g=$('#worldGround'),gy=worldToScreen(0,sc.groundY).y;
  g.hidden=sc.groundMode==='platforms'||gy>h;g.style.top=Math.max(0,gy)+'px';g.style.borderTopStyle=gy<0?'none':'solid';
  const pos=mouseScreen?screenToWorld(mouseScreen.x,mouseScreen.y):camera;
  $('#worldCoords').textContent='X '+Math.round(pos.x)+' · Y '+Math.round(pos.y);
  $('#worldMode').textContent=(sc.groundMode==='platforms'?'Platform tường minh':'Mặt đất vô hạn')+' · Grid '+unit;
  $('#zoomText').textContent=zoom<.1?(zoom*100).toFixed(1)+'%':Math.round(zoom*100)+'%';
}
function setZoom(value,sx,sy){
  if(mode==='play'&&S.zoomCue)S.zoomCue.target=Math.max(.15,Math.min(3,value));
  const {w,h}=viewSize();sx??=w/2;sy??=h/2;
  const p=screenToWorld(sx,sy);zoom=mode==='play'?Math.min(3,Math.max(.15,value)):Math.min(5,Math.max(.00000001,value));
  camera={x:p.x-(sx-w/2)/zoom,y:p.y-(sy-h/2)/zoom};applyCamera();
}
function fitScene(){
  const b=worldBounds(),{w,h}=viewSize();
  zoom=Math.max(.00000001,Math.min(1.5,(Math.max(20,w-96))/Math.max(1,b.maxX-b.minX),(Math.max(20,h-100))/Math.max(1,b.maxY-b.minY)));
  camera={x:(b.minX+b.maxX)/2,y:(b.minY+b.maxY)/2};mouseScreen=null;applyCamera();
}
function focusObject(o){
  if(!o)return;const {w,h}=viewSize();
  const slope=o.type==='platform'?Number(o.slope)||0:0;
  zoom=Math.min(2,Math.max(.001,Math.min(Math.max(1,zoom),Math.max(20,w-88)/Math.max(o.w,80),Math.max(20,h-100)/Math.max(o.h+Math.abs(slope),80))));
  camera={x:o.x+o.w/2,y:o.y+(o.h+slope)/2};mouseScreen=null;applyCamera();
}
function rememberCamera(){if(mode==='edit'&&cameraScene)sceneCameras.set(cameraScene,{x:camera.x,y:camera.y,z:zoom});}
function restoreEditorCamera(){cameraScene=cur;const p=sceneCameras.get(cur);if(p){camera={x:p.x,y:p.y};zoom=p.z;applyCamera();}else fitScene();}
function setEditorTool(tool){editorTool=tool;updateToolUI();}
function updateToolUI(){
  for(const [t,id] of Object.entries({select:'toolSelect',pan:'toolPan',platform:'toolPlatform'}))$('#'+id).classList.toggle('on',editorTool===t);
  const v=$('#view');v.classList.toggle('panTool',mode==='edit'&&(panHeld||editorTool==='pan'));
  v.classList.toggle('drawTool',mode==='edit'&&!panHeld&&editorTool==='platform');
}
