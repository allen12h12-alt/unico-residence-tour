'use strict';
function projectPanorama(canvas,orientation,manual){
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let draw,upload,release,ready=false,initial,request=0,rotating=false,yaw=0,pitch=0,zoom=1,raf=0,last=0,disposed=false,hx,hy;
 const maxTexture=gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):0;
 let useHD=maxTexture>=8192 && !(navigator.deviceMemory<=2);
 let currentUrl='',pending,queue=Promise.resolve();
 if(gl){
  let program=gl.createProgram();
  function shader(type,src){
   let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 pos; void main(){pos=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}');
  shader(gl.FRAGMENT_SHADER,`precision highp float;
   varying vec2 pos;uniform vec4 cam;uniform sampler2D sphere;uniform vec2 texel;uniform float lift;
   void main(){
    vec2 plane=pos*cam.zw;
    float z=cos(cam.y)-sin(cam.y)*plane.y;
    float y=sin(cam.y)+cos(cam.y)*plane.y;
    float az=atan(plane.x,z)+cam.x;
    float el=atan(y,length(vec2(plane.x,z)));
    vec2 uv=vec2(fract(.5+az*.15915494309),.5+el*.31830988618);
    // Recover fine detail in the WebP without halos along high-contrast edges.
    vec3 c=texture2D(sphere,uv).rgb;
    vec3 h=texture2D(sphere,uv+vec2(texel.x,0.)).rgb+texture2D(sphere,uv-vec2(texel.x,0.)).rgb;
    vec3 v=texture2D(sphere,uv+vec2(0.,texel.y)).rgb+texture2D(sphere,uv-vec2(0.,texel.y)).rgb;
    vec3 detail=clamp(c-.25*(h+v),vec3(-.065),vec3(.065));
    vec3 color=clamp(c+detail*.32,0.,1.);
    // Lift the original renders gently, with fixed black and white points.
    color+=lift*vec3(.88,1.,1.08)*color*(1.-color);
    gl_FragColor=vec4(color,1.);
   }`);
  gl.linkProgram(program);gl.useProgram(program);
  let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  let loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  const cam=gl.getUniformLocation(program,'cam'),lift=gl.getUniformLocation(program,'lift'),texel=gl.getUniformLocation(program,'texel');
  let width=0;
  upload=(im,amount)=>{
   if(im.width>maxTexture){
    const c=document.createElement('canvas');c.width=maxTexture;c.height=maxTexture/2;
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);im=c
   }
   if(width===im.width)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,im);
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   const error=gl.getError();
   if(error!==gl.NO_ERROR){width=0;useHD=false;throw Error('全景纹理上传失败')}
   width=im.width;
   gl.uniform2f(texel,1/im.width,1/im.height);
   gl.uniform1f(lift,amount)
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
  let ratio=Math.min(Math.max(currentUrl.startsWith('p/hd/')?1.55:1.24,devicePixelRatio||1),gl?2:1,(gl?3200:1050)/Math.max(w,h));
  let width=Math.floor(w*ratio),height=Math.floor(h*ratio);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  hx=clamp(Math.min(1.03,.83*w/h)/zoom,.22,1.44);hy=hx*h/w;
  pitch=clamp(pitch,-Math.PI/2,Math.PI/2);draw();orientation(yaw,pitch,hx,hy)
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
 async function put(url,id,signal){
  if(currentUrl===url)return;
  const src=window.LOCALPANO?.[url]||await window.resource(url);
  if(signal.aborted)return;
  let im;
  try{
   if(window.createImageBitmap && (location.protocol!=='file:' || /^(blob|data):/.test(src))){
    const response=await fetch(src,{signal});
    if(!response.ok)throw Error('全景文件读取失败');
    const file=await response.blob();
    if(signal.aborted)return;
    im=await createImageBitmap(file)
   }else{
    im=new Image();im.src=src;
    await im.decode()
   }
   if(signal.aborted)return;
   const amount=url.startsWith('p/hd/')?([1,6,8,13].includes(id)?.55:.36):0;
   upload(im,amount);
   currentUrl=url
  }finally{
   if(im?.close)im.close();
   else if(im)im.removeAttribute('src')
  }
 }
 return {
  get room(){return ready?initial.id:null},
  get view(){return {yaw,pitch}},
  tilt(value){pitch=value;schedule()},
  load(url,start,keep=false,view=null){
   const mine=++request;
   pending?.abort();pending=new AbortController();
   const signal=pending.signal;
   if(initial?.id!==start.id){ready=false;orientation(start.yaw)}
   // Only one decoded panorama at a time. Superseded fetches are cancelled,
   // and a decode already in flight is released before starting the next one.
   const job=queue.then(async()=>{
    if(signal.aborted||disposed)return false;
    const hd=url.startsWith('p/hd/'),backup='p/final/'+start.id+'.webp';
    const source=hd&&!useHD?backup:url;
    try{
     await put(source,start.id,signal)
    }catch(error){
     if(signal.aborted)return false;
     if(!hd||source===backup)throw error;
     await put(backup,start.id,signal)
    }
    if(signal.aborted)return false;
    initial=start;if(!keep||!ready)reset();
    if(view){yaw=view.yaw;pitch=view.pitch}
    ready=true;schedule();
    await new Promise(resolve=>requestAnimationFrame(resolve));
    return mine===request&&!disposed&&currentUrl
   });
   queue=job.catch(()=>{});
   return job.catch(error=>{if(signal.aborted)return false;throw error})
  },spin(v){rotating=v;schedule()},reset,scale,shift(delta){manualStop();yaw+=delta;schedule()},
  dispose(){disposed=true;request++;pending?.abort();observe.disconnect();cancelAnimationFrame(raf);release()}
 }
}
// Project first doorways or clear sight lines to adjacent spaces into each panorama.
function residenceLinks(space){
 const el=$('.pano-links',space),marker=$('.map',space);
 const doors={
  1:[[13],[2],[3,-4.8,.8],[6,1.6,.6]],2:[[1],[5,-2.25,4.32],[3,-4.9,.83]],
  3:[[1,-7.5,.18],[4,-8.9,-1.42]],4:[[3,-8.9,-1.42]],5:[[2,-2.25,4.32]],
  6:[[1,3.8,.03]],7:[[8,9,-2.24],[1,5.43,-2.24]],
  8:[[7,9,-2.24],[9,8.6,.03],[1,5.5,-1.13]],9:[[8,8.6,.03]],
  10:[[1,5.68,2.48],[11,5.45,3.67]],11:[[10,5.2,3.71]],12:[[1,2.3,1.36]],
  13:[[1],[2]]
 };
 let room=0,items=[];
 function update(yaw,pitch,hx,hy){
  if(space.classList.contains('is-walking'))return;
  const p=points[point-1],heading=yaw-Math.PI/2-p.az;
  $('.current',marker)?.style.setProperty('--hdg',heading+'rad');
  if(!hx)return;
  if(room!==point){
   room=point;
   el.replaceChildren();
   items=doors[point].map(([id,x,y])=>{
    const q=points[id-1],dx=(x??(q.x-1037)/46.97)-(p.x-1037)/46.97,
       dy=(y??(542-q.y)/47.05)-(542-p.y)/47.05;
    const node=document.createElement('button');
    node.dataset.do='room:'+id;
    node.setAttribute('aria-label','前往'+q.name);
    node.innerHTML=icon('next')+'<span>'+q.name+'</span>';
    el.append(node);
    return {node,angle:Math.atan2(dx,dy),drop:Math.min(.41,.92/Math.hypot(dx,dy))}
   })
  }
  const occupied=[],w=space.clientWidth,h=space.clientHeight;
  for(const {node,angle,drop} of items){
   const a=angle-heading,c=Math.cos(a),s=Math.sin(a),z=c*Math.cos(pitch)+drop*Math.sin(pitch);
   const x=(1+s/(z*hx))*.5*w,y=(1+(drop*Math.cos(pitch)-c*Math.sin(pitch))/(z*hy))*.5*h;
   node.hidden=z<=0||x<55||x>w-(h<650?62:84)||y<Math.min(177,.37*h)||y>h-Math.min(182,.32*h)||
    occupied.some(([u,v])=>Math.abs(x-u)<112&&Math.abs(y-v)<55);
   if(!node.hidden){
    node.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)';
    occupied.push([x,y])
   }
  }
 }
 return update
}
function tourPage(){
 const tilt='<button class="circle look-up" aria-label="查看天花" title="查看天花">天花</button>';
 const opts=btn('map','平面定位','map')+tilt+btn('rotate','自动旋转','spin')+btn('mag','放大','add')+btn('min','缩小','minus')+btn('origin','视角复位','reset');
 const header='<div class="roomhead"><div class="location"><h2></h2><div class="walk-actions"><button class="goModel walk-mode" aria-pressed="false">'+icon('arrow')+'自由行走</button><button class="goModel walk-model" aria-label="3D 户型" data-do="goto:model">'+icon('cube')+'<span>3D 户型</span></button></div></div>'+
   '<div class="walk-versions" role="group" aria-label="全景版本"></div><div class="options walk-light" hidden><button data-sun="9">晨光</button><button data-sun="14">午后</button><button data-sun="20">夜景</button></div></div>';
 const move='<button hidden aria-label="拖动摇杆行走，点按回车向前迈步" class="walk-joy"><i></i><i></i><i></i><i></i><b></b></button>';
 const footer='<div class="space-foot">'+btn('rp','上一空间','prev')+'<div class="rail">'+order.map(id=>thumb('p/thumb/'+id+'.webp',points[id-1].name,'room:'+id,id===point)).join('')+'</div>'+btn('rn','下一空间','next')+'</div>';
 main.innerHTML='<section class="space on-dark"><canvas class="sphere-view" aria-label="可拖动的 360 度全景"></canvas>'+
   '<canvas class="walk-view" aria-hidden="true" aria-label="三维自由行走，拖动画面环视，WASD 或方向键移动"></canvas><div class="space-shade"></div><div class="space-ui">'+
   '<div class="pano-links"></div>'+header+move+'<div class="stack">'+opts+'</div><div class="map" hidden>'+mapFloor()+'</div>'+
   '<div class="pano-note">拖动环视　·　轻点箭头切换空间　·　滚轮或双指缩放</div>'+footer+'</div><div class="loading" role="status">正在载入全景…</div></section>';
 const space=$('.space'),spin=$('[data-do="rotate"]',space);
 $('.walk-versions',space).onchange=e=>{version=Number(e.target.value);loadRoom(true)};
 $('.map .floor',space).insertAdjacentHTML('beforeend','<i class="walk-marker" aria-hidden="true"></i>');
 function manual(){spin.classList.remove('selected');spin.setAttribute('aria-pressed','false')}
 const pano=projectPanorama($('.sphere-view',space),residenceLinks(space),manual);
 walk=residenceWalk(space,pano,paintRoom,manual);
 loadRoom();disposer=()=>walk?.dispose()
}
function paintVersions(id){
 const host=$('.walk-versions'),labels=id===13?['高清渲染','原始']:['高清渲染','后期','初调','原始'];
 if(host.children.length===0||$('select',host).length!==labels.length){
  host.innerHTML=choices(labels,version,'version','options')+
   '<select aria-label="全景版本">'+labels.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>'
 }
 $('select',host).value=String(version);
 $$('button',host).forEach((b,i)=>{
  b.classList.toggle('selected',version===i);b.setAttribute('aria-pressed',version===i)
 })
}
function paintRoom(id,walking=false){
 point=id;
 const p=points[point-1];
 $('.roomhead h2').textContent=p.name;
 if(!walking)paintVersions(id);
 $$('.space .dot').forEach(b=>b.classList.toggle('current',+b.dataset.p===point));
 $$('.space .thumb').forEach((b,i)=>{b.classList.toggle('active',order[i]===point);b.setAttribute('aria-pressed',order[i]===point)});
 scrollThumb($('.space .thumb.active'))
}
async function loadRoom(keep=false,view=null){
 const p=points[point-1],current=walk,space=$('.space'),loading=$('.space .loading'),room=point;
 if(current.walking){current.place(point);return}
 if(point===13&&version>1)version=0;
 paintRoom(point);
 const active=$('.space .thumb.active'),sameRoom=current.room===room;
 if(!sameRoom){
  space.style.setProperty('--room-preview','url("'+$('img',active).src+'")');
  space.classList.add('previewing')
 }
 loading.hidden=false;loading.textContent='正在载入全景…';
 const url='p/'+['hd','final','before','raw'][version]+'/'+point+'.webp';
 try{
  const loaded=await current.load(url,p,keep&&sameRoom,view);
  if(loaded&&walk===current&&point===room&&!current.walking){
   if(loaded!==url){
    version=1;paintVersions(room);
    if(!space.dataset.panoFallback){
     space.dataset.panoFallback='1';notice('当前已切换至 4K 全景')
    }
   }
   space.classList.remove('previewing');
   if(!current.pending)loading.hidden=true
  }
 }catch(e){
  if(walk!==current||point!==room||current.walking)return;
  loading.innerHTML='全景暂时无法加载'+textbtn('version:'+version,'重新加载','','btn cream')+textbtn('goto:gallery','查看空间图集','','btn glass')
 }
}
function nextRoom(n){toRoom(order[mod(order.indexOf(point)+n,order.length)])}

