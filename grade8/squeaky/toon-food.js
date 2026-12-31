/* Squeaky Cheeks, cartoon version: notorious foods. Right answers in a row bring gassier and gassier food.
   3 in a row, 5, 7 and 10, then the count starts over with a new menu. pips = extra gas squares, beans = extra beans. */
window.ToonFood=function(T){
const {INK,ell,rr,path,line}=T;
const stink=(x,y)=>{for(let i=-1;i<2;i++)line([x+i*5,y,x+i*5+3,y-4,x+i*5,y-8],'#7fb83e',1.5)};
const D={
broccoli(){path(['M',-4,12,'L',-3,-1,'L',3,-1,'L',4,12,'Q',0,14,-4,12,'Z'],'#a6d96a');for(const [x,y,r] of [[-7,-3,6],[7,-3,6],[-3,-9,6],[4,-9,6],[0,-3,6]])ell(x,y,r,r,'#4fae55');for(const [x,y] of [[-8,-5],[-3,-11],[5,-10],[1,-5]])ell(x,y,1.5,1.2,'#86d47c',0)},
egg(){ell(0,2,9,11,'#fff8ea');ell(1,4,5.4,5.4,'#ffc83d',1);ell(-3.6,-4,1.8,2.6,'#fff',0,.4);stink(0,-11)},
cabbage(){ell(0,1,13,12,'#8fd66a');path(['M',-13,2,'C',-15,-9,-4,-13,1,-9,'C',-5,-4,-6,5,-2,13,'C',-8,13,-12,9,-13,2,'Z'],'#b6ea8c');path(['M',13,2,'C',15,-9,6,-13,1,-9,'C',6,-4,7,5,3,13,'C',9,13,12,9,13,2,'Z'],'#a5e07c');line([1,-8,-1,2,1,12],'#fff',1.4);line([-10,-2,-7,1,-6,6],'#fff',1);line([10,-2,8,1,7,6],'#fff',1)},
chili(){path(['M',-13,0,'L',13,0,'Q',12,13,0,13,'Q',-12,13,-13,0,'Z'],'#4c9be8');ell(0,0,13.4,4.4,'#fff6e4');ell(0,0,11,3.2,'#c23b22',1);for(const [x,y] of [[-6,0],[-1,1],[4,-1],[7,.6]])ell(x,y,1.8,1.2,'#7a2a18',.6);path(['M',2,-1,'C',2,-9,10,-9,13,-13,'C',14,-6,9,-1,5,0,'Z'],'#e8485c',1.1);line([13,-13,15,-15],'#3fa463',2);stink(-4,-5)},
onion(){path(['M',0,-13,'C',2,-8,12,-6,12,3,'C',12,11,5,13,0,13,'C',-5,13,-12,11,-12,3,'C',-12,-6,-2,-8,0,-13,'Z'],'#d9a0e0');line([-1,-9,-7,1,-2,12],'#a86bb5',1.2);line([1,-9,7,1,2,12],'#a86bb5',1.2);line([0,-12,1,-16],'#8fd05a',2.4)},
cheese(){path(['M',-13,4,'L',9,-9,'Q',14,-3,13,4,'L',13,12,'L',-13,12,'Z'],'#ffd04a');line([-13,4,13,4],INK,1.2);ell(-5,8,2,1.8,'#e8a92c',.9);ell(5,8.4,2.4,2,'#e8a92c',.9);ell(6,-1,2,1.6,'#e8a92c',.9);stink(-2,-6)},
sprouts(){for(const [x,y,r] of [[-7,5,6.6],[7,5,6.6],[0,-4,7]]){ell(x,y,r,r,'#7fcf5a');path(['M',x-r*.7,y-r*.5,'Q',x,y,x-r*.2,y+r*.95],null,1);path(['M',x+r*.7,y-r*.5,'Q',x+r*.1,y,x+r*.3,y+r*.9],null,1);ell(x-r*.3,y-r*.55,r*.24,r*.16,'#c4f0a4',0)}},
burrito(){c2(()=>{rr(-7,-13,14,25,6,'#f3d29a');path(['M',-7.6,1,'L',7.6,-3,'L',7.6,10,'Q',0,15,-7.6,10,'Z'],'#d9e2ec');for(const [x,y,k] of [[-3,-11,'#7a2a18'],[1,-12,'#8fd05a'],[4,-10,'#e8485c'],[0,-9.6,'#ffc83d']])ell(x,y,1.9,1.6,k,.7)});stink(8,-10)}
};
let ctx=null;const c2=f=>{ctx.save();ctx.rotate(.35);f();ctx.restore()};
const MENU=[[['broccoli','Broccoli'],['egg','Boiled egg'],['cabbage','Cabbage'],['chili','Chili']],[['onion','Raw onion'],['cheese','Stinky cheese'],['sprouts','Brussels sprouts'],['burrito','Bean burrito']]];
const AT=[3,5,7,10],PIPS=[1,2,3,5],BEANS=[1,2,3,5];
const item=(menu,i)=>({k:MENU[menu%2][i][0],name:MENU[menu%2][i][1],at:AT[i],pips:PIPS[i],beans:BEANS[i]});
const pics={};
const F={draw(c,k){ctx=c;T.use(c,1.6);D[k]()},
  at(streak){if(!streak)return null;const r=(streak-1)%10+1,i=AT.indexOf(r);return i<0?null:item(Math.floor((streak-1)/10),i)},
  pic(k){if(!pics[k]){const q=document.createElement('canvas');q.width=q.height=96;const x=q.getContext('2d');x.translate(48,52);x.scale(2.7,2.7);F.draw(x,k);pics[k]=q.toDataURL()}return pics[k]},
  /* the little row in the math panel */
  row(el,streak){const m=Math.floor(streak/10),r=streak%10;el.innerHTML=[0,1,2,3].map(i=>{const f=item(m,i),next=AT.find(a=>a>r)===f.at;return `<span class="fd ${r>=f.at?'ate':next?'next':''}"><img src="${F.pic(f.k)}" alt=""><b>${r>=f.at?'✓':f.at}</b><small>${f.name}</small></span>`}).join('')},
  list:Object.keys(D)};
return F;
};
