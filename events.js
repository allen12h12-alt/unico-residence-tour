'use strict';
function full(){
 if(document.fullscreenElement)document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('请使用浏览器的全屏功能'));
 else notice('请使用浏览器的全屏功能')
}
document.addEventListener('fullscreenchange',()=>$$('[data-do="full"]').forEach(b=>b.innerHTML=icon(document.fullscreenElement?'shrink':'full')));
const handlers={...studioEvents,...catalogEvents,...angleEvents,
 full:()=>{if(sheet.open&&$('.cover-index',sheet))sheet.close();full()},menu:()=>menuState(!nav.classList.contains('open')),close:()=>light.open?light.close():sheet.close(),
 back:()=>setSlide(hero-1),forward:()=>setSlide(hero+1),slide:n=>{sheet.close();setSlide(+n)},enter:()=>toRoom(slides[hero][2]),
 directory,spaces:spacePicker,features,note,concept,goto:go,deck:v=>{if($('.cover-index',sheet))sheet.close();deck(Number(v)||1)},
 planLink:n=>{planMode=+n;go("plan")},plan:n=>{planMode=+n;render()},
 room:n=>{if(light.open)light.close();if(sheet.open)sheet.close();toRoom(+n)},version:n=>{version=+n;loadRoom(true)},
 map:(_,b)=>{let m=$('.map');m.hidden=!m.hidden;b.classList.toggle('selected',!m.hidden);b.setAttribute('aria-pressed',!m.hidden)},
 rotate:(_,b)=>{let v=b.classList.toggle('selected');b.setAttribute('aria-pressed',v);walk.spin(v)},
 mag:()=>walk.scale(1.16),min:()=>walk.scale(1/1.16),origin:()=>walk.reset(),
 rn:()=>nextRoom(1),rp:()=>nextRoom(-1),
 dimension:()=>show([{title:'家具布置平面',src:'doc/plan.webp'}]),
 samples:()=>show(sampleList),
 details:n=>show([{title:slides[hero][1],src:photo(+n)}]),
 album:n=>{group=+n;paintGrid();let b=$('.tabs .selected');scrollThumb(b)},
 show:i=>show(imgs,+i),linkedSheets:()=>{stopPlay();window.openDrawingsForPhoto(lightList[lightAt].src)},
 zin:()=>zoomTo(zoom*1.3),zout:()=>zoomTo(zoom/1.3),zreset:()=>zoomTo(1),
 lprev:()=>paintLight(-1),lnext:()=>paintLight(1),auto:(_,b)=>togglePlay(b)
};
document.addEventListener('click',e=>{
 if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}
 let a=e.target.closest('header a');if(a){menuState(false);if(a.hash==='#'+route){e.preventDefault();window.scrollTo(0,0)}return}
 if(nav.classList.contains('open')&&!e.target.closest('.mobile-menu'))menuState(false);
 let b=e.target.closest('[data-do]');if(!b)return;
 let [act,arg]=b.dataset.do.split(':');handlers[act]?.(arg,b)
});
document.addEventListener('keydown',e=>{
 if(passage&&!light.open){
  if(e.key==='Escape'){e.preventDefault();cancelPassage()}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();passage.skip()}
  return
 }
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return;
 if(nav.classList.contains('open')){if(e.key==='Escape'){menuState(false);$('.mobile-menu').focus()}return}
 if(e.key==='Escape'){if(route==='tour'&&!light.open&&!sheet.open&&!$('.map').hidden)handlers.map(null,$('[data-do="map"]'));return}
 let n=({ArrowLeft:-1,ArrowRight:1,PageDown:1,PageUp:-1})[e.key];
 if(light.open){if(n){e.preventDefault();paintLight(n)}if(e.key==='+'||e.key==='=')zoomTo(zoom*1.2);if(e.key==='-')zoomTo(zoom/1.2);return}
 if(sheet.open)return;
 if(n&&(route==='home'||route==='tour'))e.preventDefault();
 if(n&&route==='home')setSlide(hero+n);
 if(n&&route==='tour')e.key.startsWith('Page')?nextRoom(n):walk.shift(n*.14);
 if(e.key.toLowerCase()==='f')full()
});
window.addEventListener('hashchange',render);
render();
