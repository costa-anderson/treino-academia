/* Preferências do app e a tela de Configurações. Carrega antes do core.js. */
const PADRAO=()=>({tema:'auto',cor:'azul',letra:'normal',voz:true,bipe:true,vibra:true,prep:10,auto:true,abre:true,frase:true,dicas:true,hora:'05:00',s4:'aliviar',metas:{},trava:5,bloq:false,rev:-1,barra:{}});
const P=PADRAO(),raiz=document.documentElement,temaBase=raiz.dataset.theme;
const META0={sug:28,abd:38,bar:6,cor:2600};
const CORES={azul:'Azul',laranja:'Laranja',roxo:'Roxo',grafite:'Grafite'};
const escuro=()=>raiz.dataset.theme?raiz.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const horaTxt=()=>{const[h,m]=P.hora.split(':');return +h+'h'+(m==='00'?'':m)};
function guardarPref(){if(DEMO)return;try{localStorage.setItem('treino-pref',JSON.stringify(P))}catch{}}
function aplicarPref(){
 if(P.tema!=='auto')raiz.dataset.theme=P.tema;else if(temaBase)raiz.dataset.theme=temaBase;else delete raiz.dataset.theme;
 const a=$('app');a.dataset.cor=P.cor;a.dataset.letra=P.letra;
 for(const k in META0)T[k].meta=P.metas[k]||META0[k]}
function lerPref(){try{const p=JSON.parse(localStorage.getItem('treino-pref'));if(p)for(const k in P)if(typeof p[k]===typeof P[k])P[k]=p[k]}catch{}aplicarPref()}
function mudar(k,v){P[k]=v;guardarPref();aplicarPref();render()}

const chave=(k,t,d)=>`<button class="chave" role="switch" aria-checked="${P[k]}" data-a="liga" data-v="${k}"><span><b>${t}</b>${d}</span><i></i></button>`;
const escolha=(k,t,o,d='')=>`<div class="aj-lin"><b>${t}</b>${d?`<span>${d}</span>`:''}<div class="seg">${o.map(([v,n])=>`<button data-a="pref" data-v="${k}:${v}" aria-pressed="${String(P[k])===String(v)}">${n}</button>`).join('')}</div></div>`;
function vAjustes(){
 const nome={sug:'Meio-sugado',abd:'Abdominal',bar:'Barra fixa',cor:'Corrida 12 min'};
 return `<header class="aj-cab"><button data-a="sairaj" aria-label="Voltar"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Configurações</h1></header>
 <section class="aj"><h2>Aparência</h2>${escolha('tema','Tema',[['light','Claro'],['dark','Escuro'],['auto','Automático']])}
 ${ver==='feed'?`<div class="aj-lin"><b>Cor do app</b><div class="aj-cores">${Object.entries(CORES).map(([k,n])=>`<button data-a="pref" data-v="cor:${k}" aria-pressed="${P.cor===k}"><i data-c="${k}"></i>${n}</button>`).join('')}</div></div>`:''}
 ${escolha('letra','Tamanho do texto',[['normal','Normal'],['grande','Grande']])}</section>
 <section class="aj"><h2>Som</h2>${chave('voz','Voz','Fala a fase e as reps durante o timer')}${chave('bipe','Bipe','Toca quando muda de fase')}${chave('vibra','Vibração','Funciona no Android. No iPhone o navegador não permite')}</section>
 <section class="aj"><h2>Timer</h2>${escolha('prep','Preparo antes de começar',[[5,'5s'],[10,'10s'],[15,'15s'],[20,'20s']])}${chave('auto','Descanso automático','Na academia, começa ao marcar a série')}${chave('bloq','Timer na tela bloqueada','Aparece como uma música, com pausar e pular. Pode parar a música de outro app')}</section>
 <section class="aj"><h2>Treino</h2><div class="aj-lin aj-lado"><label for="aj_hora"><b>Horário da academia</b></label><input type="time" id="aj_hora" data-pref="hora" value="${P.hora}"></div>
 ${escolha('s4','Semana 4, de 18 a 24/01',[['aliviar','Aliviar 40%'],['manter','Manter a carga']],P.s4==='manter'?'Repete os números da semana 3. Com a data do TAF anotada, o app alivia sozinho nos 7 dias antes.':'Volume 40% menor. Depois de 24/01 entra a manutenção até a prova.')}
 <button class="aj-ir" data-a="taf"><span><b>Data e local do TAF</b>${S.taf?new Date(S.taf.data+'T12:00').toLocaleDateString('pt-BR')+(S.taf.local?', '+esc(S.taf.local):''):'Saem em 21/01'}</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></section>
 <section class="aj"><h2>Suas metas</h2>${Object.keys(T).map(k=>`<div class="aj-meta"><span><b>${nome[k]}</b>Edital ${num(T[k].ed)}</span><button data-a="meta" data-v="${k}:-1" aria-label="Diminuir a meta de ${nome[k]}">−</button><output>${num(T[k].meta)}</output><button data-a="meta" data-v="${k}:1" aria-label="Aumentar a meta de ${nome[k]}">+</button></div>`).join('')}</section>
 <section class="aj"><h2>O que aparece</h2>${chave('abre','Tela de abertura','Com a frase, por 1 segundo')}${chave('frase','Frase do dia','No topo da tela inicial')}${chave('dicas','Dicas do dia','O que fazer hoje e como')}</section>
 ${comTrava()?`<section class="aj"><h2>Senha</h2>${escolha('trava','Pedir de novo ao voltar',[[0,'Sempre'],[5,'5 min'],[30,'30 min']],'Ao abrir o app, pede sempre. Não pede no meio de um timer.')}<button class="aj-ir" data-a="trancaja"><span><b>Trancar agora</b></span></button></section>`:''}
 <section class="aj"><h2>Dados</h2>${comTrava()?`<button class="aj-ir" data-a="sincagora"><span><b>Nuvem</b><span id="aj_nuvem">${textoNuvem()}</span></span></button>`:''}<button class="aj-ir" data-a="copiarsem"><span><b>Copiar resumo da semana</b>Para colar no Claude e ajustar o treino</span></button><button class="aj-ir" data-a="baixar"><span><b>Baixar uma cópia</b>Arquivo com todos os seus treinos</span></button><button class="aj-ir" data-a="zerapref"><span><b>Voltar ao padrão</b>Desfaz só as configurações</span></button><button class="aj-ir perigo" data-a="apagar"><span><b>Apagar histórico</b>Treinos, cargas, recordes e diário</span></button></section>`}
