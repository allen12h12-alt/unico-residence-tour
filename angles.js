'use strict';
// Station estimates on the 1684 × 1191 final drawing. Bearings are clockwise from page up.
const angleSets=[
 ['客厅',1,[[33,875,512,153,'由中岛望向长窗'],[34,841,649,90,'客餐厅横向全景'],[30,1015,605,270,'电视墙与西厨'],[28,921,719,85,'沙发与木饰面'],[29,881,795,5,'由窗边望向餐厅'],[24,940,441,180,'中岛侧的会客区'],[27,977,391,189,'从餐区看向客厅']]],
 ['餐厅',2,[[31,963,622,0,'圆桌与中岛'],[23,1065,553,315,'餐桌向西厨'],[26,1009,509,310,'餐厅与电视墙']]],
 ['西厨',2,[[22,1041,455,270,'中岛与餐边柜'],[25,1011,415,264,'台面与格栅']]],
 ['厨房',5,[[20,896,351,0,'临窗操作台'],[19,870,303,90,'中厨出口与餐区']]],
 ['玄关',0,[[21,818,496,270,'入户收纳'],[32,697,477,90,'换鞋凳与客厅']]],
 ['电梯厅',0,[[15,721,355,180,'入户门厅'],[14,700,392,135,'门厅转角']]],
 ['主卧',7,[[2,1314,789,41,'床尾望向窗边'],[4,1391,809,0,'床头与两侧采光'],[3,1287,715,90,'侧窗与休闲椅']]],
 ['衣帽间',8,[[1,1325,585,90,'衣柜与梳妆台'],[35,1461,587,270,'衣帽间走廊']]],
 ['主卫',9,[[18,1460,516,0,'双台盆与淋浴区'],[16,1443,548,0,'洗漱区入口'],[17,1482,476,270,'玻璃淋浴隔断']]],
 ['少儿房',6,[[10,1230,674,252,'床头与活动区'],[9,1187,803,0,'临窗游戏区'],[11,1217,743,326,'阅读角']]],
 ['套卧 1',3,[[13,678,654,90,'床头与窗边书桌'],[12,732,587,180,'书桌与开放层架']]],
 ['套卧 2',10,[['r99',1312,329,90,'套间与学习区'],['r100',1469,374,311,'休息区'],['r101',1404,397,0,'床头与书桌']]],
 ['公卫',12,[[7,1167,461,0,'洗手台与淋浴间'],[8,1163,501,0,'走廊入口']]],
 ['生活阳台',0,[[5,1177,295,270,'家政操作区'],[6,1051,297,90,'洗烘设备']]],
 ['储物间',0,[['doc/s23.webp',649,489,270,'储物层架 · 方案原页']]]
];
const angles=angleSets.flatMap(([name,p,items],g)=>items.map(([key,x,y,deg,label],i)=>({key,x,y,deg,label,src:photo(key),title:name+' · '+label,sub:'效果图机位',point:p,g,name,first:i===0})));
let shotFilter=-1;
const cameraSet=()=>angles.filter(a=>shotFilter===-1?a.first:a.g===shotFilter);
function camPoint(a){return [(a.x-1037)/.04697,(542-a.y)/.04705,1250]}
function shotButton(a,onModel){
 const i=angles.indexOf(a);
 return '<button data-do="shot:'+i+'" data-ai="'+i+'" aria-label="'+a.title+'" class="cameraPin" data-tip="'+a.title+'" style="--dir:'+a.deg+'deg;'+(onModel?'':'left:'+(a.x-505)/10.35+'%;top:'+(a.y-210)/6.45+'%')+'">'+icon('camera')+'</button>'
}
function shotSelect(){
 return '<select class="lensFilter" aria-label="按空间切换机位"><option value="-1">全屋主视角</option>'+angleSets.map(([name,,set],i)=>'<option '+(shotFilter===i?'selected':'')+' value="'+i+'">'+name+'　'+set.length+' 景</option>').join('')+'</select>'
}
function shotList(){
 return '<div class="shotlist">'+cameraSet().map(a=>'<button class="shotrow" data-ai="'+angles.indexOf(a)+'" data-do="shot:'+angles.indexOf(a)+'"><img alt="" loading="lazy" src="'+resource(photoSmall(a.key))+'"><span>'+a.name+'<small>'+a.label+'</small></span>'+icon('full')+'</button>').join('')+'</div>'
}
function shotsInteraction(el,callback){
 $('.lensFilter',el).onchange=e=>{shotFilter=+e.target.value;callback()};
 $$('.shotrow',el).forEach(b=>{
  b.onmouseenter=b.onfocus=()=>$('.cameraPin[data-ai="'+b.dataset.ai+'"]')?.classList.add('hovered');
  b.onmouseleave=b.onblur=()=>$('.cameraPin[data-ai="'+b.dataset.ai+'"]')?.classList.remove('hovered')
 })
}
// Keep the true plan coordinates for the approach animation. A shared marker
// opens a chooser when the drawing cannot fit distinct touch targets.
function groupPlanPins(floor){
 const pins=$$('.cameraPin',floor);
 const resize=new ResizeObserver(()=>{
  const groups=[];
  for(const b of pins){
   const a=angles[b.dataset.ai];
   b.classList.remove('grouped','merged');
   b.removeAttribute('aria-haspopup');
   b.setAttribute('aria-label',a.title);
   b.dataset.tip=a.title;
   b.dataset.do='shot:'+b.dataset.ai;
   const x=floor.clientWidth*(a.x-505)/1035,y=floor.clientHeight*(a.y-210)/645;
   const match=groups.find(g=>Math.hypot(g.x-x,g.y-y)<33);
   if(match){match.pins.push(b);b.classList.add('merged')}
   else groups.push({x,y,pins:[b]})
  }
  for(const group of groups){
   if(group.pins.length===1)continue;
   const b=group.pins[0],ids=group.pins.map(p=>p.dataset.ai);
   b.classList.add('grouped');
   b.dataset.do='pickShot:'+ids.join(',');
   b.dataset.tip=ids.length+' 个相邻机位';
   b.setAttribute('aria-label','选择机位 · '+ids.map(i=>angles[i].title).join('、'));
   b.setAttribute('aria-haspopup','dialog');
   b.dataset.count=ids.length;
  }
 });
 resize.observe(floor);
 disposer=()=>resize.disconnect()
}
function pickShot(ids){
 popup('<div class="features"><h2>选择机位</h2>'+ids.split(',').map(i=>{
  const a=angles[i];
  return '<button data-do="chooseShot:'+i+'"><img src="'+resource(photoSmall(a.key))+'" alt=""><span>'+a.title+'</span>'+icon('diagonal')+'</button>'
 }).join('')+'</div>')
}
function chooseShot(i){
 sheet.close();
 enterShot(i,document.activeElement)
}
function floorPage(){
 disposer();disposer=()=>{};
 const heading=wrap('Spatial planning','平面布局',choices(['效果图机位','全景点位','动线分析'],planMode,'plan'));
 if(planMode===2){
  main.innerHTML='<div class="wrap planWrap">'+heading+'<section class="circulation" aria-label="动线分析"></section></div>';
  disposer=mountCirculation($('.circulation',main));
  return
 }
 const cameras=planMode===0;
 const drawing=cameras?'<div class="floor"><img src="'+resource('doc/plan.webp')+'" alt="家具布置平面">'+cameraSet().map(a=>shotButton(a,false)).join('')+'</div>':mapFloor();
 const side=cameras?'<div class="shotbar">'+shotSelect()+'</div>'+shotList():
  '<button class="related" data-do="room:1"><img src="'+resource(photo(33))+'" alt="漫游客厅"></button><h3>客餐厅与两侧卧室</h3><p class="text">从玄关向内走，经过西厨中岛就到了开敞的客餐厅。沿走廊可以看到少儿房和主卧。</p>';
 main.innerHTML='<div class="wrap planWrap">'+heading+
 '<div id="pl"><div class="planBody"><div><div class="board">'+drawing+'</div><div class="line subactions"><span class="muted">'+
 (cameras?'点相机看效果图，机位为推定位置。':'点圆点进入 360° 全景。')+'</span>'+textbtn('dimension','放大平面','full','link')+'</div></div><div class="side">'+side+
 '<div class="subactions">'+textbtn('goto:model','3D 户型','cube','link')+textbtn('deck:3','方案册','book','link')+'</div></div></div></div></div>';
 if(cameras){shotsInteraction(main,floorPage);groupPlanPins($('.board .floor'))}
}
// Keep original plan annotations. These landing points allow for the thickness
// of cabinets, moving door leaves and shower enclosures at eye level.
const landingPoints={
 20:[-2910,4630,0],16:[8520,370,4],8:[2330,1640,4],r99:[6840,3440,25],
 12:[-6490,-1350,180],1:[6420,-1100,89],32:[-7240,1030,94]
};
function shotPose(a){
 const [x,y,degrees]=landingPoints[a.key]||[...camPoint(a).slice(0,2),a.deg];
 return {x:x*.001,y:y*.001,degrees}
}
let passage=null;
function cancelPassage(){passage?.finish()}
function enterShot(n,button){
 const a=angles[+n];
 if(!a||passage||light.open)return;
 const list=angles.filter(x=>x.g===a.g);
 const present=()=>show(list,list.indexOf(a));
 const three=route==='model'&&model;
 if(three)stopClock();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pin=$('.cameraPin[data-ai="'+n+'"]'),floor=$('.board .floor');
 const host=three?$('.modelStage'):$('.board');
 const layer=document.createElement('div');
 layer.className='passage';
 layer.innerHTML='<div class="entryBar"><span role="status">'+escapeText(a.title)+'</span><button type="button">跳过</button><i></i></div>';
 const label=$('.entryBar',layer),skip=$('button',layer);
 let restore,animate,timeout,frame,revealed=false,ready=false,arrived=false;
 const image=new Image(),previousFocus=button||document.activeElement,originalScroll=window.scrollY;
 const action={finish,skip:skipTravel};
 passage=action;
 function finish(){
   if(passage!==action)return;
   passage=null;
   clearTimeout(timeout);cancelAnimationFrame(frame);animate?.cancel();
   light.removeEventListener('close',finish);
   light.classList.remove('arrival');
   layer.remove();host?.classList.remove('traveling');pin?.classList.remove('destination');
   main.inert=false;document.body.classList.remove('enRoute');
   if(!three&&route==='plan'&&window.scrollY!==originalScroll)window.scrollTo({top:originalScroll,behavior:'instant'});
   restore?.();
   if(!light.open && previousFocus?.isConnected)previousFocus.focus({preventScroll:true})
 }
 function skipTravel(){
   if(arrived&&!ready){finish();return}
   if(!ready){
     cancelAnimationFrame(frame);animate?.cancel();restore?.();restore=null;
   }
   arrived=true;reveal()
 }
 function reveal(){
   if(passage!==action||revealed||!arrived)return;
   if(!ready){
     $('span',label).textContent='正在载入效果图…';
     $('i',label).hidden=true;skip.textContent='取消';
     return
   }
   revealed=true;
   clearTimeout(timeout);
   if(reduced){present();finish();return}
   light.classList.add('arrival');light.addEventListener('close',finish);
   present();
   label.hidden=true;
   timeout=setTimeout(finish,740);
 }
 function progress(t){
   if(passage!==action)return;
   layer.style.setProperty('--progress',Math.min(t/.90,1));
   if(!arrived&&t>=(three ? .936 : .74)){arrived=true;reveal()}
 }
 function failed(){
   if(passage===action&&!revealed){finish();notice('暂时无法载入此机位，请重试')}
 }
 // Start image decoding before the move; leave the room visible on a slow link.
 image.fetchPriority='high';image.src=resource(a.src);
 image.decode().then(()=>{ready=true;reveal()},failed);
 document.body.append(layer);document.body.classList.add('enRoute');
 main.inert=true;
 skip.onclick=action.skip;
 skip.focus({preventScroll:true});
 timeout=setTimeout(()=>ready?skipTravel():failed(),20000);
 if(reduced){skipTravel();return}
 host?.classList.add('traveling');pin?.classList.add('destination');
 if(three){
   restore=three.enterCamera(shotPose(a),progress);
 }else if(floor&&pin){
   // Morph the actual plan about the chosen pin. For offscreen list clicks,
   // bring the floor into view first so the same move is visible on mobile.
   const rect=floor.getBoundingClientRect();
   if(rect.bottom<110||rect.top>innerHeight-100)host.scrollIntoView({block:'center',behavior:'instant'});
   const p=pin.getBoundingClientRect(),r=floor.getBoundingClientRect();
   const x=p.left+p.width/2-r.left,y=p.top+p.height/2-r.top;
   const origin=x+'px '+y+'px';
   const dx=r.width/2-x,dy=r.height/2-y;
   animate=floor.animate([
    {transformOrigin:origin,transform:'translate(0,0) scale(1)'},
    {transformOrigin:origin,transform:'translate('+dx+'px,'+dy+'px) scale(2.4)',offset:.64},
    {transformOrigin:origin,transform:'translate('+dx+'px,'+dy+'px) scale(5.4)'}
   ],{duration:1050,easing:'cubic-bezier(.38,0,.43,1)',fill:'forwards'});
   const tick=()=>{const t=animate.currentTime/1050;progress(t);if(t<1&&passage===action)frame=requestAnimationFrame(tick)};
   frame=requestAnimationFrame(tick)
 }else action.skip()
}
const angleEvents={shot:enterShot,pickShot,chooseShot};
