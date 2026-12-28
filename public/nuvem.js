/* Guarda no celular e sincroniza com o Supabase.
   O celular vem primeiro: tudo funciona sem internet e é enviado quando a conexão volta. */
/* Endereço e chave vêm do env.js, que não fica no repositório. Sem ele, o app funciona só no celular. */
const temNuvem=()=>!!window.NUVEM?.url;
const K='treino-dados',KC='treino-codigo';
let codigo='',rev=0,pendente=false,enviando=false,nuvemSt='desligada',nuvemEm=null,ult={},ultG='',tEnvia;
const semM=({m,...r})=>r,VAZIO=JSON.stringify(novoDia());
const geral=()=>({taf:S.taf,emom:S.emom,P:{...P}});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function documento(){const dias={};for(const i in S.dias)if(S.dias[i].m)dias[i]=S.dias[i];return{v:1,dias,rec:S.rec,apag:S.apag||{},geral:geral(),gm:S.gm||0,zerado:S.zerado||0}}
function marcarBase(){ult={};for(const i in S.dias)if(S.dias[i].m)ult[i]=JSON.stringify(semM(S.dias[i]));ultG=JSON.stringify(geral())+JSON.stringify(S.rec)+JSON.stringify(S.apag||{})}
function aplicarDoc(d){S.dias={};for(const i in d.dias||{})S.dias[i]=Object.assign(novoDia(),d.dias[i]);S.rec=d.rec||[];S.apag=d.apag||{};S.gm=d.gm||0;S.zerado=d.zerado||0;
 if(d.geral){S.taf=d.geral.taf||null;S.emom=d.geral.emom||{};for(const k in P)if(typeof d.geral.P?.[k]===typeof P[k])P[k]=d.geral.P[k]}
 aplicarPref();marcarBase()}
/* junta dois aparelhos: em cada dia vale a edição mais nova */
function juntar(a,b){const z=Math.max(a.zerado||0,b.zerado||0),dias={},apag={...a.apag,...b.apag},rec=new Map(),g=(a.gm||0)>=(b.gm||0)?a:b;
 for(const i of new Set([...Object.keys(a.dias||{}),...Object.keys(b.dias||{})])){const x=a.dias?.[i],y=b.dias?.[i],m=!y||x&&(x.m||0)>=(y.m||0)?x:y;if((m.m||0)>z)dias[i]=m}
 for(const r of [...(b.rec||[]),...(a.rec||[])])if(!apag[r.id]&&(r.m||0)>z)rec.set(r.id,r);
 return{v:1,dias,rec:[...rec.values()].sort((x,y)=>x.m-y.m),apag,geral:g.geral||a.geral||b.geral,gm:Math.max(a.gm||0,b.gm||0),zerado:z}}
function gravaLocal(){try{localStorage.setItem(K,JSON.stringify({...documento(),rev,pendente}))}catch{avisar('Sem espaço para salvar neste celular.')}}
/* chamado a cada mudança: compara com o último salvo e só grava o que mudou */
function guardar(){
 if(DEMO)return;let mud=false;const t=Date.now();
 S.rec.forEach(r=>{r.id??=uid();r.m??=t});
 for(const i in S.dias){const s=JSON.stringify(semM(S.dias[i]));if(ult[i]===s||s===VAZIO&&!ult[i])continue;S.dias[i].m=t;ult[i]=s;mud=true}
 const g=JSON.stringify(geral())+JSON.stringify(S.rec)+JSON.stringify(S.apag||{});if(g!==ultG){S.gm=t;ultG=g;mud=true}
 if(mud){pendente=true;gravaLocal();clearTimeout(tEnvia);tEnvia=setTimeout(sincronizar,1500)}}
async function chamar(f,a){
 if(!temNuvem())throw Error('instalar');
 const r=await fetch(NUVEM.url+'/rest/v1/rpc/'+f,{method:'POST',headers:{'Content-Type':'application/json',apikey:NUVEM.chave},body:JSON.stringify(a)});
 if(!r.ok)throw Error(r.status===404?'instalar':'rede');return r.json()}
function stNuvem(s){nuvemSt=s;if(s==='ok')nuvemEm=new Date();if(S.aba==='ajustes'&&!$('camada').innerHTML)render()}
async function sincronizar(){
 if(DEMO||!codigo||enviando)return;enviando=true;let mandando=false;
 try{for(let n=0;n<4;n++){
  if(!pendente){const r=await chamar('treino_ler',{p_codigo:codigo});if(r.erro)throw Error(r.erro);
   if(r.rev!==rev){if(r.dados?.v)aplicarDoc(juntar(documento(),r.dados));rev=r.rev;gravaLocal();render()}break}
  pendente=false;mandando=true;const r=await chamar('treino_salvar',{p_codigo:codigo,p_dados:documento(),p_rev:rev});
  if(r.erro)throw Error(r.erro);
  mandando=false;
  if(r.conflito){const j=r.dados?.v?juntar(documento(),r.dados):documento();aplicarDoc(j);rev=r.rev;pendente=true;gravaLocal();render();continue}
  rev=r.rev;gravaLocal();if(!pendente)break}
  stNuvem(pendente?'espera':'ok')
 }catch(e){if(mandando)pendente=true;gravaLocal();stNuvem(/^Código/.test(e.message)?'codigo':e.message==='instalar'?'instalar':'espera')}
 enviando=false}
async function entrarNuvem(c){c=c.toLowerCase().replace(/[^a-z0-9]/g,'');if(!c)return'Digite o código.';
 try{const r=await chamar('treino_ler',{p_codigo:c});if(r.erro)return r.erro;
  codigo=c;try{localStorage.setItem(KC,c)}catch{}
  if(r.dados?.v)aplicarDoc(juntar(documento(),r.dados));rev=r.rev;pendente=true;gravaLocal();sincronizar();return null
 }catch(e){return e.message==='instalar'?'O banco ainda não foi instalado no Supabase.':'Sem conexão agora. Tente de novo com internet.'}}
function sairNuvem(){codigo='';rev=0;nuvemSt='desligada';try{localStorage.removeItem(KC)}catch{}gravaLocal()}
const textoNuvem=()=>({desligada:'Desligada. Os dados estão só neste celular',ok:'Tudo salvo'+(nuvemEm?' às '+nuvemEm.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):''),espera:'Sem conexão. Envia sozinho quando voltar',codigo:'Código recusado. Entre de novo',instalar:'O banco ainda não foi instalado'})[nuvemSt];
function iniciarDados(){
 if(DEMO)return;
 try{codigo=localStorage.getItem(KC)||'';const d=JSON.parse(localStorage.getItem(K));if(d){rev=d.rev||0;pendente=!!d.pendente;aplicarDoc(d)}else marcarBase()}catch{marcarBase()}
 if(codigo){nuvemSt='espera';sincronizar()}
 navigator.storage?.persist?.().catch(()=>{});
 addEventListener('online',sincronizar)}
