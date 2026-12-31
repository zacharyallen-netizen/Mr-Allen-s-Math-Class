/* Squeaky Cheeks, cartoon version: the drawing kit shared by classic-cartoon.html and first-person-pooter.html.
   Everything is drawn by code with curves (no picture files) and every character is original.
   A person stands with their feet at (0,0) and is about 64 units tall. */
window.TOON=(function(){
const INK='#3b2340',TAU=Math.PI*2;let c=null,LW=1.5;
const pick=a=>a[Math.floor(Math.random()*a.length)],sin=Math.sin,cos=Math.cos;
const cache={};
function mix(hex,to,k){const key=hex+to+k;if(cache[key])return cache[key];const p=h=>{h=h.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};const a=p(hex),b=p(to);return cache[key]='#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const dark=(h,k)=>mix(h,INK,k==null?.22:k),lite=(h,k)=>mix(h,'#ffffff',k==null?.35:k);
/* ---------- pencil box ---------- */
const use=(ctx,lw)=>{c=ctx;LW=lw||1.5;c.lineJoin='round';c.lineCap='round'};
function fin(fill,lw){if(fill){c.fillStyle=fill;c.fill()}if(lw!==0){c.lineWidth=lw||LW;c.strokeStyle=INK;c.stroke()}}
function ell(x,y,rx,ry,fill,lw,rot){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot||0,0,TAU);fin(fill,lw)}
function rr(x,y,w,h,r,fill,lw){r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();fin(fill,lw)}
function path(d,fill,lw){c.beginPath();for(let i=0;i<d.length;){const o=d[i++];if(o==='M'){c.moveTo(d[i],d[i+1]);i+=2}else if(o==='L'){c.lineTo(d[i],d[i+1]);i+=2}else if(o==='Q'){c.quadraticCurveTo(d[i],d[i+1],d[i+2],d[i+3]);i+=4}else if(o==='C'){c.bezierCurveTo(d[i],d[i+1],d[i+2],d[i+3],d[i+4],d[i+5]);i+=6}else c.closePath()}fin(fill,lw)}
function line(d,col,w){c.beginPath();c.moveTo(d[0],d[1]);if(d.length===6)c.quadraticCurveTo(d[2],d[3],d[4],d[5]);else for(let i=2;i<d.length;i+=2)c.lineTo(d[i],d[i+1]);c.strokeStyle=col||INK;c.lineWidth=w||LW;c.stroke()}
function limb(x0,y0,x1,y1,bend,w,col){const mx=(x0+x1)/2-(y1-y0)*bend,my=(y0+y1)/2+(x1-x0)*bend;line([x0,y0,mx,my,x1,y1],INK,w+LW*2);line([x0,y0,mx,my,x1,y1],col,w)}
function star(x,y,r,fill,lw,rot,n){n=n||5;c.beginPath();for(let i=0;i<n*2;i++){const a=(rot||0)-Math.PI/2+i*Math.PI/n,q=i%2?r*.45:r;c.lineTo(x+cos(a)*q,y+sin(a)*q)}c.closePath();fin(fill,lw)}
function heart(x,y,s,fill,lw){path(['M',x,y+s,'C',x-s*1.7,y-s*.1,x-s*.8,y-s*1.2,x,y-s*.35,'C',x+s*.8,y-s*1.2,x+s*1.7,y-s*.1,x,y+s,'Z'],fill,lw)}
function note(x,y,s,col){ell(x,y,s*.55,s*.42,col||INK,0,-.4);line([x+s*.48,y,x+s*.48,y-s*1.7],col||INK,s*.2);line([x+s*.48,y-s*1.7,x+s*1.1,y-s*1.5,x+s*1.05,y-s*.9],col||INK,s*.24)}
function text(t,x,y,size,fill,edge,align){c.font=`${size}px "Titan One",Fredoka,sans-serif`;c.textAlign=align||'center';c.textBaseline='middle';if(edge){c.lineWidth=size*.28;c.strokeStyle=edge===true?INK:edge;c.lineJoin='round';c.strokeText(t,x,y)}c.fillStyle=fill;c.fillText(t,x,y)}
function flower(x,y,r,col,mid){for(let i=0;i<6;i++){const a=i*TAU/6;ell(x+cos(a)*r*.62,y+sin(a)*r*.62,r*.45,r*.45,col,LW*.6)}ell(x,y,r*.4,r*.4,mid||'#ffd23f',LW*.6)}

/* ---------- faces ---------- */
function eyes(f,kind,t,look){                                       // f = how far the face is turned
  const x=f*2.4,L=-4.8+x,R=4.8+x,y=-48;
  if(kind==='happy'){for(const e of [L,R])line([e-2.6,y+1,e,y-3.4,e+2.6,y+1],INK,1.7)}
  else if(kind==='shut'){for(const e of [L,R])line([e-2.6,y-.5,e,y+2.2,e+2.6,y-.5],INK,1.5)}
  else if(kind==='yuck'){line([L-2.6,y-2.6,L+2,y,L-2.6,y+2.4].slice(0,6),INK,1.6);line([L-2.4,y-2.4,L+2,y]);line([L+2,y,L-2.4,y+2.4]);line([R+2.4,y-2.4,R-2,y]);line([R-2,y,R+2.4,y+2.4])}
  else if(kind==='dizzy'){for(const e of [L,R]){c.beginPath();for(let i=0;i<22;i++){const a=i*.62+(t||0)*6,r=i*.17;c.lineTo(e+cos(a)*r,y+sin(a)*r)}c.strokeStyle=INK;c.lineWidth=1.1;c.stroke()}}
  else{const w=kind==='wide',lx=(look||0)*1.3+f*.7;for(const e of [L,R]){ell(e,y,w?4.1:3.3,w?4.9:4,'#fff',1.2);ell(e+lx,y+(w?0:.4),w?1.5:1.9,w?1.8:2.4,INK,0);ell(e+lx+.7,y-.8,.75,.85,'#fff',0)}
    if(kind==='bored')for(const e of [L,R]){c.save();c.beginPath();c.rect(e-5,y-6,10,5.6);c.clip();ell(e,y,3.3,4,eyes.skin,1.2);c.restore();line([e-3.3,y-.5,e+3.3,y-.5],INK,1.3)}}
}
function brows(f,kind,col){const x=f*2.4,y=-54.4,d={up:[-2.2,0],mad:[1.4,2.4],sad:[-.4,-2.2],flat:[0,0],high:[-3,-1.4]}[kind]||[0,0];line([-7.6+x,y+d[0]+(kind==='sad'?2:0),-2.6+x,y+d[0]+(d[1]>0?d[1]:0)-(kind==='sad'?1.4:0)],col,1.9);line([7.6+x,y+d[0]+(kind==='sad'?2:0),2.6+x,y+d[0]+(d[1]>0?d[1]:0)-(kind==='sad'?1.4:0)],col,1.9)}
function mouth(f,kind,t){
  const x=f*2.8,y=-40.5;
  if(kind==='smile')line([x-3.4,y-.6,x,y+2.4,x+3.4,y-.6],INK,1.5);
  else if(kind==='laugh'){const o=5+1.4*sin((t||0)*22);path(['M',x-5.4,y-1.6,'Q',x,y-.2,x+5.4,y-1.6,'Q',x+4.6,y+o,x,y+o,'Q',x-4.6,y+o,x-5.4,y-1.6,'Z'],'#7a1f3d',1.3);c.save();c.clip();ell(x,y+o,3.4,2.4,'#ff7a95',0);c.fillStyle='#fff';c.fillRect(x-5,y-2,10,1.9);c.restore()}
  else if(kind==='o')ell(x,y+.8,2,2.6,'#7a1f3d',1.2);
  else if(kind==='big')ell(x,y+1.6,3.4,4.4,'#7a1f3d',1.3);
  else if(kind==='wavy'){c.beginPath();c.moveTo(x-4.4,y);for(let i=1;i<=8;i++)c.lineTo(x-4.4+i*1.1,y+(i%2?1.1:-.9));c.strokeStyle=INK;c.lineWidth=1.4;c.stroke()}
  else if(kind==='talk')ell(x,y+.4,2.7,1.2+1.3*Math.abs(sin((t||0)*13)),'#7a1f3d',1.2);
  else if(kind==='tight')line([x-2.6,y+.6,x+2.6,y+.6],INK,1.6);
  else if(kind==='grin'){path(['M',x-5,y-1.4,'Q',x,y+.4,x+5,y-1.4,'Q',x+3.4,y+3.4,x,y+3.4,'Q',x-3.4,y+3.4,x-5,y-1.4,'Z'],'#fff',1.3);line([x,y-.6,x,y+3.2],INK,.7)}
  else line([x-3,y+1.4,x,y-.8,x+3,y+1.4],INK,1.5);
}
/* ---------- hair (back layer, then front layer) ---------- */
function hairBack(h,col){
  if(h==='long')path(['M',-13,-52,'C',-19,-40,-17,-30,-13,-27,'L',13,-27,'C',17,-30,19,-40,13,-52,'Z'],col);
  else if(h==='bob')path(['M',-13,-54,'C',-18,-46,-17,-38,-13,-35,'L',13,-35,'C',17,-38,18,-46,13,-54,'Z'],col);
  else if(h==='bun'){ell(0,-64,6.5,5.6,col);line([-2.6,-66,0,-62,3,-66],dark(col),1)}
  else if(h==='afro')for(const [a,b,r] of [[-12,-50,6.5],[12,-50,6.5],[-10,-58,7],[10,-58,7],[0,-62,8]])ell(a,b,r,r,col);
  else if(h==='tail')path(['M',8,-58,'C',22,-62,22,-46,17,-38,'C',14,-44,14,-50,8,-54,'Z'],col);
  else if(h==='pigs')for(const s of [-1,1]){path(['M',s*10,-55,'C',s*22,-60,s*22,-44,s*16,-40,'C',s*13,-46,s*13,-50,s*10,-51,'Z'],col);ell(s*11.5,-54,1.8,1.8,'#ff7aa2',1)}
}
function hairFront(h,col){const hi=lite(col,.25);
  if(h==='bald'){for(const s of [-1,1])ell(s*12,-46,2.8,4,col,1.2);line([-4,-58.6,0,-60,4,-58.4],'rgba(255,255,255,.6)',1.6);return}
  if(h==='curl'){ell(0,-59,3,2.6,col,1.2);line([0,-61,5,-66,1,-67.5],INK,1.3);return}
  if(h==='spiky')path(['M',-12.6,-48,'L',-14,-57,'L',-9,-56,'L',-8,-64,'L',-3,-59,'L',1,-66,'L',4,-59.6,'L',10,-63,'L',9.6,-56,'L',14,-55,'L',12.6,-48,'Q',8,-55,0,-54.5,'Q',-8,-55,-12.6,-48,'Z'],col);
  else if(h==='afro')path(['M',-12.4,-48,'Q',-12,-60,0,-61,'Q',12,-60,12.4,-48,'Q',7,-55,0,-54.6,'Q',-7,-55,-12.4,-48,'Z'],col,0);
  else if(h==='swoop'){path(['M',-13,-46,'C',-16,-62,-4,-66,6,-63,'C',14,-62,15,-52,12.8,-47,'C',10,-52,8,-55,4,-56.5,'C',-2,-53,-9,-54,-13,-46,'Z'],col);line([-6,-60.5,0,-63,6,-60.6],hi,1.5)}
  else if(h==='cow'){path(['M',-13,-47,'C',-15,-60,-6,-64,-1,-62.5,'C',-3,-68,2,-71,5,-69,'C',2.6,-67.6,3.6,-65,4.6,-63,'C',13,-62,15,-53,12.8,-47,'C',9,-53,4,-55,1,-56,'C',-3,-53,-9,-53,-13,-47,'Z'],col);line([-7,-59.6,-2,-61,3,-60],hi,1.5)}
  else{path(['M',-13,-45,'C',-15,-60,-6,-62.5,0,-62.5,'C',6,-62.5,15,-60,13,-45,'C',11,-52,6,-55.5,1,-56.4,'C',-4,-53,-10,-52,-13,-45,'Z'],col);line([-6,-59.4,-1,-61,4,-59.6],hi,1.5)}
}
/* ---------- things people wear ---------- */
function hat(k,t){
  if(k==='tophat'){rr(-8.5,-78,17,19,2.5,'#3a3550');c.fillStyle='#c94f6d';c.fillRect(-7.8,-65,15.6,3.6);ell(0,-60,14,3.1,'#3a3550');line([-5,-75,-5,-68],'rgba(255,255,255,.35)',1.8)}
  else if(k==='tiara'){path(['M',-8,-59,'L',-9,-66,'L',-4.4,-62.6,'L',0,-69,'L',4.4,-62.6,'L',9,-66,'L',8,-59,'Q',0,-62,-8,-59,'Z'],'#ffd76a',1.2);ell(0,-63.4,1.5,1.9,'#7cc4ff',.8)}
  else if(k==='beret'){path(['M',-13,-57,'C',-18,-66,2,-70,12,-64,'C',17,-60,12,-57,-13,-57,'Z'],'#d8505f');line([0,-67,1,-70],INK,2)}
  else if(k==='flower')flower(9,-59,4.6,'#ff8ab5');
  else if(k==='cap'){path(['M',-13,-55,'C',-13,-68,13,-68,13,-55,'Z'],'#4c9be8');path(['M',4,-57,'Q',20,-59,20,-54,'Q',12,-53,4,-54.6,'Z'],'#2f7bc8')}
}
function shoe(x,y,col,a,s){c.save();c.translate(x,y);c.rotate(a||0);path(['M',-3.6*s,0,'Q',-4*s,-4.6,0,-4.6,'Q',6*s,-4,7*s,-.4,'Q',6*s,.9,3*s,.8,'L',-3*s,.8,'Z'],col,1.3);c.restore()}
function hand(x,y,col){ell(x,y,2.9,2.9,col,1.3)}
/* ---------- how a guest dresses ---------- */
function dress(n,fancy){
  if(n.tk)return n;n.skin={'#5a3520':'#85523a','#7a4a2c':'#a06a45'}[n.skin]||n.skin;const lady=n.kind?n.kind==='lady':Math.random()<.5;n.tk=n.kind==='butler'?'butler':lady?'lady':'gent';
  n.th=lady?pick(['long','bob','bun','afro','tail','pigs','bun']):pick(['short','swoop','bald','afro','spiky','short','swoop']);
  n.fat=.88+Math.random()*.34;n.tall=.93+Math.random()*.15;n.pat=pick(['plain','dots','stripe','plain','check']);n.fancy=!n.casual&&(n.kind||Math.random()<.6);
  n.trimC=n.trim||pick(['#fff3d6','#ffd76a','#ffc2d5','#bfe9ff']);n.tieC=n.tie||pick(['#e0485f','#ffb43a','#3a8fd8','#48b26b']);n.shoeC=pick(['#4a2f3f','#7a3d2a','#2f3b5e','#a03a52']);
  n.stache=n.stache||(!lady&&Math.random()<.3);n.bl=Math.random()*5;return n;
}
function pattern(n,x0,y0,x1,y1){const k=lite(n.shirt,.4);if(n.pat==='dots'){for(let y=y0,r=0;y<y1;y+=5,r++)for(let x=x0+(r%2)*3;x<x1;x+=6)ell(x,y,1.1,1.1,k,0)}else if(n.pat==='stripe')for(let y=y0+2;y<y1;y+=6){c.fillStyle=k;c.fillRect(x0,y,x1-x0,2.2)}else if(n.pat==='check'){c.globalAlpha=.4;for(let x=x0;x<x1;x+=6){c.fillStyle=k;c.fillRect(x,y0,2,y1-y0)}for(let y=y0;y<y1;y+=6){c.fillStyle=k;c.fillRect(x0,y,x1-x0,2)}c.globalAlpha=1}}
/* ---------- one person ----------
   p: pose, t (seconds, for movement), f (−1..1 facing), talk, stink (0..1 green), hat, puff (0..1 cheeks), blush, shadow */
function person(ctx,n,p,lw){
  use(ctx,lw);const t=p.t||0,pose=p.pose||'stand',f=p.f||0,you=!!n.you;if(!you)dress(n);
  const kind=you?'kid':n.tk,sk=n.skin||'#f7c9a0',shirt=you?'#ffc83d':kind==='butler'?'#3a3550':n.shirt==='#fff'||n.shirt==='#ffffff'?'#fff6e4':n.shirt,pants=you?'#4a7fd0':kind==='butler'?'#2f2b45':n.pants==='#222'?'#3f3b58':n.pants;eyes.skin=sk;
  const run=pose==='run',walk=pose==='walk',mv=run||walk,w=mv?t*(run?1:1):0,sw=mv?sin(w*Math.PI):0,bob=mv?-Math.abs(cos(w*Math.PI))*(run?3:1.4):pose==='laugh'?-Math.abs(sin(t*13))*1.8:pose==='dance'?-Math.abs(sin(t*6))*3.4:-.5+.5*sin(t*2.2+(n.bl||0));
  const tilt=run?.13*(f||0):pose==='dance'?.12*sin(t*6):pose==='laugh'?-.05*f:pose==='faint'?.25*sin(t*5):pose==='lean'?.1*f:0,fat=you?1.02:n.fat||1,tall=you?1:n.tall||1;
  if(p.shadow!==0){c.fillStyle='rgba(59,35,64,.2)';c.beginPath();c.ellipse(0,0,14*fat,3.4,0,0,TAU);c.fill()}
  c.save();c.scale(1,tall);c.rotate(tilt);
  const up=pose==='fly'?1:0,k1=up?sin(t*12):0;
  if(kind==='lady'){                                                                  // gown
    const s=mv?sw*2.2:pose==='dance'?sin(t*6)*3:0;shoe(-5+sw*2,-.3,n.shoeC,0,.8);shoe(3-sw*2,-.3,n.shoeC,0,.8);
    if(n.th==='long'||n.th==='bob'||n.th==='bun'||n.th==='tail'||n.th==='pigs'||n.th==='afro'){c.save();c.translate(0,bob);hairBack(n.th,n.hair);c.restore()}
    const B=['M',-7*fat,-35+bob,'C',-8*fat,-28+bob,-6*fat,-26+bob,-9*fat,-20,'C',-13*fat+s,-12,-16*fat+s,-8,-17*fat+s,-3,'Q',-11.5*fat+s,.6,-8.5*fat+s,-2.4,'Q',-4*fat+s,1,s,-2.4,'Q',4*fat+s,1,8.5*fat+s,-2.4,'Q',11.5*fat+s,.6,17*fat+s,-3,'C',16*fat+s,-8,13*fat+s,-12,9*fat,-20,'C',6*fat,-26+bob,8*fat,-28+bob,7*fat,-35+bob,'Q',0,-38+bob,-7*fat,-35+bob,'Z'];
    path(B,shirt);c.save();c.clip();pattern(n,-18*fat,-22,18*fat,0);c.fillStyle='rgba(59,35,64,.13)';c.beginPath();c.ellipse(13*fat+s,-10,7,16,.2,0,TAU);c.fill();c.fillStyle=n.trimC;c.fillRect(-20,-24.5+bob*.5,40,3);c.restore();path(B,null);
    if(n.acc==='pearls')for(let i=0;i<7;i++)ell(-5.4+i*1.8,-34.6+bob+2.6*sin((i+.5)/7*Math.PI),1.15,1.15,'#fffdf4',.7)}
  else{
    const a=run?8:4,l=mv?sw*a:0,ly=mv?Math.max(0,cos(w*Math.PI))*(run?6:2.6):0,ry=mv?Math.max(0,-cos(w*Math.PI))*(run?6:2.6):0,sc=you?'#e0483e':n.shoeC,st=pose==='dance'?sin(t*6)*2.5:0;
    if(!you){c.save();c.translate(0,bob);hairBack(n.th,n.hair);c.restore()}
    if(up){limb(-4,-13,-7+k1*4,-2-k1*2,.15,5.6,pants);limb(4,-13,7-k1*4,-2+k1*2,-.15,5.6,pants);shoe(-8+k1*4,-k1*2,sc,.35+k1*.3,.95);shoe(6-k1*4,k1*2,sc,-.1-k1*.3,.95)}
    else{limb(-4.4*fat,-14,-4.8*fat+l,-3-ly,.06,6,pants);limb(4.4*fat,-14,4.8*fat-l,-3-ry,-.06,6,pants);const fd=f<0?-1:1;c.save();c.translate(-4.8*fat+l,-.2-ly);c.scale(f?fd:-1,1);shoe(0,0,sc,mv?-l*.03:0,.95);c.restore();c.save();c.translate(4.8*fat-l+st,-.2-ry);c.scale(fd,1);shoe(0,0,sc,mv?l*.03:0,.95);c.restore()}
    const B=['M',-7*fat,-36+bob,'C',-11.5*fat,-33+bob,-11.5*fat,-15,-9.5*fat,-12,'Q',0,-8.4,9.5*fat,-12,'C',11.5*fat,-15,11.5*fat,-33+bob,7*fat,-36+bob,'Q',0,-38.5+bob,-7*fat,-36+bob,'Z'];
    path(B,shirt);c.save();c.clip();
    if(you){c.fillStyle='#ff924c';c.fillRect(-14,-27+bob,28,4.4);c.fillStyle='#fff3d6';c.fillRect(-14,-21+bob,28,2.2)}
    else{if(!n.fancy&&kind!=='butler')pattern(n,-12*fat,-36,12*fat,-9);else{path(['M',-4.4,-39+bob,'L',0,-19+bob,'L',4.4,-39+bob,'Z'],'#fffaf0',1);ell(0,-17+bob,.9,.9,n.trimC,.6);ell(0,-13.6,.9,.9,n.trimC,.6);line([-4.6,-37+bob,-6.4,-29+bob,-1,-20+bob].slice(0,6),dark(shirt),1.4);line([4.6,-37+bob,6.4,-29+bob,1,-20+bob],dark(shirt),1.4)}}
    c.fillStyle='rgba(59,35,64,.13)';c.beginPath();c.ellipse(9*fat,-20,5,17,.1,0,TAU);c.fill();c.restore();path(B,null);
    if(!you&&(n.fancy||kind==='butler')){if(n.acc==='bowtie'||kind==='butler'||n.bl<2.4){path(['M',0,-34+bob,'L',-5,-36.8+bob,'L',-5,-31.2+bob,'Z'],n.tieC,1.1);path(['M',0,-34+bob,'L',5,-36.8+bob,'L',5,-31.2+bob,'Z'],n.tieC,1.1);ell(0,-34+bob,1.5,1.7,n.tieC,1)}else path(['M',-1.6,-35.6+bob,'L',1.6,-35.6+bob,'L',2.4,-24+bob,'L',0,-21+bob,'L',-2.4,-24+bob,'Z'],n.tieC,1.1)}
  }
  /* head */
  c.save();c.translate(0,bob);const ht=pose==='laugh'?-.09*sin(t*13):pose==='yawn'?-.1:pose==='phone'?.12*(f||1):0;c.translate(0,-38);c.rotate(ht);c.translate(0,38);
  const pf=p.puff||0,HX=12.6+pf*1.4,HY=12;if(!(kind==='lady'&&n.th==='long'))for(const s of [-1,1])ell(s*(HX-.4)-f*1.4,-46,2.6,3.4,sk,1.3);
  path(['M',-HX+.4,-49,'C',-HX,-62,HX,-62,HX-.4,-49,'C',HX+1.4+pf*2.4,-41,8,-34.6,0,-34.6,'C',-8,-34.6,-HX-1.4-pf*2.4,-41,-HX+.4,-49,'Z'],sk);
  if(p.stink>0){c.save();c.clip();c.fillStyle=`rgba(124,196,70,${Math.min(.62,p.stink*.62)})`;c.beginPath();c.ellipse(0,-39,16,9+7*Math.min(1,p.stink),0,0,TAU);c.fill();c.restore()}
  const ck=p.blush?'#ff5c7a':you?'#ff8f8f':'#ff9a8f';c.globalAlpha=p.blush?.75:you?.7:.4;for(const s of [-1,1])ell(s*8.6+f*2,-42.2,3.1+pf*1.6,2.2+pf*1.4,ck,0);c.globalAlpha=1;
  /* expression for each pose */
  const bl=((t*.9+(n.bl||0))%4)<.13;let E=bl?'shut':'norm',B='flat',M=p.talk?'talk':(n.bl||0)%1<.6?'smile':'tight',look=p.look||0;
  if(pose==='run'){E='wide';B='sad';M='big'}else if(pose==='laugh'){E='happy';B='high';M='laugh'}else if(pose==='pinch'){E='yuck';B='mad';M='wavy'}else if(pose==='fan'){E='shut';B='sad';M='wavy'}
  else if(pose==='look'){E='wide';B='high';M='o'}else if(pose==='faint'){E='dizzy';B='sad';M='wavy'}else if(pose==='yawn'){E='shut';B='high';M='big'}else if(pose==='dance'){E='happy';M='grin'}else if(pose==='wave'){B='high';M='grin'}else if(pose==='sip'){E='shut'}else if(pose==='ahem'){E='shut';B='mad';M='o'}
  else if(pose==='phone'){E='bored'}else if(pose==='fly'){E=p.scared?'wide':'happy';B='high';M='laugh'}else if(p.stink>.35){E='bored';B='sad';M='wavy'}
  if(p.eyes)E=p.eyes;if(p.mouth)M=p.mouth;if(p.dizzy){E='dizzy';M='wavy'}
  eyes(f,E,t,look);if(E!=='yuck'&&E!=='happy'||pose==='laugh')brows(f,B,you?'#7a4526':dark(n.hair||'#5a3a1e',.3));
  if(pose!=='sip')mouth(f,M,t);
  path(['M',f*3.4-1,-45.4,'Q',f*3.4+2.4+f,-42.6,f*3.4-.6,-42.8],null,1.2);
  if(!you&&n.stache&&kind!=='lady')path(['M',f*2.8,-42.4,'C',f*2.8-3,-44.4,f*2.8-7,-42,f*2.8-8,-43.6,'C',f*2.8-6.4,-38.6,f*2.8-2,-39.6,f*2.8,-40.8,'C',f*2.8+2,-39.6,f*2.8+6.4,-38.6,f*2.8+8,-43.6,'C',f*2.8+7,-42,f*2.8+3,-44.4,f*2.8,-42.4,'Z'],n.hair,1);
  hairFront(you?'cow':({short:'short',swoop:'swoop',bald:'bald',spiky:'spiky',afro:'afro',bun:'short',bob:'swoop',long:'short',tail:'swoop',pigs:'short'})[n.th]||'short',you?'#8a5230':n.hair==='#1d1d1d'?'#3a3242':n.hair);
  const ac=n.acc;if(ac==='glasses'){for(const s of [-1,1]){ell(s*4.8+f*2.4,-48,4.5,4.7,'rgba(190,235,255,.28)',1.4)}line([-.6+f*2.4,-48.6,.6+f*2.4,-48.6],INK,1.4)}
  else if(ac==='monocle'){ell(4.8+f*2.4,-48,4.8,5,'rgba(190,235,255,.3)',0);c.beginPath();c.ellipse(4.8+f*2.4,-48,4.8,5,0,0,TAU);c.strokeStyle='#c98a1a';c.lineWidth=1.7;c.stroke();line([9+f*2,-45,12,-38,9,-32],'#c98a1a',1)}
  else if(ac==='tophat'||ac==='tiara')hat(ac);
  if(p.hat)hat(p.hat,t);c.restore();
  /* arms: where each hand goes */
  const S=8.6*fat,sy=-32+bob,D=[-12.5*fat,-17+bob],Rr=[12.5*fat,-17+bob],g=kind==='butler'?'#fff':sk,fs=f<0?-1:1;let A=D,Z=Rr,extra=null,ba=.12,bz=-.12;
  if(mv){A=[-12*fat-sw*3,-18+bob+sw*(run?5:2)];Z=[12*fat-sw*3,-18+bob-sw*(run?5:2)]}
  if(run){A=[-15,-50+bob+3*sin(t*9)];Z=[15,-50+bob-3*sin(t*9)];ba=-.25;bz=.25}
  else if(pose==='laugh'){A=[-6,-20+bob];Z=p.point?[20*1,-32+bob]:[6,-20+bob];ba=.55;bz=p.point?0:-.55}
  else if(pose==='pinch'){Z=[f*3.4+2,-43+bob];bz=-.5}
  else if(pose==='fan'){Z=[13,-38+bob+2*sin(t*16)];bz=-.4;extra=()=>{c.save();c.translate(Z[0],Z[1]);c.rotate(-.5+.35*sin(t*16));path(['M',0,1,'L',-9,-12,'Q',0,-19,9,-12,'Z'],n.fan||'#ffc2d5',1.3);for(let i=-1;i<2;i++)line([0,0,i*4.4,-14],INK,.8);c.restore()}}
  else if(pose==='sip'){Z=[f*2.8+4,-39+bob];bz=-.5;extra=()=>{path(['M',f*2.8-3.6,-44+bob,'L',f*2.8+4.4,-44+bob,'Q',f*2.8+4,-37+bob,f*2.8+.4,-37+bob,'Q',f*2.8-3.2,-37+bob,f*2.8-3.6,-44+bob,'Z'],'#fff',1.3);ell(f*2.8+.4,-44+bob,4,1,'#c8784a',.9);const q=(t*1.3)%1;c.globalAlpha=.6*(1-q);line([f*2.8,-47-q*5+bob,f*2.8+2,-50-q*5+bob,f*2.8,-53-q*5+bob],'#fff',1.4);c.globalAlpha=1}}
  else if(pose==='look'){A=[-14,-44+bob];Z=[14,-44+bob];ba=-.3;bz=.3}
  else if(pose==='wave'){Z=[17+3*sin(t*10),-52+bob];bz=.2}
  else if(pose==='dance'){const q=sin(t*6);A=[-15,-34-16*q+bob];Z=[15,-34+16*q+bob];ba=-.2*q;bz=-.2*q}
  else if(pose==='phone'){Z=[9*fs,-31+bob];bz=-.4;if(fs<0){A=[-9,-31+bob];Z=Rr;ba=.4;bz=-.12}extra=()=>{c.save();c.translate(9.5*fs,-35+bob);c.rotate(.2*fs);rr(-3.2,-5.4,6.4,10.8,1.6,'#4a4468',1.2);rr(-2.2,-4.2,4.4,7.6,.8,'#9be7ff',0);c.restore()}}
  else if(pose==='ahem'){Z=[f*2.8+3,-39+bob];bz=-.5}
  else if(pose==='fly'){A=[-17,-46+6*sin(t*15)+bob];Z=[17,-46-6*sin(t*15)+bob];ba=-.2;bz=.2}
  else if(pose==='faint'){Z=[5,-55+bob];bz=.6}
  else if(kind==='butler'&&n.tray){A=[-15,-33+bob];ba=.4;extra=()=>{ell(-17,-36.5+bob,11,2.2,'#dfe6ee',1.2);for(const [q,h] of [[-23,6],[-17,8],[-11.5,6]]){path(['M',q-2.2,-38-h+bob,'L',q+2.2,-38-h+bob,'L',q,-41+bob,'Z'],'#ffd98a',1);line([q,-41+bob,q,-38+bob],INK,1)}}}
  limb(-S,sy,A[0],A[1],ba,4.4,shirt===undefined?'#fff':shirt);hand(A[0],A[1],g);limb(S,sy,Z[0],Z[1],bz,4.4,shirt);if(extra&&pose!=='pinch')extra();hand(Z[0],Z[1],g);
  if(run)for(let i=0;i<2;i++){const q=(t*2.2+i*.5)%1;c.globalAlpha=1-q;path(['M',(i?1:-1)*(13+q*8),-58-q*4,'q'].slice(0,3).concat(['Q',(i?1:-1)*(16+q*8),-54-q*4,(i?1:-1)*(13+q*8),-53-q*4,'Q',(i?1:-1)*(10+q*8),-54-q*4,(i?1:-1)*(13+q*8),-58-q*4,'Z']),'#8fdcff',.8);c.globalAlpha=1}
  c.restore();
}
/* ---------- babies: a round onesie, one curl, very pleased with themselves ---------- */
function baby(ctx,n,p,lw){
  use(ctx,lw);const t=p.t||0,run=p.pose==='run',sk=({'#5a3520':'#85523a','#7a4a2c':'#a06a45'}[n.skin]||n.skin),b=run||p.pose==='walk'?-Math.abs(sin(t*5))*4:p.pose==='laugh'?-Math.abs(sin(t*12))*2.4:0,f=p.f||0;eyes.skin=sk;
  c.fillStyle='rgba(59,35,64,.2)';c.beginPath();c.ellipse(0,0,12,3,0,0,TAU);c.fill();c.save();c.translate(0,b);
  for(const s of [-1,1])ell(s*6,-2.6,4.2,3.2,n.onesie);ell(0,-10,10.5,9.4,n.onesie);ell(0,-8.4,5.4,5,'#fffaf0',.9);
  const a=run?-20-3*sin(t*14):p.pose==='laugh'?-18:-9;limb(-8,-13,-13,a,.1,4,n.onesie);limb(8,-13,13,a,-.1,4,n.onesie);hand(-13,a,sk);hand(13,a,sk);
  c.translate(0,20);for(const s of [-1,1])ell(s*12.4,-46,2.4,3,sk,1.2);ell(0,-47,12.8,12,sk);if(p.stink>.2){c.fillStyle='rgba(124,196,70,.4)';c.beginPath();c.ellipse(0,-41,11,6,0,0,TAU);c.fill()}
  c.globalAlpha=.5;for(const s of [-1,1])ell(s*8+f*2,-42.4,3,2.2,'#ff8f8f',0);c.globalAlpha=1;
  if(run){eyes(f,'shut',t);brows(f,'sad','#7a4526');mouth(f,'big',t);for(const s of [-1,1]){const q=(t*2+(s>0?.4:0))%1;c.globalAlpha=1-q;ell(s*(9+q*10),-46-8*sin(q*3),1.8,2.4,'#8fdcff',.8);c.globalAlpha=1}}
  else if(p.pose==='laugh'){eyes(f,'happy');mouth(f,'laugh',t)}else{eyes(f,((t+n.pitch)%3.4)<.13?'shut':'norm',t);if(n.pitch>460){ell(f*2.8,-40.4,3.4,2.6,'#7cc4ff',1.2);ell(f*2.8,-40.4,1.3,1.3,'#ffd23f',.8)}else mouth(f,p.talk?'talk':'smile',t)}
  hairFront('curl',n.hair);c.restore();
}
/* ---------- stink clouds, with a face when they are proud of themselves ---------- */
function cloud(ctx,x,y,r,col,a,t,face){
  use(ctx);c.save();c.globalAlpha=a;const N=9;c.translate(x,y);
  const [R,G,B]=col.split(',').map(Number),main=`rgba(${R},${G},${B},.55)`,li=`rgba(${Math.min(255,R+60)},${Math.min(255,G+35)},${Math.min(255,B+60)},.6)`;
  c.beginPath();for(let i=0;i<N;i++){const an=i/N*TAU+t*.25,q=r*(.42+.05*sin(t*3+i*1.7)),px=cos(an)*r*.62,py=sin(an)*r*.42;c.moveTo(px+q,py);c.arc(px,py,q,0,TAU)}c.moveTo(r*.6,0);c.ellipse(0,0,r*.6,r*.45,0,0,TAU);c.fillStyle=main;c.fill();
  c.fillStyle=li;for(let i=0;i<4;i++){const an=-2.4+i*.55+.1*sin(t*2+i);c.beginPath();c.arc(cos(an)*r*.6,sin(an)*r*.45,r*.17,0,TAU);c.fill()}
  c.strokeStyle='rgba(84,140,40,.55)';c.lineWidth=Math.max(1,r*.035);for(let i=-1;i<2;i++){c.beginPath();for(let k=0;k<=10;k++)c.lineTo(i*r*.42+sin(t*4+k*.8+i)*r*.05,-r*.5-k*r*.055-((t*r*.25)%(r*.12)));c.stroke()}
  if(face){const s=r*.028;c.scale(s,s);c.translate(0,44);eyes(0,t%2.4<.15?'shut':'happy');mouth(0,'grin')}
  c.restore();
}
function drawBubble(ctx,x,y,t,size,o){                                   // speech bubble whose tail tip is at (x,y)
  use(ctx,size*.12);o=o||{};c.font=`600 ${size}px Fredoka,sans-serif`;const w=c.measureText(t).width+size*1.3,h=size*1.8,bx=Math.max(o.x0+2,Math.min(o.x1-w-2,x-w/2)),by=Math.max(o.y0||0,y-h-size*.6),tx=Math.max(bx+size,Math.min(bx+w-size,x));
  rr(bx,by,w,h,h*.48,'#fffdf4');path(['M',tx-size*.4,by+h-.4,'L',x,by+h+size*.55,'L',tx+size*.4,by+h-.4],'#fffdf4');c.fillStyle='#fffdf4';c.fillRect(tx-size*.42,by+h-size*.3,size*.84,size*.28);
  c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.fillText(t,bx+w/2,by+h/2+size*.04);
}
/* ---------- little flying things (one drawing per kind, about 5 units big) ---------- */
function part(ctx,q,z){                                                       // q: kind, t, col, rot, vr, v, txt   z = size
  use(ctx,.9);const r=(q.rot||0)+(q.vr||0)*q.t,a=Math.max(0,1-q.t/q.life),p2=l=>l[(q.v||0)%l.length];
  switch(q.kind){
    case 'puff':c.globalAlpha=.6*a;c.fillStyle=q.col;c.beginPath();c.arc(0,0,z*(1+q.t*2),0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(-z*.3,-z*.4,z*.45,0,7);c.fill();break;
    case 'letter':c.rotate(sin(q.t*6)*.4);text(q.txt,0,0,11,q.col,true);break;
    case 'bean':c.rotate(q.t*9);path(['M',-3,0,'C',-3,-3.4,3,-3.4,3,0,'C',3,2.6,1,2.4,0,1,'C',-1,2.4,-3,2.6,-3,0,'Z'],'#c2743c',.8);break;
    case 'star':star(0,0,z*1.5,q.col,.7,r);break;case 'heart':heart(0,0,z*1.2,p2(['#ff5c8a','#ff9dba']),.7);break;case 'note':note(0,0,4.4,p2(['#3b2340','#c94f6d','#2f7bc8']));break;
    case 'bubble':ell(0,0,z*.7,z*.7,'rgba(210,244,255,.8)',.6);break;case 'drop':ell(0,0,z*.7,z*.95,q.col==='#ff8fab'?q.col:'#a5e2ff',.6);break;case 'milk':ell(0,0,z*.8,z,'#fff',.6);break;
    case 'gum':ell(0,0,2.8,2.8,q.col,.7);ell(-.8,-.9,.7,.7,'#fff',0);break;
    case 'candy':c.rotate(r);path(['M',-2,0,'L',-4.6,-2,'L',-4.6,2,'Z'],q.col,.6);path(['M',2,0,'L',4.6,-2,'L',4.6,2,'Z'],q.col,.6);ell(0,0,2.6,2.1,q.col,.7);break;
    case 'leaf':c.rotate(r);ell(0,0,3.4,1.5,'#6bd08a',.6);break;case 'feather':c.rotate(sin(q.t*4+r)*.8);ell(0,0,3.6,1.3,'#fff',.6);break;
    case 'sock':c.rotate(r);path(['M',-2,-5,'L',1.6,-5,'L',1.6,0,'Q',5,.4,5,2.6,'L',-2,2.6,'Z'],q.col,.8);break;
    case 'book':c.rotate(r);rr(-4,-3,8,6,1,q.col,.8);rr(-3,-2.2,6,4.4,.5,'#fffaf0',.4);line([0,-2.6,0,2.6],INK,.5);break;
    case 'shard':c.rotate(r);path(['M',-2.4,1.4,'L',.4,-2.4,'L',2.4,1,'Z'],q.col,.6);break;
    case 'hat':c.rotate(r*.4);c.scale(.62,.62);c.translate(0,66);hat('tophat');break;
    default:c.rotate(r||q.t*7+q.x);c.fillStyle=q.col;c.fillRect(-1.8,-1.1,3.6,2.2)}
}
return {INK,part,shoe,use,ell,rr,path,line,limb,star,heart,note,text,flower,person,baby,cloud,bubble:drawBubble,dress,hat,mix,dark,lite,eyes,mouth};
})();
