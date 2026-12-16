/* UNICO – light probes for the cutaway. Coordinates in model metres.
   Red = irradiance, green = warmth, blue and alpha = dominant incident XY.
   Build once, sample in world space so moving drawers and doors are also lit. */
window.buildHouseLights = function(interior=false) {
  const W=288,H=180,D=25,spacing=.075, dz=.125;
  const data = new Uint8Array(W*H*D*4), store=new Float32Array(W*H*D*4);
  const clamp=x=>Math.min(1,Math.max(0,x));
  let zone;
  function area(x0,x1,y0,y1){zone=[x0,x1,y0,y1]}
  // Soft-edged spots, point sources and linear lights. Clip against room boundaries.
  function light(x,y,z,power,width,warm=.7,spread=0,ax=0,ay=0,aimX=0,aimY=0){
    const [x0,x1,y0,y1]=zone;
    const radius=2.35*(width+spread*z);
    const l=Math.max(0,Math.floor((Math.max(x0,x-ax-radius)+10.8)/spacing)-2);
    const r=Math.min(W,Math.ceil((Math.min(x1,x+ax+radius)+10.8)/spacing)+2);
    const b=Math.max(0,Math.floor((Math.max(y0,y-ay-radius)+6.75)/spacing)-2);
    const t=Math.min(H,Math.ceil((Math.min(y1,y+ay+radius)+6.75)/spacing)+2);
    for(let k=0;k<D;k++){
      const h=z-k*dz,down=Math.max(h,0),cone=spread>0;
      if(cone && h<-.3)continue;
      const radius=width+spread*down;
      const decay=cone?Math.min(1.52,1.88/(1+.165*h*h))*clamp(1+h*4):Math.exp(-h*h/(width*width*1.25));
      if(decay<.002) continue;
      for(let j=b;j<t;j++){
        const py=(j+.5)*spacing-6.75;
        const dy=y-py-Math.max(-ay,Math.min(ay,y-py));
        const vy=dy+aimY*down;
        const fall=Math.exp(-vy*vy/(radius*radius))*decay*power*clamp(.72+Math.min(py-y0,y1-py)*8);
        if(fall<.001)continue;
        for(let i=l;i<r;i++){
          const px=(i+.5)*spacing-10.8;
          const dx=x-px-Math.max(-ax,Math.min(ax,x-px));
          const vx=dx+aimX*down;
          const q=fall* Math.exp(-vx*vx/(radius*radius))*clamp(.72+Math.min(px-x0,x1-px)*8);
          if(q<.001) continue;
          const off=((k*H+j)*W+i)*4,s=q/Math.sqrt(dx*dx+dy*dy+h*h+.08);
          store[off]+=q;store[off+1]+=q*warm;
          store[off+2]+=dx*s;store[off+3]+=dy*s;
        }
      }
    }
  }
  function spot(x,y,p=.83,w=.33,c=.66,tx=0,ty=0,z=2.62){
    if(!interior)light(x,y,z,p,.28,c,w,0,0,tx,ty);
  }
  function strip(x,y,z,length,vertical,p=.95,width=.38,temp=1){
    light(x,y,z,p,width,temp,0,vertical?0:length/2,vertical?length/2:0)
  }
  const bedside=(x,y)=>light(x,y,.77,1.75,.58,1);
  // Living room, west kitchen and dining. Two tracks + the two model pendants.
  area(-4.80,1.56,-6.21,4.20);
  for(const x of [-3.172,.648]){
    const side=x<0?-1:1;
    for(const y of [-3.448,-1.114,-.687,.963,3.073]){
      const aim=y===-.687?side*.46:y===-1.114?-side*.23:y===-3.448?-side*.1:0;
      spot(x,y,y===-.687?.84:.68,.30,.76,aim,y===-.687?.1:0,2.65);
    }
  }
  spot(-1.78,-2.44,1.06,.34,.64);
  spot(-.44,-2.47,.43,.40,.80);
  spot(-2.92,2.44,.54,.30,.56);
  spot(-1.49,-4.76,.35,.44,.63);
  for(const [x,z] of [[-.734,1.51],[-.206,1.30]]){
    light(x,2.416,z,.58,.41,.82,.49);
    light(x,2.416,z,.51,.37,1);
  }
  strip(-1.55,-4.17,2.31,5.35,false,.62,.59);
  strip(-4.32,-2.39,.34,2.65,true,.72,.34);
  strip(.99,-2.25,1.84,3.4,true,.62,.50);
  for(const y of [-3.59,-.83])for(const z of [.94,1.38])strip(-4.51,y,z,.72,true,.95,.32);
  strip(-4.19,2.52,1.48,2.23,true,1.04,.44,.74);
  strip(1.12,2.43,1.33,1.53,true,.9,.46);
  // Kitchen, laundry, approach and east hall.
  area(-4.67,-.99,4.38,6.33);
  for(const x of [-3.7,-2.06])spot(x,5.28,.74,.38,.26);
  strip(-2.81,5.85,1.48,2.77,false,.81,.47,.48);
  area(-.82,3.43,4.39,5.8);
  spot(.23,5.1,.6,.36,.24);spot(2.58,5.1,.63,.34,.22);
  area(-8.08,-4.74,.14,1.73);
  for(const x of [-7.605,-6.763,-5.70])spot(x,.99,.62,.24,.84);
  area(-10.03,-7.98,.22,1.72);spot(-8.94,.97,.8,.3,.49);
  area(-9.61,-7.55,1.88,4.24);spot(-8.64,2.95,.64,.39,.48);
  area(1.52,6.68,.07,1.32);
  for(const x of [2.29,3.98,5.75,6.21])spot(x,.73,x>5?.55:.83,.25,.87);
  // Bedrooms, low reading lights and recessed headboard lighting.
  area(4.98,10,-6.22,-2.33);
  spot(7.23,-4.22,.73,.51,.74);spot(9.12,-4.8,.61,.3,.85);
  for(const x of [6.056,8.424])bedside(x,-2.72);
  strip(7.24,-2.50,1.08,2.05,false,.96,.38);
  area(4.98,10,-2.30,.03);for(const x of [5.98,7.43,9.11])spot(x,-1.14,.79,.33,.65);
  area(-8.32,-5.06,-4.12,-.2);
  spot(-7.31,-2.42,.72,.45,.74);
  for(const y of [-1.10,-3.2])bedside(-5.44,y);
  strip(-5.25,-2.15,1,1.78,true);
  area(-10,-6.95,-1.40,.16);spot(-8.62,-.71,.75,.35,.5);
  area(5.76,10,2.66,5.71);
  spot(7.42,3.57,.83,.36);spot(9.36,3.97,.76,.38,.51);
  for(const x of [6.803,8.971])bedside(x,5.36);
  strip(7.89,5.52,1.04,1.85,false);
  area(3.58,6.44,1.38,3.65);spot(5.04,2.14,.79,.43,.52);
  area(1.77,4.82,-6.21,.03);spot(3.49,-2.68,.83,.42,.61);
  spot(3.62,-4.99,.78,.39,.45);spot(3.52,-.97,.71,.34,.58);
  bedside(2.06,-3.69);strip(1.94,-2.76,1,1.55,true,.74);
  // Vanity lighting, shower spots and low under-counter spill.
  for(const [bounds,x,y,vertical,len,cx,cy] of [
    [[6.71,10,.07,2.52],9.81,1.13,true,1.96,7.92,1.56],
    [[1.78,3.52,1.36,4.22],3.33,1.84,true,.86,2.56,3.34],
    [[3.58,5.73,3.73,5.72],5.3,5.51,false,.73,4.34,4.63],
    [[-10.02,-8.38,-4.11,-1.45],-9.84,-1.87,true,.8,-9.19,-3.17]
  ]){
    area(...bounds);spot(cx,cy,.84,.4,.26);
    strip(x,y,1.66,len,vertical,1.3,.67,.48);
    strip(x*.962,y*.96,.31,len,vertical,.87,.35,.81);
  }
  // Match the P12 lighting groups to the actual fittings on the ceiling mesh.
  if(interior){
    const beams=[
      [[-8.08,-4.74,0.14,1.73],[[-7.67,0.99,2.897],[-6.545,0.99,2.897],[-5.42,0.99,2.897]]],
      [[-10.03,-7.98,0.22,1.72],[[-8.689,1.028,2.427]]],
      [[-4.8,1.56,-6.21,4.2],[[-3.76,0.728,2.732],[-2.215,0.728,2.732],[-0.67,0.728,2.732],[0.875,0.728,2.732]]],
      [[1.52,6.68,0.07,1.32],[[2.681,0.699,2.897],[4.286,0.699,2.897],[5.891,0.699,2.897]]],
      [[-4.67,-0.99,4.38,6.33],[[-3.719,5.268,2.427],[-2.839,5.268,2.427],[-1.959,5.268,2.427]]],
      [[-0.82,3.43,4.39,5.8],[[-0.089,5.268,2.427],[1.081,5.268,2.427],[2.251,5.268,2.427]]],
      [[-8.32,-5.06,-4.12,-0.2],[[-7.589,-1.342,2.797],[-7.589,-3.282,2.797],[-7.259,-3.682,2.797],[-5.759,-3.682,2.797]]],
      [[-10,-6.95,-1.4,0.16],[[-9.009,-0.962,2.497],[-8.409,-0.962,2.497]]],
      [[5.76,10,2.66,5.71],[[6.751,3.378,2.797],[7.936,3.378,2.797],[9.121,3.378,2.797],[9.471,5.208,2.797],[9.471,3.978,2.797]]],
      [[3.58,6.44,1.38,3.65],[[4.951,3.218,2.497],[4.951,1.938,2.497]]],
      [[1.77,4.82,-6.21,0.03],[[4.03,-2.322,2.797],[4.03,-4.042,2.797],[2.491,-5.062,2.497],[3.801,-5.062,2.497],[3.001,-0.932,2.497],[3.871,-0.932,2.497]]],
      [[4.98,10,-6.22,-2.33],[[5.701,-4.992,2.797],[6.834,-4.992,2.797],[7.968,-4.992,2.797],[9.101,-4.992,2.797]]],
      [[4.98,10,-2.3,0.03],[[5.571,-1.122,2.497],[7.291,-1.122,2.497],[9.011,-1.122,2.497]]],
      [[6.71,10,0.07,2.52],[[8.731,1.908,2.495],[8.731,0.568,2.495]]],
      [[1.78,3.52,1.36,4.22],[[2.521,2.708,2.495],[2.521,1.828,2.495]]],
      [[-10.02,-8.38,-4.11,-1.45],[[-8.979,-1.882,2.495],[-8.979,-2.922,2.495]]],
      [[3.58,5.73,3.73,5.72],[[4.651,4.638,2.495],[5.251,4.638,2.495]]],
      [[-4.8,1.56,-6.21,4.2],[[-3.172,-3.448,2.638],[-3.172,-2.281,2.638],[-3.172,-1.114,2.638],[-3.172,-0.687,2.638],[-3.172,0.963,2.638],[-3.172,2.018,2.638],[-3.172,3.073,2.638],[0.648,-3.448,2.638],[0.648,-2.281,2.638],[0.648,-1.114,2.638],[0.648,-0.687,2.638],[0.648,0.963,2.638],[0.648,2.018,2.638],[0.648,3.073,2.638]]],
    ];
    for(const [i,[bounds,lamps]] of beams.entries()){
      area(...bounds);
      const track=i===beams.length-1, wet=i===4||i===5||(i>=13&&!track);
      for(const [x,y,z] of lamps){
        const aim=track&&y===-.687?Math.sign(x)*.46:0;
        light(x,y,z,track?.58:wet?.61:.53,.28,wet?.36:.73,track?.275:.315,0,0,aim,0);
      }
    }
    area(4.98,10,-6.22,-2.33);strip(7.2,-6.045,2.51,4.18,false,.56,.43);
    area(-8.08,-4.74,.14,1.73);strip(-6.35,.24,2.21,1.5,false,.53,.42);
  }
  for(let i=0;i<data.length;i+=4){
    const e=store[i],w=1/Math.max(e,.001);
    data[i]=Math.round(Math.min(255,e*85));
    data[i+1]=Math.round(255*store[i+1]*w);
    data[i+2]=Math.round(128+126*store[i+2]*w);
    data[i+3]=Math.round(128+126*store[i+3]*w);
  }
  return {W,H,D,data};
};
