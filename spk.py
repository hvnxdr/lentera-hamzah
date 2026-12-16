import subprocess,sys,numpy as np
for n in sys.argv[1:]:
    w,h=map(int,subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=width,height','-of','csv=p=0',n]).decode().strip().split(','))
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',n,'-f','rawvideo','-pix_fmt','rgb24','-']),np.uint8).reshape(h,w,3).astype(int)
    m=(a[...,1]>a[...,0]+50)&(a[...,1]>a[...,2]+60); y,x=np.where(m); print(n.split('/')[-1],w,m.sum(),list(zip(x.tolist(),y.tolist()))[:4])
