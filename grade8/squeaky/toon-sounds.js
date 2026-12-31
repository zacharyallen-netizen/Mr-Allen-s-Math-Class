/* Squeaky Cheeks, cartoon version: noises for the surprises. K = the game's sound tools {osc,noise,voice,fart,now,live}. */
window.ToonSounds=function(K){
const {osc,noise,voice,fart}=K,rf=(a,b)=>a+Math.random()*(b-a),on=f=>(...a)=>{if(K.live())f(K.now(),...a)};
const V=(t,d,amp,f0,fm,o)=>voice(t,Object.assign({dur:d,amp,f0,fm:fm.map((x,i)=>[i*d/(fm.length-1||1),x]),breath:.12},o||{}));
const ah=[800,1250,2600],ee=[300,2300,3000],oo=[330,820,2400],eh=[560,1800,2600];
return {
  pop:on(t=>{osc('sine',900,t,.07,.3,{to:180});noise(t,.05,.35,'bandpass',1800,1)}),
  spring:on(t=>osc('triangle',170,t,.6,.16,{to:640,vib:22,vd:70})),
  bell:on(t=>{osc('sine',1760,t,.9,.16);osc('sine',3520,t,.5,.06);osc('sine',4710,t,.25,.04)}),
  cuckoo:on(t=>{for(let i=0;i<2;i++){osc('triangle',784,t+i*.6,.2,.14);osc('triangle',622,t+.24+i*.6,.28,.14)}}),
  twinkle:on(t=>{[1047,1319,1568,2093,2637].forEach((f,i)=>osc('triangle',f,t+i*.06,.3,.06))}),
  chatter:on(t=>{for(let i=0;i<16;i++)noise(t+i*.085,.03,.22,'bandpass',i%2?1900:2500,6)}),
  glug:on(t=>{for(let i=0;i<5;i++)osc('sine',rf(240,330),t+i*.12,.1,.16,{to:rf(520,760)})}),
  splat:on(t=>{fart(t,{dur:.18,f0:190,f1:80,flutter:50,flat:1,wet:1.2,amp:.26,lp:1300});noise(t,.12,.18,'lowpass',900,1,200)}),
  wobble:on(t=>{for(let i=0;i<5;i++)osc('sine',150+20*(i%2),t+i*.13,.15,.2*(1-i*.15),{to:260-30*(i%2)})}),
  meow:on(t=>V(t,.55,.24,[[0,430],[.18,640],[.55,360]],[ee,ah,oo],{vib:6,vd:12})),
  bark:on(t=>{for(let i=0;i<2;i++)V(t+i*.24,.12,.26,[[0,520],[.12,330]],[ah,oo],{breath:.35,a:.006})}),
  quack:on(t=>{for(let i=0;i<3;i++)V(t+i*.19,.13,.24,[[0,250],[.13,190]],[[900,1500,2900],[700,1300,2700]],{breath:.25,a:.006})}),
  honk:on(t=>{V(t,.2,.26,[[0,330],[.2,360]],[[500,1100,2300],[520,1200,2300]]);V(t+.25,.34,.28,[[0,300],[.34,240]],[[520,1200,2300],[480,1000,2200]])}),
  squeakToy:on(t=>{osc('triangle',900,t,.12,.16,{to:1700});osc('triangle',1600,t+.13,.12,.12,{to:900})}),
  coo:on(t=>{for(let i=0;i<3;i++)V(t+i*.27,.22,.15,[[0,420],[.1,520],[.22,400]],[oo,oo],{vib:24,vd:26})}),
  flutter:on(t=>{for(let i=0;i<12;i++)noise(t+i*.055,.04,.14,'lowpass',900,1)}),
  clatter:on(t=>{for(let i=0;i<7;i++){osc('triangle',rf(700,1900),t+i*rf(.05,.09),.1,.1);noise(t+i*.07,.04,.12,'bandpass',2600,3)}}),
  whistle:on(t=>osc('sine',1500,t,.7,.1,{to:420,vib:7,vd:20})),
  slideUp:on(t=>osc('sine',420,t,.45,.12,{to:1500,vib:8,vd:20})),
  zap:on(t=>{osc('sawtooth',300,t,.5,.07,{to:1200,lp:2600,sput:28})}),
  tune:on((t,seq,b)=>(seq||[523,659,784,1047,784,1047]).forEach((f,i)=>{if(f){osc('triangle',f,t+i*(b||.15),.22,.12);osc('sine',f/2,t+i*(b||.15),.2,.08)}})),
  yahoo:on(t=>V(t,.5,.2,[[0,300],[.2,520],[.5,430]],[ee,ah,oo],{vib:6,vd:10})),
  sneeze:on(t=>{V(t,.35,.18,[[0,250],[.35,380]],[ah,ah],{breath:.4});noise(t+.4,.24,.34,'highpass',2400,1,1500);V(t+.4,.2,.2,[[0,400],[.2,260]],[eh,oo],{breath:.8})}),
  hic:on(t=>{V(t,.09,.22,[[0,330],[.09,620]],[ee,ee],{a:.005})}),
  munch:on(t=>{for(let i=0;i<5;i++){noise(t+.35+i*.14,.07,.24,'bandpass',i%2?1300:900,1.4);osc('sine',150,t+.36+i*.14,.05,.08,{to:90})}fart(t+1.15,{dur:.3,f0:62,f1:48,flutter:14,wet:1.1,amp:.2,lp:700})}),
  whoopee:on(t=>fart(t,{dur:.7,f0:170,bend:u=>190-90*u+18*Math.sin(u*24),flutter:26,wet:.7,amp:.42,lp:1800,tone:[450,1300]})),
  prize:on(t=>{[523,523,523,698,880,784,880,1047].forEach((f,i)=>{const q=[0,.12,.24,.36,.6,.78,.9,1.02][i];osc('square',f,t+q,.24,.05,{lp:2600});osc('triangle',f/2,t+q,.24,.1)})})
};
};
