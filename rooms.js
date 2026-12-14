'use strict';
let imgs=[];
function gallery(){
 main.innerHTML='<div class="wrap">'+wrap('Interior collection','空间图集','')+'<div id="pictures"></div></div>';
 paintGrid()
}
function paintGrid(){
 const labels=['全部',...albums.map(a=>a[0])];
 const select=group?[albums[group-1]]:albums;
 imgs=select.flatMap(([name,ids,room])=>ids.map((id,i)=>{
 let label=name==='套卧'?'套卧 '+(i>=2?'2':'1'):name==='餐厨'?(i>=5?'厨房':'餐厅'):name==='玄关'?(i>1?'电梯厅':'玄关'):name==='家务区'?(i===2?'储物间':'生活阳台'):name==='卫浴'?(i>=3?'公卫':'主卫'):name==='主卧'&&i>=3?'衣帽间':name;
 return {src:photo(id),small:photoSmall(id),title:label,sub:typeof id==='string'?(id.startsWith('r')?'0803 · 效果图':'终稿 · 原页'):'0805 · 效果图',point:photoPoint(id,room)}
 }));

 $('#pictures').innerHTML=choices(labels,group,'album','tabs')+
 '<div class="grid">'+imgs.map(({src,small,title},i)=>'<button data-do="show:'+i+'" class="tile"><figure><img src="'+(small||src)+'" alt="'+title+'" loading="lazy"></figure><span>'+title+'<small>'+(angles.find(a=>a.src===src)?.label||'')+'</small>'+icon('full')+'</span></button>').join('')+'</div>'
}
const docs=['封面','设计理念','平面方案','意向概念','玄关','玄关入户','客厅','客厅','客厅','客厅','客厅','客餐厅','客餐厅','客餐厅','套卧 1','套卧 1','套卧 2','少儿房','主卧','主卧 · 衣帽间','主卫','厨房','储物间','公卫与生活阳台','电梯厅','封底'];
const sampleNames=['纳莱浅咖 · 实物','莫奈花园 · 装饰砖','莫奈花园 · 岩板','松香 · 实物','纳莱浅咖 · 样板','莫奈花园 · 实物','猫眼绿 · 岩板'];
const sampleList=[4,5,1,2,3,6,7].map(i=>({src:'tiles/'+i+'.webp',title:sampleNames[i-1]}));
function deck(n=1){show(docs.map((title,i)=>({title,src:i===2?'doc/plan.webp':'doc/s'+(i+1)+'.webp',sub:'素雅海派 · 设计方案'})),n-1)}
let lightList=[],lightAt=0,zoom=1,dx=0,dy=0,play,sx=0,sy=0,hold=false;
function show(list,i=0){
 lightList=list;lightAt=i;
 light.innerHTML='<div class="viewer-bar on-dark"><div class="light-title"></div><div class="tools">'+btn('zout','缩小','minus')+btn('zin','放大','add')+btn('zreset','重置视图','reset')+btn('full','切换全屏','full')+btn('close','关闭','close')+'</div></div><div class="zoomstage"><img alt=""></div><div class="viewer-foot on-dark">'+btn('lprev','上一张','prev')+'<span></span>'+btn('lnext','下一张','next')+btn('auto','自动播放','play')+'<div class="extra"></div></div>';
 if(!light.open)light.showModal();paintLight(0);
 const stage=$('.zoomstage');stage.onwheel=e=>{e.preventDefault();zoomTo(zoom*(e.deltaY>0?.85:1.18))};
 stage.ondblclick=()=>zoomTo(zoom>1?1:2.2);
 stage.onpointerdown=e=>{hold=true;sx=e.clientX-dx;sy=e.clientY-dy;stage.setPointerCapture(e.pointerId)};
 stage.onpointermove=e=>{if(hold&&zoom>1){dx=e.clientX-sx;dy=e.clientY-sy;zoomTo(zoom)}};
 stage.onlostpointercapture=()=>hold=false;
 let prevPinch=0;
 stage.addEventListener('touchmove',e=>{if(e.touches.length===2){
  hold=false;const [a,b]=e.touches;const dist=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  if(prevPinch)zoomTo(zoom*dist/prevPinch);prevPinch=dist;
 }},{passive:true});
 stage.addEventListener('touchend',()=>prevPinch=0);
 swipe(stage,n=>{if(zoom===1)paintLight(n)})
}
function paintLight(n){
 lightAt=mod(lightAt+n,lightList.length);const item=lightList[lightAt];let {title,src,sub,point:p}=item;
 $('.light-title').innerHTML=escapeText(title)+(sub?'<small>'+escapeText(sub)+'</small>':'');
 const img=$('.zoomstage img');img.alt=title;img.src=src;zoomTo(1);
 $('.viewer-foot>span').textContent=pad(lightAt+1)+' / '+pad(lightList.length);
 $$('.viewer-foot>button').forEach(b=>b.hidden=lightList.length===1);
 $('.viewer-foot .extra').innerHTML=p?textbtn('room:'+p,'全景漫游','cube',''):''
}
function zoomTo(v){
 zoom=Math.min(6,Math.max(1,v));const box=$('.zoomstage'),img=$('.zoomstage img');let x=box.clientWidth*(zoom-1)/2,y=box.clientHeight*(zoom-1)/2;
 dx=Math.min(x,Math.max(-x,dx));dy=Math.min(y,Math.max(-y,dy));img.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';box.style.cursor=zoom>1?'grab':'zoom-in'
}
function stopPlay(){clearInterval(play);play=null;const b=$('[data-do="auto"]',light);if(b){b.innerHTML=icon('play');b.title='自动播放';b.setAttribute('aria-label',b.title)}}
light.addEventListener('close',stopPlay);
function togglePlay(b){if(play){stopPlay();return}play=setInterval(()=>paintLight(1),5000);b.innerHTML=icon('pause');b.title='暂停';b.setAttribute('aria-label',b.title)}

