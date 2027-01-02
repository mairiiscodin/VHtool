function solids(exclude){
  return sceneObjs().filter(o => SOLID.includes(o.type) && o.id!==exclude && isVis(o)).map(o => ({o, ...geom(o), w:o.w, h:o.h}));
}
// mặt đi được: y1 ở mép trái, y2 ở mép phải (sàn dốc có y1 ≠ y2)
function surfaces(exclude){
  const sc = scene(), arr = sc.groundMode==='platforms'?[]:[{x1:-Infinity,x2:Infinity,y1:sc.groundY,y2:sc.groundY,id:'_ground'}];
  for (const o of sceneObjs()){
    if (o.id===exclude || !isVis(o) || !['platform','crate','blocker','lowceil'].includes(o.type)) continue;
    const g = geom(o), dy = o.type==='platform' ? (+o.slope || 0) : 0;
    arr.push({x1:g.x, x2:g.x+o.w, y1:g.y, y2:g.y+dy, id:o.id});
  }
  return arr;
}
const surfY = (s, x) => s.y1===s.y2||s.x2===s.x1 ? s.y1 : s.y1 + (s.y2-s.y1) * (x-s.x1) / (s.x2-s.x1);
const supportAt = (x, y, exclude) => surfaces(exclude).find(s => x>=s.x1 && x<=s.x2 && Math.abs(surfY(s,x)-y)<=2);
function landOn(x, from, to, exclude){
  let best = null;
  for (const s of surfaces(exclude)){
    if (x<s.x1 || x>s.x2) continue;
    const y = surfY(s, x);
    if (y>=from-0.5 && y<=to && (!best || y<best.y)) best = {y, id:s.id};
  }
  return best;
}
// đang đứng trên mặt nào đó và đi ngang dx: trả về độ cao chân mới để bám theo dốc (null = hụt chân)
function follow(x, y, dx, exclude){
  const win = Math.abs(dx)*3 + 2; let best = null;
  for (const s of surfaces(exclude)){
    if (x<s.x1 || x>s.x2) continue;
    const sy = surfY(s, x);
    if (sy>=y-win && sy<=y+win && (best===null || sy<best)) best = sy;
  }
  return best;
}
function surfaceBelow(x, y){const s=landOn(x,y,Infinity);return s?s.y:null;}
function sweep(x1, x2, dx, top, bottom, exclude){
  for (const s of solids(exclude)){
    if (!(top < s.y+s.h-0.5 && bottom > s.y+0.5)) continue;
    if (dx>0 && x2<=s.x+0.5 && x2+dx>s.x) dx = Math.max(0, s.x-x2);
    if (dx<0 && x1>=s.x+s.w-0.5 && x1+dx<s.x+s.w) dx = Math.min(0, s.x+s.w-x1);
  }
  return dx;
}
function boxFree(x, top, bottom, exclude){
  return !solids(exclude).some(s => s.x < x+PW && s.x+s.w > x-PW && top < s.y+s.h-0.5 && bottom > s.y+0.5);
}
const canStand = () => boxFree(S.px, S.py-STAND, S.py);
function ladderAvail(up){
  for (const o of sceneObjs()){
    if (o.type!=='ladder' || !isVis(o)) continue;
    const g = geom(o);
    if (S.px < g.x-8 || S.px > g.x+o.w+8) continue;
    if (up && S.py > g.y+1 && S.py <= g.y+o.h+2) return o;
    if (!up && S.py >= g.y-2 && S.py < g.y+o.h-1) return o;
  }
  return null;
}
function findClimb(){
  if (S.crouch || S.grab || S.ladder || S.climb || S.aim) return null;
  const sc = scene();
  const reachExtra = setting(sc.climbReach,20,0,200);
  const min = setting(sc.climbMin,8,1,300);
  const max = setting(sc.climbMax,CLIMB,min,300);
  let best = null;
  for (const s of surfaces()){
    if (s.x2-s.x1 < PW*2) continue;
    const reach = S.dir>0 ? (s.x1 <= S.px+PW+reachExtra && s.x2 >= S.px) : (s.x2 >= S.px-PW-reachExtra && s.x1 <= S.px);
    if (!reach) continue;
    const nx = Math.min(Math.max(S.px, s.x1+PW), s.x2-PW), y = surfY(s, nx);
    if (S.py-y < min || S.py-y > max) continue;
    if (!boxFree(nx, y-STAND, y) || !boxFree(S.px,y-STAND,y)) continue;
    if (Math.abs(sweep(S.px-PW,S.px+PW,nx-S.px,y-STAND,y)- (nx-S.px)) > .01) continue;
    if (!best || y > best.y) best = {y, nx};
  }
  return best;
}
function crateAdj(){
  if (S.ladder || S.crouch) return null;
  for (const o of sceneObjs()){
    if (o.type!=='crate' || !isVis(o)) continue;
    const g = geom(o);
    if (Math.abs(g.y+o.h - S.py) > 20) continue;
    if (S.px+PW >= g.x-14 && S.px+PW <= g.x+2) return o;
    if (S.px-PW <= g.x+o.w+14 && S.px-PW >= g.x+o.w-2) return o;
  }
  return null;
}
function setCrouch(v){
  S.standPending = false;
  if (v){ S.crouch = true; S.grab = null; S.vx = clamp(S.vx,-crouchSpeed(),crouchSpeed()); }
  else if (S.crouch){
    if (canStand()) S.crouch = false;
    else {
      S.standPending = !!scene().autoStand;
      say0('Chỗ này thấp quá, không đứng dậy được.');
    }
  }
}
const crouchSpeed = () => setting(scene().crouchSpeed,110,1,600);

let cueContext;
function playCue(name){
  if (!window.AudioContext || !['tap','chime'].includes(name)) return;
  cueContext ||= new AudioContext();
  if (cueContext.state==='suspended') cueContext.resume().catch(()=>{});
  const osc = cueContext.createOscillator(), gain = cueContext.createGain();
  const start = cueContext.currentTime, duration = name==='tap' ? .06 : .18;
  osc.frequency.setValueAtTime(name==='tap' ? 340 : 660,start);
  osc.frequency.exponentialRampToValueAtTime(name==='tap' ? 120 : 990,start+duration);
  gain.gain.setValueAtTime(.001,start);
  gain.gain.exponentialRampToValueAtTime(.07,start+.01);
  gain.gain.exponentialRampToValueAtTime(.001,start+duration);
  osc.connect(gain).connect(cueContext.destination);
  osc.start(start); osc.stop(start+duration);
}

// ---- ném ----
