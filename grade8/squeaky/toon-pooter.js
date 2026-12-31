/* Squeaky Cheeks: First-Person Pooter. The same five rooms as Classic, built for walking around in.
   Furniture and wall pieces are the very same drawings as Classic (toon-rooms.js); this file has the walls, floors, ceilings, and where things stand.
   Room floor is 9 × 7 squares. Walls are 64 × 64 units per square. */
window.ToonPooter=function(T,TR){
const {INK,ell,rr,path,line,heart,text,flower}=T,sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2;let c;
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const base=(wall,trim)=>{const g=c.createLinearGradient(0,0,0,57);g.addColorStop(0,T.lite(wall,.25));g.addColorStop(1,wall);c.fillStyle=g;c.fillRect(0,0,64,64);return()=>{box(0,56.6,64,7.4,trim);box(0,56.6,64,2,T.lite(trim,.35));line([0,56.6,64,56.6],T.dark(trim,.35),.7)}};
const tooth=(x,y,k,col,lw)=>path(['M',x-3*k,y-2*k,'C',x-4*k,y-6*k,x-k,y-5*k,x,y-4*k,'C',x+k,y-5*k,x+4*k,y-6*k,x+3*k,y-2*k,'C',x+2*k,y+4*k,x+k,y+3*k,x,y+.6*k,'C',x-k,y+3*k,x-2*k,y+4*k,x-3*k,y-2*k,'Z'],col,lw||0);
const WALL=[
()=>{const f=base('#8fdcd3','#fff1d8');for(const [x,y] of [[16,12],[48,12],[0,26],[32,26],[64,26],[16,40],[48,40]])tooth(x,y,1,'#a9e8e0');f()},
()=>{const f=base('#ffd98a','#ff9f6b');for(let x=0;x<64;x+=16)box(x,0,8,57,'#ffe3a6');f()},
()=>{const f=base('#b8a4f5','#ff8ab5');for(let i=0;i<8;i++)for(let j=0;j<5;j++)if((i+j)%2)ell(i*8+4,j*10+16,1.8,1.8,'#cbbffb',0);line([0,5,32,13,64,5],INK,.7);const C=['#ff5c8a','#ffd23f','#3bceac','#7cc4ff'];for(let i=0;i<4;i++){const u=(i+.5)/4,x=u*64,y=5+16*u*(1-u);path(['M',x-5,y-.3,'L',x+5,y-.3,'L',x,y+9,'Z'],C[i],.8)}f()},
()=>{const f=base('#7fa8d9','#e8c173');rr(5,8,24,42,3,'#8fb5e2',.6);rr(37,8,24,42,3,'#8fb5e2',.6);f()},
()=>{const f=base('#f5c6dc','#fff6e4');for(const [x,y] of [[16,26],[48,26],[0,38],[32,38],[64,38],[16,50],[48,50]])heart(x,y,3,'#fad9e7',0);line([0,3,32,17,64,3],'#5fb878',2.2);for(let i=0;i<8;i++){const u=(i+.5)/8;flower(u*64,3+28*u*(1-u),3.2,['#ff8ab5','#fff','#ffd97a'][i%3])}f()}
];
/* extra wall pieces: plain pictures that just make the room feel like the room */
const windowPic=()=>{rr(9,9,46,34,3,'#fff6e4');rr(12,12,40,28,2,'#a9e2ff',.8);c.save();c.clip();ell(24,22,7,3.4,'#fff',0);ell(30,20,6,4,'#fff',0);path(['M',12,40,'Q',24,26,36,36,'Q',44,28,52,40,'Z'],'#8fd98a',0);c.restore();line([32,12,32,40],'#fff6e4',2);rr(7,42,50,3.6,1.6,'#fff6e4',.8)};
const DECOR={
brush:[0,()=>{rr(12,10,40,38,3,'#fff6e4');text('BRUSH!',32,20,8,'#ff6f91',true);c.save();c.translate(32,37);c.rotate(-.5);rr(-14,-2,24,4.4,2,'#4c9be8',.9);rr(4,-7,10,6,1,'#fff',.9);c.restore()}],
window0:[0,windowPic],
rules:[1,()=>{rr(12,11,40,34,3,'#fff6e4');text('PLEASE',32,20,6.4,'#1d6fb8');text('NO FOOD',32,28,6.4,'#e8485c');text('FIGHTS',32,36,6.4,'#e8485c')}],
window1:[1,windowPic],
poster:[2,()=>{rr(13,18,38,34,3,'#fff6e4');text('HAPPY',32,27,7,'#ff5c8a',true);text('BIRTHDAY',32,37,6.2,'#ffd23f',true);for(const [x,q] of [[20,'#3bceac'],[32,'#7cc4ff'],[44,'#ff924c']])ell(x,46,2.6,3,q,.7)}],
clock3:[3,()=>{ell(32,28,13,13,'#fff6e4');for(let i=0;i<12;i++)line([32+cos(i*PI/6)*10,28+sin(i*PI/6)*10,32+cos(i*PI/6)*11.6,28+sin(i*PI/6)*11.6],INK,1);line([32,28,32,20],INK,1.4);line([32,28,38,31],INK,1.4);ell(32,28,1.4,1.4,'#e8485c',.7)}],
married:[4,()=>{rr(6,22,52,20,7,'#fffaf0');text('JUST',32,28.4,7,'#ff6f91');text('MARRIED',32,36,7,'#ff6f91')}],
window4:[4,()=>{rr(16,17,32,36,16,'#ffd76a');rr(19,20,26,32,13,'#bfe9ff',.8);line([32,20,32,52],'#ffd76a',1.8);line([19,36,45,36],'#ffd76a',1.8);heart(32,30,4,'#ff8ab5',.8)}]
};
const HALL=()=>{box(0,0,64,64,'#fff0cf');for(let x=0;x<64;x+=16)box(x,0,8,57,'#ffe6b4');box(0,56.6,64,7.4,'#e0a83e');line([0,56.6,64,56.6],INK,.7)};
const ARROW=()=>{HALL();rr(9,16,46,20,4,'#fff6e4');text('MORE PEOPLE',32,23,5.4,INK);path(['M',18,29,'L',40,29,'L',40,26.6,'L',47,30.4,'L',40,34,'L',40,31.6,'L',18,31.6,'Z'],'#8fdc4f',.8)};
const BIG=()=>{box(0,0,64,64,'#ffb27a');box(0,0,64,5,'#ffd76a');line([0,5,64,5],INK,.7);for(const x of [3,35]){rr(x,8,26,24,5,'#ffc596',.8);ell(x+13,20,7,7,'#a9e2ff',.8);rr(x,36,26,24,4,'#ffc596',.8)}line([32,5,32,64],INK,1);for(const x of [29,35])ell(x,35,1.9,1.9,'#ffd76a',.7)};
const DOORC=['#5fb8b0','#ff8a5c','#7cc4ff','','#c98a5a'];
function door(i,open){
  WALL[i]();if(i===3){rr(11,7,42,60,4,'#c9a15a',.9);rr(14,12,36,56,1,'#4a2f55',.8);c.save();c.beginPath();c.rect(14,12,36,56);c.clip();if(open){const g=c.createLinearGradient(0,12,0,64);g.addColorStop(0,'#7a5688');g.addColorStop(1,'#ffdf9a');box(14,12,36,56,g)}for(const e of [-1,1]){const x=32+(e<0?-18:0)+(open?e*15:0);rr(x,11,18,58,.5,'#d5dee8',.9);line([x+5,18,x+5,58],'#fff',1.6)}c.restore();rr(24,8,16,4,1.4,'#fff6e4',.6);path(['M',28,11.2,'L',30,8.8,'L',32,11.2,'Z'],'#ff7aa2',0);return}
  rr(11,7,42,60,4,'#fff3d6',.9);if(open){const g=c.createLinearGradient(0,10,0,64);g.addColorStop(0,'#7a5688');g.addColorStop(1,'#ffdf9a');rr(14.6,10.6,34.8,58,2,g,.8);path(['M',14.6,10.6,'L',21,14,'L',21,64,'L',14.6,64,'Z'],DOORC[i],.8)}
  else{rr(14.6,10.6,34.8,58,2,DOORC[i],.8);rr(20,16,24,17,2,'rgba(255,255,255,.3)',.6);rr(20,39,24,21,2,'rgba(255,255,255,.16)',.6);ell(45,38,1.9,1.9,'#ffd76a',.8)}
}
const check=(a,b)=>()=>{box(0,0,64,64,a);box(0,0,32,32,b);box(32,32,32,32,b);for(const q of [0,32]){line([q,0,q,64],T.dark(b,.12),.5);line([0,q,64,q],T.dark(b,.12),.5)}};
const FLOOR=[check('#fbeccb','#f2dcae'),check('#e4f2dc','#c9e4c4'),check('#ffe3ee','#ffcbdd'),check('#f3e9dc','#dccdb8'),
()=>{for(let j=0;j<8;j++){box(0,j*8,64,8,['#f0d3a6','#eccb98','#f3d9b0'][j%3]);line([0,j*8,64,j*8],'#d3aa70',.6);const x=(j*23)%64;line([x,j*8,x,j*8+8],'#d3aa70',.6)}},
()=>{box(0,0,64,64,'#f0d3a6');box(0,9,64,46,'#ff9f8c');line([0,12,64,12],'#ffe0bd',2);line([0,52,64,52],'#ffe0bd',2)}];
/* the rug in the middle of each room: one picture across 3 × 3 squares */
const RUGC=[['#ff9f8c','#ffe0bd'],null,['#7cd6c4','#fff1b8'],['#c94f6d','#f7d9a6'],['#d64868','#ff9dba']];
const RUG=i=>{for(let y=0;y<3;y++)for(let x=0;x<3;x++){c.save();c.translate(x*64,y*64);FLOOR[i]();c.restore()}const q=RUGC[i];if(q){const [a,b]=q;ell(96,96,92,74,a,1.4);ell(96,96,80,62,b,1);ell(96,96,56,42,a,.9);for(let k=0;k<44;k++){const w=k/44*TAU;line([96+cos(w)*92,96+sin(w)*74,96+cos(w)*95.5,96+sin(w)*77.5],a,1.6)}if(i===4)heart(96,98,24,b,1)}};
const lamp=(x,y)=>{rr(x-13,y-7,26,14,3,'#fffdf2',.6);rr(x-10,y-4.4,20,8.8,2,'#fff3b0',.4)};
const CEIL=[()=>{box(0,0,64,64,'#f4fbf8');for(const q of [0,32]){line([q,0,q,64],'#c9ddd8',.9);line([0,q,64,q],'#c9ddd8',.9)}lamp(16,16)},
()=>{box(0,0,64,64,'#fff4d8');for(const q of [0,32]){line([q,0,q,64],'#ecd8a4',.9);line([0,q,64,q],'#ecd8a4',.9)}lamp(48,16)},
()=>{box(0,0,64,64,'#cfc3fb');const C=['#ff8ab5','#ffd23f','#7cd6c4','#7cc4ff'];for(let i=0;i<4;i++)line([0,i*16+4,16,i*16+12,32,i*16+4].concat(),C[i],2.4),line([32,i*16+4,48,i*16-4,64,i*16+4],C[i],2.4)},
()=>{box(0,0,64,64,'#eef3fb');rr(5,5,54,54,6,'#dbe6f6',.5);ell(32,32,12,12,'#fff3b0',.6)},
()=>{box(0,0,64,64,'#fff0f6');rr(5,5,54,54,10,'#ffe3ee',.4);heart(32,33,10,'#ffc2d8',.5)},
()=>{box(0,0,64,64,'#fff6e2')}];
/* where Classic's things stand: [id, x, y, size (floor squares per unit), how wide it blocks, height it hangs at] */
const PLACE=[
  [['tank',.75,1.1,.0155,.42],['teeth',4.5,2.6,.0155,.6],['mascot',8.3,1.1,.0135,.35],['plant',.75,6.3,.0155,.35],['gum',8.3,6.3,.0145,.35],['chair0',.5,2.5,.0155,.3],['chair1',.5,5.1,.0155,.3],['chair2',8.5,2.3,.0155,.3]],
  [['jello',2.5,2.3,.0135,.65],['milk',6.4,2.3,.0135,.65],['meatball',2.5,5.4,.0135,.65],['raccoon',8.4,.8,.0145,.35]],
  [['cake',4.5,2.6,.0145,.6],['pinata',2.4,3.2,.0085,0,.47],['disco',6.4,3.6,.0085,0,.47],['balloons',.8,1,.0142,.3],['present',8.1,6.2,.0145,.4],['dog',1.1,6,.0135,.3]],
  [['bell',1.1,1,.0145,.55],['luggage',8.2,1,.0135,.4],['sofa',4.5,5.5,.0145,.7],['vac',1.3,6,.0145,.2]],
  [['swan',.9,1.1,.014,.4],['doves',8.2,1.1,.0135,.3],['cake',4.5,2.6,.0098,.5],['punch',.9,6.1,.0145,.45],['music',8.1,6.1,.014,.45]]
];
/* Classic's wall pieces go on real walls: [id, square along the wall, 'n' or 's'] */
const HANG=[[['clock',4,'n']],[['lady',4,'n'],['menu',1,'s']],[],[['portrait',4,'n'],['lift',2,'s']],[['cupid',4,'n']]];
const PICS=[[['window0',2,'s'],['brush',6,'s']],[['window1',7,'s'],['rules',0,'n']],[['poster',4,'n'],['poster',4,'s']],[['clock3',6,'s'],['clock3',8,'n']],[['married',1,'s'],['window4',7,'s'],['window4',0,'n'],['window4',8,'n']]];
const SPOTS=[[[2.3,2],[6.7,2],[2.6,5.2],[6.4,5.2],[4.5,4.2]],[[4.4,1.6],[7.6,3.6],[4.4,3.9],[6.5,5.6],[1.2,3.9]],[[2.4,1.8],[6.8,1.9],[2.6,5],[6.4,5.2],[4.5,4.3]],[[2.6,2.2],[6.4,2.2],[2.2,4.4],[7,4.4],[4.5,3.3]],[[2.5,2],[6.5,2],[2.6,5.2],[6.4,5.2],[4.5,4.3]]];
const setCtx=(ctx,lw)=>{c=ctx;TR.setCtx(ctx);T.use(ctx,lw||.8)};
return {WALL,DECOR,HALL,ARROW,BIG,door,FLOOR,RUG,CEIL,PLACE,HANG,PICS,SPOTS,setCtx};
};
