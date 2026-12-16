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
