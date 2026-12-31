/* Squeaky Cheeks: the shared sound engine for both games (classic.html and mansion.html).
   Every toot and voice is computed fresh, sample by sample, so no two are the same and there are no sound files.
   TOOTS:  a train of air pulses with an uneven rhythm (like real flapping), pushed through two body resonances,
           with gurgles and dropouts near the end.
   VOICES: a throat pulse plus breath, shaped by moving vowel filters.
   env = {ac, out, live, ok}: functions that return the game's AudioContext, where to send sound, whether sound is on,
         and whether there is room for one more voice. */
window.SqueakySound=function(env){
const SR=24000,TAU=Math.PI*2;
const rf=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const cl=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- small tools ---------- */
function reson(){let x1=0,x2=0,y1=0,y2=0,b0=0,a1=0,a2=0;            // one band-pass filter whose pitch can move
  return {set(f,q){const w=TAU*cl(f,40,SR*.45)/SR,al=Math.sin(w)/(2*q),a0=1+al;b0=al/a0;a1=-2*Math.cos(w)/a0;a2=(1-al)/a0},
    run(x){const y=b0*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}}}
const at=(pts,t)=>{if(t<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(t<=pts[i][0]){const [a,A]=pts[i-1],[b,B]=pts[i];return A+(B-A)*(t-a)/(b-a||1)}return pts[pts.length-1][1]};
function play(data,t,amp){
  let pk=1e-6;for(let i=0;i<data.length;i++){const a=Math.abs(data[i]);if(a>pk)pk=a}
  const AC=env.ac(),b=AC.createBuffer(1,data.length,SR),d=b.getChannelData(0),k=amp/pk;for(let i=0;i<data.length;i++)d[i]=data[i]*k;
  const s=AC.createBufferSource();s.buffer=b;s.connect(env.out());s.start(Math.max(t,AC.currentTime));
}

/* ---------- one toot ----------
   dur; f0→f1 pitch (or bend(u) for any path); flutter = flaps of the slower wobble per second; wet 0–1.4 gurgle; lp = brightness; tone = [body, cheek] resonances */
function fart(t,o){
  const N=Math.ceil((o.dur+.09)*SR),out=new Float32Array(N),R1=reson(),R2=reson(),[b1,b2]=o.tone||[cl(o.f0*2.6,210,900),cl(o.f0*6,700,2300)];
  R1.set(b1,2.2);R2.set(b2,2.6);
  let ph=1,per=100,open=.5,ga=1,walk=0,wt=0,gate=1,gt=1,gn=0,lpz=0,hz=0,skip=0;const wet=o.wet||0,lpk=1-Math.exp(-TAU*Math.min(9000,o.lp*1.9)/SR);
  for(let i=0;i<N;i++){
    const s=i/SR,u=Math.min(1,s/o.dur);
    if(ph>=1){ph-=1;                                                  // a new flap: slightly different length, width and strength every time
      walk+=(rf(-1,1)*.09-walk*.12);wt=.75*wt+.25*walk;
      const f=(o.bend?o.bend(u,s):o.f0*Math.pow(o.f1/o.f0,u))*(1+wt)*rf(.965,1.035);
      per=SR/cl(f,18,2200);open=rf(.38,.62);ga=rf(.78,1);
      const tail=Math.max(0,(u-.62)/.38);skip=Math.random()<wet*.34*tail?1:0;if(skip&&wet>.7)per*=rf(1,1.7)}   // the sputter at the end
    ph+=1/per;
    let p=0;if(ph<open){const q=ph/open;p=Math.pow(Math.sin(Math.PI*Math.pow(q,1.7)),2)*(q<.72?1:1.25)}
    p*=ga*(skip?.12:1);
    const n=Math.random()*2-1,x=p-.3+n*(.05+.24*wet)*p+n*.012;
    if(i>=gn){gt=rf(o.flat?.8:.32,1);gn=i+SR/((o.flutter||30)*rf(.6,1.5))}gate+=(gt-gate)*.006;
    let y=(x*.42+R1.run(x)*1.9+R2.run(x)*(1.1+.5*wet))*gate;
    y=Math.tanh(y*2.3);lpz+=(y-lpz)*lpk;y=lpz;const h=y-hz;hz+=h*.012;   // warm crunch, tone control, no rumble offset
    const e=Math.min(1,s/.007)*(o.swell?.45+.55*Math.sin(Math.PI*Math.min(1,u*1.15)*.5):1)*(1-.22*u)*(s>o.dur?Math.max(0,1-(s-o.dur)/.07):1);
    out[i]=h*e;
  }
  const pops=Math.round(wet*8);for(let k=0;k<pops;k++){const st=Math.floor(o.dur*rf(.35,1)*SR),f=rf(170,420),L=Math.floor(rf(.02,.05)*SR),a=rf(.2,.5);   // wet bubbles: tiny rising blips
    for(let i=0;i<L&&st+i<N;i++){const q=i/L;out[st+i]+=Math.sin(TAU*f*(1+q*1.3)*i/SR)*Math.sin(Math.PI*q)*a}}
  play(out,t,o.amp);
  if(o.squeak)fart(t+o.dur+.01,{dur:rf(.13,.24),f0:rf(420,520),f1:rf(820,1080),flutter:30,flat:1,wet:0,amp:o.amp*.55,lp:3800,tone:[900,2100]});
  if(o.hiss)hiss(t+.08,o.dur*1.15,o.amp*.34,3800,1500);
}
function hiss(t,dur,amp,f0,f1,q){const N=Math.ceil(dur*SR),d=new Float32Array(N),R=reson();for(let i=0;i<N;i++){const u=i/N;if(i%32===0)R.set(f0*Math.pow(f1/f0,u),q||.8);d[i]=R.run(Math.random()*2-1)*Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),1.2)}play(d,t,amp)}
function thump(t,amp,f){const N=Math.ceil(.32*SR),d=new Float32Array(N);let ph=0;for(let i=0;i<N;i++){const s=i/SR;ph+=(f||120)*Math.exp(-s*9)/SR+30/SR;d[i]=Math.sin(TAU*ph)*Math.exp(-s*13)+(Math.random()*2-1)*.5*Math.exp(-s*60)}play(d,t,amp)}

/* ---------- one voice sound ---------- (same recipe format the games already used) */
function voice(t,o){
  const N=Math.ceil(o.dur*SR),out=new Float32Array(N),F=[reson(),reson(),reson(),reson()],Q=[7,10,12,12],G=[1,.72,.4,.16],br=o.breath||0;
  F[3].set(3700,10);let ph=0,last=0,tl=0,jit=0;const vp=rf(0,6),fmt=k=>o.fm.map(([a,f])=>[a,f[k]]),FM=[fmt(0),fmt(1),fmt(2)];
  for(let i=0;i<N;i++){const s=i/SR;
    if(i%48===0){for(let k=0;k<3;k++)F[k].set(at(FM[k],s),Q[k]);jit=jit*.8+rf(-1,1)*.006}
    const f=(at(o.f0,s)+(o.vib?Math.sin(TAU*o.vib*s+vp)*(o.vd||8):0))*(1+jit);ph+=f/SR;if(ph>=1)ph-=1;
    const g=ph<.42?.5*(1-Math.cos(Math.PI*ph/.42)):ph<.6?Math.cos(Math.PI*.5*(ph-.42)/.18):0,dg=g-last;last=g;tl+=(dg*(SR/f)*.09-tl)*.55;   // throat pulse
    const n=(Math.random()*2-1)*br*(.25+.75*g)*.42,x=tl*(1-br*.35)+n;
    let y=x*.05;for(let k=0;k<4;k++)y+=F[k].run(x)*G[k]*3;
    out[i]=y*Math.min(1,s/(o.a||.022))*Math.min(1,(o.dur-s)/Math.min(.09,o.dur*.45));
  }
  play(out,t,o.amp);
}
const V={ah:[780,1220,2600],aa:[860,1500,2700],oh:[480,860,2500],oo:[330,820,2400],ee:[300,2350,3000],eh:[560,1800,2600],uh:[620,1150,2500],mm:[260,1050,2200],er:[480,1300,1700],ih:[400,2000,2650]};
/* a word made of vowels: [vowel, length, pitch] with little breaths of silence between */
function speak(t,p,amp,syl,o){let tt=t;for(const [v,d,k,v2,k2] of syl){if(v==='-'){tt+=d;continue}voice(tt,Object.assign({dur:d,amp,f0:[[0,p*k],[d*.4,p*k*1.04],[d,p*(k2||k*.92)]],fm:[[0,V[v]],[d*.85,V[v2||v]]],breath:.12,vib:5.5,vd:p*.012},o||{}));tt+=d*.93}return tt}

const now=()=>env.ac().currentTime+.02;
const VOX={
  ugh(p){const t=now(),f=p*.62;                                       // leaving in a huff: one of four, all dignified
    pick([()=>{voice(t,{dur:.13,amp:.2,f0:[[0,f],[.13,f*1.1]],fm:[[0,V.mm]]});hiss(t+.12,.2,.16,1500,900,1.2)},                    // "hmph!"
      ()=>speak(t,f,.3,[['oh',.2,1.15],['-',.03],['mm',.05,1.2],['ah',.3,1.45,'ee',.85]]),                                         // "oh, my!"
      ()=>speak(t,f,.28,[['uh',.42,1.25,'oo',.72]],{breath:.4}),                                                                    // "ughhh"
      ()=>{speak(t,f,.28,[['mm',.09,1],['eh',.14,1.3],['-',.02],['er',.34,1.5,'uh',.8]])}])()},                                     // "well, sir!"
  sniff(){const t=now();const n=ri(2,3);for(let i=0;i<n;i++)hiss(t+i*.17,.12,.13+.03*i,1500,3600,1.6)},
  cry(p){const t=now();for(let i=0;i<3;i++){const tt=t+i*.76,k=rf(.94,1.08);hiss(tt,.13,.05,1400,2800,1.5);
    voice(tt+.14,{dur:.56,amp:.28,f0:[[0,p*.8*k],[.1,p*1.15*k],[.34,p*1.08*k],[.56,p*.72*k]],fm:[[0,V.uh],[.12,[1050,1650,3200]],[.56,[900,1450,3100]]],vib:7.5,vd:p*.05,breath:.22})}},
  laugh(p){const t=now(),f=p*.92,n=ri(5,8),v=pick([V.eh,V.ih,V.uh]);let tt=t;                                                      // the player's giggle: breathy, uneven, falls apart at the end
    for(let i=0;i<n;i++){const g=rf(.105,.14),k=(1.32-.05*i)*rf(.95,1.06);hiss(tt,.05,.05,1700,1400,1);
      voice(tt+.03,{dur:.085,amp:.27*(1-.05*i),f0:[[0,f*k*1.14],[.085,f*k*.88]],fm:[[0,v]],breath:.35,a:.012});tt+=g}
    if(Math.random()<.5){hiss(tt+.03,.2,.09,900,2600,2);voice(tt+.26,{dur:.26,amp:.2,f0:[[0,f*1.35],[.26,f*.8]],fm:[[0,V.eh],[.26,V.uh]],breath:.4,vib:9,vd:12})}
    else{for(let i=0;i<2;i++)fart(tt+.04+i*.13,{dur:.08,f0:74,f1:60,flutter:60,flat:1,wet:.1,amp:.13,lp:900,tone:[320,900]})}},   // ends in a snort
  cough(p){const t=now();for(let i=0;i<2;i++){const tt=t+i*.27;hiss(tt,.12,.24,1300,700,.9);voice(tt,{dur:.12,amp:.18,f0:[[0,p*.7],[.12,p*.5]],fm:[[0,V.uh]],breath:.8,a:.005})}}
};
/* ---------- the toot menu ---------- */
const TOOTS={
  squeak:[t=>fart(t,{dur:rf(.4,.52),f0:rf(300,360),bend:u=>330*(1+.7*u*u+.05*Math.sin(u*30)),flutter:40,flat:1,wet:.05,amp:.34,lp:3000,squeak:1}),
    t=>{for(let i=0;i<3;i++)fart(t+i*.15,{dur:.09+.05*i,f0:330+70*i,f1:420+110*i,flutter:40,flat:1,wet:0,amp:.32,lp:3200})},
    t=>fart(t,{dur:.62,f0:380,bend:u=>430+150*Math.sin(u*9)*(1-u)-90*u,flutter:36,flat:1,wet:.15,amp:.33,lp:2800,squeak:1})],
  trombone:[t=>{fart(t,{dur:.2,f0:150,f1:140,flutter:30,flat:1,wet:.1,amp:.44,lp:1900,tone:[430,1250]});fart(t+.27,{dur:rf(.95,1.15),f0:150,bend:u=>u<.35?146:146*Math.pow(.52,(u-.35)/.65)*(1+.035*Math.sin(u*40)),flutter:22,wet:.5,amp:.55,lp:1800,tone:[460,1300]})},
    t=>{[1,1.26,.84].forEach((k,i)=>fart(t+i*.21,{dur:i===2?.9:.17,f0:132*k,f1:i===2?70:130*k,flutter:24,flat:i<2,wet:i===2?.7:.1,amp:.5,lp:1700,tone:[440,1200]}))}],
  linger:[t=>{fart(t,{dur:rf(1.8,2.1),f0:88,bend:u=>84-20*u+7*Math.sin(u*14),flutter:9,wet:.2,amp:.24,lp:760,hiss:1,swell:1});fart(t+2.25,{dur:.09,f0:240,f1:330,flutter:30,flat:1,wet:0,amp:.13,lp:2200})}],
  thunder:[t=>{fart(t,{dur:.3,f0:84,f1:72,flutter:22,wet:.3,amp:.52,lp:1000});fart(t+.4,{dur:.28,f0:78,f1:66,flutter:22,wet:.4,amp:.55,lp:1000});
      fart(t+.76,{dur:rf(1.6,1.85),f0:72,bend:u=>74-34*u+5*Math.sin(u*22),flutter:13,wet:1.1,amp:.68,lp:1050});thump(t,.3,110);thump(t+.76,.42,100)}],
  /* the blow-off, then the long rubbery balloon ride (matches the "zip" flight, 0.5 to 3.3 seconds) */
  foghorn:[t=>{fart(t,{dur:.42,f0:88,f1:66,flutter:20,wet:.4,amp:.62,lp:1100,swell:1});thump(t+.46,.5,130);
      const a=rf(0,6),b=rf(0,6);
      fart(t+.5,{dur:2.75,f0:230,bend:(u,s)=>(330-190*u)*(1+.24*Math.sin(s*7.3+a)+.13*Math.sin(s*17+b))*(u>.86?1-(u-.86)*3:1),flutter:26,wet:.75,amp:.6,lp:2300,tone:[520,1500]});
      hiss(t+.5,2.7,.12,2600,900,.8);
      fart(t+3.42,{dur:.1,f0:190,f1:130,flutter:40,wet:.6,amp:.22,lp:1500});fart(t+3.6,{dur:.13,f0:260,f1:420,flutter:40,flat:1,wet:0,amp:.18,lp:2600})}]
};
const on=fn=>function(){if(env.live())return fn.apply(null,arguments)};
const SND={
  toot:on(k=>pick(TOOTS[k]||TOOTS.squeak)(now())),
  pfft:on(()=>{const t=now();fart(t,{dur:.17,f0:200,f1:120,flutter:45,wet:.8,amp:.22,lp:1500});hiss(t,.26,.08,2400,900)}),
  stutter:on(delay=>{const t=now()+(delay||0),n=ri(4,8);let tt=t;for(let i=0;i<n;i++){const l=i===n-1;fart(tt,{dur:l?.16:rf(.04,.075),f0:rf(150,250)*(1-.04*i),f1:l?95:rf(130,200),flutter:50,flat:1,wet:.4,amp:.22,lp:1700,squeak:l&&Math.random()<.5?1:0});tt+=.085+.012*i*rf(.6,1.6)}}),
  tinytoot:on(()=>fart(now(),{dur:rf(.12,.2),f0:rf(240,320),f1:rf(360,470),flutter:40,flat:1,wet:.1,amp:.2,lp:2600,squeak:Math.random()<.5?1:0})),
  babble:on(p=>{let t=now();const n=ri(3,6),f=p*.78;for(let i=0;i<n;i++){const d=rf(.07,.13),v=pick(['ah','oh','ee','eh','uh','oo','ih']),k=rf(.94,1.14)*(i===n-1?.84:1);speak(t,f,.075,[[v,d,k,pick(['mm','uh','ih'])]]);t+=d+rf(0,.03)}}),   // polite mumbling
  giggle:on(p=>{let t=now();const f=p*1.18,v=pick(['oo','ih','ee']),n=ri(3,5);for(let i=0;i<n;i++){voice(t,{dur:.08,amp:.1*(1-.1*i),f0:[[0,f*(1.3-.07*i)],[.08,f*(1.1-.07*i)]],fm:[[0,V[v]]],breath:.4,a:.012});t+=rf(.1,.13)}}),               // "hoo-hoo-hoo"
  eww:on(p=>speak(now(),p*.8,.16,[['ee',.18,1.3,'ih'],['oo',.4,1.35,'oo',.8]])),
  hi:on(p=>pick([()=>speak(now(),p*.8,.13,[['eh',.1,1],['oh',.24,1.3,'oo',.95]],{breath:.25}),()=>speak(now(),p*.8,.13,[['ah',.28,1.15,'ee',1.3]],{breath:.3})])()),
  /* new noises for the flying */
  whoa:on(p=>speak(now(),p,.2,[['oo',.12,.95],['oh',.5,1.5,'oh',.85]],{breath:.25})),
  whee:on((p,d)=>{const t=now(),D=d||2.2;voice(t,{dur:D,amp:.2,f0:[[0,p*1.1],[.3,p*1.9],[D*.35,p*1.6],[D*.55,p*2.05],[D*.8,p*1.5],[D,p*1.05]],fm:[[0,V.oo],[.12,V.ee],[D*.9,V.ee],[D,V.ih]],vib:7,vd:p*.09,breath:.2})}),
  oof:on(p=>{const t=now();thump(t,.42,120);voice(t+.04,{dur:.2,amp:.24,f0:[[0,p*1.15],[.2,p*.7]],fm:[[0,V.oo],[.08,V.uh],[.2,V.oo]],breath:.45,a:.008})}),
  land:on(()=>thump(now(),.2,95)),
  wall:on(()=>{const t=now();thump(t,.2,190);fart(t,{dur:.07,f0:300,f1:200,flutter:40,flat:1,wet:0,amp:.16,lp:2400})}),
  gasp:on(p=>{const t=now();hiss(t,.26,.13,900,2700,1.8);voice(t+.05,{dur:.24,amp:.15,f0:[[0,p*1.1],[.24,p*1.65]],fm:[[0,V.uh],[.24,V.aa]],breath:.85})}),
  isay:on(p=>{if(!env.ok())return;const t=now(),f=p*.72;pick([()=>speak(t,f,.28,[['ah',.17,1.1,'ee',1.2],['-',.05],['eh',.38,1.5,'ee',.85]]),    // "I say!"
    ()=>speak(t,f,.28,[['oo',.16,1.05],['-',.03],['eh',.13,1.3],['uh',.32,1.15,'ih',.8]]),                                                      // "good heavens!"
    ()=>speak(t,f,.28,[['mm',.07,1],['ah',.2,1.2,'ee'],['-',.02],['er',.36,1.45,'er',.8]])])()})                                                 // "my word!"
};
return {fart,voice,VOX,SND};
};
