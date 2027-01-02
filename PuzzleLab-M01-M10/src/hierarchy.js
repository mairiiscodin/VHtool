function renderHierarchy(){
  const host=$('#objects');if(!host)return;host.replaceChildren();
  if(mode==='play'){host.append(el('div',{className:'muted',textContent:'Đang playtest · xem Debug bên phải.'}));return;}
  const type=$('#objType').value, q=filterText.toLowerCase(), objects=sceneById(cur).objects;
  $('#objCount').textContent=objects.length+' object';
  for(const o of objects){if(type&&o.type!==type)continue;if(q&&!((o.id+' '+displayName(o)+' '+TYPES[o.type].label).toLowerCase().includes(q)))continue;
    const color=el('span',{className:'typeDot'});color.style.background=o.color||TYPES[o.type].color;
    const b=el('button',{className:'objectRow'+(isSelected(o.id)?' active':''),title:o.id,onclick:e=>select(o.id,{toggle:e.shiftKey||e.ctrlKey||e.metaKey,group:true}),ondblclick:()=>focusObject(o)},color,el('span',{textContent:displayName(o)}),el('small',{textContent:[o.group,o.editorLocked?'🔒':'',o.editorHidden?'Ẩn':'',o.id].filter(Boolean).join(' · ')})); host.append(b);
  }
  if(!host.childElementCount)host.append(el('div',{className:'muted',textContent:'Không tìm thấy object.'}));
}
function renderContext(){
  const s=scene();const b=worldBounds(s);$('#sceneInfo').textContent=s.name+' · '+Math.round(b.maxX-b.minX)+' × '+Math.round(b.maxY-b.minY)+' (nội dung)';
  $('#projectTitle').textContent=P.title||'Dự án puzzle'; $('#objective').textContent=s.objective||'';
  $('#bHint').hidden=mode!=='play'||!s.hints?.length;
  $('#bRedo').disabled=mode==='play'||!redoStack.length;
  $('#bCheck').disabled=mode==='play';$('#bLevels').disabled=mode==='play';
  $('#objType').disabled=mode==='play';
  $('#objSearch').disabled=mode==='play';$('#sceneSettings').disabled=mode==='play';$('#paletteSearch').disabled=mode==='play';
  renderHierarchy();
}
function showModal(title,content){keys.clear();const d=$('#dialog');$('#dialogTitle').textContent=title;$('#dialogContent').replaceChildren(content);if(!d.open)d.showModal();}
function closeModal(){const d=$('#dialog');if(d.open)d.close();}
function showChecks(){
  const list=lint(P), errors=list.filter(x=>x.level==='error').length,warns=list.length-errors;
  const wrap=el('div',{},el('p',{className:'muted',textContent:errors+' lỗi · '+warns+' cảnh báo. Kiểm tra tĩnh ID, rule, reference, hình học; không chứng minh màn giải được.'}));
  if(!list.length)wrap.append(el('div',{className:'success',textContent:'Không phát hiện lỗi cấu trúc hoặc tham chiếu.'}));
  for(const x of list){wrap.append(el('button',{className:'checkRow '+x.level,textContent:(x.level==='error'?'LỖI · ':'CẢNH BÁO · ')+x.text,onclick:()=>{if(x.sid){cur=x.sid;selId=x.oid||null;renderAll();if(x.oid)focusObject(objById(x.oid));else fitScene();closeModal();}}}));}
  showModal('Kiểm tra dự án',wrap);
}
function chooseLevel(){
  const levels=[...editorLevels,['pump','01','Trạm bơm bỏ hoang','Ghép 2 vật phẩm · leo tầng · van nước','Dễ'],['dog','02','Người bạn bốn chân','Chó hỗ trợ · khe hẹp · công tắc áp lực','Vừa'],['team','03','Tín hiệu cuối cùng','Đổi nhân vật · kỹ năng theo vai trò','Khó'],['stealth','04','Đêm ở ga hàng','Đánh lạc hướng · AI nhận biết · ném vật','Khó'],['world','05','Thám hiểm giếng máy','World tự do · X/Y âm · nhiều tầng','Mới'],['legacy','GỐC','Demo cũ','Ném đồ · lén lút · đẩy thùng','Tham khảo']];
  const wrap=el('div',{className:'levelGrid'});
  for(const [k,n,title,desc,diff] of levels){const b=el('button',{className:'levelCard',onclick:()=>{if(!confirm('Nạp màn này? Hãy xuất JSON trước nếu muốn giữ dự án hiện tại.'))return;closeModal();replaceProject(labLevel(k));}},el('small',{textContent:n+' / '+diff}),el('strong',{textContent:title}),el('span',{textContent:desc}));wrap.append(b);}
  showModal('Thư viện màn chơi',wrap);
}
function showHints(){const hints=scene().hints||[];if(!hints.length)return;hintStep=Math.min(hints.length,hintStep+1);const wrap=el('div',{},...hints.slice(0,hintStep).map((h,i)=>el('p',{textContent:(i+1)+'. '+h})));if(hintStep<hints.length)wrap.append(el('button',{textContent:'Gợi ý tiếp theo',onclick:showHints}));showModal('Gợi ý '+hintStep+'/'+hints.length,wrap);}
function renameObject(oldId,newId){for(const o of allObjs()){for(const r of o.rules||[]){r.fx=(r.fx||'').split('\n').map(line=>{const m=line.trim().match(/^(hide|show)\s+(\S+)$/i);if(m&&m[2]===oldId)return m[1]+' '+newId;const a=line.trim().match(/^(say|pic)\s+@(\S+)(.*)$/i);if(a&&a[2]===oldId)return a[1]+' @'+newId+a[3];return line;}).join('\n');}}}
function renderProjectExtra(pn,sc){
  pn.append(H('Playtest'),row('Tên dự án',inp(P.title,v=>{P.title=v;$('#projectTitle').textContent=v;})),row('Mục tiêu',inp(sc.objective,v=>{sc.objective=v;$('#objective').textContent=v;})),row('Chó đồng hành',chk(sc.dog,v=>sc.dog=v)));
  pn.append(row('Zoom playtest (0.15–3)',inp(sc.playZoom??1,(v,input)=>{
    sc.playZoom=Math.max(.15,Math.min(3,v));
    input.value=sc.playZoom;
  },'number',{min:.15,max:3,step:.05})));
  const ta=el('textarea',{rows:3,value:(sc.hints||[]).join('\n'),placeholder:'Mỗi dòng một gợi ý, từ nhẹ tới rõ.'});ta.onchange=()=>{sc.hints=ta.value.split('\n').filter(x=>x.trim());save();};pn.append(row('Gợi ý',ta));
  pn.append(H('Công thức ghép đồ'),note('Tắt Cầm 1 món. Chọn 2 nguyên liệu khác nhau, kết quả khác với cả hai.'));
  (P.recipes||[]).forEach((r,i)=>{const b=el('div',{className:'recipeEdit'},row('Nguyên liệu A',sel(itemOpts('—'),r.a,v=>r.a=v)),row('Nguyên liệu B',sel(itemOpts('—'),r.b,v=>r.b=v)),row('Tạo thành',sel(itemOpts('—'),r.out,v=>r.out=v)),el('button',{textContent:'Xóa công thức',onclick:()=>{P.recipes.splice(i,1);save();renderPanel();}}));pn.append(b);});
  pn.append(el('button',{textContent:'＋ Thêm công thức',onclick:()=>{P.recipes.push({a:'',b:'',out:''});save();renderPanel();}}));
}
function addRuleTemplates(o,pn){
  const options=[['','Thêm mẫu luật…'],['toggle','Công tắc bật flag'],['finish','Kết thúc màn'],['checkpoint','Checkpoint']];if(onOpts(o.type).includes('use'))options.splice(2,0,['require','Dùng vật phẩm để ẩn vật cản']);
  if(o.type==='dogpost')options.push(['dog','Chó giữ / nhả chốt']);
  const select=el('select');options.forEach(([value,textContent])=>select.append(el('option',{value,textContent})));
  select.onchange=()=>{const v=select.value;if(!v)return;const events=onOpts(o.type), on=events.includes('interact')?'interact':events[0], flag=o.id+'_on';let rules=[];
    if(v==='toggle')rules=[R(on,'!'+flag,'set '+flag),R(on,flag,'unset '+flag)];
    if(v==='require'&&events.includes('use'))rules=[R('use','','hide\nset '+flag,P.items[0]?.id||''),R(on,'','say Cần vật phẩm phù hợp.')];
    if(v==='finish')rules=[R(on,'','end Hoàn thành!')];
    if(v==='checkpoint')rules=[R(on,'','checkpoint')];
    if(v==='dog')rules=[R('dog','','set '+flag),R('release','','unset '+flag)];
    o.rules.push(...rules);save();renderPanel();
  };pn.append(select);
}
