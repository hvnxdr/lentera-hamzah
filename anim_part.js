// ---------- props, sets
const litWin=mat('WinLit',[1,.6,.2],{emit:2.6,ecol:[1,.5,.15]});
const blanketM=mat('Blanket',[.10,.17,.42],{rough:.95,bump:.35,bscale:14}), sheet=mat('Sheet',[.62,.58,.5],{rough:.9,bump:.2}), nightPane=mat('Pane',[.1,.2,.5],{emit:.9,ecol:[.12,.25,.6]});
const cat=await catAt('Cat',null,[1.5,.75,0]); cat.e.scale=[1.25,1.25,1.25];
// held props
function grip(R,s,n){const g=empty(R.N+n,R.arms[s].grip,R.arms[s].el); const c=g.constraints.new('COPY_ROTATION'); c.target=R.root; return g;}
function pl(n,parent,loc,e,shadow,color=[1,.5,.17]){const o=light('POINT',n,loc,e,color,{shadow_soft_size:.08,use_shadow:shadow}); if(parent)o.parent=parent; return o;}
const LH=await lanternFire('LH',lanternAt('LH',grip(Hz,-1,'_grip'),[0,0,-.4425]),flame); const LHl=pl('LHlight',LH.e,[0,-.03,.02],0,true);
const fillH=light('POINT','FillH',[-.4,-1.6,1.6],0,[1,.52,.22],{shadow_soft_size:.5,use_shadow:false}); fillH.parent=Hz.root;
const PH=await plushAt('PH',grip(Hz,1,'_pg'),[-.08,-.10,.16]);
const NL=[]; for(const R of [N1,N2,N3]){const L=await lanternFire(R.N+'L',lanternAt(R.N+'L',grip(R,-1,'_grip'),[0,0,-.4425]),flame); NL.push({R,L,l:pl(R.N+'Lt',L.e,[0,-.15,.05],0,false)});}
// houses
await scenery(); await house('A',-4.4,4.9,2.8,2,1.5,.35); await house('B',4.7,5.9,2.8,2,1.5,-.35); await house('C',-3.2,12.5,3,2,1.6,.2); await house('D',5.6,14.5,3,2,1.6,-.2); await house('E',-60,3.8,3.4,2,1.7,0);
await banana('Ba',2.15,2.0,1.5); await banana('Bb',-6.4,3.0,1.7); await banana('Bc',-64,3.0,1.6); await banana('Bd',-56.0,3.4,1.8);
for(const s of [-1,1]) for(let i=0;i<9;i++) box('Post'+s+i,[s*3,-6+i*.65,.27],[.07,.07,.56],wood,{bevel:.015,rot:[0,.05*Math.sin(i*3),0]});
await balls('Moon',[[-6.6,34,9.2,.95]],moonM);
{const l=[]; for(let i=0;i<70;i++){const r=k=>{const v=Math.sin(i*k+k)*43758.5; return v-Math.floor(v);}; l.push([-26+52*r(12.9),42,5+16*r(78.2),.018+.025*r(37.7)]); l.push([-80+40*r(12.9),42,5+16*r(78.2),.018+.025*r(37.7)]);} await balls('Stars',l,moonM);}
const lit={}; for(const [n,w,d,h] of [['A',2.8,2,1.5],['B',2.8,2,1.5],['C',3,2,1.6],['D',3,2,1.6],['E',3.4,2,1.7]]){ lit[n]=[]; const e=D.objects.get('H'+n);
  for(const s of [-1,1]){const b=box(n+'Lit'+s,[s*w*.3,-d/2-.068,.45+h*.55],[.5,.05,.5],litWin); b.parent=e; lit[n].push(b);} 
  const l=pl(n+'WL',e,[0,-d/2-1.1,1.3],0,false); lit[n].l=l; }
// bedroom at x=60
box('RFloor',[60,0,-.05],[8,6,.1],wood); box('RBack',[60,1.75,2],[8,.1,4.2],wood2); box('RLeft',[57,0,2],[.1,6,4.2],wood2); box('RRight',[63.2,0,2],[.1,6,4.2],wood2);
for(let i=0;i<13;i++) box('RPl'+i,[57.2+i*.48,1.69,2],[.04,.05,4.2],wood);
box('RPane',[61.75,1.68,2.2],[.95,.05,.95],nightPane); for(const [a,b,c,d] of [[0,.52,1.15,.09],[0,-.52,1.15,.09],[.52,0,.09,1.1],[-.52,0,.09,1.1],[0,0,.06,1],[0,0,1,.06]]) box('RWf'+a+b+c,[61.75+a,1.64,2.2+b],[c,.08,d],wood);
box('Mattress',[60,.35,.3],[2.7,2.2,.5],sheet,{bevel:.1}); box('Headb',[60,1.5,.85],[2.8,.12,1.5],wood,{bevel:.05}); box('Table',[58.1,.3,.35],[.65,.65,.7],wood,{bevel:.04});
const LB=await lanternFire('LB',lanternAt('LB',null,[58.1,.1,.91]),flame); const LBl=pl('LBl',null,[58.15,-.15,1.0],0,true);
const PB=await plushAt('PB',null,[61.05,-.3,.82]);
const bl=empty('BlanketE',[60,.4,-.2]); {const l=[[0,.05,1.0,1.06,.66,.95],[0,.02,1.42,.98,.46,.36],[0,-.2,.85,1.25,.85,.25]]; for(let i=0;i<40;i++){const a=i/40*2*Math.PI; l.push([.47*Math.cos(a),-.02+.44*Math.sin(a),1.83+.02*Math.sin(a*5),.13]);} await part('Blk',bl,[0,0,0],l,blanketM,.022,6);}
light('AREA','RMoon',[62.2,-1.6,3.4],75,[.35,.55,1],{size:1.2,use_shadow:false}).rotation_euler=[.2,.6,0];
// hug props + log + river
const LP=await lanternFire('LP',lanternAt('LP',null,[-61.05,-.35,.205]),flame), LPl=pl('LPl',null,[-60.6,-1.0,.7],0,true); const PP=await plushAt('PP',null,[-60.72,-.45,.25]);
box('EDoorLit',[0,-1.08,1.15],[.55,.06,1.4],litWin).parent=D.objects.get('HE'); const doorL=pl('DoorL',null,[-60,1.1,1.6],30,false);
const barkM=(()=>{const m=mat('LogBark',[.16,.075,.032],{rough:.92}),nt=m.node_tree,p=Array.from(nt.nodes).find(n=>n.type==='BSDF_PRINCIPLED'),tc=nt.nodes.new('ShaderNodeTexCoord'),mp=nt.nodes.new('ShaderNodeMapping'),no=nt.nodes.new('ShaderNodeTexNoise'),mx=nt.nodes.new('ShaderNodeMix'),bu=nt.nodes.new('ShaderNodeBump'); mp.inputs.get('Scale').default_value=[1.6,12,12]; no.inputs.get('Scale').default_value=2.8; no.inputs.get('Detail').default_value=6; no.inputs.get('Roughness').default_value=.65; mx.data_type='RGBA'; mx.inputs.get('A').default_value=[.055,.022,.010,1]; mx.inputs.get('B').default_value=[.23,.115,.048,1]; bu.inputs.get('Strength').default_value=.75; bu.inputs.get('Distance').default_value=.035; nt.links.new(tc.outputs.get('Object'),mp.inputs.get('Vector')); nt.links.new(mp.outputs.get('Vector'),no.inputs.get('Vector')); nt.links.new(no.outputs.get('Fac'),mx.inputs.get('Factor')); nt.links.new(mx.outputs.get('Result'),p.inputs.get('Base Color')); nt.links.new(no.outputs.get('Fac'),bu.inputs.get('Height')); nt.links.new(bu.outputs.get('Normal'),p.inputs.get('Normal')); return m;})();
const cutM=(()=>{const m=mat('LogCut',[.58,.42,.22],{rough:.82}),nt=m.node_tree,p=Array.from(nt.nodes).find(n=>n.type==='BSDF_PRINCIPLED'),tc=nt.nodes.new('ShaderNodeTexCoord'),wv=nt.nodes.new('ShaderNodeTexWave'),mx=nt.nodes.new('ShaderNodeMix'),bu=nt.nodes.new('ShaderNodeBump'); wv.wave_type='RINGS'; wv.rings_direction='Z'; wv.inputs.get('Scale').default_value=7; wv.inputs.get('Distortion').default_value=2.4; wv.inputs.get('Detail').default_value=3; mx.data_type='RGBA'; mx.inputs.get('A').default_value=[.66,.50,.28,1]; mx.inputs.get('B').default_value=[.32,.18,.08,1]; bu.inputs.get('Strength').default_value=.22; bu.inputs.get('Distance').default_value=.015; nt.links.new(tc.outputs.get('Object'),wv.inputs.get('Vector')); nt.links.new(wv.outputs.get('Fac'),mx.inputs.get('Factor')); nt.links.new(mx.outputs.get('Result'),p.inputs.get('Base Color')); nt.links.new(wv.outputs.get('Fac'),bu.inputs.get('Height')); nt.links.new(bu.outputs.get('Normal'),p.inputs.get('Normal')); return m;})();
const mossM=mat('Moss',[.055,.15,.032],{rough:.95,bump:.55,bscale:24});
const log=empty('Log',[0,0,-50]); {
  // sculpted trunk with bark ridges, gentle organic bend, and recessed cut-wood ends
  const NX=64,NA=36,L=1.45,pos=[],faces=[];
  for(let i=0;i<=NX;i++){const u=i/NX,x=-L+2*L*u, gripD=1-.55*(Math.exp(-Math.pow((x+.6)/.18,2))+Math.exp(-Math.pow((x-.6)/.18,2)));
    const cy=.014*Math.sin(x*1.7), cz=.012*Math.cos(x*1.9+.6), baseR=.130+.014*Math.pow(x/L,2)+.007*Math.sin(x*3.1);
    for(let j=0;j<NA;j++){const a=j/NA*2*Math.PI, ridge=gripD*(.0075*Math.sin(a*11+1.3*Math.sin(x*2.4))+.0045*Math.cos(a*19-x*3.2)+.003*Math.sin(a*7+x*5));
      const r=baseR+ridge; pos.push(x,cy+r*Math.cos(a),cz+r*Math.sin(a));}}
  for(let i=0;i<NX;i++) for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA,c=(i+1)*NA+(j+1)%NA,d=(i+1)*NA+j; faces.push([a,b,c,d]);}
  const c=await mesh('LogC',pos,faces,barkM,true); c.parent=log;
  for(const sx of [-1,1]){const x=sx*L,cy=.014*Math.sin(x*1.7),cz=.012*Math.cos(x*1.9+.6);
    const rim=cyl('LogRim'+sx,[x,cy,cz],.143,.032,barkM,{rot:[0,Math.PI/2,0],bevel:.008}); rim.parent=log;
    const cap=cyl('LogCap'+sx,[x+sx*.004,cy,cz],.124,.028,cutM,{rot:[0,Math.PI/2,0],bevel:.004}); cap.parent=log;}
  // sawn-off branch stubs with crisp ringed cut-wood faces
  const stub=(n,p,dir,r0,r1,len)=>{const m=Math.hypot(...dir),u=dir.map(v=>v/m),mid=p.map((v,i)=>v+u[i]*len*.5),tip=p.map((v,i)=>v+u[i]*len),tip2=p.map((v,i)=>v+u[i]*(len+.006));
    const b=cyl(n,mid,r0,len,barkM,{bevel:.006}); b.parent=log; aim(b,p);
    const k=cyl(n+'Cut',tip2,r1*.92,.012,cutM,{bevel:.002}); k.parent=log; aim(k,p);};
  stub('Stub1',[-1.08,-.02,.08],[-.45,-.52,.72],.056,.050,.17);
  stub('Stub2',[-.14,-.05,.07],[.22,-.68,.70],.044,.040,.12);
  stub('Stub3',[.22,-.06,-.06],[.26,-.70,-.66],.046,.041,.13);
  // moss patches + small leafy sprout on left end
  await part('LogMoss1',log,[0,0,0],[[-.95,-.05,.12,.085,.055,.030],[-.88,-.07,.11,.065,.05,.026],[-1.01,-.03,.125,.06,.045,.024]],mossM,.007,3);
  await part('LogMoss2',log,[0,0,0],[[-.02,-.04,.128,.075,.05,.026],[.05,-.06,.122,.055,.045,.024]],mossM,.007,3);
  await part('LogTwig',log,[0,0,0],limb([-1.28,-.01,.11],[-1.36,-.03,.30],.019,.011,0,10),wood2,.005,2);
  for(const [i,p,rot,sc] of [[1,[-1.41,-.04,.31],[.25,.55,.25],[.078,.020,.038]],[2,[-1.31,-.05,.27],[-.15,-.55,-.25],[.072,.020,.035]],[3,[-1.36,-.03,.34],[.1,.12,.15],[.064,.018,.032]]]){const lf=await part('LogLf'+i,log,p,[[p[0],p[1],p[2],...sc]],leaf); lf.location=p; lf.rotation_euler=rot;}
  const c2=await catAt('Cat2',log,[1.05,0,.11]); for(const o of c2.g) o.hide_render=true;
}
const river=[]; for(let i=0;i<46;i++){const y=-3+Math.floor(i/2)*1.25, s=i%2?1:-1, x=.9*Math.sin(Math.max(0,y)*.22)+s*(1.45+.12*Math.sin(i*4)); const o=await balls('Riv'+i,[[0,0,0,.05,.05,.075]],flame); o.location=[x,y,.14]; o.visible_shadow=false; river.push([o,y]);}
const rivL=[0,4,8,12,17,22].map((y,i)=>pl('RivL'+i,null,[.9*Math.sin(y*.22),y,1.1],0,false));
// ---------- key helpers
const kl=(o,f,v)=>{o.location=v;o.keyframe_insert('location',{frame:f});}, kr=(o,f,v)=>{o.rotation_euler=v;o.keyframe_insert('rotation_euler',{frame:f});};
const ke=(l,ks)=>{for(const [f,v] of ks){l.data.energy=v;l.data.keyframe_insert('energy',{frame:f});}};
const hide=(os,ks)=>{for(const o of os) for(const [f,v] of ks){o.hide_render=v;o.keyframe_insert('hide_render',{frame:f});}};
const place=(R,f,x,y,z,yaw)=>{kl(R.root,f,[x,y,z]);kr(R.root,f,[0,0,yaw]);};
const hold=(R,a,b,x,y,z,yaw)=>{place(R,a,x,y,z,yaw);place(R,b,x,y,z,yaw);};
const off=(R,a,b)=>hold(R,a,b,0,0,-60,0);
const arm=(R,s,f,v)=>{kr(R.arms[s].sh,f,[v[0],v[1]*-s,v[2]*-s]);kr(R.arms[s].el,f,[v[3],0,0]);}; // [forward,outward,inward-turn,elbow]
const armH=(R,s,a,b,v)=>{arm(R,s,a,v);arm(R,s,b,v);};
const brow=(R,f,t,z=0)=>{for(const s of [-1,1]){const b=R.brows[s];kr(b,f,[0,t*s,0]);const c=b.location;kl(b,f,[c[0],c[1],.56+z]);}};
const mouth=(R,ks)=>{for(const k in R.mouths) hide([R.mouths[k]],ks.map(([f,m])=>[f,m!==k]));};
const legs0=(R,f)=>{for(const s of [-1,1])kr(R.legs[s],f,[0,0,0]);kl(R.body,f,[0,0,0]);kr(R.body,f,[0,0,0]);};
function idle(R,a,b,k=1){for(let f=a;f<=b;f+=12){kl(R.body,f,[0,0,.012*k*Math.sin(f*.13)]);kr(R.body,f,[0,.012*k*Math.sin(f*.07),0]);} for(const s of [-1,1]){kr(R.legs[s],a,[0,0,0]);kr(R.legs[s],b,[0,0,0]);}}
const head=(R,f,v)=>kr(R.head,f,v);
function walk(R,ks,o={}){ const amp=o.amp??.4, cyc=4*.75*Math.sin(amp)*R.scale; let ph=0,px=null,py;
  for(let i=1;i<ks.length;i++){const [f0,x0,y0]=ks[i-1],[f1,x1,y1]=ks[i]; const yaw=o.yaw??Math.atan2(x1-x0,-(y1-y0));
    for(let f=f0;f<=f1;f+=2){const t=(f-f0)/(f1-f0),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t; if(px!==null)ph+=2*Math.PI*Math.hypot(x-px,y-py)/cyc; px=x;py=y;
      const e=Math.min(1,(f-f0+2)/8,(f1-f)/8+(o.cut?1:0)); kl(R.root,f,[x,y,0]); kr(R.root,f,[0,0,yaw]);
      for(const s of [-1,1]) kr(R.legs[s],f,[s*amp*e*Math.sin(ph),0,0]); kl(R.body,f,[0,0,.035*e*Math.abs(Math.cos(ph))]); kr(R.body,f,[.03,.035*e*Math.sin(ph),.06*e*Math.sin(ph)]); } } }
const HOLDL=[-.55,.28,0,-1.15], HUGP=[-.35,.12,.6,-1.7], DOWN=[0,.16,0,-.25];
const cams=[]; function cam(n,lens,ks){const d=D.cameras.new(n),o=D.objects.new(n,d);col.objects.link(o);d.lens=lens;d.clip_end=300;for(const [f,l,t] of ks){o.location=l;aim(o,t);o.keyframe_insert('location',{frame:f});o.keyframe_insert('rotation_euler',{frame:f});}const m=S.timeline_markers.new(n,{frame:ks[0][0]});m.camera=o;cams.push(o);return o;}
const T=1344; S.frame_start=1;S.frame_end=T;
for(const R of [Hz,Nk,N1,N2,N3]) for(let i=0,f=40+R.N.length*9;f<T;i++,f+=70+(i*37)%50){if(f>1050&&f<1135)continue; for(const [d,v] of [[0,1],[2,.08],[5,1]]){R.eyes.scale=[1,1,v];R.eyes.keyframe_insert('scale',{frame:f+d});}}
for(const [i,p] of [[-1.9,.6,.8],[1.2,.3,.75],[1.9,1.2,1.7],[-1.7,2,1.5],[-2.3,-.2,.45],[2.5,-1,1],[-59,1.2,2.1],[-61.8,.9,1.4],[-58.2,.3,.8]].entries()){const o=await balls('Fly'+i,[[0,0,0,.014]],flame); o.location=p; hide([o],[[1,false],[157,true],[253,false]]); for(let f=1;f<=1344;f+=24){o.location=[p[0]+.2*Math.sin(f*.021+i),p[1],p[2]+.12*Math.sin(f*.035+i*2)]; o.keyframe_insert('location',{frame:f});}}
// hand shapes per shot
handSet(Hz,-1,[[1,'relax'],[157,'log'],[253,'grip'],[378,'relax'],[457,'grip'],[913,'grip'],[1062,'relax'],[1129,'grip']]); handSet(Hz,1,[[1,'relax'],[157,'log'],[253,'grip'],[378,'relax'],[457,'cup'],[1062,'relax'],[1129,'cup']]);
for(const s of [-1,1]) handSet(Nk,s,[[1,'relax'],[1062,'open'],[1129,'relax']]); for(const R of [N1,N2,N3]) handSet(R,-1,[[1,'relax'],[697,'grip']]); handSet(N3,1,[[1,'relax'],[1129,'open']]);
// 1: blackout
cam('C1',35,[[1,[.4,-9.5,3.4],[0,8,1.9]],[156,[.2,-7.8,2.9],[0,8,1.7]]]); for(const R of [Hz,Nk,N1,N2,N3]) off(R,1,156);
const outs={D:98,C:105,B:112,A:119}; for(const n in outs){const f=outs[n]; hide(lit[n],[[1,false],[f,true],[f+3,false],[f+5,true],[1129+({A:8,B:20,C:40,D:55})[n],false]]); ke(lit[n].l,[[1,32],[f-1,32],[f,0],[1129,0],[1129+({A:12,B:24,C:44,D:59})[n],32]]);} hide(lit.E,[[1,false]]);
// 2a: the strongest boy
hold(Hz,157,252,0,0,0,0); cam('C2a',42,[[157,[.5,-7.4,1.25],[.15,0,1.45]],[252,[.3,-6.7,1.25],[.15,0,1.50]]]);
for(let f=157;f<=252;f+=5){const b=.5-.5*Math.cos((f-157)/95*Math.PI*4), z=-.04*b; kl(Hz.body,f,[0,0,z]); const a=-.08-.12*b,e=a-.82-.92*b; for(const s of [-1,1]){arm(Hz,s,f,[a,.06,0,e-a]);kr(Hz.legs[s],f,[0,s*-.08,0]);}
  kl(log,f,[0,Hz.U*Math.sin(a)+(Hz.F+.18)*Math.sin(e)-.09*Math.cos(e),Hz.sz+z-Hz.U*Math.cos(a)-(Hz.F+.18)*Math.cos(e)-.09*Math.sin(e)]);}
kl(log,156,[0,0,-60]);kl(log,253,[0,0,-60]);
brow(Hz,157,-.12);brow(Hz,252,-.12);
// 2b: the secret
cam('C2b',42,[[253,[60.1,-4.9,1.9],[59.9,.3,1.48]],[456,[59.9,-4.4,1.85],[59.6,.3,1.6]]]);
for(let f=253;f<=456;f+=3){const q=f<345?.012:0; place(Hz,f,60+q*Math.sin(f*2.1),.4,-.2,0); } for(const f of [253,456]){legs0(Hz,f);for(const s of [-1,1])arm(Hz,s,f,[-.2,.10,.5,-2.3]);}
kl(bl,253,[60,.4,-.2]);kl(bl,352,[60,.4,-.2]);kl(bl,378,[60,.36,-.97]);
brow(Hz,253,.32,.03);brow(Hz,350,.32,.03);brow(Hz,374,-.16);brow(Hz,456,-.16);
head(Hz,252,[0,0,0]);head(Hz,253,[.06,0,0]);head(Hz,285,[.06,0,.35]);head(Hz,305,[.06,0,.35]);head(Hz,320,[.06,0,-.3]);head(Hz,345,[.04,0,-.3]);head(Hz,375,[0,0,0]);head(Hz,456,[0,0,0]);
hide(LB.all.slice(-2),[[1,true],[355,false]]); ke(LBl,[[354,0],[358,30],[361,18],[370,34]]);
// 3a: walking
walk(Hz,[[457,.5,2.6],[528,0,.2]],{amp:.36,cut:1,yaw:0}); cam('C3a',45,[[457,[-.5,-4.0,1.2],[.25,2,1.5]],[528,[-.5,-6.3,1.2],[0,.2,1.45]]]);
const outdoors=[457,1061]; for(const [a,b] of [[457,1061]]){armH(Hz,-1,a,b,HOLDL);armH(Hz,1,a,b,HUGP);}
ke(LHl,[[456,0],[457,36],[1061,36],[1062,0],[1128,0],[1129,36]]); ke(fillH,[[456,0],[457,13],[528,13],[529,3],[560,3],[625,13],[1061,13],[1062,16]]);
brow(Hz,457,.3,.02);brow(Hz,640,.3,.02);
// 3b-c: the monster is a cat
off(Hz,529,568); walk(Hz,[[569,-2.6,.35],[632,-.15,.35]],{amp:.36}); place(Hz,633,-.15,.35,0,Math.PI/2); place(Hz,655,-.15,.35,0,.75); place(Hz,696,-.15,.35,0,.75); idle(Hz,634,696);
cam('C3b',38,[[529,[1.0,-4.6,1.0],[1.5,1.4,1.25]],[575,[1.0,-4.5,1.05],[1.3,1.2,1.25]],[640,[.7,-6.1,1.4],[.6,.6,1.35]],[696,[.65,-5.7,1.4],[.55,.6,1.38]]]);
brow(Hz,655,0,.02);brow(Hz,696,0); head(Hz,600,[0,0,0]);head(Hz,632,[.12,0,.1]);head(Hz,696,[.1,0,.1]);
hide(cat.g,[[1,true],[529,false],[612,true]]);hide(cat.k,[[1,false],[529,true],[612,false]]); for(let f=529;f<=1344;f+=10)kr(cat.tail,f,[0,.35*Math.sin(f*.09),0]); kr(cat.e,1,[0,0,-.15]); for(const [f,z] of [[1,0],[156,0],[157,-60],[528,-60],[529,0]]) kl(cat.e,f,[1.5,.75,z]);
// 4: neighbours join
cam('C4',38,[[697,[.5,-3.2,2.5],[.1,4.0,1.1]],[912,[.2,-8.6,2.9],[0,.3,1.05]]]); walk(Hz,[[697,.65,5.2],[912,0,-2.2]],{amp:.36,cut:1,yaw:0}); brow(Hz,697,0);brow(Hz,912,0);head(Hz,697,[0,0,0]);head(Hz,790,[0,0,-.3]);head(Hz,850,[0,0,.3]);head(Hz,912,[0,0,0]);
for(const R of [Nk,N1,N2,N3]) off(R,157,696); off(Nk,697,912);
const J=[[N1,705,[[705,-4.0,8.0],[752,-2.1,6.6],[912,-.98,-.2]],.24],[N2,735,[[735,4.4,9.0],[782,2.2,7.4],[912,.98,1.3]],.24],[N3,790,[[790,-3.6,8.0],[826,-2.2,6.2],[912,-2.35,-.6]],.48]];
J.forEach(([R,f0,ks,amp],i)=>{off(R,697,f0-1); walk(R,ks,{amp,cut:1});
  armH(R,-1,697,1344,HOLDL);armH(R,1,697,1344,DOWN); hide(NL[i].L.all.slice(-2),[[1,true],[f0,false],[913,true],[1129,false]]); ke(NL[i].l,[[f0-1,0],[f0,24],[912,24],[913,0],[1128,0],[1129,24]]); mouth(R,[[1,'smile']]); brow(R,1,.05);});
// 5: Nenek
for(const R of [N1,N2,N3]) off(R,913,1128);
cam('C5a',42,[[913,[-60.2,-6.6,1.6],[-60.2,0,1.45]],[1061,[-60,-5.9,1.6],[-60,0,1.48]]]); cam('C5b',45,[[1062,[-60.05,-6.4,1.65],[-60.05,0,1.5]],[1128,[-60.05,-5.6,1.7],[-60.05,0,1.6]]]);
walk(Hz,[[913,-62.4,-.1],[963,-60.55,-.1]],{amp:.36}); place(Hz,964,-60.55,-.1,0,Math.PI/2);place(Hz,980,-60.55,-.1,0,1.05);place(Hz,1061,-60.55,-.1,0,1.05); idle(Hz,966,1061);
hold(Nk,913,1061,-59.4,0,0,-1.0);idle(Nk,913,1061); armH(Nk,-1,913,1061,[-.5,.05,.4,-1.2]);armH(Nk,1,913,1061,[-.5,.05,.4,-1.2]); head(Nk,948,[0,0,0]);head(Nk,960,[-.1,.12,0]);head(Nk,1000,[-.1,.12,0]);head(Nk,1012,[-.08,0,0]);head(Nk,1061,[-.08,0,0]);head(Hz,913,[0,0,0]);head(Hz,975,[.1,0,0]);head(Hz,1010,[.1,0,0]);head(Hz,1016,[.22,0,0]);head(Hz,1028,[.22,0,0]);head(Hz,1036,[.04,0,0]);head(Hz,1061,[.04,0,0]);
brow(Hz,913,0);brow(Hz,1005,.1);brow(Hz,1014,.34,.02);brow(Hz,1028,.34,.02);brow(Hz,1038,-.08);brow(Hz,1128,.1); brow(Nk,913,.15,.02);brow(Nk,1128,.15,.02);
for(const [f,x1,x2] of [[1062,-60.64,-59.42],[1080,-60.45,-59.60],[1128,-60.45,-59.60]]){place(Hz,f,x1,0,0,.62);place(Nk,f,x2,-.22,0,-.62);}
for(const [f,k] of [[1062,.25],[1082,1],[1128,1]]){arm(Hz,1,f,[-.10*k,.58*k,0,-.35*k]);arm(Hz,-1,f,[-1.05*k,.0,.95*k,-.62*k]);arm(Nk,-1,f,[-.2*k,.85*k,0,-.5*k]);arm(Nk,1,f,[-.95*k,.05,.75*k,-1.2*k]);}
head(Hz,1062,[0,0,.1]);head(Hz,1084,[.05,.20,-.15]);head(Hz,1128,[.05,.20,-.15]);head(Nk,1062,[0,0,-.1]);head(Nk,1084,[-.02,-.20,.15]);head(Nk,1128,[-.02,-.20,.15]);
for(let f=1084;f<=1126;f+=14){kr(Hz.body,f,[.02,.025*Math.sin(f*.14),0]);kr(Nk.body,f,[.02,.025*Math.sin(f*.14),0]);} kl(Hz.body,1062,[0,0,0]);kl(Hz.body,1128,[0,0,0]);
hide(LH.all,[[1,true],[457,false],[1062,true],[1129,false]]);hide(PH.all,[[1,true],[457,false],[1062,true],[1129,false]]);hide([...LP.all,...PP.all],[[1,true],[1062,false],[1129,true]]);ke(LPl,[[1061,0],[1062,34]]);
mouth(Hz,[[1,'smile'],[253,'worry'],[372,'smile'],[457,'worry'],[616,'oh'],[640,'smile'],[1012,'worry'],[1034,'smile']]); mouth(Nk,[[1,'smile'],[950,'oh'],[954,'smile'],[960,'oh'],[966,'smile'],[974,'oh'],[982,'smile']]);
for(const R of [Hz,Nk]){hide(R.eyeParts,[[1,false],[1084,true],[1129,false]]);hide(R.closed,[[1,true],[1084,false],[1129,true]]);}
// 6: river of light
cam('C6',32,[[1129,[0,-8.8,1.9],[0,0,.95]],[1165,[0,-9.2,2.0],[0,0,.95]],[1300,[0,-14.2,6.0],[0,9.5,.2]],[1344,[0,-14.6,6.2],[0,9.5,.3]]]);
[[Hz,-.5,-1.6,.1],[Nk,.42,-1.65,-.1],[N1,-1.45,-1.0,.2],[N2,1.3,-1.0,-.2],[N3,0,-2.5,0]].forEach(([R,x,y,w])=>{hold(R,1129,T,x,y,0,w);idle(R,1129,T);head(R,1129,[0,0,0]);head(R,1200,[-.12,0,0]);});
armH(Hz,-1,1129,T,HOLDL);armH(Hz,1,1129,T,HUGP);armH(Nk,-1,1129,T,DOWN);armH(Nk,1,1129,T,DOWN); brow(Hz,1129,0); for(let f=1129;f<=T;f+=8)arm(N3,1,f,[-2.55,-.75+.25*Math.sin(f*.39),0,-.3]);
for(const [o,y] of river) hide([o],[[1,true],[Math.round(1150+(y+3)*4.2),false]]); rivL.forEach((l,i)=>ke(l,[[1150+i*18,0],[1172+i*18,42]]));
// ---------- light, world
aim(light('AREA','MoonRim',[2.6,3.6,5.2],200,[.35,.55,1],{size:1.6}),[0,0,1.2]); aim(light('AREA','MoonRim2',[-57.4,3.0,5],120,[.35,.55,1],{size:1.6}),[-60,0,1.3]);
aim(light('SUN','MoonSun',[4,6,8],.7,[.35,.5,1],{angle:.05}),[0,0,0]); const day=light('SUN','DaySun',[-4,-6,7],0,[1,.86,.66],{angle:.05}); aim(day,[0,0,0]); ke(day,[[1,0],[156,0],[157,3.6],[252,3.6],[253,0]]); ke(D.objects.get('MoonRim'),[[1,200]]);
hide(['Moon','Stars'].map(n=>D.objects.get(n)),[[1,false],[157,true],[253,false]]); hide([D.objects.get('Moon')],[[1129,true]]);
S['day']=.5; for(const [f,v] of [[1,.22],[95,.12],[125,.0],[156,0],[157,.95],[252,.95],[253,0]]){S['day']=v;S.keyframe_insert('["day"]',{frame:f});}
const w=D.worlds.new('Night'); S.world=w; w.use_nodes=true; {const nt=w.node_tree, bg=Array.from(nt.nodes).find(n=>n.type==='BACKGROUND'), at=nt.nodes.new('ShaderNodeAttribute'), mx=nt.nodes.new('ShaderNodeMix'); at.attribute_type='VIEW_LAYER';at.attribute_name='day'; mx.data_type='RGBA'; mx.inputs.get('A').default_value=[.010,.023,.072,1]; mx.inputs.get('B').default_value=[.30,.52,.80,1]; nt.links.new(at.outputs.get('Fac'),mx.inputs.get('Factor')); nt.links.new(mx.outputs.get('Result'),bg.inputs.get('Color')); bg.inputs.get('Strength').default_value=1;}
const t=D.node_groups.new('Comp','CompositorNodeTree'); t.interface.new_socket({name:'Image',in_out:'OUTPUT',socket_type:'NodeSocketColor'});
const rl=t.nodes.new('CompositorNodeRLayers'),g=t.nodes.new('CompositorNodeGlare'),out=t.nodes.new('NodeGroupOutput'); g.inputs.get('Type').default_value='Bloom';g.inputs.get('Strength').default_value=.35;g.inputs.get('Size').default_value=.5;
t.links.new(rl.outputs.get('Image'),g.inputs.get('Image'));t.links.new(g.outputs.get('Image'),out.inputs.get('Image'));S.compositing_node_group=t;
S.camera=cams[0]; S.eevee.use_raytracing=false; S.eevee.taa_render_samples=8;
await ba.session.save({path:params.out});
return {objects:D.objects.length};
