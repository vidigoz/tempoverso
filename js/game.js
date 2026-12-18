{
const $=s=>document.querySelector(s);
const {mix,dk,lt,mk,hash}=PX;
const Wd=WORLD,W=Wd.W,H=Wd.H;
const STORIES=CONTENIDO.historias;
const N=o=>PX.norm(o);
const CASES=CONTENIDO.reos.map(c=>({...c,L:N(c.L)}));
const SENT=["La horca","La picota","El destierro","El perdón"];
const CARTS=CONTENIDO.cartuchos;
let hero=null,db=null,room=null,user=null,uid=null,canMod=false;
const NS=window.BURGO_NS||"";
const store={get(k){try{return JSON.parse(localStorage.getItem(NS+k))}catch(e){return null}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const e=$("#toast");e.textContent=t;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.opacity=0,3200)};
const cleanHero=h=>({...PX.norm(h&&h.L),n:String((h&&h.n)||"Viajero").slice(0,18),of:String((h&&h.of)||PX.OFICIOS[0]).slice(0,20)});
const lookOf=h=>{const o={...h};delete o.n;delete o.of;return o};

/* ================= sonido (sintetizado) ================= */
let AC=null;
function unlockAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}
addEventListener("pointerdown",unlockAudio,{once:true});addEventListener("keydown",unlockAudio,{once:true});
function tone(f,dur,vol,type="sine",when=0){if(!AC)return;const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur)}
function bellSound(v=.25){[220,440,523,660,880].forEach((f,i)=>tone(f,3.2-i*.4,v/(i+1)));[0,1.4].forEach(w=>[220,440].forEach(f=>tone(f,2.4,v*.5,"sine",w)))}
function drumSound(v=.2,n=16){if(!AC)return;for(let i=0;i<n;i++){const t=AC.currentTime+i*.12,b=AC.createBuffer(1,2205,44100),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*Math.exp(-k/400);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v*(i%4===0?1.4:.7);s.connect(g).connect(AC.destination);s.start(t)}}
function cheerSound(v=.12){if(!AC)return;const b=AC.createBuffer(1,44100*1.6,44100),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*Math.sin(Math.PI*k/d.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type="bandpass";f.frequency.value=900;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start()}

/* ================= render ================= */
const cv=$("#cv"),ctx=cv.getContext("2d"),stage=$("#stage");
let S=3,cam={x:0,y:0},fpat=null;
function resize(){const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);S=Math.max(2,Math.min(6,Math.floor(Math.min(cv.width/(cv.width>cv.height?320:220),cv.height/170))));cv.style.width=r.width+"px";cv.style.height=r.height+"px"}
new ResizeObserver(resize).observe(stage);
const me={x:372,y:384,d:0,walk:false,tx:null,ty:null,say:"",st:0};
{for(let i=0;i<20;i++){const x=372+(Math.random()*2-1)*28,y=384+(Math.random()*2-1)*10;if(!Wd.blocked(x,y)){me.x=x;me.y=y;break}}}
const smoke=[],fx=[];let near=null,lastSent=0;
const keys={};
addEventListener("keydown",e=>{if(e.target.tagName==="INPUT"||e.target.tagName==="SELECT")return;const k=e.key.toLowerCase();keys[k]=1;if(k.startsWith("arrow")&&!openId)e.preventDefault();if((k==="e"||k==="enter")&&near&&!openId)near.act()});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=0);
function toWorld(e){const r=cv.getBoundingClientRect(),d=cv.width/r.width;return{x:(e.clientX-r.left)*d/S+cam.x,y:(e.clientY-r.top)*d/S+cam.y}}
const hitChar=(p,x,y)=>Math.abs(p.x-x)<8&&p.y<y+2&&p.y>y-28;
cv.addEventListener("pointerdown",e=>{if(!hero)return;const p=toWorld(e);
 for(const o of others.values())if(hitChar(p,o.x,o.y)){showProfile(o.h,o.zn);return}
 const now=Date.now();for(const n of Wd.NPCS){const q=npcPos(n,now);if(hitChar(p,q.x,q.y)){talk(n);return}}
 if(hitChar(p,me.x,me.y)){showProfile(hero,zoneOf(me.x,me.y));return}
 me.tx=p.x;me.ty=p.y});
$("#hintBtn").onclick=()=>near&&near.act();

/* ---------- puntos de interacción ---------- */
const SPOTS=[];
Wd.BUILD.forEach(b=>{if(b.door)SPOTS.push({x:b.dx,y:b.dy,r:14,label:b.name,act:()=>openOv(b.door)});else SPOTS.push({x:b.dx,y:b.dy,r:14,label:b.name||"Casa de aldeanos",btn:"Tocar",act:()=>toast(b.msg)})});
SPOTS.push({x:410,y:240,r:22,label:"Cadalso · Juicio del Pueblo",act:()=>openOv("ovJuicio")});
SPOTS.push({x:318,y:342,r:16,label:"Tablón del Pregonero",btn:"Leer",act:()=>openOv("ovTab")});
SPOTS.push({x:424,y:332,r:16,label:"Pozo",btn:"Mirar",act:()=>toast("Echas una moneda al pozo. Algo brilla en el fondo… parece un cartucho.")});
SPOTS.push({x:426,y:284,r:14,label:"Picota",btn:"Mirar",act:()=>toast("La picota está vacía. Por ahora.")});
SPOTS.push({x:Wd.WHEEL.x,y:Wd.WHEEL.y+24,r:20,label:"Rueda de topos",btn:"Mirar",act:()=>toast("Siete topos corren sin parar. Un letrero dice: «NO MOLESTAR A LOS TOPOS. —M.»")});
SPOTS.push({x:372,y:488,r:18,label:"Puerta del burgo",btn:"Mirar",act:()=>toast("Más allá de la muralla empieza el Tempoverso. Aún no es seguro salir.")});
SPOTS.push({x:80,y:392,r:20,label:"Campos de centeno",btn:"Mirar",act:()=>toast("El espantapájaros te sigue con la mirada. Juras que antes estaba mirando al otro lado.")});

/* ---------- aldeanos ---------- */
Wd.NPCS.forEach(n=>{if(n.path){const p=[...n.path,n.path[0]];n.segs=[];n.len=0;for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);n.segs.push([p[i],p[i+1],l]);n.len+=l}}n.li=0});
function dirOf(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0)}
function npcPos(n,now){if(!n.path)return{x:n.pos[0],y:n.pos[1],d:0,m:0};let s=(now/1000*n.spd+n.len*hash(n.id.length,7,3))%n.len;
 const cyc=Math.floor((now/1000*n.spd)/n.len);for(const [a,b,l] of n.segs){if(s<=l){const t=s/l;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,d:dirOf(b[0]-a[0],b[1]-a[1]),m:1}}s-=l}const e=n.segs[0][0];return{x:e[0],y:e[1],d:0,m:0}}
function ambient(now){const slot=Math.floor(now/6500),i=Math.floor(hash(slot,1,77)*Wd.NPCS.length),n=Wd.NPCS[i];if((now%6500)>5000)return null;return{n,line:n.lines[Math.floor(hash(slot,2,77)*n.lines.length)]}}
let dlgT=null;
function talk(n){const L=n.lines[n.li++%n.lines.length];const c=$("#dlgC");c.width=64;c.height=64;paint(c,PX.portrait(n.L));$("#dlgN").textContent=n.n;$("#dlgO").textContent=n.of;$("#dlgT").textContent=L;$("#dlg").classList.add("on");clearTimeout(dlgT);dlgT=setTimeout(()=>$("#dlg").classList.remove("on"),7000)}
$("#dlgX").onclick=()=>$("#dlg").classList.remove("on");

/* ---------- animales ---------- */
function stepAnimals(dt,t){for(const a of Wd.ANIM){if(a.k!=="hen")continue;a.t-=dt;if(a.t<=0){a.t=.6+Math.random()*2;const go=Math.random()<.55;const ang=Math.random()*6.28;a.vx=go?Math.cos(ang)*9:0;a.vy=go?Math.sin(ang)*6:0;if(Math.hypot(a.x-a.hx,a.y-a.hy)>a.r){a.vx=(a.hx-a.x)*.4;a.vy=(a.hy-a.y)*.4}}
 const nx=a.x+a.vx*dt,ny=a.y+a.vy*dt;if(!Wd.blocked(nx,ny)){a.x=nx;a.y=ny}else a.t=0;if(Math.hypot(a.x-me.x,a.y-me.y)<10){a.vx=(a.x-me.x)*3;a.vy=(a.y-me.y)*3;a.t=.4}a.f=(a.vx||a.vy)?Math.floor(t*8)%2:0}}

/* ---------- juicio y ejecución ---------- */
let live={case:0,state:"idle",sentence:0,t0:0},votes=[],myVote=null;
const EXEC_LEN=21;
function lerpPath(pts,tt){if(tt<=pts[0][2])return{x:pts[0][0],y:pts[0][1],m:0,d:0};for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(tt<=b[2]){const k=(tt-a[2])/(b[2]-a[2]);return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,m:1,d:dirOf(b[0]-a[0],b[1]-a[1])}}}const l=pts[pts.length-1];return{x:l[0],y:l[1],m:0,d:0}}
const IN=[[424,262,0],[404,238,1.6],[400,224,2.6],[369,222,4.2]];
function execState(now){if(live.state!=="run")return null;const s=(now-live.t0)/1000;if(s<0||s>EXEC_LEN)return null;const k=live.sentence|0,c=CASES[live.case%CASES.length];let p=lerpPath(IN,s),clip=null,gone=false,trap=false;
 if(s>6){if(k===0){trap=s>8.5;if(s>8.5){const dd=Math.min(1,(s-8.5)/.5);p={x:369,y:222+dd*30,d:0,m:0};clip=214}if(s>9.2)gone=true}
  if(k===1)p=lerpPath([[369,222,6],[400,224,7],[404,238,7.8],[426,262,8.8],[426,271,9.4]],s);
  if(k===2){p=lerpPath([[369,222,6],[400,224,7],[404,238,7.8],[420,260,8.6],[372,346,12],[372,488,17.5]],s);if(s>17.5)gone=true}
  if(k===3){p=lerpPath([[369,222,8],[400,224,9],[404,238,9.8],[440,248,11],[500,226,14]],s);if(s>14)gone=true}}
 return{s,k,c,p,clip,gone,trap}}
function startExec(){if(!canMod)return;const tally=countVotes(),k=tally.indexOf(Math.max(...tally));const v={case:live.case|0,state:"run",sentence:k,t0:Date.now()};if(db){db.collection("live").doc("cadalso").set(v).catch(()=>toast("No se pudo dar la orden."))}else{live=v;onExecStart()}}
function nextCase(){if(!canMod)return;const v={case:((live.case|0)+1)%CASES.length,state:"idle",sentence:0,t0:0};if(db)db.collection("live").doc("cadalso").set(v).catch(()=>{});else{live=v;renderJuicio()}}
let lastExecT0=0;
function onExecStart(){if(live.t0===lastExecT0)return;lastExecT0=live.t0;if(Date.now()-live.t0>EXEC_LEN*1000)return;const c=CASES[live.case%CASES.length];toast("¡Ejecución pública en la Plaza del Cadalso! "+c.n+": "+SENT[live.sentence|0].toLowerCase()+".");
 const dist=Math.hypot(me.x-370,me.y-250),v=dist<200?1:.35;drumSound(.18*v,40);if(live.sentence===3)setTimeout(()=>cheerSound(.14*v),9000);else if(live.sentence===0)setTimeout(()=>cheerSound(.08*v),9500);renderJuicio()}
function countVotes(){const t=[0,0,0,0];votes.forEach(v=>{if(v.k===(live.case|0)&&v.c>=0&&v.c<4)t[v.c]++});return t}
function vote(i){myVote=i;if(db&&uid){db.collection("votos").doc(uid).set({k:live.case|0,c:i,t:Date.now()}).catch(()=>toast("Tu voto no se guardó: no tienes permiso."))}else{votes=votes.filter(v=>v.me!==1);votes.push({k:live.case|0,c:i,me:1})}renderJuicio()}

/* ---------- campana ---------- */
let bellT=-99,lastRing=0;
function ring(local){bellT=performance.now()/1000;const d=Math.hypot(me.x-Wd.BELL.x,me.y-Wd.BELL.y);bellSound(d<260?.22:.08);if(!local)toast("¡La campana de Valdeluna repica!")}
function ringBell(){if(Date.now()-lastRing<15000){toast("La cuerda aún se mece. Espera un momento.");return}lastRing=Date.now();if(room){room.emit("campana",{}).catch(()=>ring(true))}else ring(true)}

/* ---------- paso ---------- */
function zoneOf(x,y){if(Wd.inPlaza(x,y))return"la Plaza del Cadalso";if(x>600)return"la orilla del Sr. Milton";if(y<170)return"el barrio de la capilla";if(y>380)return"la puerta del burgo";return"las calles del burgo"}
function step(dt,t){
 let vx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),vy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 if(openId||!hero){vx=vy=0}
 if(vx||vy)me.tx=null;else if(me.tx!=null){const dx=me.tx-me.x,dy=me.ty-me.y,d=Math.hypot(dx,dy);if(d<1.5)me.tx=null;else{vx=dx/d;vy=dy/d}}
 const m=Math.hypot(vx,vy);me.walk=m>0;
 if(m){vx/=m;vy/=m;const s=60*dt;let moved=false;if(!Wd.blocked(me.x+vx*s,me.y)){me.x+=vx*s;moved=true}if(!Wd.blocked(me.x,me.y+vy*s)){me.y+=vy*s;moved=true}if(!moved){me.tx=null;me.walk=false}
  if(!step.moved){step.moved=1;$("#help").style.opacity=0}me.d=dirOf(vx,vy)}
 near=null;let best=1e9;for(const s of SPOTS){const d=Math.hypot(me.x-s.x,me.y-s.y);if(d<s.r&&d<best){best=d;near=s}}
 if(!near){const now=Date.now();for(const n of Wd.NPCS){const q=npcPos(n,now),d=Math.hypot(me.x-q.x,me.y-q.y);if(d<13&&d<best){best=d;near={label:n.n,btn:"Hablar",act:()=>talk(n)}}}}
 const h=$("#hint");if(near&&hero&&!openId){$("#hintTxt").textContent=near.label;$("#hintBtn").textContent=near.btn||"Entrar";h.style.display="flex"}else h.style.display="none";
 if(room&&hero&&t-lastSent>.09){lastSent=t;room.presence({x:Math.round(me.x),y:Math.round(me.y),d:me.d,m:me.walk?1:0}).catch(()=>{})}
 Wd.SMOKE.forEach(s=>{if(Math.random()<dt*6)smoke.push({x:s.x+(Math.random()*4-2),y:s.y,a:1,s:1+Math.random()*1.5,w:s.white})});
 for(let i=smoke.length-1;i>=0;i--){const p=smoke[i];p.y-=dt*9;p.x+=dt*(4+Math.sin(p.y*.2)*3);p.a-=dt*.32;p.s+=dt*.8;if(p.a<=0)smoke.splice(i,1)}
 for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.t>p.life)fx.splice(i,1)}
 stepAnimals(dt,t);
 const ex=execState(Date.now());if(ex){if(ex.k===1&&ex.s>9.5&&ex.s<19&&Math.random()<dt*2.2){const a=Math.random()*6.28,r=34+Math.random()*16,sx=426+Math.cos(a)*r,sy=262+Math.sin(a)*r*.7,T=.7;fx.push({k:"tom",x:sx,y:sy,vx:(426-sx)/T,vy:(250-sy)/T-40,g:115,t:0,life:T})}
  if(ex.k===3&&ex.s>6&&ex.s<7.2&&Math.random()<.6)for(let i=0;i<4;i++)fx.push({k:"conf",x:369,y:200,vx:(Math.random()-.5)*90,vy:-40-Math.random()*50,g:60,t:0,life:2.6,c:["#e9d66b","#a8271d","#2e4f7a","#5e8a3a","#f2efe2"][i]})}
}
const fr=(walk,t,ph)=>walk?[1,0,2,0][Math.floor(t*7+ph)%4]:0;
function night(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;if(h>=7&&h<17.5)return 0;if(h>=17.5&&h<20)return(h-17.5)/2.5;if(h>=5&&h<7)return 1-(h-5)/2;return 1}
let NIGHT=night();setInterval(()=>NIGHT=night(),60000);
function render(t){
 const now=Date.now(),vw=cv.width/S,vh=cv.height/S;
 cam.x=vw>=W?(W-vw)/2:Math.max(0,Math.min(W-vw,me.x-vw/2));cam.y=vh>=H?(H-vh)/2:Math.max(0,Math.min(H-vh,me.y-14-vh/2));
 cam.x=Math.round(cam.x*S)/S;cam.y=Math.round(cam.y*S)/S;
 ctx.imageSmoothingEnabled=false;ctx.setTransform(S,0,0,S,-cam.x*S,-cam.y*S);
 if(vw>W||vh>H){fpat=fpat||ctx.createPattern(Wd.forest,"repeat");ctx.fillStyle=fpat;ctx.fillRect(cam.x-64,cam.y-64,vw+128,vh+128)}
 ctx.drawImage(Wd.ground,0,0);
 ctx.drawImage(Wd.RF[Math.floor(t*5)%4],Wd.rb[0],0);
 ctx.drawImage(Wd.bridge,Math.round(Wd.riverX(251)-24),Wd.BRIDGE.y0-3);
 drawMillWheel(t);
 // patos
 for(const a of Wd.ANIM)if(a.k==="duck"){const y=a.y+Math.sin(t*.25+a.ph)*30,x=Wd.riverX(y)+Math.sin(t*.6+a.ph)*4;ctx.drawImage(Wd.ASPR.duck[Math.floor(t*2+a.ph)%2],Math.round(x-4),Math.round(y-4))}
 const E=[],ex=execState(now),ambi=ambient(now);
 Wd.BUILD.forEach(b=>E.push({y:b.y+b.h,f:()=>{ctx.drawImage(b.cv,b.cx,b.cy);b.wins.forEach((w,i)=>drawWin(w,t,i));if(b.tower==="bell")drawBell(t)}}));
 Wd.PROPS.forEach(p=>{const s=Wd.SPR[p.k];E.push({y:p.k==="cad"?212:p.y,f:()=>{ctx.drawImage(s,Math.round(p.x-s.width/2),Math.round(p.y-s.height));if(p.k==="cad")drawCad(ex,t);if(p.k==="lamp"&&NIGHT>0){ctx.fillStyle="#ffd98a";ctx.fillRect(p.x-1,p.y-23,3,3)}}})});
 Wd.TREES.forEach(tr=>E.push({y:tr.y,f:()=>{ctx.fillStyle="#00000038";ctx.fillRect(Math.round(tr.x-8),Math.round(tr.y-1),16,3);ctx.drawImage(Wd.TREE_SPR[tr.v],Math.round(tr.x-13),Math.round(tr.y-33))}}));
 E.push({y:Wd.WHEEL.y+18,f:()=>drawMoleWheel(t)});
 const talkers=[];
 for(const n of Wd.NPCS){if(n.id==="verd"&&ex&&ex.s<EXEC_LEN){}const q=npcPos(n,now);E.push({y:q.y,f:()=>drawChar(n.L,q.x,q.y,q.d,fr(q.m,t,n.id.length))});
  let say=ambi&&ambi.n===n?ambi.line:"";if(n.id==="verd"&&ex&&ex.s>4&&ex.s<8)say="¡El pueblo ha hablado: "+SENT[ex.k].toLowerCase()+"!";if(n.id==="preg"&&ex&&ex.s>.5&&ex.s<4)say="¡Abrid paso al reo!";talkers.push({x:q.x,y:q.y,n:n.n,say,npc:1})}
 if(ex&&!ex.gone)E.push({y:ex.p.y,f:()=>{if(ex.clip!=null){ctx.save();ctx.beginPath();ctx.rect(ex.p.x-12,0,24,ex.clip);ctx.clip();drawChar(ex.c.L,ex.p.x,ex.p.y,ex.p.d,fr(ex.p.m,t,0),true);ctx.restore()}else drawChar(ex.c.L,ex.p.x,ex.p.y,ex.p.d,fr(ex.p.m,t,0))}});
 for(const a of Wd.ANIM){if(a.k==="hen")E.push({y:a.y,f:()=>{const s=Wd.ASPR.hen[a.f];ctx.save();if(a.vx<0){ctx.translate(Math.round(a.x),0);ctx.scale(-1,1);ctx.drawImage(s,-4,Math.round(a.y-7))}else ctx.drawImage(s,Math.round(a.x-4),Math.round(a.y-7));ctx.restore()}});
  if(a.k==="cat")E.push({y:a.y,f:()=>ctx.drawImage(Wd.ASPR.cat,a.x-5,a.y-6)});
  if(a.k==="horse")E.push({y:a.y,f:()=>ctx.drawImage(Wd.ASPR.horse[Math.floor(t*1.3)%2],a.x-11,a.y-17)})}
 for(const o of others.values())E.push({y:o.y,f:()=>drawChar(o.L,o.x,o.y,o.d,fr(o.m,t,o.ph))});
 if(hero)E.push({y:me.y,f:()=>drawChar(hero,me.x,me.y,me.d,fr(me.walk,t,0))});
 E.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
 // cuervos
 const flee=ex&&ex.k===0&&ex.s>8.6;Wd.CROWS.forEach((c,i)=>{let x=c.x,y=c.y;if(flee){const s=ex.s-8.6;x-=s*30*(i?-.6:1);y-=s*26}ctx.drawImage(Wd.ASPR.crow[flee?Math.floor(t*10)%2:(Math.sin(t*.7+c.ph)>.95?1:0)],Math.round(x),Math.round(y-6))});
 fx.forEach(p=>{if(p.k==="tom"){ctx.fillStyle="#c0262d";ctx.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,3,3)}else{ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),2,1)}});
 if(ex&&ex.k===1&&ex.s>10){ctx.fillStyle="#a8271d";for(let i=0;i<Math.min(14,(ex.s-10)*2|0);i++)ctx.fillRect(420+hash(i,1,5)*12|0,246+hash(i,2,5)*10|0,2,1)}
 smoke.forEach(p=>{ctx.fillStyle=p.w?`rgba(235,240,245,${p.a*.8})`:`rgba(210,205,195,${p.a*.7})`;ctx.fillRect(Math.round(p.x),Math.round(p.y),Math.round(p.s),Math.round(p.s))});
 drawFlags(t);drawCable(t);
 if(me.tx!=null){ctx.fillStyle="#f3e2b8";const mx=Math.round(me.tx),my=Math.round(me.ty);ctx.fillRect(mx-2,my,1,1);ctx.fillRect(mx+2,my,1,1);ctx.fillRect(mx,my-1,1,1);ctx.fillRect(mx,my+1,1,1)}
 // nubes y pájaros de día, luciérnagas de noche
 if(NIGHT<.6){ctx.fillStyle="rgba(20,30,20,.07)";for(let i=0;i<3;i++){const x=((t*6+i*310)%(W+300))-150,y=80+i*150;ctx.beginPath();ctx.ellipse(x,y,70,26,0,0,7);ctx.fill()}
  const bx=((t*22)%(W+200))-100,by=60+Math.sin(t*.3)*20;ctx.fillStyle="#2a2834";for(let i=0;i<4;i++){const ox=bx-i*9,oy=by+Math.abs(i-1.5)*5,w=Math.sin(t*9+i)>0;ctx.fillRect(Math.round(ox),Math.round(oy),1,1);ctx.fillRect(Math.round(ox-2),Math.round(oy-(w?1:0)),2,1);ctx.fillRect(Math.round(ox+1),Math.round(oy-(w?1:0)),2,1)}}
 // luz del día
 ctx.setTransform(1,0,0,1,0,0);
 if(NIGHT>0){ctx.fillStyle=`rgba(18,24,62,${.5*NIGHT})`;ctx.fillRect(0,0,cv.width,cv.height);ctx.globalCompositeOperation="lighter";const glow=(x,y,r,c)=>{const sx=(x-cam.x)*S,sy=(y-cam.y)*S,R=r*S,g=ctx.createRadialGradient(sx,sy,0,sx,sy,R);g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(sx-R,sy-R,2*R,2*R)};
  Wd.PROPS.forEach(p=>{if(p.k==="lamp")glow(p.x,p.y-22,34,`rgba(255,190,90,${.4*NIGHT})`)});Wd.WIN.forEach(w=>glow(w.x+w.w/2,w.y+w.h,18,w.k==="neon"?`rgba(120,220,255,${.35*NIGHT})`:`rgba(255,170,70,${.3*NIGHT})`));glow(Wd.WHEEL.x,Wd.WHEEL.y,24,`rgba(140,230,255,${.25*NIGHT})`);
  for(let i=0;i<14;i++){const x=40+hash(i,1,9)*700+Math.sin(t*.7+i)*8,y=300+hash(i,2,9)*180+Math.cos(t*.5+i)*6;if(Math.sin(t*2+i*3)>0)glow(x,y,4,`rgba(220,255,140,${.6*NIGHT})`)}ctx.globalCompositeOperation="source-over"}
 else{ctx.fillStyle="rgba(255,170,90,.06)";ctx.fillRect(0,0,cv.width,cv.height)}
 if(ex&&ex.k===0&&ex.s>9&&ex.s<9.6){ctx.fillStyle=`rgba(255,255,255,${.5-(ex.s-9)*.8})`;ctx.fillRect(0,0,cv.width,cv.height)}
 // textos en pantalla
 const d=Math.min(devicePixelRatio||1,2),fs=Math.round(12*d);ctx.textAlign="center";ctx.textBaseline="middle";
 Wd.BUILD.forEach(b=>{if(!b.name||Math.hypot(me.x-b.dx,me.y-b.dy)>170)return;const sx=(b.dx-cam.x)*S,sy=(b.y-(b.tower==="bell"?66:8)-cam.y)*S;if(sx<-200||sx>cv.width+200||sy<-30||sy>cv.height+30)return;ctx.font=`700 ${fs}px "Pixelify Sans",sans-serif`;const w=ctx.measureText(b.name).width+14*d;ctx.fillStyle="#14200fcc";ctx.beginPath();ctx.roundRect(sx-w/2,sy-9*d,w,18*d,5*d);ctx.fill();ctx.fillStyle="#f3e2b8";ctx.fillText(b.name,sx,sy+d)});
 const tag=(x,y,n,kind,say)=>{const sx=(x-cam.x)*S,sy=(y-31-cam.y)*S;if(sx<-100||sx>cv.width+100||sy<-60||sy>cv.height+40)return;ctx.font=`500 ${fs}px "Pixelify Sans",sans-serif`;if(kind!=="npc"||say){const w=ctx.measureText(n).width+12*d;ctx.fillStyle=kind==="you"?"#a8271de6":kind==="npc"?"#3b2a14d9":"#14200fd9";ctx.beginPath();ctx.roundRect(sx-w/2,sy-8*d,w,16*d,4*d);ctx.fill();ctx.fillStyle=kind==="npc"?"#f3e2b8":"#fff";ctx.fillText(n,sx,sy+d)}
  if(say){ctx.font=`500 ${Math.round(13*d)}px "Alegreya Sans",sans-serif`;const s=say.length>52?say.slice(0,51)+"…":say,bw=ctx.measureText(s).width+16*d,by=sy-24*d;ctx.fillStyle="#fffdf6";ctx.beginPath();ctx.roundRect(sx-bw/2,by-11*d,bw,22*d,6*d);ctx.fill();ctx.beginPath();ctx.moveTo(sx-5*d,by+11*d);ctx.lineTo(sx+5*d,by+11*d);ctx.lineTo(sx,by+17*d);ctx.fill();ctx.fillStyle="#2a241c";ctx.fillText(s,sx,by+d)}};
 talkers.forEach(q=>tag(q.x,q.y,q.n,"npc",q.say));
 for(const o of others.values())tag(o.x,o.y,o.h.n,"other",o.say&&Date.now()-o.st<7000?o.say:"");
 if(hero)tag(me.x,me.y,hero.n,"you",Date.now()-me.st<7000?me.say:"");
 if(ex&&ex.s>4&&ex.s<13){const txt="Sentencia: "+SENT[ex.k].toLowerCase(),sub=ex.c.n;ctx.font=`700 ${Math.round(22*d)}px Cinzel, serif`;const w=Math.max(ctx.measureText(txt).width,200*d)+40*d,y0=70*d;ctx.fillStyle="#14100cdd";ctx.fillRect(cv.width/2-w/2,y0-24*d,w,58*d);ctx.fillStyle="#e8b44a";ctx.fillText(txt,cv.width/2,y0);ctx.font=`500 ${Math.round(14*d)}px "Alegreya Sans",sans-serif`;ctx.fillStyle="#f3efe4";ctx.fillText(sub,cv.width/2,y0+22*d)}
}
function drawChar(L,x,y,d,f){x=Math.round(x);y=Math.round(y);ctx.fillStyle="#00000040";ctx.fillRect(x-5,y-1,11,2);ctx.fillRect(x-4,y-2,9,1);ctx.drawImage(PX.sprite(L,d,f),x-10,y-29)}
function drawWin(w,t,i){if(w.k==="neon"){const h=(t*40+i*120)%360;ctx.fillStyle=`hsl(${h},80%,${60+Math.sin(t*7+i)*8}%)`;if(w.round){for(let yy=0;yy<w.h;yy++)for(let xx=0;xx<w.w;xx++){if(Math.hypot(xx-4,yy-4)<=4.6)ctx.fillRect(w.x+xx,w.y+yy,1,1)}ctx.fillStyle="#ffffffaa";ctx.fillRect(w.x+2,w.y+2,2,1)}return}
 const f=.82+Math.sin(t*2.3+i*1.7)*.08+Math.sin(t*7+i)*.04+NIGHT*.15;ctx.fillStyle=w.k==="church"?`rgb(${230*f|0},${180*f|0},${110*f|0})`:`rgb(${Math.min(255,255*f)|0},${196*f|0},${100*f|0})`;ctx.fillRect(w.x,w.y,w.w,w.h);ctx.fillStyle="#3b2414";
 if(w.k==="church"){ctx.fillRect(w.x+w.w/2|0,w.y,1,w.h);ctx.fillRect(w.x,w.y+5,w.w,1)}else{ctx.fillRect(w.x+(w.w/2|0)-1,w.y,2,w.h);ctx.fillRect(w.x,w.y+(w.h/2|0)-1,w.w,2);ctx.fillStyle="#fff2c4";ctx.fillRect(w.x+1,w.y+1,2,2)}}
function drawBell(t){const s=t-bellT,a=s<6?Math.sin(s*5)*.6*Math.exp(-s*.45):0,b=Wd.BELL;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.fillStyle="#c9a23a";ctx.fillRect(-3,0,6,2);ctx.fillRect(-4,2,8,4);ctx.fillRect(-5,6,10,2);ctx.fillStyle="#e8c86a";ctx.fillRect(-3,2,2,4);ctx.fillStyle="#3b2414";ctx.fillRect(-1,8,2,2);ctx.restore()}
function drawCad(ex,t){if(ex&&ex.trap){ctx.fillStyle="#140e0a";ctx.fillRect(362,214,14,6);ctx.fillStyle="#c9b37a";ctx.fillRect(369,182,1,34)}}
function drawMoleWheel(t){const {x,y}=Wd.WHEEL,r=15,a=t*3;ctx.fillStyle="#00000035";ctx.fillRect(x-16,y+16,34,3);
 ctx.fillStyle="#5a3a22";ctx.fillRect(x-14,y+4,3,14);ctx.fillRect(x+11,y+4,3,14);ctx.fillRect(x-16,y+16,32,2);
 for(let k=0;k<6;k++){const an=a+k*Math.PI/3;for(let q=2;q<r;q+=1.5){ctx.fillStyle="#8a6242";ctx.fillRect(Math.round(x+Math.cos(an)*q),Math.round(y+Math.sin(an)*q),1,1)}}
 for(let k=0;k<64;k++){const an=k/64*6.28;ctx.fillStyle=k%8===Math.floor(a*2)%8?"#c9a64a":"#7a5232";ctx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r),2,2)}
 for(let m=0;m<3;m++){const mx=x-6+m*6,my=y+9,f=Math.floor(t*12+m)%2;ctx.fillStyle="#4a3a30";ctx.fillRect(mx-2,my-3,5,3);ctx.fillStyle="#e8a0a0";ctx.fillRect(mx+3,my-2,1,1);ctx.fillStyle="#2a1d12";ctx.fillRect(mx-2+f,my,1,1);ctx.fillRect(mx+2-f,my,1,1)}
 ctx.fillStyle="#3a3230";ctx.fillRect(x-2,y-2,4,4);
 const gx=x+18,gy=y+6;ctx.fillStyle="#3e5a5e";ctx.fillRect(gx,gy,10,11);ctx.fillStyle="#5f8a8a";ctx.fillRect(gx+1,gy+1,8,2);ctx.fillStyle="#e9d66b";ctx.fillRect(gx+4,gy+4,2,2);ctx.fillRect(gx+3,gy+6,2,2);ctx.fillRect(gx+5,gy+8,1,2);
 if(Math.random()<.3){ctx.fillStyle="#bff6ff";ctx.fillRect(gx+Math.random()*10|0,gy-1-Math.random()*4|0,1,1)}}
function drawCable(t){const {x,y}=Wd.WHEEL,a=Wd.ANT;if(!a.x)return;const x0=x+23,y0=y+6,x1=a.x,y1=a.y+18;ctx.fillStyle="#1a1410";for(let i=0;i<=40;i++){const k=i/40,cx=x0+(x1-x0)*k,cy=y0+(y1-y0)*k+Math.sin(k*Math.PI)*7;ctx.fillRect(Math.round(cx),Math.round(cy),1,1)}const p=(t*.8)%1;ctx.fillStyle="#bff6ff";ctx.fillRect(Math.round(x0+(x1-x0)*p),Math.round(y0+(y1-y0)*p+Math.sin(p*Math.PI)*7)-1,2,2);
 ctx.fillStyle=Math.sin(t*4)>0?"#ff4040":"#5a1010";ctx.fillRect(a.x-1,a.y,3,3)}
function drawFlags(t){Wd.FLAGS.forEach(f=>{for(let k=0;k<10;k++){const wv=Math.round(Math.sin(t*5-k*.7)*1.2);ctx.fillStyle=k%4===3?dk(f.col,.3):f.col;ctx.fillRect(f.x+k,f.y+wv,1,6)}})}
function drawMillWheel(t){const {x,y}=Wd.millWheel,r=9,a=-t*1.5;ctx.fillStyle="#5a3a22";for(let k=0;k<8;k++){const an=a+k*Math.PI/4;for(let q=0;q<=r;q++)ctx.fillRect(Math.round(x+Math.cos(an)*q),Math.round(y+Math.sin(an)*q),1,1);ctx.fillStyle="#7a5232";ctx.fillRect(Math.round(x+Math.cos(an)*r)-1,Math.round(y+Math.sin(an)*r)-1,3,3);ctx.fillStyle="#5a3a22"}ctx.fillStyle="#8fc4e0";if(Math.sin(t*8)>0)ctx.fillRect(x-r,y+r-2,2,2)}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;step(dt,now/1000);render(now/1000);if(openId==="ovHero")drawWalk(now/1000);if(openId==="ovArc")drawArc(now/1000);requestAnimationFrame(loop)}

/* ================= otros viajeros ================= */
const others=new Map();
function syncPeers(peers){const seen=new Set();
 for(const p of peers){if(p.sameTab||p.kind!=="viewer")continue;const s=p.presence||{};if(typeof s.x!=="number"||typeof s.y!=="number"||!s.n||!s.L)continue;seen.add(p.peer);
  let o=others.get(p.peer);if(!o){o={x:s.x,y:s.y,ph:Math.random()*4};others.set(p.peer,o)}
  o.h=cleanHero({L:s.L,n:s.n,of:s.of});o.L=lookOf(o.h);o.tx=s.x;o.ty=s.y;o.d=[0,1,2,3].includes(s.d)?s.d:0;o.m=!!s.m;o.zn=typeof s.zn==="string"?s.zn.slice(0,40):"el burgo";o.say=typeof s.say==="string"?s.say.slice(0,120):"";o.st=+s.st||0}
 for(const k of others.keys())if(!seen.has(k))others.delete(k)}
setInterval(()=>{for(const o of others.values()){o.x+=(o.tx-o.x)*.35;o.y+=(o.ty-o.y)*.35}},16);

/* ================= paneles ================= */
let openId=null;
const ZN={ovTav:"la taberna",ovLib:"la biblioteca",ovArc:"el arcade",ovCap:"la capilla",ovJuicio:"el cadalso",ovTab:"el tablón"};
function openOv(id){document.querySelectorAll(".ov").forEach(o=>o.classList.remove("on"));$("#"+id).classList.add("on");openId=id;Object.keys(keys).forEach(k=>keys[k]=0);if(ZN[id])setZone(ZN[id]);
 if(id==="ovTav"){setSide(sideH||hero);renderHere();setTimeout(()=>$("#sayIn").focus(),50);scrollLog()}
 if(id==="ovJuicio")renderJuicio();if(id==="ovArc")renderArc();if(id==="ovTab")renderTab2()}
function closeOv(){if(openId==="ovHero"&&!hero)return;document.querySelectorAll(".ov").forEach(o=>o.classList.remove("on"));openId=null;setZone(zoneOf(me.x,me.y))}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeOv);
document.querySelectorAll(".ov").forEach(o=>o.addEventListener("pointerdown",e=>{if(e.target===o)closeOv()}));
addEventListener("keydown",e=>{if(e.key==="Escape")closeOv()});
function setZone(zn){room&&room.presence({zn}).catch(()=>{})}
function paint(canvas,src,crop){const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,canvas.width,canvas.height);if(crop)g.drawImage(src,crop[0],crop[1],crop[2],crop[3],0,0,canvas.width,canvas.height);else g.drawImage(src,0,0,canvas.width,canvas.height)}
function showProfile(h,zn){paint($("#profC"),PX.portrait(lookOf(h)));paint($("#profFig"),PX.figure(lookOf(h)));$("#profN").textContent=h.n;$("#profO").textContent=h.of;$("#profZ").textContent=zn?"Anda por "+zn+".":"";$("#tProf").textContent=h===hero?"Tu retrato":"Viajero del burgo";openOv("ovProf")}
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

/* capilla */
$("#bellBtn").onclick=ringBell;
$("#capRead").onclick=()=>{cur=0;renderLib();openOv("ovLib")};

/* juicio */
function renderJuicio(){const c=CASES[(live.case|0)%CASES.length];paint($("#reoFig"),PX.figure(c.L));$("#reoN").textContent=c.n;$("#reoC").textContent=c.crime;
 const t=countVotes(),tot=t.reduce((a,b)=>a+b,0),V=$("#votes");V.innerHTML="";const mine=myVote!=null?myVote:(votes.find(v=>v.uid===uid&&v.k===(live.case|0))||{}).c;
 SENT.forEach((s,i)=>{const b=el("button","vote");b.type="button";b.setAttribute("aria-pressed",mine===i);const bar=el("i");bar.style.width=(tot?t[i]/tot*100:0)+"%";b.append(bar,el("span",null,s),el("b",null,String(t[i])));b.onclick=()=>vote(i);V.appendChild(b)});
 const ex=execState(Date.now());$("#juiState").textContent=ex?"La sentencia se está cumpliendo en la plaza.":live.state==="run"?"La sentencia ya se cumplió. El Concejo llamará al siguiente reo.":tot?tot+(tot===1?" voto":" votos")+" hasta ahora.":"Nadie ha votado todavía.";
 $("#juiAdmin").hidden=!canMod;$("#juiNote").hidden=canMod}
$("#juiRun").onclick=startExec;$("#juiNext").onclick=nextCase;

/* tablón */
function renderTab2(){const P=$("#wanted");P.innerHTML="";CASES.forEach((c,i)=>{const d=el("div","wp");const cv2=el("canvas","px");cv2.width=64;cv2.height=64;paint(cv2,PX.portrait(c.L));d.append(el("b",null,"SE BUSCA"),cv2,el("span",null,c.n));if(i===(live.case|0))d.classList.add("now");P.appendChild(d)})}

/* arcade */
let cartSel=-1;
function renderArc(){const G2=$("#carts");G2.innerHTML="";CARTS.forEach((c,i)=>{const b=el("button","cart");b.type="button";b.setAttribute("aria-pressed",i===cartSel);b.append(el("i"),el("span",null,c.t));if(c.s)b.append(el("small",null,c.s));b.onclick=()=>{cartSel=i;renderArc()};G2.appendChild(b)});
 const inArc=1+[...others.values()].filter(o=>o.zn==="el arcade").length,moles=6+inArc;$("#arcPow").textContent=moles+" topos corriendo · "+(moles*3)+" voltios";}
function drawArc(t){const c=$("#arcCv"),g=c.getContext("2d");g.imageSmoothingEnabled=false;const w=160,h=100;g.fillStyle="#2a1d22";g.fillRect(0,0,w,h);
 g.fillStyle="#3b2a30";g.fillRect(0,64,w,36);for(let x=0;x<w;x+=8)g.fillRect(x,64,1,36);
 g.fillStyle="#6b4426";g.fillRect(18,58,74,6);g.fillRect(22,64,4,24);g.fillRect(84,64,4,24);
 g.fillStyle="#4a4038";g.fillRect(28,20,54,38);g.fillStyle="#2a2420";g.fillRect(30,22,50,34);
 const sel=CARTS[cartSel];g.fillStyle=sel?"#1a2a4a":"#141c3a";g.fillRect(32,24,46,30);
 for(let y=24;y<54;y+=2){g.fillStyle="rgba(0,0,0,.25)";g.fillRect(32,y,46,1)}
 g.font="7px 'Pixelify Sans',monospace";g.textAlign="center";g.fillStyle="#e9d66b";
 if(sel){g.fillText(sel.t.length>14?sel.t.slice(0,13)+"…":sel.t,55,36);g.fillStyle=Math.sin(t*5)>0?"#bff6ff":"#3e6a8a";g.fillText(sel.s?"PRÓXIMAMENTE":"VACÍO",55,47)}else{g.fillText("ARCADE MILTON",55,36);if(Math.sin(t*4)>0){g.fillStyle="#bff6ff";g.fillText("INSERTA CARTUCHO",55,47)}}
 g.fillStyle="#9aa0a6";g.fillRect(40,60,22,5);g.fillStyle="#5a5a62";g.fillRect(44,61,4,3);g.fillStyle="#a8271d";g.fillRect(54,61,2,2);g.fillRect(58,61,2,2);
 const x=126,y=60,r=20,a=t*3.4;for(let k=0;k<8;k++){const an=a+k*Math.PI/4;g.fillStyle="#8a6242";for(let q=3;q<r;q++)g.fillRect(Math.round(x+Math.cos(an)*q),Math.round(y+Math.sin(an)*q),1,1)}
 for(let k=0;k<90;k++){const an=k/90*6.28;g.fillStyle="#7a5232";g.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r),2,2)}
 for(let m=0;m<3;m++){const mx=x-8+m*8,my=y+13,f=Math.floor(t*12+m)%2;g.fillStyle="#4a3a30";g.fillRect(mx-3,my-4,7,4);g.fillStyle="#e8a0a0";g.fillRect(mx+4,my-3,1,1);g.fillStyle="#1a1210";g.fillRect(mx+2,my-4,1,1);g.fillStyle="#2a1d12";g.fillRect(mx-3+f*2,my,1,1);g.fillRect(mx+2-f*2,my,1,1)}
 g.fillStyle="#1a1410";for(let i=0;i<40;i++){const k=i/40;g.fillRect(Math.round(104-k*24),Math.round(60-k*6+Math.sin(k*Math.PI)*8),1,1)}
 const p=(t*.9)%1;g.fillStyle="#bff6ff";g.fillRect(Math.round(104-p*24),Math.round(60-p*6+Math.sin(p*Math.PI)*8)-1,2,2);
 if(Math.random()<.4){g.fillStyle="#bff6ff";g.fillRect(x-2+Math.random()*4|0,y-2+Math.random()*4|0,1,1)}}

/* ================= creador ================= */
const C={FULL:[0,0,64,64],EYES:[14,14,36,26],NOSE:[18,22,28,22],MOUTH:[16,28,32,22],LOWER:[8,24,48,40],TORSO:[0,30,64,34],FACE:[10,6,44,44]};
const TABS=[
 {t:"Rostro",s:[{k:"fs",l:"Forma de la cara",c:C.FULL},{k:"sk",l:"Tono de piel",pal:PX.SKIN}]},
 {t:"Ojos",s:[{k:"ey",l:"Forma de ojos",c:C.EYES},{k:"ec",l:"Color de ojos",pal:PX.EYEC},{k:"br",l:"Cejas",c:C.EYES},{adj:[["eh","Altura de los ojos",-2,2],["es","Separación de los ojos",-1,1]]}]},
 {t:"Nariz y boca",s:[{k:"no",l:"Nariz",c:C.NOSE},{k:"mo",l:"Boca",c:C.MOUTH},{adj:[["mh","Altura de la boca",-1,1]]}]},
 {t:"Cabello",s:[{k:"ha",l:"Peinado",c:C.FULL},{k:"hc",l:"Color del cabello",pal:PX.HAIRC}]},
 {t:"Barba",s:[{k:"be",l:"Barba",c:C.LOWER}]},
 {t:"Marcas",s:[{k:"mk",l:"Cicatrices y señas · puedes elegir varias",c:C.FACE,multi:true}]},
 {t:"Ropa",s:[{k:"to",l:"Prenda",c:C.TORSO},{k:"tc",l:"Color de la prenda",pal:PX.CLOTH},{k:"pc",l:"Color de las calzas",pal:PX.CLOTH},{k:"ca",l:"Capa",spr:1},{k:"cc",l:"Color de capa, capucha y gorro",pal:PX.CLOTH}]},
 {t:"Calzado",s:[{k:"sh",l:"Calzado",spr:0,feet:true},{k:"shc",l:"Color del cuero",pal:PX.LEATH}]},
 {t:"Accesorios",s:[{k:"hat",l:"Sombrero",c:C.FULL},{k:"ac",l:"En la mano o al cinto",spr:0}]}
];
let draft=null,tab=0;
PX.OFICIOS.forEach(o=>{const e=document.createElement("option");e.textContent=o;$("#hOf").appendChild(e)});
function renderTabs(){const T=$("#tabs");T.innerHTML="";TABS.forEach((tb,i)=>{const b=document.createElement("button");b.type="button";b.className="tab";b.setAttribute("role","tab");b.setAttribute("aria-selected",i===tab);b.textContent=tb.t;b.onclick=()=>{tab=i;setView(!FACE_TABS.has(i));renderTabs();renderTab()};T.appendChild(b)})}
function thumb(sec,look){const cvs=document.createElement("canvas");cvs.className="px";
 if(sec.spr!==undefined){const sp=PX.sprite(look,sec.spr,0);if(sec.feet){cvs.width=14;cvs.height=10;paint(cvs,sp,[3,20,14,10])}else{cvs.width=20;cvs.height=30;paint(cvs,sp)}}
 else{const c=sec.c;cvs.width=c[2];cvs.height=c[3];paint(cvs,PX.portrait(look),c)}return cvs}
function renderTab(){const B=$("#tabBody");B.innerHTML="";
 TABS[tab].s.forEach(sec=>{const d=document.createElement("div");d.className="sec";
  if(sec.adj){sec.adj.forEach(([k,l,mn,mx])=>{const r=document.createElement("div");r.className="adj";const s=document.createElement("span");s.textContent=l;const m=document.createElement("button");m.type="button";m.textContent="−";m.setAttribute("aria-label",l+" menos");const v=document.createElement("b");v.textContent=draft[k]>0?"+"+draft[k]:draft[k];const p=document.createElement("button");p.type="button";p.textContent="+";p.setAttribute("aria-label",l+" más");
    m.onclick=()=>{draft[k]=Math.max(mn,draft[k]-1);update()};p.onclick=()=>{draft[k]=Math.min(mx,draft[k]+1);update()};r.append(s,m,v,p);d.appendChild(r)});B.appendChild(d);return}
  const h=document.createElement("h3");h.textContent=sec.l;d.appendChild(h);
  if(sec.pal){const w=document.createElement("div");w.className="sws";sec.pal.forEach((col,i)=>{const b=document.createElement("button");b.type="button";b.className="sw";b.style.background=col;b.setAttribute("aria-label",sec.l+" "+(i+1));b.setAttribute("aria-pressed",draft[sec.k]===i);b.onclick=()=>{draft[sec.k]=i;update()};w.appendChild(b)});d.appendChild(w);B.appendChild(d);return}
  const g=document.createElement("div");g.className="grid";
  PX.OPTS[sec.k].forEach((name,i)=>{const look={...draft};let on;
   if(sec.multi){look.mk=[i];on=draft.mk.includes(i)}else{look[sec.k]=i;on=draft[sec.k]===i}
   const b=document.createElement("button");b.type="button";b.className="op"+(sec.spr!==undefined?" spr":"");b.setAttribute("aria-pressed",on);b.appendChild(thumb(sec,look));const sp=document.createElement("span");sp.textContent=name;b.appendChild(sp);
   b.onclick=()=>{if(sec.multi){draft.mk=on?draft.mk.filter(x=>x!==i):[...draft.mk,i]}else draft[sec.k]=i;update()};g.appendChild(b)});
  d.appendChild(g);B.appendChild(d)})}
function update(){draft=PX.norm(draft);paint($("#pBig"),PX.portrait(draft));paint($("#pFig"),PX.figure(draft));renderTab()}
function setView(fig){$("#pFig").hidden=!fig;$("#pBig").hidden=fig;$("#vFig").setAttribute("aria-pressed",fig);$("#vFace").setAttribute("aria-pressed",!fig)}
$("#vFig").onclick=()=>setView(true);$("#vFace").onclick=()=>setView(false);
const FACE_TABS=new Set([1,2,5]);
function drawWalk(t){const dirs=[0,3,1,2];paint($("#pWalk"),PX.sprite(draft||PX.DEF,dirs[Math.floor(t/1.6)%4],[1,0,2,0][Math.floor(t*7)%4]))}
function openCreator(){draft=hero?lookOf(hero):PX.random();$("#hName").value=hero?hero.n:"";$("#hOf").value=hero?hero.of:PX.OFICIOS[0];renderTabs();update();openOv("ovHero")}
$("#btnHero").onclick=openCreator;
$("#hRand").onclick=()=>{draft=PX.random();update()};
$("#hSave").onclick=async()=>{const n=$("#hName").value.trim().replace(/\s+/g," ");if(n.length<2){toast("Tu personaje necesita un nombre.");$("#hName").focus();return}
 setHero({...PX.norm(draft),n,of:$("#hOf").value});closeOv();toast("Bienvenido al burgo, "+n+".");
 if(db&&uid){try{await db.collection("data/users/"+uid).doc("heroepx").set(hero)}catch(e){}}};
function setHero(h){hero=cleanHero({L:h,n:h.n,of:h.of});store.set("burgo.heroe.px",hero);paint($("#barFace"),PX.portrait(lookOf(hero)));pushHero()}
function pushHero(){if(room&&hero)room.presence({n:hero.n,of:hero.of,L:lookOf(hero),x:Math.round(me.x),y:Math.round(me.y),d:me.d,m:0,zn:zoneOf(me.x,me.y)}).catch(()=>{})}

/* ================= biblioteca ================= */
let cur=0;
function renderLib(){const sh=$("#shelf");sh.innerHTML="";STORIES.forEach((s,i)=>{const b=document.createElement("button");b.type="button";b.className="book";b.setAttribute("aria-pressed",i===cur);const a=document.createElement("span"),c=document.createElement("small");a.textContent=s.t;c.textContent=s.a;b.append(a,c);b.onclick=()=>{cur=i;renderLib()};sh.appendChild(b)});
 const s=STORIES[cur],r=$("#reader");r.innerHTML="";const h=document.createElement("h3");h.textContent=s.t;r.appendChild(h);s.p.forEach(t=>{const p=document.createElement("p");p.textContent=t;r.appendChild(p)})}
renderLib();

/* ================= taberna ================= */
let sideH=null;
function setSide(h){sideH=h||hero;if(!sideH)return;paint($("#tavFig"),PX.figure(lookOf(sideH)));$("#tavN").textContent=sideH.n;$("#tavO").textContent=sideH.of}
function renderHere(){const H2=$("#tavHere");if(!H2)return;H2.innerHTML="";const list=[];if(hero)list.push(hero);for(const o of others.values())if(o.zn==="la taberna")list.push(o.h);
 list.forEach(h=>{const b=document.createElement("button");b.type="button";b.title=h.n;b.setAttribute("aria-label","Ver a "+h.n);const c=document.createElement("canvas");c.className="px";c.width=64;c.height=64;paint(c,PX.portrait(lookOf(h)));b.appendChild(c);b.onclick=()=>setSide(h);H2.appendChild(b)})}
let msgs=[],localMsgs=[];
const fmt=ts=>new Date(ts).toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"});
function renderLog(){const L=$("#log");L.innerHTML="";const all=db?msgs:localMsgs;if(!all.length){const e=document.createElement("p");e.className="empty";e.textContent="La taberna está en silencio. Sé el primero en hablar.";L.appendChild(e);return}
 all.forEach(m=>{const d=document.createElement("div");d.className="msg";const pc=document.createElement("canvas");pc.className="px";pc.width=64;pc.height=64;const mh=cleanHero({L:m.L,n:m.n,of:m.of});paint(pc,PX.portrait(lookOf(mh)));const pb=document.createElement("button");pb.type="button";pb.className="pf";pb.setAttribute("aria-label","Ver a "+mh.n);pb.appendChild(pc);pb.onclick=()=>setSide(mh);
  const body=document.createElement("div");const b=document.createElement("b");b.textContent=String(m.n||"Viajero").slice(0,18);const of=document.createElement("span");of.className="of";of.textContent=m.of?String(m.of).slice(0,20):"";const tm=document.createElement("time");tm.textContent=fmt(m.t||Date.now());const s=document.createElement("div");s.textContent=String(m.txt||"").slice(0,200);
  body.append(b,of,tm);if(canMod&&m.id){const x=document.createElement("button");x.className="del";x.type="button";x.textContent="borrar";x.onclick=()=>db.collection("taberna").doc(m.id).delete().catch(()=>toast("No se pudo borrar."));body.appendChild(x)}body.appendChild(s);d.append(pb,body);L.appendChild(d)});scrollLog()}
function scrollLog(){const L=$("#log");L.scrollTop=L.scrollHeight}
$("#sayF").addEventListener("submit",async e=>{e.preventDefault();const i=$("#sayIn"),txt=i.value.trim().slice(0,200);if(!txt||!hero)return;i.value="";
 me.say=txt.slice(0,120);me.st=Date.now();room&&room.presence({say:me.say,st:me.st}).catch(()=>{});
 const m={n:hero.n,of:hero.of,L:lookOf(hero),txt,t:Date.now(),uid:uid||""};
 if(db){try{await db.collection("taberna").doc(m.t+"-"+Math.random().toString(36).slice(2,8)).set(m)}catch(er){toast("Tu mensaje no se guardó: no tienes permiso de escritura.")}}else{localMsgs.push(m);renderLog()}});
renderLog();

/* ================= arranque ================= */
resize();
const saved=store.get("burgo.heroe.px");
if(saved&&saved.n)setHero(saved);else{openCreator();const old=store.get("burgo.heroe");if(old&&old.n)$("#hName").value=String(old.n).slice(0,18)}
requestAnimationFrame(loop);
(async()=>{
 if(!window.claude||!claude.use)return;
 try{user=await claude.use("user");if(user){uid=await user.id().catch(()=>null);canMod=(await user.canEdit().catch(()=>false))||false}}catch(e){}
 try{db=await claude.use("db")}catch(e){db=null}
 if(db){
  if(uid&&!hero){try{const s=await db.collection("data/users/"+uid).doc("heroepx").get();if(s.exists&&!hero){setHero(s.data());closeOv()}}catch(e){}}
  const timer=setTimeout(()=>{if(!msgs.length)$("#tavSub").textContent="La taberna tarda en responder; puedes escribir de todos modos."},10000);
  try{db.collection("taberna").orderBy("t","desc").limit(60).onSnapshot(snap=>{clearTimeout(timer);msgs=snap.docs.map(d=>({id:d.id,...d.data()})).reverse();renderLog()},()=>clearTimeout(timer))}catch(e){}
  try{db.collection("votos").onSnapshot(snap=>{votes=snap.docs.map(d=>{const v=d.data();return{uid:d.id,k:v.k|0,c:v.c|0}});if(openId==="ovJuicio")renderJuicio()},()=>{})}catch(e){}
  try{db.collection("live").doc("cadalso").onSnapshot(snap=>{if(snap.exists){const v=snap.data();const prevCase=live.case;live={case:Math.abs(v.case|0)%CASES.length,state:v.state==="run"?"run":"idle",sentence:Math.max(0,Math.min(3,v.sentence|0)),t0:+v.t0||0};if(prevCase!==live.case)myVote=null;if(live.state==="run")onExecStart();if(openId==="ovJuicio")renderJuicio();if(openId==="ovTab")renderTab2()}},()=>{})}catch(e){}
  renderLog();
 }
 try{room=await claude.use("room")}catch(e){room=null}
 if(room){pushHero();
  room.on("campana",()=>ring(false),()=>{});
  room.onPeers(ch=>{syncPeers(ch.peers);if(openId==="ovTav")renderHere();const n=ch.peers.filter(p=>p.kind==="viewer"&&p.presence&&p.presence.n).length;$("#online").textContent=n>1?"● "+n+" viajeros en el burgo":"Solo tú en el burgo";
   ch.joined.forEach(p=>{if(!p.isMe&&p.presence&&p.presence.n)toast(String(p.presence.n).slice(0,18)+" llegó al burgo")})},()=>{});
 }
})();
}
