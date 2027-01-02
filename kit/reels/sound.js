// Every sound is made here, so there is nothing to license.
const fs=require('fs');
function synth(wav,len,ev,bed){const sr=48000,n=Math.round(sr*len),L=new Float64Array(n),R=new Float64Array(n);let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2147483648-1};
 const put=(at,dur,fn,pan=0)=>{const s=Math.round(at*sr);for(let i=0;i<dur*sr&&s+i<n;i++)if(s+i>=0){const v=fn(i/sr);L[s+i]+=v*(1-Math.max(0,pan));R[s+i]+=v*(1+Math.min(0,pan))}};
 for(const e of ev){const g=e.g||1;
  if(e.k==='thud'){let lp=0;put(e.t,.28,x=>{lp+=.12*(rnd()-lp);return g*(.55*Math.sin(2*Math.PI*(88-110*x)*x)*Math.exp(-18*x)+1.1*lp*Math.exp(-30*x))})}
  if(e.k==='slide'){let lp=0,hp=0;const d=e.d||.35;put(e.t,d,x=>{const r=rnd();lp+=.35*(r-lp);hp+=.04*(lp-hp);return g*.34*(lp-hp)*Math.sin(Math.PI*x/d)**1.5})}
  if(e.k==='snip'){let p=0;for(const o of[0,.07])put(e.t+o,.04,x=>{const r=rnd(),h=r-p;p=r;return g*.13*h*Math.exp(-90*x)})}
  if(e.k==='pluck'){const N=Math.round(sr/e.f),b=Array.from({length:N},()=>rnd());let j=0;for(let q=0;q<2;q++)for(let i=0;i<N;i++)b[i]=(b[i]+b[(i+1)%N])/2;put(e.t,1.5,x=>{const v=b[j];b[j]=.4985*(b[j]+b[(j+1)%N]);j=(j+1)%N;return g*.42*v*Math.min(1,x/.002)*Math.min(1,(1.5-x)/.1)},e.p||0)}
  if(e.k==='pop'){const f=e.f||520;put(e.t,.11,x=>g*.34*Math.sin(2*Math.PI*(f*x+f*2.2*x*x))*Math.exp(-34*x)*Math.min(1,x/.003))}
  if(e.k==='tick'){let p=0;put(e.t,.02,x=>{const r=rnd(),h=r-p;p=r;return g*.05*h*Math.exp(-200*x)})}
  if(e.k==='bird'){const f=e.f||2600;let ph=0;for(let q=0;q<(e.n||3);q++){put(e.t+q*.13,.09,x=>{ph+=2*Math.PI*(f+q*160+1500*Math.sin(Math.PI*x/.09))/sr;return g*.09*Math.sin(ph)*Math.sin(Math.PI*x/.09)},e.p||0)}}
  if(e.k==='cricket'){const f=e.f||4300;put(e.t,e.d||3,x=>{const c=x%.62;return c<.24?g*.035*Math.sin(2*Math.PI*f*x)*Math.max(0,Math.sin(2*Math.PI*c/.06))*Math.min(1,x/.3)*Math.min(1,((e.d||3)-x)/.3):0},e.p||0)}
  if(e.k==='splash'){let lp=0,hp=0;put(e.t,.7,x=>{lp+=.3*(rnd()-lp);hp+=.03*(lp-hp);return g*.7*(lp-hp)*Math.exp(-6*x)*Math.min(1,x/.01)})}
  if(e.k==='pour'){const d=e.d||2;let lp=0,hp=0;put(e.t,d,x=>{lp+=.22*(rnd()-lp);hp+=.05*(lp-hp);return g*.16*(lp-hp)*(.7+.3*Math.sin(x*23)*Math.sin(x*7))*Math.min(1,x/.15)*Math.min(1,(d-x)/.25)});for(let q=0;q<d*7;q++){const f=380+400*Math.abs(rnd());put(e.t+q/7+.05*rnd(),.07,x=>g*.045*Math.sin(2*Math.PI*(f*x+f*4*x*x))*Math.exp(-40*x))}}
  if(e.k==='honk'){const d=e.d||.32;put(e.t,d,x=>{let v=0;for(const f of[392,494])for(const h of[1,2,3,4])v+=Math.sin(2*Math.PI*f*h*x)/h;return g*.11*Math.tanh(v)*Math.min(1,x/.012)*Math.min(1,(d-x)/.03)})}
  if(e.k==='whistle'){const d=e.d||.6;put(e.t,d,x=>g*.13*Math.sin(2*Math.PI*2350*x+9*Math.sin(2*Math.PI*34*x))*Math.min(1,x/.015)*Math.min(1,(d-x)/.06))}
  if(e.k==='crowd'){const d=e.d||2;let lp=0,hp=0;put(e.t,d,x=>{lp+=.16*(rnd()-lp);hp+=.03*(lp-hp);return g*.3*(lp-hp)*(.75+.25*Math.sin(x*11))*Math.min(1,x/.25)*Math.min(1,(d-x)/.6)})}
  if(e.k==='ring'){const d=e.d||.9;put(e.t,d,x=>g*.1*(Math.sin(2*Math.PI*1180*x)+Math.sin(2*Math.PI*1480*x))*(.5+.5*Math.sign(Math.sin(2*Math.PI*22*x)))*Math.min(1,x/.01)*Math.min(1,(d-x)/.1))}
  if(e.k==='moo'){const d=e.d||1.3,f=e.f||112;let ph=0,a=0,b=0;put(e.t,d,x=>{const u=x/d,fr=f*(.82+.36*Math.sin(Math.PI*Math.min(1,u*1.25))**.7);ph+=fr/sr;let v=0;for(let h=1;h<9;h++)v+=Math.sin(2*Math.PI*ph*h)/h;const k=.03+.1*Math.sin(Math.PI*Math.min(1,u*1.15))**2;a+=k*(v-a);b+=k*(a-b);return g*.55*b*Math.min(1,x/.08)*Math.min(1,(d-x)/.25)},e.p||0)}
  if(e.k==='bleat'){const d=e.d||.8,f=e.f||390;let ph=0,lp=0;put(e.t,d,x=>{ph+=f*(1.05-.16*x/d)*(1+.03*Math.sin(2*Math.PI*9*x))/sr;let v=0;for(const [h,w]of[[1,.5],[2,1],[3,.9],[4,.5],[5,.25]])v+=w*Math.sin(2*Math.PI*ph*h);lp+=.25*(rnd()-lp);return g*.11*(v+lp*.6)*(.55+.45*Math.sin(2*Math.PI*9*x))*Math.min(1,x/.03)*Math.min(1,(d-x)/.12)},e.p||0)}
  if(e.k==='croak'){const d=e.d||.26,f=e.f||150;put(e.t,d,x=>g*.3*Math.tanh(1.6*Math.sin(2*Math.PI*f*x)+Math.sin(2*Math.PI*f*2.5*x))*(.5+.5*Math.sin(2*Math.PI*46*x))*Math.sin(Math.PI*x/d)**.6,e.p||0)}
  if(e.k==='scratch'){const d=e.d||1;let lp=0,hp=0;put(e.t,d,x=>{lp+=.4*(rnd()-lp);hp+=.12*(lp-hp);return g*.3*(lp-hp)*Math.max(0,Math.sin(2*Math.PI*5*x))**2})}
  if(e.k==='thunder'){const d=e.d||2.6;let a=0,b=0;put(e.t,d,x=>{a+=.035*(rnd()-a);b+=.05*(a-b);return g*3.2*(b*(1+.7*Math.sin(x*13)*Math.sin(x*5))+.5*a*Math.exp(-9*x))*Math.exp(-1.5*x)*Math.min(1,x/.01)})}
  if(e.k==='rain'){const d=e.d||4;let a=0,b=0,c=0,h=0;put(e.t,d,x=>{const r=rnd();a+=.45*(r-a);b+=.05*(a-b);return g*.2*(a-b)*Math.min(1,x/.5)},-.3);put(e.t,d,x=>{const r=rnd();c+=.45*(r-c);h+=.05*(c-h);return g*.2*(c-h)*Math.min(1,x/.5)},.3)}
  if(e.k==='toy'){put(e.t,.9,x=>g*.2*(Math.sin(2*Math.PI*e.f*x)*Math.exp(-5*x)+.5*Math.sin(2*Math.PI*e.f*3.01*x)*Math.exp(-13*x)+.25*Math.sin(2*Math.PI*e.f*6.2*x)*Math.exp(-30*x))*Math.min(1,x/.002),e.p||0)}
  if(e.k==='burst'){let lp=0;put(e.t,1.3,x=>{const r=rnd();lp+=.09*(r-lp);return g*(1.5*lp*Math.exp(-9*x)+(x>.18&&Math.abs(rnd())>.985?.16*r*Math.exp(-2.6*x):0))},e.p||0)}
  if(e.k==='coo'){const d=e.d||.45,f=e.f||430;let ph=0;put(e.t,d,x=>{ph+=f*(1+.28*Math.sin(Math.PI*x/d))/sr;return g*.16*(Math.sin(2*Math.PI*ph)+.45*Math.sin(4*Math.PI*ph)+.2*Math.sin(6*Math.PI*ph))*Math.sin(Math.PI*x/d)**.7},e.p||0)}
  if(e.k==='click'){let p=0;for(const[o,q]of[[0,1],[.05,.6]])put(e.t+o,.05,x=>{const r=rnd(),h=r-p;p=r;return g*q*(.28*h*Math.exp(-160*x)+.3*Math.sin(2*Math.PI*1500*x)*Math.exp(-120*x))})}
  if(e.k==='snore'){const d=e.d||1.5;let a=0,b=0;put(e.t,d,x=>{a+=.09*(rnd()-a);b+=.03*(a-b);const u=x/d,f=u<.55?62:38;return g*1.5*(a-b)*(.35+.65*Math.max(0,Math.sin(2*Math.PI*f*x)))*Math.sin(Math.PI*u)**.8})}
  if(e.k==='punch'){put(e.t,.25,x=>g*(.5*Math.sin(2*Math.PI*130*x)*Math.exp(-26*x)+.35*rnd()*Math.exp(-60*x)));put(e.t+.1,.5,x=>g*.14*(Math.sin(2*Math.PI*2093*x)+.5*Math.sin(2*Math.PI*4200*x))*Math.exp(-9*x))}
  if(e.k==='swell'){const d=e.d||4;for(const [m,a]of[[1,.2],[1.5,.12],[2,.1],[3,.04]])put(e.t,d,x=>g*a*Math.sin(2*Math.PI*e.f*m*x*(1+.0006*Math.sin(5*x)))*Math.sin(Math.PI*Math.min(1,x/d))**1.2)}
  if(e.k==='note'){put(e.t,3.2,x=>g*.2*(Math.sin(2*Math.PI*e.f*x)+.22*Math.sin(4*Math.PI*e.f*x)*Math.exp(-3*x))*Math.exp(-1.7*x)*Math.min(1,x/.03)*Math.min(1,(3.2-x)/.3),e.p||0)}
  if(e.k==='chime'){put(e.t,2.6,x=>g*.15*(Math.sin(2*Math.PI*e.f*x)+.35*Math.sin(2*Math.PI*e.f*2.76*x)*Math.exp(-4*x))*Math.exp(-2*x)*Math.min(1,x/.004),e.p||0)}}
 if(bed==='air'){let a=0,b=0;for(let i=0;i<n;i++){a+=.02*(rnd()-a);b+=.02*(rnd()-b);const g=1.1*(.6+.4*Math.sin(i/sr*.7));L[i]+=a*g;R[i]+=b*g}}
 if(bed==='night'){let a=0,b=0,c=0,d=0;for(let i=0;i<n;i++){const x=rnd(),y=rnd();a+=.06*(x-a);b+=.012*(a-b);c+=.06*(y-c);d+=.012*(c-d);const g=.05*(.7+.3*Math.sin(i/sr*.6));L[i]+=(a-b)*g;R[i]+=(c-d)*g}}
 let pk=0;for(let i=0;i<n;i++){const t=i/sr,e=Math.min(1,(len-t)/.5);L[i]=Math.tanh(L[i]*1.3)*e;R[i]=Math.tanh(R[i]*1.3)*e;pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]))}
 const b=Buffer.alloc(44+n*4);b.write('RIFF',0);b.writeUInt32LE(36+n*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*4,40);
 for(let i=0;i<n;i++){b.writeInt16LE(Math.round(L[i]/pk*22000),44+i*4);b.writeInt16LE(Math.round(R[i]/pk*22000),46+i*4)}fs.writeFileSync(wav,b)}
module.exports=synth;
