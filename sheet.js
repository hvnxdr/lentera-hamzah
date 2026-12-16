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
function light(type,name,loc,energy,color,o={}){const d=D.lights.new(name,type); d.energy=energy; d.color=color; for(const k in o) d[k]=o[k]; const ob=D.objects.new(name,d); ob.location=loc; col.objects.link(ob); return ob;}
const aim=(ob,t)=>{ob.rotation_euler=Vector(t).sub(ob.location).to_track_quat('-Z','Y').to_euler();};
// ---------- characters
const orange=mat('CatFur',[.62,.24,.05],{rough:.9,bump:.12,bscale:40}), furD=mat('FurDark',[.30,.085,.015],{rough:.9}), blushM=mat('Blush',[.62,.16,.10],{rough:.6,sss:.2}), catIris=mat('CatIris',[.35,.55,.08],{rough:.15}), glow=mat('CatGlow',[.5,1,.25],{emit:5});
const D2=Math.PI/180, lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const lidM=mat('Lid',[.03,.012,.008],{rough:.6});
const smile=mat('Smile',[0.12,0.015,0.012],{rough:0.5});
function empty(n,loc,parent){const e=D.objects.new(n,null); e.location=loc; col.objects.link(e); if(parent) e.parent=parent; return e;}
function bake(ob){ if(!ob.modifiers.length) return ob; C.view_layer.update(); const dg=C.evaluated_depsgraph_get(); const me=D.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data=me; me.shade_smooth(); return ob; }
// list in character space; o = joint position in character space
async function part(n,j,o,list,m,vox=0,it=5){ const ob=await balls(n,list.map(b=>[b[0]-o[0],b[1]-o[1],b[2]-o[2],...b.slice(3)]),m,vox,it); bake(ob); ob.parent=j; return ob; }
function lanternAt(n,parent,loc,withLight,energy){
  const e=empty(n,loc,parent), add=o=>{o.parent=e; bake(o); return o;}, all=[];
  all.push(add(cyl(n+'Base',[0,0,-.17],.13,.07,brass)),add(cyl(n+'Cap',[0,0,.15],.115,.05,brass)),add(cyl(n+'Top',[0,0,.195],.06,.06,brass)));
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2; all.push(add(cyl(n+'Bar'+i,[.125*Math.cos(a),.125*Math.sin(a),-.01],.008,.3,brass,{bevel:.001})));}
  all.push(add(prim('primitive_torus_add',{major_radius:.13,minor_radius:.011,location:[0,0,.28]},n+'Handle',brass,{rot:[Math.PI/2,0,0],smooth:true,scale:[1,1.25,1]})));
  for(const o of all) o.visible_shadow=false;
  return {e,all};
}
async function lanternFire(n,L,m){ const gl=await balls(n+'Glass',[[0,0,0,.10,.10,.15]],glass); const fl=await balls(n+'Flame',[[0,0,-.03,.038,.038,.05],[0,0,.02,.022,.022,.06]],m,.008,3); bake(fl);
  for(const o of [gl,fl]){o.parent=L.e;o.visible_shadow=false;L.all.push(o);} return L; }
async function plushAt(n,parent,loc){ const e=empty(n,loc,parent), O=[0,0,0], all=[];
  all.push(await part(n+'Body',e,O,[[0,0,-.12,.12,.09,.13],[0,-.02,.06,.125,.1,.11],[-.085,-.02,.16,.04,.03,.055],[.085,-.02,.16,.04,.03,.055],[-.12,-.03,-.07,.045,.045,.07],[.12,-.03,-.07,.045,.045,.07]],plush,.012,3));
  for(const s of [-1,1]) all.push(await part(n+'E'+s,e,O,[[s*.045,-.117,.075,.014]],black)); all.push(await part(n+'N',e,O,[[0,-.123,.045,.014,.01,.01]],mouthM)); return {e,all}; }

// ---------- detail helpers
function pattern(name,c1,c2,type,scale,th=.35,c3){ const m=mat(name,c1,{rough:.85}), nt=m.node_tree, p=Array.from(nt.nodes).find(n=>n.type==='BSDF_PRINCIPLED'), tc=nt.nodes.new('ShaderNodeTexCoord');
  const math=(op,a,b)=>{const n=nt.nodes.new('ShaderNodeMath'); n.operation=op; nt.links.new(a,n.inputs[0]); if(b!==undefined) n.inputs[1].default_value=b; return n.outputs[0];};
  const mix=(f,a,b)=>{const n=nt.nodes.new('ShaderNodeMix'); n.data_type='RGBA'; nt.links.new(f,n.inputs.get('Factor')); if(Array.isArray(a)) n.inputs.get('A').default_value=[...a,1]; else nt.links.new(a,n.inputs.get('A')); n.inputs.get('B').default_value=[...b,1]; return n.outputs.get('Result');};
  let col; if(type==='batik'){const v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs.get('Scale').default_value=scale; nt.links.new(tc.outputs.get('Object'),v.inputs.get('Vector')); const d=v.outputs.get('Distance');
      col=mix(math('GREATER_THAN',math('SINE',math('MULTIPLY',d,26)),th),c1,c2); if(c3) col=mix(math('LESS_THAN',d,.12),col,c3); }
  else { const sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs.get('Object'),sp.inputs[0]); const band=(o)=>math('GREATER_THAN',math('SINE',math('MULTIPLY',o,scale)),th); col=mix(band(sp.outputs.get('Z')),mix(band(sp.outputs.get('X')),c1,c2),c3??c2); }
  nt.links.new(col,p.inputs.get('Base Color')); return m; }
const gold=mat('Gold',[.75,.45,.10],{rough:.35,metal:.8}), cloudW=mat('SoftWhite',[.80,.76,.68],{rough:.9}), sunY=mat('SunYellow',[.85,.50,.05],{rough:.8}), red=mat('Ribbon',[.65,.04,.05],{rough:.75}), irisM=mat('Iris',[.16,.06,.02],{rough:.15}), shirtD=mat('ShirtTrim',[.42,.04,.02],{rough:.85}), shortsD=mat('ShortsTrim',[.70,.62,.48],{rough:.85});
function hitAt(ob,o,d){ const r=ob.ray_cast(o,d); return r[0]?[r[1][0],r[1][1],r[1][2]]:null; }
// trims follow the real surface of a finished part (local coordinates)
async function ringOn(n,ob,j,z,r,m,o={}){ C.view_layer.update(); const l=[],N=o.n??72; for(let i=0;i<N;i++){const a=i/N*2*Math.PI, zz=typeof z==='function'?z(a):z, h=hitAt(ob,[2*Math.cos(a)+(o.cx??0),2*Math.sin(a),zz],[-Math.cos(a),-Math.sin(a),0]); if(h) l.push([...h,r]);} if(l.length) return part(n,j,[0,0,0],l,m,r*.5,4); }
async function lineOn(n,ob,j,pts,r,m,o={}){ C.view_layer.update(); const l=[]; for(let i=1;i<pts.length;i++){const k=o.n??24; for(let q=0;q<=k;q++){const x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*q/k,z=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*q/k; const h=o.side?hitAt(ob,[2*o.side,x,z],[-o.side,0,0]):hitAt(ob,[x,-2,z],[0,1,0]); if(h)l.push([h[0],h[1],h[2],r]);}} if(l.length) return part(n,j,[0,0,0],l,m,Math.max(.005,r*.45),3); }
async function dotsOn(n,ob,j,pts,r,m){ C.view_layer.update(); const l=[]; for(const [x,z] of pts){const h=hitAt(ob,[x,-2,z],[0,1,0]); if(h) l.push([h[0],h[1],h[2],r,r*.6,r]);} if(l.length) return part(n,j,[0,0,0],l,m); }
async function catAt(n,parent,loc){ const e=empty(n,loc,parent),O=[0,0,0];
  const bd=await part(n+'B',e,O,[[0,.06,.17,.14,.17,.17],[0,-.02,.28,.11,.12,.14],[0,-.07,.47,.145,.125,.12],[-.09,-.06,.58,.04,.03,.065],[.09,-.06,.58,.04,.03,.065],[-.06,-.14,.04,.045,.07,.04],[.06,-.14,.04,.045,.07,.04]],orange,.010,5);
  const tail=empty(n+'_tail',[0,.2,.06],e); await part(n+'T',tail,O,Array.from({length:20},(_,i)=>{const t=i/19;return [.25*Math.sin(t*2.2),.1*t,.42*t,.035];}),orange,.010,5);
  const g=[],k=[]; for(const s of [-1,1]){ g.push(await part(n+'G'+s,e,O,[[s*.058,-.185,.49,.032,.02,.032]],glow)); k.push(await part(n+'K'+s,e,O,[[s*.058,-.183,.49,.026,.015,.03]],black)); }
  k.push(await part(n+'N',e,O,[[0,-.2,.445,.016,.012,.01]],mouthM)); 
  await part(n+'W',e,O,[[-.032,-.172,.43,.045,.035,.035],[.032,-.172,.43,.045,.035,.035],[0,-.105,.27,.065,.05,.10],[-.06,-.185,.03,.04,.04,.03],[.06,-.185,.03,.04,.04,.03]],cloudW,.008,3);
  for(const x of [-.05,0,.05]) await lineOn(n+'St'+x,bd,e,[[x,.535],[x*.9,.60]],.011,furD,{n:8});
  for(const s of [-1,1]){ for(const q of [.20,.28,.36]) await lineOn(n+'Sb'+s+q,bd,e,[[-.02,q],[.14,q+.02]],.012,furD,{side:s,n:12});
    await part(n+'Ei'+s,e,O,[[s*.09,-.083,.585,.02,.015,.04]],blushM); k.push(await part(n+'Ir'+s,e,O,[[s*.058,-.178,.49,.036,.015,.04]],catIris),await part(n+'Gt'+s,e,O,[[s*.058-.008,-.2,.503,.008,.004,.009]],glint));
    for(const q of [-1,0,1]) await part(n+'Wh'+s+q,e,O,limb([s*.06,-.19,.435],[s*.19,-.17,.435+q*.03],.0035,.002,0,16),cloudW); }
  await part(n+'Tt',tail,O,[[.25*Math.sin(2.1),.095,.40,.04,.04,.06]],cloudW);
  return {e,g,k,tail}; }
// ---------- hands. Local frame: arm runs along -Z, palm faces +Y, thumb on the body side (-s x)
const HAND={ relax:{yaw:.6,p:.06,c:[.20,.30,.28],fan:.12,th:[.85,.30,.50]}, open:{yaw:0,p:.0,c:[.05,.08,.08],fan:.17,th:[.95,.10,.40]},
  cup:{yaw:3.0,p:.18,c:[.32,.38,.30],fan:.08,th:[.85,.35,.35]}, grip:{yaw:0,p:.10,c:[1.05,1.45,1.15],fan:0,th:[.25,1.25,.55],wrap:true}, log:{yaw:Math.PI,arc:true,fan:.02,th:[.95,.35,.2]} };
function handBalls(s,H,k,pose){ const P=HAND[pose], l=[], cy=Math.cos(P.yaw), sy=Math.sin(P.yaw)*s, W=[H[0],H[1],H[2]+.035*k];
  const at=(x,y,z,r)=>{ l.push([W[0]+x*cy-y*sy, W[1]+x*sy+y*cy, W[2]+z, r]); }, seg=(a,b,r0,r1,n=12)=>{for(const q of limb(a,b,r0,r1,0,n)) at(...q);};
  const PL=.125*k, FL=[.052*k,.042*k,.034*k], fr=.0275*k, sp=.054*k, lenK=[.92,1.04,1,.82]; // index..little
  const arcPt=d=>{const R=.168,a=.46+d/R; return [.09-R*Math.sin(a),-.215+R*Math.cos(a)];};
  const grip=[0,0,0]; let gn=0;
  for(let i=0;i<4;i++){ const u=i-1.5, x0=s*u*.036*k, x1=s*u*sp, dx=s*u*P.fan*.67; let y,z,ph=P.p;
    const drop=-Math.abs(u)*.006*k, tip=r=>r;
    if(P.arc){ let prev=[x0,0,-.01]; const tot=PL+(FL[0]+FL[1]+FL[2])*lenK[i]*1.15; for(let q=1;q<=16;q++){const d=tot*q/16,[ay,az]=arcPt(d),f=Math.min(1,d/PL),p=[x0+(x1-x0)*f+dx*Math.max(0,d-PL),ay,az]; seg(prev,p,d<PL?.036*k:fr,d<PL?.036*k:fr*.96,5); prev=p;} continue; }
    const kn=[x1,PL*Math.sin(ph),-PL*Math.cos(ph)-drop]; seg([x0,0,0],kn,.040*k,.033*k,14);
    let a=kn; for(let j=0;j<3;j++){ ph+=P.c[j]+(P.wrap?0:i*.035); const L=FL[j]*lenK[i], b=[a[0]+dx*L,a[1]+L*Math.sin(ph),a[2]-L*Math.cos(ph)]; seg(a,b,fr*(1.04-.05*j),fr*(.99-.05*j),8); if(P.wrap){grip[1]+=a[1]+b[1];grip[2]+=a[2]+b[2];gn+=2;} a=b; } }
  // thumb: [splay sideways, lift to palm side, bend]
  const [sp0,li,be]=P.th, tb=[-s*.050*k,.008*k,-.030*k]; let d=[-s*Math.sin(sp0)*Math.cos(li),Math.sin(li),-Math.cos(sp0)*Math.cos(li)];
  let a=P.arc?[tb[0],-.02,tb[2]]:tb; const add3=(p,v,L)=>p.map((q,i)=>q+v[i]*L); let b=add3(a,d,.066*k); seg(a,b,.040*k,.030*k,10);
  const d2=P.wrap?[s*.45,.62,-.64]:[d[0]*Math.cos(be)+0,d[1]+.12,d[2]-Math.sin(be)*.8], m=Math.hypot(...d2), e=d2.map(v=>v/m); let c=add3(b,e,.044*k); seg(b,c,.030*k,.029*k,9); seg(c,add3(c,e,.034*k),.029*k,.024*k,7);
  return {l, grip:gn?[0,W[1]-H[1]+grip[1]/gn,W[2]-H[2]+grip[2]/gn]:null}; }
async function character(N,c){
  const vx=c.vox??.02, bulk=c.bulk, root=empty(N,[0,0,0]); root.scale=[c.scale,c.scale,c.scale];
  const body=empty(N+'_body',[0,0,0],root), B=[0,0,0];
  const R={N,root,body,arms:{},legs:{},scale:c.scale};
  // torso
  R.torso=await part(N+'Torso',body,B, bulk?[[0,0,.97,.30,.215,.13],[0,0,1.05,.36,.24,.24],[0,.02,1.28,.47,.27,.25],[0,.03,1.45,.54,.26,.2],
     [-.27,-.07,1.43,.27,.19,.16],[0,-.07,1.43,.3,.185,.16],[.27,-.07,1.43,.27,.19,.16],[-.33,.03,1.27,.18,.2,.34],[.33,.03,1.27,.18,.2,.34],[-.25,.03,1.62,.2,.16,.12],[.25,.03,1.62,.2,.16,.12],[0,-.02,1.59,.2,.18,.09],[-.52,0,1.46,.2],[.52,0,1.46,.2]]
     :[[0,0,.9,.32,.25,.2],[0,-.02,1.1,.33,.26,.25],[0,0,1.35,.32,.23,.22],[0,0,1.5,.3,.18,.12]], c.shirt, vx, 8);
  await part(N+'Neck',body,B,limb([0,0,1.5],[0,0,1.85],bulk?.2:.13,bulk?.15:.12,0,8),c.skin,vx,3);
  // head
  const ho=[0,0,1.78], head=empty(N+'_head',ho,body); R.head=head; const H=[0,-.03,2.12];
  const hd=await part(N+'Head',head,ho,[[H[0],H[1],H[2],.43,.40,.41],[-.13,-.09,1.99,.27,.27,.22],[.13,-.09,1.99,.27,.27,.22],[0,-.12,1.90,.23,.23,.15],[-.43,0,2.08,.07,.05,.10],[.43,0,2.08,.07,.05,.10]],c.skin,.013,16); await part(N+'Nose',head,ho,[[0,-.415,2.045,.052,.05,.044]],c.skin);
  for(const s of [-1,1]) {C.view_layer.update(); const l=[]; for(let i=-14;i<=14;i++)for(let q=-11;q<=11;q++){const u=i/14,v=q/11; if(u*u+v*v>1)continue; const h=hitAt(hd,[s*.262+u*.06,-2,1.985-ho[2]+v*.042],[0,1,0]); if(h)l.push([h[0],h[1]+.006,h[2],.010]);} await part(N+'Blush'+s,head,[0,0,0],l,c.blush,.005,14);};
  if(c.hair==='tuft'){const hb=[[0,.07,2.23,.455,.41,.38]]; for(let i=0;i<9;i++){const t=-1+i/4; hb.push([t*.34,-.27+Math.abs(t)*.12,2.545-Math.abs(t)*.10,.11,.12,.085+.015*(i%2)]);} hb.push([0,.02,2.40,.37,.33,.22]); for(const [x0,y0,x1,y1,z1,w] of [[-.05,-.12,.14,-.20,2.80,.10],[.05,.0,.24,-.05,2.76,.10],[-.12,0,-.02,-.02,2.78,.09],[.0,.15,.10,.16,2.74,.09],[-.26,-.16,-.40,-.22,2.50,.075],[.28,-.14,.42,-.20,2.52,.075]]) hb.push(...limb([x0,y0,2.50],[x1,y1,z1],w,.022,0,12)); await part(N+'Hair',head,ho,hb,c.hairM,.013,4);}
  if(c.hair==='bun') await part(N+'Hair',head,ho,[[0,.08,2.24,.455,.41,.37],[-.2,-.22,2.44,.22,.14,.09],[.2,-.22,2.44,.22,.14,.09],[0,.42,2.45,.2]],c.hairM,vx,4);
  if(c.hair==='pig') await part(N+'Hair',head,ho,[[0,.07,2.23,.455,.41,.38],[-.17,-.25,2.43,.22,.14,.09],[.17,-.25,2.43,.22,.14,.09],[-.52,.08,2.3,.15,.14,.17],[.52,.08,2.3,.15,.14,.17],[-.6,.08,2.1,.1,.1,.14],[.6,.08,2.1,.1,.1,.14]],c.hairM,vx,4);
  if(c.hair==='peci'){await part(N+'Hair',head,ho,[[0,.08,2.16,.45,.39,.33]],c.hairM,vx,3); const p=cyl(N+'Peci',[0,.02,2.52-ho[2]],.36,.26,c.hatM,{bevel:.04}); bake(p); p.parent=head;}
  if(c.hair==='hijab'){ const l=[]; for(let i=0;i<=36;i++){const a=i/36*2*Math.PI; l.push([.385*Math.sin(a),-.25+.03*Math.cos(a),2.12+.40*Math.cos(a),.06],[.43*Math.sin(a),-.16,2.13+.43*Math.cos(a),.09],[.44*Math.sin(a),-.05,2.14+.44*Math.cos(a),.11]);} l.push([0,.13,2.2,.49,.40,.42],[0,.1,1.8,.4,.33,.3]); await part(N+'Hijab',head,ho,l,c.hairM,.015,12); await part(N+'Hijab2',body,B,[[0,0,1.64,.36,.30,.20],[0,-.02,1.50,.43,.31,.17],[0,-.06,1.38,.36,.28,.15],[0,-.12,1.28,.2,.2,.12]],c.hairM,.015,14); }
  // face
  const eo=[0,-.36,2.15], eyes=empty(N+'_eyes',[0,eo[1],eo[2]-ho[2]],head); R.eyes=eyes;
  R.brows={}; for(const s of [-1,1]){
    const k=c.eye??1;
    await part(N+'Eye'+s,eyes,eo,[[s*.155,-.365,2.15,.105*k,.06,.125*k]],white);
    await part(N+'Iris'+s,eyes,eo,[[s*.155-s*.01,-.413,2.145,.066*k,.02,.077*k]],irisM); await part(N+'Pupil'+s,eyes,eo,[[s*.155-s*.01,-.421,2.145,.042*k,.02,.052*k]],black);
    { const l=[]; for(let i=0;i<=24;i++){const a=(8+107*i/24)*D2; l.push([s*(.155+.106*k*Math.cos(a)),-.382-.02*Math.sin(a),2.15+.127*k*Math.sin(a),.013-.006*i/24]);} if(c.lash) for(const q of [0,1,2]) l.push(...limb([s*(.155+.088*k-q*.012),-.39,2.15+.07*k+q*.026],[s*(.155+.135*k-q*.012),-.392,2.15+.095*k+q*.035],.009,.004,0,6)); await part(N+'Lid'+s,eyes,eo,l,lidM,.006,2); }
    await part(N+'Glint'+s,eyes,eo,[[s*.155-s*.01-.022,-.440,2.172,.016,.006,.019],[s*.155-s*.01+.022,-.438,2.118,.008,.005,.009]],glint);
    const bo=[s*.165,-.405,2.34], b=empty(N+'_brow'+s,[bo[0],bo[1],bo[2]-ho[2]],head); R.brows[s]=b;
    await part(N+'Brow'+s,b,bo,limb([s*.085,-.425,2.335],[s*.245,-.385,2.335],c.lash||c.glasses?.017:.028,c.lash||c.glasses?.010:.018,0,20).map((b,i)=>[b[0],b[1],b[2]-.012+.026*Math.sin(Math.PI*i/20)+.02*(1-i/20),b[3]]),c.browM??c.hairM,.008,3); }
  R.eyeParts=Array.from(D.objects).filter(o=>o.parent&&o.parent.name===N+'_eyes'); R.closed=[]; for(const s of [-1,1]){const l=[]; for(let i=0;i<=24;i++){const a=(15+150*i/24)*D2,x=s*.155+.09*Math.cos(a); l.push([x,-.40+.10*Math.abs(x)*Math.abs(x)*4*.25,2.10+.06*Math.sin(a),.014]);} const o=await part(N+'Cl'+s,head,ho,l,lidM,.006,2); o.hide_render=true; R.closed.push(o);}
  R.mouths={ worry:await part(N+'Mworry',head,ho,Array.from({length:41},(_,i)=>{const t=-1+i/20;return [t*.085,-.405+Math.abs(t)*.012,1.925+.01*Math.sin(t*8),.015];}),mouthM,.006,4),
    smile:await part(N+'Msmile',head,ho,Array.from({length:41},(_,i)=>{const t=-1+i/20;return [t*.13,-.405+t*t*.035,1.905+.05*t*t,.018];}),smile,.007,4),
    oh:await part(N+'Moh',head,ho,[[0,-.395,1.915,.05,.025,.045]],mouthM) };
  if(c.glasses) for(const s of [-1,1]){ const g=prim('primitive_torus_add',{major_radius:.13,minor_radius:.012,location:[s*.155,-.45,2.14-ho[2]]},N+'Gl'+s,brass,{rot:[Math.PI/2,0,0],smooth:true}); g.parent=head; }
  // arms: hang down -Z, elbow at -.5
  const sx=bulk?.6:.36, sz=bulk?1.47:1.45, U=bulk?.37:.36, F=bulk?.33:.32; R.U=U; R.F=F; R.sz=sz;
  for(const s of [-1,1]){ const S0=[s*sx,0,sz], E0=[S0[0],0,sz-U], H0=[S0[0],0,sz-U-F];
    const sh=empty(N+'_sh'+s,S0,body), el=empty(N+'_el'+s,[0,0,-U],sh); R.arms[s]={sh,el,hands:{}};
    const hands=async(r0,r1,extra,k,bu)=>{ for(const pose of c.poses[s]){ const h=handBalls(s,H0,k,pose), o=await part(N+'FArm'+s+pose,el,E0,[...limb(E0,H0,r0,r1,bu,24),...extra,...h.l],c.skin,bulk?.0085:.0065,bulk?5:4); o.hide_render=pose!==c.poses[s][0]; R.arms[s].hands[pose]=o; if(h.grip) R.arms[s].grip=[0,h.grip[1],-F+h.grip[2]]; } };
    if(bulk){ const uab=await part(N+'UArm'+s,sh,S0,[...limb(S0,E0,.14,.135,.05),[S0[0],-.075,sz-.21,.15,.145,.15],[S0[0],.075,sz-.20,.14,.14,.15]],c.skin,vx,5); 
      // sleeve cloth is laid over the real arm surface, so skin cannot show above the hem
      C.view_layer.update(); const cl=[]; for(let zi=0;zi<=13;zi++){const z=-.06-zi*.0155; for(let q=0;q<56;q++){const a=q/56*2*Math.PI,h=hitAt(uab,[2*Math.cos(a),2*Math.sin(a),z],[-Math.cos(a),-Math.sin(a),0]); if(h) cl.push([h[0]+S0[0],h[1],h[2]+S0[2],.034]);}}
      const slv=await part(N+'Slv'+s,sh,S0,[[S0[0],0,sz,.235],[S0[0],0,sz-.13,.215],...cl],c.shirt,.013,5); await ringOn(N+'SlvH'+s,slv,sh,-.262,.024,c.trim);
await hands(.135,.082,[[E0[0],0,E0[2]-.10,.150]],1.10,.015);
    } else { const ua=await part(N+'UArm'+s,sh,S0,limb(S0,E0,.125,.11,.01,14),c.shirt,.015,4); await ringOn(N+'Cuff'+s,ua,sh,-U-.02,.02,c.trim);
      await hands(.09,.058,[],.84,.01); } }
  // legs
  if(c.skirt){ const l=[]; for(let i=0;i<=14;i++){const t=i/14; l.push([0,0,.80-.66*t,.335+.045*t,.27+.04*t,.1]);} const sk=await part(N+'Skirt',body,B,l,c.lower,.016,6); await ringOn(N+'SkTop',sk,body,.83,.030,c.trim); await ringOn(N+'SkHem',sk,body,.12,.022,c.hem??c.trim); }
  else R.pelvis=await part(N+'Pelvis',body,B,[.84,.79,.74,.69,.65].flatMap(z=>[-.20,-.15,-.10,-.05,0,.05,.10,.15,.20].map(x=>[x,0,z,.20,bulk?.222:.268,.085])),c.lower,.014,14);
  for(const s of [-1,1]){ const lx=c.skirt?.14:.2, o=[s*lx,0,.78], hip=empty(N+'_hip'+s,o,root); R.legs[s]=hip;
    let sho; if(!c.skirt) sho=await part(N+'Short'+s,hip,o,limb([o[0],0,.76],[o[0]+s*.01,0,.46],.19,.185,0,14),c.lower,vx,5);
    if(sho){ await ringOn(N+'ShH'+s,sho,hip,-.40,.018,shortsD); await lineOn(N+'ShS'+s,sho,hip,[[0,-.08],[0,-.39]],.02,shortsD,{side:s}); }
    await part(N+'Leg'+s,hip,o,[...limb([o[0],0,.5],[o[0]+s*.01,0,.1],.125,.085,.01,14),[o[0]+s*.01,-.09,.09,.11,.18,.065]],c.skin,vx,4);
    await part(N+'Str'+s,hip,o,limb([o[0]+s*.01-.10,-.10,.07],[o[0]+s*.01+.10,-.10,.07],.028,.028,0,20).map((b,i)=>[b[0],b[1],.07+.095*Math.sin(Math.PI*i/20),.03,.045,.022]),rubber,.012,3);
    await part(N+'San'+s,hip,o,[[o[0]+s*.01,-.08,.03,.135,.22,.035]],rubber); }
  // clothes
  const T=R.torso; if(!c.skirt) await ringOn(N+'Hem',T,body,bulk?.925:.885,.028,c.trim);
  {const l=[],rx=bulk?.215:.165,z=bulk?1.655:1.585; for(let i=0;i<60;i++){const a=i/60*2*Math.PI; l.push([rx*Math.cos(a),rx*.95*Math.sin(a)-.01,z+.035*Math.sin(a),.032]);} if(c.hair!=='hijab') await part(N+'Collar',body,B,l,c.trim,.013,4);}
  if(c.details) await c.details(R,T,body);
  return R;
}
async function star(n,T,body,x,z,r,m){ const p=[]; for(let i=0;i<=10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r; p.push([x+q*Math.cos(a),z+q*Math.sin(a)]);} await lineOn(n,T,body,p,.016,m,{n:8}); const f=[]; for(let i=0;i<5;i++){const a=Math.PI/2+i*2*Math.PI/5; f.push([x,z],[x+r*.8*Math.cos(a),z+r*.8*Math.sin(a)]);} await lineOn(n+'f',T,body,f,r*.2,m,{n:8}); }
const blB=mat('BlushB',[.50,.12,.08],{rough:.6,sss:.2}), blA=mat('BlushA',[.55,.17,.09],{rough:.6,sss:.2});
const skinB=mat('SkinB',[.34,.15,.07],{rough:.55,sss:.2,bump:.03}), skinC=mat('SkinC',[.50,.25,.12],{rough:.55,sss:.2,bump:.03});
const grey=mat('Grey',[.45,.45,.47],{rough:.7,bump:.4}), purple=mat('Kebaya',[.28,.06,.26],{rough:.85,bump:.07,bscale:30}), batik=mat('Batik',[.16,.07,.03],{rough:.85,bump:.2});
const cream=mat('Cream',[.62,.55,.42],{rough:.85,bump:.07,bscale:30}), navy=mat('Navy',[.03,.05,.16],{rough:.9,bump:.2}), teal=mat('Teal',[.03,.30,.28],{rough:.85,bump:.06}), pink=mat('Pink',[.65,.18,.22],{rough:.85,bump:.06}), yellow=mat('Yellow',[.75,.45,.07],{rough:.85,bump:.06}), blackM=mat('PeciM',[.012,.012,.015],{rough:.9});

const batikP=pattern('BatikP',[.13,.05,.02],[.55,.33,.12],'batik',7,.55,[.65,.45,.2]), plaid=pattern('Plaid',[.03,.06,.20],[.09,.17,.40],'plaid',34,.25,[.35,.08,.07]), flowers=pattern('Flowers',[.55,.11,.16],[.78,.38,.36],'batik',6,.75,[.9,.65,.2]), kebaya=pattern('KebayaP',[.28,.05,.25],[.42,.14,.38],'batik',13,.7,[.75,.5,.6]), sashM=pattern('Sash',[.60,.10,.04],[.85,.50,.12],'batik',12,.5);
const Hz=await character('Hamzah',{poses:{'-1':['relax','grip','log','open'],'1':['relax','cup','grip','log','open']},scale:1,bulk:true,vox:.015,skin,blush:blA,shirt,trim:shirtD,lower:shorts,hair:'tuft',hairM:hair,details:async(R,T,b)=>{await star('HzStar',T,b,0,1.36,.12,sunY);}});
const Nk=await character('Nenek',{poses:{'-1':['relax','open'],'1':['relax','open']},scale:.84,vox:.016,skin:skinB,blush:blB,shirt:kebaya,trim:gold,lower:batikP,skirt:true,hair:'bun',hairM:grey,glasses:true,eye:.8,details:async(R,T,b)=>{
  await lineOn('NkPl',T,b,[[0,1.53],[0,.80]],.016,gold); await dotsOn('NkBr',T,b,[[0,1.42],[0,1.27],[0,1.12]],.034,gold);
  for(let i=0;i<5;i++) await lineOn('NkSa'+i,T,b,[[-.27+i*.035,1.53],[.12+i*.045,.84]],.026,sashM); 
  await part('NkPin',R.head,[0,0,1.78],[...limb([-.27,.42,2.56],[.27,.42,2.36],.012,.012,0,24),[-.28,.42,2.565,.035],[.28,.42,2.355,.03]],gold);
  for(const s of [-1,1]) await part('NkEar'+s,R.head,[0,0,1.78],[[s*.46,-.03,1.965,.025]],gold);}});
const N1=await character('Pak',{poses:{'-1':['relax','grip'],'1':['relax']},scale:1.02,vox:.016,skin:skinB,blush:blB,shirt:cream,trim:cloudW,lower:plaid,hem:navy,skirt:true,hair:'peci',hairM:hair,hatM:blackM,eye:.85,details:async(R,T,b)=>{
  await lineOn('PkPl',T,b,[[0,1.52],[0,.80]],.013,cloudW); await dotsOn('PkBt',T,b,[[0,1.42],[0,1.26],[0,1.10],[0,.94]],.024,wood2);
  await lineOn('PkPo',T,b,[[.10,1.36],[.23,1.36],[.23,1.22],[.10,1.22],[.10,1.36]],.009,cloudW,{n:12});
  await part('PkMu',R.head,[0,0,1.78],[-1,1].flatMap(s=>limb([s*.012,-.43,1.985],[s*.125,-.395,1.962],.028,.010,0,14)),hair,.008,3);
  await part('PkPin',R.head,[0,0,1.78],[[0,-.345,2.52,.028,.015,.028]],gold);}});
const N2=await character('Ibu',{poses:{'-1':['relax','grip'],'1':['relax']},scale:.95,vox:.016,skin:skinC,blush:blA,shirt:pink,trim:cream,lower:flowers,hem:teal,skirt:true,hair:'hijab',hairM:teal,browM:hair,eye:.88,lash:true,details:async(R,T,b)=>{await part('IbBr',b,[0,0,0],[[.10,-.335,1.56,.035,.02,.035],...[0,1,2,3,4].map(i=>[.10+.045*Math.cos(i*1.257),-.33,1.56+.045*Math.sin(i*1.257),.02,.014,.02])],gold);}});
const N3=await character('Adik',{poses:{'-1':['relax','grip'],'1':['relax','open']},scale:.66,vox:.017,skin:skinC,blush:blA,shirt:yellow,trim:cloudW,lower:shorts,hair:'pig',hairM:hair,eye:1.05,lash:true,details:async(R,T,b)=>{
  for(const s of [-1,1]) await part('AdRb'+s,R.head,[0,0,1.78],[[s*.45,-.02,2.42,.05],[s*.45-.085,-.05,2.46,.075,.035,.055],[s*.45+.085,-.05,2.46,.075,.035,.055]],red,.011,2);
  await lineOn('AdHt',T,b,[[0,1.13],[-.10,1.26],[-.085,1.33],[-.04,1.34],[0,1.29],[.04,1.34],[.085,1.33],[.10,1.26],[0,1.13],[0,1.27],[-.06,1.28],[0,1.2],[.06,1.28]],.024,red,{n:10});}});

const handSet=(R,s,ks)=>{for(const k in R.arms[s].hands){const o=R.arms[s].hands[k]; for(const [f,p] of ks){o.hide_render=p!==k; o.keyframe_insert('hide_render',{frame:f});}}};
const handNow=(R,s,p)=>{for(const k in R.arms[s].hands) R.arms[s].hands[k].hide_render=k!==p;};
const put=(R,x,y,w)=>{R.root.location=[x,y,0];R.root.rotation_euler=[0,0,w];R.mouths.worry.hide_render=true;R.mouths.oh.hide_render=true;for(const s of [-1,1]){R.arms[s].sh.rotation_euler=[-.05,-s*.2,0];R.arms[s].el.rotation_euler=[-.3,0,0];}};
put(N1,-3.0,.25,.12);put(Nk,-1.65,-.1,.12);put(Hz,0,0,0);put(N2,1.68,.15,-.12);put(N3,2.8,-.25,-.15);
const ct=await catAt('Cat',null,[3.65,-.3,0]); ct.e.rotation_euler=[0,0,-.25]; ct.e.scale=[1.25,1.25,1.25]; for(const o of ct.g)o.hide_render=true;
const bg0=mat('Bg',[.42,.46,.48],{rough:1}); prim('primitive_plane_add',{size:80,location:[0,0,0]},'F',bg0); prim('primitive_plane_add',{size:80,location:[0,12,0]},'B',bg0,{rot:[Math.PI/2,0,0]});
aim(light('AREA','Key',[-4,-6,6],620,[1,.90,.78],{size:3}),[0,0,1.2]); aim(light('AREA','Fill',[5,-6,3],230,[.75,.85,1],{size:4}),[0,0,1.2]); aim(light('AREA','Rim',[2,5,6],500,[.6,.75,1],{size:3}),[0,0,1.5]);
const w=D.worlds.new('W');S.world=w;w.use_nodes=true;Array.from(w.node_tree.nodes).find(n=>n.type==='BACKGROUND').inputs.get('Color').default_value=[.12,.14,.17,1];
const cd=D.cameras.new('Cam'),cm=D.objects.new('Cam',cd);col.objects.link(cm);S.camera=cm; S.eevee.use_raytracing=false; S.view_settings.exposure=.45; S.eevee.taa_render_samples=48;
const shot=async(n,l,t,lens)=>{cd.lens=lens;cm.location=l;aim(cm,t);C.view_layer.update();await ba.render.frame({path:params.dir+'/'+n+'.png',attach:'none'});};
if(!params.only){await shot('models_lineup',[.2,-11.5,1.7],[.25,0,1.3],50); await shot('models_faces',[0,-8,2.1],[.0,0,1.95],62); await shot('models_sleeves',[0,-6.4,1.75],[0,0,1.68],70);}
// hand close-ups: everyone hidden except Hamzah and Adik style test row
S.render.resolution_percentage=50;
await shot('h_relax',[0,-5,1.0],[0,0,.75],60);
for(const s of [-1,1]){const a=Hz.arms[s]; a.sh.rotation_euler=[-.55,-s*.28,0]; a.el.rotation_euler=[-1.15,0,0];} handNow(Hz,-1,'grip'); handNow(Hz,1,'open');
const g=empty('gr',Hz.arms[-1].grip,Hz.arms[-1].el); const ct2=g.constraints.new('COPY_ROTATION'); ct2.target=Hz.root; await lanternFire('LX',lanternAt('LX',g,[0,0,-.4425]),flame);
await shot('h_grip',[-.5,-4.5,1.5],[-.4,-.4,1.0],75);
{const a=Hz.arms[1]; a.sh.rotation_euler=[-2.6,.55,0]; a.el.rotation_euler=[-.3,0,0];} await shot('h_open',[.6,-5.5,2.1],[.9,0,2.1],60);
S.render.resolution_percentage=100; return 'ok';
