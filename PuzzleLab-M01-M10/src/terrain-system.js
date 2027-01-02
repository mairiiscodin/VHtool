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
function fallLimit(sc=scene()){return sc.groundMode==='platforms'&&Number.isFinite(sc.fallY)?sc.fallY:Math.max(worldBounds(sc).maxY,sc.groundMode==='platforms'?-Infinity:sc.groundY)+600;}
