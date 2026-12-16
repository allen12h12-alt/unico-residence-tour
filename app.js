'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const main=$('#main'),sheet=$('#sheet'), light=$('#light'),nav=$('nav');
if(!window.resource)window.resource=key=>key;
const paths={
 arrow:'M4 12h16m-7-7 7 7-7 7',diagonal:'M5 19 19 5M6 5h13v13',
 panorama:'M2 8Q12 14 22 8V19Q12 13 2 19Z M6 5Q12 1 18 5m-3 0h3V2',
 camera:'M2 7h5l2-3h6l2 3h5v13H2z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 bulb:'M9 17h6m-5 4h4M9 17v-2c0-2-3.5-3-3.5-7a6.5 6.5 0 0 1 13 0c0 4-3.5 5-3.5 7v2',
 eyeOff:'M2 2l20 20M4 6q-2 2-3 6 5 9 15 6M8 5q10-3 15 7-1 3-3 5M9 9a4 4 0 0 0 6 6',
 daylight:'M2 18h20M6 15a6 6 0 0 1 12 0M12 2v3M3 6l2 2M21 6l-2 2M2 13h1M22 13h-1M6 21h12',
 door:'M3 21h18M5 21V3h13v18M5 3l9 3v15m-3-8h.1',
 cabinet:'M4 3h16v17H4zM12 3v17M9 11v2m6-2v2M6 20v2m12-2v2',
 sofa:'M5 12V7q0-3 3-3h8q3 0 3 3v5M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v6H2zM5 18v3m14-3v3',
 slide:'M2 4h20v16H2zM12 4v16M8 10v4m8-4v4M5 2h14',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 list:'M3 5h2M9 5h12M3 12h2M9 12h12M3 19h2M9 19h12',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.2',
 focus:'M2 12h5m10 0h5M12 2v5m0 10v5M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',

 book:'M12 6C9 4 6 3.5 2 4v15c4-.5 7 0 10 2 3-2 6-2.5 10-2V4c-4-.5-7 0-10 2v15',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6', shrink:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 menu:'M2 6h20M2 12h20M2 18h20', close:'M5 5l14 14M5 19 19 5',
 cube:'M12 2 5 6v8l7 4 7-4V6L12 2ZM5 6l7 4 7-4m-7 4v8M3 12c-5 6 2 10 10 9m-2-2 2 2-2 2m6-2c5-1 7-5 4-9',
 add:'M5 12h14M12 5v14',minus:'M5 12h14',prev:'M14.5 5.5 8 12l6.5 6.5',next:'M9.5 5.5 16 12l-6.5 6.5',
 play:'M7 4v16l13-8z',pause:'M8 5v14M16 5v14',reset:'M4 5v6h6M4 11a8.25 8.25 0 1 1 1.5 6',
 map:'M3 4h18v16H3zM8 4v8h5m4 0h4m-11 8v-4m5 4v-4M3 15h3',layers:'M12 2 2 7.5 12 13 22 7.5ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5',
 file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h6',
 download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 spin:'M17 8h5V3m0 5A10 10 0 1 0 0 8M10 8l6 4-6 4z',
 photo:'M3 5h18v14H3ZM3 16l6-6 5 5 3-3 4 4M15 9h.1'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const btn=(act,label,id,cls='circle')=>'<button class="'+cls+'" title="'+label+'" aria-label="'+label+'" data-do="'+act+'">'+icon(id)+'</button>';
const textbtn=(act,label,id='',cls='btn')=>'<button class="'+cls+'" data-do="'+act+'">'+(id?icon(id):'')+label+'</button>';
const pad=i=>String(i).padStart(2,'0'),mod=(i,n)=>(i%n+n)%n;
const wrap=(en,cn,controls='')=>'<div class="line"><div><div class="eyebrow">'+en+'</div><h2>'+cn+'</h2></div>'+controls+'</div>';
const choices=(labels,current,action,cls='switch')=>'<div class="'+cls+'">'+labels.map((label,i)=>'<button data-do="'+action+':'+i+'" aria-pressed="'+(current===i)+'" class="'+(current===i?'selected':'')+'">'+label+'</button>').join('')+'</div>';
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const points=window.POINTS, order=[1,13,2,5,3,4,6,10,11,7,8,9,12];
const sections={home:'方案总览',plan:'平面布局',model:'3D 户型',gallery:'空间图集',tour:'全景漫游',material:'材料选型',furniture:'家具软装',drawings:'施工图',cost:'施工统计及预算'};
nav.innerHTML=Object.entries(sections).map(([k,v])=>'<a href="#'+k+'">'+v+'</a>').join('');
$$('[data-icon]').forEach(t=>t.innerHTML=icon(t.dataset.icon));
let route,hero=0,group=0,planMode=0,point=1,version=0,model=null,walk=null,timer,disposer=()=>{};
const slides=[
 [34,'客厅',1,[[64,34,'木饰面与开放书架','通高木饰面衔接玄关和沙发背景。书架内退，用深色层板勾出一条竖向分界，让藏书和摆件成为客厅的一部分。',28],[76,67,'会客区的留白','高低错落的圆角茶几围绕沙发展开，窗边放两把橄榄绿休闲椅。单椅可以转向窗外，也可以面向沙发交谈。',33]]],
 [31,'餐厅',2,[[68,58,'圆桌与中岛','圆桌靠窗，中岛和餐边高柜沿另一侧展开。从中厨端出的餐食可以先在岛台分装，再转身上桌。',23],[39,48,'透光格栅','木色格栅界定餐区边界，让光穿过细密的方格。餐椅、岛台和柜门延续了客厅的木色。',22]]],
 [2,'主卧',7,[[72,52,'窗边独处区','床尾留出通行空间，单椅和矮柜沿窗展开。纱帘将两侧的日光滤进卧室，床头只保留低位照明。',3],[45,48,'独立衣帽间','走廊经过两排通高衣柜，分别通向卧室和主卫。梳妆台放在尽端，正好借用侧窗的自然光。',1]]],
 [10,'少儿房',6,[[72,51,'睡眠区','衣柜和床头沿房间内侧布置，浅色床品与柔和的绿色相接。窗前的整段空地都留给了孩子。',11],[32,57,'靠窗活动区','低桌、矮凳和开放书架集中在窗边。床边与活动区中间没有隔断，可以随年龄调整家具的位置。',9]]],
 [20,'厨房',5,[[62,47,'临窗备餐','水槽面向窗户，冰箱和灶台分列两侧，台面沿三面墙连续展开。中厨出口直接面向西厨中岛。',19],[30,39,'柜体与电器','冰箱嵌入通高柜，门板沿用餐区的暖木色。从餐桌回望，厨房的高低柜与岛台形成前后两层。',22]]],
 [18,'主卫',9,[[74,57,'猫眼绿台面','深色石纹让洗手台从浅色墙地面中突出。台下木色抽屉悬空，照明藏在柜底，台面上方留出整面镜子。',16],[45,41,'玻璃淋浴间','透明隔断将淋浴区与洗漱区分开，窗边的日光依然能落到走道。墙地面延续浅咖色调。',17]]]
];
const albums=[
 ['客厅',[34,33,28,30,29,27,24],1,'会客与窗景'],
 ['玄关',[21,32,15,14],0,'电梯厅与入户'],
 ['餐厨',[31,23,22,26,25,20,19],2,'用餐区与中西厨'],
 ['主卧',[2,3,4,1,35],7,'主卧与衣帽间'],
 ['套卧',[13,12,'r99','r101','r100'],3,'独立套间'],
 ['少儿房',[10,9,11],6,'睡眠与活动区'],
 ['卫浴',[18,16,17,7,8],9,'洗漱与淋浴'],
 ['家务区',[5,6,'doc/s23.webp'],0,'生活阳台与储物间']
];
const photo=i=>typeof i==='number'?'i/'+i+'.webp':i.startsWith('r')?'data/'+i+'.webp':i;
const photoSmall=i=>typeof i==='number'?'i/t'+i+'.webp':photo(i);
const photoPoint=(i,fallback)=>[19,20].includes(i)?5:[7,8].includes(i)?12:[1,35].includes(i)?8:typeof i==='string'&&i.startsWith('r')?10:fallback;
function notice(text){let t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2600)}
const compactNav=matchMedia('(max-width:1040px)');
function menuState(open){
 const trigger=$('.mobile-menu');
 nav.classList.toggle('open',open);
 $('.menuShade').hidden=!open;
 trigger.setAttribute('aria-expanded',open);
 trigger.innerHTML=icon(open?'close':'menu');
 main.inert=open||!!passage;
 if(open)$('a.active',nav)?.focus({preventScroll:true})
}
compactNav.addEventListener('change',()=>menuState(false));
function go(loc){if(light.open)light.close();if(sheet.open)sheet.close();menuState(false);if(location.hash!=='#'+loc)location.hash=loc}
function toRoom(n){point=+n;version=0;if(route==='tour'&&walk){loadRoom()}else go('tour')}
function render(){
 cancelPassage();
 disposer();disposer=()=>{};model=null;walk=null;
 if(sheet.open)sheet.close();if(light.open)light.close();
 route=location.hash.slice(1);if(!Object.hasOwn(sections,route))route='home';
 document.body.className=route;menuState(false);$$('nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+route);if(a.classList.contains('active'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=(route==='home'?'素雅海派 · 室内设计方案':sections[route]+' · 素雅海派')+' | UNICO STUDIO';
 $('meta[name="theme-color"]').content=route==='tour'?'#27231e':route==='home'?'#24201c':'#faf9f5';
 ({home:cover,plan:floorPage,tour:tourPage,gallery:gallery,model:studio,material:catalog,furniture:catalog,drawings:drawingsPage,cost:costPage})[route]();
 window.scrollTo(0,0)
}
function thumb(src,name,act,active){return '<button class="thumb '+(active?'active':'')+'" data-do="'+act+'" aria-pressed="'+active+'"><img src="'+resource(src)+'" alt=""><span>'+name+'</span></button>'}
const roomNames=['Living room','Dining room','Primary bedroom','Children’s room','Kitchen','Bathroom'];
// Intro frames are anchored to the subject in each render. The lightbox always fits the whole photograph.
const focusX=[.714,.66,.45,.49,.565,.77];
function cover(){
 main.innerHTML='<section class="hero" aria-label="素雅海派" aria-roledescription="轮播图">'+
 '<div class="showcase"><div class="hero-bg"></div><div class="veil"></div></div>'+
 '<div class="cover-foot"><h1>素雅海派</h1>'+
 '<div class="cover-links">'+textbtn('goto:model','3D 户型','cube','')+'<i></i>'+textbtn('enter','全景漫游','panorama','')+
 '<i></i><button data-do="features" aria-haspopup="dialog">设计细节'+icon('diagonal')+'</button></div>'+
 '<div class="cover-picker"><button data-do="spaces" aria-haspopup="dialog" title="切换空间">'+icon('grid')+
 '<span class="room-name" aria-live="polite" aria-atomic="true"></span></button>'+
 '<div class="count" aria-hidden="true"><b></b><i></i><em>'+pad(slides.length)+'</em></div></div>'+
 '<div class="controls">'+btn('back','上一空间','arrow')+btn('forward','下一空间','arrow')+'</div></div></section>';
 setSlide(hero,true);
 const stage=$('.showcase');
 let first;
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0){first=null;return}
  stage.setPointerCapture(e.pointerId);first=e
 });
 stage.addEventListener('lostpointercapture',()=>{first=null});
 stage.addEventListener('pointerup',e=>{
  if(!first||first.pointerId!==e.pointerId)return;
  const x=first.clientX-e.clientX,y=first.clientY-e.clientY;first=null;
  if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.4)setSlide(hero+Math.sign(x));
 })
}
function setSlide(n,initial=false){
 const index=mod(n,slides.length);
 if(!initial&&index===hero)return;
 hero=index;
 const [id,name]=slides[hero],bg=$('.hero-bg'),im=new Image(),focus=focusX[hero]*100+'% 52%';
 im.alt=name+'空间效果';im.fetchPriority='high';im.style.objectPosition=focus;
 const layer=document.createElement('div');
 layer.style.backgroundImage='url("'+resource(photoSmall(id))+'")';layer.style.backgroundPosition=focus;
 const previous=Array.from(bg.children);
 previous.forEach(el=>el.setAttribute('aria-hidden','true'));
 bg.append(layer);
 if(!initial)layer.getBoundingClientRect();
 layer.className='on';
 setTimeout(()=>previous.forEach(el=>el.remove()),650);
 im.onload=()=>{if(layer!==bg.lastElementChild||!layer.isConnected)return;layer.append(im)};
 im.onerror=()=>{if(layer===bg.lastElementChild&&layer.isConnected)notice('高清图加载失败，已显示预览图')};
 im.src=resource(photo(id));
 $('.room-name').textContent=name;
 $('.cover-picker button').setAttribute('aria-label',name+'，切换空间');
 $('.count b').textContent=pad(hero+1);$('.count i').style.setProperty('--progress',(hero+1)/slides.length*100+'%');
}
function spacePicker(){
 popup('<div class="space-picker"><h2>切换空间</h2><div>'+
 slides.map(([id,name],i)=>'<button data-do="slide:'+i+'" aria-pressed="'+(i===hero)+'"><img src="'+resource(photoSmall(id))+'" alt=""><span>'+name+'</span></button>').join('')+
 '</div></div>')
}
function directory(){
 const links=Object.entries(sections).slice(1).map(([id,title])=>['goto:'+id,title]);
 links.splice(-2,0,['deck','方案册']);
 popup('<div class="cover-index"><h2>方案目录</h2><div>'+
 [['concept','设计理念'],...links].map(([action,label],i)=>
 '<button data-do="'+action+'"><small>'+pad(i+1)+'</small>'+label+icon('diagonal')+'</button>').join('')+
 '</div>'+textbtn('full',document.fullscreenElement?'退出全屏':'进入全屏',document.fullscreenElement?'shrink':'full','index-full')+'</div>')
}
function scrollThumb(b,now=false){if(!b)return;let p=b.parentElement;p.scrollTo({left:p.scrollLeft+b.getBoundingClientRect().left-p.getBoundingClientRect().left-(p.clientWidth-b.clientWidth)/2,behavior:now||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
function features(){
 const [id,name,,notes]=slides[hero];
 popup('<div class="features"><div class="eyebrow">'+roomNames[hero]+'</div><h2>'+name+' · 设计细节</h2>'+
 '<div class="detail-frame"><img src="'+resource(photo(id))+'" alt="'+name+'">'+
 notes.map(([x,y,label],i)=>'<button class="pin" data-do="note:'+i+'" aria-label="热点 · '+label+'" style="left:'+x+'%;top:'+y+'%">'+icon('add')+'</button>').join('')+'</div>'+
 notes.map(([,,label,,img],i)=>'<button data-do="note:'+i+'"><img src="'+resource(photoSmall(img))+'" alt=""><span>'+label+'</span>'+icon('diagonal')+'</button>').join('')+'</div>')
}
function popup(content){sheet.innerHTML=btn('close','关闭','close','circle close')+content;sheet.setAttribute('aria-label',$('h2',sheet)?.textContent||'方案详情');if(!sheet.open)sheet.showModal();sheet.scrollTop=0;$('.close',sheet).focus({preventScroll:true})}
function story(pic,en,title,p,actions){
 popup('<div class="feature"><img src="'+resource(pic)+'" alt="'+title+'"><div class="story"><div class="eyebrow">'+en+'</div><h2>'+title+'</h2><div class="text">'+p.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="actions">'+actions+'</div></div></div>')
}
function concept(){
 story('doc/mood.webp','Art Deco · UNICO STUDIO','素雅海派',['玄关的木饰面一路延伸到客厅。深色书架在浅木色之间留出一道停顿，窗边两把橄榄绿单椅，回应入户画作里的绿意。','设计取意于海派住宅里中西并置的日常。格栅和柜门用直线划分墙面，餐桌、茶几与中岛用圆弧收边。家人可以从中厨备餐，围着圆桌坐下，也可以沿窗走到客厅。'],textbtn('planLink:0','查看平面','map','btn solid')+textbtn('deck:4','意向原页','book'))
}
function note(n){let [,,room,list]=slides[hero],[,,title,body,img]=list[n];story(photo(img),'空间细节   /   '+slides[hero][1],title,[body],textbtn('room:'+room,'全景漫游','cube','btn solid')+textbtn('details:'+img,'放大效果图','full'))}
function mapFloor(){
 return '<div class="floor"><img src="'+resource('doc/plan.webp')+'" alt="终稿空间平面布置图">'+points.map(p=>'<button class="dot" aria-label="漫游 · '+p.name+'" data-tip="'+p.name+'" data-p="'+p.id+'" data-do="room:'+p.id+'" style="left:'+(p.x-505)/10.35+'%;top:'+(p.y-210)/6.45+'%"></button>').join('')+'</div>'
}
