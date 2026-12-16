import numpy as np, subprocess, sys, wave
SR=44100; DUR=56.0; N=int(SR*DUR); rng=np.random.default_rng(3)
def load(p): 
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-af','loudnorm=I=-17:TP=-2','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).copy()
bed=np.zeros(N)
def put(buf,x,t,g=1):
    i=int(t*SR); e=min(N,i+len(x)); 
    if i<N: buf[i:e]+=x[:e-i]*g
def kal(f,d=1.8):
    t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*t)*np.exp(-2.6*t)+.28*np.sin(2*np.pi*f*2.76*t)*np.exp(-9*t)+.1*np.sin(2*np.pi*f*5.4*t)*np.exp(-18*t))*np.minimum(1,t/.004)
def pad(f,d):
    t=np.arange(int(d*SR))/SR; e=np.minimum(1,np.minimum(t/1.2,(d-t)/1.2)); return sum(np.sin(2*np.pi*f*k*(1+dt)*t)/k**2 for k in (1,2,3) for dt in (-.002,.002))*e
hz=lambda m:440*2**((m-69)/12)
def phrase(t0,t1,notes,step,g):
    t=t0;i=0
    while t<t1-.3:
        n=notes[i%len(notes)]
        if n: put(bed,kal(hz(n)),t,g)
        t+=step;i+=1
warm=[72,0,76,79,0,76,74,0,72,0,69,72,0,67,0,0]; sad=[69,0,0,72,0,0,71,0,0,64,0,0]; big=[72,76,79,84,79,76,74,79,83,79,77,72,76,79,84,88]
phrase(.3,4.6,warm,.36,.16); phrase(6.6,10.4,[72,76,79,76,72,76,81,79],.24,.17); phrase(11,14.8,sad,.42,.11); phrase(15,19,warm,.4,.14); phrase(19,24.8,sad,.42,.12); phrase(25.4,29,[79,76,79,84,0,81,79,76],.28,.15); phrase(29,38,warm,.34,.16); phrase(38,47,warm,.42,.13); phrase(47,54,big,.3,.17); put(bed,kal(hz(84),3),54.2,.2); put(bed,kal(hz(72),3),54.2,.2)
for t,d,ch in [(0,5,[48,55,64]),(6.5,4.2,[48,55,64]),(10.5,4.6,[45,52,60]),(14.8,4.4,[48,55,64]),(19,6.2,[45,52,59]),(25,4.4,[48,55,64]),(29,4.8,[48,55,64]),(33.5,5,[53,60,69]),(38,5,[45,52,60]),(42.6,5,[53,60,69]),(47,4.8,[48,55,64]),(51.3,4.7,[48,55,67])]:
    for n in ch: put(bed,pad(hz(n),d),t,.022)
t=np.arange(N)/SR
cr=np.zeros(N)
for f,r,p in ((4300,2.1,0),(4750,1.7,.4),(3900,2.6,.9)):
    ph=((t*r/2+p)%1); cr+=np.sin(2*np.pi*f*t)*(ph<.35)*np.maximum(0,np.sin(2*np.pi*28*t))*np.sin(np.pi*np.clip(ph/.35,0,1))
cr*=np.where((t>6.5)&(t<10.5),0,np.where((t>10.5)&(t<19),.5,1)); bed+=.014*cr
def thud(f,d=.18): 
    q=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*f*q*(1-.8*q))*np.exp(-28*q)+.15*rng.standard_normal(len(q))*np.exp(-60*q)
for a in (98,105,112,119): put(bed,thud(75,.4),a/24,.3)
for a,b,st in ((457,528,13),(569,632,13),(697,912,13),(913,963,13)):
    for f in range(a,b,st): put(bed,thud(105),f/24,.11)
for f in (355,735,765,805): put(bed,kal(hz(91),1.2),f/24,.10)
which,out=sys.argv[1:3]
src={'el':('n%d.mp3',{2:2.15,3:2.78,5:2.36}),'free':('free/f%d.wav',{2:float(sys.argv[3]),3:float(sys.argv[4]),5:float(sys.argv[5])} if which=='free' else {})}[which]
starts={1:(2.6,),2:(6.9,11.0),3:(20.1,25.1),4:(30.5,),5:(39.4,42.1),6:(48.5,)}
vo=np.zeros(N)
for i,st in starts.items():
    x=load(src[0]%i); parts=[x] if len(st)==1 else [x[:int(src[1][i]*SR)],x[int(src[1][i]*SR):]]
    for p,s in zip(parts,st):
        k=int(.012*SR); p=p.copy(); p[:k]*=np.linspace(0,1,k); p[-k:]*=np.linspace(1,0,k); put(vo,p,s); print(which,i,s,round(s+len(p)/SR,2))
env=np.convolve(np.abs(vo),np.ones(8820)/8820,'same'); duck=1-.5*np.clip(env/.03,0,1)
m=vo*.95+bed*duck; m*=np.minimum(1,(DUR-t)/1.2); m*=.89/max(.89,np.abs(m).max())
w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype('<i2').tobytes()); w.close()
