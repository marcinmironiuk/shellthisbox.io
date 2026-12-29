// Public reading map. Article annotations never modify the shared methodology.
window.STBReadingMap = function(host,{machines,nodes,phases,esc}) {
 const $=s=>host.querySelector(s);
 const status={main:'Successful path',rabbit:'Rabbit hole',open:'Inconclusive',unseen:'Not investigated',context:'Context',category:'Service category'};
 // Only the small writeup index is loaded here. Details stay in per-machine JSON.
 const definitions=new Map(nodes.filter(n=>n.enabled!==false).map(n=>[n.id,n]));
 const titles=new Map([...definitions].map(([id,n])=>[id,n.title]));
 const indexed=new Map();
 for(const machine of machines){
  for(const entry of machine.topics){
   const {id,parent}=entry,step=definitions.get(id),phase=entry.phase||step?.stage;
   if(!phases.some(p=>p.id===phase)||(!entry.title&&!step))continue;
   if(!indexed.has(id))indexed.set(id,{
    id,phase,parent,title:titles.get(id)||entry.title,status:['category','unseen'].includes(entry.status)?entry.status:'topic',sources:[]
   });
   const topic=indexed.get(id);
   if(topic.status==='unseen'&&entry.status!=='unseen')topic.status='topic';
   topic.sources.push(machine);
  }
 }
 if(indexed.has('nmap-host-discovery')&&indexed.has('nmap-service-enumeration')){
  const discovery=indexed.get('nmap-host-discovery');
  const service=indexed.get('nmap-service-enumeration');
  indexed.set('known-target-ip',{
   id:'known-target-ip',phase:'discovery',parent:null,
   title:'Known Target IP',status:'topic',sources:[...discovery.sources]
  });
  service.parent=null;
 }
 // The retired guide remains a category in the Lame writeup, not in the catalogue.
 const retiredGuide=indexed.get('file-transfer-shares');
 if(retiredGuide){
  for(const node of indexed.values()){
   if(node.parent===retiredGuide.id)node.parent=retiredGuide.parent;
  }
  indexed.delete(retiredGuide.id);
 }
 const catalog=[...indexed.values()].filter(n=>n.id!=='nmap-host-discovery');
 for(const n of catalog){
  // Ignore a missing or circular parent instead of hiding the entire topic.
  const seen=new Set([n.id]);
  let parent=indexed.get(n.parent);
  if(parent?.phase!==n.phase)n.parent=null;
  while(parent){
   if(seen.has(parent.id)){n.parent=null;break}
   seen.add(parent.id);parent=indexed.get(parent.parent);
  }
  const count=n.sources.length;
  n.caption=count+' writeup'+(count===1?'':'s');
  if(n.id==='known-target-ip')n.caption='Start here when the IP is supplied';
  n.observation=definitions.get(n.id)?.description||(n.status==='unseen'?'Listed but not investigated in ':'Covered in ')+n.sources.map(m=>m.name).join(', ')+'. Select a writeup to read the observations in context.';
 }
 const group=indexed.has('nmap-service-enumeration')?'nmap-service-enumeration':catalog[0]?.id;
 const children=id=>visibleItems().filter(n=>(n.parent||n.branch)===id);
 const byId=id=>indexed.get(id);
 if(!catalog.length){host.append('No published writeup maps yet.');return {load(){},show(){},sync(){},layout(){}}}
 let page=null,items=catalog,picked=byId(group),token=0,zoom=1,collapsed=new Set(),expanded=new Set([group]),expandedOverviews=new Set();
 const minZoom=.05;
 const hiddenGeneralTopics=new Set(['remote-access','ssh','ftp','smb','other-unknown','distccd']);
 const visibleItems=()=>page?items:items.filter(n=>
  !['foothold','post-exploitation'].includes(n.phase)&&!hiddenGeneralTopics.has(n.id));
 const startingHash=location.hash.slice(1);
 const label=n=>status[n.status]||'Topic';
 const opt=m=>'<option value="'+esc(m.slug)+'">'+esc(m.name)+'</option>';
 const heading=$('.rm-title');
 host.innerHTML=`
 <div role="status" class="rm-message"></div>
 <div class="rm-frame">
 <div class="rm-bar">
 <div class="rm-controls"><select aria-label="Select machine"><option value="">All machines</option>${machines.sort((a,b)=>a.name.localeCompare(b.name)).map(opt).join('')}</select>
 <a class="rm-article" hidden>Read writeup ↗</a>
 </div>
 <label class="rm-search"><kbd aria-hidden="true">/</kbd><input type="search" aria-label="Find a topic, port, or service" placeholder="Find a topic, port, service…" list="rm-topics"><datalist id="rm-topics"></datalist></label>
 <button class="rm-focus" data-action="focus" type="button" aria-pressed="false" hidden>Focus path</button>
 </div>
 <div class="rm-canvas">
 <div class="rm-scroll" tabindex="0" aria-label="Interactive technology tree"><div class="rm-sheet"><svg aria-hidden="true"></svg><div class="rm-rows"></div></div></div>
 <div class="rm-overlay">
 <div class="rm-key" aria-label="Map legend"></div>
 <div class="rm-zoom" role="group" aria-label="Map zoom"><button data-action="minus" aria-label="Zoom out">−</button><output></output><button data-action="plus" aria-label="Zoom in">+</button><button data-action="fit" aria-label="Fit map">Fit</button></div>
 </div></div></div>`;
 if(heading)$('.rm-controls').prepend(heading);
 const search=$('.rm-search input'),picker=$('select'),scroller=$('.rm-scroll'),sheet=$('.rm-sheet');
 const focus=$('.rm-focus'),overlay=$('.rm-overlay');
 if(machines.length>8){
  const filter=document.createElement('input');filter.type='search';filter.placeholder='Find a machine…';filter.setAttribute('aria-label','Find a machine');
  filter.oninput=()=>{for(const o of picker.options)o.hidden=!!o.value&&!o.text.toLowerCase().includes(filter.value.toLowerCase())};
  picker.before(filter);
 }
 const categoryStatuses=new Map();
 function tone(n){
  if(!page)return 'topic';
  const statuses=categoryStatuses.get(n);
  if(statuses?.has('main'))return 'main';
  if(statuses?.size===1&&statuses.has('open'))return 'open';
  if(statuses?.size===1&&statuses.has('unseen'))return 'unseen';
  return n.status;
 }
 function chain(n){
  const result=[];
  while(n&&!result.includes(n)){result.unshift(n);n=items.find(x=>x.id===(n.parent||n.branch))}
  return result;
 }
 function sync(){
  const u=new URL(location.href);
  u.searchParams.delete('view');
  if(page)u.searchParams.set('machine',page.slug);else u.searchParams.delete('machine');
  u.searchParams.delete('path');
  u.hash=picked?.id||'';
  if(!page&&picked?.id===group&&!startingHash)u.hash='';
  history.replaceState(null,'',u);
 }
 function reveal(n){
  collapsed.delete(n.phase);
  for(const a of chain(n).slice(0,-1))expanded.add(a.id);
 }
 function card(n,column){
  const kids=children(n.id),open=expanded.has(n.id);
  const title=!page&&n.phase==='discovery'?'Starting point':page||n.status!=='topic'?label(n):kids.length?kids.length+' topics':'Topic';
  const serviceSummary=page?.slug==='htb-lame'&&n.status==='category'?n.serviceSummary:null;
  const caption=serviceSummary?.entries?.length
   ?`<div class="rm-service-summary">${serviceSummary.entries.map(entry=>`<div class="rm-service-row"><code>${esc(entry.port)}</code><span>${esc(entry.name)}</span>${entry.detail?`<em>${esc(entry.detail)}</em>`:''}</div>`).join('')}${serviceSummary.note?`<div class="rm-service-note">${esc(serviceSummary.note)}</div>`:''}</div>`
   :n.caption&&(!page?n.status!=='category':true)?`<span>${esc(n.caption)}</span>`:'';
  const preview=page?n.preview:null;
  const intro=preview?.intro?`<p>${esc(preview.intro)}</p>`:'';
  const lines=Array.isArray(preview?.lines)&&preview.lines.length
   ?`<pre><code>${esc(preview.lines.join('\n'))}</code></pre>`:'';
  const findings=page&&Array.isArray(n.preview?.findings)&&n.preview.findings.length
   ?`<div class="rm-card-findings"><ul>${n.preview.findings.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`:'';
  const writeupLink = page && n.anchor
   ? `<div class="rm-resources rm-writeup-link">${resourceLink('book','Open this section in writeup',page.url+'#'+n.anchor)}</div>`
   : '';
  const hasDetails=Boolean(intro||lines||findings);
  return `<div style="grid-column:${column} / span 4" class="rm-card ${tone(n)}${hasDetails?' rm-finding-card':''}" data-card="${esc(n.id)}">
   <div class="rm-card-heading"><strong>${esc(n.title)}</strong><small>${esc(title)}</small>${caption}</div>
   ${intro||lines?`<div class="rm-card-preview">${intro}${lines}</div>`:''}
   ${findings}${hasDetails?writeupLink:''}${!page&&kids.length?`<button data-toggle="${esc(n.id)}" aria-expanded="${open}" aria-label="${open?'Collapse':'Expand'} ${esc(n.title)}">${open?'−':'+'}</button>`:''}</div>`;
 }
 function overviewCard(n,column){
  const overview=definitions.get(n.id)?.overview;
  if(!overview)return card(n,column);
  const kids=children(n.id),open=expanded.has(n.id);
  const contentOpen=expandedOverviews.has(n.id);
  const label=n.id==='known-target-ip'?'Starting point':n.status==='category'?'Service category':'Topic';
  return `<article style="grid-column:${column} / span 4" class="rm-card rm-overview-card topic${contentOpen?'':' is-collapsed'}" data-card="${esc(n.id)}" tabindex="-1">
   <div class="rm-overview-body">
    <h3>${esc(n.title)}</h3><small>${esc(label)}</small>
    <div id="rm-overview-content-${esc(n.id)}" class="rm-overview-content"${contentOpen?'':' hidden'}>
    <p>${esc(overview.description)}</p><p>${esc(overview.limitations)}</p>
    <h4>What can I determine at this stage?</h4>
    <ul class="rm-questions">${overview.questions.map(question=>'<li>'+esc(question)+'</li>').join('')}</ul>
    <nav class="rm-resources" aria-label="${esc(n.title)} resources">
     ${resourceLink('book','Read More',overview.note)}
     ${!overview.note ? '' : resourceLink('sheet','Cheat Sheet',overview.note+'#cheat-sheet')}
     ${resourceLink('guide','Interactive Methodology',overview.methodology)}
    </nav>
    ${kids.length?`<button class="rm-branch-toggle" data-toggle="${esc(n.id)}" aria-expanded="${open}">${open?'Collapse':'Expand'} related topics</button>`:''}
    </div>
   </div>
   <button class="rm-card-expand" type="button" data-card-expand="${esc(n.id)}" aria-controls="rm-overview-content-${esc(n.id)}" aria-expanded="${contentOpen}" aria-label="${contentOpen?'Close':'Explore'} ${esc(n.title)} details">${contentOpen?'Close':'Explore'} <span aria-hidden="true">${contentOpen?'↑':'→'}</span></button></article>`;
 }
 let links=[];
 function rows(list){
  if(!page&&list.length===1&&list[0].id==='known-target-ip'){
   return '<div class="rm-level rm-discovery-entry" style="--slots:1">'+overviewCard(list[0],1)+'</div>';
  }
  const folded=new Set(list.filter(n=>children(n.id).length&&!expanded.has(n.id)).map(n=>n.id));
  const tree=STBTree(list,folded);
  if(!page&&list[0]?.phase==='enumeration'){
   const entries=tree.levels.flat();
   const left=Math.min(...entries.map(entry=>entry.x));
   const right=Math.max(...entries.map(entry=>entry.x));
   const center=(left+right)/2;
   entries.forEach(entry=>entry.x-=center);
   tree.span=1+right-left;
  }
  for(const [a,b] of tree.edges){
   const n=list.find(x=>x.id===b);
   links.push([a,b,page?tone(n):chain(picked).includes(n)?'chosen':'topic']);
  }
  return tree.levels.map(row=>{
   if(!page&&row.length===1&&row[0].node.id==='nmap-service-enumeration'){
    return '<div class="rm-level rm-enumeration-entry" style="--slots:1">'+overviewCard(row[0].node,1)+'</div>';
   }
   return '<div class="rm-level '+(page?'rm-machine-level':'rm-general-level')+'" style="--slots:'+tree.span+'">'+row.map(({node,x})=>(!page && definitions.get(node.id)?.overview?overviewCard:card)(node,1+Math.round(4*(x+(tree.span-1)/2)))).join('')+'</div>';
  }).join('');
 }
 function render(){
  const list=visibleItems();
  const main=list.filter(n=>n.status==='main');
  const article=$('.rm-article');article.hidden=!page;if(page)article.href=page.url;
  focus.hidden=!page;
  const legend=page?[...new Set(items.map(n=>n.status))].filter(k=>k!=='category'):[];
  const key=$('.rm-key');
  key.hidden=legend.length===0;
  key.innerHTML=legend.map(k=>'<span class="'+k+'">'+(status[k]||'Available')+'</span>').join('');
  $('#rm-topics').innerHTML=list.map(n=>'<option value="'+esc(n.title)+'"></option>').join('');
  links=[];
  const sections=phases.filter(p=>list.some(n=>n.phase===p.id)).map((p,i)=>{
   const members=list.filter(n=>n.phase===p.id);
   const closed=collapsed.has(p.id);
   const title=p.title;
   return {id:p.id,html:`<section class="rm-phase" data-phase="${p.id}"><button data-phase-toggle="${p.id}" aria-expanded="${!closed}">${String(i+1).padStart(2,'0')}　${esc(title)}<span>${closed?'+':'−'}</span></button>${closed?'':rows(members)}</section>`};
  });
  const discovery=sections.find(s=>s.id==='discovery'),enumeration=sections.find(s=>s.id==='enumeration');
  $('.rm-rows').innerHTML=!page&&discovery&&enumeration
   ?`<div class="rm-recon-group">${discovery.html}${enumeration.html}</div>`+sections.filter(s=>s!==discovery&&s!==enumeration).map(s=>s.html).join('')
   :sections.map(s=>s.html).join('');
  if(page)main.slice(1).forEach((n,i)=>{
   if(main[i].phase!==n.phase)links.push([main[i].id,n.id,'main']);
  });
  layout();
 }
 const resourceIcons={
  sheet:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  guide:'M3 6l2 2 4-5M3 16l2 2 4-5M13 6h8m-8 10h8'
 };
 function resourceLink(icon,title,url){
  if(!url)return '';
  const variant=icon==='map'||icon==='guide'?' rm-attack':'';
  return `<a class="rm-resource${variant}" href="${esc(url)}"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${resourceIcons[icon]}"/></svg>${esc(title)}<span aria-hidden="true">→</span></a>`;
 }
 function connectors(){
  const svg=$('.rm-sheet svg'),root=sheet.getBoundingClientRect();
  svg.replaceChildren();
  const positions=new Map([...sheet.querySelectorAll('[data-card]')].map(b=>{
   const r=b.getBoundingClientRect();return [b.dataset.card,{x:(r.left+r.width/2-root.left)/zoom,y:(r.top-root.top)/zoom,end:(r.bottom-root.top)/zoom}];
  }));
  if(!page){
   const known=positions.get('known-target-ip'),service=positions.get('nmap-service-enumeration');
   const discovery=$('.rm-phase[data-phase="discovery"]');
   const recon=$('.rm-phase[data-phase="enumeration"]');
   if(known&&discovery&&recon){
    const discoveryBottom=(discovery.getBoundingClientRect().bottom-root.top)/zoom;
    const mergeY=(known.end+discoveryBottom)/2;
    const targetY=service?service.y:(recon.getBoundingClientRect().top-root.top)/zoom;
    const targetX=service?service.x:known.x;
    if(known.end<mergeY&&mergeY<targetY){
     const outgoing=document.createElementNS(svg.namespaceURI,'path');
     outgoing.setAttribute('d',`M${known.x} ${known.end}C${known.x} ${mergeY} ${targetX} ${mergeY} ${targetX} ${targetY}`);
     outgoing.setAttribute('class','topic');svg.append(outgoing);
    }
   }
  }
  for(const [a,b,k] of [...links].sort((a,b)=>Number(a[2]==='main'||a[2]==='chosen')-Number(b[2]==='main'||b[2]==='chosen'))){
   const from=positions.get(a),to=positions.get(b);if(!from||!to||from.end>=to.y)continue;
   const path=document.createElementNS(svg.namespaceURI,'path');
   const mid=(from.end+to.y)/2;
   const d=`M${from.x} ${from.end}C${from.x} ${mid} ${to.x} ${mid} ${to.x} ${to.y}`;
   path.setAttribute('d',d);path.setAttribute('class',k);svg.append(path);
  }
 }
 function layout(){
  if(!scroller.clientWidth)return;
  sheet.style.zoom=zoom;
  $('.rm-zoom output').textContent=Math.round(zoom*100)+'%';
  requestAnimationFrame(connectors);
 }
 function center(){
  const target=sheet.querySelector('[data-card="'+picked?.id+'"]');
  if(target){
   const r=target.getBoundingClientRect(),s=scroller.getBoundingClientRect();
   scroller.scrollBy(r.left+r.width/2-s.left-s.width/2,r.top+r.height/2-s.top-s.height/2);
  }
 }
 function pick(n,move=true){
  if(!n)return;
  picked=n;reveal(n);render();sync();
  if(move)center();
 }
 function fit(){
  sheet.style.zoom=1;
  const w=sheet.offsetWidth,h=sheet.offsetHeight;
  zoom=Math.max(minZoom,Math.min(1,scroller.clientWidth/w,(scroller.clientHeight-overlay.offsetHeight)/h)*.96);layout();
 }
 function find(){
  const q=search.value.toLowerCase().trim();if(!q)return;
  const searchable=visibleItems();
  const n=searchable.find(n=>n.title.toLowerCase()===q)||searchable.find(n=>n.title.toLowerCase().includes(q))
   ||searchable.find(n=>[n.caption,n.observation,...(n.preview?.lines||[])].some(value=>
    typeof value==='string'&&value.toLowerCase().includes(q)));
  $('.rm-message').textContent=n?'':'No matching topic in this view.';
  if(n){pick(n);search.value=''}
 }
 search.onkeydown=e=>{if(e.key==='Enter')find()};
 document.addEventListener('keydown',e=>{
  if(e.key!=='/'||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();search.focus();
 });
 search.oninput=()=>{if(visibleItems().some(n=>n.title===search.value))find();else $('.rm-message').textContent=''};
 host.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  const d=button.dataset;
  if(d.cardExpand){
   if(expandedOverviews.has(d.cardExpand))expandedOverviews.delete(d.cardExpand);
   else expandedOverviews.add(d.cardExpand);
   render();sync();return;
  }
  if(d.toggle){
   if(expanded.has(d.toggle)){
    expanded.delete(d.toggle);if(chain(picked).some(x=>x.id===d.toggle))picked=items.find(x=>x.id===d.toggle);
   }else{const n=items.find(x=>x.id===d.toggle);reveal(n);expanded.add(n.id);picked=n}
   render();sync();return;
  }
  if(d.phaseToggle){
   const id=d.phaseToggle;
   if(collapsed.has(id))collapsed.delete(id);else collapsed.add(id);
   render();return;
  }
  switch(d.action){
   case 'focus': {
    const active=focus.getAttribute('aria-pressed')!=='true';
    focus.setAttribute('aria-pressed',String(active));
    host.classList.toggle('rm-focus-path',active);
    return;
   }
   case 'minus':case 'plus':zoom=Math.max(minZoom,Math.min(2,zoom+(d.action==='plus' ? .1 : -.1)));layout();return;
   case 'fit':fit();return;
   default:return;
  }
 });
 let drag;
 scroller.onpointerdown=e=>{
  if(e.target.closest('button,a')||e.pointerType!=='mouse')return;
  scroller.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,scroller.scrollLeft,scroller.scrollTop];
 };
 scroller.onpointermove=e=>{if(drag)scroller.scrollTo(drag[2]+drag[0]-e.clientX,drag[3]+drag[1]-e.clientY)};
 scroller.onlostpointercapture=()=>drag=null;
 scroller.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  e.preventDefault();
  const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*scroller.clientHeight:e.deltaY;
  const step=Math.max(-120,Math.min(120,delta));
  const next=Math.max(minZoom,Math.min(2,zoom*Math.exp(-step*.0015)));
  if(next===zoom)return;
  const bounds=scroller.getBoundingClientRect();
  const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
  const mapX=(scroller.scrollLeft+x)/zoom,mapY=(scroller.scrollTop+y)/zoom;
  zoom=next;layout();
  scroller.scrollLeft=mapX*zoom-x;
  scroller.scrollTop=mapY*zoom-y;
 },{passive:false});
 const frame=$('.rm-frame');
 function sizeFrame(){
  const top=frame.getBoundingClientRect().top+window.scrollY;
  frame.style.setProperty('--map-top',Math.ceil(top)+'px');
 }
 sizeFrame();
 window.addEventListener('resize',sizeFrame);
 const header=document.querySelector('header');
 if(header)new ResizeObserver(sizeFrame).observe(header);
 new ResizeObserver(layout).observe(scroller);
 new ResizeObserver(()=>scroller.style.setProperty('--rm-overlay-space',overlay.offsetHeight+'px')).observe(overlay);
 new ResizeObserver(connectors).observe(sheet);
 async function load(slug,initial=false){
  const next=machines.find(m=>m.slug===slug),id=++token;
  let data=catalog;
  $('.rm-message').textContent=next?'Loading '+next.name+'…':'';
  try{
   if(next){
    const res=await fetch(next.src);if(!res.ok)throw Error();
    data=await res.json();
    if(!data.length)throw Error();
    if(typeof data[0]==='string')data=data.map(k=>byId(k)).filter(Boolean).map(n=>({...n,status:'main',anchor:''}));
    if(!data.length||!data.some(n=>n.status==='main'))throw Error();
   }
  }catch{
   if(id!==token)return;
   $('.rm-message').textContent='This machine map is unavailable. Showing the previous view.';
   picker.value=page?.slug||'';sync();return;
  }
  if(id!==token)return;
  page=next;picker.value=page?.slug||'';
  focus.setAttribute('aria-pressed','false');
  host.classList.remove('rm-focus-path');
  if(page)data=data.map(n=>({...n,title:n.phase==='discovery'&&n.id==='nmap-host-discovery'?n.title:titles.get(n.id)||n.title}));
  if(page&&data.some(n=>n.id==='nmap-host-discovery'&&n.phase!=='discovery')&&data.some(n=>n.id==='nmap-service-enumeration')){
   const discovery=data.find(n=>n.id==='nmap-host-discovery');
   const service=data.find(n=>n.id==='nmap-service-enumeration');
   const insertAt=data.indexOf(service);
   data.splice(insertAt,0,{
    id:'known-target-ip',title:'I Know the Target IP',caption:'Target address supplied',
    parent:discovery.id,phase:discovery.phase,status:'context'
   });
   service.parent='known-target-ip';
  }
  items=data;
  // Use the full journey so collapsed branches keep their path colour.
  categoryStatuses.clear();
  for(const step of items){
   if(!page||step.status==='category')continue;
   for(const ancestor of chain(step)){
    if(ancestor.status!=='category')continue;
    if(!categoryStatuses.has(ancestor))categoryStatuses.set(ancestor,new Set());
    categoryStatuses.get(ancestor).add(step.status);
   }
  }
  const requested=initial?visibleItems().find(n=>n.id===startingHash):null;
  picked=requested||(page?items.find(n=>n.branch&&n.status==='main')||items[0]:byId(group));
  collapsed=new Set(page?[]:phases.slice(1).map(p=>p.id));
  expanded=new Set(items.map(n=>n.id));reveal(picked);search.value='';zoom=1;
  $('.rm-message').textContent='';render();sync();sizeFrame();
  if(!page||!requested)fit();
  scroller.scrollTop=0;scroller.scrollLeft=(scroller.scrollWidth-scroller.clientWidth)/2;
  if(requested)center();
 }
 picker.onchange=()=>load(picker.value);
 return {load};
};
