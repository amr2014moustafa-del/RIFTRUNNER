/* RIFTRUNNER quality-of-life additions.
   Keep the original title background and avoid adding extra menu panels or visual clutter. */
(()=>{
'use strict';
addEventListener('keydown',e=>{
  if(e.code==='F10' && !e.repeat){
    if(!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(()=>{});
    else document.exitFullscreen?.().catch(()=>{});
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && typeof saveProgress==='function' && L && ['play','pause','shop'].includes(st)){
    try{saveProgress()}catch(e){}
  }
});
})();