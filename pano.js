'use strict';
function projectPanorama(canvas,orientation,manual){
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let draw,upload,release,ready=false,initial,request=0,rotating=false,yaw=0,pitch=0,zoom=1,raf=0,last=0,disposed=false,hx,hy;
 if(gl){
  let program=gl.createProgram();
  function shader(type,src){
   let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 pos; void main(){pos=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}');
  shader(gl.FRAGMENT_SHADER,`precision highp float;
   varying vec2 pos;uniform vec4 cam;uniform sampler2D sphere;
   void main(){
    vec2 plane=pos*cam.zw;
    float z=cos(cam.y)-sin(cam.y)*plane.y;
    float y=sin(cam.y)+cos(cam.y)*plane.y;
    float az=atan(plane.x,z)+cam.x;
    float el=atan(y,length(vec2(plane.x,z)));
    vec2 uv=vec2(fract(.5+az*.15915494309),.5+el*.31830988618);
    gl_FragColor=texture2D(sphere,uv);
   }`);
  gl.linkProgram(program);gl.useProgram(program);
  let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  let loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  const cam=gl.getUniformLocation(program,'cam');
  upload=im=>{
   let max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
   if(im.width>max){const c=document.createElement('canvas');c.width=max;c.height=max/2;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im=c}
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
  };
  draw=()=>{gl.viewport(0,0,canvas.width,canvas.height);gl.uniform4f(cam,yaw,pitch,hx,hy);gl.drawArrays(gl.TRIANGLES,0,3)};
  release=()=>{gl.deleteProgram(program);gl.deleteBuffer(vb);gl.deleteTexture(tex);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 }else{
  const ctx=canvas.getContext('2d');let pixels,sw,sh;
  upload=im=>{const c=document.createElement('canvas');sw=c.width=im.width;sh=c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);pixels=new Uint32Array(g.getImageData(0,0,sw,sh).data.buffer)};
  draw=()=>{let w=canvas.width,h=canvas.height,data=ctx.createImageData(w,h),dst=new Uint32Array(data.data.buffer),s=Math.sin(pitch),c=Math.cos(pitch);
   for(let j=0;j<h;j++){let b=(2*j/h-1)*hy,y=s+c*b,z=c-s*b;
    for(let i=0;i<w;i++){let a=(2*i/w-1)*hx,u=(.5+(yaw+Math.atan2(a,z))/(2*Math.PI)),v=.5+Math.atan2(y,Math.sqrt(a*a+z*z))/Math.PI;
    dst[w*j+i]=pixels[Math.min(sh-1,Math.floor(sh*v))*sw+Math.floor(sw*(u-Math.floor(u)))]}
   }ctx.putImageData(data,0,0)
  };release=()=>pixels=null
 }
 function schedule(){if(!raf&&!disposed)raf=requestAnimationFrame(frame)}
 function frame(t){
  raf=0;if(!ready||disposed)return;
  if(rotating){yaw+=Math.min(48,t-last)*.000095;schedule()} last=t;
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  let ratio=Math.min(devicePixelRatio||1,gl?2:1,(gl?3200:1050)/Math.max(w,h));
  let width=Math.floor(w*ratio),height=Math.floor(h*ratio);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  hx=clamp(Math.min(1.03,.83*w/h)/zoom,.22,1.44);hy=hx*h/w;
  pitch=clamp(pitch,-1.39,1.39);draw();orientation(yaw)
 }
 const observe=new ResizeObserver(schedule);observe.observe(canvas);
 const contacts=new Map();const dist=()=>{let [a,b]=[...contacts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 function manualStop(){rotating=false;manual()}
 canvas.onpointerdown=e=>{manualStop();contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  let p=contacts.get(e.pointerId);if(!p||!ready)return;
  if(contacts.size===2){let d=dist();p.x=e.clientX;p.y=e.clientY;zoom=clamp(zoom*dist()/Math.max(1,d),.73,2.7)}
  else{yaw-=(e.clientX-p.x)*hx*1.7/canvas.clientWidth;pitch-=(e.clientY-p.y)*hy*1.7/canvas.clientHeight;p.x=e.clientX;p.y=e.clientY}
  schedule()
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>contacts.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();manualStop();scale(Math.exp(-e.deltaY*.001))};
 function scale(f){zoom=clamp(f*zoom,.73,2.7);schedule()}
 function reset(){if(!initial)return;yaw=initial.yaw;pitch=initial.pitch;zoom=1;schedule()}
 canvas.ondblclick=reset;
 return {
  async load(url,start,keep=false){let mine=++request,im=new Image();im.src=window.LOCALPANO?.[url]||url;await im.decode();if(mine!==request||disposed)return false;
   upload(im);initial=start;if(!keep||!ready)reset();ready=true;schedule();return true
  },spin(v){rotating=v;schedule()},reset,scale,shift(delta){manualStop();yaw+=delta;schedule()},
  dispose(){disposed=true;request++;observe.disconnect();cancelAnimationFrame(raf);release()}
 }
}
function tourPage(){
 const opts=btn('map','平面定位','map')+btn('rotate','自动旋转','spin')+btn('mag','放大','add')+btn('min','缩小','minus')+btn('origin','视角复位','reset');
 main.innerHTML='<section class="space on-dark"><canvas aria-label="可拖动的 360 度全景"></canvas><div class="space-shade"></div><div class="space-ui"><div class="roomhead"></div><div class="stack">'+opts+'</div><div class="map" hidden>'+mapFloor()+'</div><div class="pano-note">拖动环视　·　滚轮或双指缩放</div><div class="space-foot">'+btn('rp','上一空间','prev')+'<div class="rail">'+order.map(id=>thumb('p/thumb/'+id+'.webp',points[id-1].name,'room:'+id,id===point)).join('')+'</div>'+btn('rn','下一空间','next')+'</div></div><div class="loading">正在载入全景…</div></section>';
 const spin=$('[data-do="rotate"]');
 walk=projectPanorama($('.space canvas'),yaw=>{let p=points[point-1];$('.map .current')?.style.setProperty('--hdg',yaw-Math.PI/2-p.az+'rad')},()=>{spin.classList.remove('selected');spin.setAttribute('aria-pressed','false')});
 loadRoom();disposer=()=>walk?.dispose()
}
async function loadRoom(keep=false){
 const p=points[point-1],current=walk,loading=$('.space .loading'),room=point;
 if(point===13)version=0;
 $('.roomhead').innerHTML='<div class="location"><h2>'+p.name+'</h2>'+textbtn('goto:model','3D 户型','cube','goModel')+'</div>'+(p.id===13?'<span>原始渲染</span>':choices(['后期','初调','原始'],version,'version','options'));
 $$('.space .dot').forEach(b=>b.classList.toggle('current',+b.dataset.p===point));
 $$('.space .thumb').forEach((b,i)=>{b.classList.toggle('active',order[i]===point);b.setAttribute('aria-pressed',order[i]===point)});
 scrollThumb($('.space .thumb.active'));loading.hidden=false;loading.textContent='正在载入全景…';
 const url='p/'+['final','before','raw'][version]+'/'+point+'.webp';
 try{
  if(await current.load(url,p,keep))loading.hidden=true
 }catch(e){
  if(walk!==current||point!==room)return;
  loading.innerHTML='全景暂时无法加载'+textbtn('room:'+room,'重新加载','','btn cream')+textbtn('goto:gallery','查看空间图集','','btn glass')
 }
}
function nextRoom(n){toRoom(order[mod(order.indexOf(point)+n,order.length)])}

