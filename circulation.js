'use strict';
// Coordinates are on doc/plan.webp (2588 × 1613). Each stop owns the
// incoming straight/curved path, an effect-image key and a short reading.
// The line is illustrative, not a measured clearance or construction datum.
const circulationRoutes=[
 {
  name:'归家会客',
  summary:'在玄关换鞋后沿客厅一侧入座。来客不必穿过餐桌与中岛之间的上菜通道，也看不到走廊深处的床位。',
  steps:[
   ['M466 455',15,'电梯厅','出电梯后向右侧入户。等候位置留在门扇回转范围外，方便屋内的人开门。'],
   ['H570 Q615 455 615 500 V730',21,'玄关','在入户柜前放下随身物品。换鞋靠柜一侧完成，把玄关中间留给同行的人。'],
   ['H815 Q878 730 878 793 V1105',33,'客厅入口','过中岛端头后转向电视墙，沿单椅外侧进入客厅。单椅转向沙发时也要给人留出通路。'],
   ['V1374 Q878 1464 968 1464 H1340',29,'窗边休闲区','从单椅与窗之间走到沙发一侧，避开茶几。挪动座椅时，留意窗帘开合和取景的位置。',13]
  ]
 },
 {
  name:'备餐上桌',
  summary:'从中厨到圆桌，先借岛台分装，再从桌侧上菜。开餐前收好吧椅，端菜与落座就能错开。',
  steps:[
   ['M972 212',20,'中厨','水槽、灶台和高柜围合在三面。把待上桌的餐盘集中到靠出口一侧，减少往返。'],
   ['V317 Q972 363 1018 363 H1068 Q1114 363 1114 409 V459',22,'中岛','从厨房出来绕过岛台端头，在靠餐桌一侧分餐。岛台旁的座椅收进去，才能让人顺畅转身。'],
   ['V664 Q1114 730 1180 730 H1216',31,'上菜转角','这段路与回卧室的通道交会。端热菜时先看左右，再绕到圆桌侧边。'],
   ['H1368 Q1426 730 1426 672 V520',23,'圆桌侧边','从两把餐椅之间上菜，避开椅背。用餐时少开相邻餐边柜，餐后沿原路回收餐具。']
  ]
 },
 {
  name:'家务洗护',
  summary:'从玄关旁的储物间取出用品，贴着西厨柜体走到生活阳台。避开客厅地毯与用餐座位，经过厨房门口时仍需让行。',
  steps:[
   ['M271 710','doc/s23.webp','储物间','家用耗材集中存放在入户一侧。常用的放在靠门层架上，进出时不必把物品堆在过道。'],
   ['H420 Q456 710 490 720 Q526 729 560 729 H593',32,'玄关通道','出储物间后横穿玄关。购物袋、换下的鞋和临时放下的清洁工具都要避开入户正面。'],
   ['H799 Q865 729 865 663 V422',25,'西厨柜前','从中岛与西厨高柜之间通过。拿取用品后先合上柜门，转向阳台前留意中厨出口。'],
   ['V405 Q865 365 905 365 H1320 Q1366 365 1366 319 V258 Q1366 199 1425 199 H1560',6,'生活阳台','穿过移门后转向洗烘设备。衣篮和清洁用品留在操作台一侧，不占用移门前方的通路。']
  ]
 },
 {
  name:'儿童起居',
  summary:'从客厅绕过沙发背侧，经公卫外的走廊进入少儿房。把玩具收在窗边活动区，床侧保留一条夜间通路。',
  steps:[
   ['M934 1110',28,'客厅会合','从茶几与单椅之间起身，沿电视墙方向绕开座椅，回到客餐厅交界处。'],
   ['H912 Q873 1110 873 1071 V818 Q873 746 945 746 H1593',8,'公卫门外','餐区与卧室区在这里交会。公卫靠近少儿房，出门先看餐厅方向，避免和端菜的人相遇。'],
   ['H1719 Q1773 746 1773 800 V1015',10,'少儿房入口','进门先经过衣帽区，再往床边走。换衣和整理书包都可以在入口完成，避免把杂物带到床边。'],
   ['V1032 Q1773 1070 1798 1100 V1349 Q1798 1404 1743 1404 H1693',9,'窗边活动区','沿床尾走到窗边，阅读和游戏集中在这一侧。低凳用完放回窗边，给晚间经过的人留出空位。']
  ]
 },
 {
  name:'套卧往来',
  summary:'两间套卧分处住宅两侧，以客餐厅外缘的横向走廊相连。出门先经过衣帽区，家人串门时不穿越客厅座位。',
  steps:[
   ['M446 1087',13,'套卧一','沿床尾进入衣帽区再出门。玄关和睡眠区之间隔着一排衣柜，入户时视线不会直接落到床上。'],
   ['V789 Q446 737 498 737 H1008',24,'中岛端头','沿玄关前行，到了中岛末端就能看到客餐厅。直走去另一间套卧，向右转则进入会客区。'],
   ['H1592',7,'公卫外廊','公卫门口是走廊的分流点。经过这里继续前行即可到达套卧二，不用绕入少儿房或主卧。'],
   ['H1825 Q1879 737 1879 683 V520 Q1879 482 1917 482 H2006 Q2052 482 2052 456 Q2052 429 2079 429 H2105','r99','套卧二','穿过入口衣柜后转向床侧。床位退到走廊视线以外，来回取衣和进入套卫都能在套间内完成。']
  ]
 },
 {
  name:'夜间洗漱',
  summary:'主卧经衣帽间进入主卫，全程留在套间内。建议低位照明沿床侧和衣柜下缘布置，避免夜间打开整屋顶灯。',
  steps:[
   ['M2015 1314',4,'主卧床侧','从靠近过道的一侧下床，绕开床头柜与地毯边沿。夜间照明宜指向脚下，避开枕位。'],
   ['V1214 Q2015 1175 1997 1153 Q1979 1131 1979 1095 V959',35,'衣帽间入口','走过床头柜后向衣帽间转身。夜间只需照亮柜脚和转角，房门外的走廊仍可保持安静。'],
   ['H2343',1,'主卫门前','从两排衣柜之间经过，在梳妆台前转向主卫。梳妆凳归位后，转身和开门都有余地。'],
   ['V706 Q2343 672 2368 637',18,'双台盆','进门后沿台盆一侧洗漱，无需跨入淋浴区。镜前灯可独立开启，减少光线沿衣帽间回到卧室。']
  ]
 }
];

// Remember the current leg when returning from an associated panorama.
const circulationView={which:0,progress:0,focus:null};
function mountCirculation(root){
 const view=circulationView,W=2588,H=1613;
 const select=q=>$(q,root);
 root.innerHTML=`
  <div class="cir-types" role="group" aria-label="选择动线">
   ${circulationRoutes.map((r,i)=>`<button type="button" data-route="${i}">${r.name}</button>`).join('')}
  </div>
  <div class="cir-layout">
   <div class="cir-stage">
    <div class="cir-board">
     <div class="cir-viewport">
      <div class="cir-canvas">
       <img src="${resource('doc/plan.webp')}" width="${W}" height="${H}" alt="家具布置平面">
       <svg class="cir-trace" viewBox="0 0 ${W} ${H}" fill="none" aria-hidden="true">
        <path class="cir-border"/><path class="cir-guide"/><path class="cir-done"/>
       </svg>
       <span class="cir-walker"></span>
       <div class="cir-pins" role="group" aria-label="平面图动线点位"></div>
      </div>
     </div>
    </div>
    <div class="cir-controls">
     <button class="cir-play" type="button"></button>
     <button class="cir-prev" type="button" aria-label="上一点位" title="上一点位">${icon('prev')}</button>
     <input type="range" aria-label="动线进度" min="0" max="1000" value="0">
     <button class="cir-next" type="button" aria-label="下一点位" title="下一点位">${icon('next')}</button>
     <button class="cir-zoom" type="button"></button>
    </div>
    <div class="cir-stops" role="group" aria-label="选择停靠点"></div>
   </div>
   <aside class="cir-aside">
    <div class="cir-overview"><h3></h3><p></p></div>
    <div class="cir-spot">
     <button class="cir-picture" type="button" aria-haspopup="dialog"><img alt="">${icon('full')}</button>
     <div class="cir-reading">
      <h3 aria-live="polite" aria-atomic="true"></h3>
      <p></p>
     </div>
     <div class="cir-links">
      ${textbtn('','查看效果图','camera','link cir-shot')}
      ${textbtn('','全景漫游','panorama','link cir-pano')}
     </div>
    </div>
   </aside>
  </div>`;
 const trace=select('.cir-done'),walker=select('.cir-walker'),canvas=select('.cir-canvas');
 const play=select('.cir-play'),prev=select('.cir-prev'),next=select('.cir-next');
 const slider=select('input'),zoom=select('.cir-zoom'),narrow=matchMedia('(max-width:680px)');
 const types=$$('[data-route]',root);
 let frame=0,running=false,lastTime=0,steps,stops,buttons,total,position=-1;
 const locate=(el,p)=>{el.style.left=p.x*100/W+'%';el.style.top=p.y*100/H+'%'};
 const focused=()=>view.focus??narrow.matches;
 function crop(){
  const on=focused();
  const b=trace.getBBox();
  const w=on?Math.min(W,Math.max(b.width+340,(b.height+300)*W/H,1040)):W;
  const h=w*H/W;
  const x=Math.max(0,Math.min(W-w,b.x+(b.width-w)/2));
  const y=Math.max(0,Math.min(H-h,b.y+(b.height-h)/2));
  canvas.style.width=W*100/w+'%';
  canvas.style.left=-x*100/w+'%';
  canvas.style.top=-y*100/h+'%';
  zoom.innerHTML=icon(on?'map':'focus')+(on?'全屋平面':'聚焦路线');
 }
 function setPlayLabel(){
  const [glyph,label]=running?['pause','暂停']:view.progress>=1?['reset','重播']:view.progress>0?['play','继续']:['play','演示'];
  play.innerHTML=icon(glyph)+label;
  play.setAttribute('aria-label',label+'动线')
 }
 function describe(i){
  position=i;
  buttons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.stop===i));
  const [,key,name,note,panorama]=steps[i],shot=angles.find(a=>a.key===key);
  const point=panorama??shot.point;
  const picture=select('.cir-picture'),photo=select('.cir-picture img');
  const effect=select('.cir-shot'),tour=select('.cir-pano');
  picture.dataset.do=effect.dataset.do='shot:'+angles.indexOf(shot);
  picture.setAttribute('aria-label','查看'+shot.title);
  photo.src=resource(photoSmall(key));
  photo.alt=shot.title;
  effect.innerHTML=icon(key==='doc/s23.webp'?'book':'camera')+(key==='doc/s23.webp'?'查看方案页':'查看效果图');
  tour.hidden=!point;
  tour.dataset.do='room:'+point;
  select('.cir-reading h3').innerHTML=`<small>${pad(i+1)} / ${pad(steps.length)}</small>${name}`;
  select('.cir-reading p').textContent=note;
 }
 function paint(fraction){
  view.progress=Math.max(0,Math.min(1,fraction));
  const length=view.progress*total;
  trace.style.strokeDashoffset=total-length;
  locate(walker,trace.getPointAtLength(length));
  const i=stops.reduce((best,v,j)=>Math.abs(v-length)<Math.abs(stops[best]-length)?j:best,0);
  if(position!==i)describe(i);
  prev.disabled=i===0;
  next.disabled=i===steps.length-1;
  slider.value=Math.round(view.progress*1000);
  slider.setAttribute('aria-valuetext',steps[i][2]+'，'+Math.round(view.progress*100)+'%');
  if(!running)setPlayLabel()
 }
 function pause(){
  cancelAnimationFrame(frame);
  running=false;
  setPlayLabel()
 }
 function tick(time){
  if(!running)return;
  if(light.open||sheet.open){pause();return}
  const dt=lastTime?Math.min(time-lastTime,100):0;
  lastTime=time;
  paint(view.progress+dt/(Math.max(total*8,12500)));
  if(view.progress>=1){pause();return}
  frame=requestAnimationFrame(tick)
 }
 function goTo(i){
  pause();
  paint(stops[i]/total)
 }
 function choose(which){
  pause();
  if(view.which!==which)view.progress=0;
  view.which=which;
  position=-1;
  types.forEach((b,j)=>b.setAttribute('aria-pressed',which===j));
  const selected=circulationRoutes[which];
  steps=selected.steps;
  select('.cir-overview h3').textContent=selected.name;
  select('.cir-overview p').textContent=selected.summary;
  // Measure the same SVG curve we draw, so the marker follows the route
  // through each doorway and lands on each numbered stop at any scale.
  let d='';
  stops=steps.map(([segment],i)=>{
   d+=segment;
   trace.setAttribute('d',d);
   return i?trace.getTotalLength():0
  });
  total=stops[stops.length-1];
  trace.style.strokeDasharray=total+' '+total;
  select('.cir-border').setAttribute('d',d);
  select('.cir-guide').setAttribute('d',d);
  select('.cir-pins').innerHTML=steps.map(([,,name],i)=>`<button type="button" data-stop="${i}" aria-label="第${i+1}站，${name}" title="${name}">${i+1}</button>`).join('');
  select('.cir-stops').innerHTML=steps.map(([,,name],i)=>`<button type="button" data-stop="${i}"><small>${pad(i+1)}</small>${name}</button>`).join('');
  buttons=$$('[data-stop]',root);
  $$('.cir-pins button',root).forEach((b,j)=>locate(b,trace.getPointAtLength(stops[j])));
  buttons.forEach(b=>b.onclick=()=>goTo(+b.dataset.stop));
  crop();paint(view.progress)
 }
 types.forEach((b,i)=>b.onclick=()=>choose(i));
 prev.onclick=()=>goTo(position-1);
 next.onclick=()=>goTo(position+1);
 zoom.onclick=()=>{view.focus=!focused();crop()};
 slider.oninput=()=>{pause();paint(+slider.value/1000)};
 play.onclick=()=>{
  if(running){pause();return}
  if(view.progress>=1)paint(0);
  lastTime=0;
  running=true;
  setPlayLabel();
  frame=requestAnimationFrame(tick)
 };
 const onHidden=()=>{if(document.hidden)pause()};
 select('.cir-spot').addEventListener('click',pause);
 document.addEventListener('visibilitychange',onHidden);
 narrow.addEventListener('change',crop);
 choose(view.which);
 return ()=>{
  pause();
  document.removeEventListener('visibilitychange',onHidden);
  narrow.removeEventListener('change',crop)
 }
}
