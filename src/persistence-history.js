let P = normalize(load() || labLevel('sluice'));
let cur = P.scenes[0].id, selId = null, mode = 'edit', S = null, showTrig = false;
let divs = Object.create(null), hist = [JSON.stringify(P)];
const $ = s => document.querySelector(s);
const el = (tag, props={}, ...kids) => { const e=document.createElement(tag); Object.assign(e, props); kids.forEach(k=>e.append(k)); return e; };
const num = v => v!=='' && v!=null && !isNaN(+v);

function load(){
  for(const key of [KEY,'ripple-puzzle-lab-v4','ripple-puzzle-lab-v3','vh-puzzle-sandbox-v2','vh-puzzle-sandbox']){
    try {
      const raw=localStorage.getItem(key);
      if(!raw)continue;
      const project=JSON.parse(raw);
      if(!structuralErrors(project).length)return project;
    } catch {}
  }
  return null;
}
function save(){
  const s = JSON.stringify(P);
  let stored=true;try { localStorage.setItem(KEY, s); } catch {stored=false;}
  if (hist[hist.length-1] !== s){ hist.push(s); redoStack=[]; if (hist.length>100) hist.shift(); }
  $('#saveStatus').textContent=stored?'Đã lưu cục bộ':'Lưu cục bộ thất bại · hãy xuất JSON'; $('#bRedo').disabled=!redoStack.length;
}
function undo(){
  if (mode!=='edit'||hist.length<2) return;
  redoStack.push(hist.pop()); P = normalize(JSON.parse(hist[hist.length-1])); try { localStorage.setItem(KEY, hist[hist.length-1]); } catch {}
  if (!sceneById(cur)) cur = P.scenes[0].id;
  if (!sceneById(cur).objects.some(o=>o.id===selId)) selId = null;
  renderAll();
}
function redo(){if(!redoStack.length||mode!=='edit')return;const data=redoStack.pop();hist.push(data);P=normalize(JSON.parse(data));try{localStorage.setItem(KEY,data)}catch{};if(!sceneById(cur))cur=P.scenes[0].id;if(!sceneById(cur).objects.some(o=>o.id===selId))selId=null;renderAll();}
