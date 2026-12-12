import { DurableObject } from "cloudflare:workers";
import { init, command, view } from "./simulation.js";
import { OFFICE, CSS, CLIENT } from "./office.js";
const json=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
const token=()=>crypto.randomUUID();
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(req.method==="GET"&&url.pathname==="/") return new Response(PAGE,{headers:{"Content-Type":"text/html; charset=utf-8"}});
 if(req.method==="POST"&&url.pathname==="/api/create"){
  const code=crypto.randomUUID().replaceAll("-","").slice(0,12).toUpperCase();
  const result=await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(new Request("https://room/create",req));
  return json({...await result.json(),code},result.status);
 }
 const m=url.pathname.match(/^\/api\/room\/([A-F0-9]{12})\/(join|state|ready|leave|studio|play)$/);
 if(m) return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(new Request("https://room/"+m[2],req));
 return json({error:"Rota inexistente"},404);
}};
export class Room extends DurableObject {
 async fetch(req){
  const action=new URL(req.url).pathname.slice(1);
  if(req.method!=="POST") return json({error:"Método inválido"},405);
  let b;try{b=await req.json()}catch{return json({error:"JSON inválido"},400)}
  if(!b||typeof b!=="object")return json({error:"Dados inválidos"},400);
  return this.ctx.storage.transaction(async tx=>{
   let s=await tx.get("room");
   const name=typeof b.name==="string"?b.name.trim().slice(0,32):"";
   const code=typeof b.code==="string"?b.code:"";
   let member;
   if(action==="create"){
    if(s)return json({error:"Sala existente"},409);
    if(!name)return json({error:"Informe seu nome"},400);
    member={id:token(),name,secret:token(),ready:false};
    s={players:[member],created:Date.now(),mode:b.solo===true?"solo":"multi",started:b.solo===true};
   }else{
    if(!s)return json({error:"Sala não encontrada"},404);
    if(action==="join"){
     if(!name)return json({error:"Informe seu nome"},400);
     if(s.started||s.mode==="solo")return json({error:"Partida já iniciada"},409);
     if(s.players.length>=4)return json({error:"Sala cheia"},409);
     member={id:token(),name,secret:token(),ready:false};s.players.forEach(p=>p.ready=false);s.players.push(member);
    }else{
     member=s.players.find(p=>p.secret===b.secret);
     if(!member)return json({error:"Acesso negado"},403);
     if(action==="ready"){if(!s.started)member.ready=!!b.ready;}
     else if(action==="leave"){if(s.started)return json({error:"Partida iniciada; sessão preservada"},409);s.players=s.players.filter(p=>p.id!==member.id);s.players.forEach(p=>p.ready=false);if(s.players.length)await tx.put("room",s);else await tx.delete("room");return json({ok:true});}
     else if(action==="studio"){if(!s.started)return json({error:"Partida não iniciada"},409);const studio=typeof b.studio==="string"?b.studio.trim().slice(0,50):"";if(!studio)return json({error:"Informe o nome do estúdio"},400);if(member.studio)return json({error:"Estúdio já criado"},409);member.studio=studio;}
     else if(action==="play"){try{command(s,member,b)}catch(e){return json({error:e.message},400)}}
     else if(action!=="state")return json({error:"Rota inexistente"},404);
    }
   }
   if(s.started)init(s);
   if(!s.started&&s.players.length>=2&&s.players.every(p=>p.ready)){s.started=true;init(s);await tx.put("room",s);}
   else if(action!=="state")await tx.put("room",s);
   return json({secret:member.secret,id:member.id,started:!!s.started,mode:s.mode||"multi",players:s.players.map(({id,name,ready,studio})=>({id,name,ready,studio})),host:s.players[0].id,sim:s.started?view(s,member):null});
  });
 }
}
const PAGE=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cinema Tycoon Online</title><style>body{background:#111319;color:#f5f5f5;font:16px system-ui;margin:0}main{max-width:650px;margin:8vh auto;padding:24px}h1{font-size:38px}small{color:#aaa}section{background:#1c2029;padding:24px;border:1px solid #343945;border-radius:16px;margin-top:24px}input,button{box-sizing:border-box;width:100%;padding:14px;margin:6px 0;border-radius:8px;border:1px solid #41495a;font:inherit}input{background:#111319;color:white}button{background:#e7bf70;color:#161616;font-weight:bold;cursor:pointer}li{padding:12px;border-bottom:1px solid #343945}#error{color:#ff9c9c}code{letter-spacing:2px}${CSS}</style><main><small>ALPHA 0.7 • HOLLYWOOD INDUSTRY</small><h1>Cinema Tycoon</h1><p>Construa seu império cinematográfico.</p><section id="entry"><input id="name" maxlength="32" placeholder="Seu nome"><button id="resume" hidden>Continuar partida salva</button><button id="solo">Jogar solo</button><button id="create">Criar sala privada</button><input id="code" maxlength="12" placeholder="Código da sala"><button id="join">Entrar na sala</button></section><section id="lobby" hidden><small>SALA PRIVADA</small><h2 id="room"></h2><button id="copy">Copiar código</button><p id="count"></p><ul id="players"></ul><button id="ready">Estou pronto</button><button id="leave">Sair da sala</button></section><section id="game" hidden><small>PARTIDA INICIADA</small><h2 id="studioTitle">Crie seu estúdio</h2><div id="studioForm"><input id="studioName" maxlength="50" placeholder="Nome do estúdio"><button id="studioSave">Fundar estúdio</button></div><p id="studioStatus"></p><ul id="studios"></ul>${OFFICE}<button id="exitGame">Voltar ao menu (sessão preservada)</button></section><p id="error" role="alert" style="position:sticky;bottom:0;background:#111319;z-index:2"></p></main><script>
const $=id=>document.getElementById(id);let session=null,ready=false,busy=false;
async function api(path,data){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw Error(d.error||'Erro de conexão');return d}
function render(d){if(d.started){$("entry").hidden=true;$("lobby").hidden=true;$("game").hidden=false;const me=d.players.find(p=>p.id===session.id);$("studioForm").hidden=!!me?.studio;$("studioTitle").textContent=me?.studio||"Crie seu estúdio";$("studioStatus").textContent=me?.studio?"Estúdio fundado.":"Escolha o nome da sua empresa cinematográfica.";$("studios").replaceChildren(...d.players.map(p=>{const li=document.createElement("li");li.textContent=p.name+" • "+(p.studio||"Criando estúdio");return li}));renderOffice(d);return;}$("game").hidden=true;$('entry').hidden=true;$('lobby').hidden=false;$('room').textContent=session.code;$('count').textContent=d.players.length+' / 4 jogadores';$('players').replaceChildren(...d.players.map(p=>{const li=document.createElement('li');li.textContent=p.name+(p.id===d.host?' • Anfitrião':'')+(p.ready?' • Pronto':' • Aguardando');return li}));ready=!!d.players.find(p=>p.id===session.id)?.ready;$('ready').textContent=ready?'Cancelar pronto':'Estou pronto'}
async function act(fn){if(busy)return;busy=true;try{$('error').textContent='';await fn()}catch(e){$('error').textContent=e.message}finally{busy=false}}
async function enter(create,solo=false){await act(async()=>{const name=$('name').value;const code=$('code').value.trim().toUpperCase();const d=await api(create?'/api/create':'/api/room/'+code+'/join',{name,solo});session={code:create?d.code:code,secret:d.secret,id:d.id};localStorage.setItem('cinema-session',JSON.stringify(session));render(d)})}
$("solo").onclick=()=>enter(true,true);$('create').onclick=()=>enter(true);$('join').onclick=()=>enter(false);$('copy').onclick=()=>act(()=>navigator.clipboard.writeText(session.code));$('ready').onclick=()=>act(async()=>render(await api('/api/room/'+session.code+'/ready',{secret:session.secret,ready:!ready})));$('leave').onclick=()=>act(async()=>{await api('/api/room/'+session.code+'/leave',{secret:session.secret});session=null;localStorage.removeItem('cinema-session');$('resume').hidden=true;$('entry').hidden=false;$('lobby').hidden=true});$('studioSave').onclick=()=>act(async()=>render(await api('/api/room/'+session.code+'/studio',{secret:session.secret,studio:$('studioName').value})));$('exitGame').onclick=()=>{if(busy)return;session=null;$('resume').hidden=false;$('game').hidden=true;$('entry').hidden=false};
async function refresh(){if(session&&!busy)await act(async()=>render(await api('/api/room/'+session.code+'/state',{secret:session.secret})))}
${CLIENT}
$('resume').onclick=()=>{try{session=JSON.parse(localStorage.getItem('cinema-session'))}catch{}refresh()};try{session=JSON.parse(localStorage.getItem('cinema-session'));$('resume').hidden=!session}catch{}refresh();setInterval(()=>{if(!document.hidden&&session)refresh()},5000);
</script></html>`;
