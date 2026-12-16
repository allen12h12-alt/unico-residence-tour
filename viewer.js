/* Orthographic cutaway with perspective camera travel. Model metres, Z up. */
(() => {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  async function binary(src,bytes) {
    const compressed=bytes
      ? Uint8Array.from(atob(bytes), ch => ch.charCodeAt(0)).buffer
      : await fetch(window.resource?await window.resource(src):src).then(r=>{
          if(!r.ok)throw Error('无法读取三维资源 '+src);
          return r.arrayBuffer()
        });
    return new Uint8Array(compressed)[0] === 31
      ? await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      : compressed;
  }
  async function unpack(src,motions,walk) {
    const [body,ceil,smooth]=await Promise.all([binary(src,window.MODEL64),binary('ceiling.bin'),
      walk?binary('soft.bin').catch(()=>null):null]);
    if(!body.byteLength||!ceil.byteLength||body.byteLength%22||ceil.byteLength%22)throw Error('模型数据不完整');
    const raw=new ArrayBuffer(body.byteLength+ceil.byteLength);
    new Uint8Array(raw).set(new Uint8Array(body));
    new Uint8Array(raw,body.byteLength).set(new Uint8Array(ceil));
    // SKP-derived records: 9 Int16 coordinates in mm, RGB and a layer byte.
    const inputs = new Uint8Array(raw), mm = new Int16Array(raw);
    const counts = Array(512).fill(0), starts = [];
    const groups = new Uint16Array(inputs.length/22);
    const opaque = {wood:7,glass:3,metal:8,plain:0,stone:9,ebony:11,mirror:15};
    // E01–E15: the model stores a finish swatch on each triangle. Use it
    // independently of the motion layer so edges, frames and door faces can
    // have different materials while remaining part of the same mechanism.
    const oak=0xbe996f;
    const finishes = new Map([
      [oak,20], [0xf8f4ea,10], [0x252320,11], [0x42574a,12],
      [0xe0d3be,13], [0xd8cfc0,14], [0xbdb7ac,15], [0xb18b65,16],
      [0x282727,8], [0xf2eee5,10], [0x876f4d,8],
    ]);
    let furnitureBytes=0;
    for (let i = 21; i < inputs.length; i += 22) {
      const layer=inputs[i],motion=motions.get(layer);
      if(layer===1)furnitureBytes+=6;
      const glass=layer===3 || layer===241 || !!motion && inputs[i-3]===152 && inputs[i-2]===195 && inputs[i-1]===206;
      let k=layer+(glass?256:0);
      if(layer===2 || layer===1 && inputs[i-3]===255){
        const rgb=inputs[i-3]*65536+inputs[i-2]*256+inputs[i-1];
        if(rgb===0xffdbaf) k=249; // Skip SKP light helper volumes.
        // Supplemental luminaires belong to the ceiling. Hide them with it
        // in the cutaway, even if the cut is raised above the lamp faces.
        else if(layer===2 && i<body.byteLength){
          if(rgb===0xffe9b4) k=244;
          else if(rgb===0xf9e9ce) k=248;
          else if(rgb===0xd6a073 || rgb===0x775a3b) k=245;
          else if(walk && rgb===0x999999)k=249; // Replaced by continuous pendant flexes.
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
    // Close residual service voids above the three 2900 mm vaults.
    counts[2]+=6;
    let n = 0;
    for (const count of counts) { starts.push(n); n += count; }
    const vertices = new Uint8Array(n * 12);
    const cursor = starts.slice();
    const surface=smooth?.byteLength===furnitureBytes?new Uint8Array(smooth):null;
    let surfaceIndex=0;
    for (let i = 0; i < inputs.length; i += 22) {
      const k=groups[i/22],layer=inputs[i+21],motion=motions.get(layer);
      let r=inputs[i+18],g=inputs[i+19],b=inputs[i+20];
      let material=layer===240?0:layer===242?8:layer===243?9:layer;
      if(k>=244 && k<=248)material=k===248?244:k;
      else if(layer===2 && i>=body.byteLength){
        const finish=(r<<16)|(g<<8)|b;
        material=finish===0xffe9b4?244:finish===0xdcd8cf?2:22;
      }
      else if(k>=256) material=layer===84||layer===85?18:layer>=13&&layer<=19?19:3;
      else if(motion) {
        material=Math.max(r,g,b)<52 || Math.max(r,g,b)-Math.min(r,g,b)<9 && r<100?8:opaque[motion.mat]??7;
        if(material===3) material=8;
      }
      if(k<244 && layer!==1 && layer!==2 && layer!==4)
        material=finishes.get((r<<16)|(g<<8)|b)??material;
      // The fluted drawer swatch denotes machining only. Give it the same
      // WD01 base even while the texture array is still loading.
      if(material===16){r=oak>>16;g=(oak>>8)&255;b=oak&255;}
      if(material===11 && (layer===5 || motion?.kind==='cabinet'))material=21;
      // Use the two spare vertex bytes for the reveal around flush fronts.
      // Compute the exact corners from the face, excluding hinge overhang.
      let minU, minZ, panel=false, axis=0;
      if(motion?.kind==='cabinet' && [10,15,16,20,21].includes(material)) {
        const j=i/2;
        axis=mm[j]===mm[j+3] && mm[j]===mm[j+6]?1:0;
        const u=j+axis;
        minU=Math.min(mm[u],mm[u+3],mm[u+6]);
        minZ=Math.min(mm[j+2],mm[j+5],mm[j+8]);
        panel=Math.max(mm[u],mm[u+3],mm[u+6])-minU>150 &&
          Math.max(mm[j+2],mm[j+5],mm[j+8])-minZ>120;
      }
      for (let v = i; v < i + 18; v += 6) {
        const offset = 12 * cursor[k]++;
        for (let j = 0; j < 6; j++) vertices[offset + j] = inputs[v + j];
        vertices[offset+6]=r;
        vertices[offset+7]=g;
        vertices[offset+8]=b;
        vertices[offset+9]=material;
        if(layer===1 && surface){
          // The furniture and the moving cabinet door groups never overlap.
          // Reuse the two panel UV bytes for octahedral furniture normals.
          vertices[offset+10]=surface[surfaceIndex++];
          vertices[offset+11]=surface[surfaceIndex++];
        }else if(panel) {
          vertices[offset+10]=mm[v/2+axis]===minU?1:255;
          vertices[offset+11]=mm[v/2+2]===minZ?1:255;
        }
      }
    }
    const slab=new DataView(vertices.buffer);
    for(const [x,y] of [[-10500,-6400],[10200,-6400],[10200,6500],[-10500,-6400],[10200,6500],[-10500,6500]]){
      const j=cursor[2]++*12;
      slab.setInt16(j,x,true);slab.setInt16(j+2,y,true);slab.setInt16(j+4,2910,true);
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
    layout(location=3) in vec2 faceUV;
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
    out vec2 panelUV;
    out vec3 surfaceNormal;
    flat out float groupId;
    ${lighting}
    void main() {
      localPos=pos*.001;
      mat2 rot=mat2(motion.xy,vec2(-motion.y,motion.x));
      world=vec3(rot*localPos.xy+motion.zw,localPos.z+lift);
      if(layer==4.) world.z=min(world.z,cut);
      albedo=tint;
      panelUV=faceUV.x==0.||layer==1.?vec2(.5):(faceUV-1.)/254.;
      surfaceNormal=vec3(0.);
      if(layer==1. && faceUV.x>0.){
        vec2 q=(faceUV-128.)/127.;
        vec3 v=vec3(q,1.-abs(q.x)-abs(q.y));
        if(v.z<0.)v.xy=(1.-abs(q.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),q));
        surfaceNormal=normalize(v);
      }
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
    in vec2 panelUV;
    in vec3 surfaceNormal;
    flat in float groupId;
    uniform highp sampler2DShadow shadow;
    uniform highp sampler2DArray atlas;
    uniform highp sampler3D evening;
    uniform highp sampler3D windowLight;
    uniform sampler2D roomEnv;
    uniform sampler2D floorOcc;
    // EV, balance, window intensity, diffuse fill. Defaults: 0, 0, 1, 1.
    uniform vec4 photo;
    uniform float envAngle;
    uniform bool indoor;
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
        float u=float(i)/float(samples);
        vec2 delta=dir*(indoor ? .012+.215*sqrt(u) : .006+.11*u);
        light+=texture(shadow,point+vec3(delta,dot(slope,delta))/27.2);
      }
      return light/float(samples);
    }
    // Each board keeps one stable cut of the oak, independent of the camera.
    // Separate grain scales retain the long figure when fine pores mip out.
    vec3 matteOak(vec2 uv,vec2 board,vec2 dx,vec2 dy) {
      vec3 h=fract(board.xyx*vec3(.1031,.1030,.0973));
      h+=dot(h,h.yzx+33.33);
      h=fract((h.xxy+h.yzz)*h.zyx);
      vec2 along=uv;
      float t=uv.y-3.,a=.015*(h.y-.5),b=.007*(h.z-.5);
      along.x+=t*(a+b*t);
      vec2 gx=vec2(dx.x+(a+2.*b*t)*dx.y,dx.y);
      vec2 gy=vec2(dy.x+(a+2.*b*t)*dy.y,dy.y);
      // Keep each sample inside its atlas tile, avoiding mirrored knots.
      vec2 broad=vec2(.060,.019),mid=vec2(.153,.063),fine=vec2(.364,.132);
      vec2 p=.035+h.yz*vec2(.86,.80)+along*broad;
      vec2 q=.035+h.zx*vec2(.76,.53)+along*mid;
      vec2 r=.035+h.xy*vec2(.54,.13)+along*fine;
      vec3 mean=textureLod(atlas,vec3(.5,.5,1.),11.).rgb;
      vec3 figure=textureGrad(atlas,vec3(p,1.),gx*broad,gy*broad).rgb-mean;
      vec3 grain=textureGrad(atlas,vec3(q,1.),gx*mid,gy*mid).rgb-mean;
      vec3 pore=textureGrad(atlas,vec3(r,1.),gx*fine,gy*fine).rgb-mean;
      vec3 oak=mix(albedo,mean,.46)+vec3(.003,.014,.024);
      oak+=(h.x-.5)*vec3(.078,.085,.090)+.81*figure+1.24*grain+.92*pore;
      // Integrate a 2 mm joint over the projected pixel footprint separately
      // in both axes, so grazing views do not turn seams into dark stripes.
      vec2 d=min(uv,vec2(1.,6.)-uv);
      vec2 rad=max(vec2(.001),.5*(abs(dx)+abs(dy)));
      vec2 joint=(min(d+rad,vec2(.005))-max(d-rad,vec2(-.005)))/(2.*rad);
      return clamp(oak*(1.-.23*max(0.,max(joint.x,joint.y))),.025,.99);
    }
    // True right-angle herringbone. Six 200 mm modules span one 1200 mm
    // board (198 mm face plus joint). Every board terminates against the long
    // side of the next. Continuous derivatives avoid seams in the mip levels.
    vec3 parquet(vec2 point) {
      vec2 q=mat2(.70710678,-.70710678,.70710678,.70710678)*point/.20;
      vec2 cell=floor(q), f=fract(q);
      float diagonal=mod(cell.x-cell.y,12.);
      bool alongX=diagonal<6.;
      vec2 start=cell-(alongX?vec2(diagonal,0.):vec2(0.,11.-diagonal));
      vec2 uv=alongX?vec2(f.y,diagonal+f.x):vec2(f.x,11.-diagonal+f.y);
      vec2 dx=dFdx(q),dy=dFdy(q);
      if(indoor)return matteOak(uv,start,alongX?dx.yx:dx,alongX?dy.yx:dy);
      float seed=fract(sin(dot(mod(start,127.),vec2(23.17,71.39)))*3721.51);
      vec2 repeatRate=vec2(.27,.15);
      vec2 grain=uv*repeatRate+vec2(seed*1.9,fract(seed*13.));
      vec3 fibre=textureGrad(atlas,vec3(grain,1.),(alongX?dx.yx:dx)*repeatRate,(alongX?dy.yx:dy)*repeatRate).rgb;
      vec3 mean=textureLod(atlas,vec3(.5,.5,1.),11.).rgb;
      vec3 tone=mix(albedo,mean,.40)+(fibre-mean)*1.85+(seed-.5)*.076;
      vec2 ends=min(uv,vec2(1.,6.)-uv);
      float footprint=max(.005,.55*max(length(dx),length(dy)));
      float joint=(1.-smoothstep(.001,.005+footprint,min(ends.x,ends.y)))*min(1.,.012/footprint);
      return clamp(tone*(1.-.27*joint),.025,.99);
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
      if(groupId==2. || groupId==22.){
        // Fine, matt plaster. Leave the dark returns, vents and rails dark.
        slot=7.;tile=vec2(1.3,1.3);blend=.02;detail=indoor?.115:.23;
      } else if(groupId==6.){
        return parquet(p.xy);
      } else if(groupId==10.) {
        // WD02 matte warm-white lacquer.
        slot=7.;tile=vec2(1.2,2.4);blend=.045;detail=.24;
      } else if(groupId==11.) {
        // Dark entrance doors.
        slot=2.;tile=vec2(.85,2.2);blend=.018;detail=.70;
      } else if(groupId==12.) {
        slot=4.;tile=vec2(1.2,2.7);blend=.82;detail=1.02;
      } else if(groupId==13.) {
        slot=5.;tile=vec2(1.6,3.2);blend=.66;detail=1.16;
      } else if(groupId==14.) {
        slot=6.;tile=vec2(.6,1.2);blend=.57;detail=.88;grout=.095;
      } else if(groupId==15.) {
        slot=11.;tile=vec2(.49,2.4);blend=.05;detail=.27;
      } else if(groupId==20. || groupId==16. || groupId==21.) {
        // One oak sheet in model metres, with separate stain and groove details.
        slot=1.;tile=vec2(.96,2.4);
        blend=groupId==21.?.015:.15;
        detail=groupId==21.?.85:1.74;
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
      vec3 color=mix(albedo,avg,blend)+(texel-avg)*detail;
      if(groupId==16. && m.y>.9 && p.y>.164) {
        // Preserve the E01 vertical flutes only on the visible drawer fronts.
        float groove=texture(atlas,vec3(uv/vec2(.82,.96),10.)).g;
        float mean=textureLod(atlas,vec3(.5,.5,10.),11.).g;
        color*=1.+.84*(groove-mean);
      }
      vec2 seam=min(fract(coord),1.-fract(coord))*tile;
      if(grout>0.) color*=1.-grout*(1.-smoothstep(.0,.004,min(seam.x,seam.y)));
      return clamp(color,.025,.99);
    }
    vec3 electric(vec3 p,vec3 n,vec3 view,float gloss) {
      vec3 tc=(p+n*.045+vec3(10.8,6.75,.0625))/vec3(21.6,13.5,3.125);
      vec4 probe=texture(evening,tc);
      vec2 xy=probe.ba*2.-1.;
      vec3 incident=vec3(xy,sqrt(max(.01,1.-dot(xy,xy))));
      vec3 bulb=indoor ? mix(vec3(1.,.976,.931),vec3(1.,.822,.631),probe.g)
                       : mix(vec3(1.,.94,.84),vec3(1.,.69,.385),probe.g);
      float diffuse=.46+.54*max(0.,dot(n,incident));
      float specular=pow(max(0.,dot(n,normalize(view+incident))),20.);
      return bulb*(probe.r*3.)*(diffuse+gloss*specular);
    }
    vec3 reflectedRoom(vec3 ray,float mip){
      float u=(atan(ray.x,ray.y)+envAngle)*.1591549431+.5;
      float v=.5-asin(clamp(ray.z,-1.,1.))*.3183098862;
      return textureLod(roomEnv,vec2(u,v),mip).rgb;
    }
    float margin(vec2 p,vec4 bounds){
      vec2 d=min(p-bounds.xy,bounds.zw-p);
      return min(d.x,d.y);
    }
    float cove(vec3 p){
      float d=max(margin(p.xy,vec4(-4.288,-4.101,1.225,4.197)),
                  margin(p.xy,vec4(-8.299,-3.951,-5.1,-.851)));
      d=max(d,margin(p.xy,vec4(1.8,-4.301,4.349,-2.001)));
      d=max(d,margin(p.xy,vec4(6.398,2.698,9.848,5.698)));
      d=max(d,margin(p.xy,vec4(4.999,-5.601,9.397,-2.451)));
      return smoothstep(2.52,2.64,p.z)*smoothstep(.0,.04,d)*exp(-max(0.,d-.07)*6.8);
    }
    void main() {
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      vec3 nl=normalize(cross(dFdx(localPos),dFdy(localPos)));
      if(indoor && dot(surfaceNormal,surfaceNormal)>.2){
        vec3 soft=normalize(surfaceNormal);
        n=normalize(mix(n,dot(n,soft)<0.?-soft:soft,.94));
      }
      if(world.z>cut+.0001) discard;
      float daylight=smoothstep(-.11,.255,elevation);
      float warm=1.-smoothstep(.0,.7,elevation);
      float lambert=max(0.,dot(n,sun));
      vec3 direct=mix(vec3(1.,.62,.31),vec3(1.,.965,.892),1.-warm);
      vec3 view=normalize(eye+(center-world)*perspective);
      float reflection=pow(max(0.,dot(n,normalize(view+sun))),30.);
      float gloss=groupId==8.?.24:groupId==15.?.46:
        (groupId==9. || groupId==12. || groupId==13.)?.14:groupId==6.?.048:.022;
      if(indoor&&groupId==6.)gloss=.008;
      // In daytime a small amount of neutral bounced fill keeps the darkest
      // recesses legible. The evening probe field remains tied to the fixtures.
      float lampMix=indoor ? lamps*(.35+.65*photo.w)+.032*daylight*photo.w : lamps;
      vec3 local=lampMix>.001?electric(world,n,view,gloss)*lampMix:vec3(0.);
      if(groupId==3. || groupId==18. || groupId==19.) {
        float f=1.-abs(dot(n,view));
        pixel=vec4(mix(vec3(.10,.16,.29)+local*.36,vec3(.63,.76,.80),daylight)+.2*reflection*daylight, .22+.26*f);
        if(groupId==18.) pixel=vec4(pixel.rgb*vec3(.56,.50,.48),.16+.21*f);
        if(groupId==19.) pixel=vec4(mix(pixel.rgb,mix(vec3(.14,.16,.21)+local*.56,vec3(.91,.89,.82),daylight),.8),.44+.23*f);
        if(indoor && envAngle<20.) {
          vec3 reflected=reflectedRoom(reflect(-view,n),groupId==19.?4.:2.);
          pixel.rgb=mix(pixel.rgb,reflected*(.38+.76*daylight),.19+.25*f);
          pixel.rgb=mix(pixel.rgb,vec3(.865,.879,.894),daylight*.27);
          pixel.a+=.075*f*f;
        }
        return;
      }
      float light=lambert>.001 && elevation>0.?softLight(world,n,lambert):0.;
      float sunPower=smoothstep(.0,.21,elevation);
      float hemi=.765+.072*n.z-.036*n.x-.042*n.y;
      vec3 sky=mix(vec3(.255,.308,.426),vec3(.99,.995,1.015),daylight)*hemi;
      vec4 bounce=vec4(0.);
      float softKey=0.;
      if(indoor){
        // Window transport and two diffuse bounces, sampled on the air
        // side of each surface. The lamp field remains independent of the sun.
        vec3 tc=(world+vec3(10.8,6.75,.0625)+n*vec3(.09,.09,.115))/vec3(21.6,13.5,3.125);
        bounce=texture(windowLight,tc);
        vec2 dir=(bounce.ba*255.-128.)/127.;
        float facing=dot(n.xy,dir);
        // Relative illumination of the facade feeding this sample. The
        // morning favours east windows, the afternoon the opposite facade.
        float facingSun=clamp(dot(dir,sun.xy)*2.4,-1.,1.);
        float sunlit=.92+.33*facingSun+.067*elevation;
        float access=.37+.69*bounce.g;
        float fill=(.302+.181*photo.w)*(.82+.18*bounce.g);
        float incidence=.45*facing+.120*n.z;
        float window=max(0.,.89*bounce.r+incidence)*(.43+.57*photo.z)*sunlit;
        float energy=(fill+window)*access;
        energy-=.43*max(0.,energy-1.02);
        vec3 tint=mix(vec3(1.032,.995,.945),vec3(.995,1.,1.009),smoothstep(.20,.95,bounce.r));
        tint+=vec3(.029,.004,-.033)*smoothstep(.32,.94,sun.x);
        // A broad lobe for woven material and unfinished timber. This only
        // reacts to the incident daylight field, with no mirror sampling.
        vec3 key=normalize(vec3(dir,.14));
        float response=max(0.,dot(reflect(-view,n),key));
        softKey=daylight*window*access*response*response;
        sky=mix(vec3(.109,.132,.181)*(.69+.47*bounce.r),tint*energy,daylight);
        sky+=vec3(.201,.166,.130)*lamps*(.57+.43*bounce.g)*(.6+.4*photo.w);
        light*=smoothstep(.31,.83,bounce.r)*.87*photo.z;
        direct=mix(vec3(1.,.86,.72),vec3(1.,.975,.928),1.-warm);
      }
      sky+=local;
      vec3 tone=mix(finish(localPos,nl),vec3(.86,.83,.79),.035);
      vec2 edge=min(panelUV,1.-panelUV);
      vec2 relief=smoothstep(vec2(0.),vec2(.003,.001)+fwidth(panelUV)*1.1,edge);
      tone*=.63+.37*min(relief.x,relief.y);
      vec3 color=tone*(sky+direct*sunPower*light*(.43*lambert+.018));
      if(indoor){
        if(groupId==6.)color+=vec3(1.,.986,.964)*softKey*.069;
        else if(groupId==1.){
          float rim=1.-clamp(dot(n,view),0.,1.);
          color+=softKey*vec3(.064,.062,.060)*(.28+.72*rim);
        }else if(groupId==20.||groupId==16.||groupId==10.)
          color+=softKey*vec3(.045,.044,.042);
      }
      // Smoked mirror doors: soft room highlights, not a second camera.
      if(groupId==15.) {
        vec3 r=reflect(-view,n);
        color=mix(color,(.59+.13*r.z+.16*pow(abs(r.x),3.))*sky,.67);
      }
      color+=gloss*reflection*sunPower*light*direct+.016*max(0.,n.z);
      if(groupId==244.)color=mix(albedo*.8,vec3(1.65,1.4,.94),lamps);
      if(groupId==245.)color+=lamps*vec3(.47,.248,.076);
      if(indoor && envAngle<20. && gloss>.04){
        float grazing=pow(1.-clamp(dot(n,view),0.,1.),4.);
        float weight=groupId==15.?.44:groupId==8.?.24:.13;
        vec3 reflected=reflectedRoom(reflect(-view,n),groupId==15.?2.:3.8);
        vec3 sheen=reflected*(.15+.95*daylight+.28*lamps);
        color=mix(color,sheen,weight*(.58+1.38*grazing));
      }
      if(groupId==2. && !indoor){
        color=tone*(mix(vec3(.205,.21,.25),vec3(.84,.83,.80),daylight)+local*.64+lamps*vec3(.13,.091,.045));
      }
      if(indoor && groupId==2.) {
        // Matte emulsion: broad diffuse skylight, gentle falloff into the
        // coves and no polished highlight. Vent and rail materials stay dark.
        float e=(.569+.129*photo.w+(.31+.22*photo.z)*max(.20,bounce.r))
                *(.50+.49*max(.57,bounce.g));
        e+=.17*dot(n.xy,(bounce.ba*255.-128.)/127.);
        vec3 white=mix(albedo,vec3(.982,.980,.976),.92*smoothstep(.63,.86,albedo.r));
        white+=tone-mix(albedo,vec3(.86,.83,.79),.035);
        vec3 spill=(.38+.59*lamps)*local+vec3(1.,.819,.602)*(.045*daylight+.795*lamps)*cove(world)*(.44+.56*photo.w);
        color=white*(mix(vec3(.144,.166,.202),vec3(1.009,1.,.987)*e,daylight)
             +lamps*vec3(.276,.219,.16)*(.53+.47*photo.w)+spill)*(.905-.095*n.z);
      }
      if(indoor && groupId==244.)color=mix(vec3(.88,.84,.77),vec3(1.56,1.24,.86),lamps);
      if(indoor) {
        if(world.z<.051 && n.z>.4){
          float ao=texture(floorOcc,.5+world.xy/vec2(21.6,13.5)).r;
          color*=1.-.51*ao*(1.-smoothstep(.024,.051,world.z));
        }
        // Camera exposure in stops. Textures and the original swatches are
        // encoded display values, so apply the corresponding encoded gain.
        color*=exp2(photo.x/2.2)*(1.02+.016*daylight);
        color*=exp2(photo.y*vec3(.152,.003,-.183));
        // Compress highlights by luminance to preserve the hue of oak and
        // pale stone. A second, very short shoulder protects individual channels.
        color=max(color,vec3(0.));
        float y=dot(color,vec3(.2126,.7152,.0722));
        float knee=mix(.745,.631,daylight),range=1.006-knee;
        float l=min(y,knee)+range*(1.-exp(-max(0.,y-knee)/range));
        color*=l/max(.0001,y);
        color=mix(vec3(l),color,1.-.33*smoothstep(.81,1.,l));
        color=min(color,vec3(.906))+.09*(1.-exp(-max(color-.906,vec3(0.))/.09));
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
    uniform sampler2D outlook;
    uniform float outsideEV;
    uniform vec4 walkCamera;
    uniform vec3 outlookEye; // actual plan position (m), vertical ray step per display pixel
    vec3 riverView(vec2 coord, float dark) {
      // Invert the same pinhole projection and camera basis as the mesh.
      // Keep yaw, pitch, aspect and lens changes independent of eye translation.
      vec2 screen=(coord*2.-1.)*vec2(walkCamera.w,1.)*walkCamera.z;
      float ca=cos(walkCamera.y), sa=sin(walkCamera.y);
      float c=cos(walkCamera.x), s=sin(walkCamera.x);
      vec2 horizontal=mat2(c,s,-s,c)*vec2(screen.x,ca+screen.y*sa);
      float len=length(horizontal);
      vec2 dir=len>1e-5 ? horizontal/len : vec2(0.,1.);
      float slope=(screen.y*ca-sa)/max(len,1e-5);

      // Approximate depth for the single river plate, not surveyed distances.
      // A water plane meets two concentric shells for the canopy and far bank.
      // One continuous hit point prevents a sliding skyline as the eye moves.
      vec2 origin=outlookEye.xy;
      float along=dot(origin,dir);
      float lateral2=max(0.,dot(origin,origin)-along*along);
      vec2 limits=sqrt(vec2(36.*36.,880.*880.)-lateral2)-along;
      float t=clamp(10.6/max(.0001,-slope),limits.x,limits.y);
      vec2 hit=origin+dir*t;
      // 2172 x 724 cylindrical plate over pi radians: use the same pitch
      // in both axes. Source waterline y=440 lies ~0.69 degrees below eye level.
      float longitude=atan(hit.x,hit.y);
      float u=1.-abs(mod(.29+longitude*.318309886,2.)-1.);
      float v=.596685-.95492966*slope*t/length(hit);
      float lod=clamp(log2(max(.001,691.37*outlookEye.z/length(vec3(screen,1.)))),0.,1.8);
      // The photograph ends inside the foreground foliage. Roll off the
      // last rows into a soft green instead of stretching a vertical stripe.
      float below=smoothstep(.94,1.12,v);
      vec3 color=textureLod(outlook,vec2(u,v),lod+3.8*below).rgb;
      color=mix(color,vec3(.61,.69,.62),below);
      color=mix(color,vec3(.865,.902,.944),1.-smoothstep(-.15,.035,v));
      float luma=dot(color,vec3(.2126,.7152,.0722));
      color=mix(color,vec3(luma),.19+.16*smoothstep(.77,.91,v));
      return mix(color,color*vec3(.13,.19,.255)+vec3(.005,.014,.04),clamp(dark,0.,1.));
    }
    uniform highp sampler2D depths;
    uniform vec2 dUV;
    uniform vec2 px;
    uniform vec2 resolve;
    uniform vec3 projection;
    uniform int quality;
    uniform float travel;
    uniform float night;
    float zAt(vec2 p){ return texture(depths,p).r; }
    float cameraZ(float depth) {
      float z=depth*2.-1.;
      return (z-projection.z)/(z*projection.x+projection.y);
    }
    float horizon(float dz,float r) {
      return clamp(dz/(r+.001),-1.,1.)*(1.-smoothstep(.65,2.6,abs(dz)));
    }
    void main() {
      // Resolve the supersampled, premultiplied scene before applying AO.
      // Integer 2x needs only one bilinear tap. When the memory cap forces
      // fractional scaling, integrate a symmetric footprint instead.
      vec4 base=texture(colors,uv);
      if(resolve.x>0.) {
        vec2 flip=vec2(resolve.x,-resolve.y);
        base=.25*(texture(colors,uv+resolve)+texture(colors,uv-resolve)
                 +texture(colors,uv+flip)+texture(colors,uv-flip));
      }
      float z=zAt(uv);
      float zView=cameraZ(z);
      vec2 footprint=dUV/max(.26,1.-zView*projection.x);
      float occ=0.;
      float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*3.14159;
      if(walkCamera.z>0.)angle*=quality>4?.26:.37;
      vec2 dir=vec2(cos(angle),sin(angle));
      mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
      bool ground=z>.99999;
      for(int i=0;i<quality;i++){
        dir=rot*dir;
        float t=(float(i)+.3)/float(quality);
        float distance=walkCamera.z>0.?.014+.45*t*t:.043+.52*pow(t,1.6);
        vec2 dd=dir*max(distance*footprint,1.15*px);
        if(ground){
          vec2 off=vec2(.08,.14)*dUV;
          occ+=2.-step(.99999,zAt(uv+dd+off))-step(.99999,zAt(uv-dd+off));
        } else {
          float a=cameraZ(zAt(uv+dd))-zView;
          float b=cameraZ(zAt(uv-dd))-zView;
          occ+=max(0.,horizon(a,distance)+horizon(b,distance)-.11);
        }
      }
      occ=clamp(occ/float(quality),0.,1.);
      vec3 shadowTint=mix(vec3(.24,.18,.10),vec3(.015,.022,.053),night);
      float ambientShadow=(.16+.20*night)*occ*(1.-travel);
      if(base.a<.001) {
        pixel=vec4(shadowTint,ambientShadow);
      } else {
        vec3 color=base.rgb/max(base.a,.001);
        if(!ground) color*=1.-mix(.33,.405,night)*occ*(1.-.24*travel);
        if(night>.001 && quality>4){
          vec3 glow=vec3(0.);
          for(int i=0; i<12; ++i){
            dir=rot*dir;
            vec3 tap=texture(colors,uv+dir*dUV*(.038+.025*float(i))).rgb;
            glow+=max(tap-vec3(.77,.71,.61),0.);
          }
          color+=night*glow*vec3(.049,.037,.023);
        }
        // A small edge-only filter keeps thin rails readable while dragging.
        if(quality<=4) {
          vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
          vec4 edge=texture(colors,uv+dx)+texture(colors,uv-dx)+texture(colors,uv+dy)+texture(colors,uv-dy);
          vec3 around=edge.rgb/max(edge.a,.001);
          float amount=.19*smoothstep(.035,.24,length(around-color));
          color=mix(color,around,amount);
        }
        float behind=(1.-base.a)*ambientShadow;
        float alpha=base.a+behind;
        pixel=vec4((color*base.a+shadowTint*behind)/alpha,alpha);
      }
      if(walkCamera.z>0. && pixel.a<.999){
        vec3 exterior=riverView(uv,night)*exp2(outsideEV/2.2);
        // Keep the skyline legible when lifting the window exposure.
        exterior=min(exterior,vec3(.832))+.157*(1.-exp(-max(vec3(0.),exterior-.832)/.157));
        pixel=vec4(mix(exterior,pixel.rgb,pixel.a),1.);
      }
      if(walkCamera.z>0.){
        // Subtle lens response, applied after glazing and the outdoor layer
        // have been combined. Preserve protected whites in backlit rooms.
        vec3 rgb=pixel.rgb;
        float y=dot(rgb,vec3(.2126,.7152,.0722));
        rgb+=rgb*(1.-rgb)*(.215*(y-.38));
        vec2 sensor=(uv-.5)*2.;
        rgb*=1.-.033*smoothstep(.28,1.95,dot(sensor,sensor));
        pixel.rgb=rgb*.992+.004;
      }
    }`;

  window.mountModel = async function mountModel(canvas, src, options={}) {
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false});
    if(!gl) throw Error('此设备不支持 WebGL 2.0');
    const motions=new Map((options.motions||window.MOTIONS||[]).map(m=>[+m.id,{
      ...m, value:0,target:0,from:0,start:0,duration:0, transform:[1,0,0,0],lift:0
    }]));
    const textureURL=options.texture||'textures.webp';
    async function image(textureURL) {
      const im=new Image();
      im.src=typeof window.resource==='function'?await window.resource(textureURL):textureURL;
      await im.decode();
      return im;
    }
    const [model,sheet,landscape,dayVolume,contact]=await Promise.all([unpack(src,motions,options.walk),image(textureURL).catch(()=>null),
      options.walk?image('outlook.png').catch(()=>null):null,
      options.walk?binary('daylight.bin').catch(()=>null):null,
      options.walk?binary('contact.bin').catch(()=>null):null]);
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
      const river=make('Texture');
      bindTex(5,river);
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      if(landscape)gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,landscape);
      else gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.generateMipmap(T);
      const env=make('Texture');
      bindTex(7,env);
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.generateMipmap(T);
      let envRoom=0,envAngle=100;
      // One filtered reflection probe at a time, oriented to the same
      // azimuth as the room's panorama. Never project it over the walk geometry.
      async function setEnvironment(id){
        if(!options.walk||!id||envRoom===id)return;
        envRoom=id;
        try{
          const im=await image('p/'+(id===13?'final':'raw')+'/'+id+'.webp');
          if(disposed || id!==envRoom)return;
          bindTex(7,env);
          gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
          gl.generateMipmap(T);
          envAngle=Math.PI/2+(window.POINTS?.[id-1]?.az||0);
          schedule(quick)
        }catch{if(id===envRoom)envAngle=100}
      }
      const vao=make('VertexArray'), buf=make('Buffer');
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,model.vertices,gl.STATIC_DRAW);
      model.vertices=null;
      for(let i=0;i<4;i++) gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0);
      gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,12,6);
      gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,false,12,9);
      gl.vertexAttribPointer(3,2,gl.UNSIGNED_BYTE,false,12,10);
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
      const anisotropic=gl.getExtension('EXT_texture_filter_anisotropic');
      if(anisotropic)gl.texParameterf(A,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(4,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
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
      const probes=window.buildHouseLights(!!options.walk);
      const field=make('Texture');
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_3D,field);
      gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,probes.W,probes.H,probes.D,0,gl.RGBA,gl.UNSIGNED_BYTE,probes.data);
      for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,param,gl.LINEAR);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,param,gl.CLAMP_TO_EDGE);
      const hasDay=dayVolume?.byteLength===probes.W*probes.H*probes.D*4;
      const photo={exposure:0,warmth:0,sun:1,fill:1,outside:0};
      const floorMap=make('Texture');
      bindTex(8,floorMap);
      const useContact=contact?.byteLength===2560*1600 && gl.getParameter(gl.MAX_TEXTURE_SIZE)>=2560;
      gl.texImage2D(T,0,gl.R8,useContact?2560:1,useContact?1600:1,0,gl.RED,gl.UNSIGNED_BYTE,
        useContact?new Uint8Array(contact):new Uint8Array(1));
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.generateMipmap(T);
      if(hasDay){
        gl.activeTexture(gl.TEXTURE6);
        gl.bindTexture(gl.TEXTURE_3D,make('Texture'));
        gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,probes.W,probes.H,probes.D,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(dayVolume));
        for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,param,gl.LINEAR);
        for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,param,gl.CLAMP_TO_EDGE);
      }
      let colorMap, depthMap, renderWidth=0,renderHeight=0;
      const targetLimit=Math.min(6144,gl.getParameter(gl.MAX_TEXTURE_SIZE));
      const smallScreen=window.innerWidth<760 || (navigator.deviceMemory||8)<4;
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
      const ease=x=>x*x*(3-2*x);
      const lampPower=()=>lampMode==='auto'?1-ease(clamp((light.elevation+.03)/.26,0,1)):Number(lampMode==='on');
      // The P15 swing envelopes overlap five cabinet leaves. At shared
      // opening angles every pair can still move without crossing.
      const pairs=[[13,121],[15,34],[15,35],[17,56],[17,57]];
      const sharedAngle=new Map([[15,31],[17,57],[121,50],[57,57]]);
      const limit=m=>sharedAngle.has(m.id)?Math.min(1,sharedAngle.get(m.id)/Math.abs(m.angle)):1;
      function setOpenGroups(doors,fronts){
        const now=performance.now();
        for(const m of motions.values()){
          const open=m.kind==='cabinet'?fronts:doors;
          const goal=open?(doors&&fronts?limit(m):1):0;
          if(m.target===goal && m.start<=now)continue;
          m.from=m.value;
          m.target=goal;
          m.start=now;
          m.duration=clamp(Math.abs(goal-m.value)*680,180,680);
        }
        function waitForClearance(m,other){
          if(!m||!other||m.target<=m.value)return;
          // Regenerate waits from the visible pose, even on a rapid reversal.
          if(other.value>limit(other)||(other.value>0&&m.target>limit(m)))
            m.start=Math.max(m.start,other.start+other.duration)
        }
        if(!reduced)for(const [room,front] of pairs){
          const a=motions.get(room),b=motions.get(front);
          waitForClearance(a,b);
          waitForClearance(b,a)
        }
        schedule(true)
      }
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
        cut=lerp(start.cut,2.92,ramp(.33,.76));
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
          // Let the ceiling block direct sun during the walk. Otherwise
          // overhead sunlight spills onto furniture through the cutaway.
          if(group===2&&!options.walk&&(sun||!dive?.inside))continue;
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
        // The scene uses its own colour + depth targets. Resolve at 2x per
        // axis when stationary, retaining the native display pixels first.
        const displayBudget=fast?(dive?490000:850000):(smallScreen?1450000:3100000);
        const density=Math.min(fast?1:Math.max(1,window.devicePixelRatio||1),
          Math.sqrt(displayBudget/(cw*ch)),targetLimit/Math.max(cw,ch));
        const dw=Math.max(1,Math.round(cw*density)),dh=Math.max(1,Math.round(ch*density));
        const ss=fast?1:Math.min(2,Math.sqrt((smallScreen?3200000:6200000)/(dw*dh)),targetLimit/Math.max(dw,dh));
        const w=Math.round(dw*ss),h=Math.round(dh*ss);
        if(canvas.width!==dw || canvas.height!==dh){
          canvas.width=dw;
          canvas.height=dh;
        }
        if(!colorMap || w!==renderWidth || h!==renderHeight){
          gl.bindFramebuffer(F,sceneFrame);
          colorMap=resizeColor(w,h);depthMap=resizeDepth(w,h);
          checkFrame();
          renderWidth=w; renderHeight=h;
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
        gl.uniform1i(solid.u('windowLight'),hasDay?6:4);
        gl.uniform1i(solid.u('indoor'),hasDay?1:0);
        gl.uniform1i(solid.u('roomEnv'),7);
        gl.uniform1i(solid.u('floorOcc'),8);
        gl.uniform4f(solid.u('photo'),photo.exposure,photo.warmth,photo.sun,photo.fill);
        gl.uniform1f(solid.u('envAngle'),envAngle);
        const night=1-ease(clamp((light.elevation+.11)/.365,0,1));
        const power=lampPower();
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
        gl.viewport(0,0,dw,dh);
        gl.disable(gl.DEPTH_TEST);
        post.use();
        bindTex(0,colorMap);
        bindTex(1,depthMap);
        gl.uniform1i(post.u('colors'),0);
        gl.uniform1i(post.u('outlook'),5);
        gl.uniform1f(post.u('outsideEV'),photo.outside);
        gl.uniform4f(post.u('walkCamera'),yaw,pitch,landscape?frameHeight*inverse*.5:0,cw/ch);
        if(landscape && inverse>0.)
          gl.uniform3f(post.u('outlookEye'),center[0]+s*a/inverse,center[1]-c*a/inverse,frameHeight*inverse/dh);
        gl.uniform1i(post.u('depths'),1);
        gl.uniform1i(post.u('quality'),dive?2:quick?4:options.walk&&!smallScreen?20:14);
        gl.uniform1f(post.u('travel'),Math.min(1,inverse*4));
        gl.uniform3f(post.u('projection'),inverse,depthScale,1+25*(inverse+depthScale));
        gl.uniform1f(post.u('night'),power*night);
        gl.uniform2f(post.u('dUV'),1/(mpp*cw),1/(mpp*ch));
        gl.uniform2f(post.u('px'),1/w,1/h);
        const offset=ss>1 && ss<2?.25:0;
        gl.uniform2f(post.u('resolve'),offset/dw,offset/dh);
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
        if(options.walk)return;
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
        zoom,focus,project,setOpenGroups,enterCamera,setEnvironment,
        lightsOn:()=>lampPower()>.002,
        // Eye-level perspective, in world metres. Heading is clockwise from plan north.
        walkPose(pose,moving=true){
          if(!options.walk)return;
          const f=1.6;
          yaw=-pose.heading; pitch=pose.pitch;
          inverse=1/f; panX=panY=0; cut=2.92;
          center=[pose.x-f*Math.sin(yaw)*Math.cos(pitch),
            pose.y+f*Math.cos(yaw)*Math.cos(pitch),1.53-f*Math.sin(pitch)];
          frameHeight=2*f*pose.tanHalfVertical;
          schedule(moving);
        },
        isOpen:id=>!!motions.get(+id)?.target,
        setLights(value){lampMode=value;schedule();},
        setPhoto(settings,moving=false){
          if(!options.walk)return;
          for(const k of Object.keys(photo)){
            const v=settings[k];
            if(!Number.isFinite(v))continue;
            photo[k]=k==='sun'||k==='fill'?clamp(v,0,2):clamp(v,-1,1);
          }
          schedule(moving);
        },
        setTime(hour){ time=clamp(Number(hour),0,24);light=sunPosition(time);dirty=true;schedule(true); },
        setCabinets(enabled){cabinets=!!enabled;dirty=true;schedule();},
        reset:()=>reset(),
        top:()=>reset(true),
        setHeight(mm){cut=clamp(Number(mm)*.001,.1,5);dirty=true;schedule(true);},
        setFurniture(enabled){furniture=!!enabled;dirty=true;schedule();},
        dispose
      };
      reset();
      if(options.walk){
        // Open only the interior passage doors represented in the walking map.
        for(const m of motions.values())if((m.id>=12&&m.id<=23)||m.id===128||m.id===129){
          m.target=1; m.start=-1; m.duration=1;
        }
          cut=2.92;
      }
      cancelAnimationFrame(next);
      draw();
      return api;
    } catch (e) {dispose();throw e;}
  };
})();


