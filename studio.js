'use strict';
const modes=['空间总览','平开与推拉','柜门与抽屉','效果图机位'];
let bench, lightClock=0;
const labelDoor=m=>m.name||m.label||('门扇 '+m.id);
function studio(){
 bench={mode:0,time:14,cut:2000,furn:true,cab:true,cabRoom:'客厅',doorKind:'all',timer:0,selected:null,lamps:'auto'};
 main.innerHTML='<div class="worktop"><div class="modelStage">'+
 '<canvas class="drawing" aria-label="素雅海派 3D 户型，拖动旋转，滚轮缩放"></canvas><div id="markers"></div>'+
 choices(modes,0,'mode','stageModes')+
 '<div class="stageTools">'+btn('m:top','正俯视','map')+btn('m:reset','视角复位','reset')+btn('m:in','放大','add')+btn('m:out','缩小','minus')+'</div>'+
 '<div class="stageHint">拖动旋转　·　滚轮缩放　·　右键或双指平移</div><div class="loading">正在载入三维户型…</div></div>'+
 '<aside class="inspector"><div class="line"><div><div class="eyebrow">Interactive model</div><h2>3D 户型</h2></div>'+btn('m:info','模型与日照说明','info','plain')+'</div>'+
 '<div class="mgroups"><div class="layerSwitch">'+
 '<button data-do="m:furn" class="power" aria-pressed="true">'+icon('sofa')+'家具<i></i></button>'+
 '<button data-do="m:cab" class="power" aria-pressed="true">'+icon('cabinet')+'柜体<i></i></button></div>'+
 '<div class="modelRange"><label for="cut">'+icon('layers')+'剖切高度</label><output id="cutText">2000 mm</output><input id="cut" type="range" min="600" max="2900" step="50" value="2000"></div>'+
 '<div class="modelRange sunGroup"><label for="sun">'+icon('daylight')+'时间光照</label><output id="sunText">14:00</output>'+btn('m:clock','播放光照变化','play','plain')+
 '<input type="range" id="sun" min="360" max="1320" step="5" value="840"><div class="suntimes">'+[6,10,14,18,22].map(h=>'<button data-do="hour:'+h+'">'+pad(h)+':00</button>').join('')+'</div></div>'+
 '<div class="lightingRow"><span id="lightState">室内灯光</span><div role="group" aria-label="室内灯光">'+['自动','开灯','关灯'].map((s,j)=>'<button data-do="lamps:'+['auto','on','off'][j]+'" aria-pressed="'+(j===0)+'">'+s+'</button>').join('')+'</div></div></div>'+
 '<div id="contextControls"></div></aside></div>';
 const canvas=$('.drawing'),status=$('.loading');
 let disposed=false;
 disposer=()=>{disposed=true;clearInterval(lightClock);lightClock=0;model?.dispose();model=null};
 $('.worktop').classList.add('pending');
 window.mountModel(canvas,'model.bin',{motions:window.MOTIONS,texture:'textures.webp',onFrame:updateMarkers}).then(api=>{
  if(disposed){api.dispose();return}
  model=api;status.hidden=true;$('.worktop').classList.remove('pending');
  $('#cut').oninput=e=>{bench.cut=+e.target.value;model.setHeight(bench.cut);$('#cutText').textContent=bench.cut+' mm'};
  $('#sun').oninput=e=>{stopClock();switchHour(+e.target.value)};
  setMode(0);updateLightState()
 }).catch(err=>{
  if(disposed)return;
  console.error(err);$('.worktop').classList.remove('pending');$('.worktop').classList.add('fallback');
  status.innerHTML='<img style="max-height:50vh" src="'+resource('doc/iso.png')+'" alt="户型静态预览"><span>请在开启硬件加速的 Chrome 或 Edge 中查看交互模型。</span>'+textbtn('goto:plan','查看平面机位','map','btn solid')
 })
}
function switchHour(minutes){
 if(!model)return;
 bench.time=minutes/60;$('#sun').value=minutes;$('#sunText').textContent=pad(Math.floor(minutes/60))+':'+pad(minutes%60);
 model.setTime(bench.time);updateLightState()
}
function updateLightState(){
 const elevation=.9205*Math.cos((bench.time-12.45)*Math.PI/12);
 const t=Math.min(1,Math.max(0,(elevation+.11)/.365)),night=1-t*t*(3-2*t);
 const stage=$('.modelStage');
 stage.style.setProperty('--night',night);stage.classList.toggle('dusk',night>.48);
 const glow=bench.lamps==='on'||bench.lamps==='auto'&&elevation<.17;
 $('#lightState').classList.toggle('lit',glow);
 $('#lightState').textContent=glow?'室内灯已开':'室内灯已关';
 $$('.lightingRow button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do==='lamps:'+bench.lamps));
 $$('.suntimes button').forEach(b=>b.classList.toggle('current',+b.dataset.do.slice(5)===bench.time));
 $('#sun').setAttribute('aria-valuetext',$('#sunText').textContent)
}
function stopClock(){
 clearInterval(lightClock);lightClock=0;const el=$('[data-do="m:clock"]'); if(el){el.innerHTML=icon('play');el.title='播放光照变化';el.setAttribute('aria-label',el.title)}
}
function clockRun(){
 if(lightClock){stopClock();return}
 let el=$('[data-do="m:clock"]');el.innerHTML=icon('pause');el.title='暂停日照';el.setAttribute('aria-label',el.title);
 lightClock=setInterval(()=>{let t=Math.round(bench.time*60)+5;switchHour(t>1320?360:t)},145)
}
const motions=()=>window.MOTIONS||[];
const cabinetZone=m=>labelDoor(m).split(' · ')[0];
function cabinetChoice(){
 const areas=[...new Set(motions().filter(m=>m.kind==='cabinet').map(cabinetZone))];
 return '<select class="cabArea" aria-label="选择柜体所在空间">'+areas.map(r=>'<option '+(r===bench.cabRoom?'selected':'')+'>'+r+'</option>').join('')+'</select>'
}
function allowedMotions(){
 return motions().filter(m=>bench.mode===2?m.kind==='cabinet'&&bench.cab&&cabinetZone(m)===bench.cabRoom:bench.mode===1&&m.kind!=='cabinet'&&(bench.doorKind==='all'||m.kind===bench.doorKind))
}
function setMode(i){
 if(!model)return;
 const prev=bench.mode;bench.mode=i;
 $$('.stageModes button').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',i===j)});
 if(i!==prev){bench.selected=null;bench.doorKind='all';if(prev>0)model.reset()}
 const host=$('#contextControls'),pins=$('#markers'),hint=$('.stageHint');
 pins.innerHTML='';
 if(i===0){
  hint.textContent='拖动旋转　·　滚轮缩放　·　右键或双指平移';
  host.innerHTML='<div class="modelLinks">'+[['door','平开门与推拉门'],['cabinet','柜门与抽屉'],['camera','效果图机位']].map(([id,s],j)=>'<button data-do="mode:'+(j+1)+'">'+icon(id)+s+'<span>'+((j<2?motions().filter(m=>j===1?m.kind==='cabinet':m.kind!=='cabinet').length:angles.length)+[' 扇',' 件',' 景'][j])+'</span></button>').join('')+'</div>'+
  '<p class="muted">选择 18:00 查看黄昏，22:00 查看夜景。自动模式下，室内灯随天色变暗逐渐亮起。</p>'
 }else if(i===3){
  hint.textContent='点选相机进入空间　·　机位按画面推定';
  host.innerHTML='<div class="shotbar">'+shotSelect()+'</div>'+shotList();
  pins.innerHTML=cameraSet().map(a=>shotButton(a,true)).join('');
  shotsInteraction(host,()=>{setMode(3);if(shotFilter===-1)model.reset();else{const a=cameraSet()[0];model.focus(camPoint(a),2)}})
 }else{
  hint.textContent='点标记开关门扇　·　点清单中的定位图标看近景';
  const list=allowedMotions();
  host.innerHTML=(i===1?choices(['全部门扇','平开','推拉'],['all','door','slide'].indexOf(bench.doorKind),'doorFilter','doorsFilter'):cabinetChoice())+
   (list.length?'<div class="doorBulk">'+textbtn('bulk:1','全部打开','','link')+textbtn('bulk:0','全部关闭','','link')+'</div><div class="doorlist">'+list.map(m=>'<div class="doorEntry" data-entry="'+m.id+'">'+
    '<button data-do="flip:'+m.id+'"><span>'+labelDoor(m)+'</span><small></small></button>'+btn('look:'+m.id,'定位 · '+labelDoor(m),'focus','plain')+'</div>').join('')+'</div>':'<div class="emptyCab">柜体已隐藏。'+textbtn('m:cab','显示柜体','','link')+'</div>');
  if(i===2){
   $('.cabArea').onchange=e=>{bench.cabRoom=e.target.value;bench.selected=null;setMode(2)};
   if(list.length)model.focus(+list[Math.floor(list.length/3)].id,2.35)
  }
  pins.innerHTML=list.map(m=>'<button data-di="'+m.id+'" class="doorPin" data-do="flip:'+m.id+'" aria-label="'+labelDoor(m)+'" data-tip="'+labelDoor(m)+'">'+icon(m.kind)+'</button>').join('');
  $$('.doorEntry').forEach(b=>{const t=$('[data-di="'+b.dataset.entry+'"]');b.onmouseenter=()=>t.classList.add('hovered');b.onmouseleave=()=>t.classList.remove('hovered')});updateDoors()
 }
 bench.buttons=$$('button',pins).map(b=>({b,m:motions().find(m=>+m.id===+b.dataset.di),a:angles[+b.dataset.ai]}));
 host.scrollTop=0;updateMarkers(model)
}
function updateDoors(){
 if(!model)return;
 for(let e of $$('.doorEntry')){
  const id=+e.dataset.entry,v=model.isOpen(id);
  $('small',e).textContent=v?'已开':'已关';
  $('button',e).setAttribute('aria-pressed',v);
  e.classList.toggle('act',id===bench.selected);
  const p=$('[data-di="'+id+'"]');if(p){p.classList.toggle('isOpen',v);p.setAttribute('aria-pressed',v);p.classList.toggle('act',id===bench.selected)}
 }
}
function updateMarkers(api){
 if(!bench?.buttons?.length||route!=='model')return;
 const root=$('#markers');if(!root)return;
 const w=root.clientWidth,h=root.clientHeight,safe=window.innerWidth<650?22:29,used=[];
 const project=bench.buttons.map(({b,m,a})=>{
  const p=m?api.project(m.hotspot,+m.id):api.project(camPoint(a));
  return {b,p,m,a,rank:(m&&+m.id===bench.selected?1000:0)+(p.depth||0)}
 }).sort((a,b)=>b.rank-a.rank);
 for(const {b,p,m,a} of project){
  let x=Math.round(p.x),y=Math.round(p.y),hide=!p.visible||x<12||y<66||x>w-13||y>h-50;
  if(!hide){
   const collision=()=>used.some(pt=>Math.hypot(pt[0]-x,pt[1]-y)<safe);
   if(collision()){
    let ok=false;
    for(let j=0;j<8;j++){
     x=Math.round(p.x+Math.cos(j*Math.PI/4)*safe*.85);y=Math.round(p.y+Math.sin(j*Math.PI/4)*safe*.85);
     if(!collision()&&x>16&&y>55&&x<w-16&&y<h-28){ok=true;break}
    }
    if(!ok)hide=true
   }
  }
  b.hidden=hide;
  if(!hide){used.push([x,y]);b.style.left=x+'px';b.style.top=y+'px'}
 }
}
function modelCommand(cmd){
 if(cmd==='info'){
  story('doc/iso.png','Model notes','模型说明',['主体提取自 SketchUp 设计模型。床具、卫浴、部分软装和活动门扇参照终稿补建，五金与开合路径为示意。','木纹、织物和石纹按构件重新映射。家具、柜体可分别隐藏。','日照按春秋分与图纸北向近似计算，未计入周边建筑遮挡。夜景参照原模型灯位，补充床头、灯带和镜前照明。明暗仅供氛围比较。','点击效果图机位后，镜头会下降到室内并打开原效果图。原图保留出图时的光照。'],textbtn('close','返回户型','','btn solid'));return
 }
 if(!model)return;
 if(cmd==='clock')return clockRun();
 if(cmd==='in'||cmd==='out')return model.zoom(cmd==='in'?1.18:1/1.18);
 if(cmd==='furn'||cmd==='cab'){
  bench[cmd]=!bench[cmd];$('.power[data-do="m:'+cmd+'"]').setAttribute('aria-pressed',bench[cmd]);
  if(cmd==='furn')model.setFurniture(bench.furn);else {model.setCabinets(bench.cab);if(bench.mode===2)setMode(2)}
 }else{model[cmd]();bench.selected=null;updateDoors()}
}
const studioEvents={
 lamps:value=>{if(model){bench.lamps=value;model.setLights(value);updateLightState()}},
 mode:i=>setMode(+i),m:modelCommand,hour:n=>{stopClock();switchHour(+n*60)},
 doorFilter:k=>{bench.doorKind=['all','door','slide'][+k];setMode(1);model.reset()},
 flip:(n,b)=>{if(!model)return;bench.selected=+n;model.toggleDoor(+n);updateDoors();
 if(b.dataset.di){let row=$('[data-entry="'+n+'"]'),host=$('#contextControls');if(row)host.scrollTop+=row.getBoundingClientRect().top-host.getBoundingClientRect().top-80}},
 look:n=>{if(model){bench.selected=+n;model.focus(+n);updateDoors()}},
 bulk:n=>{if(!model)return;allowedMotions().forEach(m=>model.toggleDoor(+m.id,Boolean(+n)));updateDoors()}
};

