'use strict';
/* Lysø – grafik: terræn med bløde kyster, skygger, vand, tåge, skyer og figurer. */
const TP=48,CH=16; // pixels pr. felt i forudtegnet terræn, felter pr. bid
const Q=16;        // prøver pr. felt til de bløde overgange
const CLS={0:0,4:0,10:0,5:1,1:2,2:3,12:3,8:3,7:3,3:4,9:4,11:4,6:5};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const PAL={sea:hex('#1d5c88'),shal:hex('#3aa6c2'),lake:hex('#3f9fc8'),river:hex('#4fb0dc'),wet:hex('#655a52'),sand:hex('#47423f'),
 grass:hex('#86ba5a'),grass2:hex('#73a94d'),forest:hex('#55893f'),forest2:hex('#4a7b37'),snow:hex('#eef4f8'),snow2:hex('#d9e6ef'),
 basalt:hex('#3a3638'),moss:hex('#6f8e4e'),lava:hex('#2c282c'),ice:hex('#bfe4f4'),ice2:hex('#9fd3ea'),cliff:hex('#6e6863'),crater:hex('#7a2c16')};
const mix=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k);
function tcol(t,x,y,n){const k=clamp((n-.3)/.4,0,1);
 switch(t){case T.GRASS:return mix(PAL.grass2,PAL.grass,k);case T.FOREST:return mix(PAL.forest2,PAL.forest,k);case T.SNOW:return mix(PAL.snow2,PAL.snow,k);
  case T.BASALT:return mix(PAL.basalt,PAL.moss,clamp((n-.55)/.15,0,1));case T.LAVA:return PAL.lava;case T.ICE:return mix(PAL.ice2,PAL.ice,k);case T.CLIFF:return PAL.cliff;
  case T.CRATER:return PAL.crater;case T.SAND:return PAL.sand;case T.TIDAL:return PAL.wet;case T.LAKE:return PAL.lake;case T.RIVER:return PAL.river;default:return PAL.sea;}}
const chunks=[];
function buildTerrain(){
 const SW=W*Q,SH=H*Q,img=new ImageData(SW,SH),px=img.data;
 const tv=(x,y)=>{x=clamp(x,0,W-1);y=clamp(y,0,H-1);return CLS[ter[I(x,y)]];};
 const ev=(x,y)=>{x=clamp(x,0,W-1);y=clamp(y,0,H-1);return elev[I(x,y)];};
 for(let sy=0;sy<SH;sy++)for(let sx=0;sx<SW;sx++){
  const u=(sx+.5)/Q-.5,v=(sy+.5)/Q-.5,x0=Math.floor(u),y0=Math.floor(v),fx=u-x0,fy=v-y0;
  const w=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy],nb=[[x0,y0],[x0+1,y0],[x0,y0+1],[x0+1,y0+1]];
  let b=0,e=0;for(let k=0;k<4;k++){b+=w[k]*tv(nb[k][0],nb[k][1]);e+=w[k]*ev(nb[k][0],nb[k][1]);}
  const nz=vnoise(u,v,.55,21)-.5,cls=clamp(Math.round(b+nz*.55),0,5);
  // farven tages fra det nabofelt, der passer bedst til den beregnede klasse
  let best=-1,bw=-1;for(let k=0;k<4;k++){const [nx,ny]=nb[k];const c=tv(nx,ny);if(c===cls&&w[k]>bw){bw=w[k];best=k;}}
  let t;if(best>=0){const [nx,ny]=nb[best];t=ter[I(clamp(nx,0,W-1),clamp(ny,0,H-1))];}
  else t=cls===0?T.SEA:cls===1?T.TIDAL:cls===2?T.SAND:cls===3?T.GRASS:cls===4?T.CLIFF:T.CRATER;
  const tx=clamp(Math.floor(u+.5),0,W-1),ty=clamp(Math.floor(v+.5),0,H-1);
  const n=vnoise(u,v,1.6,5);let c=tcol(t,tx,ty,n);
  if(cls===3){let ws=0,acc=[0,0,0];for(let k=0;k<4;k++){const [nx,ny]=nb[k];if(tv(nx,ny)!==3)continue;const tt=ter[I(clamp(nx,0,W-1),clamp(ny,0,H-1))];const cc=tcol(tt,0,0,n);const ww=w[k]*w[k];ws+=ww;acc=acc.map((q,i)=>q+cc[i]*ww);}if(ws>0)c=acc.map(q=>q/ws);}
  if(t===T.SEA){const k=clamp(b*1.6,0,1);c=c.map((q,i)=>q+(PAL.shal[i]-q)*k*k);}
  if(t===T.LAKE||t===T.RIVER){const k=clamp(b*1.4,0,1);c=c.map((q,i)=>q+(PAL.shal[i]+20-q)*k*.6);}
  // skygge ud fra højden (lys fra nordvest)
  const sh=(ev(Math.round(u-.6),Math.round(v-.6))-ev(Math.round(u+.6),Math.round(v+.6)));
  const lit=1+clamp(sh*.09,-.18,.2)+nz*.07+(WATER.has(t)?0:(vnoise(u,v,.25,8)-.5)*.06);
  let r=c[0]*lit,g=c[1]*lit,bb=c[2]*lit;
  if(t===T.LAVA){const vein=Math.abs(vnoise(u,v,1.1,33)-.5);if(vein<.022){r=230;g=110;bb=40;}}
  if(t===T.CRATER){const rr=Math.hypot(u+.5-VO.x,v+.5-VO.y);const k=clamp(1-rr/2.2,0,1);r+=200*k;g+=110*k;bb+=20*k;}
  if(t===T.ICE&&Math.abs(vnoise(u,v,.5,44)-.5)<.018){r=150;g=200;bb=225;}
  // skumkant ved kysten
  if(cls===0&&b>.42&&b<.62&&t===T.SEA){r=r*.4+255*.6;g=g*.4+255*.6;bb=bb*.4+255*.6;}
  const o=(sy*SW+sx)*4;px[o]=clamp(r,0,255);px[o+1]=clamp(g,0,255);px[o+2]=clamp(bb,0,255);px[o+3]=255;
 }
 const small=document.createElement('canvas');small.width=SW;small.height=SH;small.getContext('2d').putImageData(img,0,0);
 for(let cy=0;cy<H;cy+=CH)for(let cx=0;cx<W;cx+=CH){
  const c=document.createElement('canvas');c.width=CH*TP;c.height=CH*TP;const g=c.getContext('2d');
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(small,cx*Q,cy*Q,CH*Q,CH*Q,0,0,CH*TP,CH*TP);
  for(let y=cy;y<Math.min(H,cy+CH);y++)for(let x=cx;x<Math.min(W,cx+CH);x++)detail(g,x,y,(x-cx)*TP,(y-cy)*TP);
  chunks.push({cx,cy,c});
 }
}
function detail(g,x,y,px,py){
 const t=ter[I(x,y)];
 for(let k=0;k<7;k++){const a=hash(x,y,20+k),b=hash(x,y,40+k),X=px+a*42+3,Y=py+b*42+3;
  if((t===T.GRASS||t===T.FOREST)&&k<5){g.strokeStyle=k%2?'rgba(40,80,30,.35)':'rgba(190,230,140,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(X-3,Y+4);g.lineTo(X-1,Y-2);g.moveTo(X,Y+4);g.lineTo(X+1,Y-4);g.moveTo(X+3,Y+4);g.lineTo(X+3,Y-1);g.stroke();}
  if(t===T.GRASS&&k===5&&a>.7){g.fillStyle=b>.5?'#fff6c9':'#f3d34a';for(let j=0;j<3;j++){g.beginPath();g.arc(X+j*4,Y+(j%2)*3,1.8,0,7);g.fill();}}
  if(t===T.SAND&&k<4){g.fillStyle=k%2?'rgba(255,255,255,.10)':'rgba(0,0,0,.18)';g.beginPath();g.arc(X,Y,1.5+a,0,7);g.fill();}
  if(t===T.BASALT&&k<3){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(X,Y);g.lineTo(X+8*a,Y+6*b);g.lineTo(X+12*b,Y+2);g.stroke();}
  if(t===T.SNOW&&k<3){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(X,Y,2,2);}
  if(t===T.CLIFF&&k<3){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(X,Y);g.lineTo(X+10,Y+2);g.lineTo(X+4,Y+9);g.fill();}
 }
}
/* tåge over områder, der ikke er udforsket */
let fogChunks=[];
function buildFog(open){
 fogChunks=[];
 for(let cy=0;cy<H;cy+=CH)for(let cx=0;cx<W;cx+=CH){
  let any=false;for(let y=cy;y<Math.min(H,cy+CH);y++)for(let x=cx;x<Math.min(W,cx+CH);x++)if(fogged(x,y,open))any=true;
  if(!any)continue;const c=document.createElement('canvas');c.width=CH*TP;c.height=CH*TP;const g=c.getContext('2d');
  for(let y=cy-1;y<Math.min(H,cy+CH+1);y++)for(let x=cx-1;x<Math.min(W,cx+CH+1);x++){if(!inMap(x,y)||!fogged(x,y,open))continue;
   for(let k=0;k<3;k++){const X=(x-cx)*TP+hash(x,y,60+k)*TP,Y=(y-cy)*TP+hash(x,y,70+k)*TP,R=TP*(.9+hash(x,y,80+k)*.6);
    const gr=g.createRadialGradient(X,Y,R*.2,X,Y,R);gr.addColorStop(0,'rgba(236,242,246,.96)');gr.addColorStop(1,'rgba(236,242,246,0)');g.fillStyle=gr;g.beginPath();g.arc(X,Y,R,0,7);g.fill();}}
  fogChunks.push({cx,cy,c});
 }
}
function fogged(x,y,open){return !open.includes(reg[I(x,y)]);}

/* figurer, tegnet i et 48x48-koordinatsystem pr. felt */
const OUT='rgba(25,35,40,.55)';
function shadow(c,x,y,rx,ry){c.fillStyle='rgba(10,30,20,.25)';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();}
function blob(c,x,y,r,col,hi){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r);g.addColorStop(0,hi);g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
const sprites=new Map();
function sprite(key,w,h,ox,oy,fn){let s=sprites.get(key);if(!s){const c=document.createElement('canvas');const sc=2;c.width=w*sc;c.height=h*sc;const g=c.getContext('2d');g.scale(sc,sc);g.translate(ox,oy);fn(g);s={c,w,h,ox,oy};sprites.set(key,s);}return s;}
function drawSprite(c,s,sway){c.save();if(sway){c.translate(24,40);c.transform(1,0,sway,1,0,0);c.translate(-24,-40);}c.drawImage(s.c,-s.ox,-s.oy,s.w,s.h);c.restore();}
function treeSprite(v,kind){return sprite('tree'+kind+(v>.5?1:0),72,96,12,52,c=>{
 shadow(c,26,40,18,6);
 if(kind==='pine'||v>.5){c.fillStyle='#5b3b22';c.fillRect(21,24,6,17);
  const layers=[[-30,'#24573a','#3c8456'],[-16,'#2b6442','#4a9a62'],[-2,'#317049','#57a96d']];
  layers.forEach(([y,a,b],i)=>{const g=c.createLinearGradient(6,y,42,y);g.addColorStop(0,b);g.addColorStop(1,a);c.fillStyle=g;c.beginPath();c.moveTo(24,y-14+i*2);c.lineTo(44-i,y+22);c.quadraticCurveTo(24,y+28,4+i,y+22);c.closePath();c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke();});
  if(kind==='pine'){c.fillStyle='rgba(255,255,255,.9)';[[-38,0],[-24,1],[-10,2]].forEach(([y])=>{c.beginPath();c.moveTo(24,y-6);c.lineTo(30,y+4);c.lineTo(18,y+4);c.fill();});}}
 else{c.fillStyle='#efebe2';c.fillRect(21,8,6,33);c.fillStyle='#2b2b2b';[14,22,31].forEach(y=>c.fillRect(21,y,4,2));
  blob(c,24,-2,17,'#4f9440','#8fcf6a');blob(c,13,6,11,'#4a8a3c','#86c862');blob(c,35,5,11,'#4a8a3c','#86c862');blob(c,24,-12,11,'#5aa048','#a4dc7c');
  c.strokeStyle='rgba(30,60,25,.35)';c.lineWidth=1;c.beginPath();c.arc(24,-2,17,0,7);c.stroke();}
});}
function stumpSprite(){return sprite('stump',48,48,0,0,c=>{shadow(c,24,38,12,4);c.fillStyle='#6b4423';c.beginPath();c.ellipse(24,34,9,6,0,0,7);c.fill();c.fillStyle='#d9a86a';c.beginPath();c.ellipse(24,31,8,4,0,0,7);c.fill();c.strokeStyle='#a87443';c.beginPath();c.ellipse(24,31,4,2,0,0,7);c.stroke();});}
function rockSprite(v){return sprite('rock'+(v>.5?1:0),56,56,4,8,c=>{shadow(c,24,40,18,6);
 const g=c.createLinearGradient(10,10,38,42);g.addColorStop(0,'#b7bcc2');g.addColorStop(1,'#646a71');c.fillStyle=g;c.strokeStyle=OUT;c.lineWidth=1.5;c.beginPath();
 if(v>.5){c.moveTo(6,38);c.lineTo(9,22);c.lineTo(20,11);c.lineTo(34,13);c.lineTo(43,28);c.lineTo(38,41);c.lineTo(18,43);}else{c.moveTo(8,40);c.lineTo(12,26);c.lineTo(26,17);c.lineTo(40,24);c.lineTo(42,38);c.lineTo(26,44);}
 c.closePath();c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(12,24);c.lineTo(21,14);c.lineTo(30,15);c.lineTo(22,22);c.closePath();c.fill();
 c.strokeStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(24,24);c.lineTo(28,36);c.stroke();});}
function bushSprite(full){return sprite('bush'+full,56,56,4,8,c=>{shadow(c,24,40,17,5);blob(c,15,29,11,'#2c6e36','#5cab5a');blob(c,33,29,11,'#2c6e36','#5cab5a');blob(c,24,21,13,'#327a3c','#6cbd66');
 if(full){[[14,25],[22,15],[31,23],[26,31],[17,33],[35,31],[28,18]].forEach(([x,y])=>{blob(c,x,y,3.4,'#b51f45','#ff7896');});}});}
function shellSprite(){return sprite('shell',48,48,0,0,c=>{c.fillStyle='#f8e1d6';c.strokeStyle='#c4917f';c.lineWidth=1.3;c.beginPath();c.moveTo(24,35);c.arc(24,31,9,Math.PI*1.05,Math.PI*1.95);c.closePath();c.fill();c.stroke();
 c.beginPath();c.moveTo(24,35);c.lineTo(18,24);c.moveTo(24,35);c.lineTo(24,22);c.moveTo(24,35);c.lineTo(30,24);c.stroke();});}
function drawPerson(c,col,hat,face,walk,bob,extra){
 shadow(c,24,43,12,4);const l=Math.sin(walk)*4,a=Math.sin(walk)*.5;
 c.strokeStyle=OUT;c.lineWidth=1.4;
 c.fillStyle='#2b3a42';c.beginPath();c.roundRect(17,31+bob,6,12+l*.4,2);c.fill();c.stroke();c.beginPath();c.roundRect(25,31+bob,6,12-l*.4,2);c.fill();c.stroke();
 c.fillStyle='#3b2a20';c.fillRect(16,41+bob+l*.4,8,3);c.fillRect(24,41+bob-l*.4,8,3);
 if(extra!=='nobag'){c.fillStyle='#7a5a3a';c.beginPath();c.roundRect(face>0?10:28,19+bob,10,13,3);c.fill();c.stroke();}
 const g=c.createLinearGradient(13,16,35,36);g.addColorStop(0,col);g.addColorStop(1,shade(col,-.25));c.fillStyle=g;c.beginPath();c.roundRect(13,16+bob,22,19,8);c.fill();c.stroke();
 c.save();c.translate(14,20+bob);c.rotate(a);c.fillStyle=shade(col,-.1);c.beginPath();c.roundRect(-3,0,6,13,3);c.fill();c.stroke();c.restore();
 c.save();c.translate(34,20+bob);c.rotate(-a);c.fillStyle=shade(col,-.1);c.beginPath();c.roundRect(-3,0,6,13,3);c.fill();c.stroke();c.restore();
 c.fillStyle='#f1c9a5';c.beginPath();c.arc(24,10+bob,9.5,0,7);c.fill();c.stroke();
 c.fillStyle='rgba(230,120,110,.45)';c.beginPath();c.arc(24+face*5-1,13+bob,2.2,0,7);c.fill();
 c.fillStyle='#1f2a2e';c.beginPath();c.arc(24+face*3-2,10+bob,1.6,0,7);c.arc(24+face*3+3,10+bob,1.6,0,7);c.fill();
 c.fillStyle=hat;c.beginPath();c.arc(24,6+bob,9.8,Math.PI,0);c.fill();c.stroke();c.fillRect(13+(face>0?2:-4),5+bob,22,3);
}
function shade(h,k){const c=hex(h).map(v=>clamp(Math.round(v*(1+k)),0,255));return`rgb(${c})`;}
function drawGoat(c,t){shadow(c,24,41,13,4);const st=Math.sin(t)*2;c.strokeStyle=OUT;c.lineWidth=1.3;
 c.fillStyle='#dcd4c4';c.fillRect(14,31,4,10+st*.3);c.fillRect(30,31,4,10-st*.3);
 blob(c,24,28,13,'#e9e3d6','#ffffff');c.beginPath();c.ellipse(24,28,13,8,0,0,7);c.stroke();
 c.fillStyle='#f4f1ea';c.beginPath();c.ellipse(37,20,6.5,5.5,0,0,7);c.fill();c.stroke();c.strokeStyle='#7a6a53';c.lineWidth=2.2;c.beginPath();c.moveTo(36,15);c.quadraticCurveTo(31,7,27,12);c.stroke();
 c.fillStyle='#1f2a2e';c.beginPath();c.arc(39,19,1.3,0,7);c.fill();c.fillStyle='#b9ae9a';c.beginPath();c.moveTo(41,24);c.lineTo(40,29);c.lineTo(38,24);c.fill();}
function drawPip(c,glow,t){const b=Math.sin(t*3)*3;c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(24,44,8,3,0,0,7);c.fill();
 if(glow){const g=c.createRadialGradient(24,14+b,2,24,14+b,24);g.addColorStop(0,'rgba(127,240,255,.7)');g.addColorStop(1,'rgba(127,240,255,0)');c.fillStyle=g;c.beginPath();c.arc(24,14+b,24,0,7);c.fill();}
 c.strokeStyle=OUT;c.lineWidth=1.3;const g=c.createLinearGradient(13,8,35,20);g.addColorStop(0,'#c9d3da');g.addColorStop(1,'#6f7c85');c.fillStyle=g;c.beginPath();c.ellipse(24,14+b,11,6.5,0,0,7);c.fill();c.stroke();
 c.fillStyle='#2d5fa8';c.beginPath();c.roundRect(15,4+b,18,6,1.5);c.fill();c.stroke();c.strokeStyle='#8fb6ea';c.lineWidth=.8;c.beginPath();c.moveTo(21,4+b);c.lineTo(21,10+b);c.moveTo(27,4+b);c.lineTo(27,10+b);c.stroke();
 c.fillStyle='#7ff0ff';c.beginPath();c.arc(24,15+b,3.3,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(23,14+b,1.2,0,7);c.fill();
 const sp=t*30;c.strokeStyle='rgba(60,70,80,.7)';c.lineWidth=1.6;[[9,10],[39,10]].forEach(([x,y])=>{c.beginPath();c.ellipse(x,y+b,6,1.5,0,0,7);c.stroke();});
 c.strokeStyle='#5a656c';c.lineWidth=1.5;c.beginPath();c.moveTo(14,13+b);c.lineTo(9,10+b);c.moveTo(34,13+b);c.lineTo(39,10+b);c.stroke();}

/* skyer, fugle og partikler */
const clouds=[...Array(7)].map((_,i)=>({x:hash(i,1,5)*W,y:hash(i,2,5)*H,s:2+hash(i,3,5)*3,v:.15+hash(i,4,5)*.2}));
const birds=[...Array(5)].map((_,i)=>({x:hash(i,5,5)*W,y:hash(i,6,5)*H,v:.8+hash(i,7,5)*.6,p:hash(i,8,5)*6}));
let parts=[];
function burst(x,y,col,n,up){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*2.4,vy:-(up||1)*(1+Math.random()*2),t:0,d:.6+Math.random()*.5,col,r:2+Math.random()*2.5});}
