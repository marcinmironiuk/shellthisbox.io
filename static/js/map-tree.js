// Coordinates in card slots. A subtree owns the horizontal space of its leaves.
window.STBTree = function(list, folded = new Set()) {
 const ids=new Set(list.map(n=>n.id)), children=new Map(), parents=new Map();
 const roots=[];
 for(const n of list){
  const parent=n.parent||n.branch||(n.id==='nmap-service-enumeration'?(ids.has('known-target-ip')?'known-target-ip':'nmap-host-discovery'):null);
  if(!ids.has(parent)||parent===n.id){roots.push(n);continue}
  parents.set(n.id,parent);
  if(!children.has(parent))children.set(parent,[]);
  children.get(parent).push(n);
 }
 const levels=[],edges=[],seen=new Set();
 let width=0;
 function visit(node,depth){
  seen.add(node.id);
  const row=levels[depth]??=[];
  const entry={node,x:0};
  row.push(entry);
  const kids=folded.has(node.id)?[]:children.get(node.id)||[];
  const centers=[];
  for(const child of kids){
   if(seen.has(child.id))continue;
   edges.push([node.id,child.id]);
   centers.push(visit(child,depth+1));
  }
  entry.x=centers.length?(centers[0]+centers.at(-1))/2:width++;
  return entry.x;
 }
 // Unrelated notes stay in short rows without implied dependencies.
 if(!children.size){
  width=Math.min(4,roots.length);
  for(let i=0;i<roots.length;i+=width){
   const row=roots.slice(i,i+width);
   levels.push(row.map((node,j)=>({node,x:j+(width-row.length)/2})));
  }
 }else for(const root of roots)visit(root,0);
 // When only one sibling branches, use the empty space below its neighbours.
 // Keep that sibling in the same slot even while its children are folded.
 if(roots.length===1&&levels.every(row=>row.filter(e=>children.has(e.node.id)).length<=1)){
  let center=0;
  for(const row of levels){
   const branch=row.findIndex(e=>children.has(e.node.id));
   if(row.length>2&&(branch===0||branch===row.length-1)){
    row.splice(Math.floor((row.length-1)/2),0,row.splice(branch,1)[0]);
   }
   row.forEach((entry,i)=>entry.x=center+i-(row.length-1)/2);
   center=row.find(e=>children.has(e.node.id))?.x??0;
  }
 }else{
  const axis=levels[0]?.length===1?levels[0][0].x:(width-1)/2;
  for(const row of levels)for(const item of row)item.x-=axis;
 }
 const radius=Math.max(0,...levels.flat().map(e=>Math.abs(e.x)));
 return {levels,edges,children,parents,span:1+2*radius};
};
