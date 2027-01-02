function exec(fx, self){
  let ended = null;
  for (const line of (fx||'').split('\n')){
    const t = line.trim(); if (!t || t.startsWith('#')) continue;
    const [cmd, ...rest] = t.split(/\s+/); const arg = rest.join(' ');
    switch (cmd.toLowerCase()){
      case 'create': createFromPrefab(readCreate(t.slice(cmd.length).trim()),self); break;
      case 'say': case 'pic': {
        let tg = cmd.toLowerCase()==='say' ? 'player' : (self?.id || 'player'), txt = arg;
        const m = arg.match(/^@(\S+)\s*(.*)$/); if (m){ tg = m[1]; txt = m[2]; }
        bubble(tg, cmd.toLowerCase(), txt); log((cmd.toLowerCase()==='say'?'💬 ':'🖼 ')+(tg!=='player'?tg+': ':'')+txt); break; }
      case 'objective': case 'objectivepic': {
        const timed = num(rest[0]);
        const text = timed ? rest.slice(1).join(' ') : arg;
        const seconds = timed ? setting(rest[0],0,0,3600) : 0;
        S.objective = text ? {kind:cmd.toLowerCase()==='objectivepic' ? 'pic' : 'say', text, until:seconds ? performance.now()+seconds*1000 : 0} : null;
        break;
      }

      case 'zoom': {
        const target = rest[0]==='reset' ? scene().playZoom??1 : setting(rest[0],scene().playZoom??1,.15,3);
        S.zoomCue={target,rate:setting(rest[1],6,.2,30),x:num(rest[2])?+rest[2]:null,y:num(rest[3])?+rest[3]:null};
        break;
      }
      case 'sound': playCue(arg); break;
      case 'cutscene': {
        const seconds = setting(rest[0],2,.1,30);
        S.cutsceneUntil = performance.now()+seconds*1000;
        S.vx = 0;
        keys.clear();
        if (S.aim) cancelAim();
        if (rest.length>1) bubble('player','say',rest.slice(1).join(' '),seconds*1000);
        break;
      }
      case 'set': if(!idOk(arg)){log('Flag không hợp lệ: '+arg,true);break;} S.flags[arg]=true; log('⚑ set '+arg); break;
      case 'unset': delete S.flags[arg]; log('⚑ unset '+arg); break;
      case 'give': giveItem(arg); break;
      case 'take': removeItem(arg); log('－ '+itemName(arg)); break;
      case 'hide': if(!objById(arg||self?.id)){log('Object không tồn tại: '+arg,true);break;} S.vis[arg||self.id]=false; log('ẩn '+(arg||self.id)); break;
      case 'show': if(!objById(arg||self?.id)){log('Object không tồn tại: '+arg,true);break;} S.vis[arg||self.id]=true; log('hiện '+(arg||self.id)); break;
      case 'goto': if(goto(rest[0],rest[1],rest[2])){refresh();return;} break;
      case 'checkpoint': S.needCP = true; log('⛳ checkpoint'); break;
      case 'noise': { const g=geom(self); noise(g.x+self.w/2, g.y+self.h); break; }
      case 'end': ended = arg || 'Hoàn thành!'; break;
      default: log('Lệnh không hiểu: '+t, true);
    }
  }
  refresh();
  if (ended){ log('🏁 '+ended); $('#endText').textContent = ended; $('#endov').style.display='flex'; }
}
function findRule(o, on, item){
  return (o.rules||[]).find(r => r.on===on && (on==='use' ? r.item===item : on==='hit' ? (!r.item || r.item===item) : true) && cond(r.cond));
}
function runRule(o, on, item){
  const r = findRule(o, on, item); if (!r) return false;
  log(`⚙ ${o.id} · ${on}${item?' '+item:''}`);
  exec(r.fx, o); return true;
}
