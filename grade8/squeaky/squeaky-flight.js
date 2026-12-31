/* Squeaky Cheeks: how each toot lifts you off the floor (shared by both games). Only for show: the player's real
   spot, the stink cloud, the scoring and the math never change. All sizes are in "squares" (1 square = 30 room pixels in the classic game).
     squeak   float   a tiny lift, feet dangling          thunder  rumble  shakes, climbs in three pushes, flips once
     linger   drift   a slow, lazy hover                  foghorn  zip     swells up, then rips around the room like a let-go balloon
     trombone bounce  a hop, then a bigger wobbly float
   f=SqueakyFlight(kind,{x,y,box:[x0,y0,x1,y1],cx,cy,a,leash,speed,rm}); f.step(dt) each frame; read f.dx f.dy f.z f.rot f.sx f.sy f.kick f.dizzy f.done; f.ev = things that just happened. */
window.SqueakyFlight=function(toot,o){
const KIND={squeak:'float',linger:'drift',trombone:'bounce',thunder:'rumble',foghorn:'zip'}[toot]||'float';
const LEN={float:1.2,drift:2.5,bounce:1.75,rumble:2.6,zip:3.45}[KIND],LAUNCH=.5,TAU=Math.PI*2;
const hump=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*(t-a)/(b-a)),ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u),rf=(a,b)=>a+Math.random()*(b-a);
const f={kind:KIND,t:0,len:LEN,dx:0,dy:0,z:0,rot:0,sx:1,sy:1,kick:0,dizzy:0,done:false,air:false,ev:[]};
let h=o.a==null?rf(0,TAU):o.a,px=o.x,py=o.y,spin=Math.random()<.5?-1:1,rot=0,rot1=null,landed=false,push=0,z1=0;const a=rf(0,6),b=rf(0,6);
f.step=function(dt){
  f.ev=[];if(f.done)return f;f.t+=dt;const t=f.t,T=LEN,u=Math.min(1,t/T),fade=Math.min(1,Math.min(t/.25,Math.max(0,T-t)/.35));
  f.air=t<T;f.sx=f.sy=1;f.kick=t*9;
  if(o.rm){f.z=.12*hump(t,0,.9);f.air=t<.9;if(t>=.9){f.z=0;f.done=true}return f}        // reduced motion: one small, slow lift and nothing else
  if(t<T){
    if(KIND==='float'){f.z=.3*Math.pow(hump(t,0,T),.8);f.rot=.09*Math.sin(t*8)*fade}
    else if(KIND==='drift'){f.z=(.3+.05*Math.sin(t*5))*ease(t/.6)*ease((T-t)/.6);f.dx=.16*Math.sin(t*2.6)*fade;f.rot=.13*Math.sin(t*2.6+.6)*fade;f.kick=t*4}
    else if(KIND==='bounce'){f.z=.2*hump(t,0,.27)+.72*Math.pow(hump(t,.27,T),.75);f.rot=.3*Math.sin(t*9)*fade;const q=.1*Math.sin(t*19)*fade;f.sx=1-q;f.sy=1+q;f.dx=.1*Math.sin(t*5)*fade}
    else if(KIND==='rumble'){f.z=.3*ease(t/.3)+.25*ease((t-.4)/.25)+.42*ease((t-.76)/.5);f.z*=ease((T-t)/.42);f.rot=spin*TAU*ease((t-1.05)/.95)+.1*Math.sin(t*46)*fade;f.dx=.05*Math.sin(t*61)*fade;const q=.13*Math.sin(t*24)*fade;f.sx=1+q;f.sy=1-q;f.kick=t*14}
    else if(t<LAUNCH){const e=ease(t/LAUNCH);f.sx=1+.42*e;f.sy=1+.3*e;f.dx=.035*Math.sin(t*70)*e;f.z=.05*e}                                                   // swelling up
    else{                                                                                                                                                // the let-go balloon
      const s=t-LAUNCH,D=T-LAUNCH,v=s/D,home=ease((s-(D-1.05))/.9);if(!push){push=1;f.ev.push('launch')}
      h+=(Math.sin(s*3.1+a)*4.2+Math.sin(s*8.3+b)*7.5)*dt;
      const ex=o.cx-px,ey=o.cy-py,far=Math.hypot(ex,ey);if(far>(o.leash||1.6)){let d=Math.atan2(ey,ex)-h;d=Math.atan2(Math.sin(d),Math.cos(d));h+=d*Math.min(1,dt*(o.leash?5:2.6))}
      const sp=(o.speed||1)*(8.2-4.2*v)*(1+.3*Math.sin(s*11))*(1-home);px+=Math.cos(h)*sp*dt;py+=Math.sin(h)*sp*dt*.8;
      const B=o.box;let hit=0;if(px<B[0]){px=B[0];h=Math.PI-h;hit=1}if(px>B[2]){px=B[2];h=Math.PI-h;hit=1}if(py<B[1]){py=B[1];h=-h;hit=1}if(py>B[3]){py=B[3];h=-h;hit=1}
      if(hit){spin=-spin;f.ev.push('wall')}
      const k=home>=1?1:1-Math.exp(-home*9*dt);px+=(o.x-px)*k;py+=(o.y-py)*k;f.dx=px-o.x;f.dy=py-o.y;
      rot+=spin*(13-7*v+3*Math.sin(s*5))*dt*(1-home);
      if(home>0){if(rot1===null){rot1=rot;z1=f.z}rot=rot1+(Math.round(rot1/TAU)*TAU-rot1)*home}
      f.rot=rot;f.z=home>0?z1*(1-ease((s-(D-.6))/.6)):.28+.42*Math.abs(Math.sin(s*2.3+a))*Math.min(1,s*4);
      const sz=1.35-.5*v,q=.12*Math.sin(s*30)*(1-v);f.sx=sz*(1+q);f.sy=sz*(1-q);f.kick=t*18;f.ev.push('trail')}
  }else{                                                                  // touch down: squash, then stand back up
    if(!landed){landed=true;f.ev.push('land')}f.dx=f.dy=f.z=f.rot=0;f.kick=0;const L=KIND==='zip'?.45:.24,q=Math.min(1,(t-T)/L),k=KIND==='zip'?.42:.2,w=(1-q)*Math.cos(q*7);
    f.sy=1-k*w;f.sx=1+k*w*.8;f.dizzy=KIND==='zip'?1:0;if(t>T+(KIND==='zip'?1.5:L))f.done=true}
  return f;
};
return f;
};
