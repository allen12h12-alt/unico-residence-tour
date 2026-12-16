'use strict';
(() => {
  // plan = rectangles on the 2588 × 1613 furniture plan. The views below use
  // the cropped, anonymised R3 pages, never the title block of the source PDF.
  // All dimensions are annotations or door projections. Do not scale the plan.
  const groups = [];
  function group(id, room, name, plan, elevation, focus, links, scene, size, spec, extra = {}) {
    const [sheet, view] = elevation.split('-');
    const [key, x, y, scale] = scene;
    const img = typeof key === 'number' ? 'i/' + key + '.webp' : key;
    const small = typeof key === 'number' ? 'i/t' + key + '.webp' : key;
    groups.push({
      id, name, room, type: '定制柜体', qty: '1 组', size, spec, img,
      cabinet: { plan, sheet, view, focus, links: links.split(' '), small, x, y, scale },
      ...extra
    });
  }

  const outside = { pendingApproval: true, zoneOnly: true };
  const store = 'doc/s23.webp';
  const suite2 = 'data/r99.webp';
  const suite2B = 'data/r100.webp';

  group('C01','电梯厅','分段木饰面高柜',[[450,335,290,270]],'E01-C',[11,190,153,117],'P01 G03',
    [14,32,42,1.42],'宽 1649 · 深约 400',
    '换鞋凳旁，WD01 暖木分段柜门。外厅仅标示所在区域，公共边界及可实施范围待确认。',outside);
  group('C02','电梯厅','换鞋凳与深色悬柜',[[450,335,290,270]],'E01-C',[11,190,153,117],'P01 G03',
    [15,62,59,2.25],'凳宽 1168 · 柜宽 983 · 台高 925',
    '入户门外侧，深色悬柜与软垫凳相接。外厅仅标示所在区域，公共边界及承重连接待确认。',outside);
  group('C03','玄关','悬空鞋柜与双抽',[[519,808,246,38]],'E01-A / D',[10,43,150,112],'P01 D01',
    [21,44,48,1.38],'三门 1378 · 双抽 915 · 深约 296',
    '入户正对面，WD02 浅色三扇门与 WD01 竖纹双抽相接。柜底高 500，与电视墙转角对缝。',{ motion:[96,100] });
  group('C04','储物间','双跨可调层架',[[156,751,234,48]],'E06-C',[26,193,98,114],'P01 G03',
    [store,29,55,2.32],'拟宽 2000 · 深 400',
    '进门左侧长墙，MT01 金属框架配 WD01 暖木层板。右跨预留大件空间，分档和承重待复核。');
  group('C05','储物间','浅层架与端墙洞洞板',[[213,629,82,41],[156,629,57,122]],'E06-D',[279,193,77,114],'P01 G03',
    [store,73,55,2.12],'拟深 300 · 洞洞板 562 × 1620',
    '与长向层架相对。平面图中的端部收纳和效果图中的洞洞板二选一，先核实通道净宽。');

  group('C06','客厅','电视墙悬柜与端景格',[[765,814,36,171],[765,985,36,181],[765,1166,36,132]],'E02-A / B / C',[11,40,240,114],'P01 D02 D03',
    [30,33,38,1.64],'木色上柜宽 1693 · 深 203 · 底高 1651',
    '玄关转角至窗端，浅色对开柜、WD01 四扇上柜及格栅展示龛共用 ST01 台基。电视净口与设备散热空间待核。',{ motion: [101,104] });
  group('C07','客厅','深色开放书柜',[[1463,816,47,172]],'E03-B / A',[31,199,91,108],'P01 D02',
    [28,19,38,2.09],'宽 1466 · 底高 607 · 顶高 2435',
    '沙发背墙靠过道端，黑色六层开放格。层板厚度按模型约 26，层距与灯线一同复核。');
  group('C08','客厅','沙发背墙六扇吊柜',[[1463,988,47,345]],'E03-A / C',[165,40,171,115],'P01 D02',
    [28,46,38,1.85],'宽 2933 · 深 373 · 底高 607',
    '开放书柜至窗端，WD01 暖木门板竖向通缝。下方 ST01 岩板背衬与弧形地台连续收边。',{ motion: [90,95] });

  group('C09','西厨','餐边吊柜与地柜',[[765,407,53,269]],'E04-A',[11,41,131,114],'P18 D04 E02',
    [31,17,49,1.57],'宽 2298 · 深 550 · 台高 866',
    '玄关旁，WD01 木纹上、下各五扇，竖缝对齐。中部 ST01 岩板台面与背板同材。',{ motion: [63,72] });
  group('C10','西厨','嵌入式电器高柜',[[765,335,53,72]],'E04-A',[11,41,131,114],'P18 D04',
    [22,55,43,2.06],'宽 600 · 深 550 · 顶高 2435',
    '餐边柜靠厨房移门端，WD01 暖木饰面。电器位在高柜中部，开孔、散热与底部检修按实机复核。',{ motion: [73,73] });
  group('C11','西厨','中岛操作侧柜',[[911,406,141,246]],'E04-C / D',[22,189,94,117],'P18 D04',
    [31,34,66,1.73],'模型长 2098 · 门组宽 1638 · 台高 850',
    '操作侧四扇木门，向餐桌一侧为 ST01 岩板斜边。平面与模型的岛台轮廓、盆口位置有差异，待会审。',{ island:true });
  group('C12','餐厅','餐边两侧通高柜',[[1463,335,47,98],[1463,578,47,98]],'E04-B',[253,41,130,114],'P01 E03',
    [34,23,31,2.2],'两侧宽 829、825 · 深约 373',
    '展示柜两侧各一组 WD02 浅色哑光通高柜，合并计一组。靠生活阳台与过道两端的收口分别复尺。',{ motion: [74,77] });
  group('C13','餐厅','黑色展示柜与双列抽屉',[[1463,433,47,145]],'E04-B',[253,41,130,114],'P01 E03',
    [31,76,49,2.45],'中段宽 1244 · 展示段高 661',
    '两侧浅色高柜之间，黑色背板、黑色木纹双列抽屉与 GL01 黑框玻璃门。上、下各三扇 WD02 浅色柜门。',{ motion: [78,89] });

  group('C14','厨房','窗下水槽柜与抽柜',[[853,89,287,70]],'E05-A',[9,43,153,113],'P18 D04',
    [20,48,61,1.84],'抽柜宽 590 · 盆柜段宽 1291 · 台高 850',
    '窗下 WD01 木色地柜，含三层抽屉。效果图与模型把洗碗机放在水槽左侧，布置图在右侧，管线及分格待确认。',{ motion: [105,110] });
  group('C15','厨房','灶台抽柜与烟机吊柜',[[1140,89,71,223]],'E05-B',[271,42,96,113],'P18 D04',
    [19,43,44,1.38],'沿墙 1900 · 吊柜深约 420 · 台高 850',
    '厨房右墙，WD01 木纹地柜搭配 WD02 浅色吊柜。转角与水槽侧共用，灶下抽屉和烟机位按设备图复核。',{ motion: [111,113], upper:[130,133] });
  group('C16','厨房','冰箱顶柜与备餐短柜',[[783,147,70,165]],'E05-C',[28,195,95,112],'P18 D04',
    [20,17,43,1.54],'冰箱段 992 · 吊柜宽 407 · 柜顶 2430',
    '厨房左侧，WD01 木饰面顶柜延伸至备餐短台。转角与窗下柜共用，需核对冰箱开门与散热余量。',{ motion:[134,136] });
  group('C17','生活阳台','洗烘高柜与家务盆柜',[[1497,241,195,71],[1692,159,35,82]],'E06-A',[39,41,81,114],'P18 P10',
    [6,48,48,1.25],'模型宽 1299 · 盆柜宽 596 · 台高 958',
    '阳台靠公卫一端，暖木顶柜、洗衣盆及下层开放格。定位依布置图标示设备区，立面按叠放方案，机位待确认。',{ zoneOnly:true, motion:[145,148] });
  group('C18','生活阳台','家政收纳吊柜与底柜',[[1234,159,41,153]],'E06-B',[281,41,76,114],'P18 G03',
    [5,85,46,1.46],'宽 1274 · 深 350 · 拟顶高 2430',
    '与洗烘区相对，上下各四扇 WD01 暖木柜门，中间留操作格。原模型柜顶高出吊顶 70，以会审结果为准。',{ motion:[137,144] });
  group('C19','公卫','悬空台盆柜与通长镜面',[[1680,564,59,100],[1718,473,22,91]],'E13-B / C',[291,21,151,125],'P16 D06',
    [7,57,50,1.93],'盆柜段宽 850 · 深约 520 · 台高 798',
    '入门右手边，ST02 绿色岩板与木色悬柜，镜面延伸至坐便上方。镜后收纳按深化图复核。',{ motion: [118,119] });

  group('C20','套卧 1','入口转角衣柜',[[155,811,64,176],[219,811,157,69]],'E07-A',[14,21,210,123],'P01 G03',
    [12,94,49,1.38],'正面分段 600 + 1400 · 顶高 2500',
    '入口靠套卫一侧，WD02 浅色柜门沿两面墙转折。立面为局部展开，转角门板及套卫门开启范围另核。',{ motion: [25,29] });
  group('C21','套卧 1','床侧四扇衣柜',[[516,857,215,65]],'E07-A',[14,21,210,123],'P01 G03',
    [13,29,47,1.44],'立面分段宽 1950 · 顶高 2500',
    '床头近入口一侧，WD02 浅色哑光通高门。立面与转角衣柜错进，柜端靠床头护墙收边。',{ motion: [30,33] });
  group('C22','套卧 1','临窗长桌与抽屉柜',[[390,1238,340,71]],'E07-C',[45,168,150,116],'P01 G03',
    [13,86,68,1.84],'桌面段宽 2700 · 深约 600 · 高 801',
    '窗下 WD01 木饰面长桌，靠床一端设抽屉。与床尾低柜交接处有 107 高差，留出座椅及帘布空间。');
  group('C23','套卧 1','床尾矮柜与开放书格',[[354,986,36,304]],'E07-D',[274,168,171,116],'P01 G03',
    [12,61,56,1.83],'宽 2040 · 下柜深约 470 · 高 694',
    '套卫门与临窗长桌之间，浅色矮柜搭配深色开放格。书格深约 310，底高 1202、顶高 1754。');
  group('C24','套卫 1','单盆悬柜与镜面收纳',[[155,986,59,108],[155,1094,36,45]],'E14-D',[284,166,154,124],'P16 D06',
    ['p/thumb/4.webp',79,67,1.28],'立面盆柜段宽 800 · 台高 798 · 镜底高 1198',
    '套卫门旁，ST02 绿色岩板、木色悬柜与侧边壁龛。镜面和置物区按全景核对，镜后分格待确认。',{ motion: [120,121], pano:4 });

  group('C25','套卧 2','衣帽区西侧四门柜',[[1750,400,65,264]],'E08-D',[252,168,213,116],'P01 G03',
    [suite2B,58,50,1.88],'模型门组宽约 2244 · 门高约 2430',
    '衣帽区靠公卫一侧，浅色四扇平板门。E08-D 为分段展开，本侧单独立面待深化，门组尺寸按模型投影。',{ motion: [34,37], projection:true });
  group('C26','套卧 2','衣帽区东侧双门柜',[[2008,506,70,155]],'E08-D',[252,168,213,116],'P01 G03',
    [suite2,10,46,1.49],'模型门组宽约 1148 · 门高约 2430',
    '衣帽区靠主卫一侧，浅色双扇衣柜。E08-D 为组合展开，门组尺寸按模型投影，转角收口待深化。',{ motion: [38,39], projection:true });
  group('C27','套卧 2','床头侧通高衣柜',[[2008,159,70,241]],'E08-D',[252,168,213,116],'P01 G03',
    [suite2B,77,41,1.35],'立面分段 2050 · 模型门组宽约 1872',
    '床头靠套卫一侧，四扇浅色柜门与圆弧侧封板相接。柜顶风口与柜门开启范围联合复尺。',{ motion: [40,43] });
  group('C28','套卧 2','窗前书桌与抽柜',[[2430,159,71,294]],'E08-B',[286,21,147,123],'P01 G03',
    [suite2,82,74,1.71],'桌面段宽 2800 · 深约 600 · 高 785',
    '窗侧 WD01 木饰面桌板与抽屉柜一体布置，台面高差及走线位置按座椅和窗帘复核。');
  group('C29','套卧 2','床尾通长矮柜',[[2136,452,365,53]],'E08-C',[27,168,185,116],'P01 G03',
    [suite2B,29,64,1.39],'立面段宽 2450 · 拟深 450 · 高 640',
    '窗前桌侧至衣帽区，WD02 浅色柜面。按会审图列入，阶段效果图未完整表现，柜面和收口待确认。',{ drawingCard:true });
  group('C30','套卫 2','临窗单盆柜与镜柜',[[1903,159,95,59]],'E15-A / B',[56,21,133,125],'P16 D06',
    ['p/thumb/11.webp',55,55,1.15],'约 820 × 500 · 台高 798',
    '入口内侧临窗，ST02 绿色岩板、木色下柜及上方镜柜。注意镜门、原窗与门套之间的避让。',{ motion: [122,123], pano:11 });

  group('C31','少儿房','入口通高衣柜',[[1849,827,65,224]],'E09-B',[254,29,212,107],'P01 G03',
    [11,60,48,1.27],'立面段宽 1900 · 顶高 2500',
    '入口靠主卧一侧，衣柜与玩具矮柜沿同一面墙布置。门扇开启须避让入户门。',{ motion: [54,57], drawingCard:true });
  group('C32','少儿房','床头转角衣柜',[[1539,827,70,235],[1609,992,112,70]],'E09-A / D',[56,29,127,107],'P01 G03',
    [10,71,46,1.43],'模型门组宽约 1214 + 942 · 门高约 2430',
    '床头与入口之间，WD01 木饰面沿转角连续排纹。投影宽度按两组门板分别列示，见光面及转角另核。',{ motion: [58,62] });
  group('C33','少儿房','床尾玩具矮柜',[[1838,1062,54,269]],'E09-B',[254,29,212,107],'P01 G03',
    [11,48,51,2.05],'约 2240 × 470 · 高 868',
    '入口高柜之后，床尾低位收纳配抽盒。效果图为浅色抽屉面，会审图有开放格，分格待确认。');
  group('C34','少儿房','活动区高柜与开放层架',[[1838,1331,54,102],[1838,1433,54,122]],'E09-B',[254,29,212,107],'P01 G03',
    [11,74,44,1.34],'立面端段 1960 · 顶高 2500',
    '活动区靠窗端，浅色通高门接暖木吊柜和可调层架。平面端部含设备位置，设备与收纳净宽待核。',{ zoneOnly:true });

  group('C35','衣帽间','主卫侧四扇衣柜',[[2044,827,240,71]],'E11-A',[14,24,208,114],'P01 G03',
    [1,25,48,1.33],'模型长 2196 · 深 550 · 顶高 2500',
    '靠主卫门洞，E11-A 标注 WD02 浅色四扇门。效果图与立面图的镜门分侧有差异，门板位置待签认。',{ motion: [50,53] });
  group('C36','衣帽间','床头背柜与镜门',[[2014,1021,329,70]],'E11-C',[14,169,208,113],'P01 G03',
    [35,69,46,1.48],'模型长 2798 · 深 577 · 顶高 2500',
    '背靠主卧床头墙，E11-C 示意镜门与木饰面。镜门分侧和柜内分区待确认，柜背留出壁灯走线位置。',{ motion: [44,49] });
  group('C37','衣帽间','窗前梳妆台与抽柜',[[2430,827,71,200]],'E11-B',[298,24,122,114],'P01 G03',
    [1,35,47,2.08],'约 1700 × 600 · 台高 801',
    '两排衣柜尽端，WD01 暖木梳妆台。窗台高 1100，走线孔和台镜位置避开窗锁。');
  group('C38','主卧','侧窗木纹矮柜',[[2438,1190,53,133]],'E10-B',[275,21,170,123],'P01 G03',
    [2,89,75,1.7],'立面高 420 · 长深待测',
    '休息椅旁的侧窗矮柜，不与窗框连接。软装清单已列木纹长矮柜，此处仅作定位与图纸对照。',{ excludeCost:true, excludeReason:'软装木纹长矮柜已列项' });
  group('C39','主卧','床尾窗下抽柜备选',[[2058,1483,228,60]],'E10-C',[12,168,214,116],'P01 G03',
    [3,76,68,1.67],'模型抽面总宽约 2040 · 高约 347',
    '模型为四抽收纳，E10-C 为 1800 × 500 成品长凳。两者为备选，抽柜无独立施工图，暂不重复计价。',{ motion:[124,127],projection:true,drawingCard:true,excludeCost:true,excludeReason:'与成品长凳二选一' });
  group('C40','主卫','双盆悬空柜',[[2442,570,59,246]],'E12-B',[287,19,145,128],'P16 D06',
    [16,52,57,1.69],'约 2105 × 600 · 台高 798 · 柜底高 283',
    '主卫高窗下，ST02 绿色岩板双盆台与悬空下柜。两侧镜面和窗把手留出开启空间，盆位按实物开孔图复验。',{ motion:[114,117] });
  group('C41','主卫','双扇镜柜与置物槽',[[2277,535,131,35]],'E12-A',[26,19,185,128],'P16 D06',
    [18,50,42,2.06],'模型宽 1120 · 深约 200 · 下口高 1198',
    '坐便背墙向双盆台转角，镜柜下设开放置物槽。预留管线检修空间，镜门与相邻收口一并复核。');

  window.CABINETS = groups;
  window.cabinetCatalog = items => {
    const first = items.findIndex(item => item.type === '定制柜体');
    const rows = items.flatMap((item, baseIndex) => {
      if (baseIndex === first) return groups;
      return item.type === '定制柜体' ? [] : [{ ...item, baseIndex }];
    });
    return first < 0 ? rows.concat(groups) : rows;
  };

  // The elevation rectangles refer to the 494 × 329 sheet previews. The
  // nested viewport clips neighbouring elevations while retaining vector-zoom
  // independent positioning of the corresponding high-resolution sheet.
  function elevation(item) {
    const { sheet: id, focus: [x,y,w,h] } = item.cabinet;
    const src = resource(window.DRAWINGS.find(d=>d.id===id).src);
    return '<svg class="cab-art" aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+
      '<svg width="'+w+'" height="'+h+'" viewBox="'+x+' '+y+' '+w+' '+h+'" overflow="hidden">'+
      '<image href="'+src+'" width="494" height="329" preserveAspectRatio="none"/></svg></svg>';
  }

  // Where a return or a model-only option has no individual R3 elevation,
  // project the actual moving faces. This is a diagram, not a shop drawing.
  function projection(item) {
    const [first,last] = item.motion;
    const panels = (window.MOTIONS||[]).filter(p=>p.id>=first && p.id<=last);
    if (panels.length !== last-first+1) return '';
    const axis = panels[0].kind === 'drawer' || item.id==='C39' ? 0 : 1;
    const start = Math.min(...panels.map(p=>p.bounds[0][axis]));
    const end = Math.max(...panels.map(p=>p.bounds[1][axis]));
    const bottom = Math.min(...panels.map(p=>p.bounds[0][2]));
    const top = Math.max(...panels.map(p=>p.bounds[1][2]));
    const width = end-start, height = top-bottom;
    const scale = Math.min(282/width,163/height);
    const x = (390-width*scale)/2, y = 99-height*scale/2, w = width*scale, h = height*scale;
    const faces = panels.map(({bounds:[a,b]})=>
      '<rect x="'+(x+(a[axis]-start)*scale)+'" y="'+(y+(top-b[2])*scale)+'" width="'+
      (b[axis]-a[axis])*scale+'" height="'+(b[2]-a[2])*scale+'"/>').join('');
    return '<svg class="cab-art" aria-hidden="true" viewBox="0 0 390 240">'+
      '<g fill="'+(axis===0?'#e5cbae':'#f1eee6')+'" stroke="#685f50" stroke-width=".95">'+faces+'</g>'+
      '<path fill="none" stroke="#756e61" stroke-width=".85" d="M'+x+' '+(y+h+7)+'v21m0 -6h'+w+'m0 6v-21'+
      ' M'+(x+w+6)+' '+y+'h19m-5 0v'+h+'m5 0h-19"/>'+
      '<g text-anchor="middle" fill="#443e35" font-size="13"><text x="195" y="'+(y+h+39)+'">'+Math.round(width)+'</text>'+
      '<text x="0" y="0" transform="translate('+(x+w+36)+' 99) rotate(-90)">'+Math.round(height)+'</text></g></svg>';
  }

  window.cabinetCard = item => {
    const {small,x,y,scale} = item.cabinet;
    const shift = n => clamp((50-n)*scale,-50*(scale-1),50*(scale-1));
    const media = item.drawingCard ?
      '<span class="cab-flat">'+(item.projection && projection(item) || elevation(item))+'</span>' :
      '<span class="cab-zoom" style="transform:translate('+shift(x)+'%,'+shift(y)+'%) scale('+scale+')">'+
      '<img loading="lazy" alt="" src="'+resource(small)+'" style="object-position:'+x+'% '+y+'%"></span>';
    return '<span class="cab-card">'+media+'<span class="cab-num">'+item.id+'</span></span>';
  };

  const fullPlan = '0 0 2588 1613';
  const clamp = (n, lo, hi) => Math.max(lo,Math.min(n,hi));
  function locator(item) {
    const {plan} = item.cabinet;
    const left = Math.min(...plan.map(r=>r[0])), top = Math.min(...plan.map(r=>r[1]));
    const right = Math.max(...plan.map(r=>r[0]+r[2])), bottom = Math.max(...plan.map(r=>r[1]+r[3]));
    const x = (left+right)/2, y = (top+bottom)/2;
    const w = Math.ceil(Math.max(805,right-left+340,(bottom-top+218)*2588/1613));
    const h = Math.round(w*1613/2588);
    const closeUp = [clamp(Math.round(x-w/2),0,2588-w),clamp(Math.round(y-h/2),0,1613-h),w,h].join(' ');
    const shapes = plan.map(([u,v,a,b])=>item.island ?
      '<path d="M928 406H1035Q1056 406 1050 429L990 635Q986 652 970 652H928Q911 652 911 635V423Q911 406 928 406Z"/>' :
      '<rect x="'+u+'" y="'+v+'" width="'+a+'" height="'+b+'"/>').join('');
    // Anchor the locator to the first run (not the empty middle of an L).
    const [u,v,a,b] = plan[0];
    const px = u+a/2, py = v+b/2, angle = py<225?180:0;
    return '<svg class="cab-art cab-plan" aria-hidden="true" data-local="'+closeUp+'" viewBox="'+fullPlan+'">'+
      '<image href="'+resource('doc/plan.webp')+'" width="2588" height="1613"/>'+
      '<g class="cab-area" '+(item.zoneOnly?'stroke-dasharray="14 9"':'')+'>'+shapes+'</g>'+
      '<g class="cab-pin" transform="translate('+px+' '+py+') rotate('+angle+')">'+
      '<path d="M0 0 Q-70 -76 -70 -108 A70 70 0 1 1 70 -108 Q70 -76 0 0Z"/><circle cy="-108" r="23"/></g></svg>';
  }

  const linkNames = {P01:'布置平面',P18:'厨区放大',P16:'四卫放大',P10:'给排水',G03:'饰面表',
    E02:'电视墙展开',E03:'背墙展开',D01:'收口大样',D02:'柜体大样',D03:'吊顶大样',D04:'设备大样',D06:'台盆大样'};
  function drawingLink(id,label) {
    return '<button type="button" data-cab-sheet="'+id+'"><span>'+id+'</span>'+label+icon('diagonal')+'</button>';
  }

  window.cabinetDetails = (item,selection,total) => {
    const {sheet: id,view,links} = item.cabinet;
    const diagram = item.projection && projection(item);
    const title = item.zoneOnly ? '位置范围示意' : '柜体定位';
    const elevationLabel = id+' · '+view+(item.id==='C39'?'　成品凳对照':'　立面原图');
    const scene = item.pano ?
      textbtn('room:'+item.pano,'进入全景','panorama','cab-scene') :
      textbtn('itemScene','所在空间','photo','cab-scene');
    const rightSide = diagram ?
      '<div class="cab-tile"><span class="cab-media">'+diagram+'</span><span class="cab-caption">模型面板投影 · 待深化</span></div>' :
      '<button class="cab-tile" data-cab-sheet="'+id+'" type="button"><span class="cab-media">'+elevation(item)+
      '</span><span class="cab-caption">'+elevationLabel+'<span>查看整图'+icon('full')+'</span></span></button>';
    popup('<div class="pieceDialog cab-dialog">'+
      '<div class="cab-head"><div><div class="cab-label">'+item.id+'　/　'+item.type+'　/　'+item.room+
      '</div><h2>'+item.name+'</h2></div>'+scene+'</div>'+
      '<div class="cab-pair"><button class="cab-tile" type="button" data-cab-zoom aria-pressed="false">'+
      '<span class="cab-media">'+locator(item)+'</span><span class="cab-caption">'+title+
      '<span class="cab-toggle">放大局部'+icon('search')+'</span></span></button>'+rightSide+'</div>'+
      '<div class="cab-measures">'+item.size+' <small>mm</small></div><p class="cab-note">'+item.spec+'</p>'+
      '<div class="cab-links">'+drawingLink(id,diagram?(item.id==='C39'?'成品凳对照':'组合立面'):'立面图')+
      links.map(ref=>drawingLink(ref,linkNames[ref])).join('')+'</div>'+
      '<div class="cab-foot"><span>R3 会审版 · 尺寸待复核，不作下单依据</span><div class="turn">'+
      btn('pieceBack','上一项','prev')+'<span>'+pad(selection+1)+' / '+pad(total)+'</span>'+
      btn('pieceNext','下一项','next')+'</div></div></div>');
    const panel = $('.cab-dialog',sheet);
    panel.onclick = e => {
      const target = e.target.closest('[data-cab-sheet]');
      if (target) return window.openDrawing(target.dataset.cabSheet);
      const zoom = e.target.closest('[data-cab-zoom]');
      if (!zoom) return;
      const active = zoom.getAttribute('aria-pressed') !== 'true';
      zoom.setAttribute('aria-pressed',String(active));
      const plan = $('.cab-plan',zoom);
      plan.setAttribute('viewBox',active?plan.dataset.local:fullPlan);
      $('.cab-toggle',zoom).innerHTML = active ? '全屋位置'+icon('focus') : '放大局部'+icon('search');
    };
  };

})();
