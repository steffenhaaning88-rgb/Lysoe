'use strict';
/* Lysø – verden: kort, regioner og regler for felter.
   Klassiske scripts deler globale let/const, så filerne kan bruge hinandens navne. */
const $=s=>document.querySelector(s);
const W=72,H=56;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const I=(x,y)=>y*W+x;
const inMap=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
function hash(x,y,s){let h=(x*374761393+y*668265263+(s|0)*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise(x,y,sc,s){const fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
 const a=hash(ix,iy,s),b=hash(ix+1,iy,s),c=hash(ix,iy+1,s),d=hash(ix+1,iy+1,s);const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
 return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;}
const T={SEA:0,SAND:1,GRASS:2,LAVA:3,RIVER:4,TIDAL:5,CRATER:6,BASALT:7,SNOW:8,ICE:9,LAKE:10,CLIFF:11,FOREST:12};
const WATER=new Set([T.SEA,T.RIVER,T.LAKE]);
const ter=new Uint8Array(W*H),depth=new Float32Array(W*H),elev=new Float32Array(W*H),reg=new Uint8Array(W*H);
const GL={x:27,y:10},VO={x:56,y:12},LK={x:18.5,y:13.5};
const riverX=y=>33.5+(y-12)*.33+Math.sin(y*.4)*1.3;
const isEast=(x,y)=>y>=11&&x>Math.floor(riverX(y))+1;
function regionOf(x,y){
 if(Math.hypot(x+.5-GL.x,y+.5-GL.y)<13)return 4;
 if(x<14&&y>=29)return 5;
 if(y>=31+Math.round((vnoise(x,0,3,12)-.5)*5))return 1;
 if(isEast(x,y))return 3;
 return 2;
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=I(x,y),nx=(x+.5-36)/32,ny=(y+.5-29)/24.5;
 const d=nx*nx+ny*ny+(vnoise(x,y,5,1)-.5)*.26+(vnoise(x,y,2,9)-.5)*.06;
 const rg=Math.hypot(x+.5-GL.x,y+.5-GL.y),rv=Math.hypot(x+.5-VO.x,y+.5-VO.y);
 reg[i]=regionOf(x,y);
 let t;
 if(d>1){t=T.SEA;if(d<1.24&&y>=38&&x>=16&&x<=40){t=T.TIDAL;depth[i]=(d-1)/.24;}}
 else if(d>.84)t=(y<20&&rg>9)||(x<8&&y<30)?T.CLIFF:T.SAND;
 else t=reg[i]===2?T.FOREST:T.GRASS;
 // vulkanen
 if(rv<11.5&&d<1.08&&reg[i]===3){t=T.BASALT;if(vnoise(x,y,3,4)>.68)t=T.GRASS;}
 if(rv<5.2&&d<1.12)t=rv<1.9?T.CRATER:T.LAVA;
 // gletsjeren
 if(rg<10.5&&d<1.02){t=T.SNOW;if(rg<5.2)t=T.ICE;}
 if(Math.hypot(x+.5-LK.x,(y+.5-LK.y)*1.25)<3&&d<1)t=T.LAKE;
 // åen fra gletsjeren til havet
 if(y>=12&&d<=1.03&&t!==T.ICE&&t!==T.LAVA&&t!==T.CRATER){const sx=Math.floor(riverX(y));if(x===sx||x===sx+1)t=T.RIVER;}
 ter[i]=t;
 elev[i]=d>1?0:(1-d)*1.4+3.2*Math.exp(-(rg*rg)/70)+3*Math.exp(-(rv*rv)/30)+(t===T.CLIFF?.8:0);
}
/* faste steder (kapitel 1) */
const CAMP={x:30,y:42};
const BY=44,BX=Math.floor(riverX(44));
const POS={tent:{x:28,y:40},saw:{x:32,y:40},sign:{x:BX-1,y:43},fire0:null,
 Ingrid:{x:26.5,y:42.5},Malik:{x:34.5,y:42.5},Sora:{x:30.5,y:46.5},goats:{x:50.5,y:44.5}};
function clearArea(cx,cy,r,to){for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){if(!inMap(x,y))continue;const t=ter[I(x,y)];
 if(Math.hypot(x-cx,y-cy)<=r&&(t===T.SAND||t===T.GRASS||t===T.FOREST||t===T.CLIFF||t===T.BASALT))ter[I(x,y)]=to||T.GRASS;}}
clearArea(CAMP.x,CAMP.y,5);
const NOOBJ=[];
function genObjs(){
 const o=[],near=(x,y,p,r)=>Math.hypot(x-p.x,y-p.y)<r;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=I(x,y),t=ter[i],r=hash(x,y,7),rgn=reg[i],east=isEast(x,y),v=hash(x,y,3);
  if(near(x,y,CAMP,5.5)||near(x,y,POS.sign,2)||NOOBJ.some(q=>near(x,y,q,q.r)))continue;
  if(t===T.SAND){if(r>.955)o.push({k:'rock',x,y,st:0,u:2});continue;}
  if(t===T.BASALT){if(r>.9)o.push({k:'rock',x,y,st:0,u:2});continue;}
  if(t===T.SNOW){if(r>.93)o.push({k:'rock',x,y,st:0,u:2});else if(r<.05&&Math.hypot(x-GL.x,y-GL.y)>8)o.push({k:'pine',x,y,st:0,v});continue;}
  if(t===T.FOREST){if(r<.5)o.push({k:'tree',x,y,st:0,v});else if(r<.56)o.push({k:'bush',x,y,st:0});else if(r>.96)o.push({k:'rock',x,y,st:0,u:2});continue;}
  if(t!==T.GRASS)continue;
  if(rgn===1){
   if(!east&&y<37&&r<.34)o.push({k:'tree',x,y,st:0,v});
   else if(east&&r<.2)o.push({k:'tree',x,y,st:0,v});
   else if(east&&r<.32)o.push({k:'bush',x,y,st:0});
   else if(!east&&r<.035)o.push({k:'tree',x,y,st:0,v});
   else if(!east&&x<24&&r>.86)o.push({k:'rock',x,y,st:0,u:2});
   else if(!east&&r>.975)o.push({k:'bush',x,y,st:0});
  }else if(rgn===3){if(r<.08)o.push({k:'bush',x,y,st:0});else if(r>.9)o.push({k:'rock',x,y,st:0,u:2});}
  else if(rgn===5){if(r<.12)o.push({k:'tree',x,y,st:0,v});else if(r>.9)o.push({k:'rock',x,y,st:0,u:2});}
  else if(r<.06)o.push({k:'tree',x,y,st:0,v});
 }
 [[24,38,'bush'],[36,37,'bush'],[23,44,'bush'],[21,40,'rock'],[22,36,'rock'],[37,46,'rock'],[25,47,'rock'],[20,43,'rock']].forEach(([x,y,k])=>{
  const t=ter[I(x,y)];if((t===T.GRASS||t===T.SAND)&&!o.some(q=>q.x===x&&q.y===y))o.push(k==='rock'?{k,x,y,st:0,u:2}:{k,x,y,st:0});});
 return o;
}
