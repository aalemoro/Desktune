import json,numpy as np,subprocess,os,sys
from scipy.signal import lfilter,butter,fftconvolve
SR=44100; rng=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
def lp(x,c,o=2): b,a=butter(o,min(.99,c/(SR/2))); return lfilter(b,a,x)
def hp(x,c): b,a=butter(2,c/(SR/2),'high'); return lfilter(b,a,x)
def add(buf,i,x,g=1.,pan=0.):
    i=int(i); n=min(len(x),buf.shape[1]-i)
    if n<=0:return
    buf[0,i:i+n]+=x[:n]*g*np.cos((pan+1)*np.pi/4); buf[1,i:i+n]+=x[:n]*g*np.sin((pan+1)*np.pi/4)
def saw(fr,t,ph=0): return 2*((fr*t+ph)%1)-1
def pad(m,d,cut):
    t=np.arange(int(d*SR))/SR; x=sum(saw(f(m)*(1+c),t,rng.random()) for c in(-.004,0,.0045))/3
    e=np.minimum(1,t/.35)*np.minimum(1,np.maximum(0,(d-t)/.5)); return lp(x,cut)*e
def ep(m,d,bright=1.2):
    t=np.arange(int(d*SR))/SR; fr=f(m)
    return np.sin(2*np.pi*fr*t+bright*np.exp(-t*5)*np.sin(2*np.pi*fr*2*t)+.25*np.exp(-t*14)*np.sin(2*np.pi*fr*7*t))*np.exp(-t*2.6)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
def bass(m,d):
    t=np.arange(int(d*SR))/SR; fr=f(m); x=np.sin(2*np.pi*fr*t)+.35*lp(saw(fr,t),500); return np.tanh(1.3*x)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)*np.exp(-t*.9)
def kick():
    t=np.arange(int(.32*SR))/SR; return np.sin(2*np.pi*(48*t+ 22*(1-np.exp(-t*32))/6.0*1.4))*np.exp(-t*11)
def snare():
    t=np.arange(int(.22*SR))/SR; return hp(rng.standard_normal(len(t)),1400)*np.exp(-t*20)*.5+np.sin(2*np.pi*185*t)*np.exp(-t*26)*.6
def hat(l=.05):
    t=np.arange(int(l*3*SR))/SR; return hp(rng.standard_normal(len(t)),7500)*np.exp(-t/l*1.6)*.4
SC={'drift':[0,2,1,3,4,2,3,1],'bounce':[1,3,4,2,3,4,2,3],'motor':[1,2,3,4,3,2,4,3],'funk':[1,4,2,3,1,3,4,2]}
def render(s):
    beat=60/s['bpm']; bar=4*beat; dur=s['bars']*bar; N=int(dur*SR); st=s['style']
    dry=np.zeros((2,N)); wet=np.zeros((2,N)); dr=np.zeros((2,N)); bs=np.zeros((2,N)); duck=np.ones(N)
    K,S,H,O=kick(),snare(),hat(),hat(.16)
    for b in range(s['bars']):
        t0=b*bar; ch=s['chords'][b%4]; sec=b/s['bars']
        full=.11<sec<.93; brk=.60<sec<.70; drums=full and not brk
        for i,m in enumerate(ch[1:]): add(wet,t0*SR,pad(m,bar+.4,900 if not full else 1700),.10,(-.7,.5,-.3,.7)[i])
        for k in range(8):                      # melody arpeggio, varied by bar
            if st=='funk' and k in(2,5):continue
            if st=='drift' and k%2 and b%2:continue
            m=ch[SC[st][(k+b//4)%8]]+12
            if (b%8==7 and k>4): m+=2 if st!='drift' else 0
            sw=.06*beat if k%2 and st in('drift','funk') else 0
            v=ep(m,1.1 if st=='drift' else .6,1.8 if st=='motor' else 1.1)
            add(dry,(t0+k*beat/2+sw)*SR,v,.13,.5*np.sin(k*1.7+b)); add(wet,(t0+k*beat/2+sw)*SR,v,.09,-.5*np.sin(k*1.7+b))
        if full:
            pat={'drift':[(0,1.4),(2.5,.9)],'bounce':[(i,.45)for i in(0,.75,1.5,2,2.75,3.5)],'motor':[(i/2,.42)for i in range(8)],'funk':[(0,.4),(.75,.2),(1.5,.4),(2.25,.2),(2.5,.5),(3.5,.35)]}[st]
            for p,l in pat: add(bs,(t0+p*beat)*SR,bass(ch[0]-(0 if ch[0]<44 else 0),l*beat),.30)
        if drums:
            ks={'drift':[0,2.5],'bounce':[0,1,2,3],'motor':[0,1,2,3],'funk':[0,1.5,2.5]}[st]
            for p in ks:
                i=int((t0+p*beat)*SR); add(dr,i,K,.62); n=min(int(.26*SR),N-i); 
                if n>0: duck[i:i+n]=np.minimum(duck[i:i+n],.45+.55*np.linspace(0,1,n)**.7)
            for p in(1,3): add(dr,(t0+p*beat)*SR,S,.34)
            for k in range(8):
                add(dr,(t0+k*beat/2+(.05*beat if k%2 and st in('drift','funk') else 0))*SR,O if(k%4==2 and st in('bounce','motor')) else H,.17 if k%2 else .11,.25)
    t=np.arange(int(2.2*SR))/SR; ir=np.stack([lp(rng.standard_normal(len(t)),5200)*np.exp(-t*2.9) for _ in'lr']); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
    rv=np.stack([fftconvolve(wet[c],ir[c])[:N] for c in(0,1)])
    mix=(dry+wet*.75+rv*.55)*duck+bs*(.35+.65*duck)+dr
    mix=np.tanh(mix*1.25/np.percentile(np.abs(mix),99.6)*.8)*.82
    e=np.ones(N); a=int(.4*SR); z=int(3.2*SR); e[:a]=np.linspace(0,1,a); e[-z:]=np.linspace(1,0,z)**1.5
    return (mix*e).T.astype(np.float32),dur
def main():
    S=json.load(open('songs.json'))
    for s in S:
        x,dur=render(s); r=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','aac','-b:a','80k','-movflags','+faststart',f"{s['id']}.m4a"],input=x.tobytes(),check=True)
        s['duration']=round(dur,2)
        n=len(s['lyrics']); a=dur*.11; b=dur*.92; beat=60/s['bpm']
        s['times']=[round(round((a+(b-a)*i/n)/(2*beat))*2*beat,2) for i in range(n)]
        print(s['id'],round(dur,1),'rms %.3f peak %.2f'%(np.sqrt((x**2).mean()),abs(x).max()),os.path.getsize(s['id']+'.m4a')//1024,'KB')
    json.dump(S,open('songs.json','w'),indent=1)
main()
