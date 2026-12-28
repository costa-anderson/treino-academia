const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DIAS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'], MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const data=i=>new Date(2026,11,28+i), dm=i=>{const d=data(i);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')};
const DEMO=new URLSearchParams(location.search).get('demo');
const diaReal=()=>{const n=new Date();return Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-data(0))/864e5)};
const hojeReal=()=>DEMO?S.hoje:diaReal(),limita=i=>Math.max(0,Math.min(27,i));
const EDITAL=24; // 21/01/2027: saem a data e o local da prova
function contagem(){const n=S.taf?Math.round((new Date(S.taf.data+'T12:00')-data(hojeReal()))/864e5):EDITAL-hojeReal();
 if(S.taf)return n>0?[n,n>1?'dias para o seu TAF':'dia para o seu TAF']:n===0?['Hoje','é o seu TAF']:['Feito','o TAF já passou'];
 return n>0?[n,n>1?'dias para sair a data do TAF':'dia para sair a data do TAF']:n===0?['Hoje','saem a data e o local']:['?','anote a data do seu TAF']}

/* ---------- planilha: testes ---------- */
const T={
 sug:{n:'Meio-sugado',u:'reps em 1 min',base:15,meta:28,ed:25},
 abd:{n:'Abdominal remador',u:'reps em 1 min',base:28,meta:38,ed:35},
 bar:{n:'Barra fixa',u:'reps',base:4,meta:6,ed:4},
 cor:{n:'Corrida 12 min',u:'metros',base:2000,meta:2600,ed:2200}};

/* ---------- planilha: academia [nome, séries, reps, descanso, segundos, execução] ---------- */
const GYM=[
 {n:'Superiores A',e:'Costas, peito e ombro',x:[
  ['Barra fixa pronada',4,'2–3','90s',90,'Peito na barra, escápula travada, longe da falha.'],
  ['Supino reto com barra',4,'6–8','90s',90,'Força de empurrar, base para a subida do meio-sugado.'],
  ['Remada curvada com barra',3,'8–10','75s',75,'Abdômen travado para proteger a lombar.'],
  ['Desenvolvimento militar em pé',3,'6–8','90s',90,'Ombro forte e estabilidade real de core em pé.'],
  ['Face pull ou crucifixo inverso',3,'12–15','60s',60,'Saúde do manguito e postura dos ombros.']]},
 {n:'Inferiores A',e:'Força base',x:[
  ['Agachamento livre com barra',4,'6–8','90–120s',90,'Base de força. Deixe 2 reps na reserva, sem falha.'],
  ['Terra romeno com barra ou halter',3,'8–10','90s',90,'Posterior forte e quadril potente para a corrida.'],
  ['Passada com halteres',3,'10 por perna','60s',60,'Equilíbrio unilateral para as passadas da corrida.'],
  ['Panturrilha em pé com halter',3,'15','45s',45,'Propulsão e prevenção de canelite.'],
  ['Prancha frontal',3,'35–45s','45s',45,'Estabilidade lombar para corrida e meio-sugado.']]},
 {n:'Superiores B',e:'Essencial e core',x:[
  ['Barra fixa supinada',3,'3–4','90s',90,'Recrutamento forte de bíceps e dorsal.'],
  ['Paralelas, peso do corpo',3,'8–10','75s',75,'Tríceps e peitoral com o peso do corpo.'],
  ['Remada serrote unilateral',3,'10 por lado','60s',60,'Corrige assimetrias e blinda o core.'],
  ['Dead bug controlado',3,'10 por lado','45s',45,'Proteção direta da lombar.']]},
 {n:'Inferiores B',e:'Corrida e potência',x:[
  ['Step-up no banco com halteres',3,'10 por perna','60s',60,'Força unilateral sem o desgaste do agachamento.'],
  ['Stiff unilateral com halter',3,'8 por perna','60s',60,'Glúteo, posterior e estabilidade de tornozelo.'],
  ['Kettlebell swing ou halter',4,'12','60s',60,'Explosão de quadril para o tiro e o meio-sugado.'],
  ['Panturrilha sentado',3,'15–20','45s',45,'Sóleo: corrida contínua e absorção de impacto.'],
  ['Agachamento búlgaro ou mini-band',2,'10 por perna','60s',60,'Estabilidade de quadril e joelho.']]},
 {n:'Full body leve',e:'Funcional e TAF',x:[
  ['Thruster com halteres',3,'8','75s',75,'Explosão e coordenação iguais ao meio-sugado.'],
  ['Flexão explosiva ou com pausa',3,'10–12','60s',60,'Velocidade na empurrada do meio-sugado.'],
  ["Farmer's walk",3,'30 m','60s',60,'Pegada para a barra e estabilidade de tronco.'],
  ['Abdominal roda ou prancha lateral',3,'8–10','60s',60,'Core forte sem flexão forçada de lombar.']]},
 null,null];
/* ---------- descritivo: execução, cadência, começa pela força?, verbos ---------- */
const EXE={
 'Barra fixa pronada':['Escápulas travadas, peito perto da barra, sem balançar.','2-1-X-0',1],
 'Supino reto com barra':['Pés firmes no chão, barra descendo controlada até o peito.','3-1-X-0'],
 'Remada curvada com barra':['Tronco inclinado uns 45°, abdômen travado para não jogar na lombar.','2-1-X-1',1,'Volte','Puxe'],
 'Desenvolvimento militar em pé':['Glúteo e core travados. A barra passa rente ao rosto.','2-0-X-1',1],
 'Face pull ou crucifixo inverso':['Puxe na direção das orelhas, foco no posterior de ombro.','2-0-X-1',1,'Volte','Puxe'],
 'Agachamento livre com barra':['Deixe 2 reps na reserva, sem falha.','3-1-X-0'],
 'Terra romeno com barra ou halter':['Quadril para trás até sentir o posterior. Coluna neutra.','3-1-X-0'],
 'Passada com halteres':['Passo firme, joelho alinhado com o pé.','2-0-X-0'],
 'Panturrilha em pé com halter':['Pausa embaixo para tirar o rebote e proteger canela e tendão.','2-2-X-1',1],
 'Prancha frontal':['Costelas para baixo, sem afundar a lombar.',''],
 'Barra fixa supinada':['Puxada limpa, com apoio de bíceps e dorsal.','2-1-X-0',1],
 'Paralelas, peso do corpo':['Leve inclinação à frente, sem forçar o ombro anterior.','3-0-X-0'],
 'Remada serrote unilateral':['Tronco sem girar, puxando o cotovelo para o quadril.','2-0-X-1',1,'Volte','Puxe'],
 'Dead bug controlado':['Lombar colada no chão o tempo todo.','3-1-2-0',0,'Estenda','Recolha'],
 'Step-up no banco com halteres':['Empurre com a perna de cima, sem impulso da de baixo.','2-0-X-0',1],
 'Stiff unilateral com halter':['Equilíbrio e posterior, sem excesso de carga.','3-1-X-0'],
 'Kettlebell swing ou halter':['Chicotada de quadril. Não é agachamento com braço.','X-0-X-1',0,'Quadril atrás','Chicotada'],
 'Panturrilha sentado':['Fundamental para a resistência na corrida contínua.','2-2-X-1',1],
 'Agachamento búlgaro ou mini-band':['Volume curto para estabilidade de quadril e joelho.','3-0-X-0'],
 'Thruster com halteres':['Agache e já emende o desenvolvimento, num movimento só.','2-0-X-0'],
 'Flexão explosiva ou com pausa':['Corpo em prancha única, sem minhocar.','2-0-X-0'],
 "Farmer's walk":['Ombros baixos, pegada firme. Transfere direto para a barra.',''],
 'Abdominal roda ou prancha lateral':['Só vá até onde a lombar não arquear.','3-1-2-0',0,'Vá à frente','Volte']};
const maior=t=>Math.max(...String(t).match(/\d+/g).map(Number)), menor=t=>+String(t).match(/\d+/)[0];
function passos(nome){const [,c,forca,volta='Desça',sobe='Suba']=EXE[nome],[a,b,x,d]=c.split('-');
 const v=k=>k==='X'?1:+k,e=[{n:volta,s:v(a),c:'off'},{n:'Segure',s:v(b),c:'off'}],p=[{n:sobe+(x==='X'?' explosivo':''),s:v(x),c:'on'},{n:'Segure',s:v(d),c:'on'}];
 if(volta==='Quadril atrás')p[0].n=sobe;return(forca?[...p,...e]:[...e,...p]).filter(q=>q.s)}
function lerCad(nome){return passos(nome).map(q=>q.n.toLowerCase()+(/explosivo|chicotada/i.test(q.n)?'':' '+q.s+'s')).join(', ')}
const FOCO=[['Moderada','Abrir a semana soltando o fôlego sem travar a lombar.'],['Alta','Dia 1 de perna: força pesada controlada e VO2max à noite.'],['Leve','Recuperação ativa para evitar overtraining e lesão lombar.'],['Alta','Dia 2 de perna: unilateral, tornozelo e explosão para a corrida.'],['Moderada','Ritmo de prova no abdominal sem bater as costas no chão.'],['Moderada','Alternar o teste entre as semanas para medir a evolução.'],['Descanso','É na recuperação que o músculo e o fôlego consolidam.']];

/* ---------- planilha: 4 semanas ---------- */
const SEM=[
 {f:'Adaptação e ritmo',p:'28/12 a 03/01',s:"EMOM 8': 6–7 reps/min. Tiros de 20s: 3x 8 reps",a:"EMOM 6': 10–12 reps/min. Tiros de 30s: 3x 16–17",c:'HIIT 8x 60s/60s. Tiros 5x 400 m. Contínuo 20 min Z2',
  z:20,h:[8,60],t:[5,400],se:[8,'6–7',6],st:['8',70,8],ae:[6,'10–12',10],at:['16–17',16]},
 {f:'Progressão de volume',p:'04/01 a 10/01',s:"EMOM 10': 7–8 reps/min. Tiros de 20s: 3x 9 reps",a:"EMOM 7': 12–13 reps/min. Tiros de 30s: 3x 18–19",c:'HIIT 10x 60s/60s. Tiros 6x 400 m. Contínuo 25 min Z2',
  z:25,h:[10,60],t:[6,400],se:[10,'7–8',7],st:['9',60,9],ae:[7,'12–13',12],at:['18–19',18]},
 {f:'Pico específico TAF',p:'11/01 a 17/01',s:"EMOM 10': 8 reps/min limpas. Teste de 1 min: 26–28",a:"EMOM 8': 13–14 reps/min. Teste de 1 min: 36–38",c:'HIIT 10x 60s/45s. Tiros 4x 600 m. Simulado de 12 min no sábado',
  z:25,h:[10,45],t:[4,600],se:[10,'8',8],st:['8–10',70,8],ae:[8,'13–14',13],at:['18–20',18]},
 {f:'Polimento',p:'18/01 a 24/01',s:"Volume 40% menor. EMOM 6': 6 reps rápidas",a:'Volume 40% menor. 2 tiros de 20s rápidos',c:'HIIT curto 5x 60s/60s. Trote leve 15 min. Descanso antes do TAF',
  z:15,h:[5,60],t:null,se:[6,'6',6],st:null,ae:null,at:null}];

const semana4=w=>w===3&&P.s4==='manter'?{...SEM[2],f:'Manter a carga',p:SEM[3].p}:SEM[w];
/* blocos da noite: semana tipo com os números da semana */
function noite(i){
 const w0=Math.floor(i/7),w=w0===3&&P.s4==='manter'?2:w0,d=i%7,s=SEM[w],b=[];
 const cont=(id,n,m,p,dica)=>({id,q:'Corrida',n,p,k:'cont',m,r:'cor',dica});
 const emom=(id,n,e,r,lo,hi)=>{const a=Math.round(lo*menor(e[1])),z=Math.round(hi*maior(e[1]));return{id,q:'TAF',n:n+' EMOM '+e[0]+"'",p:`${e[1]} reps por minuto, em ${a} a ${z}s`,k:'emom',m:e[0],at:z,alvo:e[1]+' reps',r,val:e[0]*e[2],dica:'Trave o número desde o minuto 1. O descanso é o que sobrar.'}};
 const barra=(n,v,reps)=>({id:'bar',q:'TAF',n,p:'Descanso de 90s entre as séries',k:'dist',v,un:'Série',alvo:reps+' reps',bt:'Terminei',off:90,r:'bar',val:v*reps,dica:'Limpas e sem ir até a falha.'});
 const tiro20={id:'at',q:'TAF',n:'Abdominal: 2 tiros de 20s',p:'Rápidos, para soltura e velocidade',k:'tempo',v:2,on:20,off:null,alvo:'rápido',r:'abd',dica:'Curto e solto, para chegar com frescor.'};
 if(d===0){b.push(cont('z2',w===3?'Trote leve':'Trote leve Z2',s.z,s.z+' min contínuo','Conversa fluida. Se ofegar ao falar, reduza.'));
  b.push(barra('Barra 4x2 limpas',4,2));
  b.push(emom('se','Meio-sugado',s.se,'sug',3,25/7))}
 if(d===1){b.push({id:'hiit',q:'Corrida',n:'HIIT '+s.h[0]+'x 60s forte',p:s.h[1]+'s leve entre eles, com 5 min de aquecimento e volta',k:'hiit',v:s.h[0],on:60,off:s.h[1],r:'cor',dica:'No leve, trote ou caminhe.'});
  b.push(s.ae?emom('ae','Abdominal',s.ae,'abd',1.5,22/12):tiro20);
  b.push({id:'pra',q:'TAF',n:'Prancha 3x30s',p:'Lombar neutra, sem pressa entre as séries',k:'tempo',v:3,on:30,off:null,alvo:'segure firme',dica:'Costelas para baixo, sem afundar a lombar.'})}
 if(d===2){b.push({...cont('bike','Descanso de corrida',25,'Ou bike leve por 25 min'),op:1,r:null});
  b.push({id:'mob',q:'TAF',n:'Mobilidade lombar e quadril',p:'15 min de soltura',k:'cont',m:15})}
 if(d===3){if(s.t)b.push({id:'tiros',q:'Corrida',n:'Tiros '+s.t[0]+'x '+s.t[1]+' m',p:'Pausa de 90s caminhando, com 5 min de aquecimento e volta',k:'dist',v:s.t[0],un:'Tiro',alvo:s.t[1]+' m',bt:'Cheguei',aq:1,off:90,r:'cor',dica:'Ritmo firme. Não é sprint de 100 m.',val:s.t[0]*s.t[1]});
  else b.push({...cont('t15','Trote leve',15,'15 min, ou descanso'),op:1});
  if(s.st)b.push({id:'st',q:'TAF',n:'Meio-sugado: 3 tiros de 20s',p:s.st[0]+' reps por tiro, pausa de '+(s.st[1]===70?'1m10s':'1 min'),k:'tempo',v:3,on:20,off:s.st[1],alvo:s.st[0]+' reps',r:'sug',val:3*s.st[2],dica:'Ritmo de prova. Na pausa, parado, soltando os ombros.'})}
 if(d===4){b.push(cont('reg','Trote regenerativo',20,'20 min super leve','Bem solto, zero pressa.'));
  b.push(barra('Barra 3x3',3,3));
  b.push(s.at?{id:'at',q:'TAF',n:'Abdominal: 3 tiros de 30s',p:s.at[0]+' reps por tiro, pausa de 1m30s',k:'tempo',v:3,on:30,off:90,alvo:s.at[0]+' reps',r:'abd',val:3*s.at[1],dica:'Ritmo de prova, sem bater as costas no chão.'}:tiro20)}
 if(d===5){b.push(w===2?{id:'s12',q:'Corrida',n:'Simulado de 12 min',p:'Anote os metros no final',k:'cont',m:12,r:'cor',rec:1}:cont('longo','Longão progressivo',25,'25–30 min contínuo','Comece leve e aumente aos poucos.'));
  const sg={id:'t1s',q:'TAF',n:'Simulado de meio-sugado',p:'1 minuto valendo'+(w===2?', buscar 26–28':''),k:'tempo',v:1,on:60,off:0,alvo:'máximo de reps',r:'sug',rec:1},ab={id:'t1a',q:'TAF',n:'Simulado de abdominal',p:'1 minuto valendo'+(w===2?', buscar 36–38':''),k:'tempo',v:1,on:60,off:0,alvo:'máximo de reps',r:'abd',rec:1};
  if(w===2)b.push(sg,ab);else b.push(w===1?ab:sg)}
 if(d===6)b.push({id:'sol',q:'TAF',n:'Soltura e alongamento',p:'Postura de criança e gato-vaca, 10 min',k:'cont',m:10});
 return b}

/* ---------- frase e dicas do dia ---------- */
const FRASES=['Missão dada é missão cumprida.','Treinamento difícil, combate fácil.','Você não precisa de vontade. Precisa de um horário.','Quem treina no escuro chega pronto no claro.','O tempo do edital não negocia. O seu treino, sim.','Hoje é dia de prova. Todo sábado é.','Descansar também é ordem.',
'Suor no treino poupa sangue no combate.','Pernas fortes carregam a farda.','Recuar para recuperar também é tática.','Quatrocentos metros por vez. É assim que se toma terreno.','Constância vence talento cansado.','No minuto valendo, só aparece o que você treinou.','Soldado que dorme bem marcha longe.',
'Conte as repetições. Não conte desculpas.','Ninguém passa no TAF no dia do TAF.','Técnica limpa é disciplina visível.','Seis minutos de coragem valem uma semana de conversa.','O corpo segue a ordem que a cabeça dá primeiro.','Firmeza no passo, calma no fôlego.','Quem cuida da base não teme a subida.',
'Menos volume, mais lâmina.','Velocidade é força que aprendeu a obedecer.','Leve hoje, inteiro amanhã.','A data sai hoje. O preparo começou antes.','Continue pronto. A chamada pode ser amanhã.','Um minuto valendo. Você já fez isso muitas vezes.','A tropa se refaz no descanso.'];
const frase=i=>FRASES[i];
/* [o que fazer, como fazer] */
function dicas(i){const s=semana4(Math.floor(i/7)),d=i%7,cama=['Antes de dormir','Deixe roupa, tênis e água separados. Amanhã tem treino às '+horaTxt()+'.'];
 return [[['Na academia','Abdômen travado na remada e peito perto da barra, sem balançar.'],['No trote','Ritmo de conversa. Se ofegar ao falar, reduza.'],['No meio-sugado',`Trave ${s.se[1]} reps desde o primeiro minuto. Acelerar no gás cobra da lombar.`],cama],
 [['No agachamento','Pare com 2 reps na reserva. As pernas ainda correm à noite.'],['No HIIT','Aqueça 5 min. No leve, trote ou caminhe de verdade.'],['No abdominal',s.ae?`${s.ae[1]} por minuto, no mesmo número até o fim.`:'Dois tiros curtos, só para manter a velocidade.'],cama],
 [['Dia leve','Não compense com carga. Hoje é recuperação ativa.'],['No dead bug','Lombar colada no chão o tempo todo. Se descolar, encurte.'],['À noite','15 min de mobilidade de lombar e quadril, sem forçar.'],cama],
 [['No step-up','Empurre com a perna de cima, sem impulso da de baixo.'],['Na corrida',s.t?`${s.t[0]} tiros de ${s.t[1]} m firmes, sem virar sprint. Caminhe 90s entre eles.`:'Trote leve de 15 min ou descanso.'],['No meio-sugado',s.st?'20s em ritmo de prova. Na pausa, parado, solte os ombros.':'Sem tiros hoje. Guarde o frescor.'],cama],
 [['No thruster','Agache e emende o desenvolvimento num movimento só.'],['Na barra','Reps limpas, 90s de descanso, sem ir até a falha.'],['No abdominal','Ritmo de prova sem bater as costas no chão.']],
 [['Antes de valer','Aqueça e faça umas reps soltas do movimento.'],['No simulado','1 minuto valendo, só rep correta. Peça para alguém contar.'],['Depois','Anote na hora. É o simulado que mostra o seu recorde.']],
 [['Hoje','Nada de carga nem de corrida.'],['Soltura','10 min de postura de criança e gato-vaca.'],cama]][d]}
const listaDicas=i=>dicas(i).map(([q,c])=>`<div><b>${q}</b><span>${c}</span></div>`).join('');

/* ---------- estado ---------- */
const novoDia=()=>({sets:{},feito:{},vals:{},status:null,dor:null,obs:'',antes:null,tempo:0,carga:{},peso:{},troca:{},parou:{},res:{}});
const novo=()=>({hoje:limita(diaReal()),dia:limita(diaReal()),sem:Math.floor(limita(diaReal())/7),aba:'hoje',gym:false,dias:{},rec:[],emom:{},sel:null,taf:null,dicas:false,teste:'sug',apag:{},gm:0,zerado:0});
function exemplo(ate){
 const s=novo();s.hoje=s.dia=ate;s.sem=Math.floor(ate/7);
 const dor=[2,3,2,4,3,2,1,2,3,2,3,2,1,1,2,3,2,2,2,1,1,1,2,1,1,1,1,1];
 const kg0={'Supino reto com barra':50,'Remada curvada com barra':40,'Desenvolvimento militar em pé':25,'Agachamento livre com barra':60,'Terra romeno com barra ou halter':50,'Passada com halteres':10,'Panturrilha em pé com halter':20,'Remada serrote unilateral':20,'Step-up no banco com halteres':10,'Stiff unilateral com halter':12,'Kettlebell swing ou halter':16,'Panturrilha sentado':30,'Thruster com halteres':10,"Farmer's walk":24};
 for(let i=0;i<ate;i++){const d=i%7,w=Math.floor(i/7),parc=i===3||i===16,v={},D=novoDia();let tp=0;
  noite(i).forEach(b=>{if(!b.r||b.rec||b.op)return;const c=b.r==='cor',m=c?Math.round({cont:b.m*[146,151,143,155,149][i%5],hiit:4100+b.v*20-i*15,dist:b.val}[b.k]/10)*10:b.val||0;if(m)v[b.r]=(v[b.r]||0)+m;if(c)tp+={cont:b.m,hiit:10+b.v*2,dist:Math.round(b.val/400*2.1)}[b.k]});
  GYM[d]?.x.forEach((x,k)=>{for(let z=0;z<x[1];z++){if(parc&&k>2)break;D.sets[k+'-'+z]=true;if(kg0[x[0]])D.carga[k+'-'+z]=kg0[x[0]]+w*2.5}});
  s.dias[i]=Object.assign(D,{feito:Object.fromEntries(noite(i).map(b=>[b.id,1])),vals:v,tempo:tp,status:parc?'Parcial':'Concluído',dor:dor[i],obs:i===3?'Faltou tempo para o sóleo.':d===1?'Agachamento limpo, lombar ok.':''})}
 [[5,'sug',18],[12,'abd',32],[19,'sug',24],[19,'abd',35],[19,'cor',2250]].forEach(([i,t,v])=>{if(i<ate)s.rec.push({i,t,v})});
 return s}
let S=DEMO?exemplo(limita(+DEMO)):novo(), crono=null, desc=null, som=null;
const dia=i=>S.dias[i]??=novoDia();
const recorde=t=>Math.max(T[t].base,...S.rec.filter(r=>r.t===t).map(r=>r.v));
const seriesDe=i=>GYM[i%7]?.x.reduce((s,x)=>s+x[1],0)||0;
const lomb=d=>d.dor==null?'Lombar não anotada':`Lombar ${d.dor}/10`;
const num=n=>Number(n).toLocaleString('pt-BR');
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
