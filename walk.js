'use strict';
// A walkable cell is in the same connected component as the living room.
// Cells are 50 mm, indexed from (-10.5, 6.5), after opening the internal doors.
// The mask uses the walls, glazing, open door leaves, millwork and furniture
// intersecting 0.21–1.69 m, with a 10–15 cm margin around projected triangles.
function residenceFloor(){
 const floor=new Uint8Array(420*260);
 const lengths='5ZP.1F.A9.1F.89.16.T.1G.T.4.C.4.6W.16.T.1G.T.4.C.4.6W.16.T.1G.T.4.C.4.6W.16.T.1G.T.K.6W.16.T.1G.T.K.6U.18.T.1G.T.K.6U.18.T.1G.T.K.6U.18.T.1G.T.K.6U.18.T.1G.T.K.10.7.5O.17.T.1G.T.K.10.7.5O.17.T.1G.T.Z.L.7.5O.17.T.1G.T.Z.L.7.5O.17.T.1G.T.Z.L.7.5O.17.T.1G.1I.A.L.7.5O.17.T.1G.1I.A.L.7.5O.17.T.1G.1I.A.L.7.5O.17.T.1G.1I.A.L.7.5N.18.T.1G.1I.7.O.7.5N.18.T.1G.1I.5.Q.7.5S.8.8.M.U.9.2P.5.Q.7.68.M.U.8.2Q.5.Q.7.68.M.U.8.2K.B.Q.7.68.M.U.8.2K.B.Q.7.68.M.U.8.2L.A.Q.7.68.M.U.8.2L.A.Q.7.68.M.T.9.2L.A.Q.7.68.M.T.9.2L.A.Q.7.68.M.T.9.8.9.24.A.Q.7.67.N.T.R.23.C.O.7.5S.13.S.R.23.C.O.7.5K.2U.22.D.O.7.5K.2U.22.D.O.7.5K.2U.28.7.O.7.5K.2U.28.7.O.7.5K.2U.28.7.O.7.5L.2T.28.7.O.7.5L.1S.E.N.28.7.O.7.5L.1S.E.N.28.7.O.7.5L.1S.E.N.28.7.O.7.5L.7.S.T.E.M.29.8.M.8.5L.7.U.G.7.4.E.M.29.8.B.J.5L.7.V.E.9.3.E.M.1V.1G.5L.7.V.D.U.J.1V.1H.5K.7.V.D.V.I.1V.1D.5O.7.V.C.Y.G.1V.1D.5O.7.V.B.10.F.1V.1D.5O.7.V.B.11.2.5.7.1V.1D.5O.7.V.B.19.6.1V.1D.5O.7.V.B.19.6.1V.1D.5O.7.V.B.1A.5.1V.1D.5O.7.U.C.1B.4.1V.1D.5O.7.V.B.1B.4.1V.1D.5O.7.W.C.19.4.L.D.X.1D.5O.7.W.D.19.3.L.D.X.12.5Z.7.W.C.1A.3.L.D.X.R.6A.7.W.C.1A.3.L.D.X.R.6A.7.W.C.1A.3.L.D.X.R.6A.7.W.C.1A.3.L.D.X.R.6A.7.W.C.1A.3.L.D.X.R.6A.7.W.B.19.5.L.D.X.R.6A.7.W.B.17.7.L.D.X.R.6A.7.W.B.16.8.L.D.X.R.6A.7.V.C.15.9.L.D.X.R.6A.7.R.G.15.9.L.E.11.M.6A.7.R.H.14.9.O.D.10.L.1G.F.4F.7.Q.I.15.8.Q.C.Z.L.1G.F.4F.7.Q.H.17.7.Q.C.Z.L.1G.F.4F.7.Q.F.1B.5.Q.C.Z.L.1G.F.4F.7.Q.E.1D.4.Q.C.Z.L.1G.F.4F.7.P.F.1D.4.Q.C.Z.L.1G.F.4F.7.P.F.1D.4.Q.C.Z.L.14.X.49.7.P.F.1D.5.P.C.Z.L.14.X.49.7.P.F.1D.5.P.C.Z.L.15.W.49.7.O.H.1C.5.P.C.Y.M.15.W.49.7.O.H.1B.6.O.D.Y.M.15.W.49.7.O.I.19.7.N.E.Y.M.15.W.49.7.O.I.19.7.N.E.Y.M.15.W.49.7.N.K.17.8.N.E.X.N.15.W.2T.2.7.9.Y.7.N.L.15.9.N.E.X.9.8.6.15.W.2T.I.Y.8.M.L.6.2.N.4.5.A.N.7.14.9.1I.X.1K.26.J.8.M.V.K.K.N.7.14.9.1I.X.1K.26.J.8.L.Z.E.N.N.7.14.9.1U.L.1K.26.J.8.L.Z.E.N.N.7.14.9.1U.L.1K.26.J.8.L.Z.E.N.N.7.14.9.1X.I.1K.26.J.8.L.Z.E.N.N.7.14.9.1X.I.12.2O.J.9.J.10.E.N.N.7.14.9.1X.I.12.X.7.1K.I.1T.E.N.M.8.13.A.1X.I.12.W.9.1L.F.2V.L.A.12.A.1X.I.12.W.9.4V.L.2A.19.I.12.W.9.7Q.19.I.12.W.9.7Q.19.I.12.W.9.7Q.F.1C.12.W.9.7Q.F.1C.12.W.9.7Q.F.1C.12.W.8.7R.F.1C.26.7R.F.1C.26.7R.F.1C.26.7R.F.1C.26.7R.F.1C.26.7R.F.1C.26.7R.F.1C.27.A.C.74.F.1C.27.A.C.74.F.6.C.U.27.9.1O.5T.F.6.C.U.27.9.1O.2Y.1F.A.P.A.M.6.C.U.27.9.1O.2Y.1F.A.P.A.1G.8.2H.9.1O.1Z.B.O.1F.9.R.9.1H.7.2H.9.1O.1Y.D.N.1F.9.R.9.1H.7.2H.9.1O.1X.F.M.1F.9.R.9.1H.7.2H.9.1O.1W.H.L.1F.9.R.9.1H.7.2H.9.1O.1V.J.K.1F.9.R.9.1H.7.2G.A.1O.1V.J.K.1F.9.R.9.1H.7.2G.9.1P.1V.J.L.1E.9.R.9.1H.7.2G.9.1P.1V.J.L.1E.9.R.9.1H.7.2G.9.1P.1S.M.L.V.S.R.9.1H.F.28.9.1P.1R.N.L.V.R.T.8.1H.F.28.8.1Q.1R.N.L.V.R.T.8.1H.F.28.8.1Q.1Q.O.L.V.R.T.8.1I.E.28.8.1Q.1Q.O.L.V.R.T.8.1J.D.28.8.1Q.1P.P.L.V.Q.V.7.1J.D.28.8.1Q.K.5.Z.Q.L.V.Q.V.7.1J.D.28.8.1Q.J.7.Y.P.M.V.Q.V.7.1J.D.27.9.1Q.I.9.W.R.L.V.Q.V.7.1J.D.1G.10.1Q.H.B.V.R.L.V.Q.V.7.1J.D.1G.10.1Q.G.D.T.T.K.V.Q.V.8.1I.D.1G.11.1P.F.F.S.U.J.V.Q.V.1G.A.D.1G.11.1P.E.I.P.V.J.V.Q.V.1G.A.D.1G.14.1M.D.J.O.X.I.V.Q.V.1H.8.E.1G.14.1M.C.L.N.X.I.V.R.T.24.1G.14.1M.C.M.M.Y.H.V.R.T.24.1G.15.1L.C.M.M.Z.G.V.V.L.28.1G.1Y.S.C.M.M.Z.G.V.V.L.28.1G.1Y.S.C.M.M.10.F.V.V.L.28.1G.1Y.S.C.M.M.10.E.W.V.L.28.1I.8.K.6.1Q.C.M.O.Y.E.W.V.L.28.1I.7.M.4.1R.D.L.P.Y.D.W.V.L.28.1I.7.M.4.1R.E.J.R.X.D.1E.D.L.28.1I.7.M.4.1R.F.H.T.W.D.1E.D.L.28.1I.7.M.4.1R.G.F.V.V.D.1E.D.L.28.1I.7.M.4.1R.H.D.E.D.6.V.C.1E.D.L.A.1Q.8.1I.7.M.4.1R.I.B.D.G.6.U.C.1E.D.L.9.1R.8.1I.7.M.4.1R.J.9.D.I.5.U.C.1E.D.L.9.1R.8.1I.7.M.4.1R.K.6.F.J.5.T.C.1E.D.L.9.1R.8.1D.C.M.4.1R.14.K.6.T.B.1E.D.L.9.1R.8.1D.C.M.4.1R.13.M.5.T.B.1E.D.L.9.1R.8.1D.C.M.4.1R.13.M.6.S.B.1E.D.L.9.1R.8.1D.B.N.4.1R.13.N.5.S.B.1E.D.L.9.1R.8.1D.A.O.4.1R.12.O.5.S.B.1E.D.L.9.1R.8.1D.A.O.4.1R.12.O.6.R.B.1P.2.L.9.1R.8.1D.A.O.4.1R.12.O.6.R.B.1Q.1.L.9.1R.8.1D.A.O.4.1R.12.O.6.R.B.1Q.1.L.9.1R.8.1D.A.O.4.1R.12.O.6.R.B.1Q.1.L.9.1R.8.1D.A.O.4.1R.12.P.5.R.B.1Q.1.L.9.1R.8.1D.A.O.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1D.A.O.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1D.A.O.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1J.5.N.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1L.8.I.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1M.7.I.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1M.7.I.4.1R.12.P.6.Q.B.1Q.1.L.9.1R.8.1M.7.I.4.1R.12.P.6.Q.B.1Q.1.K.A.1R.8.1M.7.I.4.1R.12.P.6.Q.B.1Q.1.K.A.1R.8.1M.7.I.4.1R.12.P.6.Q.B.1Q.1.K.C.1O.L.1A.7.I.4.1R.12.P.6.Q.B.1Q.1.K.C.1O.L.1A.7.I.4.1R.12.O.7.Q.B.1Q.1.K.C.1O.N.18.7.I.4.1R.12.O.7.Q.B.1Q.1.K.C.1O.N.18.7.I.4.1R.12.O.7.Q.B.1Q.1.K.C.1O.N.18.7.I.4.1R.12.O.7.Q.B.1Q.1.K.C.1O.N.18.7.I.4.1R.12.O.7.Q.B.1Q.1.K.C.1O.N.18.7.I.4.1R.13.N.7.Q.B.1Q.1.K.C.1O.N.17.8.I.4.1R.13.M.8.Q.B.1Q.1.K.J.1A.U.1X.5.1Q.13.M.8.Q.B.1Q.1.K.J.1A.U.1X.13.S.14.K.9.Q.B.1Q.1.K.J.1A.U.1X.13.S.15.J.9.Q.B.1Q.1.K.J.1A.U.1X.13.S.15.I.A.Q.B.1Q.1.K.J.1A.U.1X.13.S.16.G.B.Q.B.1Q.1.K.J.1A.U.1X.13.S.18.C.D.Q.B.1Q.1.K.J.1A.U.3S.1X.Q.B.1Q.1.K.J.1A.U.3S.1X.Q.B.1Q.1.K.J.1A.U.3S.1X.Q.B.1Q.1.K.J.1A.U.3S.1X.L.G.1Q.1.K.J.1A.U.3S.1X.L.G.R.10.K.J.1A.U.3S.1X.L.G.R.10.K.J.1A.U.3S.1X.L.G.R.10.K.J.1A.U.3S.P.K.6.13.G.R.10.K.J.1A.U.3S.P.K.6.13.G.R.10.K.J.1A.U.3S.P.K.6.13.G.R.10.K.J.1A.U.3S.K.P.6.13.G.R.10.K.J.1A.U.3S.H.S.6.13.G.R.10.K.J.1A.U.3S.G.T.6.Z.K.K.17.K.J.1A.U.3S.G.T.6.Z.K.K.17.K.J.1A.U.3S.G.T.6.Z.K.K.17.K.J.1A.U.3S.G.1Y.K.K.17.K.J.1A.U.3S.G.1Y.K.K.17.K.J.1A.U.3S.H.1X.K.K.17.K.J.1A.U.3S.H.1X.K.K.17.K.J.1A.U.3S.I.1W.K.K.17.K.J.1A.U.3S.I.1W.K.K.17.K.J.1A.U.3S.O.1Q.K.K.17.K.J.1A.K.8.2.3S.O.1Q.K.K.X.6.4.K.J.1A.J.A.1.3S.O.1Q.M.I.X.6.4.K.J.1A.I.B.1.3S.O.1Q.M.I.W.8.3.K.J.1A.H.45.O.1Q.M.I.F.9.7.A.2.K.J.19.I.45.O.M.4.10.N.H.F.A.5.X.J.19.B.4C.P.K.6.Z.P.F.E.C.2.Z.J.19.A.4D.Q.I.8.I.15.F.E.C.2.Z.J.19.8.4F.R.G.B.F.18.B.G.1D.K.18.7.4G.36.A.G.1D.1Y.4H.36.A.G.S.1.K.1W.4J.36.A.G.R.2.K.1V.4K.36.A.G.Q.3.K.1U.4L.36.A.H.O.4.K.1U.S.1.3S.36.A.H.N.5.K.1U.R.2.3S.35.B.H.N.5.K.1U.M.7.3S.35.B.H.L.7.K.1U.M.7.3S.35.B.H.L.7.K.1U.M.7.3T.34.B.H.L.7.K.1V.L.7.3U.33.B.H.L.7.K.1W.K.7.3U.33.B.H.L.7.K.G.1B.5.K.7.3U.33.B.H.L.7.K.G.1B.6.H.9.3U.33.B.H.L.7.K.G.1B.7.E.B.3U.33.B.I.K.7.K.G.1B.8.C.C.3U.33.B.I.J.8.K.G.1B.8.B.D.3J.5.6.33.B.J.I.8.K.G.1B.9.8.F.3J.3E.B.K.H.8.K.G.1B.9.7.G.3J.3E.B.L.G.8.K.G.1B.W.3J.3E.9.P.E.8.K.G.1B.W.3J.3D.A.S.B.8.K.G.1B.W.3M.39.B.T.A.8.K.G.1B.W.3M.39.B.U.8.9.K.G.1B.W.3N.W.8.24.B.1B.K.G.1B.W.3N.W.8.24.2A.C.1B.W'.split('.');
 let k=0;
 lengths.forEach((s,i)=>{const n=parseInt(s,36);if(i%2)floor.fill(1,k,k+n);k+=n});
 function clear(x,y){
  const i=Math.floor(x*20+210),j=Math.floor(130-y*20);
  return i>=0&&j>=0&&i<420&&j<260&&floor[j*420+i]===1
 }
 function move(p,dx,dy){
  // Sub-step along each axis. This also lets a visitor slide along a wall.
  const n=Math.ceil(Math.hypot(dx,dy)/.018);
  for(let i=0;i<n;i++){
   if(clear(p.x+dx/n,p.y))p.x+=dx/n;
   if(clear(p.x,p.y+dy/n))p.y+=dy/n
  }
 }
 // The photographic camera centres can be within chairs or a bed in the mesh.
 // Use nearby clear positions, facing in the same direction.
 const landing=[null,[-1.62,-.87],[-3.73,1.2],[-7.4,-1.35],[-9.22,-1.9],
   [-3.31,5.05],[2.8,-4.17],[7.4,-5.15],[7.88,-1.08],[8.82,1.24],
   [6.58,3.29],[5.18,4.33],[2.32,2.03],[-2.57,-3.38]];
 function start(id){
  const [x,y]=landing[id];
  if(clear(x,y))return {x,y};
  let best=Infinity,nearest;
  for(let i=0;i<floor.length;i++)if(floor[i]){
   const a=(i%420+.5-210)/20,b=(129.5-Math.floor(i/420))/20;
   const d=(a-x)**2+(b-y)**2;
   if(d<best){best=d;nearest={x:a,y:b}}
  }
  return nearest
 }
 // Door thresholds, rather than distance through a partition, identify the room.
 function room({x,y}){
  if(x< -4.55&&y<.18)return x< -8.46&&y< -1.42?4:3;
  if(y>4.31&&x< -1)return 5;
  if(y>4.31&&x> -1&&x<3.28)return 2;
  if(x>1.5&&y<.03)return x<4.47?6:y< -2.24?7:8;
  if(x>6.35&&y<2.77&&y>=.03)return 9;
  if(x>1.55&&x<3.86&&y>1.36)return 12;
  if(x>3.86&&y>1.36)return x<5.85&&y>3.71?11:10;
  if(y>1.03&&x> -4.55&&x<1.55)return 2;
  if(y< -3.1)return 13;
  return 1
 }
 function label({x,y},id){
  if(y>4.31&&x> -1&&x<3.28)return '生活阳台';
  if(x< -7.98&&y>.18)return '储物间';
  if(x< -4.55&&y>.18)return '玄关';
  if(x>1.55&&x<6.35&&y>=.03&&y<1.36)return '走廊';
  if(x> -1.95&&x<1.55&&y>1.03&&y<=4.31)return '餐厅';
  return points[id-1].name
 }
 return {clear,start,move,room,label}
}

function residenceWalk(space,pano,onRoom,manual){
 const canvas=$('.walk-view',space),button=$('.walk-mode',space),joy=$('.walk-joy',space),
       marker=$('.walk-marker',space),loading=$('.loading',space),hint=$('.pano-note',space),
       versions=$('.walk-versions',space),sun=$('.walk-light',space),heading=$('.roomhead h2',space);
 const floor=residenceFloor(),pose={heading:0,pitch:0},touches=new Map(),keys=new Set();
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),controller=new AbortController();
 const listen=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:controller.signal,passive:false});
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pending=false,active=false,disposed=false,modelApi=null,frame=0,last=0,zoom=1;
 let forward=0,side=0,stickID=null,step=null,turning=false,pinched=false,hour=14;
 let photoPanel,photoToggle;
 const panoHint=hint.textContent;
 const look=$('.look-up',space),upThreshold=-.32;
 let tiltFrame=0;
 function cancelTilt(){
  cancelAnimationFrame(tiltFrame);tiltFrame=0
 }
 function updateTilt(value){
  const up=value<upThreshold;
  if(look.textContent===(up?'平视':'天花'))return;
  look.textContent=up?'平视':'天花';
  look.title=up?'恢复平视':'查看天花';
  look.setAttribute('aria-label',look.title);
  look.classList.toggle('selected',up)
 }
 // Tilt in place. Unlike the reset command, this preserves the walk position,
 // viewing direction and zoom. Both cameras use negative pitch for up.
 listen(look,'click',()=>{
  if(pending||(!active&&pano.room!==point))return;
  stop();pano.spin(false);
  // Frame the cove and spring line with a little wall for scale. In the
  // smaller rooms the wall is closer and its ceiling appears higher.
  const level=[1,2,13].includes(point) ? .405 : [3,6,7,10].includes(point) ? .528 : .62;
  const from=active?pose.pitch:pano.view.pitch,to=from<upThreshold?0:-level;
  const start=performance.now();
  function tilt(now){
   const t=reduced?1:clamp((now-start)/480,0,1),value=from+(to-from)*t*t*(3-2*t);
   if(active){pose.pitch=value;show(t<1)}
   else{pano.tilt(value);updateTilt(value)}
   tiltFrame=t<1?requestAnimationFrame(tilt):0
  }
  tilt(start)
 });
 const sphere=$('.sphere-view',space);
 listen(sphere,'pointerdown',cancelTilt);
 listen(sphere,'pointermove',()=>{if(!active&&!tiltFrame)updateTilt(pano.view.pitch)});
 listen(sphere,'dblclick',()=>{if(!active)updateTilt(pano.view.pitch)});
 function show(moving=true){
  if(!active)return;
  updateTilt(pose.pitch);
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  // Match the default perspective of the 360-degree image at every aspect.
  pose.tanHalfVertical=Math.min(.83,1.03/Math.max(.1,aspect))/zoom;
  modelApi.setEnvironment?.(point);
  modelApi.walkPose(pose,moving);
  const label=floor.label(pose,point);
  if(heading.textContent!==label)heading.textContent=label;
  marker.style.left=(532+pose.x*46.97)/10.35+'%';
  marker.style.top=(332-pose.y*47.05)/6.45+'%';
  marker.style.setProperty('--hdg',pose.heading+'rad')
 }
 function sunlight(t){
  hour=t;modelApi.setTime(t);
  space.classList.toggle('walk-night',t===20);
  for(const b of sun.children){
   if(!b.dataset.sun)continue;
   b.classList.toggle('selected',+b.dataset.sun===t);
   b.setAttribute('aria-pressed',+b.dataset.sun===t)
  }
 }
 function closePhoto(refocus=false){
  if(!photoPanel||photoPanel.hidden)return;
  photoPanel.hidden=true;
  photoToggle.setAttribute('aria-expanded','false');
  if(refocus)photoToggle.focus({preventScroll:true})
 }
 function setClean(enabled){
  closePhoto();stop();
  space.classList.toggle('photo-clean',enabled);
  const restore=$('.photo-restore',space);
  if(restore)restore.hidden=!enabled;
  if(!enabled)photoToggle?.focus({preventScroll:true})
 }
 function mountPhoto(){
  if(!sun.parentElement||photoPanel)return;
  const defaults={exposure:0,warmth:0,sun:1,fill:1,outside:0};
  const settings={...defaults};
  const ev=x=>(x>0?'+':'')+x.toFixed(2)+' EV';
  const warmth=x=>x===0?'中性':(x<0?'冷 ':'暖 ')+Math.round(100*Math.abs(x));
  const percent=x=>Math.round(100*x)+'%';
  const controls=[
   ['exposure','曝光',ev],['warmth','冷暖',warmth],['sun','日光强度',percent],
   ['fill','室内补光',percent],['outside','窗外曝光',ev]
  ];
  sun.insertAdjacentHTML('beforeend',
   '<button type="button" class="photo-toggle" aria-label="摄影调节" title="摄影调节" aria-controls="walk-photo" aria-expanded="false">'+
   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg></button>');
  sun.insertAdjacentHTML('afterend',
   '<div id="walk-photo" class="walk-photo" role="group" aria-label="摄影调节" hidden>'+
   '<div class="photo-head"><span>摄影调节</span><button type="button" class="photo-hide">收起界面</button><button type="button" class="photo-reset">恢复默认</button>'+
   '<button type="button" class="photo-close" aria-label="关闭摄影调节">'+icon('close')+'</button></div>'+
   controls.map(([key,label])=>'<div class="photo-control"><label for="photo-'+key+'">'+label+'</label>'+
    '<input id="photo-'+key+'" type="range" min="'+(defaults[key]-1)+'" max="'+(defaults[key]+1)+'" step="0.05" value="'+defaults[key]+'">'+
    '<span aria-hidden="true"></span></div>').join('')+'</div>');
  photoToggle=$('.photo-toggle',sun);
  photoPanel=$('#walk-photo',space);
  space.insertAdjacentHTML('beforeend','<button class="photo-restore" type="button" hidden title="显示界面 (Esc)">显示界面</button>');
  listen($('.photo-hide',photoPanel),'click',()=>setClean(true));
  listen($('.photo-restore',space),'click',()=>setClean(false));
  const apply=moving=>modelApi.setPhoto?.({...settings},moving);
  function update(){
   for(const [key,,format] of controls){
    const slider=$('#photo-'+key,photoPanel),value=settings[key],label=format(value);
    slider.value=value;
    slider.nextElementSibling.textContent=label;
    slider.setAttribute('aria-valuetext',label)
   }
  }
  update();
  listen(photoToggle,'click',()=>{
   if(!photoPanel.hidden){closePhoto();return}
   if(!$('.map',space).hidden)$('[data-do="map"]',space).click();
   stop();photoPanel.hidden=false;
   photoToggle.setAttribute('aria-expanded','true')
  });
  listen($('.photo-close',photoPanel),'click',()=>closePhoto(true));
  listen($('.photo-reset',photoPanel),'click',()=>{
   Object.assign(settings,defaults);update();apply(false)
  });
  listen(photoPanel,'input',e=>{
   settings[e.target.id.slice(6)]=e.target.valueAsNumber;
   update();apply(true)
  });
  listen(photoPanel,'change',()=>apply(false));
  const dismiss=e=>{
   if(!photoPanel.hidden&&!sun.contains(e.target)&&!photoPanel.contains(e.target))closePhoto()
  };
  listen(document,'pointerdown',dismiss);
  listen(document,'focusin',dismiss)
 }
 function animate(){if(!frame&&active)frame=requestAnimationFrame(tick)}
 function tick(t){
  frame=0;
  if(!active)return;
  if(document.hidden||nav.classList.contains('open')||sheet.open||light.open){stop();return}
  const dt=Math.min(.08,Math.max(.01,(t-last)*.001||.016));last=t;
  if(turning)pose.heading+=dt*.14;
  let x=side+(+keys.has('d'))-(+keys.has('a'));
  let y=forward+(+(keys.has('w')||keys.has('arrowup')))-(+(keys.has('s')||keys.has('arrowdown')));
  let dist=dt*1.58/Math.max(1,Math.hypot(x,y));
  if(step){
   x=step.x;y=step.y;dist=Math.min(step.left,dt*2.1);step.left-=dist;
   if(step.left<=0)step=null
  }
  if(x||y){
   const s=Math.sin(pose.heading),c=Math.cos(pose.heading),a=pose.x,b=pose.y;
   floor.move(pose,(x*c+y*s)*dist,(y*c-x*s)*dist);
   const room=floor.room(pose);
   if(room!==point)onRoom(room,true);
   if(pose.x===a&&pose.y===b){
    if(step)step=null;
    joy.classList.add('walk-blocked')
   }else joy.classList.remove('walk-blocked')
  }
  show();
  if(keys.size||step||side||forward||turning)animate()
 }
 function unstick(){
  stickID=null;side=forward=0;
  joy.style.setProperty('--jx','0px');joy.style.setProperty('--jy','0px');
  joy.classList.remove('walk-blocked')
 }
 function interrupt(){
  cancelTilt();turning=false;manual();step=null
 }
 function stop(){
  interrupt();keys.clear();touches.clear();unstick();last=0;
  cancelAnimationFrame(frame);frame=0
 }
 function place(id,view){
  stop();
  const p=points[id-1];
  Object.assign(pose,floor.start(id),{heading:(view?.yaw??p.yaw)-Math.PI/2-p.az,
    pitch:clamp(view?.pitch??p.pitch,-Math.PI/2,Math.PI/2)});
  zoom=1;onRoom(id,true);show(false)
 }
 function scale(f){zoom=clamp(zoom*f,.78,2.2);show()}
 function release(m){m?.dispose();if(m)canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}
 function displayMode(){
  if(!active&&space.classList.contains('photo-clean'))setClean(false);
  space.classList.toggle('is-walking',active);
  if(active)mountPhoto();else closePhoto();
  button.innerHTML=active?icon('panorama')+'返回全景':icon('arrow')+'自由行走';
  button.setAttribute('aria-pressed',active);
  hint.textContent=active?'实时模型　·　WASD 或摇杆行走　·　轻点迈步':panoHint;
  versions.hidden=active;sun.hidden=!active;joy.hidden=!active;
  canvas.setAttribute('aria-hidden',!active);
  $('.sphere-view',space).setAttribute('aria-hidden',active)
 }
 async function toggle(){
  if(pending||disposed)return;
  cancelTilt();
  if(active){
   const current=points[point-1],view={yaw:pose.heading+Math.PI/2+current.az,pitch:pose.pitch};
   stop();active=false;displayMode();version=0;
   await loadRoom(false,view);
   return
  }
  pending=true;button.disabled=true;
  loading.hidden=false;loading.textContent='正在载入三维空间…';
  pano.spin(false);manual();
  try{
   if(!modelApi)modelApi=await window.mountModel(canvas,'model.bin',{walk:true,motions:window.MOTIONS,texture:'textures.webp'});
   if(disposed){release(modelApi);return}
   active=true;displayMode();space.classList.remove('previewing');
   sunlight(hour);
   place(point,pano.room===point?pano.view:null);
   if(matchMedia('(pointer:coarse)').matches)notice('滑动左下摇杆行走，拖动画面环视')
  }catch(error){
   if(disposed)return;
   active=false;displayMode();
   notice('此设备暂时无法打开三维行走，可继续浏览全景');
   console.warn('Walk unavailable',error)
  }finally{
   pending=false;
   if(!disposed){button.disabled=false;loading.hidden=true}
  }
 }
 listen(button,'click',toggle);
 listen(sun,'click',e=>{const b=e.target.closest('[data-sun]');if(active&&b)sunlight(+b.dataset.sun)});
 listen(window,'keydown',e=>{
  const key=e.key.toLowerCase();
  if(key==='escape'&&space.classList.contains('photo-clean')){e.preventDefault();setClean(false);return}
  if(key==='escape'&&photoPanel&&!photoPanel.hidden){e.preventDefault();closePhoto(true);return}
  if(!active||e.ctrlKey||e.altKey||e.metaKey||sheet.open||light.open||nav.classList.contains('open')||
     e.target.matches?.('input,select,textarea,[contenteditable]')||!['w','a','s','d','arrowup','arrowdown'].includes(key))return;
  e.preventDefault();interrupt();keys.add(key);animate()
 });
 listen(window,'keyup',e=>{
  keys.delete(e.key.toLowerCase());
  if(!keys.size)joy.classList.remove('walk-blocked')
 });
 listen(window,'blur',()=>{if(active)stop()});
 listen(document,'visibilitychange',()=>{if(active&&document.hidden)stop()});
 function joystick(e){
  if(e.pointerId!==stickID)return;
  const r=joy.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.32),b=(e.clientY-r.top-r.height/2)/(r.height*.32);
  const m=Math.max(1,Math.hypot(a,b));side=a/m;forward=-b/m;
  joy.style.setProperty('--jx',side*r.width*.30+'px');
  joy.style.setProperty('--jy',-forward*r.height*.30+'px');
  animate()
 }
 listen(joy,'pointerdown',e=>{
  if(!active||stickID!==null)return;
  e.preventDefault();interrupt();stickID=e.pointerId;joy.setPointerCapture(stickID);joystick(e)
 });
 listen(joy,'pointermove',joystick);
 listen(joy,'click',e=>{if(e.detail===0&&active){interrupt();step={x:0,y:1,left:.46};animate()}});
 listen(canvas,'wheel',e=>{if(active){e.preventDefault();scale(Math.exp(-e.deltaY*.001))}});
 listen(canvas,'pointerdown',e=>{
  if(!active||e.button!==0)return;
  interrupt();canvas.setPointerCapture(e.pointerId);
  // An outside tap closes the controls without also taking a step.
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0,dismiss:photoPanel&&!photoPanel.hidden});
  pinched=touches.size>1
 });
 listen(canvas,'pointermove',e=>{
  const p=touches.get(e.pointerId);
  if(!p||!active)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(touches.size===2){
   const other=[...touches.values()].find(q=>q!==p);
   scale(Math.hypot(e.clientX-other.x,e.clientY-other.y)/Math.max(1,Math.hypot(p.x-other.x,p.y-other.y)))
  }else{
   const speed=1.8*pose.tanHalfVertical/Math.max(1,canvas.clientHeight);
   pose.heading-=dx*speed;
   pose.pitch=clamp(pose.pitch-dy*speed,-Math.PI/2,Math.PI/2);
   show()
  }
  p.x=e.clientX;p.y=e.clientY;p.moved+=Math.hypot(dx,dy)
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture']){
  listen(joy,ev,e=>{if(e.pointerId===stickID)unstick()});
  listen(canvas,ev,e=>{
   const p=touches.get(e.pointerId);
   touches.delete(e.pointerId);
   if(!active||!p||p.dismiss||pinched||p.moved>7||ev!=='pointerup')return;
   const r=canvas.getBoundingClientRect(),angle=Math.atan((2*(p.x-r.left)-r.width)/r.height*pose.tanHalfVertical);
   step={x:Math.sin(angle),y:Math.cos(angle),left:reduced?.32:.69};
   animate()
  })
 }
 const resize=new ResizeObserver(()=>show(false));resize.observe(canvas);
 return {
  get walking(){return active},get pending(){return pending},get room(){return pano.room},
  place,async load(...args){
   cancelTilt();
   const result=await pano.load(...args);
   if(result&&!active&&!disposed)updateTilt(pano.view.pitch);
   return result
  },
  spin(v){if(active){turning=v;if(v)animate()}else pano.spin(v)},
  scale(f){if(active)scale(f);else pano.scale(f)},
  shift(d){if(active){interrupt();pose.heading+=d;show()}else pano.shift(d)},
  reset(){cancelTilt();if(active)place(point);else{pano.reset();updateTilt(pano.view.pitch)}},
  dispose(){
   disposed=true;stop();controller.abort();resize.disconnect();
   if(!pending)release(modelApi);
   pano.dispose()
  }
 }
}
