// Procedural interior kit. Equipment descriptors are visual metadata, not live controls.
export const INTERIORS=Object.freeze({
 reception:['reception desk','directory kiosk','security gate'],
 recreation:['sofa','arcade','coffee bar'],
 collaboration:['round conference table','presentation screen','seating'],
 data:['server rack','server rack','cooling cabinet'],
 security:['monitor wall','security console','access gate'],
 finance:['analytics screen','analyst desk','archive cabinet'],
 knowledge:['bookshelf','reading table','bookshelf'],
 devices:['device bench','monitor wall','hardware cabinet'],
 gai:['voice booth','assistant console','prototype bench'],
 gev:['monitor wall','command console','sensor cabinet'],
 nexus:['prototype bench','design table','presentation screen'],
 pm:['planning board','conference table','analyst desk'],
 alfred:['operations console','archive cabinet','dispatch desk'],
 eggbot:['prototype bench','test chamber','tool cabinet'],
 gemini:['research desk','data globe','bookshelf'],
 claude:['reading table','research desk','planning board'],
 grok:['data globe','monitor wall','intelligence console'],
 doubao:['art easel','media console','recording booth'],
 codex:['engineering desk','server rack','code monitor'],
 youmi:['executive desk','round conference table','strategy screen']
});
export function buildInterior(THREE,group,f,box){
 const items=INTERIORS[f.id];
 if(!items)return [];
 const targets=[];
 const add=(w,h,d,c,x,y,z,glow=false)=>box(w,h,d,c,x,y,z,group,glow);
 const dark=0x263449,metal=0x65758a;
 items.forEach((name,i)=>{
  const x=-5.4+i*5.4,z=-2.8+(i%2)*1.4;
  let anchor;
  if(/rack|cabinet|bookshelf|booth|chamber/.test(name)){
   anchor=add(2,2.25,1.35,dark,x,1.3,z);
   for(let j=0;j<5;j++)add(1.65,.12,.08,f.accent,x,.55+j*.34,z+.7,true);
  }else if(/screen|monitor|board|easel/.test(name)){
   anchor=add(3.4,1.65,.18,dark,x,1.6,z);
   add(3.1,1.36,.08,f.accent,x,1.6,z+.13,true);
   add(.25,.9,.3,metal,x,.65,z);
  }else if(/round|globe/.test(name)){
   const globe=name.includes('globe');
   anchor=new THREE.Mesh(globe?new THREE.SphereGeometry(.8,20,12):new THREE.CylinderGeometry(1.65,1.65,.22,24),new THREE.MeshStandardMaterial({color:f.accent,metalness:.5,roughness:.3,emissive:f.accent,emissiveIntensity:.18}));
   anchor.position.set(x,globe?1.5:.95,z);group.add(anchor);
   add(.6,.7,.6,metal,x,.5,z);
  }else if(/gate/.test(name)){
   anchor=add(2.8,2.4,.3,metal,x,1.35,z);
   add(2.3,1.95,.34,f.accent,x,1.28,z,true);
  }else if(/sofa|seating/.test(name)){
   anchor=add(3.2,.6,1.25,dark,x,.5,z);
   add(3.2,.8,.35,f.accent,x,1,z-.45);
  }else{
   anchor=add(3.1,.18,1.5,metal,x,.95,z);
   for(const dx of [-1.25,1.25])add(.2,.78,1.2,dark,x+dx,.5,z);
   add(1.5,.7,.12,f.accent,x,1.42,z-.4,true);
   add(.65,.55,.65,dark,x,.5,z+1.45);
  }
  anchor.userData.equipment={name,floor:f.floor,mode:'visual-only'};
  targets.push(anchor);
 });
 add(15,.035,.07,f.accent,0,.2,2.5,true);
 return targets;
}
