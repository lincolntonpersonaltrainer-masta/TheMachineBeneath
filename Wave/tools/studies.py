"""Render the demonstration edition only. Requires numpy and FFmpeg with flite."""
from pathlib import Path
import json
import subprocess
import tempfile
import numpy as np

root=Path(__file__).resolve().parents[1]
out=root/'assets/studies'
out.mkdir(exist_ok=True)
catalog=json.loads((root/'catalog.json').read_text())
rate=24000
# Seven responses to the same four-note call, ending on the opening D.
scores=[
    (146.83,[0,7,14,16,14,7,12,7],4.8,.08),
    (164.81,[0,2,7,9,14,16,19,21],3.1,.19),
    (146.83,[19,15,14,10,7,3,2,0],5.3,.33),
    (130.81,[0,12,7,16,7,12,4,7],6.2,.07),
    (146.83,[7,14,16,14,7,4,2,0],4.8,.10),
    (110,[0,7,12,3,15,10,7,12],2.8,.27),
    (146.83,[12,19,26,28,19,14,7,0],5.8,.15)]
for album,(base,notes,tail,metal) in zip(catalog['albums'],scores):
    for j,track in enumerate(album['tracks']):
        length=24+2*(j%4)
        t=np.arange(rate*length)/rate
        tau=2*np.pi
        mix=np.zeros((2,len(t)))
        for ear in range(2):
            tide=.5-.5*np.cos(tau*t/length*2+ear*.36)
            mix[ear]=.115*np.sin(tau*t*base*.5)*(.45+tide)
            mix[ear]+=.065*np.sin(tau*t*(base*.75+ear*.13))*tide
        for k in range(16):
            pos=k*length/18
            start=int(pos*rate)
            u=t[:len(t)-start]
            n=notes[(k+j)%8]+(12 if (k+2*j)%7==3 else 0)
            f=base*2**(n/12)
            a=tau*f*u
            bell=np.sin(a+.14*np.sin(a*2.003)*np.exp(-u))
            bell+=metal*np.sin(a*2.71)*np.exp(-u*2)+.14*np.sin(a*4.02)*np.exp(-u*3)
            voice=bell*(1-np.exp(-u*35))*np.exp(-u*3/tail)*(.34 if k%2==0 else .19)
            pan=.78*np.sin(k*2.4+j)
            mix[:,start:]+=np.sqrt([[.5-pan/2],[.5+pan/2]])*voice
        for lag,gain in [(.317,.18),(.493,.12),(.879,.09)]:
            m=int(rate*lag)
            mix[:,m:]+=gain*mix[::-1,:-m]
        mix*=np.minimum(1,t*3)*np.minimum(1,(length-t)/1.9)
        mix*=.72/np.max(abs(mix))
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
            '-metadata','title=Instrumental study · '+track['title'],'-b:a','64k',str(out/(track['id']+'.mp3'))],
            input=mix.T.astype('<f').tobytes(),check=True)
for i,page in enumerate(catalog['studies']):
    with tempfile.NamedTemporaryFile(mode='w') as f:
        f.write(page['text'])
        f.flush()
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i','flite=voice=slt:textfile='+f.name,
          '-af','atempo=0.90,highpass=f=85,lowpass=f=6200,apad=pad_dur=1','-b:a','48k',str(out/f'leaf-{i+1}.mp3')],check=True)
