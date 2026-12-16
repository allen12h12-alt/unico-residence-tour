'use strict';
let imgs=[],galleryLarge=false;
function gallery(){
 const labels=['全部',...albums.map(a=>a[0])];
 const views=[['grid','紧凑网格','grid'],['large','一列大图','photo']];
 const tools='<div class="galleryTools"><span class="galleryCount" aria-live="polite" aria-atomic="true"></span>'+
  '<div class="layoutSwitch galleryViews" role="group" aria-label="图集视图">'+views.map(([view,label,id])=>
   '<button type="button" class="plain" data-view="'+view+'" title="'+label+'" aria-label="'+label+'">'+icon(id)+'</button>'
  ).join('')+'</div></div>';
 main.innerHTML='<div class="wrap">'+wrap('Interior collection','空间图集',tools)+
  '<div id="pictures">'+choices(labels,group,'album','tabs')+'<div class="grid"></div></div></div>';
 const tabs=$('#pictures .tabs');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','按空间筛选');
 $$('.galleryViews button').forEach(b=>b.onclick=()=>{
  const large=b.dataset.view==='large';
  if(galleryLarge!==large){galleryLarge=large;paintGrid()}
 });
 paintGrid();
 if(group)scrollThumb($('.selected',tabs))
}
function paintGrid(){
 const pictures=$('#pictures'),grid=$('.grid',pictures);
 // Keep the same tab buttons and their horizontal scroll position while filtering.
 if(grid.childElementCount){
  const delta=pictures.getBoundingClientRect().top-$('header').getBoundingClientRect().bottom;
  if(delta<0)window.scrollBy({top:delta,behavior:'instant'})
 }
 $$('.tabs button',pictures).forEach((b,i)=>{
  b.classList.toggle('selected',i===group);b.setAttribute('aria-pressed',i===group)
 });
 $$('.galleryViews button').forEach(b=>{
  const active=(b.dataset.view==='large')===galleryLarge;
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
 });
 const select=group?[albums[group-1]]:albums;
 imgs=select.flatMap(([name,ids,room])=>ids.map((id,i)=>{
 let label=name==='套卧'?'套卧 '+(i>=2?'2':'1'):name==='餐厨'?(i>=5?'厨房':'餐厅'):name==='玄关'?(i>1?'电梯厅':'玄关'):name==='家务区'?(i===2?'储物间':'生活阳台'):name==='卫浴'?(i>=3?'公卫':'主卫'):name==='主卧'&&i>=3?'衣帽间':name;
 const ratio=id==='doc/s23.webp'?'1700/1203':id===34?'2048/1151':'16/9';
 return {src:photo(id),small:photoSmall(id),ratio,title:label,sub:typeof id==='string'?(id.startsWith('r')?'0803 · 效果图':'终稿 · 原页'):'0805 · 效果图',point:photoPoint(id,room)}
 }));

 $('.galleryCount').textContent=imgs.length+' 张';
 grid.classList.toggle('large',galleryLarge);
 grid.innerHTML=imgs.map(({src,small,title,ratio},i)=>'<button data-do="show:'+i+'" class="tile"><figure><img style="aspect-ratio:auto '+ratio+'" src="'+
  resource(galleryLarge?src:small||src)+'" alt="" loading="lazy" decoding="async"></figure><span>'+title+'<small>'+
  (angles.find(a=>a.src===src)?.label||'')+'</small>'+icon('full')+'</span></button>').join('')
}
const docs=['封面','设计理念','平面方案','意向概念','玄关','玄关入户','客厅','客厅','客厅','客厅','客厅','客餐厅','客餐厅','客餐厅','套卧 1','套卧 1','套卧 2','少儿房','主卧','主卧 · 衣帽间','主卫','厨房','储物间','公卫与生活阳台','电梯厅','封底'];
const sampleNames=['纳莱浅咖 · 实物','莫奈花园 · 装饰砖','莫奈花园 · 岩板','松香 · 实物','纳莱浅咖 · 样板','莫奈花园 · 实物','猫眼绿 · 岩板'];
const sampleList=[4,5,1,2,3,6,7].map(i=>({src:'tiles/'+i+'.webp',title:sampleNames[i-1]}));
function deck(n=1){show(docs.map((title,i)=>({title,src:i===2?'doc/plan.webp':'doc/s'+(i+1)+'.webp',sub:'素雅海派 · 设计方案'})),n-1)}
let lightList=[],lightAt=0,zoom=1,dx=0,dy=0,play,resetLightGesture;
const lightResize=new ResizeObserver(()=>{if(light.open)zoomTo(zoom)});
function show(list,i=0){
 lightList=list;lightAt=i;
 light.innerHTML='<div class="viewer-bar on-dark"><div class="light-title"></div><div class="tools">'+btn('zout','缩小','minus')+btn('zin','放大','add')+btn('zreset','重置视图','reset')+btn('full','切换全屏','full')+btn('close','关闭','close')+'</div></div><div class="zoomstage"><img alt=""></div><div class="viewer-foot on-dark">'+btn('lprev','上一张','prev')+'<span></span>'+btn('lnext','下一张','next')+btn('auto','自动播放','play')+'<div class="extra"></div></div>';
 if(!light.open)light.showModal();
 const stage=$('.zoomstage',light);
 $('img',stage).onload=()=>{if(light.open&&stage.isConnected)zoomTo(zoom)};
 lightResize.disconnect();lightResize.observe(stage);
 resetLightGesture=bindLightGestures(stage);
 paintLight(0)
}
function bindLightGestures(stage){
 const contacts=new Map();
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const middle=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 function position(e){
  const r=stage.getBoundingClientRect();
  return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
 }
 let start,lastTap,dragged,mouse;
 stage.onwheel=e=>{
  e.preventDefault();start=lastTap=null;
  if(e.deltaY)zoomTo(zoom*(e.deltaY>0?.85:1.18),position(e))
 };
 stage.ondblclick=e=>{if(mouse&&!dragged)zoomTo(zoom>1?1:2.2,position(e))};
 stage.onpointerdown=e=>{
  if(e.button!==0)return;
  if(play)stopPlay();
  stage.setPointerCapture(e.pointerId);
  mouse=e.pointerType==='mouse';
  const p=position(e);contacts.set(e.pointerId,p);
  // Once there is a second finger, the entire gesture is ineligible for a swipe.
  if(contacts.size>1){start=lastTap=null;return}
  start={...p,time:e.timeStamp,canSwipe:zoom===1};dragged=false
 };
 stage.onpointermove=e=>{
  const prev=contacts.get(e.pointerId);if(!prev)return;
  const p=position(e);contacts.set(e.pointerId,p);
  if(start&&distance(start,p)>10)dragged=true;
  if(contacts.size===2){
   const other=[...contacts.values()].find(q=>q!==p);
   const ratio=Math.max(6,distance(p,other))/Math.max(6,distance(prev,other));
   zoomTo(zoom*ratio,middle(p,other),middle(prev,other))
  }else if(contacts.size===1&&zoom>1)zoomTo(zoom,p,prev)
 };
 stage.onpointercancel=stage.onlostpointercapture=e=>{
  if(contacts.delete(e.pointerId))start=lastTap=null
 };
 stage.onpointerup=e=>{
  if(!contacts.delete(e.pointerId)||contacts.size||!start)return;
  const from=start,p=position(e),x=p.x-from.x,y=p.y-from.y;
  start=null;
  if(dragged||distance(from,p)>10){
   lastTap=null;
   if(from.canSwipe&&zoom===1&&lightList.length>1&&Math.abs(x)>48&&Math.abs(x)>1.5*Math.abs(y))paintLight(-Math.sign(x));
   return
  }
  if(mouse||e.timeStamp-from.time>300){lastTap=null;return}
  if(lastTap&&e.timeStamp-lastTap.time<320&&distance(lastTap,p)<28){
   lastTap=null;zoomTo(zoom>1?1:2.2,p)
  }else lastTap={...p,time:e.timeStamp}
 };
 return ()=>{contacts.clear();start=lastTap=null}
}
function paintLight(n){
 resetLightGesture?.();
 lightAt=mod(lightAt+n,lightList.length);const item=lightList[lightAt];let {title,src,sub,point:p}=item;
 $('.light-title').innerHTML=escapeText(title)+(sub?'<small>'+escapeText(sub)+'</small>':'');
 light.setAttribute('aria-label',title+' · 大图浏览');
 const img=$('.zoomstage img');img.alt=title;img.src=resource(src);zoomTo(1);
 $('.viewer-foot>span').textContent=pad(lightAt+1)+' / '+pad(lightList.length);
 $$('.viewer-foot>button').forEach(b=>b.hidden=lightList.length===1);
 const related=window.drawingsForPhoto?.(src)?.length>0;
 $('.viewer-foot .extra').innerHTML=(related?textbtn('linkedSheets','施工图','file',''):'')+(p?textbtn('room:'+p,'全景漫游','cube',''):'');
 window.decorateDrawingView?.(item)
}
function zoomTo(v,at={x:0,y:0},before=at){
 const box=$('.zoomstage',light),img=$('img',box);
 const w=box.clientWidth,h=box.clientHeight,iw=img.naturalWidth,ih=img.naturalHeight;
 const next=Math.min(6,Math.max(1,v)),ratio=next/zoom;
 if(play&&next>1)stopPlay();
 zoom=next;
 // Fit the actual image, excluding the letterbox around it. Keep the pinch
 // midpoint or cursor over the same detail until the nearest edge is reached.
 const fit=iw&&ih?Math.min(w/iw,h/ih):0;
 const x=Math.max(0,(iw*fit*zoom-w)/2),y=Math.max(0,(ih*fit*zoom-h)/2);
 dx=Math.min(x,Math.max(-x,at.x+(dx-before.x)*ratio));
 dy=Math.min(y,Math.max(-y,at.y+(dy-before.y)*ratio));
 img.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
 box.style.cursor=zoom>1?'grab':'zoom-in'
}
function stopPlay(){clearInterval(play);play=null;const b=$('[data-do="auto"]',light);if(b){b.innerHTML=icon('play');b.title='自动播放';b.setAttribute('aria-label',b.title)}}
light.addEventListener('close',()=>{
 if(light.open)return;
 lightResize.disconnect();resetLightGesture=null;stopPlay()
});
function togglePlay(b){if(play){stopPlay();return}play=setInterval(()=>paintLight(1),5000);b.innerHTML=icon('pause');b.title='暂停';b.setAttribute('aria-label',b.title)}
