'use strict';
const modes=['空间总览','效果图机位'];
let bench, lightClock=0;
function houseSwitch(key,label,graphic,title){
 return '<button type="button" class="power houseSwitch" data-do="house:'+key+'" aria-label="'+title+'" title="'+title+'" aria-pressed="false">'+icon(graphic)+'<span>'+label+'</span><i aria-hidden="true"></i></button>'
}
function studio(){
 bench={mode:0,time:14,cut:2000,furn:true,cab:true,doors:false,fronts:false};
 main.innerHTML='<div class="worktop"><div class="modelStage">'+
 '<canvas class="drawing" aria-label="素雅海派 3D 户型，拖动旋转，滚轮缩放"></canvas><div id="markers"></div>'+
 choices(modes,0,'mode','stageModes')+
 '<div class="stageTools">'+btn('m:top','正俯视','map')+btn('m:reset','视角复位','reset')+btn('m:in','放大','add')+btn('m:out','缩小','minus')+'</div>'+
 '<div class="stageHint">拖动旋转　·　滚轮缩放　·　右键或双指平移</div><div class="loading">正在载入三维户型…</div></div>'+
 '<aside class="inspector"><div class="line"><div><div class="eyebrow">Interactive model</div><h2>3D 户型</h2></div>'+btn('m:info','模型与日照说明','info','plain')+'</div>'+
 '<div class="mgroups"><div class="houseControls" role="group" aria-label="全屋开关">'+
 houseSwitch('doors','房门','door','全屋房门与推拉门')+
 houseSwitch('fronts','柜门','cabinet','全屋柜门与抽屉')+
 houseSwitch('lights','照明','bulb','全屋照明')+'</div>'+
 '<div class="layerSwitch" role="group" aria-label="图层显示">'+
 '<button data-do="m:furn" aria-pressed="true">'+icon('eye')+'显示家具</button>'+
 '<button data-do="m:cab" aria-pressed="true">'+icon('eye')+'显示柜体</button></div>'+
 '<div class="modelRange"><label for="cut">'+icon('layers')+'剖切高度</label><output id="cutText">2000 mm</output><input id="cut" type="range" min="600" max="2900" step="50" value="2000"></div>'+
 '<div class="modelRange sunGroup"><label for="sun">'+icon('daylight')+'时间光照</label><output id="sunText">14:00</output>'+btn('m:clock','播放光照变化','play','plain')+
 '<input type="range" id="sun" min="360" max="1320" step="5" value="840"><div class="suntimes">'+[6,10,14,18,22].map(h=>'<button data-do="hour:'+h+'">'+pad(h)+':00</button>').join('')+'</div></div>'+
 '<p class="lightNote">调整时间时，照明随天色自动切换。</p></div>'+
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
 model.setLights('auto');model.setTime(bench.time);updateLightState()
}
function updateLightState(){
 const elevation=.9205*Math.cos((bench.time-12.45)*Math.PI/12);
 const t=Math.min(1,Math.max(0,(elevation+.11)/.365)),night=1-t*t*(3-2*t);
 const stage=$('.modelStage');
 stage.style.setProperty('--night',night);stage.classList.toggle('dusk',night>.48);
 $('[data-do="house:lights"]').setAttribute('aria-pressed',model.lightsOn());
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
function setMode(i){
 if(!model)return;
 if(!i&&bench.mode)model.reset();
 bench.mode=i;
 $$('.stageModes button').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',i===j)});
 const host=$('#contextControls'),pins=$('#markers'),hint=$('.stageHint');
 pins.replaceChildren();host.replaceChildren();bench.buttons=[];
 if(!i){
  hint.textContent='拖动旋转　·　滚轮缩放　·　右键或双指平移';
  return
 }
 hint.textContent='点选相机进入空间　·　机位按画面推定';
 host.innerHTML='<div class="shotbar">'+shotSelect()+'</div>'+shotList();
 pins.innerHTML=cameraSet().map(a=>shotButton(a,true)).join('');
 shotsInteraction(host,()=>{setMode(1);if(shotFilter===-1)model.reset();else model.focus(camPoint(cameraSet()[0]),2)});
 bench.buttons=$$('button',pins).map(b=>({b,a:angles[+b.dataset.ai]}));
 host.scrollTop=0;updateMarkers(model)
}
function updateMarkers(api){
 if(!bench?.buttons?.length||route!=='model')return;
 const root=$('#markers');if(!root)return;
 const w=root.clientWidth,h=root.clientHeight,safe=window.innerWidth<650?22:29,used=[];
 const project=bench.buttons.map(({b,a})=>({b,p:api.project(camPoint(a))}))
  .sort((a,b)=>(b.p.depth||0)-(a.p.depth||0));
 for(const {b,p} of project){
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
  story('doc/iso.png','Model notes','模型说明',['主体来自 SketchUp 设计模型。柜体饰面参照效果图与 R3 立面，生活阳台采用 E06 的叠放洗烘方案。木纹砖按本轮要求展示 90° 人字拼，与 P05 原排版有差异。','房门开启方向按 P15 校核。房门开关包含平开门和推拉门，柜门开关包含抽屉。两组同时打开时，邻近门扇会自动减小开度，避免相撞。主卧衣帽间两侧移门、镜面反光与五金为示意，尺寸及做法需现场复核。','自由行走使用实时三维视图，窗外水景为示意。日照按春秋分与图纸北向近似计算，未计入周边建筑遮挡。夜景参照原模型灯位，补充床头、灯带和镜前照明。明暗仅供氛围比较。','点击效果图机位后，镜头会下降到室内并打开原效果图。原图保留出图时的光照。'],textbtn('close','返回户型','','btn solid'));return
 }
 if(!model)return;
 if(cmd==='clock')return clockRun();
 if(cmd==='in'||cmd==='out')return model.zoom(cmd==='in'?1.18:1/1.18);
 if(cmd==='furn'||cmd==='cab')setLayer(cmd,!bench[cmd]);
 else model[cmd]()
}
function setLayer(key,show){
 bench[key]=show;
 const button=$('.layerSwitch [data-do="m:'+key+'"]');
 button.setAttribute('aria-pressed',show);
 $('svg',button).outerHTML=icon(show?'eye':'eyeOff');
 if(key==='furn')model.setFurniture(show);
 else {
  model.setCabinets(show);
  if(!show){
   bench.fronts=false;
   $('[data-do="house:fronts"]').setAttribute('aria-pressed',false);
   model.setOpenGroups(bench.doors,false)
  }
 }
}
function toggleHouse(key,button){
 if(!model)return;
 if(key==='lights'){
  stopClock();
  model.setLights(model.lightsOn()?'off':'on');
  updateLightState();
  return
 }
 bench[key]=!bench[key];
 if(key==='fronts'&&bench.fronts&&!bench.cab)setLayer('cab',true);
 model.setOpenGroups(bench.doors,bench.fronts&&bench.cab);
 button.setAttribute('aria-pressed',bench[key])
}
const studioEvents={
 house:toggleHouse,mode:i=>setMode(+i),m:modelCommand,hour:n=>{stopClock();switchHour(+n*60)}
};
