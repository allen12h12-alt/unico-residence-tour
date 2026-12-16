'use strict';
// R3 review quantities. Prices are editable demonstration inputs, never source quotations.
const residenceBudget=(()=>{
 const key='unico:residence:v6:cost:20261215';
 const rooms={'玄关':'E01','电梯厅':'E01','客厅':'E02','餐厅':'E04','西厨':'E04','厨房':'E05','储物间':'E06','生活阳台':'E06','套卧 1':'E07','套卧 2':'E08','少儿房':'E09','主卧':'E10','衣帽间':'E11','主卫':'E12','公卫':'E13','套卫 1':'E14','套卫 2':'E15','过道':'P01'};
 function roomName(value){
  const s=String(value||'综合').replace(/\s/g,'');
  return ({'中岛西厨':'西厨','中厨':'厨房','主衣帽间':'衣帽间','套卫1':'套卫 1','套卫2':'套卫 2','套卧1':'套卧 1','套卧2':'套卧 2','儿童房':'少儿房'})[s]||s
 }
 const readQty=value=>{const match=String(value||'').match(/^(\d+(?:\.\d+)?)\s*(\S+)$/);return match?[+match[1],match[2]]:[null,'项']};
 const scope='多空间',overall='全屋';
 // One order for the ledger, stage totals, filters and CSV. Match individual
 // exceptions before whole trades. Keep the source IDs for saved edits.
 const stages=[
  ['拆除',['PRE2']],
  ['清运',['PRE1']],
  ['砌墙',['PRE3']],
  ['水电布置',['PL1','给排水','EL1','强弱电','HV1','X01','X02','X03','X04','Y01']],
  ['泥水抹灰',['PAV8']],
  ['防水',['PAV6']],
  ['瓷砖铺贴',['砖石主材','泥作铺贴']],
  ['木工天花',['PRE8','PRE4','PRE5','空调通风']],
  ['扇灰油漆',['PRE6']],
  ['柜体',['PRE7','定制柜体','ST01','ST02','PAV5']],
  ['门窗',['门窗隔断']],
  ['配套安装',['照明','厨卫设备']],
  ['家具软装',['家具软装']],
  ['其他费用',['其他费用']]
 ].map(([name,keys],index)=>({
  name,keys,index,value:'stage:'+index,no:name==='其他费用'?'附':pad(index+1)
 }));
 const order=new Map(stages.flatMap(stage=>stage.keys.map((key,rank)=>[key,{stage,rank}])));
 const stageTitle=s=>s.no+' '+s.name;
 function sequence(items){
  for(const item of items){
   const assignment=order.get(item.id)||order.get(item.trade);
   if(!assignment)throw Error('缺少施工工序 '+item.id);
   Object.assign(item,assignment)
  }
  return items.sort((a,b)=>a.stage.index-b.stage.index||a.rank-b.rank)
 }
 function build(){
  const rows=[];
  function add(id,trade,room,name,qty,unit,rate,ref,note){
   rows.push({id,trade,room:roomName(room),name,qty,unit,rate,ref,note})
  }
  const finish=window.FINISHES||[];
  const stone='砖石主材',surf='泥作铺贴',base='基础与涂饰',join='定制柜体',lightTrade='照明',power='强弱电',pipe='给排水';
  const paving='G03 分区投影，含部分柜下、过口及构造占位。仅计地面铺贴工辅费，净量待现场修正。';
  const tileData=[
   ['F01','松香木纹砖','SN-212SMMJ38',190,1200,198,791.67,168,'客餐厅、房间与厨房。原表片数与 198 mm 宽不符，核实是否按 200 mm 计。V6 示意为 90° 人字拼，原 P05 为错缝试排，材料与损耗待重新签样。'],
   ['F02','莫奈花园装饰砖','SN-BNT918208',22,1800,900,13.58,238,'入户地面与卫浴装饰墙合计，核实装饰墙分界。'],
   ['F03','纳莱浅咖瓷砖','SN-612JSR0943',186,1200,600,258.33,138,'厨房墙面、四卫及生活阳台墙地合计，墙砖与地砖分开核样。']
  ];
  for(const [id,name,model,qty,w,h,src,price,note] of tileData){
   const spec=finish.find(d=>d.model===model);
   const count=Math.ceil(qty*1e6/w/h/2)*2;
   add(id,stone,scope,spec?.name||name,qty,'㎡',price,'G03',model+' · '+w+' × '+h+' mm。原表 '+qty+' ㎡ 已含损耗，原列 '+src+' 片，按名义面积向上取双数为 '+count+' 片。'+note);
   rows.at(-1).tile=[w,h]
  }
  add('ST01',stone,scope,'莫奈花园岩板',6,'片',3800,'G03','SN-163212DW111L · 1600 × 3200 mm。原表暂列 6 片，用于餐边柜、中岛、电视及沙发背柜。仅含板材，按加工排版调整。');
  add('ST02',stone,scope,'猫眼绿岩板',4,'片',2800,'G03','MN-12279183 · 1200 × 2700 mm。四卫台面用料暂列 4 片。另核双盆、转角、挡水条及套裁余料。');
  for(const r of rows)r.scene=finish.find(it=>it.model&&r.note.startsWith(it.model+' '))?.img;
  add('PAV1',surf,scope,'人字拼地面铺贴',164.97,'㎡',118,'P05',paving+' V6 改为 90° 人字拼，须重排铺贴线。');
  add('PAV2',surf,'玄关','玄关大板铺贴',6.65,'㎡',155,'D01',paving+' F02 按入户中心排版。');
  add('PAV3',surf,scope,'四卫及阳台地砖铺贴',25.33,'㎡',95,'P05',paving+' F03 湿区高差另核 P16。');
  add('PAV4',surf,scope,'厨卫与阳台墙砖铺贴',null,'㎡',105,'G03','按 E05、E06、E12 至 E15 各墙展开面积扣除洞口。原表含损耗及地面，无法直接拆出墙面净量。');
  add('PAV5',surf,scope,'岩板加工及安装',null,'项',null,'D04','按 ST01、ST02 加工单合计，含切割、开孔、磨边及拼缝。不可再计入定制柜综合价。');
  add('PAV6',surf,scope,'湿区防水及试水',null,'㎡',88,'D05','待核地面净量、墙面上翻及管根处理范围，不能用采购砖量替代。');
  add('PAV7',surf,scope,'门槛石与踢脚收口',null,'m',null,'D01','门套开口及墙板压边待核，按实测收口长度计。');
  add('PAV8',surf,overall,'地面找平与基层修补',null,'㎡',45,'P05','先复核原基层与湿区降差，按实际需施工区域计。');
  add('PRE1',base,overall,'现场保护、清运与保洁',1,'项',8500,'G02','按全屋暂列一项，确认物业、成品保护和垃圾清运范围。');
  add('PRE2',base,overall,'拆除工程',null,'㎡',null,'P02','未附经核准的拆除清单。图示差异不计为实际拆除量。');
  add('PRE3',base,overall,'新增隔墙与洞口调整',null,'㎡',null,'P03','按批准的隔墙材质、长度与完成高度计量，扣除门窗洞口。');
  add('PRE4',base,scope,'吊顶基层及面层',null,'㎡',198,'P06','客餐厅外框 5513 × 8298 mm，四卧、卫浴及其他分区另核。平顶按净投影，弧面增量另列。');
  add('PRE5',base,scope,'拱顶与弧形边增量',null,'m',null,'P17','玄关、走道、客厅窗前拱顶及卧室弧面，待核曲线与展开长度。');
  add('PRE6',base,overall,'墙顶腻子与暖白涂饰',null,'㎡',62,'G03','PT01 按实际展开面积。扣除柜体、护墙板、墙砖及洞口，腻子和涂料合计。');
  add('PRE7',base,scope,'独立木饰面及床背墙',null,'㎡',null,'E10','见 E01–E03、E07–E10。只计独立护墙，柜体覆面随柜报价。主卧石纹背板约 2800 × 996 mm，另核材料。');
  add('PRE8',base,scope,'设备与柜体基层加固',null,'处',null,'D02','按实测墙体、壁挂设备和柜体连接要求确认，避免与柜体安装费重复。');
  const openings=[
   ['玄关','入户子母门',1299,2300,null,'原门保留或更换待核。'],
   ['储物间','双扇移门',1450,2435,3200,'按门组外包复核。'],
   ['套卧 1','平开房门',901,2430,3200,'右铰。'],
   ['套卫 1','卫浴门',799,2430,2600,'右铰，核转角柜。'],
   ['厨房','三轨联动移门',3051,2430,6800,'含固定段 763 mm，活动段 2288 mm。'],
   ['生活阳台','双扇移门',1749,2430,3850,'核滑轨与门口高差。'],
   ['公卫','卫浴门',801,2430,2600,'左铰，核过道饰面。'],
   ['套卧 2','平开房门',901,2430,3200,'左铰，核柜门。'],
   ['套卫 2','卫浴门',800,2430,2600,'右铰，核淋浴隔断。'],
   ['少儿房','平开房门',900,2430,3200,'右铰，注意柜门避让。'],
   ['少儿房','活动区双扇移门',1500,2500,3550,'平面边界约 1600 mm，模型门框 1500 mm。'],
   ['主卧','平开房门',900,2430,3200,'左铰，核衣帽间净宽。'],
   ['主卫','卫浴门',800,2430,2600,'向衣帽间开启。']
  ];
  openings.forEach(([room,name,w,h,rate,extra],i)=>add('M'+pad(i+1),'门窗隔断',room,name,1,'樘',rate,'P15','宽 '+w+' mm，顶标高 '+h+' mm。'+extra+' 按一套门组计，含门套、五金及安装。'));
  const windows=[
   ['厨房',1999,1400],['生活阳台',3501,1000],['公卫',700,1200],['套卫 2',1000,1200],['套卧 2',2800,2400],
   ['主卫',1399,1400],['衣帽间',799,1400],['主卧',3779,2400,'右侧'],['主卧',4880,2400,'下侧'],
   ['少儿房',2999,2400],['客厅',6249,2400,'下侧'],['客厅',1651,2400,'左侧'],['套卧 1',2698,2400],['套卫 1',800,1400]
  ];
  windows.forEach(([room,w,h,side],i)=>{
   const kind=i===1?'阳台低栏':(side||'')+'外窗';
   const note=i===1?'图示仅为低栏，不据此计封窗。':side?'转角相邻两段须扣除共柱。':'按型材外包络复尺。';
   add('W'+pad(i+1),'门窗隔断',room,kind+' · 原状核对',1,'段',null,'P15','原图宽 '+w+' mm，高 '+h+' mm。'+note+' 仅在改造时按段录入总价，确认原状保留可填 0。')
  });
  add('EXT2','门窗隔断','餐厅','透光格栅隔断',1,'组',null,'E04','餐区与西厨分隔。若由柜厂整体报价须扣除。');
  const bath=['套卫 1','套卫 2','公卫','主卫'];
  bath.forEach((room,i)=>add('GL'+(i+1),'门窗隔断',room,'淋浴玻璃及五金',1,'组',i===3?4200:2350,'P16','按每卫一组含安装，玻璃尺寸、开启与转角以贴砖后的净尺寸为准。'));
  const units=window.CABINETS||[];
  units.forEach((it,i)=>{
   if(it.excludeCost)return;
   const room=roomName(it.room),[qty,unit]=readQty(it.qty);
   const rate=/镜柜|吊柜|层架|置物|层板|洞洞板|开放格/.test(it.name)?2400:/台盆|浴室|梳妆|书桌|台面|洗手|矮柜/.test(it.name)?3800:/衣柜|高柜|衣帽|通高|背景|背柜/.test(it.name)?8500:5200;
   const ref=it.cabinet?.sheet||rooms[room]||'G03';
   add(it.id||'CAB'+pad(i+1),join,room,it.name,qty,unit,it.pendingApproval?null:rate,ref,(it.pendingApproval?'公共区域未签认，暂不计价。':'')+(it.size?'参考尺寸（mm） '+it.size+'。':'')+(it.spec||'')+'按定制柜清单分组，示例含柜身、柜门、五金与安装，不含岩板和照明。按厂家拆单与分项报价复核。');
   rows.at(-1).scene=it.img
  });
  const drops=[
   ['A1','玄关','D',3,0,'入户'],['A2','玄关','L',1,1850,'换鞋龛'],['A3','储物间','D',1,0,'储物'],['A4','过道','D',7,0,'通道'],
   ['B1','客厅','T',4,4170,'电视侧'],['B2','客厅','T',4,4170,'沙发侧'],['B3','客厅','L',1,4810,'窗边槽'],['B4','客厅','L',1,2220,'展示柜'],
   ['C1','西厨','T',3,2290,'中岛'],['C2','餐厅','P',2,0,'餐桌'],['C3','餐厅','T',3,2260,'餐边柜'],['C4','西厨','L',1,1480,'西厨柜'],
   ['D1','厨房','D',3,0,'中厨'],['D2','厨房','L',1,1230,'灶台侧'],['D3','生活阳台','D',3,0,'阳台'],
   ['E1','套卧 1','D',2,0,'睡眠区'],['E2','套卧 1','W',2,0,'床头'],['E3','套卧 1','D',2,0,'书桌'],['E4','套卧 1','D',2,0,'衣帽区'],
   ['F1','套卧 2','D',3,0,'睡眠区'],['F2','套卧 2','W',2,0,'床头'],['F3','套卧 2','D',2,0,'书桌'],['F4','套卧 2','D',2,0,'衣帽区'],
   ['G1','少儿房','D',2,0,'少儿房'],['G2','少儿房','D',2,0,'活动区'],['G3','少儿房','D',2,0,'衣帽区'],
   ['H1','主卧','D',4,0,'主卧'],['H2','主卧','W',2,0,'床头'],['H3','主卧','L',1,4180,'窗槽'],['H4','衣帽间','D',3,0,'主衣帽间'],
   ['J1','主卫','M',2,0,'主卫'],['J2','主卫','L',1,1700,'镜前'],['K1','公卫','M',2,0,'公卫'],['K2','公卫','L',1,680,'镜前'],
   ['L1','套卫 1','M',2,0,'卫浴'],['L2','套卫 1','L',1,650,'镜前'],['M1','套卫 2','M',2,0,'卫浴'],['M2','套卫 2','L',1,660,'镜前']
  ];
  const lamps={D:['点光源',150],L:['线性照明',125],T:['轨道射灯',280],W:['壁灯',480],P:['吊灯',1450],M:['卫浴顶灯',210]};
  for(const [id,room,type,count,len,name] of drops){
   const [kind,rate]=lamps[type];
   add(id,lightTrade,room,name+' · '+kind,type==='L'?len/1000:count,type==='L'?'m':'盏',rate,'P12',
    (type==='L'?'发光段轴长 '+len+' mm，驱动及安装计入单价，柜内层数另核。':'按图示 '+count+' 盏计，灯具含安装。')+'配线及控制面板另计。');
   if(type==='T')add(id+'-T',lightTrade,room,name+' · 灯轨',len/1000,'m',145,'P12','按轨道轴长 '+len+' mm，另核端头及进线件，灯头另计。')
  }
  const switches=['玄关','储物间','客厅','西厨','厨房','生活阳台','过道','套卧 1','套卧 1','套卧 2','套卧 2','少儿房','少儿房','主卧','主卧','主卫','公卫','套卫 1','套卫 2'];
  function grouped(src,trade,label,rate,ref,note){
   const groups=new Map();
   src.forEach(([room,place],idx)=>{
    const code=label[0]+pad(idx+1);
    const list=groups.get(room)||[];
    list.push([code,place]);groups.set(room,list)
   });
   for(const [room,items] of groups){
    const codes=items.map(i=>i[0]).join('、');
    add(ref+'-'+items[0][0],trade,room,label.slice(1),items.length,'点',rate,ref,codes+' · '+items.map(i=>i[1]).join('、')+'。'+note)
   }
  }
  grouped(switches.map((room,i)=>[room,['入户','门控','客厅','西厨','中厨','阳台','过道','入口','床侧','入口','床侧','入口','床侧','入口','床侧','主卫外','公卫外','套卫外','套卫外'][i]]),power,'S控制面板预留',145,'P12','按开关位置计，含面板与安装，控制键数和线缆另核。');
  grouped([['玄关','清洁'],['储物间','充电'],['客厅','沙发侧'],['客厅','电视下柜'],['西厨','小电'],['西厨','小电'],['餐厅','餐边预留'],['厨房','小电'],['厨房','小电'],['套卧 1','床侧'],['套卧 1','床侧'],['套卧 1','桌侧'],['套卧 2','床侧'],['套卧 2','床侧'],['套卧 2','桌侧'],['少儿房','床侧'],['少儿房','活动区'],['主卧','床侧'],['主卧','床侧'],['主卧','落地灯'],['衣帽间','梳妆台'],['过道','清洁']],power,'U常用插座',120,'P13','按功能点计，面板及安装，不含管线。');
  grouped([['客厅','电视'],['厨房','冰箱'],['厨房','洗碗机'],['厨房','油烟机'],['西厨','电器'],['餐厅','蒸烤'],['生活阳台','洗烘双机'],['厨房','净水'],['西厨','中岛'],['西厨','扫地机']],power,'Q设备用电',185,'P13','按功能点计，Q07 示意一处，双机分设两组，单价需相应调整。设备与管线另计。');
  grouped([['客厅','电视网络'],['套卧 1','书桌'],['套卧 2','书桌'],['少儿房','书柜'],['客厅','无线'],['过道','卧区无线'],['主卧','预留'],['玄关','对讲']],power,'N弱电末端',165,'P13','按末端定位，面板与安装。网络设备、线缆另计。');
  grouped([['客厅','客厅帘'],['套卧 1','窗帘'],['套卧 2','窗帘'],['少儿房','窗帘'],['主卧','下帘'],['主卧','侧帘']],power,'R窗帘电源',130,'P13','计电源末端。轨道、电机与线路另核。');
  add('EL1',power,overall,'强弱电布管、穿线与配电',null,'项',null,'P09','按专业配电图、路由及设备表复核，末端面板不重复计入。');
  grouped([['厨房','水槽'],['西厨','岛台水槽'],['生活阳台','洗衣池'],['套卫 1','台盆'],['套卫 2','台盆'],['公卫','台盆'],['主卫','第一盆'],['主卫','第二盆']],pipe,'B盆槽冷热及排水',350,'P13','按功能点计接口与安装，不含洁具、主支管。中岛排水路径待会签。');
  const fixture=(text,rate,note)=>grouped(bath.map(r=>[r,r]),pipe,text,rate,'P13',note);
  fixture('C便器给排水',320,'按一处冷水与排污接口计，洁具另计。');
  fixture('H淋浴冷热水',260,'按冷热水接口组计，花洒、管线另计。');
  grouped([...bath,'生活阳台'].map(r=>[r,r]),pipe,'F地漏排水口',165,'P13','按排水接口计，含地漏安装，管道另计。');
  grouped([['厨房','洗碗机'],['生活阳台','洗烘']],pipe,'W设备给排水',285,'P13','按功能点计设备接口，不含设备、管线。');
  add('PL1',pipe,overall,'给排水干支管及测试',null,'项',null,'P10','按实际管径、走向和经确认的专业工程量另核。');
  const hvac='空调通风';
  for(const [i,room,w] of [[1,'客厅',8061],[2,'套卧 1',2957],[3,'套卧 2',2753],[4,'少儿房',2549],[5,'主卧',4228]]){
   add('V'+pad(i),hvac,room,i===1?'客餐厅侧送格栅':'侧送格栅',w/1000,'m',260,'P11','模型装饰格栅投影长 '+w+' mm，仅含格栅与装配，不含风管及机组。')
  }
  ['餐厅','客厅','套卧 1','套卧 2','少儿房','主卧'].forEach((room,i)=>{
   const w=[2070,2450,880,1090,1010,1550][i];
   add('R'+pad(i+1),hvac,room,'回风格栅',w/1000,'m',230,'P11','拟长 '+w+' mm、宽 150 mm，须根据设备深化。');
   add('J'+pad(i+1),hvac,room,'检修口',1,'处',280,'P11','示意 400 × 400 mm，检修口与顶面基层分别计。')
  });
  for(const [i,room] of bath.entries())add('X'+pad(i+1),hvac,room,'卫生间排风接口',1,'处',null,'P11','风机、排风管与接入方式待核。');
  add('Y01',hvac,'厨房','排油烟接口',1,'处',null,'P11','烟机、烟道接驳及止回阀另核。');
  add('HV1',hvac,overall,'空调设备、风管、冷凝水及调试',null,'项',null,'P11','需设备表及专业深化图。格栅与检修口已单列。');
  const fixtures='厨卫设备';
  for(const [i,room] of bath.entries()){
   const ref=['E14','E15','E13','E12'][i];
   for(const [name,qty,price,key] of [['台盆及龙头',i===3?2:1,1300,'B'],['坐便器',1,2650,'C'],['花洒套装',1,1900,'H']]){
    add('SAN-'+key+(i+1),fixtures,room,name,qty,'套',price,ref,'按 P13 服务点暂列器具，含安装。台面、柜体和管道预留单列。')
   }
  }
  ['厨房','西厨','生活阳台'].forEach((room,i)=>add('BAS'+(i+1),fixtures,room,['水槽及龙头','中岛水槽及龙头','洗衣池及龙头'][i],1,'套',[1800,1500,1200][i],'P18','按 P13 盆槽功能点暂列，含器具安装。中岛盆需先核排水。'));
  add('APP1',fixtures,'厨房','厨电及净水设备',null,'项',null,'P18','冰箱、烟机、灶具、洗碗机及净水设备按业主选型。');
  add('APP2',fixtures,'生活阳台','洗烘设备及连接件',null,'项',null,'P18','核定并排或叠放，设备采购单另计。');
  const setupRates={'布艺':320,'地毯':2200,'柜架收纳':380,'座椅':1350,'桌几':1550,'床具':5800,'花艺绿植':320,'艺术品':1100,'摆件':280,'灯具':580};
  const style='家具软装';
  // P12 already counts fixed lighting. Storage panels and shelves belong to the cabinetry schedule.
  (window.FURNITURE||[]).forEach((item,i)=>{
   if(item.type==='灯具'&&/明装筒形射灯|烟灰色吊灯|床头阅读壁灯|床头筒形壁灯|圆筒阅读壁灯/.test(item.name))return;
   if(item.room==='储物间'&&/开放式储物架|洞洞板/.test(item.name))return;
   const room=roomName(item.room);
   const [qty,unit]=readQty(item.qty);
   const rate=/沙发$/.test(item.name)?16500:/餐桌/.test(item.name)?7200:/休闲椅/.test(item.name)?3200:/帘/.test(item.name)?1750:/寝具/.test(item.name)?1250:/长矮柜/.test(item.name)?3600:setupRates[item.type]||null;
   const quantityUnit=qty===null&&item.type==='座椅'?'把':unit;
   add('FF'+String(i+1).padStart(3,'0'),style,room,item.name,qty,quantityUnit,room==='电梯厅'?null:rate,rooms[room]||'G05','家具软装第 '+(i+1)+' 项 · '+item.type+'。'+(item.spec?item.spec+'。':'')+(room==='电梯厅'?'公共区域施工范围待确认。':'')+'按方案图示数量，单品规格与采购价待确认。图号为所在空间参考。');
   rows.at(-1).scene=item.img
  });
  for(const [id,item,note] of [['FEE1','运输、二次搬运与垂直运输','按楼层、搬运路径和供货范围核定。'],['FEE2','现场管理、措施及协调费','按承包范围、工期及合同约定确认。'],['FEE3','税金及其他费用','按实际报价含税口径核算，避免重复。']]){
   add(id,'其他费用',overall,item,1,'项',null,'G02',note)
  }
  return sequence(rows)
 }
 const state={room:'',trade:'',q:'',status:'',page:0};
 let record,rows,book,active=[],mode,volatile=false;
 const size=16;
 const number=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const money=cents=>cents===null?'—':'¥ '+number.format(cents/100);
 const safe=v=>escapeText(String(v??''));
 const owns=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 const valid=(n,kind)=>n===null||Number.isFinite(n)&&n>=0&&n<=(kind==='rate'?999999:99999)&&Number(n.toFixed(kind==='rate'?2:3))===n;
 const available=(r)=>r.current.qty!==null&&r.current.rate!==null;
 function update(r){
  const d=record[r.id]||{};
  const current={
   qty:owns(d,'qty')?d.qty:r.qty,
   rate:owns(d,'rate')?d.rate:mode==='sample'?r.rate:null,
   edited:owns(d,'qty')||owns(d,'rate'),
   origin:owns(d,'rate')?(d.rate===null?'待询价':'录入价'):(mode==='sample'&&r.rate!==null?'示例价':'待询价')
  };
  const {qty,rate}=current;
  // Quantity in thousandths × rate in cents. Round once per line, then add integer cents.
  current.amount=qty===null||rate===null?null:Math.round(Math.round(qty*1000)*Math.round(rate*100)/1000);
  current.pieces=r.tile&&qty!==null?Math.ceil(qty*1e6/(2*r.tile[0]*r.tile[1]))*2:null;
  r.current=current
 }
 function load(){
  if(!rows)rows=build();
  if(!record){
   record=Object.create(null);mode='sample';
   try{
    const saved=JSON.parse(localStorage.getItem(key)||'null');
    if(saved?.mode==='quote')mode='quote';
    for(const r of rows){
     const d=saved?.rows?.[r.id];
     if(d?.name!==r.name||d?.room!==r.room)continue;
     for(const k of ['qty','rate'])if(owns(d,k)&&valid(d[k],k))(record[r.id]??={name:r.name,room:r.room})[k]=d[k]
    }
   }catch{volatile=true}
  }
  rows.forEach(update)
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify({mode,rows:record}));volatile=false}catch{volatile=true}
  if(book?.isConnected)$('.bill-memory',book).textContent=volatile?'仅本次页面有效，离开前请导出。':'修改只保存在当前浏览器。'
 }
 function total(list){
  return list.reduce((v,r)=>{if(available(r)){v.sum+=r.current.amount;v.filled++;if(r.current.origin==='示例价')v.samples++}
   else v.wait++; if(r.current.edited)v.changed++;return v},{sum:0,filled:0,wait:0,changed:0,samples:0})
 }
 function filtered(){
  return rows.filter(r=>(!state.room||state.room===r.room)&&(!state.trade||state.trade===r.trade||state.trade===r.stage.value)&&
   (!state.status||({pending:!available(r),changed:r.current.edited,priced:available(r)})[state.status])&&
   (!state.q||[r.room,r.stage.name,r.trade,r.id,r.ref,r.name,r.note].join(' ').toLowerCase().includes(state.q.trim().toLowerCase())))
 }
 const button=(act,label,svg='',cls='')=>'<button type="button" class="'+cls+'" data-bill="'+act+'">'+(svg?icon(svg):'')+label+'</button>';
 function measurements(stage,group){
  // Sum comparable work only. Wall area, floor area and other finishes have distinct scopes.
  const quantity=(label,unit,ids=/./)=>{
   const items=group.filter(r=>r.unit===unit&&ids.test(r.id));
   if(!items.length||items.some(r=>r.current.qty===null))return label+'待核';
   const sum=items.reduce((v,r)=>v+Math.round(r.current.qty*1000),0)/1000;
   return label+' '+sum+' '+unit
  };
  const lines={
   '水电布置':()=>[quantity('给排水','点',/^P13-[BCHFW]/),quantity('开关','点',/^P12/),quantity('用电与弱电','点',/^P13-[UQNR]/)],
   '瓷砖铺贴':()=>[quantity('主材','㎡',/^F0/),quantity('地面','㎡',/^PAV[1-3]$/),quantity('墙面','㎡',/^PAV4$/)],
   '木工天花':()=>[quantity('吊顶','㎡',/^PRE4$/),quantity('侧送','m',/^V/),quantity('回风','m',/^R/)],
   '扇灰油漆':()=>[quantity('墙顶腻子与涂饰','㎡')],
   '柜体':()=>[quantity('定制柜体','组'),quantity('岩板','片')],
   '门窗':()=>[quantity('门','樘'),quantity('外窗与栏件','段')],
   '配套安装':()=>[quantity('灯具','盏'),quantity('线光','m',/\d$/),quantity('轨道','m',/-T$/),quantity('厨卫器具','套')],
   '其他费用':()=>['运输搬运、管理及税费']
  };
  if(lines[stage.name])return lines[stage.name]().join(' · ');
  if(group.length===1)return quantity(group[0].name,group[0].unit);
  return '清单共 '+group.length+' 项'
 }
 function totals(){
  const a=total(rows),f=total(active);
  const selected=state.room||state.trade||state.q.trim()||state.status;
  const missingQty=rows.filter(r=>r.current.qty===null).length;
  const fmt=k=>k.filled?money(k.sum):'待录入';
  $('.bill-mode',book).textContent=mode==='sample'?'示例暂估合计':'录入价合计';
  $('.bill-total',book).textContent=fmt(a);
  $('.bill-subtitle',book).textContent=selected?'筛选小计':'待补分项';
  $('.bill-sub',book).textContent=selected?(active.length?fmt(f):'—'):a.wait+' 项';
  $('.bill-count',book).textContent=selected?active.length+' 项 · 待补 '+f.wait+' 项':missingQty+' 项待核量 · '+(a.wait-missingQty)+' 项仅缺单价';
  $('.bill-coverage',book).textContent='已计 '+a.filled+' / '+rows.length+' 项'+(a.samples?' · 其中示例价 '+a.samples+' 项':'');
  $('.bill-changed',book).textContent='已改 '+a.changed+' 项';
  $('.bill-banner',book).textContent=mode==='sample'?'单价为演示假设，录入价优先。缺量或缺价项未计入，合计不作为报价。':'仅汇总你录入单价且数量明确的分项。缺项未计入。';
  $('.bill-reset',book).disabled=!a.changed;
  for(const b of $$('[data-mode]',book))b.setAttribute('aria-pressed',b.dataset.mode===mode);
  $('.bill-chart',book).innerHTML=stages.map(stage=>{
   const group=rows.filter(r=>r.stage===stage),t=total(group);
   const pct=a.sum?t.sum/a.sum*100:0;
   return '<button type="button" data-select="'+stage.value+'" aria-pressed="'+(state.trade===stage.value)+'"><span>'+safe(stageTitle(stage))+'</span><i><b style="width:'+pct+'%"></b></i><span>'+fmt(t)+'</span><small>待补 '+t.wait+'</small><small class="bill-measures">'+safe(measurements(stage,group))+'</small></button>'
  }).join('');
  $('.bill-badge',book).textContent=(stages.length-1)+' 道工序及其他费用';
  $('.bill-csv',book).disabled=!active.length;
  $('.bill-notice',book).textContent=state.room?'仅计本区域独立分项，跨房间共用量请在“多空间”或“全屋”查看。':'数量和单价可直接修改，点图号查看依据。';
  const pages=Math.ceil(active.length/size);
  for(const b of $$('[data-bill="prev"]',book))b.disabled=!state.page;
  for(const b of $$('[data-bill="next"]',book))b.disabled=state.page>=pages-1;
  for(const span of $$('.bill-progress',book))span.textContent=pages?state.page+1+' / '+pages:'0 / 0';
 }
 function status(r){
  return r.current.qty===null?'待核量':r.current.origin
 }
 function spec(r){
  const d=record[r.id];
  return [r.id,r.trade,r.room,owns(d||{},'qty')?'数量已改':'',r.current.pieces===null?'':'约 '+r.current.pieces+' 片'].filter(Boolean).map(safe).join(' · ')
 }
 function control(r,k){
  const label=k==='qty'?'数量':'单价';
  return '<label class="bill-field"><span>'+label+'</span><input aria-label="'+safe(r.id+' '+r.name+' '+label)+'" inputmode="decimal" type="text" autocomplete="off" data-field="'+k+'" maxlength="12" value="'+safe(r.current[k])+'" placeholder="待核"><small>'+(k==='qty'?safe(r.unit):'元')+'</small></label>'
 }
 function tableRow(r){
  return '<article class="bill-row" data-key="'+safe(r.id)+'"><div class="bill-descr">'+
   '<button type="button" data-bill="detail" aria-label="查看计量说明 · '+safe(r.name)+'">'+safe(r.name)+icon('info')+'</button>'+
   '<small>'+spec(r)+'</small></div>'+
   '<button type="button" class="bill-ref" data-bill="drawing" title="查看施工图" aria-label="查看施工图 '+safe(r.ref)+'">'+safe(r.ref)+icon('diagonal')+'</button>'+
   control(r,'qty')+control(r,'rate')+
   '<div class="bill-money"><span>'+money(r.current.amount)+'</span><small>'+status(r)+'</small></div></article>'
 }
 function repaint(jump=false){
  active=filtered();
  state.page=Math.max(0,Math.min(state.page,Math.ceil(active.length/size)-1));
  const pageRows=active.slice(state.page*size,state.page*size+size);
  $('.bill-body',book).innerHTML=pageRows.length?pageRows.map((r,i)=>{
   const title=i>0&&pageRows[i-1].stage===r.stage?'':'<h3 class="bill-stage"><span>'+r.stage.no+'</span>'+safe(r.stage.name)+'</h3>';
   return title+tableRow(r)
  }).join(''):'<div class="bill-empty">没有匹配的项目。'+button('clear','清除筛选','','link')+'</div>';
  totals();
  if(jump)$('.bill-filters',book).scrollIntoView({block:'start',behavior:'instant'})
 }
 function refreshLine(node,r){
  $('.bill-descr small',node).textContent=spec(r);
  $('.bill-money span',node).textContent=money(r.current.amount);
  $('.bill-money small',node).textContent=status(r)
 }
 function change(el,done){
  const row=el.closest('[data-key]'),r=rows.find(x=>x.id===row.dataset.key),kind=el.dataset.field;
  const raw=el.value.trim(),n=raw===''?null:Number(raw),ok=valid(n,kind)&&(!raw||/^\d*\.?\d*$/.test(raw));
  el.setAttribute('aria-invalid',String(!ok));
  if(!ok){
   if(done){el.value=r.current[kind]??'';delete el.dataset.typed;el.removeAttribute('aria-invalid');notice(kind==='qty'?'请输入 0 至 99999，最多三位小数':'请输入 0 至 999999，最多两位小数')}
   return
  }
  if(!done)return;
  if(n!==r.current[kind]||kind==='rate'&&r.current.origin==='示例价'&&el.dataset.typed){
   const d=record[r.id]??={name:r.name,room:r.room};
   d[kind]=n;
   if(kind==='qty'&&n===r.qty)delete d.qty;
   if(kind==='rate'&&n===null&&r.rate===null)delete d.rate;
   if(!owns(d,'rate')&&!owns(d,'qty'))delete record[r.id];
   update(r);save();refreshLine(row,r);
   active=filtered();
   // Keep the edited line reachable until the next page/filter action. Its amount leaves the filtered total and CSV immediately.
   row.classList.toggle('bill-out',!active.includes(r));
   state.page=Math.max(0,Math.min(state.page,Math.ceil(active.length/size)-1));
   totals();
  }
  delete el.dataset.typed;
  el.value=r.current[kind]??''
 }
 function exportCSV(){
  if(!active.length)return;
  const rows=[['编号','施工工序','工种','区域','项目','单位','资料数量','当前数量','单价（元）','单价来源','金额（元）','状态','参考片数（双数进位）','参考图号','计量依据','计价口径']];
  for(const r of active){
   const c=r.current;
   rows.push([r.id,stageTitle(r.stage),r.trade,r.room,r.name,r.unit,r.qty,c.qty,c.rate,c.origin,c.amount===null?'':(c.amount/100).toFixed(2),status(r),c.pieces,r.ref,r.note,mode==='sample'?'含示例假设，不作报价':'仅录入价'])
  }
  const t=total(active);
  rows.push(['小计','','','',active.length+' 项，待补 '+t.wait+' 项','','','','','',t.filled?(t.sum/100).toFixed(2):'','','','','缺数量或缺单价均不计入，含税范围待确认。','']);
  const quote=v=>'"'+String(v??'').replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"';
  const csv=rows.map(arr=>arr.map(quote).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='素雅海派_'+(mode==='sample'?'示例预算':'录入价预算')+'_'+active.length+'项.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function info(html,title){
  popup('<div class="bill-dialog"><div class="eyebrow">Estimate</div><h2>'+safe(title)+'</h2>'+html+'</div>')
 }
 function inspect(r){
  const current=r.current,fields=[
   ['施工工序',stageTitle(r.stage)],
   ['工种与位置',r.trade+' · '+r.room],['依据编号',r.id+' / '+r.ref],
   ['资料数量',r.qty===null?'待核':r.qty+' '+r.unit],['当前数量',current.qty===null?'待核':current.qty+' '+r.unit],
   ['单价',current.rate===null?'待询价':money(Math.round(current.rate*100))+' / '+r.unit+' · '+current.origin],
   ['小计',money(current.amount)]
  ];
  if(current.pieces!==null)fields.push(['当前参考片数',current.pieces+' 片 · 双数进位']);
  info('<p>'+safe(r.note)+'</p><dl>'+fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+safe(v)+'</dd></div>').join('')+
   '</dl><div class="bill-dialog-tools">'+button('draw','查图 '+r.ref,'diagonal','btn solid')+
   (r.scene?button('scene','所在空间','photo','btn'):'')+
   (r.current.edited?button('restore','还原本项','reset','link'):'')+'</div>',r.name);
  $('[data-bill="draw"]',sheet).onclick=()=>openSheet(r.ref);
  if(r.scene)$('[data-bill="scene"]',sheet).onclick=()=>show([{src:r.scene,title:r.name,sub:r.room,point:angles.find(a=>a.src===r.scene)?.point||0}]);
  const restore=$('[data-bill="restore"]',sheet);if(restore)restore.onclick=()=>{
   delete record[r.id];update(r);save();sheet.close();repaint()
  }
 }
 function openSheet(id){
  if(typeof window.openDrawing==='function')window.openDrawing(id);else notice('请查看施工图 '+id)
 }
 function method(){
  const cabinetCount=rows.filter(r=>r.trade==='定制柜体').length,furnCount=rows.filter(r=>r.trade==='家具软装').length;
  info('<h3>工程量从哪里来</h3><p>以 0805 方案、R3 会审图和主材统计为依据，结合模型、效果图、全景及选型清单核对。早期方案、打印样式、渲染辅助图不重复计量。图纸均须现场复核。</p>'+
   '<h3>施工顺序</h3><p>清运沿用现场保护、清运与保洁的合并价。泥水抹灰目前只列地面找平与基层修补，墙面抹灰尚未独立计量。灯具与厨卫设备归入配套安装。运输、管理与税费在末尾单列。可按工序或原工种筛选。</p>'+
   '<h3>地面与采购分开计算</h3><p>G03 地面分区投影共 196.95 ㎡，用于铺贴工辅费暂估。F01 至 F03 原表合计 398 ㎡，含部分墙面与损耗，仅用于主材测算。片数按名义尺寸向上取偶数，不另加损耗。岩板加工另核。F01 原图为错缝木纹砖，本版按 90° 人字拼演示，面材与损耗需重新确认。</p>'+
   '<h3>原图统计</h3><p>P12 共 73 盏灯具、10 段线光约 19.46 m、轨道轴长约 12.89 m、19 处控制点。P13 有 46 个用电及弱电功能点、23 个给排水点。P15 按 13 处门组、14 段外窗及栏件核对，不按模型活动扇重复计价。</p>'+
   '<h3>定制与软装</h3><p>纳入 '+cabinetCount+' 项定制及 '+furnCount+' 项家具软装。定制按组暂估，柜面照明与岩板另计。固定灯具、储物架与洞洞板不重复计算。主卧侧窗矮柜归入成品家具，床尾备选抽柜暂不计。电梯厅待确认施工范围。</p>'+
   '<h3>单价与缺项</h3><p>项目未附完整报价。示例价仅演示测算，未引用市场行情。切换“仅录入价”可完全剔除示例。直接改数并离开输入框可重算，点击项目名可还原本项。未计价不等同免费，税费、设备、管理等需按报价补齐。</p>'+
   '<h3>保存与导出</h3><p>数据只在当前浏览器保存，不会同步给其他人。导出包含当前筛选的全部页，清除筛选后可导出完整清单。</p>','计量与预算说明')
 }
 function mount(){
  load();
  const choicesFor=(field,values)=>values.map(([v,t])=>'<option value="'+safe(v)+'"'+(state[field]===v?' selected':'')+'>'+safe(t)+'</option>').join('');
  const options=(field,title,values)=>'<select data-pick="'+field+'" aria-label="'+title+'"><option value="">'+title+'</option>'+choicesFor(field,values)+'</select>';
  const distinct=field=>Array.from(new Set(rows.map(r=>r[field]))).map(t=>[t,t]);
  const stageFilter='<select data-pick="trade" aria-label="施工工序或工种"><option value="">全部工序</option>'+
   '<optgroup label="按施工顺序">'+choicesFor('trade',stages.map(s=>[s.value,stageTitle(s)]))+'</optgroup>'+
   '<optgroup label="按原工种">'+choicesFor('trade',distinct('trade'))+'</optgroup></select>';
  const pagination='<div class="bill-pages">'+button('prev','上一页','prev')+'<span class="bill-progress"></span>'+button('next','下一页','next')+'</div>';
  main.innerHTML='<section class="wrap bill">'+wrap('Quantities & cost','施工统计及预算','<div class="bill-tools">'+button('method','计量说明','info','link')+button('export','导出清单','download','link bill-csv')+'</div>')+
   '<div class="bill-lead"><div class="bill-main"><span class="bill-mode"></span><strong class="bill-total"></strong><small class="bill-coverage"></small></div>'+
   '<div class="bill-current"><span class="bill-subtitle"></span><strong class="bill-sub"></strong><small class="bill-count" role="status"></small></div>'+
   '<div class="bill-policy"><div class="bill-switch" role="group" aria-label="单价范围"><button data-mode="sample">含示例价</button><button data-mode="quote">仅录入价</button></div>'+
   '<p class="bill-banner"></p></div></div>'+
   '<details class="bill-summary"><summary>分项预算汇总 <span class="bill-badge"></span>'+icon('next')+'</summary><div class="bill-chart"></div></details>'+
   '<div class="bill-filters"><label class="bill-query">'+icon('search')+'<input type="search" value="'+safe(state.q)+'" aria-label="查询工序、项目或图号" placeholder="工序、项目、编号或图号"></label>'+
   stageFilter+options('room','全部区域',distinct('room'))+
   options('status','全部状态',[['pending','待补分项'],['changed','已修改'],['priced','已计入']])+button('clear','清除筛选','reset','bill-clear')+'</div>'+
   '<div class="bill-hint"><span class="bill-notice"></span>'+pagination+'</div>'+
   '<div class="bill-head"><span>分项与依据</span><span>施工图</span><span>工程量</span><span>单价 / 元</span><span>小计 / 元</span></div><div class="bill-body"></div>'+
   '<div class="bill-hint bill-last">'+pagination+'<div class="bill-end"><span class="bill-memory">'+(volatile?'仅本次页面有效，离开前请导出。':'修改只保存在当前浏览器。')+'</span><span class="bill-changed"></span>'+button('reset','还原全部','','bill-reset')+'</div></div></section>';
  book=$('.bill');
  book.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.mode){
    mode=b.dataset.mode;rows.forEach(update);save();state.page=0;repaint();return
   }
   if(b.dataset.select){
    const trade=b.dataset.select;state.trade=state.trade===trade?'':trade;
    $('[data-pick="trade"]',book).value=state.trade;state.page=0;$('.bill-summary',book).open=false;
    repaint(true);return
   }
   const row=b.closest('[data-key]'),r=row&&rows.find(x=>x.id===row.dataset.key);
   switch(b.dataset.bill){
    case 'method':method();break;
    case 'export':active=filtered();exportCSV();break;
    case 'drawing':openSheet(r.ref);break;
    case 'detail':inspect(r);break;
    case 'clear':
     Object.assign(state,{room:'',trade:'',q:'',status:'',page:0});
     $$('.bill-filters input,.bill-filters select',book).forEach(el=>el.value='');repaint();break;
    case 'prev':state.page--;repaint(true);break;
    case 'next':state.page++;repaint(true);break;
    case 'reset':
     info('<p>此操作将清除本机预算中的所有录入价和数量调整，包含筛选外的项目。请先导出需要保留的清单。</p><div class="bill-dialog-tools">'+button('cancel','取消','','btn')+button('confirm','还原全部','','btn solid')+'</div>','还原原始数量与价格');
     $('[data-bill="cancel"]',sheet).onclick=()=>sheet.close();
     $('[data-bill="confirm"]',sheet).onclick=()=>{record=Object.create(null);rows.forEach(update);save();sheet.close();state.page=0;repaint()};break;
   }
  });
  book.addEventListener('change',e=>{
   const el=e.target;
   if(el.dataset.pick){state[el.dataset.pick]=el.value;state.page=0;repaint()}
  });
  book.addEventListener('keydown',e=>{
   if(e.target.dataset.field&&e.key==='Enter'){e.preventDefault();e.target.blur()}
  });
  book.addEventListener('input',e=>{
   const el=e.target;
   if(el.type==='search'){state.q=el.value;state.page=0;repaint()}
   else if(el.dataset.field){el.dataset.typed='1';change(el,false)}
  });
  book.addEventListener('focusout',e=>{
   if(e.target.dataset.field)change(e.target,true)
  });
  repaint()
 }
 return mount
})();
function costPage(){residenceBudget()}
