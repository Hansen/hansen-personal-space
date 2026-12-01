// Desktop window lifecycle: docked -> floating/maximized -> minimized/closed -> restored.
export function initDesktopWindows() {
  const taskbar = document.querySelector('.taskbar');
  const start = taskbar.querySelector('a');
  const startButton = document.createElement('button');
  startButton.className = 'desktop-start';
  startButton.textContent = '✳ Start';
  startButton.setAttribute('aria-expanded', 'false');
  startButton.setAttribute('aria-controls', 'desktop-start-menu');
  start.replaceWith(startButton);
  taskbar.querySelector('span').remove();
  const tasks = document.createElement('div');
  tasks.className = 'desktop-tasks'; tasks.setAttribute('aria-label', '打开的窗口');
  taskbar.insertBefore(tasks, taskbar.querySelector('time'));
  const launcher = document.createElement('div');
  launcher.id = 'desktop-start-menu'; launcher.hidden = true;
  launcher.innerHTML = '<strong>TW / 我的桌面</strong><p>打开窗口</p><div class="launch-list"></div><button class="arrange-windows">整理桌面 / 恢复所有窗口</button><a href="#home">返回主页</a>';
  document.body.append(launcher);
  const status = document.querySelector('#toast');
  let toastTimer, topZ = 40, active = null;
  const windows = [];
  function announce(text) {status.textContent = text;status.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>status.classList.remove('show'),2200)}
  function closeStart() {launcher.hidden=true;startButton.setAttribute('aria-expanded','false')}
  startButton.onclick = () => {launcher.hidden=!launcher.hidden;startButton.setAttribute('aria-expanded',String(!launcher.hidden));if(!launcher.hidden)launcher.querySelector('button')?.focus()};
  document.addEventListener('pointerdown', e => {if(!launcher.contains(e.target)&&!startButton.contains(e.target))closeStart()});
  document.addEventListener('keydown', e => {if(e.key==='Escape'&&!launcher.hidden){closeStart();startButton.focus()}});
  launcher.querySelector('a').onclick=closeStart;
  function focusWindow(w) {
    active=w; w.el.style.zIndex=String(++topZ);
    windows.forEach(v=>{v.el.classList.toggle('window-active',v===w);v.task.setAttribute('aria-pressed',String(v===w&&v.state!=='minimized'&&v.state!=='closed'))});
  }
  function bounds(w,x,y) {
    const r=w.el.getBoundingClientRect();
    return {x:Math.max(8,Math.min(x,Math.max(8,innerWidth-r.width-8))),y:Math.max(72,Math.min(y,Math.max(72,innerHeight-90)))};
  }
  function position(w,x,y) {const p=bounds(w,x,y);w.el.style.left=p.x+'px';w.el.style.top=p.y+'px'}
  function placeholder(w) {
    if(w.holder)return;
    const r=w.el.getBoundingClientRect();
    const holder=document.createElement('div');holder.className='window-placeholder';
    if(w.el.classList.contains('note-window'))holder.classList.add('note-placeholder');
    holder.style.height=r.height+'px';
    holder.innerHTML='<button type="button"></button>';
    holder.querySelector('button').textContent='▣ 打开 '+w.name;
    holder.querySelector('button').onclick=()=>restore(w);
    w.el.before(holder);w.holder=holder;
  }
  function float(w) {
    if(w.state==='floating'||w.state==='maximized')return;
    const r=w.el.getBoundingClientRect();placeholder(w);
    document.body.append(w.el);w.el.classList.add('desktop-floating');
    w.el.style.width=Math.min(r.width,innerWidth-16)+'px';
    w.state='floating';position(w,r.left,r.top);
  }
  function dock(w) {
    w.el.hidden=false;w.task.hidden=false;
    if(w.holder){w.holder.replaceWith(w.el);w.holder=null}
    w.el.classList.remove('desktop-floating','desktop-maximized');
    for(const key of ['width','height','left','top'])w.el.style[key]='';
    w.state='docked';w.resume=null;w.maxButton.textContent='□';w.maxButton.setAttribute('aria-label','最大化 '+w.name);
    focusWindow(w);
  }
  function restore(w) {
    if(w.state==='closed'){dock(w)}
    else if(w.state==='minimized'){w.state=w.resume||'docked';w.el.hidden=false;w.task.hidden=false;
      if(w.state==='docked'&&w.holder){w.holder.replaceWith(w.el);w.holder=null}
      if(w.state==='floating')position(w,parseFloat(w.el.style.left)||8,parseFloat(w.el.style.top)||72);
      focusWindow(w);
    }else focusWindow(w);
    if(w.state==='docked')w.el.scrollIntoView({block:'center',behavior:'instant'});
    w.handle.focus({preventScroll:true});closeStart();
  }
  function minimize(w) {
    placeholder(w);w.resume=w.state;w.state='minimized';w.el.hidden=true;
    w.task.setAttribute('aria-pressed','false');w.task.classList.add('task-minimized');w.task.focus();
    announce(w.name+' 已最小化，点击任务栏恢复');
  }
  function close(w) {
    placeholder(w);w.state='closed';w.el.hidden=true;w.task.hidden=true;
    if(active===w)active=null;
    w.holder.querySelector('button').focus({preventScroll:true});
    announce(w.name+' 已关闭，可从 Start 菜单重新打开');
  }
  function maximize(w) {
    if(w.state==='maximized'){dock(w);w.el.scrollIntoView({block:'center',behavior:'instant'});return}
    float(w);w.state='maximized';w.el.classList.add('desktop-maximized');
    w.maxButton.textContent='❐';w.maxButton.setAttribute('aria-label','还原 '+w.name);focusWindow(w);
  }
  const targets=[...document.querySelectorAll('.computer-window,.note-window,.project')];
  targets.forEach((el,index)=>{
    const handle=el.querySelector('.window-title,.project-window-title');
    const name=index===0?'imagination.exe':index===1?'a-note.txt':el.querySelector('.project-window-title>span').textContent.replace('▣ ','');
    const w={el,handle,name,state:'docked',holder:null,resume:null};windows.push(w);
    el.classList.add('desktop-window');el.dataset.windowId=String(index);
    handle.replaceChildren();handle.tabIndex=0;handle.setAttribute('aria-label',name+' 标题栏，可拖动或用方向键移动');handle.title='拖动移动 · 双击最大化 · 方向键微调';
    const label=document.createElement('span');label.className='desktop-window-name';label.textContent='▣ '+name;handle.append(label);
    const controls=document.createElement('span');controls.className='window-controls';handle.append(controls);
    [['─','最小化',minimize],['□','最大化',maximize],['×','关闭',close]].forEach(([symbol,title,action])=>{const b=document.createElement('button');b.type='button';b.textContent=symbol;b.setAttribute('aria-label',title+' '+name);b.title=title;b.onclick=e=>{e.stopPropagation();action(w)};controls.append(b);if(title==='最大化')w.maxButton=b});
    const task=document.createElement('button');w.task=task;task.className='desktop-task';task.textContent='▣ '+name;task.title=name;task.setAttribute('aria-label','任务栏 '+name);task.setAttribute('aria-pressed','false');task.onclick=()=>{task.classList.remove('task-minimized');if(active===w&&w.state!=='minimized'&&w.state!=='closed'){const r=el.getBoundingClientRect();if(r.top>=64&&r.top<innerHeight-40){minimize(w);return}}restore(w)};tasks.append(task);
    const launch=document.createElement('button');launch.textContent='▣ '+name;launch.onclick=()=>restore(w);launcher.querySelector('.launch-list').append(launch);
    el.addEventListener('pointerdown',()=>focusWindow(w));
    handle.addEventListener('dblclick',e=>{if(!e.target.closest('button'))maximize(w)});
    handle.addEventListener('keydown',e=>{if(e.target!==handle||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(w.state==='maximized')return;float(w);focusWindow(w);const step=e.shiftKey?30:10;position(w,parseFloat(el.style.left)+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),parseFloat(el.style.top)+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0))});
    let drag=null;
    handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button')||w.state==='maximized')return;drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,moving:false};handle.setPointerCapture(e.pointerId);handle.focus({preventScroll:true});e.preventDefault()});
    handle.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.moving){if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4)return;float(w);const r=el.getBoundingClientRect();drag.x=r.left;drag.y=r.top;drag.moving=true;el.classList.add('window-dragging');handle.setPointerCapture(e.pointerId)}position(w,drag.x+e.clientX-drag.startX,drag.y+e.clientY-drag.startY)});
    const endDrag=()=>{drag=null;el.classList.remove('window-dragging')};handle.addEventListener('pointerup',endDrag);handle.addEventListener('pointercancel',endDrag);handle.addEventListener('lostpointercapture',endDrag);
  });
  launcher.querySelector('.arrange-windows').onclick=()=>{windows.forEach(w=>{dock(w);w.task.classList.remove('task-minimized')});closeStart();document.querySelector('#home').scrollIntoView({behavior:'instant'});announce('窗口已恢复到初始位置')};
  addEventListener('resize',()=>windows.forEach(w=>{if(w.state==='floating'){w.el.style.width=Math.min(parseFloat(w.el.style.width),innerWidth-16)+'px';position(w,parseFloat(w.el.style.left),parseFloat(w.el.style.top))}}));
}
