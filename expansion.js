/* RIFTRUNNER EXPANSION PACK — additive only; original game code remains intact. */
(()=>{
'use strict';
let training=false, trainingDone=false, trainingToast=0, ambience=[];
const originalMenu=menu;
menu=function(){
  originalMenu();
  requestAnimationFrame(()=>{
    const actions=document.querySelector('.simple-actions');
    if(!actions || document.getElementById('rift-expansion-actions')) return;
    const group=document.createElement('div');
    group.id='rift-expansion-actions';
    group.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px auto;max-width:340px';
    group.innerHTML='<button class="g" onclick="startRiftTraining()">TRAINING ARENA</button><button onclick="startRiftExpansion()">RIFT EXPEDITION+</button>';
    actions.after(group);
    const note=document.createElement('div');
    note.textContent='EXPANSION PACK · MORE EXPLORATION · NEW CHALLENGES';
    note.style.cssText='color:#79dce8;font-size:10px;letter-spacing:.16em;margin-top:8px';
    group.after(note);
  });
};
window.startRiftTraining=function(){
  training=true;trainingDone=false;
  startWorld(false);
  toast('TRAINING: MOVE, JUMP, COLLECT, FIGHT');
};
window.startRiftExpansion=function(){
  training=false;trainingDone=true;
  startWorld(false);
  toast('RIFT EXPEDITION+ · EXPLORE ALL 10 REGIONS');
};
/* Expanded ambience: layered drifting motes and biome-specific light. */
const originalDraw=draw;
draw=function(){
  originalDraw();
  if(!L || !['play','pause'].includes(st) || !g) return;
  g.save();
  const biome=worldMode && typeof regionAt==='function' ? regionAt(p.x) : null;
  const palette=biome ? TH[biome.w] : TH[L.w||0];
  for(let i=0;i<34;i++){
    const x=((i*127+tk*(.18+(i%4)*.035)-cam*.11)%(VW+30)+VW+30)%(VW+30)-15;
    const y=(i*67+Math.sin(tk/45+i)*18+VH+30)%(VH+30)-15;
    g.globalAlpha=.12+(i%5)*.035;
    g.fillStyle=palette[2];
    g.beginPath();g.arc(x,y,1+(i%3)*.55,0,Math.PI*2);g.fill();
  }
  g.globalAlpha=1;
  /* Subtle cinematic vignette and edge lighting. */
  const v=g.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.25,VW/2,VH/2,VW*.72);
  v.addColorStop(0,'rgba(0,0,0,0)');
  v.addColorStop(1,'rgba(0,0,8,.28)');
  g.fillStyle=v;g.fillRect(0,0,VW,VH);
  if(training && !trainingDone){
    g.fillStyle='rgba(3,10,22,.88)';g.fillRect(VW/2-250,132,500,106);
    g.strokeStyle='#70e8f2';g.lineWidth=2;g.strokeRect(VW/2-250,132,500,106);
    txt('RIFT TRAINING',VW/2,160,21,'#8ff');
    txt('A / D MOVE   ·   SPACE JUMP   ·   C MELEE',VW/2,190,13,'#fff');
    txt('J / X CAST   ·   R RELOAD   ·   E INTERACT',VW/2,212,13,'#ffe18a');
    txt('REACH THE FIRST CHECKPOINT TO COMPLETE TRAINING',VW/2,228,10,'#9fc');
    if(p && p.x>900){
      trainingDone=true;training=false;
      try{localStorage.setItem('riftrunner_training_v1','1')}catch(e){}
      toast('TRAINING COMPLETE · GOOD LUCK, AHMED!');
    }
  }
  if(worldMode){
    const x=VW-18,y=92;
    g.fillStyle='rgba(3,10,20,.72)';g.fillRect(x-178,y-16,168,28);
    g.strokeStyle='#72dce8';g.strokeRect(x-178,y-16,168,28);
    txt('EXPEDITION ENGINE  ·  10 REGIONS',x-94,y+3,10,'#bafaff');
  }
  g.restore();
};
/* Extra quality-of-life: quick fullscreen and pause-safe autosave. */
addEventListener('keydown',e=>{
  if(e.code==='F10' && !e.repeat){
    if(!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(()=>{});
    else document.exitFullscreen?.().catch(()=>{});
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && L && typeof saveProgress==='function' && ['play','pause','shop'].includes(st)) saveProgress();
});
})();
