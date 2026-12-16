'use strict';
// R3 coordination issue. Keep source drawing content separate from review notes.
(() => {
 const groups = {P:'平面图',E:'立面图',D:'节点大样',G:'说明表'};
 const rooms = {
  玄关:[21,32],电梯厅:[15,14],客厅:[34,33,28,30,29,27,24],餐厅:[31,23,26],西厨:[22,25],
  厨房:[20,19],主卧:[2,3,4],衣帽间:[1,35],'套卧 1':[13,12],'套卧 2':['r99','r100','r101'],
  少儿房:[10,9,11],主卫:[18,16,17],公卫:[7,8],生活阳台:[5,6],储物间:['doc/s23.webp']
 };
 const whole = Object.values(rooms).map(keys=>keys[0]);
 const wet=[18,16,17,7,8];
 const floorChange='本轮改为 90° 人字拼。R3 的三行错缝图仅供对照，排版、切边和损耗须重算。';
 const pullChange='本轮柜门取消外露拉手，开启方式及五金孔位待深化。';
 const glassChange='本轮餐厅展示柜中段及抽屉改用黑色饰面，柜门取消外露拉手，待封样。';
 const data=[
  ['P01','家具布置与空间定位图',whole,'核对玄关、客餐厅与卧室通道，结合完成面复尺。','P03 P04 P18'],
  ['P02','原始平面与改造范围核对图',[21,34,10,33],'核对原墙、窗线和少儿房分隔。图中标记仅表示图纸差异，不作拆改依据。','P01 P03 G04'],
  ['P03','隔墙、门洞与完成面定位图',[21,23,13,10,1],'门洞、转角和柜体定位均须扣除饰面构造，核定完成净空。','P01 P14 P15'],
  ['P04','立面方向与节点索引图',whole,'按平面图中的朝向查看各空间立面。点下方图号可直接对照。','E01 E02 E03 E04 E05 E06 E07 E08 E09 E10 E11 E12 E13 E14 E15'],
  ['P05','地面材料、排版与高差图',[34,31,20,2,10,21,18,5],'核对门口交接、干湿区高差及地面分界。','G03 D01 P16 D05',floorChange],
  ['P06','天花造型、标高与风口定位图',[33,29,21,2,13,10],'核对玄关拱顶、客厅边顶和卧室窗帘盒，与机电专业协调完成高度。','P11 P17 D03'],
  ['P07','灯具定位图',[31,21,28,2,10,18],'核对餐桌吊灯和书架灯带位置，结合家具、柜门分缝与天花放样。','P08 P12 D02'],
  ['P08','照明分组与开关图',[21,31,34,2,18],'按入户、公共区和床边控制位置核对开关分组。','P07 P12 P13'],
  ['P09','插座及弱电点位图',[30,22,20,2,13,5],'核对电视设备、台面电器、床头和洗烘设备的电源及弱电点位。','P13 E02 E04 E05'],
  ['P10','给排水点位图',[20,22,5,18,7],'确认岛盆、洗碗机、洁具和洗烘设备位置后，再复核给排水接口。','P13 P16 P18 D04 D06'],
  ['P11','空调风口与检修图',[33,29,2,13,10],'将风口、回风面与检修口叠合，复核拆装滤网所需空间。','P06 P17 D03'],
  ['P12','灯具与控制定位表',[31,28,21,2,10],'对照灯具编号和分组，复核灯心、线光端点及控制位置。','P07 P08'],
  ['P13','电气及给排水定位表',[22,20,5,30,18,7],'按设备位置查找插座、给水及排水点位编号与定位高度。','P09 P10 P18'],
  ['P14','门窗洞口定位图',[21,20,2,10,5,1],'按图面定位门窗边线，再核对开启路径、门套和相邻柜门。','P03 P15 P16'],
  ['P15','门窗表与开启核对',[21,1,20,5,10,2],'左右铰侧均按图面方向描述。先核对门扇转动与柜体、台面和洁具的净距。','P14 P16 E11'],
  ['P16','四卫放大平面与标高协调图',wet,'逐间核对门槛、干湿区高差和地漏位置。套卫可通过相应立面进入全景。','E12 E13 E14 E15 D05 D06'],
  ['P17','天花剖面及弧形放样图',[21,32,33,2,3],'玄关拱顶与帘盒衔接处按实际轨道复核净深，结合风口统一放样。','P06 P11 D03'],
  ['P18','厨房、中岛与洗烘区放大平面',[20,19,23,22,5,6],'核定岛台轮廓、洗碗机侧别及洗烘摆位后，再确定岩板开孔及管线。','E04 E05 E06 D04'],
  ['E01','玄关与电梯厅',[21,32,15,14],'核对换鞋龛、悬柜下口、门扇及厅外饰面交接。','P14 P15 D01',pullChange],
  ['E02','客厅电视墙',[30,26,29,24,22],'核对电视凹位、开放格、岩板台面和西厨交接，预留支架及检修空间。','P09 E03 E04 D02',pullChange],
  ['E03','客厅沙发背柜',[28,34,33,27,24],'对照深色六层开放书柜、木门板及岩板地台。复核柜门开启与沙发靠背间距。','E04 D02 G03',pullChange],
  ['E04','餐厅与中岛',[31,22,23,25,26],'A 西厨餐边柜，B 玻璃展示柜，C、D 中岛。实样确认台面轮廓、拼缝与开孔。','P18 E03 D04',glassChange],
  ['E05','厨房',[20,19,22],'水槽与灶台对应不同柜段。洗碗机侧别在模型与平面间有差异，待定机型后复核。','P18 P10 D04',pullChange],
  ['E06','生活阳台与储物间',[5,6,'doc/s23.webp'],'图中洗烘叠放，平面另示并排布置。复核洗烘柜、清洁池和储物层架净距。','P18 P10 G04',pullChange],
  ['E07','套卧 1 立面展开图',rooms['套卧 1'],'核对双衣柜、窗下书桌及床背饰面，留出窗扇和抽屉开启空间。','P15 D01 D03',pullChange],
  ['E08','套卧 2 立面展开图',rooms['套卧 2'],'核对床头背景、衣柜与学习区。效果图为阶段稿，按现场确认尺寸复核。','P15 D01 D03',pullChange],
  ['E09','少儿房立面展开图',rooms.少儿房,'核对衣柜、书架、床边通道和临窗活动区，复核移门与柜门的交接。','P14 P15 D03',pullChange],
  ['E10','主卧立面展开图',rooms.主卧,'对照床头石纹墙、窗边坐席和衣帽间分隔，核实床头灯与开关位置。','E11 D01 D03'],
  ['E11','主衣帽间立面展开图',rooms.衣帽间,'核对两侧柜门、梳妆台及主卫入口，联审抽屉与门扇的开启范围。','P15 E10 E12',pullChange],
  ['E12','主卫立面展开图',rooms.主卫,'双台盆、镜柜与窗扇应一并校核，重点核对台面收边和淋浴隔断。','P16 D05 D06',pullChange],
  ['E13','公卫立面展开图',rooms.公卫,'对照淋浴窗、镜柜和排水位置，按完成面复核淋浴屏净宽。','P16 D05 D06',pullChange],
  ['E14','套卫 1 立面展开图',[],'套卫 1 未单独出效果图，可进入对应全景核对盆柜与柱侧淋浴屏。','P16 D05 D06',pullChange,4],
  ['E15','套卫 2 立面展开图',[],'套卫 2 未单独出效果图，可进入对应全景核对临窗镜柜及斜角淋浴区。','P16 D05 D06',pullChange,11],
  ['D01','地面交接与踢脚收口',[21,32,34,2,1],'核对木纹饰面与门槛石、踢脚及暗门收口，厚度和留缝按样板复核。','P05 E01 G03',floorChange],
  ['D02','客厅柜体与灯光',[28,30,34,33],'对照电视墙、沙发背柜、层板灯和岩板台基，核对灯线槽与维护空间。','E02 E03 P07',pullChange],
  ['D03','吊顶、帘盒及风口',[2,3,33,29,13,10],'按选用轨道和风口核实预留空间，模型帘槽与双轨示意宽度有差异。','P06 P11 P17 G04'],
  ['D04','岛台与厨房设备',[23,22,25,20,19,31],'确认盆口、龙头、台面边缘和嵌入设备开孔，待实样和厂家深化确认。','P18 E04 E05'],
  ['D05','卫浴防水与淋浴屏',[17,18,7,8],'结合各卫浴间标高复核门槛、淋浴隔断与墙地防水交接。','P16 E12 E13 E14 E15'],
  ['D06','洗手台、镜柜与管根',[16,18,8,7],'复核岩板台面、壁挂柜背衬、检修路径及穿管位置。','P16 E12 E13 E14 E15'],
  ['G02','室内装修设计与施工说明',[],'按图册说明核对现场条件、施工边界及签认程序。','G03 G04'],
  ['G03','材料规格、数量复核及饰面表',[21,34,22,18,5],'区分墙地砖和同名岩板，按实际铺设范围与损耗复核用量。','P05 D01 D04 D06',floorChange],
  ['G04','设计差异与现场会审记录',[23,20,5,10,2],'会审记录列出待核事项。现场记录与签字栏尚未填写。','P15 P17 P18 G03'],
  ['G05','空间效果与施工界面对照',[21,30,28,31,13,2,20,5],'八组效果图对应主要柜体、岩板与灯光交接界面。','E01 E02 E03 E04 E07 E10 E05 E06']
 ];
 const index=new Map();
 const records=data.map(([id,title,keys,note,links,revision,point])=>{
  const record={id,title,note,revision,point,kind:id[0],photos:keys.map(photo),refs:links.split(' '),
   src:'sheets/'+id+'.webp',small:'sheets/t'+id+'.webp'};
  index.set(id,record);return record
 });
 const byID=id=>index.get(String(id).toUpperCase().replace('-',''));
 const photoItems=d=>d.photos.map(src=>angles.find(a=>a.src===src)).filter(Boolean);
 const bySrc=new Map(records.map(d=>[d.src,d]));
 const priority='EDPG';
 const asLight=d=>({src:d.src,title:d.id+' · '+d.title,sub:d.kind==='D'?'R3 会审版 · 节点示意':'R3 会审版'});
 const normalized=s=>String(s).replace(/[\s\-·]/g,'').toLowerCase();
 const photoDeck={
  5:21,6:32,7:30,8:33,9:28,10:29,11:34,12:31,13:23,14:22,15:13,16:12,17:'r99',18:10,19:2,20:1,21:18,22:20,23:'doc/s23.webp',24:5,25:15
 };
 Object.assign(window,{
  DRAWINGS:records,
  drawingsForPhoto(src){
   if(src==='doc/plan.webp')return ['P01','P03','P04'];
   const page=/^doc\/s(\d+)\.webp$/.exec(src);
   if(page && photoDeck[+page[1]])src=photo(photoDeck[+page[1]]);
   return records.filter(d=>d.photos.includes(src))
    .sort((a,b)=>priority.indexOf(a.kind)-priority.indexOf(b.kind)).map(d=>d.id)
  },
  openDrawing(id){
   const d=byID(id);if(!d)return notice('该图号未收录');
   if(play)stopPlay();
   returnList=null;
   show([asLight(d)])
  },
  openDrawingsForPhoto(src){
   const ids=window.drawingsForPhoto(src);
   if(!ids.length)return notice('当前视角暂无关联图纸');
   if(play)stopPlay();
   returnList=light.open&&lightList[lightAt]?.src===src?{list:lightList,at:lightAt}:null;
   show(ids.map(id=>asLight(byID(id))))
  },
  decorateDrawingView(item){
   // The same zoom dialog serves the drawings, gallery, and cabinets.
   const d=bySrc.get(item.src);
   $('.drawing-message',light)?.remove();
   light.classList.toggle('reading-sheet',!!d);
   if(!d){returnList=null;return}
   const bar=$('.viewer-foot',light),actions=$('.extra',bar);
   const photos=photoItems(d);
   if(returnList||photos.length||d.point){
    const action=document.createElement('button');
    action.className='drawing-exit';
    action.textContent=returnList?'返回原图':photos.length?'效果图':'全景漫游';
    action.onclick=()=>{
     if(play)stopPlay();
     if(returnList){
      const back=returnList;
      returnList=null;show(back.list,back.at)
     }else if(photos.length)show(photos);
     else if(d.point){light.close();if(sheet.open)sheet.close();toRoom(d.point)}
    };
    actions.replaceChildren(action)
   }
   if(d.revision){
    const note=document.createElement('div');
    note.className='drawing-message';note.textContent=d.revision;
    light.append(note)
   }
  },
  drawingsPage
 });
 let returnList=null;
 light.addEventListener('close',()=>{
  if(light.open)return;
  returnList=null;light.classList.remove('reading-sheet')
 });

 let selected='P01',kind='all',query='',shown=[],view=-1;
 function drawingsPage(){
  const root=document.createElement('section');root.className='wrap drawing-book';
  const chapters={all:'全部',...groups};
  root.innerHTML=wrap('Construction drawings','施工图','<span class="dw-edition">R3 会审版 <i></i> '+records.length+' 张</span>')+
   '<div class="dw-tools"><div class="tabs" role="group" aria-label="图纸类型">'+Object.entries(chapters).map(([key,label])=>
    '<button data-kind="'+key+'">'+label+'<small>'+String(key==='all'?records.length:records.filter(d=>d.kind===key).length).padStart(2,'0')+'</small></button>').join('')+
   '</div><label class="dw-query">'+icon('search')+'<input type="search" aria-label="搜索图号、空间或做法" placeholder="搜索图号、空间或做法" value="'+escapeText(query)+'"></label></div>'+
   '<div class="dw-layout"><article class="dw-preview"></article><aside aria-label="施工图目录"><div class="dw-listing"></div></aside></div>'+
   '<p class="dw-footer">摘自 R3 会审图册，已略去封面、目录及项目图签。图纸以标注尺寸为准，节点大样为示意，施工前须复尺并签认。</p>';
  main.replaceChildren(root);
  const input=$('input',root);
  input.oninput=()=>{query=input.value;refresh()};
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {kind:type,target,ref,look,browse,step,start}=b.dataset;
   if(type!==undefined){
    kind=type;refresh();scrollThumb(b);return
   }
   if(start!==undefined){
    kind='all';input.value=query='';refresh();input.focus({preventScroll:true});return
   }
   if(ref){
    kind=byID(ref).kind;input.value=query='';selected=ref;refresh();
    scrollThumb($('.dw-tools .selected',root));toPreview();return
   }
   if(target||step){
    selected=target||shown[mod(shown.findIndex(d=>d.id===selected)+Number(step),shown.length)].id;
    view=-1;drawPreview();markActive(!target);if(target)toPreview();
    else $('.dw-preview [data-step="'+step+'"]')?.focus({preventScroll:true});
    return
   }
   if(look!==undefined){
    const rail=$('.dw-film'),offset=rail.scrollLeft;
    view=Number(look);drawPreview();
    const active=$('.dw-film [aria-pressed=true]');
    $('.dw-film').scrollLeft=offset;
    active.focus({preventScroll:true});scrollThumb(active);return
   }
   if(browse!==undefined){
    if(play)stopPlay();
    returnList=null;
    if(view>=0)show(photoItems(byID(selected)),view);
    else show(shown.map(asLight),shown.findIndex(d=>d.id===selected));
   }
  };
  refresh();scrollThumb($('.dw-tools .selected',root),true)
 }
 function toPreview(){
  const el=$('.dw-preview'),top=el.getBoundingClientRect().top-$('header').offsetHeight-15;
  if(top<-8)window.scrollBy({top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 function markActive(center){
  const list=$('.dw-listing');
  $$('button',list).forEach(b=>{
   if(b.dataset.target===selected)b.setAttribute('aria-current','true');
   else b.removeAttribute('aria-current')
  });
  const current=$('[aria-current]',list);
  if(!current||!center)return;
  // Only move the local scroll area, never the surrounding page.
  const box=list.getBoundingClientRect(),bounds=current.getBoundingClientRect();
  if(bounds.top<box.top||bounds.bottom>box.bottom)list.scrollTop+=bounds.top-box.top-(box.height-bounds.height)/2
 }
 function refresh(){
  const q=normalized(query);
  shown=records.filter(d=>(kind==='all'||d.kind===kind)&&
   normalized([d.id,groups[d.kind],d.title,d.note,d.revision,...photoItems(d).map(a=>a.name)].join(' ')).includes(q));
  $$('.dw-tools [data-kind]').forEach(b=>{
   const active=b.dataset.kind===kind;
   b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active)
  });
  const list=$('.dw-listing');
  $('.dw-layout').classList.toggle('is-empty',!shown.length);
  list.innerHTML=shown.map(d=>'<button data-target="'+d.id+'"><img src="'+resource(d.small)+'" loading="lazy" alt=""><span><small>'+d.id+'　/　'+groups[d.kind]+'</small>'+d.title+'</span>'+icon('next')+'</button>').join('');
  if(!shown.length){
   $('.dw-preview').innerHTML='<div class="dw-empty" role="status">当前分类下没有匹配图纸。<button data-start class="link">查看全部</button></div>';
   return
  }
  if(!shown.some(d=>d.id===selected))selected=shown[0].id;
  view=-1;markActive(true);drawPreview()
 }
 function drawPreview(){
  const d=byID(selected),photos=photoItems(d),projected=photos[view];
  const frame=projected||d;
  const caption='放大'+(projected?'效果图':'图纸')+' · '+frame.title;
  const arrows=shown.length<2?'':'<div class="dw-arrows"><button data-step="-1" aria-label="上一张图纸">'+icon('prev')+'</button>'+
   '<span>'+pad(shown.indexOf(d)+1)+' / '+pad(shown.length)+'</span>'+
   '<button data-step="1" aria-label="下一张图纸">'+icon('next')+'</button></div>';
  const compare=photos.length?'<div class="dw-film" aria-label="图纸与效果图对照" role="group">'+
   '<button data-look="-1" aria-pressed="'+(view<0)+'" aria-label="切回图纸"><img src="'+resource(d.small)+'" alt=""><span>'+d.id+'</span></button>'+
   photos.map((a,i)=>'<button data-look="'+i+'" aria-pressed="'+(view===i)+'" aria-label="对照效果图 · '+a.title+'"><img src="'+resource(photoSmall(a.key))+'" alt=""><span>'+a.name+'</span></button>').join('')+'</div>':'';
  $('.dw-preview').innerHTML='<div class="dw-label"><h3 aria-live="polite"><span>'+d.id+'</span>'+d.title+'</h3>'+arrows+'</div>'+
   '<button class="dw-sheet '+(projected?'dw-photo':'')+'" data-browse aria-label="'+caption+'"><img src="'+resource(frame.src)+'" alt="'+frame.title+'"></button>'+
   '<div class="dw-meta"><span>'+(projected?projected.title:photos.length?'选择下方图片对照效果图':d.point?'未单独出效果图':'施工与会审说明')+'</span>'+
   (d.point?textbtn('room:'+d.point,'进入套卫全景','panorama','dw-pan'):'')+
   '<button data-browse>'+icon('full')+(projected?'放大效果图':'放大图纸')+'</button></div>'+compare+
   (d.revision?'<div class="dw-review"><strong>本轮调整</strong>'+d.revision+'</div>':'')+
   '<p class="dw-note">'+d.note+'</p><div class="dw-related">关联图纸'+
   d.refs.map(id=>'<button data-ref="'+id+'" title="'+byID(id).title+'">'+id+'</button>').join('')+'</div>'
 }
})();
