/* El Burgo de las Crónicas: mapa orgánico, edificios, utilería, río, aldeanos y animales. */
window.WORLD=(()=>{
const {mix,dk,lt,mk,hash,outline,painter}=PX;
const W=780,H=520;
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
const qb=(a,c,b,n=24)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return o};
const cat=(pts,n=8)=>{const o=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}o.push(pts[pts.length-1]);return o};
const polyD=(x,y,pts)=>{let m=1e9;for(let i=0;i<pts.length-1;i++){const d=segD(x,y,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]);if(d<m)m=d}return m};

/* ---------- trazado ---------- */
const PL={x:370,y:270};
const plR=th=>76+8*Math.sin(3*th+1)+5*Math.sin(5*th+2);
const inPlaza=(x,y,pad=0)=>{const dx=x-PL.x,dy=(y-PL.y)*1.14;return Math.hypot(dx,dy)<plR(Math.atan2(dy,dx))+pad};
const RIVER=cat([[612,-30],[598,60],[606,140],[588,220],[594,300],[580,380],[594,460],[584,560]]);
const RW=11;
const riverX=y=>{let best=RIVER[0];for(const p of RIVER)if(Math.abs(p[1]-y)<Math.abs(best[1]-y))best=p;return best[0]};
const BRIDGE={y0:243,y1:259};
const BUILD=[
 {id:"cap",name:"Capilla de Valdeluna",x:306,y:66,w:128,h:82,roof:"#4a4f5a",st:"stone",door:"ovCap",tower:"bell",dw:18},
 {id:"lib",name:"Biblioteca",x:116,y:74,w:106,h:70,roof:"#3d4f6b",st:"timber",door:"ovLib",icon:"book"},
 {id:"tav",name:"Taberna del Jabalí",x:456,y:144,w:108,h:72,roof:"#8e2f22",st:"timber",door:"ovTav",icon:"mug",chim:1},
 {id:"arc",name:"Arcade del Sr. Milton",x:650,y:228,w:108,h:76,roof:"#5d7a80",st:"odd",door:"ovArc",icon:"joy",chim:1},
 {id:"rosa",name:"Posada de la Rosa +18",x:444,y:400,w:104,h:68,roof:"#6d2846",st:"timber",door:"ovRosa",icon:"rose"},
 {id:"forja",name:"Herrería de Brianda",x:150,y:330,w:92,h:64,roof:"#55493c",st:"stone",door:null,icon:"anvil",chim:1,msg:"Brianda está forjando. Dice que vuelvas cuando tengas un encargo digno."},
 {id:"cuar",name:"Cuartel de la Guardia",x:30,y:196,w:98,h:66,roof:"#3f4a3a",st:"stone",door:null,icon:"shield",tower:"watch",msg:"El sargento no deja pasar civiles sin salvoconducto."},
 {id:"mol",name:"Molino de Inés",x:520,y:38,w:62,h:56,roof:"#b8934a",st:"thatch",door:null,msg:"La rueda del molino gira. Inés está moliendo centeno."},
 {id:"est",name:"Establo",x:232,y:424,w:86,h:52,roof:"#b8934a",st:"barn",door:null,dw:22,msg:"Huele a heno. Algún día habrá monturas para recorrer el Tempoverso."},
 {id:"h1",name:null,x:52,y:96,w:50,h:42,roof:"#b8934a",st:"thatch",door:null,msg:"Una casa de aldeanos. Está cerrada."},
 {id:"h2",name:null,x:250,y:118,w:46,h:40,roof:"#a86a3a",st:"thatch",door:null,msg:"Una casa de aldeanos. Huele a guiso."},
 {id:"h3",name:null,x:470,y:296,w:48,h:42,roof:"#7a5a8a",st:"thatch",door:null,msg:"Una casa de aldeanos. Alguien ronca adentro."}
];
BUILD.forEach(b=>{b.dx=Math.round(b.x+b.w/2);b.dy=b.y+b.h+6});
const MAIN=6,PATH=4;
const ROADS=[
 [qb([370,198],[364,176],[370,152]),MAIN],
 [qb([306,228],[240,168],[169,150]),MAIN],
 [qb([432,232],[480,236],[510,222]),MAIN],
 [qb([444,262],[520,250],[572,251]),MAIN],[[[572,251],[612,251]],MAIN],[qb([612,251],[690,250],[704,310]),MAIN],
 [qb([298,276],[190,250],[79,268]),MAIN],
 [qb([318,326],[250,384],[196,400]),MAIN],
 [qb([372,342],[384,430],[372,530]),MAIN],
 [qb([378,436],[460,472],[496,474]),PATH],
 [qb([510,222],[548,150],[551,100]),PATH],
 [qb([169,150],[120,150],[77,140]),PATH],
 [qb([306,228],[280,190],[273,160]),PATH],
 [qb([432,300],[470,330],[494,340]),PATH],
 [qb([350,400],[300,460],[275,478]),PATH]
];
const roadD=(x,y)=>{let m=1e9;for(const [pts,w] of ROADS){const d=polyD(x,y,pts)-w;if(d<m)m=d}return m};
const FIELD={x:26,y:296,w:106,h:170};
const CEM={x:446,y:74,w:64,h:52};
const WALLY=498;

/* ---------- suelo ---------- */
const ground=mk(W,H),gg=ground.getContext("2d"),img=gg.createImageData(W,H),D=img.data,RGB={};
const rgb=c=>RGB[c]||(RGB[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
const sp=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4,v=rgb(c);D[i]=v[0];D[i+1]=v[1];D[i+2]=v[2];D[i+3]=255};
const vn=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,a=hash(X,Y,s),b=hash(X+1,Y,s),c=hash(X,Y+1,s),d=hash(X+1,Y+1,s),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const GR=["#466f33","#4f7a3a","#578443","#5f8c49"];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const rd=polyD(x,y,RIVER);
 if(rd<RW+(hash(x,y,71)-.5)*1.5){sp(x,y,rd>RW-2.5?"#2f5f7a":"#3c7898");continue}
 if(rd<RW+3){sp(x,y,hash(x,y,72)<.5?"#5a4a34":"#6b5a40");continue}
 if(inPlaza(x,y)){const row=Math.floor(y/4),off=(row%2)*3,mort=y%4===0||(x+off)%6===0,st=hash(Math.floor((x+off)/6),row,11);
  let c=mort?"#5e574c":["#8d8576","#978f80","#827a6c","#a0988a"][st*4|0];if(!mort&&((x+off)%6===1||y%4===1))c=lt(c,.12);if(!inPlaza(x,y,-3)&&!mort)c=dk(c,.15);sp(x,y,c);continue}
 const rdd=roadD(x,y)+(hash(x,y,7)-.5)*1.6;
 if(rdd<0){const h=hash(x,y,3);sp(x,y,h<.05?"#c2ad88":h<.1?"#7a6548":["#9c8460","#a68d68","#93805c","#a99272"][h*4|0]);continue}
 if(x>=FIELD.x&&x<FIELD.x+FIELD.w&&y>=FIELD.y&&y<FIELD.y+FIELD.h){const band=Math.floor((y-FIELD.y)/42),row=(y-FIELD.y)%6;const crop=["#6f9a3a","#c9a64a","#5f8a3a","#b89040"][band%4];sp(x,y,row<2?(hash(x,y,8)<.5?"#5a4430":"#4e3a28"):(hash(x,y,9)<.25?dk(crop,.2):hash(x,y,9)>.9?lt(crop,.2):crop));continue}
 if(x>=CEM.x&&x<CEM.x+CEM.w&&y>=CEM.y&&y<CEM.y+CEM.h){sp(x,y,hash(x,y,12)<.5?"#3f5f34":"#456838");continue}
 const n=vn(x/16,y/16,1)*.75+hash(x,y,2)*.35;let c=GR[Math.min(3,n*3.4|0)];
 const f=hash(x,y,5);if(f<.004)c=["#e9d66b","#f2efe2","#b78ad1","#e07a6a"][hash(x,y,6)*4|0];else if(f<.03&&hash(x,y-1,5)>.5)c="#3c6230";
 sp(x,y,c)}
gg.putImageData(img,0,0);
const G=painter(ground);
// juncos en las orillas
for(let y=0;y<H;y+=3){const rx=riverX(y);for(const s of[-1,1]){if(hash(y,s,73)<.35&&(y<BRIDGE.y0-4||y>BRIDGE.y1+4)){const x=Math.round(rx+s*(RW+3+hash(y,s,74)*3));G(x,y-3,1,4,"#5f8a3a");G(x+1,y-2,1,3,"#7aa04a");if(hash(y,s,75)<.3)G(x,y-4,1,1,"#6b4426")}}}
// cementerio: lápidas y cruces
for(let i=0;i<9;i++){const x=CEM.x+8+(i%3)*20+(hash(i,1,81)*4|0),y=CEM.y+12+Math.floor(i/3)*16;if(i%3===1){G(x+2,y-7,2,9,"#8f8a80");G(x,y-5,6,2,"#8f8a80");G(x+3,y-7,1,9,"#a69f92")}else{G(x,y-6,6,8,"#8f8a80");G(x+1,y-7,4,1,"#8f8a80");G(x+1,y-5,1,6,"#a69f92");G(x+1,y-3,4,1,"#6b665c")}G(x-1,y+2,8,2,"#3a5230")}
// campo: espantapájaros y cercas se dibujan como utilería
// muralla sur (base)
for(let x=0;x<W;x++){if(x>350&&x<392)continue;for(let y=WALLY;y<H;y++){const row=Math.floor((y-WALLY)/4),off=(row%2)*4,mort=(y-WALLY)%4===0||(x+off)%8===0;G(x,y,1,1,mort?"#5b554c":["#8a8478","#7d776c","#968f82"][hash((x+off)>>3,row,91)*3|0])}G(x,WALLY-2,1,2,x%6<3?"#968f82":"#5b554c")}

/* ---------- sprites de árboles y utilería ---------- */
function treeSprite(v){const c=mk(26,34),r=painter(c),T=[["#2d5a2a","#3b6b33","#4d8040"],["#2f5233","#3e6b3c","#55874a"],["#3a5a26","#4d7032","#678a3e"],["#2a3f2c","#36503a","#4a6a4c"]][v];
 r(11,24,4,9,"#5a3a22");r(13,24,2,9,"#3b2414");const blob=(cx,cy,rad,col)=>{for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++)if(x*x+y*y<=rad*rad+1)r(cx+x,cy+y,1,1,col)};
 if(v===3){for(let y=0;y<24;y++){const w=Math.round(2+y*.45);r(13-w,2+y,2*w,1,y%5===4?T[0]:(y%3)?T[1]:T[2])}}else{blob(13,15,10,T[0]);blob(9,12,7,T[1]);blob(16,10,7,T[1]);blob(12,9,5,T[2]);for(let i=0;i<30;i++)r(3+hash(i,v,41)*20|0,3+hash(i,v,42)*20|0,1,1,hash(i,v,43)<.5?T[2]:T[0])}
 outline(c,"#1a1f12");return c}
const TREE_SPR=[0,1,2,3].map(treeSprite);
function spr(w,h,draw,ol="#1a120e"){const c=mk(w,h);draw(painter(c),c);if(ol)outline(c,ol);return c}
const SPR={
 barrel:spr(10,11,r=>{r(1,1,8,9,"#7a5232");r(2,1,1,9,"#8a6242");r(1,3,8,1,"#3b2414");r(1,7,8,1,"#3b2414");r(7,1,1,9,"#5a3a22")}),
 crate:spr(11,10,r=>{r(1,1,9,8,"#9a7448");r(1,1,9,1,"#b08a58");r(1,1,1,8,"#6b4426");r(9,1,1,8,"#6b4426");for(let k=0;k<8;k++)r(1+k,1+k,1,1,"#6b4426")}),
 hay:spr(16,11,r=>{for(let y=0;y<9;y++){const w=y<2?10:14;r(8-w/2,1+y,w,1,y%3===0?"#a07e3a":"#d0aa52")}r(2,5,12,1,"#8a6a2e")}),
 lamp:spr(7,26,r=>{r(3,6,1,19,"#2a2422");r(1,24,5,2,"#2a2422");r(1,1,5,6,"#3a3230");r(2,2,3,4,"#f2c26b")}),
 bench:spr(18,7,r=>{r(1,1,16,2,"#7a5232");r(1,3,16,1,"#5a3a22");r(2,4,1,2,"#3b2414");r(15,4,1,2,"#3b2414")}),
 cart:spr(28,16,r=>{r(4,2,20,8,"#8a6242");r(4,2,20,1,"#a07850");r(4,9,20,1,"#5a3a22");r(1,5,4,1,"#5a3a22");[[6,9],[20,9]].forEach(([x,y])=>{r(x,y,6,6,"#3b2414");r(x+1,y+1,4,4,"#6b4426");r(x+2,y+2,2,2,"#3b2414")});r(8,0,6,3,"#d0aa52");r(15,1,5,2,"#7a2430")}),
 well:spr(22,26,r=>{r(2,2,1,14,"#5a3a22");r(19,2,1,14,"#5a3a22");r(0,0,22,3,"#8e2f22");r(1,3,20,1,"#5a1a14");r(10,3,1,6,"#3b2414");r(8,9,5,4,"#6b4426");for(let y=14;y<26;y++){const w=y<16?18:20;r(11-w/2,y,w,1,y%3===0?"#5b554c":(y<16?"#a69e90":"#8a8478"))}r(5,14,12,2,"#1d2c38")}),
 board:spr(26,22,r=>{r(3,8,2,14,"#5a3a22");r(21,8,2,14,"#5a3a22");r(1,1,24,13,"#7a5232");r(1,1,24,1,"#a07850");r(2,2,22,11,"#6b4426");[[4,3,7,8],[13,4,8,6]].forEach(([x,y,w,h])=>{r(x,y,w,h,"#efe6d4");r(x+1,y+2,w-2,1,"#8a7a64");r(x+1,y+4,w-3,1,"#8a7a64")});r(6,4,3,3,"#7a2430")}),
 pillory:spr(22,24,r=>{r(10,6,3,18,"#5a3a22");r(1,6,21,5,"#7a5232");r(1,6,21,1,"#a07850");r(4,7,3,2,"#2a1d12");r(10,7,3,3,"#2a1d12");r(16,7,3,2,"#2a1d12");r(7,22,9,2,"#5b554c")}),
 scare:spr(16,26,r=>{r(7,6,2,20,"#5a3a22");r(1,9,14,2,"#5a3a22");r(4,9,8,9,"#8e6a3a");r(5,1,6,6,"#d0aa52");r(4,0,8,2,"#6b4426");r(6,3,1,1,"#2a1d12");r(9,3,1,1,"#2a1d12")}),
 fenceH:spr(30,9,r=>{for(let x=0;x<30;x+=7){r(x+1,1,2,8,"#7a5232")}r(0,3,30,1,"#8a6242");r(0,6,30,1,"#8a6242")}),
 flower:spr(12,7,r=>{r(1,3,10,4,"#5a4430");[[2,2,"#c0262d"],[5,1,"#e9d66b"],[8,2,"#d46a8a"],[3,4,"#e9d66b"],[7,4,"#c0262d"]].forEach(([x,y,c])=>r(x,y,2,2,c))})
};
function stallSpr(col){return spr(30,26,r=>{r(3,10,1,16,"#5a3a22");r(26,10,1,16,"#5a3a22");for(let x=1;x<29;x++)r(x,1,1,10,Math.floor((x-1)/4)%2?"#efe6d4":col);r(1,10,28,1,dk(col,.4));r(2,16,26,8,"#7a5232");r(2,16,26,1,"#a07850");[[4,13,"#c0262d"],[8,13,"#e9d66b"],[12,14,"#7aa04a"],[17,13,"#c9a64a"],[21,13,"#d46a8a"],[24,14,"#e9d66b"]].forEach(([x,y,c])=>r(x,y,3,3,c))})}
SPR.stallA=stallSpr("#a8271d");SPR.stallB=stallSpr("#2e4f7a");SPR.stallC=stallSpr("#5e6b34");
// cadalso: plataforma con horca y escalera
const CAD={x:344,y:196,w:54};
SPR.cad=spr(66,62,r=>{const wood="#7a5232",dark="#5a3a22";
 r(7,4,3,38,dark);r(44,4,3,38,dark);r(5,2,46,4,wood);r(5,2,46,1,"#a07850");r(9,6,6,1,dark);r(40,6,6,1,dark);
 r(27,6,1,12,"#c9b37a");r(25,18,5,1,"#c9b37a");r(25,18,1,5,"#c9b37a");r(29,18,1,5,"#c9b37a");r(26,22,3,1,"#c9b37a");
 for(let y=34;y<48;y++)r(2,y,52,1,y<36?"#a07850":(y%3===0?dark:wood));
 for(let x=2;x<54;x+=6)r(x,34,1,2,dark);
 r(20,36,14,1,"#3b2414");r(20,41,14,1,"#3b2414");r(20,36,1,6,"#3b2414");r(33,36,1,6,"#3b2414");
 for(let y=48;y<60;y++){r(2,y,52,1,(y%4===0)?dark:"#6b4426")}for(let x=4;x<54;x+=10)r(x,48,2,12,dark);
 for(let k=0;k<5;k++){r(54+k*2,38+k*4,6,4,k%2?wood:"#a07850");r(54+k*2,41+k*4,6,1,dark)}});
// casa de topos: rueda (se dibuja animada), anclas aquí
const WHEEL={x:630,y:212};

/* ---------- edificios como sprites ---------- */
const WIN=[],LAMPS=[],SMOKE=[],FLAGS=[],BELL={},ANT={};
function building(b){
 const TOP=b.tower?80:b.chim?22:12,c=mk(b.w+24,b.h+TOP+8),base=painter(c),ox=12-b.x,oy=TOP-b.y,P=(x,y,w,h,col)=>base(x+ox,y+oy,w,h,col);
 b.cv=c;b.cx=b.x-12;b.cy=b.y-TOP;b.wins=[];
 const rh=b.st==="thatch"||b.st==="barn"?24:28,wy=b.y+rh-3,x0=b.x,x1=b.x+b.w,yb=b.y+b.h;
 const stoneCol=(x,y,s)=>{const row=Math.floor((y-wy)/5),off=(row%2)*4,m=(y-wy)%5===0||(x+off)%9===0;return m?"#5b554c":["#8f8a80","#9a958a","#857f75","#a39d91"][hash((x+off)/9|0,row,s)*4|0]};
 // muros
 for(let y=wy;y<yb;y++)for(let x=x0;x<x1;x++){let col;
  if(b.st==="stone")col=stoneCol(x,y,24);
  else if(b.st==="barn")col=(x-x0)%6===0?"#4a2a18":(hash(x,y,25)<.1?"#6a3a22":"#7a4a2a");
  else if(b.st==="odd")col=y<wy+(yb-wy)*.5?((x-x0)%12===0||(y-wy)%10===0?"#3e5a5e":((x-x0)%12===2&&(y-wy)%10===2?"#c9d6d6":(hash(x,y,26)<.12?"#6f9a9a":"#5f8a8a"))):stoneCol(x,y,27);
  else col=hash(x,y,21)<.15?"#cbbf9f":"#d8ccb0";
  if(y>=yb-6&&b.st!=="stone"&&b.st!=="odd")col=stoneCol(x,y,23);P(x,y,1,1,col)}
 if(b.st==="timber"){const beam="#5a3a22",bays=Math.max(3,Math.round(b.w/26)),bw=b.w/bays,mid=wy+Math.round((yb-7-wy)/2);
  P(x0,wy,b.w,2,beam);P(x0,mid,b.w,2,beam);P(x0,yb-8,b.w,2,beam);for(let i=0;i<=bays;i++)P(Math.round(x0+i*bw)-(i===bays?2:0),wy,2,yb-7-wy,beam);
  for(let i=0;i<bays;i++){const bx=Math.round(x0+i*bw)+2,ex=Math.round(x0+(i+1)*bw)-1,cxb=(bx+ex)/2;if(Math.abs(cxb-b.dx)<11)continue;
   if(i%2===0)for(let k=0;k<mid-wy-2;k++)P(Math.round(bx+k*(ex-bx)/(mid-wy-2)),mid-1-k,2,1,beam);
   const wx=Math.round(cxb-5),wy2=mid+3;if(wy2+10<yb-8){P(wx-1,wy2-1,12,12,"#3b2414");b.wins.push({x:wx,y:wy2,w:10,h:10,k:"warm"});P(wx-2,wy2+10,14,2,beam)}}}
 if(b.st==="thatch"){P(x0,wy,2,yb-wy,"#5a3a22");P(x1-2,wy,2,yb-wy,"#5a3a22");P(x0,wy,b.w,2,"#5a3a22");const wx=b.dx+(b.w>46?12:9);P(wx-1,wy+7,9,9,"#3b2414");b.wins.push({x:wx,y:wy+8,w:7,h:7,k:"warm"})}
 if(b.st==="stone"&&!b.tower||b.id==="cuar"){const n=Math.max(2,Math.round(b.w/34));for(let i=0;i<n;i++){const wx=Math.round(x0+(i+.5)*b.w/n)-3;if(Math.abs(wx+3-b.dx)<14)continue;P(wx-1,wy+8,8,14,"#3b2414");P(wx,wy+7,6,1,"#3b2414");b.wins.push({x:wx,y:wy+9,w:6,h:12,k:"warm"})}}
 if(b.st==="odd"){[[x0+14,wy+10],[x1-26,wy+10]].forEach(([x,y],i)=>{for(let yy=-6;yy<=6;yy++)for(let xx=-6;xx<=6;xx++){const d=Math.hypot(xx,yy);if(d<=6.5&&d>4.5)P(x+6+xx,y+6+yy,1,1,"#b8892b")}b.wins.push({x:x+2,y:y+2,w:9,h:9,k:"neon",round:1,i})});
  for(let x=x0+2;x<x1-2;x+=4)P(x,wy+(yb-wy)*.5|0,2,1,"#b8892b")}
 if(b.st==="barn"){P(x0+6,wy+4,12,10,"#3b2414");P(x0+7,wy+5,10,8,"#d0aa52");P(x1-18,wy+4,12,10,"#3b2414")}
 // puerta
 const dw=b.dw||14,dx=Math.round(b.dx-dw/2),dh=b.st==="thatch"?15:b.dw?22:19,dy=yb-dh;
 P(dx-1,dy-1,dw+2,dh+1,"#3b2414");
 for(let y=dy;y<yb;y++)for(let x=dx;x<dx+dw;x++){const ar=y-dy<3&&(Math.abs(x-(dx+dw/2-.5))>dw/2-(y-dy+1)*2);if(ar){P(x,y,1,1,"#3b2414");continue}P(x,y,1,1,b.st==="odd"?((x-dx)%5===4||(y-dy)%6===5?"#2e4a50":"#4f7478"):(x-dx)%4===3?"#3b2414":"#6b4426")}
 if(b.st==="barn"){for(let k=0;k<dh;k++){P(dx+Math.round(k*dw/dh),dy+k,2,1,"#3b2414");P(dx+dw-2-Math.round(k*dw/dh),dy+k,2,1,"#3b2414")}P(b.dx,dy,1,dh,"#2a1d12")}
 if(b.dw===18)P(b.dx,dy,1,dh,"#2a1d12");
 P(dx+dw-4,dy+Math.round(dh/2),2,2,b.st==="odd"?"#7fe0ff":"#d4a640");P(dx-3,yb,dw+6,3,"#8a8478");P(dx-3,yb+2,dw+6,1,"#5b554c");
 if(b.icon){const sx=dx+dw+4,sy=dy-1;P(sx,sy,14,1,"#2a1d12");P(sx+2,sy+1,1,2,"#2a1d12");P(sx+11,sy+1,1,2,"#2a1d12");P(sx,sy+3,14,10,b.st==="odd"?"#2e4a50":"#6b4426");P(sx,sy+3,14,1,"#8a5a2b");icon(P,b.icon,sx,sy+3)}
 // techo
 for(let y=0;y<rh;y++){const inset=y<6?(6-y)*2:0,row=Math.floor(y/3),off=(row%2)*3;for(let x=x0-5+inset;x<x1+5-inset;x++){let col=b.roof;
  if(b.st==="thatch"||b.st==="barn"){col=hash(x,y,33)<.35?dk(b.roof,.18):hash(x,y,34)<.15?lt(b.roof,.18):b.roof;if((x*7+y)%11===0)col=dk(b.roof,.3);if(y===rh-1&&hash(x,0,35)<.5)col=dk(b.roof,.35)}
  else if(b.st==="odd"){col=(x-x0)%10===0?dk(b.roof,.35):(y%7===0?dk(b.roof,.2):((x-x0)%10===2&&y%7===2?"#c9d6d6":(hash(x,y,36)<.08?"#8ab8a8":b.roof)))}
  else{if(y%3===2)col=dk(b.roof,.35);else if((x+off)%6===0)col=dk(b.roof,.25);else if(y%3===0)col=lt(b.roof,.12);if(hash(x,y,31)<.06)col=dk(b.roof,.15)}
  if(y<2)col=dk(b.roof,.45);P(x,b.y+y,1,1,col)}}
 P(x0-5,b.y+rh,b.w+10,1,dk(b.roof,.55));P(x0,b.y+rh+1,b.w,2,"#0000002e");
 if(b.chim){const cx=x1-24;for(let y=b.y-12;y<b.y+8;y++)for(let x=cx;x<cx+8;x++)P(x,y,1,1,b.st==="odd"?((y%4===0)?"#5b6a6e":"#8a9a9e"):((y%3===0||x===cx+4&&y%6<3)?"#5b554c":"#8a8478"));P(cx-1,b.y-13,10,2,b.st==="odd"?"#b8892b":"#5b554c");SMOKE.push({x:cx+4,y:b.y-14,white:b.st==="odd"})}
 if(b.tower==="bell"){const tx=x0+8,tw=30,ty=b.y-58;for(let y=ty;y<yb;y++)for(let x=tx;x<tx+tw;x++)P(x,y,1,1,x>tx+tw-4?dk(stoneCol(x,y,28),.2):stoneCol(x,y,28));
  P(tx+8,ty+8,14,16,"#1a1410");P(tx+8,ty+7,14,1,"#3b2414");BELL.x=tx+15;BELL.y=ty+10;
  for(let y=0;y<24;y++){const w=Math.max(1,Math.round((y/24)*19));P(tx+15-w,ty-24+y,2*w,1,y%3===2?dk(b.roof,.3):b.roof)}P(tx+14,ty-31,2,8,"#d4a640");P(tx+11,ty-28,8,2,"#d4a640");
  const rx=b.dx+28,ry=wy+16;for(let yy=-7;yy<=7;yy++)for(let xx=-7;xx<=7;xx++){const d=Math.hypot(xx,yy);if(d<=7.4)P(rx+xx,ry+yy,1,1,d>5.6?"#5b554c":((xx+yy)%3===0?"#3e5470":["#a8271d","#2e4f7a","#c9a64a"][(Math.abs(xx)+Math.abs(yy))%3]))}
  [[x0+48,wy+10],[x1-16,wy+10]].forEach(([wx,wy2])=>{P(wx-1,wy2-1,8,16,"#3b2414");b.wins.push({x:wx,y:wy2,w:6,h:14,k:"church"})})}
 if(b.tower==="watch"){const tx=x1-24,tw=24,ty=b.y-46;for(let y=ty;y<yb;y++)for(let x=tx;x<tx+tw;x++)P(x,y,1,1,x>tx+tw-4?dk(stoneCol(x,y,29),.2):stoneCol(x,y,29));
  for(let x=tx-2;x<tx+tw+2;x+=6)P(x,ty-5,4,5,"#8f8a80");P(tx-2,ty,tw+4,2,"#5b554c");P(tx+10,ty+12,4,8,"#1a1410");P(tx+11,ty-22,1,18,"#2a2422");FLAGS.push({x:tx+12,y:ty-22,col:"#a8271d"})}
 if(b.id==="arc"){P(x0+20,b.y-20,1,22,"#3a3230");P(x0+16,b.y-20,9,1,"#3a3230");ANT.x=x0+20;ANT.y=b.y-22}
 outline(c,"#1a120e");
 b.wins.forEach(w=>WIN.push(w));
}
function icon(P,k,x,y){const I={book:()=>{P(x+3,y+2,8,5,"#7a2430");P(x+4,y+3,6,3,"#efe6d4");P(x+7,y+2,1,5,"#3b2414")},mug:()=>{P(x+4,y+3,5,5,"#9aa0a6");P(x+4,y+2,5,1,"#f2efe2");P(x+9,y+4,2,3,"#9aa0a6")},rose:()=>{P(x+5,y+2,4,3,"#c0262d");P(x+6,y+5,1,3,"#3f7d3a");P(x+7,y+6,2,1,"#3f7d3a")},anvil:()=>{P(x+3,y+3,8,2,"#3a3a3a");P(x+5,y+5,4,2,"#3a3a3a");P(x+4,y+7,6,1,"#3a3a3a")},shield:()=>{P(x+4,y+2,6,5,"#a8271d");P(x+5,y+7,4,1,"#a8271d");P(x+6,y+8,2,1,"#a8271d");P(x+6,y+3,2,4,"#d4a640")},joy:()=>{P(x+3,y+4,8,4,"#3a3a3a");P(x+4,y+5,1,2,"#efe6d4");P(x+3,y+6,3,1,"#efe6d4");P(x+8,y+5,1,1,"#c0262d");P(x+9,y+6,1,1,"#c0262d")}};(I[k]||(()=>{}))()}
BUILD.forEach(building);
if(BUILD.find(b=>b.id==="forja"))LAMPS.push({x:BUILD[5].x+BUILD[5].w-18,y:BUILD[5].y+40,w:8,h:6,c:["#ff7a1a","#ffb347"]});
LAMPS.push({x:BUILD[4].dx-12,y:BUILD[4].y+BUILD[4].h-16,w:3,h:4,c:["#c0262d","#ff5a5a"]});

/* ---------- utilería y árboles ---------- */
const PROPS=[];const prop=(k,x,y,solid)=>PROPS.push({k,x,y,s:solid});
prop("cad",CAD.x+31,CAD.y+44,[CAD.x,CAD.y+12,54,30]);
prop("pillory",426,272,[421,264,10,8]);prop("well",424,322,[414,310,22,12]);prop("board",318,330,[311,322,24,8]);
prop("stallA",296,248,[284,236,26,12]);prop("stallB",300,292,[288,280,26,12]);prop("stallC",424,232,[412,220,26,12]);
[[466,218],[475,218],[548,212]].forEach(([x,y])=>prop("barrel",x,y,[x-5,y-6,10,6]));prop("crate",540,214,[535,208,11,6]);
prop("cart",252,400,[238,392,28,8]);prop("hay",330,470,[322,463,16,7]);prop("hay",312,476,[304,469,16,7]);
prop("bench",400,360,null);prop("bench",330,200,null);prop("flower",462,470,null);prop("flower",530,470,null);prop("flower",130,146,null);
prop("scare",78,380,null);
[[338,200],[402,200],[300,338],[444,338],[560,262],[386,438],[214,160],[500,232],[626,262]].forEach(([x,y])=>prop("lamp",x,y,[x-2,y-3,5,3]));
for(let x=FIELD.x;x<FIELD.x+FIELD.w;x+=30){prop("fenceH",x+15,FIELD.y-1,null);prop("fenceH",x+15,FIELD.y+FIELD.h+6,null)}
for(let x=CEM.x;x<CEM.x+CEM.w;x+=30)prop("fenceH",x+15,CEM.y+CEM.h+6,null);
const TREES=[];
const freeSpot=(x,y,pad)=>{if(inPlaza(x,y,pad+10))return false;if(roadD(x,y)<pad)return false;if(polyD(x,y,RIVER)<RW+pad+2)return false;if(y>WALLY-6)return false;if(x>FIELD.x-pad&&x<FIELD.x+FIELD.w+pad&&y>FIELD.y-pad&&y<FIELD.y+FIELD.h+pad+6)return false;
 for(const b of BUILD)if(x>b.x-pad-6&&x<b.x+b.w+pad+6&&y>b.y-pad&&y<b.y+b.h+pad+16)return false;for(const p of PROPS)if(Math.hypot(p.x-x,p.y-y)<pad+12)return false;
 if(Math.hypot(x-WHEEL.x,y-WHEEL.y)<pad+22)return false;return true};
for(let x=0;x<W;x+=14){TREES.push({x:x+hash(x,1,51)*8,y:8+hash(x,2,51)*8,v:x%3})}
for(let y=24;y<WALLY;y+=15){TREES.push({x:4+hash(y,5,51)*6,y,v:y%3});TREES.push({x:W-4-hash(y,6,51)*6,y,v:(y+2)%3})}
for(let i=0;i<160;i++){const x=16+hash(i,7,52)*(W-32),y=22+hash(i,8,52)*(WALLY-40);if(freeSpot(x,y,8)&&!TREES.some(t=>Math.hypot(t.x-x,t.y-y)<17))TREES.push({x,y,v:(x>CEM.x-30&&x<CEM.x+CEM.w+30&&y<CEM.y+CEM.h+20)?3:i%3})}
const forest=(()=>{const c=mk(64,52),g2=c.getContext("2d");g2.fillStyle="#22391d";g2.fillRect(0,0,64,52);[[-6,-14,0],[18,-10,1],[42,-14,2],[6,6,1],[30,10,2],[54,6,0],[-6,20,2],[18,26,0],[42,22,1]].forEach(([x,y,v])=>g2.drawImage(TREE_SPR[v],x,y));return c})();
const bush=spr(12,9,r=>{for(let y=0;y<9;y++)for(let x=0;x<12;x++){const d=((x-5.5)/6)**2+((y-5)/4.5)**2;if(d<1)r(x,y,1,1,y<4?"#55874a":"#3e6b3c")}r(3,3,1,1,"#c0262d");r(8,2,1,1,"#e9d66b")},"#1a1f12");
for(let i=0;i<70;i++){const x=16+hash(i,9,53)*(W-32),y=24+hash(i,10,53)*(WALLY-40);if(freeSpot(x,y,4))gg.drawImage(bush,Math.round(x-6),Math.round(y-8))}

/* ---------- colisiones ---------- */
function blocked(x,y){
 if(x<8||x>W-8||y<20||y>WALLY-4)return true;
 const rd=polyD(x,y,RIVER);if(rd<RW+2&&!(y>BRIDGE.y0+3&&y<BRIDGE.y1-1))return true;
 if(y>BRIDGE.y0&&y<BRIDGE.y1&&rd<RW+4&&(y<BRIDGE.y0+3||y>BRIDGE.y1-1))return true;
 for(const b of BUILD)if(x>b.x-2&&x<b.x+b.w+2&&y>b.y+8&&y<b.y+b.h+1)return true;
 for(const p of PROPS)if(p.s&&x>p.s[0]&&x<p.s[0]+p.s[2]&&y>p.s[1]&&y<p.s[1]+p.s[3])return true;
 if(x>FIELD.x-2&&x<FIELD.x+FIELD.w+2&&y>FIELD.y&&y<FIELD.y+FIELD.h+6)return true;
 if(x>CEM.x-2&&x<CEM.x+CEM.w+2&&y>CEM.y&&y<CEM.y+CEM.h+6)return true;
 if(Math.hypot(x-WHEEL.x,(y-WHEEL.y-8)*1.4)<16)return true;
 for(const t of TREES)if(Math.hypot(x-t.x,(y-t.y)*1.6)<5)return true;return false}

/* ---------- agua animada ---------- */
const rb=[560,0,60,H],RF=[0,1,2,3].map(f=>{const c=mk(rb[2],H),r=painter(c);for(let y=0;y<H;y++){if(y>BRIDGE.y0-1&&y<BRIDGE.y1+1)continue;const cx=riverX(y);for(let x=Math.floor(cx-RW+1);x<cx+RW-1;x++){const d=Math.abs(x-cx);if(d>RW-2.5)continue;const v=Math.sin((y+f*4)*.35+x*.6)+Math.sin((y-f*6)*.21-x*.3);if(v>1.45)r(x-rb[0],y,1,1,"#8fc4e0");else if(v>1.1)r(x-rb[0],y,1,1,"#5a9cc0")}}return c});
const bridge=spr(48,22,r=>{for(let y=2;y<18;y++)r(2,y,44,1,(y%3===0)?"#5a3a22":(hash(y,0,93)<.5?"#8a6242":"#7a5232"));r(0,0,48,2,"#6b4426");r(0,18,48,2,"#6b4426");for(let x=0;x<48;x+=8){r(x,0,2,4,"#5a3a22");r(x,17,2,5,"#5a3a22")}});
const millWheel={x:599,y:72};

/* ---------- aldeanos ---------- */
const N=(o)=>PX.norm(o);
const NPCS=[
 {id:"preg",n:"Anselmo el Pregonero",of:"Pregonero",L:N({to:1,tc:0,hat:7,cc:2,be:1,ha:2,hc:3,sk:1,ac:5,sh:2}),pos:[312,340],lines:["¡Oíd, oíd! Hay crónica nueva en la Biblioteca.","Por bando del Concejo: nada de espadas desenvainadas en la taberna.","El Juicio del Pueblo está abierto. ¡Votad en el cadalso!","El Sr. Milton busca topos sanos. Paga en monedas que nadie conoce."]},
 {id:"verd",n:"El Verdugo",of:"Verdugo",L:N({hat:1,cc:9,to:2,tc:9,ac:1,sk:2,pc:9,sh:1,shc:3}),pos:[388,222],lines:["Yo no juzgo. El pueblo juzga.","El cadalso espera el veredicto.","Ni una gota de prisa. La justicia camina despacio."]},
 {id:"milt",n:"Sr. Milton",of:"Inventor del futuro",L:N({ha:7,hc:8,mk:[4],to:1,tc:5,ca:2,cc:7,ac:3,sk:0,sh:4,shc:3,ey:1,ec:2,mo:1}),pos:[650,238],lines:["¡Cuidado con los cables! Llevan rayos embotellados.","Cada topo da tres voltios. Diez topos, una partida.","Vengo de dentro de mil años... o de hace treinta. El Tempoverso marea.","Mis consolas no son brujería. Bueno, un poquito."]},
 {id:"frai",n:"Fray Bartolo",of:"Fraile",L:N({ha:8,hc:2,to:4,tc:1,ac:5,sk:1,sh:3}),path:[[370,158],[362,170],[330,206],[240,174],[176,152],[240,174],[330,206],[362,170]],spd:14,lines:["Paz y bien. ¿Ya leíste lo de la campana?","Copio crónicas de día y las escondo de noche.","Dicen que el inventor habla con cajas que brillan."]},
 {id:"g1",n:"Guardia Rui",of:"Guardia",L:N({hat:4,to:3,tc:0,ac:7,ca:1,cc:0,sk:3,sh:1,shc:0}),path:[[370,360],[372,430],[372,486],[372,430]],spd:12,lines:["Circule, ciudadano.","Nadie sale del burgo sin que yo lo vea.","Dicen que el inventor es brujo. Yo solo vigilo."]},
 {id:"g2",n:"Guardia Mencía",of:"Guardia",L:N({hat:4,to:3,tc:5,ac:1,sk:1,sh:1,ha:5,hc:6}),path:[[300,250],[322,214],[370,206],[418,214],[446,258],[430,318],[370,346],[312,318],[300,250]],spd:16,lines:["La plaza está tranquila. Por ahora.","Si ves al reo escapar, grita.","El sargento quiere una torre más alta. Siempre quiere algo."]},
 {id:"mart",n:"Marta la Panadera",of:"Panadera",L:N({hat:6,to:5,tc:2,sk:3,mo:1}),pos:[296,236],lines:["¡Pan de centeno, recién salido!","Inés me trae la harina del molino.","Hoy no fío. Mañana tampoco."]},
 {id:"ped",n:"Pedro el Tendero",of:"Mercader",L:N({hat:2,to:1,tc:3,be:3,hc:1,sk:2,ac:3}),pos:[300,280],lines:["Telas de Flandes, especias de Oriente… o casi.","Lo que no tengo, lo consigo. Lo que consigo, lo cobro."]},
 {id:"bria",n:"Brianda la Herrera",of:"Herrera",L:N({ha:5,hc:6,to:2,mk:[1],sk:2,sh:1,shc:0}),pos:[220,404],lines:["La espada sigue clavada en mi puerta. Nadie la ha merecido.","Si vas a pelear, que sea con buen acero.","El inventor me pidió engranes. Raro encargo."]},
 {id:"gonz",n:"Gonzalo el Tabernero",of:"Tabernero",L:N({ha:0,be:3,hc:1,to:0,tc:10,sk:1,fs:1}),pos:[496,226],lines:["Pasa, que la cerveza no se bebe sola.","Aquí se cuentan las mejores historias del Tempoverso.","El que rompe jarra, paga jarra."]},
 {id:"ines",n:"Inés la Molinera",of:"Molinera",L:N({ha:6,hc:4,to:5,tc:10,sk:0,ey:1,ec:3}),pos:[548,106],lines:["Fui yo quien tocó la campana aquella noche.","El río no para, y el molino tampoco.","¿Topos que dan luz? Yo prefiero el agua."]},
 {id:"ald1",n:"Tomás el Aldeano",of:"Campesino",L:N({hat:3,cc:3,to:0,tc:8,be:7,hc:2,sk:4}),path:[[150,290],[196,262],[248,238],[290,250],[248,238],[196,262]],spd:11,lines:["Este año la cosecha viene buena.","¿Has visto al espantapájaros? Juraría que se movió."]},
 {id:"ald2",n:"Leonor",of:"Aldeana",L:N({ha:4,hc:2,to:5,tc:7,sk:2,ac:5}),path:[[450,290],[494,340],[470,380],[420,360],[440,320]],spd:10,lines:["Voy a la posada… a dejar un recado, nada más.","Dicen que en la arcade hay caballeros que no sangran."]}
];

/* ---------- animales ---------- */
const ASPR={
 hen:[0,1].map(f=>spr(8,8,r=>{r(1,2,5,4,"#f2efe2");r(5,1,2,2,"#f2efe2");r(6,0,1,1,"#c0262d");r(7,2,1,1,"#e0a030");r(5,2,1,1,"#1a1210");r(0,3,1,2,"#d8d2c4");r(2+f,6,1,2,"#e0a030");r(4-f,6,1,2,"#e0a030")})),
 duck:[0,1].map(f=>spr(9,6,r=>{r(1,2,6,3,"#8a6242");r(5,0,3,3,"#2f6a3a");r(8,1,1,1,"#e0a030");r(6,1,1,1,"#1a1210");r(1,2+f,2,1,"#6b4426")})),
 crow:[0,1].map(f=>spr(7,6,r=>{r(1,2,4,3,"#1c1a22");r(4,1,2,2,"#1c1a22");r(6,2,1,1,"#c9a64a");if(f)r(0,0,3,2,"#2a2834");else r(1,3,3,1,"#2a2834")})),
 cat:spr(11,7,r=>{r(1,2,8,4,"#d07a32");r(7,1,3,3,"#d07a32");r(7,0,1,1,"#d07a32");r(9,0,1,1,"#d07a32");r(0,4,2,2,"#d07a32");r(3,3,1,2,"#a85a22");r(5,3,1,2,"#a85a22")}),
 horse:[0,1].map(f=>spr(22,18,r=>{r(3,5,14,7,"#7a4a2a");r(15,1,4,6,"#7a4a2a");r(17,0,2,2,"#5a3a22");r(14,1,2,6,"#3b2414");r(18,3,1,1,"#1a1210");r(4,12,2,5,"#5a3a22");r(14,12,2,5,"#5a3a22");r(7,12,2,5,"#7a4a2a");r(11,12,2,5,"#7a4a2a");r(1,5+f,2,6,"#3b2414")}))
};
const ANIM=[];
for(let i=0;i<5;i++)ANIM.push({k:"hen",x:90+i*12,y:170+i*4,hx:96,hy:178,r:26,t:0,vx:0,vy:0,f:0});
for(let i=0;i<3;i++)ANIM.push({k:"hen",x:270+i*9,y:170,hx:275,hy:172,r:18,t:0,vx:0,vy:0,f:0});
for(let i=0;i<3;i++)ANIM.push({k:"duck",y:330+i*40,ph:i*1.7});
ANIM.push({k:"cat",x:470,y:476});ANIM.push({k:"horse",x:214,y:470});
const CROWS=[{x:CAD.x+8,y:CAD.y-14,ph:0},{x:CAD.x+40,y:CAD.y-14,ph:2.1}];

return{W,H,ground,BUILD,PROPS,SPR,TREES,TREE_SPR,forest,blocked,inPlaza,PL,CAD,WHEEL,millWheel,RF,rb,bridge,BRIDGE,riverX,WIN,LAMPS,SMOKE,FLAGS,BELL,ANT,NPCS,ASPR,ANIM,CROWS,WALLY,polyD,ROADS};
})();
