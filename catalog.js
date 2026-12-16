'use strict';
const catalogState={furniture:{},material:{}};
let catalogItems=[],matches=[],selection=0;
const isFurn=()=>route==='furniture';
function itemImage(i){return 'details/'+(isFurn()?'f'+i:'m'+(catalogItems[i].baseIndex??i))+'.webp'}
function sourceName(item){
 if(item.cabinet)return 'R3 会审图 '+item.cabinet.sheet+' · '+item.cabinet.view;
 if(item.model)return '选型记录';
 if(!isFurn())return '图像识别 · 选型待定';
 if(item.img.startsWith('p/'))return '全景图';
 if(item.img.startsWith('doc/'))return '方案册';
 return item.img.startsWith('data/')?'阶段效果图':'0805 效果图'
}
function catalog(){
 const furn=isFurn(),s=catalogState[route];
 catalogItems=furn?window.FURNITURE:window.cabinetCatalog(window.FINISHES);
 const types=Array.from(new Set(catalogItems.map(i=>i.type))),rooms=Array.from(new Set(catalogItems.map(i=>i.room)));
 const filters='<div class="filters"><label class="search">'+icon('search')+'<input id="query" type="search" value="'+escapeText(s.q||'')+'" placeholder="'+(furn?'搜索单品、材质或空间':'搜索主材或型号')+'" aria-label="搜索清单"></label>'+
 (furn?'<select id="area" aria-label="按空间筛选"><option value="">全屋空间</option>'+rooms.map(r=>'<option '+(s.area===r?'selected':'')+'>'+r+'</option>').join('')+'</select>':'')+
 '<div class="layoutSwitch">'+btn('layout:grid','图片浏览','grid','plain')+btn('layout:list','清单浏览','list','plain')+'</div></div>';
 main.innerHTML='<div class="wrap collection">'+wrap(furn?'Furniture & styling':'Materials & finishes',sections[route],'<div class="catTools">'+textbtn('export','导出清单','download','link')+'</div>')+
 '<div class="catNote">'+(furn?'单品图为按方案重绘的选型示意，点开可对照原场景。':'部分主材根据效果图识别，颜色与做法以封样为准。')+'</div>'+
 choices(['全部',...types],s.type||0,'cat','tabs categories')+
 '<div class="filterLine">'+filters+'<div class="hits" aria-live="polite"></div></div><div id="results"></div></div>';
 $('#query').oninput=e=>{s.q=e.target.value;populateCatalog()};
 if(furn)$('#area').onchange=e=>{s.area=e.target.value;populateCatalog()};
 populateCatalog();scrollThumb($('.categories .selected'),true)
}
function toggleCatalog(index){
 const s=catalogState[route];s.type=index;
 $$('.categories button').forEach((t,i)=>{t.classList.toggle('selected',index===i);t.setAttribute('aria-pressed',index===i)});
 if($('.categories').getBoundingClientRect().top<=$('header').offsetHeight+1)window.scrollTo(0,0);
 scrollThumb($('.categories .selected'));populateCatalog()
}
function populateCatalog(){
 const s=catalogState[route],q=(s.q||'').trim().toLowerCase(),list=s.layout==='list';
 const types=[...new Set(catalogItems.map(i=>i.type))];
 matches=catalogItems.map((it,i)=>i).filter(i=>{
  let it=catalogItems[i];
  return (!s.type||it.type===types[s.type-1])&&(!s.area||s.area===it.room)&&[it.id,it.name,it.spec,it.type,it.room,it.model,it.size].join(' ').toLowerCase().includes(q)
 });
 $('.hits').innerHTML=(q||s.type||s.area?textbtn('clearCat','清除筛选','close','plain'):'')+'<span>'+matches.length+' / '+catalogItems.length+' 项</span>';
 $$('.layoutSwitch button').forEach((t,i)=>{t.classList.toggle('active',Boolean(i)===list);t.setAttribute('aria-pressed',Boolean(i)===list)});
 if(!matches.length){$('#results').innerHTML='<div class="none">'+(isFurn()?'没有符合条件的家具软装。':'没有符合条件的主材。')+textbtn('clearCat','查看全部','','link')+'</div>';return}
 $('#results').innerHTML='<div class="'+(list?'itemList':'itemGrid')+'">'+matches.map((i,n)=>{
  const it=catalogItems[i];
  const media=isFurn()?productView(i,it.name):it.cabinet?window.cabinetCard(it):'<img src="'+resource(itemImage(i))+'" alt="" loading="lazy">';
  return '<button data-do="inspect:'+n+'" class="item"><figure>'+media+'</figure>'+
  '<div class="pieceName"><span>'+it.name+'</span><small>'+(it.cabinet?it.room:(isFurn()?it.room:it.type)+'　/　'+(isFurn()?it.type:it.model||'意向'))+'</small></div>'+
  (list?'<div class="pieceSpec">'+(isFurn()?it.spec:it.room+(it.size?' · '+it.size+' mm':''))+'</div>':'')+
  '<div class="pieceQty">'+(isFurn()?it.qty:list?it.qty||'待选型':'')+'</div>'+icon('add')+'</button>'
 }).join('')+'</div>'
}
function itemDetails(n){
 selection=mod(n,matches.length);
 const i=matches[selection],it=catalogItems[i],furn=isFurn();
 if(it.cabinet)return window.cabinetDetails(it,selection,matches.length);
 const specs=furn?[['所在空间',it.room],['图中数量',it.qty]]:[['使用位置',it.room],['产品型号',it.model?'三协 · '+it.model:'待选型'],['规格',it.size?it.size+' mm':''],['方案用量',it.qty]];
 const context='<button class="inSitu" data-do="itemScene" aria-label="查看完整空间"><img alt="'+it.name+' · 场景局部" src="'+resource(itemImage(i))+'">'+icon('full')+'</button>';
 const visual=furn?'<div class="productStudio"><div class="productStill">'+productView(i,it.name)+'</div><div class="productContext" hidden>'+context+'</div>'+
  choices(['单品示意','场景局部'],0,'pieceShot','switch productSwitch')+'</div>':context;
 popup('<div class="pieceDialog"><div class="pieceVisual">'+visual+'</div>'+
 '<div class="pieceText"><div class="eyebrow">'+it.type+'　/　'+sourceName(it)+'</div><h2>'+it.name+'</h2><p class="text">'+it.spec+'</p>'+
 specs.filter(v=>v[1]).map(([k,v])=>'<div class="detail-row"><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+
 '<div class="actions">'+textbtn('itemScene','查看所在空间','photo','btn solid')+(it.samples?.length?textbtn('itemSwatch','实物与样板','layers'):'')+'</div>'+
 '<div class="turn">'+btn('pieceBack','上一项','prev')+'<span>'+pad(selection+1)+' / '+pad(matches.length)+'</span>'+btn('pieceNext','下一项','next')+'</div></div></div>')
}
function originalImage(){
 const it=catalogItems[matches[selection]],a=angles.find(x=>x.src===it.img);
 show([{src:it.img,title:it.name,sub:it.room,point:a?.point||0}])
}
function exportList(){
 if(!matches.length)return notice('当前筛选没有项目');
 const rows=[isFurn()?['单品','类别','空间','图中数量','外观识别','图像来源','图片路径']:['主材','类别','使用位置','材质说明','型号或柜号','规格 mm','用量','依据','图片路径']];
 for(let i of matches){
  const a=catalogItems[i];
  rows.push(isFurn()?[a.name,a.type,a.room,a.qty,a.spec,sourceName(a),a.img]:[a.name,a.type,a.room,a.spec,a.cabinet?a.id:a.model||'待选型',a.size,a.qty,sourceName(a),a.img])
 }
 const csv=rows.map(row=>row.map(x=>'"'+String(x||'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a'); link.download='素雅海派_'+sections[route]+'_'+matches.length+'项.csv';link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),8000)
}
const catalogEvents={
 cat:n=>toggleCatalog(+n),layout:t=>{catalogState[route].layout=t;populateCatalog()},
 clearCat:()=>{catalogState[route]={layout:catalogState[route].layout};catalog()},inspect:n=>itemDetails(+n),
 pieceShot:n=>{
  $('.productStill',sheet).hidden=+n===1;
  $('.productContext',sheet).hidden=+n===0;
  $$('.productSwitch button',sheet).forEach((el,i)=>{el.classList.toggle('selected',+n===i);el.setAttribute('aria-pressed',+n===i)})
 },
 itemScene:originalImage,itemSwatch:()=>show(catalogItems[matches[selection]].samples.map(n=>sampleList.find(x=>x.src==='tiles/'+n+'.webp'))),
 export:exportList,pieceBack:()=>itemDetails(selection-1),pieceNext:()=>itemDetails(selection+1)
};
document.addEventListener('keydown',e=>{if(sheet.open&&!light.open&&$('.pieceDialog')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();itemDetails(selection+(e.key==='ArrowLeft'?-1:1))}});

