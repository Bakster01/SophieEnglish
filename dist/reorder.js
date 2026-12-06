export function moveWord(words,from,to){
 const next=[...words];
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=next.length||to<0||to>=next.length)return next;
 const [word]=next.splice(from,1);next.splice(to,0,word);return next;
}

export function insertionIndex(rects,{x,y}){
 for(let i=0;i<rects.length;i++){
  const r=rects[i];
  if(y<r.top||y<=r.top+r.height&&x<r.left+r.width/2)return i;
 }
 return rects.length;
}

// Pointer events cover mouse, touch and pen without native HTML drag-and-drop.
export function attachWordReorder(zone,onMove){
 let drag=null,suppressClick=false;
 const buttons=()=>[...zone.querySelectorAll('.selected-word')];
 function clearMarks(){for(const el of buttons())el.classList.remove('drop-before','drop-after');}
 function cleanup(){
  if(!drag)return;
  const state=drag;drag=null;state.ghost?.remove();state.button.classList.remove('word-dragging');clearMarks();
  if(state.button.hasPointerCapture?.(state.pointerId))state.button.releasePointerCapture(state.pointerId);
 }
 zone.addEventListener('pointerdown',event=>{
  const button=event.target.closest('.selected-word');
  if(!button||!zone.contains(button)||event.button!==0||event.isPrimary===false||drag)return;
  suppressClick=false;
  drag={button,pointerId:event.pointerId,x:event.clientX,y:event.clientY,from:buttons().indexOf(button),to:null,active:false};
  button.setPointerCapture(event.pointerId);
 });
 zone.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.pointerId)return;
  if(!drag.active&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8)return;
  if(!drag.active){
   drag.active=true;suppressClick=true;
   const r=drag.button.getBoundingClientRect();
   drag.offsetX=drag.x-r.left;drag.offsetY=drag.y-r.top;
   drag.ghost=document.createElement('div');drag.ghost.className='word word-drag-ghost';drag.ghost.textContent=drag.button.textContent;drag.ghost.lang='en';drag.ghost.setAttribute('aria-hidden','true');drag.ghost.style.width=r.width+'px';drag.ghost.style.height=r.height+'px';document.body.append(drag.ghost);
   drag.button.classList.add('word-dragging');
  }
  event.preventDefault();
  drag.ghost.style.left=event.clientX-drag.offsetX+'px';drag.ghost.style.top=event.clientY-drag.offsetY+'px';
  const others=buttons().filter(el=>el!==drag.button);
  const bounds=zone.getBoundingClientRect();
  const inside=event.clientX>=bounds.left-24&&event.clientX<=bounds.right+24&&event.clientY>=bounds.top-24&&event.clientY<=bounds.bottom+24;
  drag.to=inside?insertionIndex(others.map(el=>el.getBoundingClientRect()),{x:event.clientX,y:event.clientY}):null;
  clearMarks();
  if(drag.to!==null){if(drag.to<others.length)others[drag.to].classList.add('drop-before');else others.at(-1)?.classList.add('drop-after');}
 });
 zone.addEventListener('pointerup',event=>{
  if(!drag||event.pointerId!==drag.pointerId)return;
  const {active,from,to}=drag;cleanup();
  if(active){event.preventDefault();if(to!==null&&to!==from)onMove(from,to);}
 });
 zone.addEventListener('pointercancel',()=>{suppressClick=!!drag?.active;cleanup();});
 zone.addEventListener('lostpointercapture',()=>{if(drag){suppressClick=drag.active;cleanup();}});
 // The synthetic click after a drag must never return the moved word to the bank.
 zone.addEventListener('click',event=>{if(suppressClick){suppressClick=false;event.preventDefault();event.stopImmediatePropagation();}},true);
 zone.addEventListener('contextmenu',event=>{if(event.target.closest('.selected-word'))event.preventDefault();});
 zone.addEventListener('keydown',event=>{
  const button=event.target.closest('.selected-word');
  if(!button||!event.altKey||!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();const from=buttons().indexOf(button);const to=from+(event.key==='ArrowLeft'?-1:1);
  if(to>=0&&to<buttons().length)onMove(from,to);
 });
 return cleanup;
}
