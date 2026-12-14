/* Orthographic cutaway with perspective camera travel. Model metres, Z up. */
(() => {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  async function unpack(src,motions) {
    const bytes = window.MODEL64;
    const file = bytes
      ? new Blob([Uint8Array.from(atob(bytes), ch => ch.charCodeAt(0))]).stream()
      : await fetch(src).then(r => {
          if (!r.ok) throw Error('无法读取模型');
          return r.body;
        });
    const compressed = await new Response(file).arrayBuffer();
    const raw = new Uint8Array(compressed)[0] === 31
      ? await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      : compressed;
    if (raw.byteLength < 22 || raw.byteLength % 22) throw Error('模型数据不完整');
    // SKP-derived records: 9 Int16 coordinates in mm, RGB and a layer byte.
    const inputs = new Uint8Array(raw);
    const counts = Array(512).fill(0), starts = [];
    const groups = new Uint16Array(inputs.length/22);
    const opaque = {wood:7,glass:3,metal:8,plain:0,stone:9};
    for (let i = 21; i < inputs.length; i += 22) {
      const layer=inputs[i],motion=motions.get(layer);
      const glass=layer===3 || layer===241 || !!motion && inputs[i-3]===152 && inputs[i-2]===195 && inputs[i-1]===206;
      let k=layer+(glass?256:0);
      if(layer===2 || layer===1 && inputs[i-3]===255){
        const rgb=inputs[i-3]*65536+inputs[i-2]*256+inputs[i-1];
        if(rgb===0xffdbaf) k=249; // Skip SKP light helper volumes.
        else if(layer===2){
          if(rgb===0xffe9b4) k=244;
          else if(rgb===0xf9e9ce) k=248;
          else if(rgb===0xd6a073 || rgb===0x775a3b) k=245;
          else if(rgb===0x444444 || rgb===0x999999 || rgb===0x7f7f7f) k=new DataView(raw).getInt16(i-17,true)>2620?247:246;
          else if(rgb===0xd9d3c9){
            const v=new DataView(raw,i-21,18);
            if(Math.abs(v.getInt16(0,true)+3172)<25 || Math.abs(v.getInt16(0,true)-648)<25){
              if(v.getInt16(4,true)>=2633 && v.getInt16(4,true)<=2735) k=247;
            }
          }
        }
      }
      groups[(i-21)/22]=k;
      counts[k]+=3;
    }
    // A neutral ceiling closes the cutaway behind the original soffits
    // only once the viewer is below the lintels.
    counts[2]+=6;
    let n = 0;
    for (const count of counts) { starts.push(n); n += count; }
    const vertices = new Uint8Array(n * 12);
    const cursor = starts.slice();
    for (let i = 0; i < inputs.length; i += 22) {
      const k=groups[i/22],layer=inputs[i+21],motion=motions.get(layer);
      const r=inputs[i+18],g=inputs[i+19],b=inputs[i+20];
      let material=layer===240?0:layer===242?8:layer===243?9:layer;
      if(k>=244 && k<=248)material=k===248?244:k;
      else if(k>=256) material=3;
      else if(motion) {
        material=Math.max(r,g,b)<52 || Math.max(r,g,b)-Math.min(r,g,b)<9 && r<100?8:opaque[motion.mat]??7;
        if(material===3) material=8;
      }
      for (let v = i; v < i + 18; v += 6) {
        const offset = 12 * cursor[k]++;
        for (let j = 0; j < 6; j++) vertices[offset + j] = inputs[v + j];
        vertices[offset+6]=r;
        vertices[offset+7]=g;
        vertices[offset+8]=b;
        vertices[offset+9]=material;
      }
    }
    const slab=new DataView(vertices.buffer);
    for(const [x,y] of [[-10500,-6400],[10200,-6400],[10200,6500],[-10500,-6400],[10200,6500],[-10500,6500]]){
      const j=cursor[2]++*12;
      slab.setInt16(j,x,true);slab.setInt16(j+2,y,true);slab.setInt16(j+4,2845,true);
      vertices.set([246,242,233,2],j+6)
    }
    return {vertices, starts, counts};
  }


  // Approximate equinox, North points towards the upper left of the plan.
  function sunPosition(time) {
    const hour=(time-12.45)*Math.PI/12, latitude=23*Math.PI/180;
    const east=-Math.sin(hour), north=-Math.sin(latitude)*Math.cos(hour);
    const height=Math.cos(latitude)*Math.cos(hour);
    const x=(east-north)*Math.SQRT1_2,y=(east+north)*Math.SQRT1_2,z=Math.max(height,.06);
    const r=Math.hypot(x,y), l=Math.hypot(r,z);
    return {
      dir:[x/l,y/l,z/l],
      basis:[-y/r,-x*z/(r*l),x/l, x/r,-y*z/(r*l),y/l, 0,r/l,z/l],
      elevation:height
    };
  }
  const lighting = `
    uniform mat3 lightBasis;
    vec3 projectLight(vec3 p) {
      return (lightBasis*(p-vec3(0.,0.,1.4)))/vec3(13.6,13.6,-13.6);
    }
  `;
  const vertex = `
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 tint;
    layout(location=2) in float layer;
    uniform mat3 basis;
    uniform vec3 scale;
    uniform vec3 projection;
    uniform vec2 shift;
    uniform vec3 center;
    uniform vec4 motion;
    uniform float lift;
    uniform float cut;
    uniform bool lightPass;
    out vec3 world;
    out vec3 localPos;
    out vec3 albedo;
    flat out float groupId;
    ${lighting}
    void main() {
      localPos=pos*.001;
      mat2 rot=mat2(motion.xy,vec2(-motion.y,motion.x));
      world=vec3(rot*localPos.xy+motion.zw,localPos.z+lift);
      if(layer==4.) world.z=min(world.z,cut);
      albedo=tint;
      groupId=layer;
      vec3 p=basis*(world-center);
      p.xy+=shift;
      gl_Position=lightPass?vec4(projectLight(world),1.):
        vec4(p.xy*scale.xy,p.z*projection.y+projection.z,1.-p.z*projection.x);
    }`;
  const depth = `
    in vec3 world;
    uniform float cut;
    void main() { if(world.z>cut+.0001) discard; }`;
  const shade = `
    in vec3 world;
    in vec3 localPos;
    in vec3 albedo;
    flat in float groupId;
    uniform highp sampler2DShadow shadow;
    uniform highp sampler2DArray atlas;
    uniform highp sampler3D evening;
    uniform float lamps;
    uniform float perspective;
    uniform vec3 center;
    uniform vec3 eye;
    uniform vec3 sun;
    uniform float elevation;
    uniform float cut;
    uniform int samples;
    uniform bool textured;
    out vec4 pixel;
    ${lighting}
    const mat2 spiral=mat2(-.73737,.67549,-.67549,-.73737);
    float softLight(vec3 p,vec3 n,float lambert) {
      vec3 point=projectLight(p+n*.018+sun*.016)*.5+.5;
      vec2 dir=vec2(.3,.95);
      float light=0.;
      vec2 slope=(lightBasis*n).xy/max(.18,lambert);
      for(int i=0; i<samples; i++) {
        dir=spiral*dir;
        vec2 delta=dir*(.006+.11*float(i)/float(samples));
        light+=texture(shadow,point+vec3(delta,dot(slope,delta))/27.2);
      }
      return light/float(samples);
    }
    // Use local coordinates so veneer grain stays attached to moving doors.
    vec3 finish(vec3 p,vec3 n) {
      if(!textured) return albedo;
      vec3 m=abs(n);
      vec2 uv=(m.z>max(m.x,m.y)?p.xy:(m.x>m.y?p.yz:p.xz));
      uv.y=-uv.y;
      float slot=3.;
      vec2 tile=vec2(.8,1.35);
      float blend=.19;
      float detail=.67;
      float grout=0.;
      float lightness=dot(albedo,vec3(.299,.587,.114));
      float chroma=max(max(albedo.r,albedo.g),albedo.b)-min(min(albedo.r,albedo.g),albedo.b);
      if(groupId==6.){
        slot=0.;tile=vec2(3.);blend=.92;detail=2.0;
      } else if(groupId==7. || groupId==5.){
        slot=lightness<.42?2.:(groupId==5.?10.:1.);
        tile=slot==10.?vec2(1.1,2.2):vec2(1.2,2.4);
        blend=chroma<.06 && lightness>.68?.16:.83;
        detail=slot==10.?.65:1.85;
      } else if(groupId==8.) {
        slot=11.;tile=vec2(.6,.8);blend=.07;detail=.32;
      } else if(groupId==9.) {
        slot=(albedo.g>albedo.r && lightness<.54)?4.:(lightness>.91?7.:(lightness>.74?6.:5.));
        tile=slot==4.?vec2(1.2,2.7):(slot==5.?vec2(1.6,3.2):(slot==6.?vec2(.6,1.2):vec2(1.,2.)));
        grout=slot==6.?.12:0.;blend=.90;detail=1.30;
      } else if(groupId==1.) {
        slot=(m.z>.9 && p.z<.15)?9.:(lightness<.5 && chroma>.08?14.:(albedo.g>albedo.r?15.:8.));
        tile=slot==9.?vec2(.75):(slot==8.?vec2(.52):vec2(.43));
        blend=.05;detail=slot==8.?1.27:.62;
      }
      vec2 coord=uv/tile;
      vec3 texel=texture(atlas,vec3(coord,slot)).rgb;
      vec3 avg=textureLod(atlas,vec3(.5,.5,slot),11.).rgb;
      if(slot==0.) avg=mix(avg,textureLod(atlas,vec3(.5,.5,12.),11.).rgb,.18);
      vec3 color=mix(albedo,avg,blend)+(texel-avg)*detail;
      vec2 seam=min(fract(coord),1.-fract(coord))*tile;
      if(grout>0.) color*=1.-grout*(1.-smoothstep(.0,.004,min(seam.x,seam.y)));
      return clamp(color,.025,.99);
    }
    vec3 electric(vec3 p,vec3 n,vec3 view,float gloss) {
      vec3 tc=(p+n*.045+vec3(10.8,6.75,.0625))/vec3(21.6,13.5,3.125);
      vec4 probe=texture(evening,tc);
      vec2 xy=probe.ba*2.-1.;
      vec3 incident=vec3(xy,sqrt(max(.01,1.-dot(xy,xy))));
      vec3 bulb=mix(vec3(1.,.94,.84),vec3(1.,.69,.385),probe.g);
      float diffuse=.46+.54*max(0.,dot(n,incident));
      float specular=pow(max(0.,dot(n,normalize(view+incident))),20.);
      return bulb*(probe.r*3.)*(diffuse+gloss*specular);
    }
    void main() {
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      vec3 nl=normalize(cross(dFdx(localPos),dFdy(localPos)));
      if(world.z>cut+.0001) discard;
      float daylight=smoothstep(-.11,.255,elevation);
      float warm=1.-smoothstep(.0,.7,elevation);
      float lambert=max(0.,dot(n,sun));
      vec3 direct=mix(vec3(1.,.62,.31),vec3(1.,.965,.892),1.-warm);
      vec3 view=normalize(eye+(center-world)*perspective);
      float reflection=pow(max(0.,dot(n,normalize(view+sun))),30.);
      float gloss=groupId==8.?.24:groupId==9.?.14:groupId==6.?.048:.022;
      vec3 local=lamps>.001?electric(world,n,view,gloss)*lamps:vec3(0.);
      if(groupId==3.) {
        float f=1.-abs(dot(n,view));
        pixel=vec4(mix(vec3(.10,.16,.29)+local*.36,vec3(.63,.76,.80),daylight)+.2*reflection*daylight, .22+.26*f);
        return;
      }
      float light=lambert>.001 && elevation>0.?softLight(world,n,lambert):0.;
      float sunPower=smoothstep(.0,.21,elevation);
      float hemi=.765+.072*n.z-.036*n.x-.042*n.y;
      vec3 sky=mix(vec3(.255,.308,.426),vec3(.99,.995,1.015),daylight)*hemi;
      sky+=local;
      vec3 tone=mix(finish(localPos,nl),vec3(.86,.83,.79),.035);
      vec3 color=tone*(sky+direct*sunPower*light*(.43*lambert+.018));
      color+=gloss*reflection*sunPower*light*direct+.016*max(0.,n.z);
      if(groupId==244.)color=mix(albedo*.8,vec3(1.65,1.4,.94),lamps);
      if(groupId==245.)color+=lamps*vec3(.47,.248,.076);
      if(groupId==2.){
        color=tone*(mix(vec3(.205,.21,.25),vec3(.84,.83,.80),daylight)+local*.64+lamps*vec3(.13,.091,.045));
      }
      // Keep local highlights warm without clipping large white surfaces.
      vec3 excess=max(color-.77,0.);
      color=mix(color,min(color,vec3(.77))+.27*(1.-exp(-excess/.27)),1.-daylight);
      if(groupId==4. && abs(world.z-cut)<.0002 && n.z>.95)
        color=mix(vec3(.21,.215,.238),vec3(.54,.50,.45),daylight);
      pixel=vec4(color,1.);
    }`;
  const quad = `
    out vec2 uv;
    void main() {
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const ambient = `
    in vec2 uv;
    out vec4 pixel;
    uniform sampler2D colors;
    uniform highp sampler2D depths;
    uniform vec2 dUV;
    uniform vec2 px;
    uniform int quality;
    uniform float travel;
    uniform float night;
    float zAt(vec2 p){ return texture(depths,p).r; }
    float horizon(float dz,float r) {
      return clamp(dz/(r+.001),-1.,1.)*(1.-smoothstep(.65,2.6,abs(dz)));
    }
    void main() {
      vec4 base=texture(colors,uv);
      float z=zAt(uv);
      float occ=0.;
      float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*3.14159;
      vec2 dir=vec2(cos(angle),sin(angle));
      mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
      bool ground=z>.99999;
      for(int i=0;i<quality;i++){
        dir=rot*dir;
        float distance=.043+.52*pow((float(i)+.3)/float(quality),1.6);
        vec2 dd=dir*max(distance*dUV,1.15*px);
        if(ground){
          vec2 off=vec2(.08,.14)*dUV;
          occ+=2.-step(.99999,zAt(uv+dd+off))-step(.99999,zAt(uv-dd+off));
        } else {
          float a=(z-zAt(uv+dd))*50.;
          float b=(z-zAt(uv-dd))*50.;
          occ+=max(0.,horizon(a,distance)+horizon(b,distance)-.11);
        }
      }
      occ=clamp(occ/float(quality),0.,1.);
      if(ground) {
        pixel=vec4(mix(vec3(.24,.18,.10),vec3(.015,.022,.053),night),(.16+.20*night)*occ);
      } else {
        vec3 color=base.rgb*(1.-mix(.33,.405,night)*occ*(1.-travel));
        if(night>.001 && quality>4){
          vec3 glow=vec3(0.);
          for(int i=0; i<12; ++i){
            dir=rot*dir;
            vec3 tap=texture(colors,uv+dir*dUV*(.038+.025*float(i))).rgb;
            glow+=max(tap-vec3(.77,.71,.61),0.);
          }
          color+=night*glow*vec3(.049,.037,.023);
        }
        // Subpixel blend at the silhouettes of fine door and window frames.
        vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
        vec4 edge=texture(colors,uv+dx)+texture(colors,uv-dx)+texture(colors,uv+dy)+texture(colors,uv-dy);
        pixel=vec4(mix(color,edge.rgb/max(edge.a,.001),.13),.79+.0525*edge.a);
      }
    }`;

  window.mountModel = async function mountModel(canvas, src, options={}) {
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false});
    if(!gl) throw Error('此设备不支持 WebGL 2.0');
    const motions=new Map((options.motions||window.MOTIONS||[]).map(m=>[+m.id,{
      ...m, value:0,target:0,from:0,start:0,duration:0, transform:[1,0,0,0],lift:0
    }]));
    const textureURL=options.texture||'textures.webp';
    async function image() {
      const im=new Image();
      im.src=typeof window.resource==='function'?await window.resource(textureURL):textureURL;
      await im.decode();
      return im;
    }
    const [model,sheet]=await Promise.all([unpack(src,motions),image().catch(()=>null)]);
    const cleanup=[];
    let next=0, timer=0, disposed=false;
    const dispose=()=>{
      if(disposed) return;
      disposed=true;
      clearTimeout(timer);
      cancelAnimationFrame(next);
      while(cleanup.length) cleanup.pop()();
    };
    function make(type) {
      const x=gl['create'+type]();
      cleanup.push(()=>gl['delete'+type](x));
      return x;
    }
    function program(vs,fs) {
      const p=make('Program');
      for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
        const shader=gl.createShader(type);
        gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+code);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const uniforms={};
      return {use:()=>gl.useProgram(p),u:k=>uniforms[k]??(uniforms[k]=gl.getUniformLocation(p,k))};
    }
    const {FRAMEBUFFER:F,TEXTURE_2D:T}=gl;
    const bindTex=(unit,tex)=>{gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(T,tex)};
    function texture(depthMap, compare=false) {
      const t=make('Texture');
      bindTex(0,t);
      for(const mode of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(T,mode,compare || !depthMap ? gl.LINEAR : gl.NEAREST);
      for(const mode of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(T,mode,gl.CLAMP_TO_EDGE);
      if(compare) gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
      return (w,h)=>{
        bindTex(0,t);
        if(depthMap) gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
        else gl.texImage2D(T,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.framebufferTexture2D(F,depthMap?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,T,t,0);
        gl.bindTexture(T,null);
        return t;
      };
    }
    function checkFrame() {
      if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE) throw Error('无法建立三维场景');
    }
    try {
      const shadow=program(vertex,depth), solid=program(vertex,shade), post=program(quad,ambient);
      const vao=make('VertexArray'), buf=make('Buffer');
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,model.vertices,gl.STATIC_DRAW);
      model.vertices=null;
      for(let i=0;i<3;i++) gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0);
      gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,12,6);
      gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,false,12,9);
      const shadowFrame=make('Framebuffer');
      gl.bindFramebuffer(F,shadowFrame);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      const resolution=2048;
      const lightMap=texture(true,true)(resolution,resolution);
      checkFrame();
      const sceneFrame=make('Framebuffer');
      const atlas=make('Texture'), A=gl.TEXTURE_2D_ARRAY;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(A,atlas);
      // Separate texture layers keep mipmaps of neighbouring finishes from bleeding at seams.
      const side=sheet?Math.min(sheet.naturalWidth/4,window.innerWidth<700?512:1024):1;
      gl.texStorage3D(A,1+Math.floor(Math.log2(side)),gl.RGBA8,side,side,16);
      gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(A,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(A,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
      gl.texParameteri(A,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
      if(sheet) {
        const tile=document.createElement('canvas');
        tile.width=tile.height=side;
        const ctx=tile.getContext('2d');
        const srcSize=sheet.naturalWidth/4;
        for(let k=0;k<16;k++){
          ctx.drawImage(sheet,(k%4)*srcSize,Math.floor(k/4)*srcSize,srcSize,srcSize,0,0,side,side);
          gl.texSubImage3D(A,0,0,0,k,side,side,1,gl.RGBA,gl.UNSIGNED_BYTE,tile);
        }
        tile.width=tile.height=1;
        gl.generateMipmap(A);
      }
      const resizeDepth=texture(true),resizeColor=texture(false);
      const probes=window.buildHouseLights();
      const field=make('Texture');
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_3D,field);
      gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,probes.W,probes.H,probes.D,0,gl.RGBA,gl.UNSIGNED_BYTE,probes.data);
      for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,param,gl.LINEAR);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,param,gl.CLAMP_TO_EDGE);
      let colorMap, depthMap;
      let cut=2, furniture=true, cabinets=true, dirty=true, lampMode='auto';
      let yaw, pitch, factor, panX, panY, metersPerPixel;
      let quick=false, time=14, light=sunPosition(time), center=[0,0,1], flight=null;
      let dive=null, inverse=0, frameHeight=0;
      const identity=[1,0,0,0];
      const opaque=[], glass=[];
      model.counts.forEach((count,k)=>{
        if(!count || k===249)return;
        const group=k%256;
        (k>=256?glass:opaque).push({group,start:model.starts[k],count,m:motions.get(group)});
      });
      const reset=(top=false)=>{
        flight=null;
        yaw=top?0:-.27;
        pitch=top?Math.PI/2:1.02;
        factor=1; panX=panY=0;
        center=[0,0,1];
        schedule();
      };
      function transformPoint(point,m){
        const [x,y,z]=point.map(v=>v*.001);
        if(!m) return [x,y,z];
        const [co,si,dx,dy]=m.transform;
        return [x*co-y*si+dx,x*si+y*co+dy,z+m.lift];
      }
      const visible=m=>!m || cabinets || m.kind!=='cabinet';
      function project(point,id){
        const m=motions.get(+id);
        if(!point || !metersPerPixel || !visible(m))return {x:0,y:0,visible:false};
        const target=transformPoint(point,m);
        const x=target[0]-center[0], y=target[1]-center[1], z=target[2]-center[2];
        const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
        const w=canvas.clientWidth,h=canvas.clientHeight;
        const u=w*.5+(panX+c*x+s*y)/metersPerPixel;
        const v=h*.5-(panY-s*b*x+c*b*y+a*z)/metersPerPixel;
        return {x:u,y:v,visible:u>=0&&u<=w&&v>=0&&v<=h,depth:x*s*a-y*c*a+z*b};
      }
      function focus(point,level) {
        const m=motions.get(+point);
        if(!m && !Array.isArray(point)) return;
        const target=transformPoint(m?m.hotspot:point,m);
        let turn=0,tilt=0;
        if(m && (m.angle || m.kind==='cabinet')) {
          const sign=Math.sign(m.angle);
          const nx=m.angle?(m.pivot[1]-m.hotspot[1])*sign:m.shift[0];
          const ny=m.angle?(m.hotspot[0]-m.pivot[0])*sign:m.shift[1];
          const delta=Math.atan2(nx,-ny)+.24-yaw;
          turn=Math.atan2(Math.sin(delta),Math.cos(delta));
          tilt=(m.kind==='cabinet'?.93:1.1)-pitch;
        }
        flight={from:center.slice(),to:target,level:clamp(level||(m?3.4:2.7),.6,9),
          start:performance.now(),origin:factor,px:panX,py:panY,yaw,pitch,turn,tilt};
        schedule(true);
      }
      const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      function toggleDoor(id,open) {
        const m=motions.get(+id);
        if(!m) return false;
        const goal=+(open===undefined?!m.target:!!open);
        if(m.target!==goal) {
          m.from=m.value;
          m.target=goal;
          m.start=performance.now();
          m.duration=clamp(Math.abs(m.target-m.value)*680,240,680);
          schedule(true);
        }
        return !!m.target;
      }
      function setDoors(open,kind) {
        for(const m of motions.values()) if(!kind || kind===m.kind) toggleDoor(m.id,open);
      }
      const ease=x=>x*x*(3-2*x);
      function restoreCamera(){
        if(!dive)return;
        ({center,panX,panY,pitch,yaw,factor,cut}=dive.saved);
        dive=null;frameHeight=0;inverse=0;dirty=true;
        schedule();
      }
      function enterCamera(pose,onProgress){
        restoreCamera();
        flight=null;
        const rad=pose.degrees*Math.PI/180;
        const delta=-rad-yaw;
        dive={pose,onProgress,start:0,progress:0,inside:false,
          saved:{center,panX,panY,pitch,yaw,factor,cut},
          height:metersPerPixel*canvas.clientHeight,
          turn:Math.atan2(Math.sin(delta),Math.cos(delta))};
        schedule(true);
        return restoreCamera;
      }
      function travelCamera(now){
        const f=dive, start=f.saved,pose=f.pose;
        if(!f.start)f.start=now;
        const t=f.progress=clamp((now-f.start)/1600,0,1);
        const ramp=(a,b)=>ease(clamp((t-a)/(b-a),0,1));
        const above=ramp(0,.55),descend=ramp(.45,1),turn=ramp(.07,.71);
        const lerp=(a,b,f)=>a+(b-a)*f;
        const nearTop=Math.PI/2;
        yaw=start.yaw+f.turn*turn;
        pitch=lerp(lerp(start.pitch,nearTop,above),.105,ramp(.54,.99));
        panX=start.panX*(1-above);panY=start.panY*(1-above);
        const focal=lerp(4.05,1.6,descend),cone=1.29;
        // First center the room above the walls, then lower the eye and tilt
        // toward the shot. The eye stays in the clear as it crosses the cut.
        inverse=ramp(.04,.56)/focal;
        const view=[Math.sin(yaw)*Math.cos(pitch),-Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)];
        const eyeZ=lerp(5.15,1.485,descend);
        const aim=[pose.x,pose.y,eyeZ].map((v,k)=>v-view[k]*focal);
        center=start.center.map((v,k)=>lerp(v,aim[k],above));
        const approach=Math.pow(1-t,2.25)*.89+.11*(1-ramp(0,.65));
        frameHeight=focal*cone*Math.pow(f.height/(4.05*cone),approach);
        if(t===0)frameHeight=f.height;
        f.inside=eyeZ<2.27;
        cut=lerp(start.cut,2.89,ramp(.33,.76));
        return t<1;
      }
      function advance() {
        let animate=false;
        const now=performance.now();
        for(const m of motions.values()){
          if(m.value===m.target) continue;
          const t=reduced?1:clamp((now-m.start)/m.duration,0,1);
          const v=m.value=t===1?m.target:m.from+(m.target-m.from)*ease(t);
          const a=v*(m.angle||0)*Math.PI/180, co=Math.cos(a),si=Math.sin(a);
          const [x,y]=m.pivot||[0,0,0];
          const [dx,dy,dz]=m.shift||[0,0,0];
          m.transform=[co,si,(x*(1-co)+y*si+dx*v)*.001,(y*(1-co)-x*si+dy*v)*.001];
          m.lift=dz*v*.001;
          dirty=true;
          if(t<1)animate=true;
        }
        if(flight) {
          const f=flight;
          const t=reduced?1:ease(clamp((now-f.start)/530,0,1));
          center=f.from.map((x,k)=>x+(f.to[k]-x)*t);
          factor=f.origin+(f.level-f.origin)*t;
          yaw=f.yaw+f.turn*t;pitch=f.pitch+f.tilt*t;
          panX=f.px*(1-t);panY=f.py*(1-t);
          if(t===1) flight=null;
          else animate=true;
        }
        if(dive)animate=travelCamera(now)||animate;
        return animate;
      }
      function shell(p,sun,groups=opaque) {
        p.use();
        gl.uniform1i(p.u('lightPass'),sun?1:0);
        gl.uniform1f(p.u('cut'),cut);
        gl.uniformMatrix3fv(p.u('lightBasis'),false,light.basis);
        for(const {group,start,count,m} of groups){
          if(group===2&&(sun||!dive?.inside))continue;
          if((group===247||group===248)&&dive&&!dive.inside)continue;
          if((group===1 && !furniture) || (!cabinets && (group===5 || (group>=240&&group<=243))) || !visible(m)) continue;
          gl.uniform4fv(p.u('motion'),m?m.transform:identity);
          gl.uniform1f(p.u('lift'),m?m.lift:0);
          gl.drawArrays(gl.TRIANGLES,start,count);
        }
      }
      function draw() {
        next=0;
        if(disposed || gl.isContextLost()) return;
        const cw=canvas.clientWidth, ch=canvas.clientHeight;
        if(!cw || !ch) return;
        const animate=advance();
        const fast=quick||!!dive;
        const density=Math.min(fast?1:Math.max(1.35,window.devicePixelRatio||1),
          Math.sqrt((dive?410000:quick?570000:2250000)/(cw*ch)),4096/Math.max(cw,ch));
        const w=Math.max(1,Math.round(cw*density)),h=Math.max(1,Math.round(ch*density));
        if(!colorMap || w!==canvas.width || h!==canvas.height){
          canvas.width=w;
          canvas.height=h;
          gl.bindFramebuffer(F,sceneFrame);
          colorMap=resizeColor(w,h);depthMap=resizeDepth(w,h);
          checkFrame();
        }
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.DEPTH_TEST);
        gl.bindVertexArray(vao);
        if(dirty && light.elevation>0.) {
          bindTex(2,null);
          gl.bindFramebuffer(F,shadowFrame);
          gl.viewport(0,0,resolution,resolution);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          shell(shadow,true);
          dirty=false;
        }
        const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
        const fw=Math.abs(c)*21.45+Math.abs(s)*13.45;
        const fh=b*(Math.abs(c)*13.45+Math.abs(s)*21.45)+a*2.95;
        const frameH=Math.max(.62*ch,ch-118);
        const mpp=metersPerPixel=frameHeight?frameHeight/ch:1.035*Math.max(fw/cw,fh/frameH)/factor;
        gl.bindFramebuffer(F,sceneFrame);
        gl.viewport(0,0,w,h);
        gl.clearColor(0,0,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        solid.use();
        bindTex(2,lightMap);
        gl.uniform1i(solid.u('shadow'),2);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(A,atlas);
        gl.uniform1i(solid.u('atlas'),3);
        gl.uniform1i(solid.u('evening'),4);
        const night=1-ease(clamp((light.elevation+.11)/.365,0,1));
        const power=lampMode==='auto'?1-ease(clamp((light.elevation+.03)/.26,0,1)):Number(lampMode==='on');
        gl.uniform1f(solid.u('lamps'),power*(.50+.5*night));
        gl.uniform1f(solid.u('perspective'),inverse);
        // Blend from the orthographic cutaway to a 45 mm near plane at eye level.
        const front=inverse?Math.min(25,1/inverse-.045):25;
        const depthScale=inverse-2*(1+25*inverse)/(front+25);
        gl.uniform3f(solid.u('projection'),inverse,depthScale,1+25*(inverse+depthScale));
        gl.uniform1i(solid.u('textured'),sheet?1:0);
        gl.uniform1i(solid.u('samples'),dive?2:quick?4:12);
        gl.uniform3fv(solid.u('sun'),light.dir);
        gl.uniform3fv(solid.u('center'),center);
        gl.uniform3f(solid.u('eye'),s*a,-c*a,b);
        gl.uniform1f(solid.u('elevation'),light.elevation);
        gl.uniformMatrix3fv(solid.u('basis'),false,[c,-s*b,s*a,s,c*b,-c*a,0,a,b]);
        gl.uniform3f(solid.u('scale'),2/(mpp*cw),2/(mpp*ch),-.04);
        gl.uniform2f(solid.u('shift'),panX,panY);
        shell(solid,false);
        if(glass.length){
          gl.enable(gl.BLEND);
          gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false);
          shell(solid,false,glass);
          gl.depthMask(true);
          gl.disable(gl.BLEND);
        }
        gl.bindVertexArray(null);
        gl.bindFramebuffer(F,null);
        gl.disable(gl.DEPTH_TEST);
        post.use();
        bindTex(0,colorMap);
        bindTex(1,depthMap);
        gl.uniform1i(post.u('colors'),0);
        gl.uniform1i(post.u('depths'),1);
        gl.uniform1i(post.u('quality'),dive?2:quick?4:14);
        gl.uniform1f(post.u('travel'),Math.min(1,inverse*4));
        gl.uniform1f(post.u('night'),power*night);
        gl.uniform2f(post.u('dUV'),1/(mpp*cw),1/(mpp*ch));
        gl.uniform2f(post.u('px'),1/w,1/h);
        gl.drawArrays(gl.TRIANGLES,0,3);
        if(!dive)options.onFrame?.(api);
        if(dive)dive.onProgress(dive.progress);
        if(animate)schedule(true);
      }
      function schedule(interactive=false) {
        if(disposed) return;
        clearTimeout(timer);
        quick=interactive;
        if(interactive) timer=setTimeout(()=>schedule(),180);
        if(!next) next=requestAnimationFrame(draw);
      }
      function zoom(ratio,x=0,y=0) {
        flight=null;
        const old=factor;
        factor=clamp(factor*ratio,.6,9);
        if(metersPerPixel) {
          panX+=x*metersPerPixel*(old/factor-1);
          panY-=y*metersPerPixel*(old/factor-1);
          metersPerPixel*=old/factor;
        }
        schedule(true);
      }
      function local(e){
        const box=canvas.getBoundingClientRect();
        return {x:e.clientX-box.left-box.width/2,y:e.clientY-box.top-box.height/2};
      }
      const pointers=new Map();
      const listen=(type,fn)=>{
        canvas.addEventListener(type,fn,{passive:false});
        cleanup.push(()=>canvas.removeEventListener(type,fn));
      };
      const touch=canvas.style.touchAction, cursor=canvas.style.cursor;
      cleanup.push(()=>{canvas.style.touchAction=touch; canvas.style.cursor=cursor;});
      canvas.style.touchAction='none';
      canvas.style.cursor='grab';
      listen('contextmenu',e=>e.preventDefault());
      listen('wheel',e=>{
        e.preventDefault();
        const p=local(e);
        zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-150,150)*.0018),p.x,p.y);
      });
      listen('pointerdown',e=>{
        flight=null;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor='grabbing';
        pointers.set(e.pointerId,local(e));
      });
      listen('pointermove',e=>{
        if(!pointers.has(e.pointerId) || !metersPerPixel) return;
        const last=pointers.get(e.pointerId),p=local(e);
        pointers.set(e.pointerId,p);
        const dx=p.x-last.x,dy=p.y-last.y;
        if(pointers.size===2) {
          const other=[...pointers.values()].find(q=>q!==p);
          const dist=q=>Math.max(6,Math.hypot(q.x-other.x,q.y-other.y));
          zoom(dist(p)/dist(last),(p.x+other.x)/2,(p.y+other.y)/2);
          panX+=dx*metersPerPixel*.5;panY-=dy*metersPerPixel*.5;
        } else if(e.shiftKey || (e.buttons&6)) {
          panX+=dx*metersPerPixel;panY-=dy*metersPerPixel;
        } else {
          yaw-=dx*.007;
          pitch=clamp(pitch+dy*.006,.13,Math.PI/2);
        }
        schedule(true);
      });
      const release=e=>{
        if(pointers.delete(e.pointerId) && !pointers.size){
          canvas.style.cursor='grab';
          schedule();
        }
      };
      for (const k of ['pointerup','pointercancel','lostpointercapture']) listen(k,release);
      const observer=new ResizeObserver(()=>schedule());
      observer.observe(canvas);
      cleanup.push(()=>observer.disconnect());
      const api={
        zoom,focus,project,toggleDoor,setDoors,enterCamera,
        isOpen:id=>!!motions.get(+id)?.target,
        setLights(value){lampMode=value;schedule();},
        setTime(hour){ time=clamp(Number(hour),0,24);light=sunPosition(time);dirty=true;schedule(true); },
        setCabinets(enabled){cabinets=!!enabled;dirty=true;schedule();},
        reset:()=>reset(),
        top:()=>reset(true),
        setHeight(mm){cut=clamp(Number(mm)*.001,.1,5);dirty=true;schedule(true);},
        setFurniture(enabled){furniture=!!enabled;dirty=true;schedule();},
        dispose
      };
      reset();
      cancelAnimationFrame(next);
      draw();
      return api;
    } catch (e) {dispose();throw e;}
  };
})();


