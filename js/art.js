/* Motor de pixel art del Burgo: retrato 64x64 y sprite 20x30 que camina, todo por capas. */
window.PX=(()=>{
const SKIN=["#f6d7bf","#eac09a","#d19a6e","#b07a50","#8a5a38","#5e3b26"];
const HAIRC=["#1e1714","#3b2618","#6b4426","#9a6a3a","#c9a05a","#e2cf9a","#a3402a","#7a7470","#d9d4cc"];
const EYEC=["#3b2a1e","#6a4426","#3f6b8a","#4f7a4a","#6b6f78"];
const CLOTH=["#7a2430","#9c4a2a","#b88a3a","#5e6b34","#2f5233","#3e5470","#2e2f5a","#5a3a5e","#6b6660","#2a2626","#cbbd9a"];
const LEATH=["#3a2618","#5a3a22","#7a5232","#2a2422","#8a7a64"];
const OPTS={
 fs:["Ovalada","Redonda","Cuadrada","Alargada","Corazón"],
 ey:["Normales","Grandes","Entrecerrados","Cansados","Almendrados"],
 br:["Rectas","Gruesas","Arqueadas","Fruncidas","Tristes"],
 no:["Pequeña","Recta","Aguileña","Ancha","Chata"],
 mo:["Neutral","Sonrisa","Seria","Media sonrisa","Labios gruesos"],
 ha:["Calvo","Rapado","Corto","Media melena","Largo","Coleta","Trenzas","Rizado","Tonsura"],
 be:["Sin barba","Bigote","Candado","Corta","Larga","Patillas","Perilla","De días"],
 mk:["Cicatriz en el ojo","Cicatriz en la mejilla","Pecas","Lunar","Arrugas","Parche"],
 hat:["Ninguno","Capucha","Sombrero de ala","Gorro frigio","Yelmo","Diadema","Toca","Chaperón"],
 to:["Túnica","Jubón","Armadura de cuero","Cota de malla","Hábito","Vestido"],
 ca:["Sin capa","Capa corta","Capa larga"],
 sh:["Botas","Botas altas","Zapatos","Sandalias","Puntiagudos","Descalzo"],
 ac:["Nada","Espada","Daga","Bolsa","Laúd","Libro","Bastón","Escudo"]
};
const OFICIOS=["Caballero","Juglar","Fraile","Escriba","Herrera","Mercader","Cazador","Bruja","Campesina","Trovador","Monja","Ladrón"];
const DEF={fs:0,sk:1,ey:0,ec:1,eh:0,es:0,br:0,no:1,mo:0,mh:0,ha:2,hc:1,be:0,mk:[],hat:0,to:0,tc:0,pc:9,sh:0,shc:1,ca:0,cc:5,ac:0};
const LIM={fs:5,sk:6,ey:5,ec:5,br:5,no:5,mo:5,ha:9,hc:9,be:8,hat:8,to:6,tc:11,pc:11,sh:6,shc:5,ca:3,cc:11,ac:8};
function norm(L){const o={};L=L||{};for(const k in DEF){let v=L[k];if(k==="mk"){o.mk=Array.isArray(v)?v.filter(n=>Number.isInteger(n)&&n>=0&&n<6).slice(0,6):[];continue}
 v=Number.isInteger(v)?v:DEF[k];if(LIM[k])v=Math.max(0,Math.min(LIM[k]-1,v));if(k==="eh"||k==="es"||k==="mh")v=Math.max(k==="eh"?-2:-1,Math.min(k==="eh"?2:1,v));o[k]=v}return o}
function random(){const R=n=>Math.floor(Math.random()*n),o={};for(const k in LIM)o[k]=R(LIM[k]);o.eh=R(5)-2;o.es=R(3)-1;o.mh=R(3)-1;o.mk=[0,1,2,3,4,5].filter(()=>Math.random()<.12);if(Math.random()<.5)o.be=0;if(Math.random()<.45)o.hat=0;if(Math.random()<.4)o.ac=0;return norm(o)}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function mix(a,b,t){const A=hx(a),B=hx(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")}
const dk=(c,t)=>mix(c,"#0b0806",t),lt=(c,t)=>mix(c,"#fff6e0",t);
function mk(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function painter(c){const x=c.getContext("2d");return(X,Y,W,H,col)=>{if(col===null){x.clearRect(X,Y,W||1,H||1);return}if(!col)return;x.fillStyle=col;x.fillRect(X,Y,W||1,H||1)}}
function pat(r,rows,x0,y0,map,mir){rows.forEach((row,j)=>{let s=row.padEnd(5," ");if(mir)s=[...s].reverse().join("");for(let i=0;i<s.length;i++){const c=map[s[i]];if(c)r(x0+i,y0+j,1,1,c)}})}
function outline(c,col){const x=c.getContext("2d"),w=c.width,h=c.height,d=x.getImageData(0,0,w,h),a=d.data,o=new Uint8Array(w*h);for(let i=0;i<w*h;i++)o[i]=a[i*4+3]>0?1:0;const C=hx(col);
 for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(o[i])continue;if((X>0&&o[i-1])||(X<w-1&&o[i+1])||(y>0&&o[i-w])||(y<h-1&&o[i+w])){a[i*4]=C[0];a[i*4+1]=C[1];a[i*4+2]=C[2];a[i*4+3]=255}}x.putImageData(d,0,0)}
function hash(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}

/* ---------------- retrato 64x64 ---------------- */
const pCache=new Map();
function portrait(L0){return draw(L0,false)}
function figure(L0){return draw(L0,true)}
function draw(L0,full){
 const L=norm(L0),key=(full?"F":"P")+JSON.stringify(L);if(pCache.has(key))return pCache.get(key);
 const c=full?mk(104,198):mk(64,64),pnt=painter(c),ox=full?20:0,oy=full?4:0,r=(X,Y,W,H,col)=>pnt(X+ox,Y+oy,W,H,col);
 const sk=SKIN[L.sk],sks=dk(sk,.18),skd=dk(sk,.42),hc=HAIRC[L.hc],hs=dk(hc,.32),hl=lt(hc,.28),tc=CLOTH[L.tc],cc=CLOTH[L.cc],gold="#d4a640";
 const cx=32,Y0=8,Y1=46,N=Y1-Y0,base=[12,13,12.5,11,13][L.fs];
 const hw=Y=>{if(Y<Y0||Y>Y1)return 0;const t=(Y-Y0)/N;const top=t<.26?Math.sqrt(Math.max(0,1-((.26-t)/.26)**2)):1;let ch=1;
  switch(L.fs){case 0:if(t>.62)ch=1-((t-.62)/.38)**1.6*.62;break;case 1:if(t>.55)ch=Math.max(.42,Math.sqrt(Math.max(0,1-((t-.55)/.47)**2)));break;case 2:if(t>.8)ch=1-(t-.8)/.2*.32;break;case 3:if(t>.55)ch=1-(t-.55)/.45*.58;break;case 4:if(t>.42)ch=1-((t-.42)/.58)**1.2*.75;break}
  return Math.max(2,Math.round(base*Math.max(top,.38)*ch))};
 const HM=hw(Y0+12),eyeY=27+L.eh,mY=39+L.mh,lx=cx-3-L.es-5,rx=cx+3+L.es;
 const covers=[1,4,6].includes(L.hat);
 const fillRow=(Y,x0,x1,col,shadeCol,shadeW)=>{for(let X=x0;X<=x1;X++)r(X,Y,1,1,shadeCol&&X>x1-(shadeW||2)?shadeCol:col)};
 const body=()=>{
  const pcC=CLOTH[L.pc],le=LEATH[L.shc],wood="#8a5a2b",iron="#9aa0a6",mail=(X,Y)=>(X+Y)%2?"#8d9096":"#6b6e74",T=L.to,long=T===4||T===5;
  const hw2=y=>y<56?14+(y-48)*.875:y<98?21-(y-56)/7:y<=112?15+(y-98)/7:T===0?17+(y-112)*.15:T===4?17+(y-112)*.13:T===5?17+(y-112)*.21:17;
  const ends=[128,114,112,122,182,182][T];
  // capa por detrás
  if(L.ca){const end=L.ca===2?184:126;for(let y=50;y<=end;y++){const h=Math.round(21+(y-50)*.09);for(let X=cx-h;X<cx+h;X++)r(X,y,1,1,(X-cx+40)%7===0?dk(cc,.2):X>cx+h-6?dk(cc,.25):cc)}}
  if(L.ac===4){for(let y=-15;y<=15;y++){const w=Math.round(11*Math.sqrt(1-(y/15.5)**2));r(cx+12-w,86+y,2*w,1,y>8?dk(wood,.2):wood)}for(let k=0;k<40;k++)r(cx+14+(k*.25|0),72-k,3,1,dk(wood,.35));r(cx+23,28,5,6,dk(wood,.45))}
  // piernas
  if(!long){for(let y=108;y<=180;y++){const w=Math.round(9-(y-108)*.03);for(let k=0;k<w;k++){r(cx-2-w+k,y,1,1,k===0?lt(pcC,.1):pcC);r(cx+2+k,y,1,1,k>=w-2?dk(pcC,.3):dk(pcC,.1))}}r(cx-10,142,7,1,dk(pcC,.3));r(cx+3,142,7,1,dk(pcC,.35))}
  // calzado
  const foot=(x0,dir)=>{const S=L.sh,col=S===3||S===5?sk:le,sh=dk(col,.35),top=S===1?132:S===0?160:179;
   for(let y=top;y<=186;y++){let x1=x0,x2=x0+10;if(y>=182){if(dir<0)x1-=2;else x2+=2}if(S===4&&y>=183){if(dir<0)x1-=6-(y-183);else x2+=6-(y-183)}
    for(let X=x1;X<x2;X++){let cc2=X>=x2-2?sh:col;if(S===1&&y<137)cc2=lt(le,.15);if(S===3&&(y===181||y===184))cc2=le;if(S===5&&y===186&&(X%2))cc2=dk(sk,.3);r(X,y,1,1,cc2)}}
   if(S!==5)r(x0-(dir<0?(S===4?6:2):0),186,12+(S===4?6:2),1,"#1a120e")};
  foot(cx-12,-1);foot(cx+2,1);
  // torso y faldas
  if(T===2)for(let y=106;y<=124;y++){const h=Math.round(17+(y-106)*.1);for(let X=cx-h;X<cx+h;X++)r(X,y,1,1,X>cx+h-4?dk(tc,.25):tc)}
  if(T===1)for(let y=108;y<=118;y++){const h=18;for(let X=cx-h;X<cx+h;X++)r(X,y,1,1,X>cx+h-4?dk(tc,.25):tc)}
  for(let y=48;y<=ends;y++){const h=Math.round(hw2(y));for(let X=cx-h;X<cx+h;X++){let col=T===3?mail(X,y):T===2?LEATH[1]:tc;
   if(X>cx+h-5)col=dk(col,.25);else if(X<cx-h+2)col=lt(col,.08);if(y>112&&(T===4||T===5||T===0)&&(X-cx+60)%6===0)col=dk(col,.15);if(T===1&&(X+y)%6===0)col=dk(col,.12);if(y>=ends-1)col=dk(col,.4);r(X,y,1,1,col)}}
  if(T===1)for(let y=56;y<=108;y+=5)r(cx-1,y,2,2,gold);
  if(T===2){for(const yy of[64,76,88])for(let X=cx-14;X<cx+14;X+=5)r(X,yy,1,1,gold);for(const s2 of[-1,1])for(let y=48;y<=60;y++){const w=Math.round(9-Math.abs(y-54)*.6);const x0=s2<0?cx-22:cx+22-w;r(x0,y,w,1,dk(LEATH[1],.3))}}
  if(T===3){for(let y=54;y<=132;y++){const h=11;for(let X=cx-h;X<cx+h;X++)r(X,y,1,1,X===cx-h||X===cx+h-1||y===132?gold:X>cx+h-4?dk(tc,.25):tc)}r(cx-1,64,2,16,lt(tc,.45));r(cx-6,69,12,2,lt(tc,.45))}
  if(T===4){r(cx-16,99,32,3,"#c9b37a");for(let y=102;y<=126;y++)r(cx-3,y,2,1,y%6===0?dk("#c9b37a",.3):"#c9b37a")}
  if(T===5){r(cx-15,97,30,2,gold)}
  if(!long&&T!==3){r(cx-16,98,32,4,LEATH[0]);r(cx-3,97,6,6,gold);r(cx-1,99,2,2,LEATH[0])}
  if(T===3){r(cx-12,100,24,3,LEATH[0]);r(cx-2,99,4,5,gold)}
  // espada (detrás del brazo)
  if(L.ac===1){r(cx-19,84,3,2,gold);r(cx-19,86,3,11,LEATH[0]);r(cx-24,97,13,2,gold);for(let k=0;k<64;k++){const X=Math.round(cx-19-k*.12);r(X,99+k,4,1,k>59?gold:(k%9===0?dk(LEATH[0],.3):LEATH[0]))}}
  // brazos
  const sl=T===3?null:T===2?tc:tc,bell=T===4||T===5;
  for(const s2 of[-1,1])for(let y=52;y<=104;y++){let w=y<56?5+(y-52):8;if(bell&&y>88)w=8+((y-88)/4|0);const sh2=(y-52)/26|0;const x0=s2<0?cx-28+sh2-(w-8):cx+20-sh2;
   for(let X=x0;X<x0+w;X++){let col=sl?sl:mail(X,y);if(s2>0)col=dk(col,.2);if((s2<0&&X===x0+w-1)||(s2>0&&X===x0))col=dk(col,.3);r(X,y,1,1,col)}}
  const hand=(x0)=>{for(let y=104;y<=112;y++)r(x0,y,6,1,y>110?sks:sk);r(x0+5,105,1,6,sks)};
  hand(cx-26);hand(cx+20);
  if(L.ac===2){r(cx+12,95,3,2,gold);r(cx+12,97,3,3,LEATH[0]);r(cx+10,100,7,1,gold);r(cx+12,101,3,17,LEATH[0])}
  if(L.ac===3){r(cx+9,102,9,13,LEATH[2]);r(cx+9,102,9,4,dk(LEATH[2],.3));r(cx+13,105,2,2,gold)}
  if(L.ac===5){r(cx-34,96,13,17,"#7a2430");r(cx-22,97,1,15,"#efe9dc");[[cx-34,96],[cx-23,96],[cx-34,111],[cx-23,111]].forEach(([a,b])=>r(a,b,2,2,gold));hand(cx-26)}
  if(L.ac===6){r(cx+26,24,3,163,wood);r(cx+28,24,1,163,dk(wood,.3));r(cx+24,18,7,7,dk(wood,.2));r(cx+25,19,2,2,lt(wood,.3));hand(cx+20);r(cx+20,104,6,1,dk(sk,.25))}
  if(L.ac===7){for(let y=66;y<=114;y++){const h=y<96?10:Math.max(1,Math.round(10-(y-96)*.6));for(let X=cx-31-h;X<cx-31+h;X++)r(X,y,1,1,(X===cx-31-h||X===cx-32+h||y===66)?gold:(X>cx-34&&X<cx-28&&y<104)||(y>78&&y<84)?lt(tc,.4):tc)}}
 };
 // capa trasera de sombreros
 if(L.hat===1||L.hat===6){const col=L.hat===1?cc:"#e9e4d6",end=L.hat===1?56:62;for(let Y=2;Y<=end;Y++){const h=Y<16?Math.round((HM+6)*Math.sqrt(Math.max(0,1-((16-Y)/14.5)**2))):HM+6+(L.hat===6&&Y>44?Math.round((Y-44)*.6):0);if(h>0)fillRow(Y,cx-h,cx+h-1,col,dk(col,.22),4)}}
 // cabello trasero
 if(!covers){const back={3:[12,40,2],4:[10,58,3],7:[5,40,4]}[L.ha];
  if(back)for(let Y=back[0];Y<=back[1];Y++){const h=(Y<Y0+4?Math.round((HM+back[2])*Math.sqrt(Math.max(0,1-((Y0+4-Y)/(Y0+4-back[0]+1))**2))):HM+back[2])-(L.ha===4&&Y>50?Y-50:0);for(let X=cx-h;X<cx+h;X++)r(X,Y,1,1,(X%3===0)?hs:(L.ha===7&&hash(X,Y,3)<.3?hl:hc))}
  if(L.ha===5){const tx=cx+hw(30)+1;for(let Y=24;Y<=52;Y++){const w=Y<30?2:3;r(tx-(Y>40?1:0),Y,w,1,Y%3?hc:hs)}r(tx,26,3,2,tc)}}
 // ropa y hombros
 if(full)body();else for(let Y=46;Y<64;Y++){const h=Math.min(31,14+Math.max(0,Y-48)*1.6|0);for(let X=cx-h;X<cx+h;X++){let col=tc;if(L.to===2)col=LEATH[1];if(L.to===3)col=(X+Y)%2?"#8d9096":"#6b6e74";if(X>cx+h-6)col=dk(col,.25);r(X,Y,1,1,col)}}
 // cuello
 for(let Y=38;Y<=50;Y++)r(cx-5,Y,10,1,Y>=44&&Y<=46?sks:sk);
 const trim=dk(tc,.45);
 if(L.to===0){for(let k=0;k<7;k++){r(cx-(6-k),48+k,2*(6-k),1,sk);r(cx-(7-k),48+k,1,1,trim);r(cx+(6-k),48+k,1,1,trim)}}
 if(L.to===1){r(cx-7,45,14,4,dk(tc,.15));r(cx-7,48,14,1,trim);[52,55,58,61].forEach(y=>r(cx-1,y,2,2,gold))}
 if(L.to===2){r(cx-6,46,12,3,tc);for(let k=0;k<16;k++)r(cx-14+k*1.5|0,50+k*.8|0,2,2,LEATH[0]);[[cx-10,55],[cx+8,55],[cx-4,60]].forEach(([a,b])=>r(a,b,1,1,gold))}
 if(L.to===3){for(let Y=43;Y<50;Y++){const h=8+(Y-43);for(let X=cx-h;X<cx+h;X++)r(X,Y,1,1,(X+Y)%2?"#9a9da2":"#74777c")}r(cx-9,53,18,11,tc);r(cx-9,53,1,11,gold);r(cx+8,53,1,11,gold)}
 if(L.to===4){for(let Y=44;Y<54;Y++){const h=9+(Y-44)*.6|0;for(let X=cx-h;X<cx+h;X++)r(X,Y,1,1,(X-cx+Y)%5===0?dk(tc,.35):dk(tc,.1))}r(cx-1,54,2,10,"#c9b37a")}
 if(L.to===5){r(cx-7,48,14,6,sk);r(cx-8,54,16,1,gold);r(cx-8,48,1,6,gold);r(cx+7,48,1,6,gold)}
 if(L.ca){if(!full)for(let Y=47;Y<64;Y++){const h=Math.min(31,14+Math.max(0,Y-48)*1.6|0),w=6+((Y-47)/3|0);r(cx-h,Y,w,1,cc);r(cx+h-w,Y,w,1,dk(cc,.25))}r(cx-10,49,3,3,gold);r(cx+7,49,3,3,gold);for(let X=cx-7;X<cx+7;X+=2)r(X,51,1,1,gold)}
 if(L.hat===1)for(let Y=43;Y<=52;Y++){const h=10+(Y-43)/2|0;fillRow(Y,cx-h,cx+h-1,cc,dk(cc,.25),4)}
 // orejas
 if(!covers)for(let Y=eyeY-1;Y<=eyeY+4;Y++){const h=hw(Y);r(cx-h-2,Y,2,1,sk);r(cx-h-1,Y,1,1,sks);r(cx+h,Y,2,1,sks)}
 // cara
 for(let Y=Y0;Y<=Y1;Y++){const h=hw(Y);fillRow(Y,cx-h,cx+h-1,Y>=Y1-1?sks:sk,sks,2)}
 // barba
 const bp=(X,Y)=>r(X,Y,1,1,X>cx+hw(Y)-3?hs:((X+Y)%4===0?hl:hc));
 const beardFull=(from,stub)=>{for(let Y=from;Y<=Y1;Y++){const h=hw(Y);for(let X=cx-h;X<cx+h;X++){const outer=Y<mY-2?Math.abs(X-cx+.5)>=h-(Y-from)-2:true;if(!outer)continue;if(stub){if((X+Y)%2===0)r(X,Y,1,1,mix(sk,hc,.5))}else bp(X,Y)}}};
 if(L.be===1||L.be===2){for(let X=cx-4;X<cx+4;X++)bp(X,mY-1);for(let X=cx-3;X<cx+3;X++)bp(X,mY-2);bp(cx-5,mY);bp(cx+4,mY)}
 if(L.be===2){for(let Y=mY+1;Y<=Y1;Y++)for(let X=cx-3;X<cx+3;X++)bp(X,Y);bp(cx-5,mY+1);bp(cx+4,mY+1)}
 if(L.be===3||L.be===4)beardFull(eyeY+5,false);
 if(L.be===4)for(let Y=Y1+1;Y<=Y1+12;Y++){const h=Math.max(2,7-((Y-Y1)/2|0));for(let X=cx-h;X<cx+h;X++)r(X,Y,1,1,X%2?hs:hc)}
 if(L.be===5)for(let Y=eyeY-3;Y<=mY;Y++){const h=hw(Y);for(let k=0;k<3;k++){bp(cx-h+k,Y);bp(cx+h-1-k,Y)}}
 if(L.be===6)for(let Y=mY+2;Y<=Y1+2;Y++){const h=Y>Y1?1:2;for(let X=cx-h;X<cx+h;X++)bp(X,Y)}
 if(L.be===7)beardFull(eyeY+5,true);
 // ojos
 const EY=[[" kkk ","kwpik"],[" kkk ","kwppk","kwiik"," s s "],["kkkkk","swpis"],[" kkk ","kwpik"," sss "],["  kkk"," kwpk","kss  "]][L.ey];
 const emap={k:"#1a1210",w:"#efe9dc",p:"#120c0a",i:EYEC[L.ec],s:sks};
 pat(r,EY,lx,eyeY-1,emap,false);pat(r,EY,rx,eyeY-1,emap,true);
 const BR=[["hhhhh"],["hhhhh"," hhhh"],[" hhh ","h   h"],["hh   "," hhh ","   hh"],["   hh"," hhh ","hh   "]][L.br];
 const bmap={h:L.hc>=7?dk(hc,.1):hs},by=eyeY-(BR.length>2?5:L.br===1?4:3);
 pat(r,BR,lx,by,bmap,false);pat(r,BR,rx,by,bmap,true);
 const NO=[["     ","     ","   s ","  ns "],["   s ","   s ","   s ","   s "," n sn"],["  s  ","   s ","   s ","    s"," nss "],["   s ","   s ","   s ","ss  s","n s n"],["     ","     ","     "," s s ","n s n"]][L.no];
 pat(r,NO,cx-2,eyeY+2,{s:sks,n:skd},false);
 const MO=[[" mmmmm "],["m     m"," mmmmm "],["  mmm  "],["      m"," mmmmm "],[" mmmmm "," lllll "]][L.mo];
 pat(r,MO.map(s=>s),cx-3,L.mo===1||L.mo===3?mY-1:mY,{m:dk(sk,.55),l:mix(sk,"#b04a40",.45)},false);
 // marcas
 const scar=mix(sk,"#9a4a48",.55);
 L.mk.forEach(m=>{
  if(m===0)for(let k=0;k<10;k++)r(lx+1+(k*.4|0),eyeY-5+k,1,1,scar);
  if(m===1)for(let k=0;k<6;k++)r(rx+3+(k>3?1:0),mY-7+k,1,1,scar);
  if(m===2)[[-9,4],[-7,5],[-10,6],[-6,7],[5,4],[7,5],[4,6],[8,7],[-1,4],[1,5]].forEach(([a,b])=>r(cx+a,eyeY+b,1,1,dk(sk,.28)));
  if(m===3)r(cx+6,mY-3,2,1,dk(sk,.6));
  if(m===4){[Y0+6,Y0+8].forEach(Y=>{for(let X=cx-5;X<cx+5;X++)if(X%3)r(X,Y,1,1,sks)});[[lx-1,eyeY],[lx-2,eyeY+1],[rx+5,eyeY],[rx+6,eyeY+1],[cx-6,mY-3],[cx-6,mY-2],[cx+5,mY-3],[cx+5,mY-2]].forEach(([a,b])=>r(a,b,1,1,sks))}
  if(m===5){r(rx-1,eyeY-2,7,5,"#1c1614");for(let k=0;k<=rx-1-(cx-HM);k++)r(rx-1-k,eyeY-3-(k/2|0),1,1,"#1c1614");for(let k=0;k<6;k++)r(rx+6+k,eyeY-2-k,1,1,"#1c1614")}
 });
 // cabello frontal
 if(!covers){
  const cap=(top,extra,hairline)=>{for(let Y=top;Y<=hairline;Y++){const h=Y<Y0+3?Math.round((HM+extra)*Math.sqrt(Math.max(0,1-((Y0+3-Y)/(Y0+4-top))**2))):hw(Y)+extra;for(let X=cx-h;X<cx+h;X++){let col=X>cx+h-3?hs:hc;if(Y===top+2&&X>cx-7&&X<cx-2)col=hl;if(L.ha===7&&hash(X,Y,9)<.25)col=hl;r(X,Y,1,1,col)}}};
  const sides=(to,w)=>{for(let Y=Y0+8;Y<=to;Y++){const h=Math.max(hw(Y),hw(Math.min(Y,Y1)));for(let k=0;k<w;k++){r(cx-h-2+k,Y,1,1,k===w-1?hs:hc);r(cx+h+1-k,Y,1,1,hs)}}};
  if(L.ha===0)r(cx-5,Y0+2,4,1,lt(sk,.35));
  if(L.ha===1)for(let Y=Y0;Y<Y0+7;Y++){const h=hw(Y);for(let X=cx-h+1;X<cx+h-1;X++)if((X+Y)%2===0)r(X,Y,1,1,mix(sk,hc,.65))}
  if(L.ha===2){cap(6,1,Y0+7);for(let Y=Y0+8;Y<=Y0+10;Y++){const h=hw(Y);for(let X=cx-h;X<cx+h;X++)if(((X*3+Y)%5)<(Y===Y0+10?1:3))r(X,Y,1,1,hc)}sides(eyeY-2,2)}
  if(L.ha===3){cap(5,2,Y0+7);for(let Y=Y0+8;Y<=Y0+11;Y++){const h=hw(Y);for(let X=cx-h;X<cx+h-(Y-Y0-8)*4;X++)r(X,Y,1,1,hc)}sides(40,4)}
  if(L.ha===4){cap(5,2,Y0+7);for(let X=cx-6;X<cx+6;X++)if(X%2)r(X,Y0+8,1,1,hc);sides(50,4)}
  if(L.ha===5){cap(6,1,Y0+6);sides(eyeY-1,2)}
  if(L.ha===6){cap(6,1,Y0+7);r(cx,Y0-1,1,8,hs);for(let Y=24;Y<=58;Y++){const off=Y<36?hw(Y):hw(36);[cx-off-3,cx+off].forEach(X=>r(X,Y,3,1,Y%3===0?hs:hc))}r(cx-hw(36)-4,57,5,2,tc);r(cx+hw(36)-1,57,5,2,tc)}
  if(L.ha===7){cap(3,4,Y0+9);for(let Y=Y0+10;Y<=36;Y++){const h=hw(Y);for(let k=0;k<5;k++){if(hash(cx-h-3+k,Y,4)<.85)r(cx-h-3+k,Y,1,1,(k+Y)%3?hc:hl);if(hash(cx+h+k-2,Y,5)<.85)r(cx+h+k-2,Y,1,1,hs)}}}
  if(L.ha===8){for(let Y=Y0+3;Y<=Y0+9;Y++){const h=hw(Y);for(let X=cx-h;X<cx+h;X++)if(Math.abs(X-cx+.5)>h-4||Y>=Y0+7)r(X,Y,1,1,X>cx+h-3?hs:hc)}r(cx-3,Y0+1,3,1,lt(sk,.35));sides(eyeY-2,2)}
 }
 // sombreros frontales
 const H=L.hat;
 if(H===1||H===6){const col=H===1?cc:"#e9e4d6",edge=dk(col,.35);for(let Y=2;Y<=Y0+6;Y++){const h=Math.round((HM+5)*Math.sqrt(Math.max(0,1-((Y0+6-Y)/(Y0+5))**2)));if(h>0)fillRow(Y,cx-h,cx+h-1,col,dk(col,.22),4)}
  for(let Y=Y0+7;Y<=Y1;Y++){const h=hw(Y);r(cx-h-5,Y,5,1,col);r(cx-h-1,Y,1,1,edge);r(cx+h,Y,5,1,dk(col,.22));r(cx+h,Y,1,1,edge)}
  r(cx-HM,Y0+6,2*HM,1,edge);if(H===6)for(let Y=Y1-1;Y<=52;Y++)r(cx-10,Y,20,1,Y===Y1-1?edge:"#e9e4d6")}
 if(H===2){r(cx-HM+2,1,2*HM-4,9,LEATH[1]);r(cx+HM-6,1,4,9,LEATH[0]);r(cx-HM+2,7,2*HM-4,2,tc);r(cx-HM-8,10,2*HM+16,3,LEATH[0]);r(cx-HM-6,9,2*HM+12,1,LEATH[1]);r(cx-HM+1,13,2*HM-2,1,sks)}
 if(H===3){for(let Y=3;Y<=Y0+6;Y++){const h=Math.round((HM+1)*Math.min(1,(Y-1)/9));fillRow(Y,cx-h,cx+h-1,cc,dk(cc,.25),4)}r(cx-12,0,7,4,cc);r(cx-14,2,4,4,dk(cc,.2));r(cx-HM-1,Y0+5,2*HM+2,2,dk(cc,.35))}
 if(H===4){const ir="#9aa0a6";for(let Y=3;Y<=Y0+12;Y++){const h=Y<Y0+4?Math.round((HM+1)*Math.sqrt(Math.max(0,1-((Y0+4-Y)/(Y0+2))**2))):hw(Y)+1;for(let X=cx-h;X<cx+h;X++)r(X,Y,1,1,X>cx+h-4?dk(ir,.3):(X<cx-h+3&&Y<Y0+4?lt(ir,.3):ir))}
  const by=Y0+10;for(let X=cx-hw(by)-1;X<cx+hw(by)+1;X++){r(X,by,1,3,dk(ir,.2));if(X%4===0)r(X,by+1,1,1,lt(ir,.5))}r(cx-1,by+3,2,eyeY-by+5,dk(ir,.1))}
 if(H===5){const y=Y0+5,h=hw(y)+1;r(cx-h,y,2*h,2,gold);r(cx-1,y-1,2,3,cc)}
 if(H===7){for(let Y=1;Y<=Y0+6;Y++){const h=Math.round((HM+4)*Math.sqrt(Math.max(0,1-((Y0+6-Y)/(Y0+6))**2)));if(h<=0)continue;for(let X=cx-h;X<cx+h;X++)r(X,Y,1,1,Y%3===0?dk(cc,.3):(X>cx+h-4?dk(cc,.2):cc))}for(let Y=Y0+4;Y<=34;Y++)r(cx-HM-6,Y,4,1,Y%3?cc:dk(cc,.3))}
 outline(c,"#140e0c");
 let f;if(full){f=mk(104,198);const g=f.getContext("2d");g.fillStyle="#2a1a22";g.fillRect(0,0,104,198);g.fillStyle="#3b2430";g.beginPath();g.moveTo(8,198);g.lineTo(8,52);g.arc(52,52,44,Math.PI,0);g.lineTo(96,198);g.fill();
  for(let y=188;y<198;y++)for(let x=0;x<104;x++){g.fillStyle=(x+(y%4<2?0:3))%6===0||y%4===0?"#2e241d":(hash(x/6|0,y/4|0,61)<.5?"#5a4838":"#4e3e30");g.fillRect(x,y,1,1)}
  g.fillStyle="#00000055";g.beginPath();g.ellipse(52,191,28,4,0,0,7);g.fill();g.drawImage(c,0,0)}
 else{f=mk(64,64);const g=f.getContext("2d");g.fillStyle="#3b2430";g.fillRect(0,0,64,64);g.fillStyle="#4a2f3d";g.beginPath();g.arc(32,30,26,0,7);g.fill();g.drawImage(c,0,0)}
 if(pCache.size>400)pCache.clear();pCache.set(key,f);return f;
}

/* ---------------- sprite 20x30 ---------------- */
const sCache=new Map();
function sprite(L0,dir,fr){
 const L=norm(L0),key=JSON.stringify(L)+"|"+dir+"|"+fr;if(sCache.has(key))return sCache.get(key);
 let c;
 if(dir===2){c=mk(20,30);const g=c.getContext("2d");g.translate(20,0);g.scale(-1,1);g.drawImage(sprite(L,3,fr),0,0)}
 else{c=mk(20,30);const r=painter(c);
  const sk=SKIN[L.sk],sks=dk(sk,.2),hc=HAIRC[L.hc],hs=dk(hc,.3),tc=CLOTH[L.tc],ts=dk(tc,.3),pc=CLOTH[L.pc],cc=CLOTH[L.cc],le=LEATH[L.shc],gold="#d4a640",iron="#9aa0a6",wood="#8a5a2b";
  const body=L.to===3?"#8d9096":L.to===2?LEATH[1]:tc,bodyS=dk(body,.3);
  const long=L.to===4||L.to===5,ha=L.ha,H=L.hat,covers=[1,4,6].includes(H);
  const shoe=(x,y,w,side)=>{const col=L.sh===3||L.sh===5?sk:le;r(x,y,w,2,col);if(L.sh===3)r(x,y,w,1,le);if(L.sh===4)r(side<0?x-1:x+w,y+1,1,1,le)};
  if(dir===0||dir===1){
   const lUp=fr===1,rUp=fr===2;
   if(dir===0&&L.ca)for(const x of[4,15])r(x,16,1,L.ca===2?12:6,dk(cc,.15));
   if(dir===1&&L.ac===4){r(7,15,6,8,wood);r(9,8,2,8,dk(wood,.3))}
   // piernas
   r(7,23,2,lUp?4:5,pc);r(11,23,2,rUp?4:5,dk(pc,.2));
   if(L.sh===1){r(7,25,2,lUp?2:3,le);r(11,25,2,rUp?2:3,le)}
   shoe(6,lUp?27:28,3,-1);shoe(11,rUp?27:28,3,1);
   // torso
   for(let y=16;y<=(long?(L.to===4?28:27):(L.to===0?24:22));y++){const w=long&&y>22?8+((y-22)/2|0)*2:8,x0=10-w/2;for(let x=x0;x<x0+w;x++)r(x,y,1,1,x>=x0+w-1?bodyS:(L.to===3&&(x+y)%2?"#6b6e74":body))}
   if(dir===0){if(L.to===1)for(const y of[17,19,21])r(9,y,1,1,gold);if(L.to===2)r(8,16,4,1,tc);if(L.to===3)r(8,18,4,5,tc);if(L.to===5)r(8,16,4,2,sk)}
   if(!long)r(6,21,8,1,LEATH[0]);else r(6,20,8,1,"#c9b37a");
   // brazos
   const ac=L.to===3?"#8d9096":body;r(5,lUp?17:16,1,5,ac);r(14,rUp?17:16,1,5,dk(ac,.2));r(5,lUp?22:21,1,1,sk);r(14,rUp?22:21,1,1,sks);
   if(dir===1&&L.ca){const end=L.ca===2?27:21;for(let y=15;y<=end;y++)r(6,y,8,1,y%4===0?dk(cc,.2):cc);r(5,16,1,end-16,dk(cc,.2));r(14,16,1,end-16,dk(cc,.3))}
   if(dir===1&&L.ac===7){r(6,16,8,8,tc);r(9,19,2,2,gold)}
   if(dir===0&&L.ca)r(7,15,6,1,cc),r(9,16,2,1,gold);
   // cabeza
   r(6,7,8,8,sk);r(13,8,1,6,sks);r(6,7,1,1,null);
   if(dir===0){r(8,11,1,1,"#1a1210");r(11,11,1,1,"#1a1210");if(L.mk.includes(5))r(10,10,3,2,"#1c1614")}
   r(9,15,2,1,sks);
   // barba frontal
   if(dir===0&&L.be){const b=L.be;if(b===1||b===2)r(8,13,4,1,hc);if(b===2)r(9,14,2,1,hc);if(b===3||b===4){r(6,12,8,3,hc);r(8,12,1,1,sk);r(11,12,1,1,sk);r(8,13,4,1,dk(sk,.5))}if(b===4)r(8,15,4,4,hc);if(b===5){r(6,10,1,4,hc);r(13,10,1,4,hc)}if(b===6)r(9,14,2,1,hc);if(b===7)for(let x=7;x<13;x++)if(x%2)r(x,13,1,1,mix(sk,hc,.5))}
   // cabello
   if(!covers){
    if(dir===1&&![0,1,8].includes(ha))r(6,7,8,7,hc),r(12,7,2,7,hs);
    if(ha===1)r(7,7,6,1,mix(sk,hc,.6));
    if([2,3,4,5,6].includes(ha)){r(7,6,6,1,hc);r(6,7,8,2,hc);r(12,7,2,2,hs)}
    if(ha===2){r(6,9,1,2,hc);r(13,9,1,2,hs)}
    if(ha===3){r(5,8,2,7,hc);r(13,8,2,7,hs)}
    if(ha===4){r(5,8,2,12,hc);r(13,8,2,12,hs)}
    if(ha===5){r(6,9,1,1,hc);if(dir===1)r(9,14,2,4,hs)}
    if(ha===6){r(5,10,1,11,hc);r(14,10,1,11,hs);r(5,21,1,1,tc);r(14,21,1,1,tc)}
    if(ha===7){r(5,5,10,4,hc);r(5,9,1,4,hc);r(14,9,1,4,hs);r(6,4,2,1,hc);r(10,4,3,1,hc)}
    if(ha===8){r(6,8,8,2,hc);r(12,8,2,2,hs);if(dir===1)r(6,10,8,3,hc)}
   }
   // sombreros
   if(H===1||H===6){const col=H===1?cc:"#e9e4d6";r(5,5,10,4,col);r(5,9,2,7,col);r(13,9,2,7,dk(col,.2));if(dir===1)r(6,9,8,7,col);if(H===6&&dir===0)r(7,14,6,2,col)}
   if(H===2){r(7,3,6,4,LEATH[1]);r(7,5,6,1,tc);r(4,7,12,1,LEATH[0])}
   if(H===3){r(6,4,8,4,cc);r(5,2,3,3,cc);r(6,8,8,1,dk(cc,.3))}
   if(H===4){r(6,5,8,5,iron);r(12,5,2,5,dk(iron,.3));r(6,9,8,1,dk(iron,.2));if(dir===0)r(9,10,2,3,dk(iron,.1))}
   if(H===5)r(6,8,8,1,gold),r(9,8,2,1,cc);
   if(H===7){r(5,4,10,5,cc);r(5,6,10,1,dk(cc,.3));r(4,8,2,6,cc)}
   // accesorios
   if(L.ac===1){r(4,19,1,1,gold);r(3,20,3,1,iron);r(4,21,1,7,LEATH[0])}
   if(L.ac===2&&dir===0){r(12,21,1,1,gold);r(12,22,1,2,iron)}
   if(L.ac===3){r(13,21,2,3,LEATH[2])}
   if(L.ac===4&&dir===0){r(14,10,2,6,wood);r(14,9,2,1,dk(wood,.3))}
   if(L.ac===5&&dir===0){r(3,20,3,3,"#7a2430");r(4,21,2,1,"#efe9dc")}
   if(L.ac===6){r(16,6,1,24,wood);r(15,5,3,2,dk(wood,.2))}
   if(L.ac===7&&dir===0){r(2,16,4,8,tc);r(3,19,2,2,gold)}
  }else{ // perfil derecho
   const f1=fr===1,f2=fr===2;
   if(L.ca)r(5,16,2,L.ca===2?12:6,dk(cc,.15));
   if(L.ac===4){r(4,15,3,8,wood);r(5,10,1,6,dk(wood,.3))}
   if(!covers){if(ha===4)r(6,8,3,12,hs);if(ha===5)r(5,10,2,6,hs);if(ha===6)r(7,10,2,11,hs)}
   // piernas
   if(fr===0){r(9,23,2,5,pc);shoe(9,28,3,1)}
   else{const a=f1?11:10,b=f1?7:8;r(b,23,2,5,dk(pc,.25));shoe(b-1,28,3,-1);r(a,23,2,5,pc);shoe(a,28,3,1)}
   if(L.sh===1){r(9,25,2,3,le)}
   for(let y=16;y<=(long?(L.to===4?28:27):(L.to===0?24:22));y++){const w=long&&y>22?6+((y-22)/3|0)*2:6,x0=10-w/2;for(let x=x0;x<x0+w;x++)r(x,y,1,1,x===x0?bodyS:(L.to===3&&(x+y)%2?"#6b6e74":body))}
   if(!long)r(7,21,6,1,LEATH[0]);else r(7,20,6,1,"#c9b37a");
   const ax=f1?10:f2?8:9;r(ax,16,2,5,dk(body,.15));r(ax+(f1?1:0),21,1,1,sk);
   if(L.ca&&L.ca)r(6,15,5,2,cc);
   // cabeza
   r(7,7,7,8,sk);r(14,10,1,2,sk);r(7,7,1,1,null);r(12,11,1,1,"#1a1210");r(9,11,1,2,sks);r(10,15,2,1,sks);
   if(L.mk.includes(5))r(11,10,3,2,"#1c1614");
   if(L.be){const b=L.be;if(b===1||b===2)r(12,13,2,1,hc);if(b===2||b===6)r(12,14,2,1,hc);if(b===3||b===4)r(10,12,4,3,hc),r(13,13,1,1,dk(sk,.5));if(b===4)r(11,15,2,3,hc);if(b===5)r(10,10,1,3,hc);if(b===7)r(11,13,1,1,mix(sk,hc,.5)),r(13,14,1,1,mix(sk,hc,.5))}
   if(!covers){
    if(ha===1)r(8,7,5,1,mix(sk,hc,.6));
    if([2,3,4,5,6].includes(ha)){r(8,6,5,1,hc);r(7,7,7,2,hc);r(7,9,3,ha===2||ha===5?2:5,hs);r(13,8,1,1,hc)}
    if(ha===3)r(6,9,3,6,hs);
    if(ha===7){r(6,5,8,4,hc);r(6,9,4,4,hs)}
    if(ha===8){r(7,8,7,2,hc);r(7,10,2,2,hs)}
   }
   if(H===1||H===6){const col=H===1?cc:"#e9e4d6";r(6,5,8,4,col);r(6,9,5,7,col);r(10,9,1,6,dk(col,.35));if(H===6)r(11,14,3,2,col)}
   if(H===2){r(8,3,5,4,LEATH[1]);r(8,5,5,1,tc);r(5,7,11,1,LEATH[0])}
   if(H===3){r(7,4,7,4,cc);r(13,2,3,3,cc);r(7,8,7,1,dk(cc,.3))}
   if(H===4){r(7,5,7,5,iron);r(7,5,2,5,dk(iron,.3));r(7,9,7,1,dk(iron,.2));r(13,10,1,2,dk(iron,.1))}
   if(H===5)r(7,8,7,1,gold);
   if(H===7){r(6,4,9,5,cc);r(6,6,9,1,dk(cc,.3));r(5,8,2,6,cc)}
   if(L.ac===1){r(8,19,1,2,gold);r(7,21,1,7,LEATH[0])}
   if(L.ac===2){r(11,21,1,1,gold);r(11,22,1,2,iron)}
   if(L.ac===3)r(7,21,2,3,LEATH[2]);
   if(L.ac===5)r(11,19,2,3,"#7a2430");
   if(L.ac===6){r(14,6,1,24,wood);r(13,5,3,2,dk(wood,.2))}
   if(L.ac===7){r(11,16,3,8,tc);r(12,19,1,2,gold)}
  }
  outline(c,"#1a120e");
 }
 if(sCache.size>1500)sCache.clear();sCache.set(key,c);return c;
}
return{SKIN,HAIRC,EYEC,CLOTH,LEATH,OPTS,OFICIOS,DEF,norm,random,portrait,figure,sprite,mix,dk,lt,mk,hash,outline,painter};
})();
