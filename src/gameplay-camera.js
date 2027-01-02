function updateGameplayCamera(dt){
  const cue=S.zoomCue;
  const target={x:cue?.x??S.px,y:cue?.y??S.py-90};
  if (cue){
    zoom+=(cue.target-zoom)*(1-Math.exp(-cue.rate*dt));
    if(Math.abs(cue.target-zoom)<.001) zoom=cue.target;
  }
  if(cameraSnap){
    camera=target;
    cameraSnap=false;
  }else if(!S.aim || cue){
    const blend=1-Math.exp(-(cue?.rate??12)*dt);
    camera.x+=(target.x-camera.x)*blend;
    camera.y+=(target.y-camera.y)*blend;
  }
}
