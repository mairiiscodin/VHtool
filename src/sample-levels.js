const editorLevels=[
  ['crossing','06','Tuyến vận chuyển','Hành lang dài · công tắc · checkpoint','Dễ'],
  ['tower','07','Tháp đo gió','Ba tầng · thang · cầu chì','Vừa'],
  ['sluice','08','Cống phân lưu','Xuống hố · quay lại · ghép · chuyển scene','Vừa'],
  ['mechanics','09','Thử cơ chế M01–M10','Cúi · trèo · nhặt đồ · zoom · ná thun và ném tay','Thử nghiệm']
];

function editorLevel(key){
  const base={schemaVersion:5,singleItem:false,items:[],recipes:[]};
  const floor=(id,x,y,w)=>O(id,'platform',x,y,w,20);
  const ladder=(id,x,y,h)=>O(id,'ladder',x,y,36,h);
  const start=(id,x,y)=>O(id,'player',x-15,y-60,30,60);
  const panel=(id,x,y,name,rules)=>O(id,'hotspot',x,y-70,70,70,{name,rules});
  const finish=(id,x,y,condition)=>panel(id,x,y,'Lối thoát',[
    R('interact',condition,'end Hoàn thành màn!'),
    R('interact','','say Hãy mở khóa lối thoát.')
  ]);
  const checkpoint=(id,x,y)=>O(id,'trigger',x,y-95,90,95,{name:'Checkpoint',by:'player',once:true,rules:[R('enter','','checkpoint')]});
  const scene=(id,name,objective,hints,objects,extra={})=>({id,name,objective,hints,objects,groundMode:'platforms',groundY:0,...extra});
  if(key==='mechanics'){
    return {...base,title:'09 · Thử cơ chế M01–M10',singleItem:true,items:[
      I('practice_key','Chìa thử','#ffcc55'),
      I('practice_pebble','Sỏi thử','#a9b6ce',{slingshot:true,throwable:true,noiseRadius:320})
    ],scenes:[{id:'mechanics',name:'Thử cơ chế M01–M10',width:1700,height:560,groundY:460,climbMax:30,autoStand:true,objects:[
        {id:'test_start',type:'player',x:60,y:400,w:30,h:60},
        {id:'test_goal',type:'trigger',name:'Mục tiêu mở đầu',x:45,y:370,w:70,h:100,once:true,rules:[
          {on:'enter',fx:'objective Chui qua trần thấp, trèo bậc và tìm ổ khóa.\nsound chime'}]},
        {id:'test_tunnel',type:'lowceil',name:'S để cúi · W để đứng',x:180,y:360,w:130,h:65},
        {id:'test_step',type:'blocker',name:'W để trèo',x:375,y:430,w:90,h:30},
        {id:'test_key',type:'item',itemId:'practice_key',x:500,y:430,w:30,h:30},
        {id:'test_lock',type:'hotspot',name:'Ổ khóa',x:595,y:405,w:50,h:55,interactRange:35,rules:[
          {on:'use',item:'practice_key',fx:'take practice_key\nset practice_open\nobjectivepic practice_pebble + 🎯\nsound tap'}]},
        {id:'test_gate',type:'blocker',name:'Cổng',x:675,y:340,w:25,h:120,showIf:'!practice_open'},
        {id:'test_pebble',type:'item',itemId:'practice_pebble',showIf:'practice_open',x:735,y:430,w:30,h:30},
        {id:'test_zoom',type:'trigger',name:'Camera vào/ra',x:710,y:350,w:270,h:130,rules:[
          {on:'enter',fx:'zoom 1.3 7 865 410'}, {on:'exit',fx:'zoom 1 7'}]},
        {id:'test_target',type:'hotspot',name:'Đích bắn / ném',x:1110,y:345,w:55,h:115,rules:[
          {on:'hit',item:'practice_pebble',fx:'set practice_hit\nobjective 3 Đã trúng đích!\nsound chime'}]},
        {id:'test_finish',type:'hotspot',name:'Kết thúc thử cơ chế',x:1010,y:402,w:55,h:58,showIf:'practice_hit',rules:[
          {on:'interact',fx:'end Đã hoàn thành màn thử cơ chế!'}]},
        {id:'test_guard',type:'guard',name:'Lính nghe tiếng động',x:1350,y:396,w:36,h:64,dir:'right',hear:330,speed:70},
      ]}]};
  }
  if(key==='crossing'){
    return {...base,title:'06 · Tuyến vận chuyển',scenes:[scene('crossing','Tuyến vận chuyển',
      'Kéo cần tiếp điện và đi tới trạm cuối.',
      ['Đi phải tới cần tiếp điện, bấm E.','Đi tiếp qua checkpoint và qua đoạn dốc. Bấm E ở trạm cuối.'],
      [start('route_start',-3500,0),floor('route_west',-3700,0,4000),
        O('route_slope','platform',300,0,600,20,{slope:-80}),floor('route_east',900,-80,3700),
        panel('route_switch',-1060,0,'Cần tiếp điện',[R('interact','','set route_open\nsay Đã cấp điện.')]),
        checkpoint('route_checkpoint',-370,0),finish('route_end',4260,-80,'route_open')])]};
  }
  if(key==='tower'){
    return {...base,title:'07 · Tháp đo gió',items:[I('fuse','Cầu chì','#dfab59')],scenes:[scene('tower','Tháp đo gió',
      'Lấy cầu chì ở tầng giữa và cấp điện cho trạm đo gió trên đỉnh.',
      ['Dùng W tại thang bên phải, E nhặt cầu chì tầng giữa.','Đi trái tới thang thứ hai. Leo lên, chọn cầu chì bằng phím 1 và bấm E tại tủ điện.','Đi phải rồi E tại lối thoát.'],
      [start('tower_start',0,240),floor('tower_bottom',-330,240,690),ladder('tower_first',240,-30,270),
        floor('tower_mid',-350,-30,685),O('tower_fuse','item',-70,-60,30,30,{itemId:'fuse'}),
        ladder('tower_second',-280,-420,390),floor('tower_top',-350,-420,720),
        panel('tower_relay',-120,-420,'Tủ điện',[R('use','','take fuse\nset tower_on','fuse')]),
        finish('tower_end',260,-420,'tower_on')],{playZoom:.85})]};
  }
  if(key==='sluice'){
    return {...base,title:'08 · Cống phân lưu',
      items:[I('seal','Vòng đệm','#daa963'),I('rod','Trục van','#8ba9be'),I('assembly','Van hoàn chỉnh','#72cbb0')],
      recipes:[{a:'seal',b:'rod',out:'assembly'}],
      scenes:[scene('sluice','Cống phân lưu','Ghép van và mở cửa phòng xả.',
        ['Đi trái khỏi mép sàn, nhặt vòng đệm dưới hố.','Quay phải, leo thang rồi nhặt trục van cạnh trạm.','Bấm G để ghép. Van tự được cầm. Bấm E tại giá lắp rồi đi qua cửa phòng xả.'],
        [start('sluice_start',0,0),floor('sluice_walk',-230,0,870),floor('sluice_pit',-850,210,700),
          ladder('sluice_ladder',-218,0,210),O('sluice_seal','item',-596,180,30,30,{itemId:'seal'}),
          O('sluice_rod','item',125,-30,30,30,{itemId:'rod'}),checkpoint('sluice_cp',200,0),
          panel('sluice_socket',310,0,'Giá lắp van',[R('use','','take assembly\nset sluice_open','assembly')]),
          O('sluice_door','door',490,-90,65,90,{name:'Phòng xả',target:'outflow',cond:'sluice_open',locked:'Hãy lắp van.'})]),
        scene('outflow','Phòng xả','Xuống sàn thấp và mở đường thoát.',
          ['Đi phải khỏi mép sàn. Khi tiếp đất, tiếp tục tới lối thoát rồi bấm E.'],
          [start('outflow_start',-180,-170),floor('outflow_top',-310,-170,320),
            floor('outflow_bottom',-40,70,650),finish('outflow_end',490,70,'sluice_open')],{fallY:420,playZoom:1.15})]};
  }
  return null;
}
