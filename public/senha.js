/* Senha para abrir o app. Quem confere na primeira vez é o banco; depois o celular guarda só um hash
   para abrir sem internet. A senha fica na memória enquanto o app está aberto e nunca é gravada. */
const KT='treino-trava';let saiuEm=0,erradas=0,esperaAte=0;
const comTrava=()=>!DEMO&&temNuvem();
const normal=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),deB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function hashSenha(s,sal){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(s),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:250000},k,256))}
const travaSalva=()=>{try{return JSON.parse(localStorage.getItem(KT))}catch{return null}};
async function guardarTrava(s){const sal=crypto.getRandomValues(new Uint8Array(16));try{localStorage.setItem(KT,JSON.stringify({sal:b64(sal),hash:await hashSenha(s,sal)}));localStorage.removeItem('treino-codigo')}catch{}}
const trancado=()=>!$('trava').hidden;
function trancar(){if(!comTrava())return;codigo='';const t=$('trava');
 t.innerHTML=`<div class="f-abre">${[...Array(28).keys()].map(i=>`<i class="${S.dias[i]?.status?'fe':i===S.hoje?'hj':''}"></i>`).join('')}</div>${P.frase?`<p class="fr">${frase(S.hoje)}</p>`:''}<form id="fTrava"><input type="text" name="username" autocomplete="username" value="treino-taf" hidden><label for="tSenha">Senha</label><div class="t-cx"><input id="tSenha" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required><button type="button" id="tVer" aria-pressed="false">Ver</button></div><p id="tErro" role="alert"></p><button id="tOk">Entrar</button></form>`;
 t.hidden=false;$('app').classList.add('fechado');
 $('tVer').onclick=()=>{const i=$('tSenha'),v=i.type==='password';i.type=v?'text':'password';$('tVer').textContent=v?'Ocultar':'Ver';$('tVer').setAttribute('aria-pressed',v)};
 $('fTrava').onsubmit=e=>{e.preventDefault();abrirCom($('tSenha').value)}}
async function abrirCom(txt){const s=normal(txt),er=m=>{$('tErro').textContent=m;$('tOk').disabled=false;$('tOk').textContent='Entrar'};if(!s)return er('Digite a senha.');
 if(Date.now()<esperaAte)return er(`Muitas tentativas. Espere ${Math.ceil((esperaAte-Date.now())/1000)}s.`);
 $('tErro').textContent='';$('tOk').disabled=true;$('tOk').textContent='Conferindo…';
 const t=travaSalva();if(t&&await hashSenha(s,deB64(t.sal))===t.hash)return liberar(s);
 try{const r=await chamar('treino_ler',{p_codigo:s});if(!r.erro){await guardarTrava(s);return liberar(s)}
  if(++erradas>=5){erradas=0;esperaAte=Date.now()+30000}er(/^Muitas/.test(r.erro)?r.erro:'Senha incorreta.')
 }catch(e){if(t&&++erradas>=5){erradas=0;esperaAte=Date.now()+30000}er(e.message==='instalar'?'O banco não foi encontrado. Confira o Supabase.':t?'Senha incorreta.':'Na primeira vez precisa de internet. Confira a conexão.')}}
function liberar(s){erradas=0;codigo=s;$('trava').hidden=true;$('trava').innerHTML='';$('app').classList.remove('fechado');acordarSom();virarDia();render(1);stNuvem('envia');sincronizar()}
/* tranca de novo se ficou fora por mais tempo que o escolhido; nunca no meio de um timer */
function aoVoltar(){if(comTrava()&&!trancado()&&!crono&&saiuEm&&Date.now()-saiuEm>=P.trava*60000)trancar();saiuEm=0}
