(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = 'daylight-planner-v1';
  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const today = () => dateKey(new Date());
  let selected = today(), filter = 'all', editing = null, state = { tasks: [], notes: {} };
  const notice = message => { $('notice').textContent = message; };
  const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && dateKey(new Date(value+'T12:00:00')) === value;
  function valid(data) {
    return data && Array.isArray(data.tasks) && data.tasks.length <= 20000 && data.notes && typeof data.notes === 'object' && !Array.isArray(data.notes) && Object.entries(data.notes).every(([k,v]) => validDate(k) && typeof v === 'string' && v.length <= 10000) && new Set(data.tasks.map(t=>t.id)).size === data.tasks.length && data.tasks.every(t => t && typeof t.id === 'string' && typeof t.title === 'string' && t.title.trim().length > 0 && t.title.length <= 160 && validDate(t.date) && typeof t.time === 'string' && (t.time === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)) && Number.isInteger(t.duration) && t.duration >= 5 && t.duration <= 1440 && ['Personal','Work','Wellness','Learning'].includes(t.category) && ['Normal','High','Low'].includes(t.priority) && typeof t.done === 'boolean' && typeof t.details === 'string' && t.details.length <= 2000);
  }
  try { const stored = localStorage.getItem(key); if (stored) { const data = JSON.parse(stored); if (!valid(data)) throw Error(); state = data; } } catch { notice('Saved plans could not be loaded. Restore a backup or try again.'); }
  function save() { try { localStorage.setItem(key, JSON.stringify(state)); $('save-status').textContent = 'Saved on this device'; } catch { $('save-status').textContent = 'Not saved — export a backup'; notice('Browser storage is unavailable or full. Export a backup before closing.'); } }
  function move(days) { const d = new Date(selected+'T12:00:00'); d.setDate(d.getDate()+days); selected = dateKey(d); render(); }
  function node(tag, className, text) { const el=document.createElement(tag); if(className) el.className=className; if(text !== undefined) el.textContent=text; return el; }
  function render() {
    const date = new Date(selected+'T12:00:00');
    $('month').textContent = date.toLocaleDateString(undefined,{month:'long',year:'numeric'});
    $('day-title').textContent = selected===today() ? 'Today, at your pace' : date.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});
    const start = new Date(date); start.setDate(start.getDate()-((start.getDay()+6)%7)); $('week').replaceChildren();
    for(let i=0;i<7;i++) { const d = new Date(start); d.setDate(d.getDate()+i); const value=dateKey(d); const b=node('button',`date${value===selected?' selected':''}${value===today()?' is-today':''}`); b.append(node('span','',d.toLocaleDateString(undefined,{weekday:'short'})),node('b','',String(d.getDate()))); b.setAttribute('aria-label',d.toLocaleDateString(undefined,{dateStyle:'full'})); b.setAttribute('aria-pressed',String(value===selected)); b.onclick=()=>{selected=value;render();}; $('week').append(b); }
    const tasks=state.tasks.filter(t=>t.date===selected).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
    const done=tasks.filter(t=>t.done).length, percent=tasks.length?Math.round(done/tasks.length*100):0;
    $('percent').replaceChildren(document.createTextNode(percent+'%'),node('small','','complete')); $('ring').style.background=`conic-gradient(#346b51 ${percent}%,#dce4d4 0)`;
    $('progress-text').textContent=`${done} of ${tasks.length} activities complete`; $('notes').value=state.notes[selected]||'';
    const visible=tasks.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done)); $('tasks').replaceChildren();
    if(!visible.length) { const empty=node('div','empty'); empty.append(node('span','','✧'),node('strong','',tasks.length?'A little breathing room.':'A fresh day, a fresh start.'),node('div','',tasks.length?'No activities in this view.':'Add your first activity and give your day a little direction.')); $('tasks').append(empty); }
    visible.forEach(t=>{ const card=node('article','task'+(t.done?' done':'')),check=node('input'); check.type='checkbox'; check.checked=t.done; check.setAttribute('aria-label','Complete '+t.title); check.onchange=()=>{t.done=check.checked;save();render();}; const content=node('div','task-content'),meta=node('div','task-meta'); content.append(node('h3','',t.title)); meta.append(node('span','',`${t.time || 'Anytime'} · ${t.duration} min`),node('span','tag '+t.category,t.category)); if(t.priority!=='Normal')meta.append(node('span',t.priority==='High'?'high':'',t.priority+' priority')); content.append(meta); if(t.details)content.append(node('p','details',t.details)); const actions=node('div','task-actions'),edit=node('button','','Edit'),del=node('button','','Delete'); edit.setAttribute('aria-label','Edit '+t.title); del.setAttribute('aria-label','Delete '+t.title); edit.onclick=()=>open(t); del.onclick=()=>{if(confirm('Delete “'+t.title+'”?')){state.tasks=state.tasks.filter(x=>x.id!==t.id);save();render();}}; actions.append(edit,del);card.append(check,content,actions);$('tasks').append(card); });
    document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===filter);b.setAttribute('aria-pressed',String(b.dataset.filter===filter));});
  }
  function open(task) { editing=task?task.id:null; $('activity-form').reset(); $('editor-title').textContent=task?'Edit your activity':'A little intention'; ['title','time','duration','category','priority','details'].forEach(k=>{ if(task)$(k).value=task[k]; }); $('editor').showModal(); $('title').focus(); }
  $('add').onclick=()=>open(); $('close').onclick=()=>$('editor').close(); $('prev').onclick=()=>move(-7); $('next').onclick=()=>move(7); $('today').onclick=()=>{selected=today();render();};
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render();});
  $('activity-form').onsubmit=e=>{e.preventDefault(); const title=$('title').value.trim(); if(!title){$('title').setCustomValidity('Please enter an activity.');$('title').reportValidity();return;} const original=state.tasks.find(t=>t.id===editing); const task={id:editing||(globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random()),date:selected,done:original?.done||false,title,time:$('time').value,duration:Number($('duration').value),category:$('category').value,priority:$('priority').value,details:$('details').value.trim()}; if(original)Object.assign(original,task);else state.tasks.push(task);save();render();$('editor').close();};
  $('title').oninput=()=>$('title').setCustomValidity('');
  $('notes').oninput=()=>{state.notes[selected]=$('notes').value;save();};
  $('export').onclick=()=>{ const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=node('a');a.href=url;a.download='daylight-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); };
  $('import').onchange=async e=>{ const file=e.target.files[0]; if(!file)return; try {if(file.size>10000000)throw Error();const data=JSON.parse(await file.text());if(!valid(data))throw Error();if(confirm('Replace all current activities and notes with this backup?')){state=data;save();render();notice('Backup restored.');}}catch{notice('This backup is invalid. Your current plans have been kept.');}finally{e.target.value='';} };
  render();
})();
