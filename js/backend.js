/* =====================================================================
   CAPA DE SERVIDOR DEL BURGO
   El juego pide tres cosas con claude.use(nombre):
     "user" → quién eres (id) y si eres administrador (canEdit)
     "db"   → datos que duran: chat de la taberna, votos, estado del cadalso, tu personaje
     "room" → quién está conectado ahora y sus posiciones (presencia) + avisos (campana)
   Aquí hay dos implementaciones con la MISMA forma:
     - LOCAL: sin servidor. localStorage + BroadcastChannel (varias pestañas = varios jugadores).
     - SUPABASE: en línea. Tabla "docs" + Realtime (presencia y broadcast).
   Se elige solo: si config.js trae supabaseUrl y supabaseAnonKey, usa Supabase.
   ===================================================================== */
(function(){
"use strict";
const CFG=window.BURGO_CONFIG||{};
const params=new URLSearchParams(location.search);
// ?jugador=2 te deja tener otro personaje en otra pestaña (solo para pruebas)
window.BURGO_NS=params.get("jugador")?("j"+params.get("jugador").replace(/[^a-z0-9]/gi,"").slice(0,8)+"."):"";
const NS=window.BURGO_NS;
const TAB=Math.random().toString(36).slice(2,10);
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));

/* ---------- piezas comunes: consultas estilo "colección / documento" ---------- */
const snapDoc=(id,data)=>({id,exists:data!=null,data:()=>clone(data)});
function snapColl(rows,o){let r=rows.slice();if(o.order){const[f,d]=o.order;r.sort((a,b)=>{const x=a.data[f],y=b.data[f];return(x>y?1:x<y?-1:0)*(d==="desc"?-1:1)})}if(o.limit)r=r.slice(0,o.limit);return{docs:r.map(x=>snapDoc(x.id,x.data)),size:r.length,metadata:{fromCache:false}}}
function makeDb(store){
 const docRef=(coll,id)=>({id,
  async get(){return snapDoc(id,await store.get(coll,id))},
  set(data){return store.set(coll,id,clone(data))},
  async update(p){const cur=await store.get(coll,id);if(cur==null)throw new Error("no existe");return store.set(coll,id,{...cur,...clone(p)})},
  delete(){return store.del(coll,id)},
  onSnapshot(cb,err){return store.watch(coll,rows=>{const r=rows.find(x=>x.id===id);cb(snapDoc(id,r?r.data:null))},err)}});
 const query=(coll,o={})=>({
  orderBy(f,dir="asc"){return query(coll,{...o,order:[f,dir]})},
  limit(n){return query(coll,{...o,limit:n})},
  doc(id){return docRef(coll,String(id))},
  async get(){return snapColl(await store.list(coll),o)},
  onSnapshot(cb,err){return store.watch(coll,rows=>cb(snapColl(rows,o)),err)}});
 return{collection:c=>query(String(c)),doc:p=>{const i=p.lastIndexOf("/");return docRef(p.slice(0,i),p.slice(i+1))}};
}
/* presencia: calcula quién entró, salió o cambió, igual que el runtime original */
function makePeerTracker(){let prev=new Map();const subs=new Set();let snapshot=Object.freeze([]);
 function publish(list){const next=new Map(list.map(p=>[p.peer,p]));const joined=[],left=[],updated=[];
  for(const [k,p] of next){const o=prev.get(k);if(!o)joined.push(p);else if(JSON.stringify(o.presence)!==JSON.stringify(p.presence))updated.push(p);else next.set(k,o)}
  for(const [k,p] of prev)if(!next.has(k))left.push(p);
  prev=next;snapshot=Object.freeze([...next.values()]);if(joined.length||left.length||updated.length)subs.forEach(fn=>{try{fn({peers:snapshot,joined,left,updated})}catch(e){console.error(e)}})}
 return{publish,peers:()=>snapshot,onPeers(fn){subs.add(fn);setTimeout(()=>fn({peers:snapshot,joined:snapshot,left:[],updated:[]}),0);return()=>subs.delete(fn)}}}

/* =================== MODO LOCAL =================== */
function localBackend(){
 const KEY="burgo.db.v1",bc=("BroadcastChannel" in window)?new BroadcastChannel("burgo-db"):null,watchers=new Set();
 let uid=localStorage.getItem(NS+"burgo.uid");if(!uid){uid="local-"+Math.random().toString(36).slice(2,12);localStorage.setItem(NS+"burgo.uid",uid)}
 const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
 const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){console.warn("localStorage lleno",e)}};
 const rowsOf=coll=>Object.entries(load()).filter(([p,v])=>v.coll===coll).map(([p,v])=>({id:v.id,data:v.data}));
 const notify=coll=>{watchers.forEach(w=>{if(w.coll===coll)w.fn(rowsOf(coll))});bc&&bc.postMessage({coll})};
 bc&&(bc.onmessage=e=>watchers.forEach(w=>{if(w.coll===e.data.coll)w.fn(rowsOf(w.coll))}));
 const store={
  async get(coll,id){const v=load()[coll+"/"+id];return v?v.data:null},
  async list(coll){return rowsOf(coll)},
  async set(coll,id,data){const o=load();o[coll+"/"+id]={coll,id,data};save(o);notify(coll)},
  async del(coll,id){const o=load();delete o[coll+"/"+id];save(o);notify(coll)},
  watch(coll,fn){const w={coll,fn};watchers.add(w);setTimeout(()=>fn(rowsOf(coll)),0);return()=>watchers.delete(w)}};
 // sala: cada pestaña anuncia su presencia cada 1.5 s; si calla 5 s, se fue
 const rc=("BroadcastChannel" in window)?new BroadcastChannel("burgo-room"):null,tracker=makePeerTracker(),others=new Map(),topicSubs=new Map();let mine={},mineAt=Date.now();
 const meP=()=>({peer:TAB,by:uid,isMe:true,sameTab:true,kind:"viewer",guest:false,presence:Object.freeze(clone(mine)),updatedAt:mineAt});
 const refresh=()=>{const now=Date.now();for(const [k,o] of others)if(now-o.seen>5000)others.delete(k);tracker.publish([meP(),...[...others.values()].map(o=>o.p)])};
 const announce=()=>rc&&rc.postMessage({t:"p",peer:TAB,by:uid,s:mine});
 rc&&(rc.onmessage=e=>{const m=e.data;if(m.peer===TAB)return;
  if(m.t==="p"){const o=others.get(m.peer);const p={peer:m.peer,by:m.by,isMe:false,sameTab:false,kind:"viewer",guest:false,presence:Object.freeze(m.s||{}),updatedAt:Date.now()};others.set(m.peer,{p:o&&JSON.stringify(o.p.presence)===JSON.stringify(p.presence)?o.p:p,seen:Date.now()});refresh();if(!o)announce()}
  if(m.t==="bye"){others.delete(m.peer);refresh()}
  if(m.t==="e")(topicSubs.get(m.topic)||[]).forEach(fn=>fn({topic:m.topic,data:m.data,peer:m.peer,by:m.by,isMe:false,sameTab:false,kind:"viewer",guest:false}))});
 setInterval(()=>{announce();refresh()},1500);addEventListener("pagehide",()=>rc&&rc.postMessage({t:"bye",peer:TAB}));
 let pend=null;
 const room={
  presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=clone(patch[k])}mineAt=Date.now();if(!pend)pend=setTimeout(()=>{pend=null;announce();refresh()},60);return Promise.resolve()},
  onPeers(fn){return tracker.onPeers(fn)},peers:()=>tracker.peers(),
  emit(topic,data){rc&&rc.postMessage({t:"e",peer:TAB,by:uid,topic,data:clone(data)});(topicSubs.get(topic)||[]).forEach(fn=>fn({topic,data:clone(data),peer:TAB,by:uid,isMe:true,sameTab:true,kind:"viewer",guest:false}));return Promise.resolve()},
  on(topic,fn){if(!topicSubs.has(topic))topicSubs.set(topic,new Set());topicSubs.get(topic).add(fn);return()=>topicSubs.get(topic).delete(fn)},
  connected:()=>true,onConnection(fn){setTimeout(()=>fn(true),0);return()=>{}}};
 const user={id:async()=>uid,me:async()=>({id:uid,name:""}),isOwner:async()=>true,canEdit:async()=>true,can:async()=>true,profiles:async()=>({})};
 console.info("[Burgo] Modo LOCAL. Abre otra pestaña con ?jugador=2 para probar el multijugador.");
 return{user,db:makeDb(store),room};
}

/* =================== MODO SUPABASE =================== */
async function supabaseBackend(){
 const sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey);
 let {data:{session}}=await sb.auth.getSession();
 if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session}
 const uid=session.user.id;
 let admin=false;try{const r=await sb.from("admins").select("user_id").eq("user_id",uid);admin=!!(r.data&&r.data.length)}catch(e){}
 console.info("[Burgo] Conectado a Supabase. Tu id de usuario es:",uid,admin?"(administrador)":"");
 const store={
  async get(coll,id){const r=await sb.from("docs").select("data").eq("path",coll+"/"+id).maybeSingle();if(r.error)throw r.error;return r.data?r.data.data:null},
  async list(coll){const r=await sb.from("docs").select("id,data").eq("coll",coll).limit(1000);if(r.error)throw r.error;return r.data||[]},
  async set(coll,id,data){const r=await sb.from("docs").upsert({path:coll+"/"+id,coll,id,data,owner:uid,updated_at:new Date().toISOString()},{onConflict:"path"});if(r.error)throw r.error},
  async del(coll,id){const r=await sb.from("docs").delete().eq("path",coll+"/"+id);if(r.error)throw r.error},
  watch(coll,fn,err){let alive=true,timer=null;const pull=()=>store.list(coll).then(rows=>{if(alive)fn(rows)}).catch(e=>err&&err(e));pull();
   const ch=sb.channel("docs:"+coll+":"+Math.random().toString(36).slice(2,6)).on("postgres_changes",{event:"*",schema:"public",table:"docs",filter:"coll=eq."+coll},()=>{clearTimeout(timer);timer=setTimeout(pull,80)}).subscribe();
   return()=>{alive=false;sb.removeChannel(ch)}}};
 // sala en tiempo real: presencia (quién está y dónde) + broadcast (campana)
 const tracker=makePeerTracker(),topicSubs=new Map();let mine={},tracked=false,pend=null,last=0;
 const ch=sb.channel("burgo-sala",{config:{presence:{key:TAB},broadcast:{self:true}}});
 const rebuild=()=>{const st=ch.presenceState(),list=[];for(const key in st){const metas=st[key];const m=metas[metas.length-1]||{};const s={...m};delete s.presence_ref;delete s._by;list.push({peer:key,by:m._by||null,isMe:key===TAB,sameTab:key===TAB,kind:"viewer",guest:false,presence:Object.freeze(s),updatedAt:Date.now()})}tracker.publish(list)};
 ch.on("presence",{event:"sync"},rebuild);
 ch.on("broadcast",{event:"*"},({event,payload})=>{const p=payload||{};(topicSubs.get(event)||[]).forEach(fn=>fn({topic:event,data:p.data,peer:p.peer,by:p.by,isMe:p.peer===TAB,sameTab:p.peer===TAB,kind:"viewer",guest:false}))});
 let ready=false;ch.subscribe(st=>{if(st==="SUBSCRIBED"){ready=true;flush()}});
 // la presencia se envía como máximo ~7 veces por segundo para no saturar Realtime
 const flush=()=>{if(!ready)return;const now=Date.now();if(now-last<140){if(!pend)pend=setTimeout(()=>{pend=null;flush()},140-(now-last));return}last=now;ch.track({...mine,_by:uid}).catch(()=>{});tracked=true};
 const room={
  presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=clone(patch[k])}flush();return Promise.resolve()},
  onPeers(fn){return tracker.onPeers(fn)},peers:()=>tracker.peers(),
  emit(topic,data){return ch.send({type:"broadcast",event:topic,payload:{data:clone(data),peer:TAB,by:uid}}).then(()=>{})},
  on(topic,fn){if(!topicSubs.has(topic))topicSubs.set(topic,new Set());topicSubs.get(topic).add(fn);return()=>topicSubs.get(topic).delete(fn)},
  connected:()=>ready,onConnection(fn){setTimeout(()=>fn(ready),0);return()=>{}}};
 const user={id:async()=>uid,me:async()=>({id:uid,name:""}),isOwner:async()=>admin,canEdit:async()=>admin,can:async()=>true,profiles:async()=>({})};
 return{user,db:makeDb(store),room};
}

/* =================== arranque: misma puerta que usa el juego =================== */
const useSupabase=!!(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase&&window.supabase.createClient);
const ready=(useSupabase?supabaseBackend():Promise.resolve(localBackend())).catch(e=>{console.error("[Burgo] No se pudo conectar a Supabase; sigo en modo local.",e);return localBackend()});
window.claude={use:name=>ready.then(b=>b[name]||null)};
})();
