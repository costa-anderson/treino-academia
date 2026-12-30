/* Motor do app: desenho, som, descanso, timer, folhas e ações. */
const V={},ver='feed';
function render(topo){const t=$('tela'),y=t.scrollTop;
 t.innerHTML=S.aba==='ajustes'?vAjustes():V[S.aba]();$('nav').innerHTML=vNav();t.scrollTop=topo?0:y;guardar()}
let tAviso;function avisar(m){$('aviso').innerHTML=`<div class="aviso">${esc(m)}</div>`;clearTimeout(tAviso);tAviso=setTimeout(()=>$('aviso').innerHTML='',2600)}
/* dia completo: fechado como concluído, ou tudo feito e ainda não fechado */
const completo=i=>{const D=S.dias[i];return!!D&&(D.status?D.status==='Concluído':ordens(i).every(x=>x.ok||x.op||x.par==='lombar'))};
/* 28 bolinhas: as 4 semanas em que você está. Só o dia completo ganha o check */
const pontos=()=>{const z=Math.floor(S.hoje/28)*28;return[...Array(28).keys()].map(k=>{const i=z+k,c=completo(i);return`<i class="${c?'fe':i===S.hoje?'hj':''}">${c?okSvg:''}</i>`}).join('')};
let tPre;function abertura(forcar){clearTimeout(tPre);if((!P.abre||comTrava())&&forcar!==true)return;const p=$('pre');
 p.innerHTML=`<div class="f-abre">${pontos()}</div>${P.frase?`<p class="fr">${frase(S.hoje)}</p>`:''}<div class="carga"><i></i></div><small>Dia ${S.hoje+1}${S.hoje<28?' de 28':''}. Toque para entrar.</small>`;p.hidden=false;tPre=setTimeout(entrarApp,1200)}
function entrarApp(){clearTimeout(tPre);$('pre').hidden=true}

/* ---------- lombar ---------- */
const ultimaDor=i=>{for(let j=i-1;j>=0;j--)if(S.dias[j]?.dor!=null)return S.dias[j].dor;return null};
function alertaDor(v,i){if(v==null)return'';const a=ultimaDor(i),sobe=a!=null&&v-a>=2;
 return v>=7?'Dor forte. Não treine com carga hoje e procure avaliação.':sobe?`Subiu de ${a} para ${v}. Reduza a carga e pare se piorar.`:v>=5?'Dor moderada. Reduza a carga e pare se piorar.':''}
const linhaDor=(a,v)=>`<div class="dor">${[...Array(11).keys()].map(x=>`<button data-a="${a}" data-v="${x}" aria-pressed="${x===v}">${x}</button>`).join('')}</div>`;
const caixaDor=(v,i)=>{const t=alertaDor(v,i);return t?`<p class="alerta" role="alert">${t}</p>`:''};

/* ---------- som, voz e tela acesa (tudo funciona sem internet) ---------- */
let trava=null;
function acordarSom(){try{som??=new(window.AudioContext||window.webkitAudioContext)();som.resume?.()}catch{}}
function bip(f=880,t=.16){if(P.vibra)navigator.vibrate?.(120);if(!P.bipe)return;acordarSom();try{const o=som.createOscillator(),g=som.createGain();o.frequency.value=f;g.gain.value=.3;o.connect(g).connect(som.destination);o.start();o.stop(som.currentTime+t)}catch{}}
function falar(x){if(!P.voz||!window.speechSynthesis||crono?.b.k==='cad')return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance([x.n,x.c==='on'||x.n==='Prepare-se'?x.alvo:''].filter(Boolean).join('. ').replace(/[–-](?=\d)/g,' a '));
 const v=speechSynthesis.getVoices().filter(q=>/^pt/i.test(q.lang)).sort((a,b)=>b.localService-a.localService||/br/i.test(b.lang)-/br/i.test(a.lang))[0];if(v)u.voice=v;u.lang='pt-BR';u.rate=1.05;speechSynthesis.speak(u)}catch{}}
async function prenderTela(){try{trava=await navigator.wakeLock?.request('screen')}catch{}}
function soltarTela(){trava?.release?.().catch?.(()=>{});trava=null}
const vel=()=>1;

/* ---------- tela bloqueada (opção em Configurações) ----------
   O celular só mostra na tela bloqueada o que está tocando. Por isso toca uma faixa que não dá para ouvir. */
let faixa=null,tMidia;
function criarFaixa(){const n=80000,b=new ArrayBuffer(44+n*2),d=new DataView(b),t=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));
 t(0,'RIFF');d.setUint32(4,36+n*2,true);t(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,16000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);t(36,'data');d.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)d.setInt16(44+i*2,Math.round(40*Math.sin(Math.PI*i/80)),true);
 const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;return a}
const tocar=()=>{faixa?.play().catch(()=>{})},sessao=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}};
function midiaLiga(){if(!P.bloq||!navigator.mediaSession)return;clearTimeout(tMidia);sessao('playback');faixa??=criarFaixa();tocar();
 const h=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch{}},livre=()=>!$('sobre').innerHTML;
 h('play',()=>{if(crono?.p&&livre())A.pausa();else tocar()});h('pause',()=>{if(crono&&!crono.p)A.pausa();else if(desc)tocar()});h('nexttrack',()=>{if(crono){if(livre()&&!crono.p)A.pula()}else if(desc)A.pulardesc()})}
function midiaMostra(){const m=navigator.mediaSession,c=crono;if(!P.bloq||!faixa||!m||!c&&!desc)return;let t,s,dur,pos;
 if(c){const x=c.f[c.i],p=c.f[c.i+1];t=nomeFase(x)+(x.alvo?': '+x.alvo:'');s=p?'A seguir: '+nomeFase(p).toLowerCase():'Última parte';dur=x.s==null?600:x.s+(x.mais||0);pos=x.s==null?c.r:x.s-c.r}
 else{t='Descanso';s=desc.nome;dur=desc.tot;pos=desc.tot-desc.r}
 try{m.metadata=new MediaMetadata({title:t,artist:s,album:c?c.b.n:'Academia',artwork:[192,512].map(q=>({src:`icons/icon-${q}.png`,sizes:q+'x'+q,type:'image/png'}))});m.playbackState=c?.p?'paused':'playing';m.setPositionState?.({duration:dur,position:Math.min(dur,Math.max(0,pos)),playbackRate:1})}catch{}}
/* espera o último bipe antes de sair da tela bloqueada */
function midiaPara(){clearTimeout(tMidia);if(faixa)tMidia=setTimeout(()=>{if(crono||desc)return;faixa.pause();sessao('auto');const m=navigator.mediaSession;m.metadata=null;m.playbackState='none'},1500)}

/* ---------- descanso da academia (na lista de exercícios) ---------- */
function descansar(seg,nome){fimDesc();desc={r:seg,tot:seg,nome,u:Date.now()};midiaLiga();midiaMostra();desc.id=setInterval(()=>{const a=Date.now();desc.r-=(a-desc.u)/1000*vel();desc.u=a;if(desc.r<=0){bip(1100,.35);fimDesc();avisar('Descanso acabou. Próxima série.')}else pintaDesc()},100);pintaDesc(true)}
function pintaDesc(tudo){if(tudo)$('descanso').innerHTML=`<div class="desc"><b id="dRel"></b><span>Descanso<br>${esc(desc.nome)}</span><button data-a="mais15">+15s</button><button data-a="pulardesc">Pular</button></div>`;$('dRel').textContent=mmss(Math.ceil(desc.r))}
function fimDesc(){if(desc){clearInterval(desc.id);midiaPara()}desc=null;$('descanso').innerHTML=''}

/* ---------- academia: troca e carga ---------- */
const ALT={
 'Barra fixa pronada':['Puxada pronada na polia','Barra com elástico'],'Supino reto com barra':['Supino com halteres','Flexão de braço'],'Remada curvada com barra':['Remada com peito apoiado','Remada baixa na polia'],'Desenvolvimento militar em pé':['Desenvolvimento sentado com halteres','Desenvolvimento na máquina'],'Face pull ou crucifixo inverso':['Crucifixo inverso na máquina','Face pull com elástico'],
 'Agachamento livre com barra':['Leg press','Agachamento com halter à frente'],'Terra romeno com barra ou halter':['Mesa flexora','Elevação pélvica'],'Passada com halteres':['Avanço parado','Step-up no banco'],'Panturrilha em pé com halter':['Panturrilha no leg press','Panturrilha no degrau'],'Prancha frontal':['Prancha lateral','Dead bug'],
 'Retração escapular na barra':['Retração na polia alta','Suspensão na barra'],'Isometria com queixo acima da barra':['Isometria com elástico','Suspensão na barra'],'Barra fixa negativa':['Negativa com elástico','Puxada na polia com descida lenta'],'Paralelas, peso do corpo':['Paralela assistida','Supino fechado'],'Remada serrote unilateral':['Remada unilateral na polia','Remada na máquina'],'Dead bug controlado':['Bird dog','Prancha frontal'],
 'Step-up no banco com halteres':['Avanço alternado','Leg press unilateral'],'Stiff unilateral com halter':['Mesa flexora unilateral','Stiff unilateral sem carga'],'Kettlebell swing ou halter':['Elevação pélvica','Swing com halter leve'],'Panturrilha sentado':['Panturrilha com joelho dobrado','Panturrilha no leg press'],'Agachamento búlgaro ou mini-band':['Afundo parado','Caminhada lateral com mini-band'],
 'Thruster com halteres':['Thruster com barra leve','Agachamento e desenvolvimento separados'],'Flexão explosiva ou com pausa':['Flexão com mãos elevadas','Supino leve com halteres'],"Farmer's walk":['Caminhada com kettlebells','Suspensão na barra'],'Abdominal roda ou prancha lateral':['Prancha lateral','Prancha frontal']};
const SEMCARGA=['Retração escapular na barra','Isometria com queixo acima da barra','Prancha frontal','Dead bug controlado','Flexão explosiva ou com pausa','Abdominal roda ou prancha lateral'],CORPO=/^Barra|^Paralela/;
const exDe=(i,k)=>gymDe(i).x[k],nomeEx=(i,k)=>S.dias[i]?.troca[k]||exDe(i,k)[0],usaCarga=(i,k)=>!SEMCARGA.includes(exDe(i,k)[0]);
/* o que entra no número da carga: na barra, só as anilhas dos dois lados, sem a barra */
const comoConta=n=>CORPO.test(n)||/flexão|elástico|suspensão|no degrau|sem carga|^caminhada lateral/i.test(n)?'Só o peso extra. Sem extra, deixe 0':/^Face pull ou/.test(n)?'Pilha do cabo, ou os dois halteres somados':/^Terra/.test(n)?'Anilhas dos dois lados, sem a barra. Barra pronta ou halteres: o peso todo':/^Panturrilha em pé/.test(n)?'Halteres somados, ou a pilha da máquina':/serrote|swing|halter à frente/i.test(n)?'Peso do halter que você usa':/com halter|halteres|passada|avanço|afundo|farmer|kettlebells|step-up|búlgaro/i.test(n)?'Some os halteres das duas mãos':/com barra|militar|supino fechado/i.test(n)?'Anilhas dos dois lados, sem a barra. Barra pronta: o peso dela':'Tudo o que você move: anilhas ou pilha';
const kg=(v,nome='')=>v?num(v)+' kg':CORPO.test(nome)?'peso do corpo':'sem carga';
const maxCarga=(i,k)=>Math.max(0,...Object.entries(S.dias[i]?.carga||{}).filter(([q])=>q.startsWith(k+'-')).map(([,v])=>v));
function ultimaCarga(nome,i){for(let j=i-1;j>=0;j--){const g=gymDe(j);if(!g||!S.dias[j])continue;for(let k=0;k<g.x.length;k++)if(nomeEx(j,k)===nome&&maxCarga(j,k))return maxCarga(j,k)}return 0}
/* a última vez deste exercício, série por série: vale a mais recente com carga; sem nenhuma, a mais recente feita */
function ultimaVez(nome,i){let feito='';for(let j=i-1;j>=0;j--){const g=gymDe(j);if(!g||!S.dias[j])continue;for(let k=0;k<g.x.length;k++){if(nomeEx(j,k)!==nome)continue;
  const c=doEx(j,k).filter(q=>S.dias[j].sets[q]).map(q=>S.dias[j].carga[q]||0);if(!c.length)continue;
  if(c.some(Boolean))return'Última vez, '+dm(j)+': <b>'+(c.every(v=>v===c[0])?num(c[0]):c.map(num).join(' / '))+' kg</b>';
  feito||='Última vez, '+dm(j)+': <b>'+kg(0,nome)+'</b>'}}return feito||'Primeira vez neste exercício'}
const pesoDe=(i,k)=>S.dias[i]?.peso[k]??(maxCarga(i,k)||ultimaCarga(nomeEx(i,k),i));
/* corrigindo uma academia já feita: 'ed' veio da lista do dia, 'dia' veio do diário */
let edg=null;
const doEx=(i,k)=>[...Array(exDe(i,k)[1]).keys()].map(z=>k+'-'+z),exFeito=(i,k)=>doEx(i,k).every(q=>S.dias[i]?.sets[q]);
/* exercício já completo: mudar o peso corrige as séries que estavam com ele; séries com outra carga ficam */
const grupoPeso=(i,k)=>exFeito(i,k)?doEx(i,k).filter(q=>!S.dias[i].carga[q]||S.dias[i].carga[q]===pesoDe(i,k)):[];
function mudarPeso(i,k,v,g=grupoPeso(i,k)){const D=dia(i);D.peso[k]=v;g.forEach(q=>D.carga[q]=v)}
function abrirEdicaoGym(m){edg=m;S.gym=true;render(1)}
function marcarSerie(i,q,on){const D=dia(i),k=q.split('-')[0];if(on){D.sets[q]=true;if(usaCarga(i,k))D.carga[q]=pesoDe(i,k)}else{delete D.sets[q];delete D.carga[q]}}
const seriesFeitas=i=>Object.values(S.dias[i]?.sets||{}).filter(Boolean).length;
const execDe=(i,k)=>S.dias[i]?.troca[k]?`No lugar de ${exDe(i,k)[0].toLowerCase()}. Mesmas séries e reps.`:EXE[exDe(i,k)[0]][0];

/* ---------- timer ---------- */
const contaReps=b=>(b.k==='emom'||b.k==='tempo')&&b.val&&(b.r==='sug'||b.r==='abd');
function fases(b){
 const f=[{n:'Prepare-se',s:b.k==='cad'?5:P.prep,c:'neu'}],r=n=>[...Array(n).keys()],at=S.emom[b.id]||b.at,i0=S.dia;
 if(b.k==='cont'){f.push({n:b.n,s:b.m*60,c:'on',v:1});r(b.str||0).forEach(()=>f.push({n:'Acelere',s:20,c:'on',alvo:'solto, sem dar o máximo'},{n:'Caminhe',s:60,c:'off'}));if(b.str)f.pop()}
 if(b.k==='emom')r(b.m).forEach(i=>f.push({n:'Minuto '+(i+1)+' de '+b.m,s:at,mais:60-at,c:'on',alvo:b.alvo,v:i+1},{n:'Respire',s:60-at,c:'off',alvo:'até virar o minuto',v:i+1}));
 if(b.k==='cad')r(b.v).forEach(i=>passos(b.ex).forEach(q=>f.push({...q,c:q.c==='on'?'on':'neu',alvo:'Rep '+(i+1)+' de '+b.v,v:i+1})));
 if(b.k==='hiit'){f.push({n:'Aquecimento',s:300,c:'neu'});r(b.v).forEach(i=>{f.push({n:'Forte',s:b.on,c:'on',v:i+1,alvo:(i+1)+' de '+b.v});if(i<b.v-1)f.push({n:'Leve',s:b.off,c:'off',v:i+1,alvo:'recupere o fôlego'})});f.push({n:'Volta à calma',s:300,c:'neu'})}
 if(b.k==='dist'){if(b.aq){f.push({n:'Aquecimento',s:300,c:'neu',alvo:'trote leve'});r(3).forEach(()=>f.push({n:'Acelere',s:20,c:'neu',alvo:'solto, sem dar o máximo'},{n:'Caminhe',s:40,c:'neu'}))}r(b.v).forEach(i=>{f.push({n:b.v>1?b.un+' '+(i+1)+' de '+b.v:'Valendo',s:null,c:'on',v:i+1,alvo:b.alvo+(b.tm?' em '+b.tm.map(mmss).join(' a '):''),bt:b.bt});if(i<b.v-1)f.push({n:b.aq?'Caminhe':'Descanse',s:b.off,c:'off',v:i+1,alvo:'pausa'})});if(b.aq)f.push({n:'Volta à calma',s:300,c:'neu'})}
 if(b.k==='tempo')r(b.v).forEach(i=>{f.push({n:b.v>1?'Série '+(i+1)+' de '+b.v:'Valendo',s:b.on,c:'on',v:i+1,alvo:b.alvo});if(i<b.v-1)f.push({n:'Descanse',s:b.off,c:'off',v:i+1,alvo:b.off?'pausa':'toque quando estiver pronto',bt:'Próxima série'})});
 if(b.k==='gym'){const D=dia(i0);gymDe(i0).x.forEach((x,k,l)=>r(x[1]).forEach(z=>{if(D.sets[k+'-'+z])return;
  f.push({ex:k,z,s:null,c:'on',set:k+'-'+z,v:k+1,alvo:x[2]+(/[ms]$/.test(x[2])?'':' reps'),bt:'Série feita'},{ex:k,z,n:'Descanse',s:x[4],c:'off',v:k+1,prox:z<x[1]-1?k:l[k+1]?k+1:null})}));f.pop()}
 return f}
const nomeFase=x=>x.set?nomeEx(S.dia,x.ex):x.n;
function dicaFase(x){if(x.set)return`Série ${x.z+1} de ${exDe(S.dia,x.ex)[1]}. ${execDe(S.dia,x.ex)}`;if(x.prox!=null)return'Prepare: '+nomeEx(S.dia,x.prox).toLowerCase()+'.';return crono.b.dica||''}
function abrirTimer(b){
 const f=fases(b);if(f.length<2)return avisar('Todas as séries já estão marcadas.');acordarSom();prenderTela();fimDesc();midiaLiga();
 crono={b,f,i:0,r:f[0].s,u:Date.now(),p:false,max:Math.max(...f.map(x=>x.v||0)),ult:null,reps:[],tp:[],feitas:0};
 $('camada').innerHTML=`<div class="timer" id="tm" role="dialog" aria-label="${esc(b.n)}"><div class="topo"><h2>${esc(b.n)}</h2><button class="red vz" data-a="voz" id="tVoz">Voz</button><button class="red vz" data-a="bipe" id="tBip">Bipe</button><button class="red" data-a="sair" aria-label="Encerrar timer">✕</button></div>
 <div class="centro"><div class="fase" id="tF"></div><div class="rel" id="tR"></div><div class="alvo" id="tA"></div><p class="dica" id="tD"></p></div><div id="tX"></div><div class="voltas" id="tV">${crono.max>1?'<i></i>'.repeat(crono.max):''}</div><div class="seguir" id="tS"></div>
 <div class="ctl"><button data-a="pausa" id="tP">Pausar</button><button class="cheio" data-a="pula" id="tJ"></button></div>${b.k==='cad'?'':'<button class="parar" data-a="parlomb">Parar por dor na lombar</button>'}</div>`;
 A.voz(0);A.bipe(0);pintaFase();crono.id=setInterval(tique,100);$('tP').focus()}
const comoFoi=(t,[a,z])=>t<a?`${a-t}s mais rápido que o alvo. Segure o próximo.`:t>z?`${t-z}s acima do alvo.`:'Dentro do alvo.';
function pintaExtra(){const c=crono,x=c.f[c.i],e=$('tX');
 if(contaReps(c.b)&&x.c==='off'){c.reps[x.v]??=c.reps[x.v-1]??menor(c.b.alvo);e.innerHTML=`<div class="conta"><span>Fez quantas?<b>${c.reps.reduce((s,v)=>s+(v||0),0)} no total</b></span><button data-a="conta" data-v="-1" aria-label="Uma a menos">−</button><output>${c.reps[x.v]}</output><button data-a="conta" data-v="1" aria-label="Uma a mais">+</button></div>`}
 else if(c.b.tm&&c.tp.length&&x.c==='off')e.innerHTML=`<p class="tiro"><b>${mmss(c.tp.at(-1))}</b>${comoFoi(c.tp.at(-1),c.b.tm)}</p>`;
 else if(x.set){const n=nomeEx(S.dia,x.ex);e.innerHTML=(usaCarga(S.dia,x.ex)?`<div class="conta"><span>${CORPO.test(n)?'Lastro':'Carga'}<b>${kg(pesoDe(S.dia,x.ex),n)}</b></span><button data-a="peso" data-v="${x.ex}:-2.5" aria-label="Menos 2,5 kg">−</button><output>${num(pesoDe(S.dia,x.ex))}</output><button data-a="peso" data-v="${x.ex}:2.5" aria-label="Mais 2,5 kg">+</button></div><p class="g-ult">${ultimaVez(n,S.dia)}</p>`:'')+`<button class="troca" data-a="troca" data-v="${x.ex}">Trocar exercício</button>`}
 else e.innerHTML=''}
function pintaFase(quieto){const c=crono,x=c.f[c.i],p=c.f[c.i+1],t=$('tm');t.className='timer '+x.c;void t.offsetWidth;if(c.i)t.classList.add('pisca');
 $('tF').textContent=nomeFase(x);$('tA').textContent=x.alvo||'';$('tD').textContent=dicaFase(x);$('tJ').textContent=c.b.k==='cad'?'Série feita':x.bt&&x.s==null?x.bt:p?'Pular':'Terminar';$('tS').textContent=p?'A seguir: '+nomeFase(p).toLowerCase()+(p.alvo&&p.c==='on'&&!/de/.test(p.alvo)?', '+p.alvo:''):'Última parte';if(!quieto)falar({...x,n:nomeFase(x)});midiaMostra();
 [...$('tV').children].forEach((e,k)=>e.classList.toggle('f',k<(x.v||c.f.slice(0,c.i).reduce((m,y)=>Math.max(m,y.v||0),0))));pintaExtra();pintaRel()}
function pintaRel(){const c=crono,x=c.f[c.i],q=Math.ceil(Math.max(0,c.r));$('tR').textContent=c.b.k==='cad'?q:mmss(x.s==null?c.r:q+(x.mais||0));$('tR').classList.toggle('fim',x.s!=null&&c.b.k!=='cad'&&q<=3)}
function tique(){const c=crono,a=Date.now(),dt=(a-c.u)/1000*(c.b.k==='cad'?1:vel());c.u=a;if(c.p)return;const x=c.f[c.i];
 if(x.s==null){c.r+=dt;pintaRel();return}c.r-=dt;const q=Math.ceil(c.r);if(q<=3&&q>0&&q!==c.ult&&vel()===1&&c.b.k!=='cad'){bip(660,.08);c.ult=q}
 if(c.r>0)return pintaRel();
 /* com a tela bloqueada o celular atrasa o relógio: recupera as fases que já passaram, com som só na última */
 while(crono===c&&c.f[c.i].s!=null&&c.r<=0){const so=c.r,y=c.f[c.i+1];avancar(!!y&&y.s!=null&&y.s+so<=0);if(crono===c)c.r=y.s==null?-so:y.s+so}
 if(crono===c){pintaRel();midiaMostra()}}
function avancar(quieto){const c=crono,x=c.f[c.i];if(x.set){marcarSerie(S.dia,x.set,true);guardar()}if(x.c==='on'&&x.v){c.feitas=x.v;if(c.b.tm)c.tp.push(Math.round(c.r))}c.i++;c.ult=null;if(c.i>=c.f.length)return terminar();const y=c.f[c.i];c.r=y.s??0;if(!quieto)bip(y.c==='on'?1100:560,.3);pintaFase(quieto)}
function totalReps(c){if(!contaReps(c.b))return null;let s=0,u=menor(c.b.alvo);for(let v=1;v<=c.feitas;v++){u=c.reps[v]??u;s+=u}return s}
function fecharTimer(){clearInterval(crono.id);window.speechSynthesis?.cancel();soltarTela();crono=null;midiaPara();$('camada').innerHTML='';$('sobre').innerHTML=''}
function terminar(motivo){const c=crono,b=c.b,D=dia(S.dia),t=totalReps(c),parc=motivo?c.feitas:null;fecharTimer();if(!motivo)bip(1300,.5);
 if(b.k==='cad'){const n=exDe(S.dia,b.i)[1],s=[...Array(n).keys()].find(j=>!D.sets[b.i+'-'+j]);return motivo||s==null?render():A.set(b.i+'-'+s)}
 if(motivo)D.parou[b.id]=motivo;else{delete D.parou[b.id];if(b.id!=='gym')D.feito[b.id]=1}
 if(c.tp.length)D.tiros={m:menor(b.alvo),t:c.tp};
 if(b.id==='gym'||b.r)folhaResultado(b,{v:b.rec?null:t??(b.k==='dist'&&parc!=null?b.val/b.v*parc:b.val??null),t:b.k==='cont'&&!motivo?b.m:c.tp.length?Math.round(c.tp.reduce((s,x)=>s+x,0)/6)/10:null});else{render();avisar(b.n+(motivo?' interrompido.':' concluído.'))}}

/* ---------- folhas ---------- */
let guarda=null,pend=null,rasc=null;
const lugar=()=>crono?$('sobre'):$('camada');
function folha(h,g=null,cheia=false){guarda=g;const L=lugar(),ja=L.querySelector('.folha');$('aviso').innerHTML='';L.innerHTML=`<div class="veu" data-a="veu"><div class="folha ${ja?'ja':''} ${cheia?'cheia':''}" role="dialog" aria-modal="true" tabindex="-1">${h}</div></div>`;L.querySelector('.folha').focus()}
function fecharFolha(){guarda=null;lugar().innerHTML='';if(crono){crono.p=false;crono.u=Date.now();$('tP').textContent='Pausar';pintaFaseLeve();if(P.bloq)tocar();midiaMostra()}else render()}
function pintaFaseLeve(){const x=crono.f[crono.i];$('tF').textContent=nomeFase(x);$('tD').textContent=dicaFase(x);pintaExtra()}
const tentarFechar=()=>guarda?guarda():fecharFolha();
const passoN=(id,v,p)=>`<div class="mm"><button data-a="menos" data-v="${id}:${p}" aria-label="Menos">−</button><input id="${id}" type="number" inputmode="decimal" min="0" value="${v??''}" placeholder="0"><button data-a="mais" data-v="${id}:${p}" aria-label="Mais">+</button></div>`;
const esforco=v=>`<fieldset><legend>Esforço, de 1 a 10</legend><div class="dor dez">${[...Array(10).keys()].map(x=>`<button data-a="rpe" data-v="${x+1}" aria-pressed="${x+1===v}">${x+1}</button>`).join('')}</div><p class="nota">1 é muito leve. 10 é o seu limite.</p></fieldset>`;
const ritmoKm=(m,t)=>m>0&&t>0?`Ritmo de ${mmss(Math.round(t*60/(m/1000)))} por km`:'Preencha os dois para ver o ritmo por km.';
function folhaResultado(b,val){pend={b,...val};const D=dia(S.dia),par=D.parou[b.id],cab=`<h2>${b.n}</h2>${par?`<p class="alerta">${par==='lombar'?'Você parou para proteger a lombar. Isso não conta como falha.':'Bloco encerrado antes do fim.'} Anote só o que fez.</p>`:''}`,fim='<button class="cta" data-a="salvares">Salvar</button><button class="cta sec" data-a="naoanota">Não anotar</button>';
 if(b.id==='gym'){const g=gymDe(S.dia).x.map((x,k)=>[nomeEx(S.dia,k),maxCarga(S.dia,k)]).filter(([,v])=>v);
  return folha(`${cab}<p>${seriesFeitas(S.dia)} de ${seriesDe(S.dia)} séries feitas.</p>${g.length?`<div class="resumo">${g.map(([n,v])=>`<div><span>${esc(n)}</span><b>${kg(v)}</b></div>`).join('')}</div>`:''}${esforco(val.e)}${fim}`,A.naoanota,true)}
 if(b.r==='cor')return folha(`${cab}<label for="rVal">Distância em metros</label>${passoN('rVal',val.v,50)}${b.rec?`<p class="nota">Recorde ${num(recorde('cor'))} m. Edital ${num(T.cor.ed)} m.</p>`:`<label for="rTmp">Tempo correndo, em minutos</label>${passoN('rTmp',val.t,1)}<p class="nota" id="rRit">${ritmoKm(val.v,val.t)}</p>${b.tm&&D.tiros?`<p class="nota">Seus tiros: ${D.tiros.t.map(mmss).join(', ')}. Alvo ${b.tm.map(mmss).join(' a ')}.</p>`:''}${b.nt?`<p class="nota">${b.nt}</p>`:''}`}${esforco(val.e)}${fim}`,A.naoanota,true);
 folha(`${cab}<label for="rVal">${b.rec?b.r==='bar'?'Reps limpas, sem soltar da barra':'Reps corretas em 1 minuto':'Total de reps, somando as séries'}</label>${passoN('rVal',val.v,1)}<p class="nota">${b.rec?`Vale como recorde. O seu é ${num(recorde(b.r))} e o edital pede ${num(T[b.r].ed)}.`:'Entra no volume de treino. Não conta como recorde.'}</p>${fim}`,A.naoanota,true)}
const lerRes=()=>{if($('rVal'))pend.v=$('rVal').value===''?null:Math.max(0,+$('rVal').value);if($('rTmp'))pend.t=$('rTmp').value===''?null:Math.max(0,+$('rTmp').value)};
function folhaSimulado(t='sug'){pend={sim:t};folha(`<h2>Registrar simulado</h2><div class="seg">${Object.keys(T).map(k=>`<button data-a="simt" data-v="${k}" aria-pressed="${k===t}">${{sug:'Sugado',abd:'Abdom.',bar:'Barra',cor:'Corrida'}[k]}</button>`).join('')}</div>${passoN('rVal',recorde(t),t==='cor'?50:1)}<p class="nota">${T[t].n}, ${T[t].u}. Edital ${num(T[t].ed)}, sua meta ${num(T[t].meta)}.</p><button class="cta" data-a="salvasim">Salvar</button><button class="cta sec" data-a="fecha">Cancelar</button>`)}
function folhaEmom(b){const at=S.emom[b.id]||b.at;pend=b;
 folha(`<h2>${b.n}</h2><p>Meta de ${b.alvo} em cada minuto. Quanto tempo você quer para fazer?</p><div class="mm"><button data-a="emt" data-v="-5" aria-label="Menos 5 segundos">−</button><output class="emt">${at}s</output><button data-a="emt" data-v="5" aria-label="Mais 5 segundos">+</button></div><div class="ed" aria-hidden="true"><i style="flex:${at}">${at}s fazendo</i><i style="flex:${60-at}">${60-at}s de descanso</i></div><p class="nota">Sugerido: ${b.at}s. ${at>40?'Sobra pouco descanso. Se precisar de mais de 40s, diminua as reps.':'No descanso, confirme quantas fez.'}</p><button class="cta" data-a="emgo">Começar</button><button class="cta sec" data-a="fecha">Voltar</button>`)}
function folhaTaf(){folha(`<h2>Data e local do TAF</h2><p>Saem em 21/01. Quando tiver, anote aqui e a contagem passa a valer para a prova.</p><label for="v_td">Dia da prova<input id="v_td" type="date" value="${S.taf?.data||''}"></label><label for="v_tl">Local<input id="v_tl" type="text" value="${esc(S.taf?.local||'')}"></label><button class="cta" data-a="salvataf">Salvar</button><button class="cta sec" data-a="fecha">Voltar</button>`)}
const cartaTaf=()=>S.taf?`<button class="taf" data-a="taf"><b>TAF em ${new Date(S.taf.data+'T12:00').toLocaleDateString('pt-BR')}</b><span>${esc(S.taf.local||'Local não anotado')}</span></button>`:S.hoje>=EDITAL?'<button class="taf" data-a="taf"><b>Já saiu a data do TAF?</b><span>Anote o dia e o local para ajustar a contagem</span></button>':'';
/* editar um treino já feito: mostra o que está anotado no dia */
const simDe=(i,t)=>S.rec.filter(r=>r.i===i&&r.t===t).at(-1);
function folhaEditar(b,x){const D=dia(S.dia),c=b.r==='cor';x??={v:b.rec?simDe(S.dia,b.r)?.v:D.vals[b.r],t:D.tempo||null};pend={b,ed:1};
 folha(`<h2>${b.n}</h2><p>${DIAS[S.dia%7]}, ${dm(S.dia)}. Corrija e salve.</p>${b.r?`<label for="rVal">${c?'Distância em metros':b.rec?b.r==='bar'?'Reps limpas, sem soltar da barra':'Reps corretas em 1 minuto':'Total de reps, somando as séries'}</label>${passoN('rVal',x.v,c?50:1)}${c&&!b.rec?`<label for="rTmp">Tempo correndo, em minutos</label>${passoN('rTmp',x.t,1)}<p class="nota" id="rRit">${ritmoKm(x.v,x.t)}</p>`:''}${b.tm&&D.tiros?`<p class="nota">Seus tiros: ${D.tiros.t.map(mmss).join(', ')}.</p>`:''}<button class="cta" data-a="salvaed">Salvar</button>`:'<p class="nota">Este treino não tem número para anotar.</p>'}<button class="cta sec" data-a="comecar" data-v="${b.id}">Fazer de novo</button><button class="cta sec" data-a="desfaz">Marcar como não feito</button><button class="cta sec" data-a="fecha">Voltar</button>`,null,true)}
/* carga diferente em cada série de um exercício */
const temCarga=i=>!!gymDe(i)?.x.some((x,k)=>usaCarga(i,k));
function folhaCargas(v){const i=S.dia,D=dia(i),so=+v;
 folha(`<h2>Cargas</h2><p>${gymDe(i).n}, ${dm(i)}. Em kg. Ao mudar a 1ª série, as que estão iguais a ela mudam junto.</p>${gymDe(i).x.map((x,k)=>{if(so!==k)return'';const n=nomeEx(i,k),a=D.carga[k+'-0']||'';
  return`<fieldset><legend>${esc(n)}${CORPO.test(n)?', lastro':''}</legend><p class="nota">${comoConta(n)}.</p><div class="cgs">${[...Array(x[1]).keys()].map(z=>`<label>Série ${z+1}<input type="number" inputmode="decimal" min="0" step="0.5" data-cg="${k}-${z}" data-ant="${a}" value="${D.carga[k+'-'+z]||''}" placeholder="0"></label>`).join('')}</div></fieldset>`}).join('')}<p class="nota">Série com carga conta como feita.</p><button class="cta" data-a="salvacg">Salvar cargas</button><button class="cta sec" data-a="voltacg">Cancelar</button>`,()=>A.salvacg(),true)}
/* fechar o dia: só os campos dos treinos daquele dia */
const TIPO=i=>Object.fromEntries(noite(i).map(b=>[b.id,b]));
const statusAuto=()=>ordens(S.dia).every(x=>x.op||rasc.feito[x.id]||x.par==='lombar')?'Concluído':'Parcial';
function abrirDia(){const i=S.dia,D=dia(i),o=ordens(i);
 rasc={feito:Object.fromEntries(o.map(x=>[x.id,x.ok])),dor:D.dor??D.antes,vals:{...D.vals},tempo:D.tempo||'',obs:D.obs,mudou:false};rasc.status=D.status||statusAuto();rasc.fixo=!!D.status;folhaDia()}
function folhaDia(){const i=S.dia,o=ordens(i),R=rasc,cs=[...new Set([...noite(i).filter(b=>b.r&&!b.rec&&!b.op).map(b=>b.r),...Object.keys(R.vals)])],nm={sug:'Meio-sugado, total de reps',abd:'Abdominal, total de reps',bar:'Barra, total de reps',cor:'Corrida, metros'};
 folha(`<h2>Fechar ${DIAS[i%7].toLowerCase()}, ${dm(i)}</h2> <fieldset><legend>Dor lombar, de 0 a 10</legend>${linhaDor('dor',R.dor)}</fieldset><div id="fAl">${caixaDor(R.dor,i)}</div>
 <fieldset><legend>O que você fez</legend><div class="fez">${o.map(x=>`<button data-a="fez" data-v="${x.id}" role="checkbox" aria-checked="${!!R.feito[x.id]}"><i>${okSvg}</i><span>${x.n}<small>${x.par==='lombar'?'Parou para proteger a lombar':x.meio?seriesFeitas(i)+' de '+seriesDe(i)+' séries':x.op?'Opcional':x.q}</small></span></button>`).join('')}</div>${temCarga(i)?'<button class="cta sec cg-ab" data-a="cargas" data-v="dia">Editar cargas da academia</button>':''}</fieldset>
 <fieldset><legend>Como foi?</legend><div class="seg" id="fSt">${['Concluído','Parcial'].map(x=>`<button data-a="st" data-v="${x}" aria-pressed="${x===R.status}">${x}</button>`).join('')}</div></fieldset>
 ${cs.length?`<div class="par">${cs.map(k=>`<label for="v_${k}">${nm[k]}<input id="v_${k}" type="number" inputmode="numeric" min="0" value="${R.vals[k]??''}"></label>`).join('')}${cs.includes('cor')?`<label for="v_tempo">Corrida, minutos<input id="v_tempo" type="number" inputmode="numeric" min="0" value="${R.tempo}"></label>`:''}</div><p class="nota">Isto é o volume do dia. Recorde só entra pelo simulado.</p>`:''}
 <label for="v_obs">Observações<textarea id="v_obs" rows="2">${esc(R.obs)}</textarea></label><button class="cta" data-a="salvadia">Salvar no diário</button><button class="cta sec" data-a="fecha2">Voltar</button>`,A.fecha2)}
function lerDia(){const R=rasc;if(!$('v_obs'))return;for(const k in T){const e=$('v_'+k);if(!e)continue;const n=Math.max(0,+e.value||0);if(e.value==='')delete R.vals[k];else{if(n&&!R.vals[k])noite(S.dia).filter(b=>b.r===k&&!b.rec&&!b.op).forEach(b=>R.feito[b.id]=true);R.vals[k]=n}}if(!R.fixo)R.status=statusAuto();if($('v_tempo'))R.tempo=$('v_tempo').value;R.obs=$('v_obs').value.trim()}
const pergunta=(t,p,s,as,n,an)=>folha(`<h2>${t}</h2><p>${p}</p><button class="cta" data-a="${as}">${s}</button><button class="cta sec" data-a="${an}">${n}</button>`,()=>A[as]());

/* ---------- ações ---------- */
const A={
 aba(v){if(edg==='dia')return A.sairgym();edg=null;S.aba=v;S.gym=false;fimDesc();if(v==='hoje')S.dia=S.hoje;if(v==='plano')S.sem=Math.floor(S.dia/7);render(1)},
 dia(v){S.dia=+v;render()},sem(v){S.sem=+v;render(1)},abrirdia(v){edg=null;S.dia=+v;S.aba='hoje';S.gym=false;render(1)},verteste(v){S.teste=v;render()},
 tema(){mudar('tema',escuro()?'light':'dark')},
 ajustes(){if(edg==='dia')return A.sairgym();fimDesc();S.volta=S.aba==='ajustes'?S.volta:S.aba;S.aba='ajustes';render(1)},sairaj(){S.aba=S.volta||'hoje';render(1)},
 pref(v){const[k,x]=v.split(':');mudar(k,k==='prep'||k==='trava'?+x:x)},
 liga(k){mudar(k,!P[k]);if(k==='voz')P.voz?falar({n:'Voz ligada',c:'neu'}):window.speechSynthesis?.cancel();if(k==='bipe'||k==='vibra')bip()},
 meta(v){const[k,x]=v.split(':'),p=k==='cor'?50:1;P.metas={...P.metas,[k]:Math.max(p,T[k].meta+x*p)};mudar('metas',P.metas)},
 zerapref(){Object.assign(P,PADRAO(),{rev:P.rev});guardarPref();aplicarPref();render(1);avisar('Configurações no padrão.')},
 apagar(){folha('<h2>Apagar todo o histórico?</h2><p>Treinos, cargas, recordes, diário e a data do TAF somem deste celular e da nuvem. Baixe uma cópia antes, se quiser guardar.</p><button class="cta apaga" data-a="apagarja">Apagar histórico</button><button class="cta sec" data-a="fecha">Cancelar</button>')},
 apagarja(){const h=S.hoje,v=S.volta;S=novo();S.hoje=S.dia=h;S.sem=Math.floor(h/7);S.aba='ajustes';S.volta=v;S.zerado=Date.now();ult={};fecharFolha();avisar('Histórico apagado.')},
 taf(){folhaTaf()},salvataf(){const d=$('v_td').value;S.taf=d?{data:d,local:$('v_tl').value.trim()}:null;fecharFolha();avisar(d?'Data do TAF anotada.':'Data apagada.')},
 antes(v){const D=dia(S.dia);D.antes=D.antes===+v?null:+v;render()},
 async sincagora(){if(!codigo)return avisar(textoNuvem());stNuvem('envia');await sincronizar();avisar(textoNuvem()+'.')},trancaja(){trancar()},
 baixar(){const u=URL.createObjectURL(new Blob([JSON.stringify(documento(),null,1)],{type:'application/json'})),a=document.createElement('a'),d=new Date();a.href=u;a.download=`treino-taf-${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)},
 apagasim(id){pend={id};pergunta('Apagar este simulado?','Se ele era o seu recorde, volta a valer o anterior.','Manter','fecha','Apagar','apagasimja')},apagasimja(){S.apag={...S.apag,[pend.id]:Date.now()};S.rec=S.rec.filter(r=>r.id!==pend.id);fecharFolha()},
 /* revisão da semana */
 async copiarsem(v){const w=v?+v:semRevisar()>=0?semRevisar():Math.floor(S.hoje/7),t=resumoSemana(w);
  try{await navigator.clipboard.writeText(t);avisar('Resumo copiado. Cole na conversa com o Claude.')}
  catch{folha(`<h2>Resumo da semana ${w+1}</h2><p>Selecione tudo, copie e cole na conversa com o Claude.</p><textarea id="rSem" rows="12" readonly aria-label="Resumo da semana">${esc(t)}</textarea><button class="cta sec" data-a="fecha">Voltar</button>`);$('rSem').select()}},
 revisei(v){P.rev=+v;guardarPref();render();avisar('Revisão feita. O próximo aviso vem no domingo.')},
 /* academia */
 gym(){edg=null;S.gym=true;render(1)},
 sairgym(){const m=edg,i=S.dia,ok=seriesFeitas(i)>=seriesDe(i);edg=null;S.gym=false;fimDesc();
  if(m==='ed'&&!ok&&dia(i).status==='Concluído')dia(i).status='Parcial';
  render(1);if(m==='dia'){rasc.feito.gym=ok;if(!rasc.fixo)rasc.status=statusAuto();folhaDia()}else if(m)avisar('Treino corrigido.')},
 set(q){const i=S.dia,on=!dia(i).sets[q];marcarSerie(i,q,on);acordarSom();if(!on||edg){fimDesc();return render()}
  if(seriesFeitas(i)>=seriesDe(i)){fimDesc();delete dia(i).parou.gym;render();folhaResultado({id:'gym',n:gymDe(i).n},{})}else{const k=+q.split('-')[0];render();if(P.auto)descansar(exDe(i,k)[4],nomeEx(i,k))}},
 peso(v){const[k,x]=v.split(':'),i=S.dia;mudarPeso(i,k,Math.max(0,pesoDe(i,k)+ +x));crono?pintaExtra():render()},
 troca(k){const i=S.dia,o=exDe(i,k)[0],a=nomeEx(i,k);if(crono)crono.p=true;folha(`<h2>Trocar exercício</h2><p>Mesmas séries, reps e descanso. Vale só para hoje.</p><div class="opcoes">${[o,...ALT[o]].map((n,z)=>`<button data-a="trocaja" data-v="${k}:${z}" aria-pressed="${n===a}"><b>${n}</b>${z?'':'O do seu plano'}</button>`).join('')}</div><button class="cta sec" data-a="fecha">Voltar</button>`)},
 trocaja(v){const[k,z]=v.split(':'),D=dia(S.dia),o=exDe(S.dia,k)[0];if(+z)D.troca[k]=ALT[o][z-1];else delete D.troca[k];delete D.peso[k];fecharFolha()},
 editar(id){fimDesc();id==='gym'?abrirEdicaoGym('ed'):folhaEditar(noite(S.dia).find(b=>b.id===id))},
 salvaed(){lerRes();const{b,v,t}=pend,D=dia(S.dia),i=S.dia;
  if(b.rec){const r=simDe(i,b.r);if((r?.v||0)!==(v||0)){if(r){S.apag={...S.apag,[r.id]:Date.now()};S.rec=S.rec.filter(q=>q!==r)}if(v)S.rec.push({i,t:b.r,v})}}
  else{if(v)D.vals[b.r]=v;else delete D.vals[b.r];if(b.r==='cor')D.tempo=t||0;D.res[b.id]={...D.res[b.id],v:v||0,t:b.r==='cor'?t||0:0,e:D.res[b.id]?.e||null}}
  fecharFolha();avisar('Treino corrigido.')},
 desfaz(){lerRes();pergunta('Marcar como não feito?','O número deste treino sai do dia. Os outros treinos ficam como estão.','Voltar','voltaed','Marcar como não feito','desfazja')},voltaed(){folhaEditar(pend.b,pend)},
 desfazja(){const{b}=pend,D=dia(S.dia),r=b.rec&&simDe(S.dia,b.r);delete D.feito[b.id];delete D.res[b.id];
  if(r){S.apag={...S.apag,[r.id]:Date.now()};S.rec=S.rec.filter(q=>q!==r)}else if(b.r&&!b.rec){delete D.vals[b.r];if(b.r==='cor'){D.tempo=0;delete D.tiros}}
  if(D.status&&!b.op)D.status='Parcial';fecharFolha();avisar('Marcado como não feito.')},
 cargas(v){fimDesc();if(v!=='dia')return folhaCargas(v);lerDia();$('camada').innerHTML='';abrirEdicaoGym('dia')},voltacg(){fecharFolha()},
 salvacg(){const D=dia(S.dia);document.querySelectorAll('[data-cg]').forEach(e=>{const q=e.dataset.cg,v=Math.max(0,+e.value||0);if(v){D.carga[q]=v;D.sets[q]=true}else if(D.sets[q])D.carga[q]=0;delete D.peso[q.split('-')[0]]});
  fecharFolha();avisar('Cargas salvas.')},
 ritmo(k){const x=exDe(S.dia,k);abrirTimer({k:'cad',n:x[0],ex:x[0],i:+k,v:maior(x[2]),dica:x[5]})},
 mais15(){desc.r+=15;desc.tot+=15;pintaDesc();midiaMostra()},pulardesc(){fimDesc()},
 /* timer */
 comecar(v){if(!crono)$('camada').innerHTML='';v==='gym'?abrirTimer({id:'gym',k:'gym',n:gymDe(S.dia).n}):A.bloco(v)},
 bloco(v){const b=noite(S.dia).find(x=>x.id===v);b.k==='emom'?folhaEmom(b):abrirTimer(b)},
 emt(v){const b=pend;S.emom[b.id]=Math.min(50,Math.max(10,(S.emom[b.id]||b.at)+ +v));folhaEmom(b)},emgo(){const b=pend;$('camada').innerHTML='';abrirTimer(b)},
 voz(v){if(v!==0){P.voz=!P.voz;guardarPref()}$('tVoz').setAttribute('aria-pressed',P.voz);$('tVoz').setAttribute('aria-label',P.voz?'Desligar a voz':'Ligar a voz');if(!P.voz)window.speechSynthesis?.cancel()},
 bipe(v){if(v!==0){P.bipe=!P.bipe;guardarPref();bip()}$('tBip').setAttribute('aria-pressed',P.bipe);$('tBip').setAttribute('aria-label',P.bipe?'Desligar o bipe':'Ligar o bipe')},
 pausa(){crono.p=!crono.p;crono.u=Date.now();$('tP').textContent=crono.p?'Continuar':'Pausar';if(P.bloq)crono.p?faixa?.pause():tocar();midiaMostra()},pula(){crono.b.k==='cad'?terminar():avancar()},
 conta(v){const c=crono,x=c.f[c.i];c.reps[x.v]=Math.max(0,c.reps[x.v]+ +v);pintaExtra()},
 sair(){const c=crono;if(c.i===0||c.b.k==='cad'){fecharTimer();return render()}c.p=true;pergunta('Encerrar agora?','O que você já fez não se perde. Dá para anotar em seguida.','Continuar o treino','fecha','Encerrar e anotar','encerra')},
 encerra(){terminar('antes')},
 parlomb(){crono.p=true;const D=dia(S.dia);folha(`<h2>Dor na lombar</h2><fieldset><legend>Quanto está doendo, de 0 a 10?</legend>${linhaDor('dorag',D.dor)}</fieldset><p>Parar agora é a escolha certa e não conta como falha. As reps que você já fez ficam anotadas.</p><button class="cta" data-a="paraja">Encerrar este bloco</button><button class="cta sec" data-a="fecha">Voltar ao treino</button>`)},
 dorag(v){dia(S.dia).dor=+v;A.parlomb()},paraja(){terminar('lombar')},
 /* anotar */
 menos(v){A.mais(v.replace(':',':-'))},mais(v){const[id,p]=v.split(':'),i=$(id);i.value=Math.max(0,(+i.value||0)+ +p);if($('rRit')){lerRes();$('rRit').textContent=ritmoKm(pend.v,pend.t)}},
 rpe(v){lerRes();pend.e=+v;folhaResultado(pend.b,{v:pend.v,t:pend.t,e:pend.e})},
 salvares(){lerRes();const{b,v,t,e}=pend,D=dia(S.dia),a=D.res[b.id]||{v:D.vals[b.r],t:D.tempo};let m='Anotado.';
  if(b.rec){if(v){const r=recorde(b.r);S.rec.push({i:S.dia,t:b.r,v});m=v>r?`Recorde novo: ${num(v)}. Antes era ${num(r)}.`:'Simulado registrado.'}}
  else if(b.r){D.vals[b.r]=Math.max(0,(D.vals[b.r]||0)+(v||0)-(a.v||0));if(!D.vals[b.r])delete D.vals[b.r];if(b.r==='cor')D.tempo=Math.round(Math.max(0,D.tempo+(t||0)-(a.t||0))*10)/10}
  D.res[b.id]={v:v||0,t:t||0,e:e||null};fecharFolha();avisar(m)},
 naoanota(){lerRes();pergunta('Sair sem anotar?','O treino continua marcado, mas sem número no seu progresso.','Voltar e anotar','voltares','Sair sem anotar','descarta')},
 voltares(){folhaResultado(pend.b,pend)},descarta(){fecharFolha()},
 simulado(){folhaSimulado()},simt(v){folhaSimulado(v)},salvasim(){const v=+$('rVal').value,t=pend.sim,r=recorde(t);if(!v)return fecharFolha();S.rec.push({i:S.dia,t,v});fecharFolha();avisar(v>r?`Recorde novo: ${num(v)}. Antes era ${num(r)}.`:'Simulado registrado.')},
 fechar(){abrirDia()},fecha(){fecharFolha()},
 st(v){lerDia();rasc.status=v;rasc.fixo=rasc.mudou=true;folhaDia()},
 fez(v){lerDia();rasc.feito[v]=!rasc.feito[v];rasc.mudou=true;if(!rasc.fixo)rasc.status=statusAuto();const y=$('camada').querySelector('.folha').scrollTop;folhaDia();$('camada').querySelector('.folha').scrollTop=y},dor(v){lerDia();rasc.dor=+v;rasc.mudou=true;folhaDia()},
 fecha2(){const a=JSON.stringify(rasc);lerDia();if(rasc.mudou||a!==JSON.stringify(rasc)){rasc.mudou=true;pergunta('Descartar o que preencheu?','As mudanças deste dia ainda não foram salvas.','Voltar e salvar','voltadia','Descartar','fecha')}else fecharFolha()},
 voltadia(){folhaDia()},
 salvadia(){lerDia();if(rasc.dor==null)return pergunta('Fechar sem anotar a lombar?','É a dor de cada dia que mostra se ela está subindo.','Anotar a lombar','voltadia','Fechar sem anotar','gravadia');A.gravadia()},
 gravadia(){const{status,dor,vals,tempo,obs,feito}=rasc,D=dia(S.dia),B=TIPO(S.dia);Object.assign(D,{status,dor,vals,obs,tempo:+tempo||0});
  for(const k in feito){if(k==='gym'){if(feito.gym)gymDe(S.dia).x.forEach((x,e)=>{for(let z=0;z<x[1];z++)D.sets[e+'-'+z]=true})}else if(feito[k]){D.feito[k]=1;delete D.parou[k]}else delete D.feito[k]}
  for(const k in D.vals)if(!D.vals[k])delete D.vals[k];
fecharFolha();avisar('Dia salvo no diário.')}};
