await ba.session.reset({width:1920,height:1080,fps:24,samples:64});
const S=C.scene, col=S.collection;
// ---------- helpers
function mat(name,color,o={}){
  const m=D.materials.new(name); m.use_nodes=true; const nt=m.node_tree;
  const p=Array.from(nt.nodes).find(n=>n.type==='BSDF_PRINCIPLED');
  const set=(k,v)=>{p.inputs.get(k).default_value=v;};
  set('Base Color',[...color,1]); set('Roughness',o.rough??0.65); set('Metallic',o.metal??0);
  if(o.sss){set('Subsurface Weight',o.sss);set('Subsurface Radius',[0.1,0.04,0.02]);}
  if(o.emit){set('Emission Color',[...(o.ecol??color),1]);set('Emission Strength',o.emit);}
  if(o.alpha!==undefined) set('Alpha',o.alpha);
  if(o.bump){
    const n=nt.nodes.new('ShaderNodeTexNoise'), b=nt.nodes.new('ShaderNodeBump'), t=nt.nodes.new('ShaderNodeTexCoord');
    n.inputs.get('Scale').default_value=o.bscale??9; n.inputs.get('Detail').default_value=4;
    b.inputs.get('Strength').default_value=o.bump; b.inputs.get('Distance').default_value=0.03;
    nt.links.new(t.outputs.get('Object'),n.inputs.get('Vector'));
    nt.links.new(n.outputs.get('Fac')??n.outputs[0],b.inputs.get('Height'));
    nt.links.new(b.outputs.get('Normal'),p.inputs.get('Normal'));
  }
  return m;
}
async function mesh(name,pos,faces,m,smooth=true){
  const me=D.meshes.new(name), ob=D.objects.new(name,me); col.objects.link(ob);
  const fv=[],fs=[]; for(const f of faces){fs.push(f.length); for(const i of f) fv.push(i);}
  await ba.bulk.mesh_upload({object:ob.name,positions:new Float32Array(pos),face_vertices:new Int32Array(fv),face_sizes:new Int32Array(fs)});
  ob.data.materials.append(m); if(smooth) ob.data.shade_smooth(); return ob;
}
// balls: [x,y,z, rx,ry,rz]
async function balls(name,list,m,voxel=0,smooth=6){
  const pos=[],faces=[],U=20,V=12;
  for(const [x,y,z,a,b=a,c=a] of list){
    const base=pos.length/3; pos.push(x,y,z-c);
    for(let v=1;v<V;v++){const t=Math.PI*v/V; for(let u=0;u<U;u++){const p=2*Math.PI*u/U; pos.push(x+a*Math.sin(t)*Math.cos(p),y+b*Math.sin(t)*Math.sin(p),z-c*Math.cos(t));}}
    const top=pos.length/3; pos.push(x,y,z+c);
    const id=(v,u)=>base+1+(v-1)*U+(u%U);
    for(let u=0;u<U;u++){faces.push([base,id(1,u+1),id(1,u)]); faces.push([top,id(V-1,u),id(V-1,u+1)]);
      for(let v=1;v<V-1;v++) faces.push([id(v,u),id(v,u+1),id(v+1,u+1),id(v+1,u)]);}
  }
  const ob=await mesh(name,pos,faces,m);
  if(voxel){const r=ob.modifiers.new('R','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=true;
    const s=ob.modifiers.new('S','SMOOTH'); s.factor=0.5; s.iterations=smooth;}
  return ob;
}
const limb=(a,b,r0,r1,bulge=0,n=30)=>Array.from({length:n+1},(_,i)=>{const t=i/n; return [0,1,2].map(k=>a[k]+(b[k]-a[k])*t).concat([r0+(r1-r0)*t+bulge*Math.sin(Math.PI*t)]);});
function prim(op,args,name,m,o={}){
  bpy.ops.mesh[op](args); const ob=C.view_layer.objects.active; ob.name=name; ob.data.materials.append(m);
  if(o.scale) ob.scale=o.scale; if(o.rot) ob.rotation_euler=o.rot; if(o.smooth) ob.data.shade_smooth();
  if(o.bevel){const b=ob.modifiers.new('B','BEVEL'); b.width=o.bevel; b.segments=4;}
  return ob;
}
const box=(n,l,s,m,o={})=>prim('primitive_cube_add',{size:1,location:l},n,m,{scale:s,...o});
const cyl=(n,l,r,d,m,o={})=>prim('primitive_cylinder_add',{radius:r,depth:d,location:l,vertices:40},n,m,{smooth:false,bevel:0.012,...o});
// ---------- materials
const skin=mat('Skin',[0.42,0.19,0.085],{rough:0.55,sss:0.2,bump:0.03});
const shirt=mat('Shirt',[0.75,0.10,0.045],{rough:0.85,bump:0.07,bscale:30});
const shorts=mat('Shorts',[0.035,0.13,0.20],{rough:0.9,bump:0.07,bscale:30});
const hair=mat('Hair',[0.012,0.008,0.007],{rough:0.5,bump:0.3});
const white=mat('EyeWhite',[0.9,0.88,0.82],{rough:0.2});
const black=mat('Pupil',[0.008,0.005,0.004],{rough:0.1});
const glint=mat('Glint',[1,1,1],{emit:2});
const mouthM=mat('Mouth',[0.10,0.015,0.012],{rough:0.5});
const brass=mat('Brass',[0.55,0.30,0.08],{rough:0.35,metal:0.9});
const flame=mat('Flame',[1,0.45,0.08],{emit:14,ecol:[1,0.42,0.08]});
const glass=mat('Glass',[1,0.75,0.4],{rough:0.1,alpha:0.16,emit:0.5,ecol:[1,0.5,0.15]});
const plush=mat('Plush',[0.72,0.55,0.34],{rough:0.95,bump:0.5,bscale:40});
const rubber=mat('Sandal',[0.04,0.14,0.30],{rough:0.7});
const dirt=mat('Dirt',[0.20,0.115,0.06],{rough:0.95,bump:0.8,bscale:3});
const grass=mat('Grass',[0.035,0.085,0.03],{rough:0.95,bump:0.8,bscale:6});
const wood=mat('Wood',[0.20,0.10,0.045],{rough:0.8,bump:0.4});
const wood2=mat('Wood2',[0.11,0.052,0.025],{rough:0.8,bump:0.4});
const roof=mat('Roof',[0.27,0.065,0.03],{rough:0.85,bump:0.4});
const leaf=mat('Leaf',[0.045,0.16,0.035],{rough:0.6,bump:0.2});
const dark=mat('WindowDark',[0.006,0.009,0.02],{rough:0.2});
const moonM=mat('Moon',[0.8,0.87,1],{emit:2.2});
// ---------- Hamzah (faces -Y)
const shL=[-0.60,0,1.47], elL=[-0.98,-0.10,1.14], haL=[-1.04,-0.60,1.42];
const shR=[0.60,0,1.47], elR=[0.95,-0.16,1.08], haR=[0.40,-0.56,1.06];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
await balls('Torso',[
  [0,0,0.86,0.28,0.22,0.16],[0,0,1.05,0.36,0.24,0.24],[0,0.02,1.28,0.47,0.27,0.25],[0,0.03,1.45,0.54,0.26,0.2],
  [-0.27,-0.07,1.43,0.27,0.19,0.16],[0,-0.07,1.43,0.3,0.185,0.16],[0.27,-0.07,1.43,0.27,0.19,0.16],
  [-0.33,0.03,1.27,0.18,0.2,0.34],[0.33,0.03,1.27,0.18,0.2,0.34],
  [-0.25,0.03,1.62,0.2,0.16,0.12],[0.25,0.03,1.62,0.2,0.16,0.12],
  [-0.63,-0.01,1.47,0.235],[0.63,-0.01,1.47,0.235],
  [...lerp(shL,elL,0.28),0.215].flat(),[...lerp(shR,elR,0.28),0.215].flat()
],shirt,0.014,16);
const arm=(s,e,h)=>{const bi=lerp(s,e,0.55), fo=lerp(e,h,0.32); return [
  ...limb(s,e,0.14,0.13,0.05),[bi[0],bi[1]-0.09,bi[2]+0.04,0.165],[bi[0],bi[1]+0.09,bi[2]-0.02,0.15],
  ...limb(e,h,0.14,0.085,0.02),[...fo,0.165]];};
const fist=(h)=>[[...h,0.125,0.12,0.12],...[0,1,2,3].map(i=>[h[0]-0.075+i*0.05,h[1]-0.09,h[2]-0.01,0.042,0.05,0.07])];
await balls('ArmL',[...arm(shL,elL,haL),...fist(haL)],skin,0.011,7);
await balls('ArmR',[...arm(shR,elR,haR),...fist(haR)],skin,0.011,7);
await balls('Neck',limb([0,0,1.55],[0,0,1.85],0.2,0.15),skin,0.015,4);
await balls('Shorts',[[0,0,0.80,0.31,0.24,0.14],...limb([-0.17,0,0.74],[-0.21,-0.01,0.46],0.19,0.185),...limb([0.17,0,0.74],[0.21,-0.01,0.46],0.19,0.185)],shorts,0.016,5);
await balls('Legs',[-1,1].flatMap(s=>[...limb([s*0.21,0,0.5],[s*0.23,0,0.1],0.125,0.085,0.01),[s*0.22,0.05,0.3,0.12,0.12,0.14],[s*0.24,-0.09,0.09,0.11,0.18,0.065]]),skin,0.013,4);
for(const s of [-1,1]){ await balls('Sandal'+s,[[s*0.24,-0.08,0.03,0.135,0.22,0.035]],rubber);
  prim('primitive_torus_add',{major_radius:0.105,minor_radius:0.02,location:[s*0.24,-0.11,0.085]},'Strap'+s,rubber,{rot:[Math.PI/2,0,0],smooth:true}); }
// head
const H=[0,-0.03,2.12];
await balls('Head',[[H[0],H[1],H[2],0.43,0.40,0.41],[-0.17,-0.13,1.98,0.23,0.24,0.2],[0.17,-0.13,1.98,0.23,0.24,0.2],[0,-0.14,1.87,0.2,0.2,0.12],
  [-0.43,0,2.08,0.075,0.05,0.11],[0.43,0,2.08,0.075,0.05,0.11],[0,-0.43,2.06,0.06,0.06,0.05]],skin,0.014,4);
const hb=[[0,0.07,2.23,0.455,0.41,0.38]];
for(let i=0;i<9;i++){const t=-1+i/4; hb.push([t*0.34,-0.27+Math.abs(t)*0.12,2.47-Math.abs(t)*0.09,0.11,0.12,0.09+0.02*(i%2)]);}
hb.push([0.04,0.02,2.64,0.07,0.07,0.1],[0.11,0.05,2.62,0.06,0.06,0.09],[-0.05,0.07,2.62,0.06,0.06,0.08]);
await balls('Hair',hb,hair,0.014,3);
for(const s of [-1,1]){
  await balls('Eye'+s,[[s*0.155,-0.365,2.15,0.105,0.06,0.125]],white);
  await balls('Pupil'+s,[[s*0.155-0.022,-0.418,2.145,0.052,0.02,0.062]],black);
  await balls('Glint'+s,[[s*0.155-0.04,-0.437,2.172,0.015,0.008,0.017]],glint);
  // raised inner brows: worried
  await balls('Brow'+s,limb([s*0.085,-0.425,2.355],[s*0.245,-0.375,2.305],0.028,0.02),hair,0.005,6);
}
// small wobbly nervous mouth
await balls('Mouth',Array.from({length:61},(_,i)=>{const t=-1+i/30; return [t*0.085,-0.405+Math.abs(t)*0.012,1.925+0.010*Math.sin(t*8),0.015];}),mouthM,0.004,5);
// plush cat hugged to the chest
const P=[0.23,-0.50,1.28];
await balls('Plush',[[P[0],P[1],P[2]-0.12,0.12,0.09,0.13],[P[0],P[1]-0.02,P[2]+0.06,0.125,0.1,0.11],
 [P[0]-0.085,P[1]-0.02,P[2]+0.16,0.04,0.03,0.055],[P[0]+0.085,P[1]-0.02,P[2]+0.16,0.04,0.03,0.055],
 [P[0]-0.12,P[1]-0.03,P[2]-0.07,0.045,0.045,0.07]],plush,0.01,3);
for(const s of [-1,1]) await balls('PlushEye'+s,[[P[0]+s*0.045,P[1]-0.117,P[2]+0.075,0.014]],black);
await balls('PlushNose',[[P[0],P[1]-0.123,P[2]+0.045,0.014,0.01,0.01]],mouthM);
// ---------- lantern
const L=[haL[0],haL[1]-0.02,0.98];
cyl('LBase',[L[0],L[1],L[2]-0.17],0.13,0.07,brass); cyl('LCap',[L[0],L[1],L[2]+0.15],0.115,0.05,brass); cyl('LTop',[L[0],L[1],L[2]+0.195],0.06,0.06,brass);
const gl=await balls('LGlass',[[L[0],L[1],L[2],0.10,0.10,0.15]],glass); gl.visible_shadow=false;
const fl=await balls('LFlame',[[L[0],L[1],L[2]-0.03,0.038,0.038,0.05],[L[0],L[1],L[2]+0.02,0.022,0.022,0.06]],flame,0.006,3); fl.visible_shadow=false;
for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2; cyl('LBar'+i,[L[0]+0.125*Math.cos(a),L[1]+0.125*Math.sin(a),L[2]-0.01],0.008,0.3,brass,{bevel:0.001});}
prim('primitive_torus_add',{major_radius:0.13,minor_radius:0.011,location:[L[0],L[1],L[2]+0.28]},'LHandle',brass,{rot:[Math.PI/2,0,0],smooth:true,scale:[1,1.25,1]});
function light(type,name,loc,energy,color,o={}){const d=D.lights.new(name,type); d.energy=energy; d.color=color; for(const k in o) d[k]=o[k]; const ob=D.objects.new(name,d); ob.location=loc; col.objects.link(ob); return ob;}
light('POINT','LanternLight',[L[0],L[1]-0.03,L[2]+0.02],38,[1,0.50,0.17],{shadow_soft_size:0.07});
light('POINT','LanternFill',[-0.55,-1.7,1.5],20,[1,0.52,0.22],{shadow_soft_size:0.5});
const aim=(ob,t)=>{ob.rotation_euler=Vector(t).sub(ob.location).to_track_quat('-Z','Y').to_euler();};
aim(light('AREA','MoonRim',[2.6,2.4,4.2],190,[0.35,0.55,1],{size:1.6}),[0,0,1.5]);
aim(light('SUN','MoonSun',[4,6,8],0.55,[0.35,0.5,1],{angle:0.05}),[0,0,0]);
// ---------- kampung set
prim('primitive_plane_add',{size:60,location:[0,10,-0.01]},'Ground',grass);
{const pos=[],f=[]; const N=40; for(let i=0;i<=N;i++){const y=-8+i*0.75, c=0.9*Math.sin(Math.max(0,y)*0.22), w=1.35+0.1*Math.sin(i*1.7); pos.push(c-w,y,0.004,c+w,y,0.004); if(i){const k=i*2; f.push([k-2,k-1,k+1,k]);}} await mesh('Path',pos,f,dirt);}
const shutM=mat('Shutter',[.05,.20,.19],{rough:.8,bump:.2});
async function house(n,x,y,w,d,h,rz){
  const e=D.objects.new('H'+n,null); col.objects.link(e); const parts=[];
  const add=o=>{o.parent=e;parts.push(o);};
  add(box(n+'Wall',[0,0,0.45+h/2],[w,d,h],wood,{bevel:0.03}));
  for(let i=0;i<=8;i++) add(box(n+'Plank'+i,[-w/2+i*w/8,-d/2-0.01,0.45+h/2],[0.035,0.04,h],wood2,{bevel:0.008}));
  for(const sx of [-1,1]) for(const sy of [-1,1]) add(box(n+'Stilt'+sx+sy,[sx*(w/2-0.1),sy*(d/2-0.1),0.22],[0.13,0.13,0.46],wood2,{bevel:0.02}));
  const z=0.45+h, a=w/2+0.35, b=d/2+0.4, r=1.05;
  add(await mesh(n+'Roof',[-a,-b,z-.08, a,-b,z-.08, a,b,z-.08, -a,b,z-.08, -a*.55,0,z+r, a*.55,0,z+r],[[0,1,5,4],[2,3,4,5],[1,2,5],[3,0,4],[3,2,1,0]],roof,false));
  for(let i=1;i<6;i++){const t=i/6; add(box(n+'Tile'+i,[0,-b*(1-t),z-.08+(r+.08)*t+0.02],[2*a*(1-.45*t),0.07,0.05],roof,{bevel:0.015}));}
  for(const s of [-1,1]){ add(box(n+'Frame'+s,[s*w*0.3,-d/2-0.03,0.45+h*0.55],[0.62,0.07,0.62],wood2,{bevel:0.02})); add(box(n+'Win'+s,[s*w*0.3,-d/2-0.06,0.45+h*0.55],[0.5,0.05,0.5],dark));
    add(box(n+'Cross'+s,[s*w*0.3,-d/2-0.09,0.45+h*0.55],[0.035,0.03,0.5],wood2)); }
  add(box(n+'Door',[0,-d/2-0.04,0.45+h*0.42],[0.55,0.06,h*0.82],wood2,{bevel:0.02}));
  add(box(n+'Step',[0,-d/2-0.25,0.2],[0.8,0.4,0.14],wood2,{bevel:0.03}));
  add(cyl(n+'Ridge',[0,0,z+r],.07,2*a*.56,wood2,{rot:[0,Math.PI/2,0]}));
  for(const s of [-1,1]){ add(box(n+'Sill'+s,[s*w*.3,-d/2-.12,.45+h*.55-.33],[.72,.16,.05],wood,{bevel:.012})); for(const q of [-1,1]) add(box(n+'Shut'+s+q,[s*w*.3+q*.36,-d/2-.10,.45+h*.55],[.16,.04,.6],shutM,{bevel:.012})); }
  add(await (async()=>{const o=await balls(n+'Knob',[[.19,-d/2-.09,.45+h*.4,.028]],brass); return o;})()); for(let i=0;i<=10;i++) add(box(n+'Rail'+i,[-w/2+i*w/10,-d/2-.02,.45],[.06,.05,.1],wood2,{bevel:.01}));
  e.scale=[1.35,1.35,1.35]; e.location=[x,y,0]; e.rotation_euler=[0,0,rz];
}
await house('A',-3.5,4.2,2.8,2,1.5,0.35); await house('B',3.7,5.2,2.8,2,1.5,-0.35); await house('C',-2.3,11,3,2,1.6,0.2); await house('D',4.6,12.5,3,2,1.6,-0.2);
async function banana(n,x,y,h){
  const tr=limb([x,y,0],[x+.1,y,h],.17,.10,0,40).map((b,i)=>[b[0],b[1],b[2],b[3]*(1+.07*((i%8)/8))]); await balls(n+'Trunk',tr,trunkM,0.02,3);
  for(let i=0;i<10;i++){const a=i*2.4+x, top=i<3, pos=[],rib=[],f=[],N=30,len=(top?1.0:1.35)+.12*Math.sin(i*5), lift=top?1.0:.62, dr=top?.45:.95; for(let k=0;k<=N;k++){const t=k/N,r=len*Math.sin(t*1.45)*(top?.65:1),z=h-.05+lift*Math.sin(t*2.1)-dr*t*t*t*1.15,w=(.21*Math.pow(Math.sin(Math.PI*Math.min(1,.06+t*.93)),.7))*(1-.22*((k%5)/5))+.008;
     const cx=x+.1+r*Math.cos(a),cy=y+r*Math.sin(a),px=-Math.sin(a)*w,py=Math.cos(a)*w; pos.push(cx-px,cy-py,z-.10*w/.2,cx-px*.5,cy-py*.5,z+.012,cx,cy,z-.02,cx+px*.5,cy+py*.5,z+.012,cx+px,cy+py,z-.10*w/.2); rib.push([cx,cy,z-.015,.017*(1-t*.7)]); if(k){const q=k*5; for(let g=0;g<4;g++) f.push([q-5+g,q-4+g,q+1+g,q+g]);}}
     await mesh(n+'Leaf'+i,pos,f,leaf); await balls(n+'Rib'+i,rib,ribM,.012,1); bake(D.objects.get(n+'Rib'+i)); }
  const b=[]; for(let q=0;q<3;q++) for(let i=0;i<7;i++){const a=i*.9+q*.4; b.push(...limb([x+.1+.06*Math.cos(a),y-.24+.06*Math.sin(a),h-.12-q*.13],[x+.1+.13*Math.cos(a),y-.24+.13*Math.sin(a),h-.02-q*.13],.026,.018,.004,6));} await balls(n+'Fruit',b,sunY,.011,2); bake(D.objects.get(n+'Fruit'));
  await balls(n+'Heart',[...limb([x+.1,y-.1,h+.02],[x+.1,y-.24,h-.5],.022,.02,0,14),[x+.1,y-.24,h-.60,.06,.06,.10]],purple,.014,2); bake(D.objects.get(n+'Heart'));
}
const trunkM=mat('Trunk',[.16,.17,.05],{rough:.8,bump:.3}), ribM=mat('Rib',[.22,.34,.09],{rough:.6});
async function scenery(){ const r=(i,k)=>{const v=Math.sin(i*12.9+k*78.2)*43758.5; return v-Math.floor(v);};
  const hills=mat('Hills',[.022,.06,.055],{rough:1}), bush=mat('Bush',[.035,.11,.035],{rough:.95,bump:.9}), blade=mat('Blade',[.06,.16,.04],{rough:.9});
  const h=[]; for(let i=0;i<26;i++) h.push([-125+i*8.2,62+6*r(i,1),-1,8+5*r(i,2),6,4.5+4.2*r(i,3)]); await balls('HillsO',h,hills);
  const b=[]; for(const [x,y] of [[-6.6,5.5],[-6.0,6.6],[7.0,6.2],[7.6,7.6],[-.1,17.5],[-5.6,13],[8.4,14],[-64.4,4.2],[-55.2,4.6],[-65.8,6],[-53.8,6.2]]) for(let i=0;i<9;i++) b.push([x+1.1*(r(i+x,4)-.5)*1.6,y+.8*(r(i+x,5)-.5),.25+.5*r(i+x,6),.38+.2*r(i+x,7)]); await balls('Bushes',b,bush,.07,2); bake(D.objects.get('Bushes'));
  const pos=[],f=[]; for(let i=0;i<900;i++){ const set=i%3===2; let x=-9+18*r(i,8), y=-6+20*r(i,9); if(set){x-=60;y=-5+9*r(i,9);} const cx=.9*Math.sin(Math.max(0,y)*.22); if(!set&&Math.abs(x-cx)<1.65) continue; if(set&&y>-2&&y<1.4&&Math.abs(x+60)<2.6) continue; for(let q=0;q<4;q++){const a=r(i,10+q)*6.28,w=.014,hh=.10+.13*r(i,20+q),k=pos.length/3,bx=x+.05*Math.cos(a),by=y+.05*Math.sin(a); pos.push(bx-w,by,0,bx+w,by,0,bx+.07*Math.cos(a),by+.07*Math.sin(a),hh); f.push([k,k+1,k+2]);} } await mesh('GrassTufts',pos,f,blade,false); }
await banana('Ba',2.15,2.0,1.5); await banana('Bb',-5.2,2.6,1.7);
for(const s of [-1,1]) for(let i=0;i<7;i++){ if(s>0&&i<1) continue; const y=0.9+i*0.55; box('Post'+s+i,[s*(1.62)+0.9*Math.sin(y*0.22),y,0.27],[0.07,0.07,0.56],wood,{bevel:0.015,rot:[0,0.05*Math.sin(i*3),0]}); }
await balls('Moon',[[-5.6,30,7.75,0.85]],moonM);
for(let i=0;i<60;i++){const r=k=>{const v=Math.sin(i*k+k)*43758.5; return v-Math.floor(v);}; await balls('Star'+i,[[-22+44*r(12.9),38,5+14*r(78.2),0.012+0.018*r(37.7)]],moonM);}
for(const [i,p] of [[-1.9,0.6,0.8],[1.5,0.3,0.75],[1.9,1.2,1.5],[-1.7,2.0,1.5],[0.95,2.5,0.6],[-2.3,-0.2,0.45]].entries()) await balls('Fly'+i,[[...p,0.014]],flame);
// ---------- world, camera, finish
const w=D.worlds.new('Night'); S.world=w; w.use_nodes=true; const bg=Array.from(w.node_tree.nodes).find(n=>n.type==='BACKGROUND'); bg.inputs.get('Color').default_value=[0.018,0.042,0.13,1]; bg.inputs.get('Strength').default_value=0.55;
const cd=D.cameras.new('Cam'), cam=D.objects.new('Cam',cd); col.objects.link(cam); S.camera=cam; cd.lens=50; cam.location=[-0.35,-7.4,1.25]; aim(cam,[-0.1,0,1.36]);
cd.dof.use_dof=true; cd.dof.focus_distance=6.95; cd.dof.aperture_fstop=1.4;
const t=D.node_groups.new('Comp','CompositorNodeTree'); t.interface.new_socket({name:'Image',in_out:'OUTPUT',socket_type:'NodeSocketColor'});
const rl=t.nodes.new('CompositorNodeRLayers'),g=t.nodes.new('CompositorNodeGlare'),out=t.nodes.new('NodeGroupOutput');
g.inputs.get('Type').default_value='Bloom'; g.inputs.get('Strength').default_value=0.35; g.inputs.get('Size').default_value=0.5;
t.links.new(rl.outputs.get('Image'),g.inputs.get('Image')); t.links.new(g.outputs.get('Image'),out.inputs.get('Image')); S.compositing_node_group=t;
S.eevee.use_raytracing=true;
await ba.session.save({path:params.dir+'/look_v2.blend'});
const r=await ba.render.frame({path:params.dir+'/look_v2.png'});
return {luma:r.stats?.mean_luma,ms:r.render_ms};
