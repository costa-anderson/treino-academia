/* Dicas de carga da academia: calculadas com o que foi anotado, sem internet. Só sugerem; quem decide é você. */

/* ---------- que peso é esse ---------- */
const TIPOS={o:['Barra olímpica','Anote só as anilhas, dos dois lados. A barra pesa 20 kg.'],p:['Barra pronta','Anote o peso todo da barra.'],h:['Halteres','Some os halteres das duas mãos.']};
const temBarra=n=>/com barra|militar|supino fechado/i.test(n)&&!CORPO.test(n);
const tipoBarra=n=>P.barra[n]?.[0]||(/remada curvada|militar|thruster/i.test(n)?'p':'o');
/* trocou de barra: os pesos de antes não servem de comparação */
const desdeBarra=n=>temBarra(n)?P.barra[n]?.[1]||0:0;
/* corpo, o, p, h, um (um halter só) ou maq */
const tipoPeso=n=>CORPO.test(n)||/flexão|elástico|suspensão|no degrau|sem carga|^caminhada lateral/i.test(n)?'corpo':temBarra(n)?tipoBarra(n):/serrote|swing|halter à frente/i.test(n)?'um':/^(face pull ou|panturrilha)/i.test(n)?'maq':/com halter|halteres|passada|avanço|afundo|farmer|kettlebells|step-up|búlgaro/i.test(n)?'h':'maq';
const comoConta=n=>/^Face pull ou/.test(n)?'Pilha do cabo, ou os dois halteres somados':/^Panturrilha em pé/.test(n)?'Halteres somados, ou a pilha da máquina':{corpo:'Só o peso extra. Sem extra, deixe 0',o:'Só as anilhas, dos dois lados',p:'O peso todo da barra',h:'Some os halteres das duas mãos',um:'Peso do halter que você usa',maq:'Tudo o que você move: anilhas ou pilha'}[tipoPeso(n)];

/* ---------- regras ---------- */
const PERNA=/agachamento|leg press|^terra|passada|avanço|afundo|step-up|panturrilha|flexora|pélvica|^stiff/i;
const PEDELOMBAR=/^agachamento|^terra|^remada curvada|^stiff|swing|^thruster/i;
const SEMREPS=/negativa|farmer|caminhada|suspensão|isometria|retração|prancha/i;
const SOBRA=[[-1,'Faltou'],[0,'0'],[1,'1'],[2,'2'],[3,'3+']];
const perguntaSobra=(i,k)=>usaCarga(i,k)&&!SEMREPS.test(nomeEx(i,k))&&exFeito(i,k);
/* o menor degrau que existe na academia para cada tipo de peso */
const degrau=(n,m)=>({h:m<20?2:4,um:m<10?1:2})[tipoPeso(n)]||2.5;
const baixar=(n,m,f)=>{const g={h:2,um:1}[tipoPeso(n)]||2.5;return Math.max(g,Math.floor(m*f/g)*g)};
function historico(n,i){const h=[];
 for(let j=i-1;j>=desdeBarra(n)&&h.length<2;j--){const g=gymDe(j),D=S.dias[j];if(!g||!D)continue;
  g.x.forEach((x,k)=>{if(nomeEx(j,k)!==n)return;const c=doEx(j,k).filter(q=>D.sets[q]).map(q=>D.carga[q]||0);if(!c.length)return;
   const m=Math.max(...c);h.push({j,c,m,s:x[1],tudo:c.length>=x[1],sobra:D.sobra[k]})})}
 return h}
/* [frase da dica, motivo, carga sugerida] para o exercício n no dia i */
function sugere(n,i){
 if(SEMREPS.test(n))return null;
 const h=historico(n,i),u=h[0],pesado=PEDELOMBAR.test(n),corpo=tipoPeso(n)==='corpo';
 const hoje=S.dias[i]?.antes;let q=hoje??null,qd='está em '+hoje+' hoje';
 if(q==null&&u)for(let j=i-1;j>=u.j;j--)if(S.dias[j]?.dor!=null){q=S.dias[j].dor;qd=`foi a ${q} em ${dm(j)}`;break}
 if(q>=7)return['Não faça com carga',`A lombar ${qd}`,null];
 if(!u)return corpo?['Pare quando sentir que ainda faria 2 reps','É a primeira vez, sem comparação',null]:['Escolha um peso em que sobrem 2 reps','É a primeira vez, sem comparação',null];
 const m=u.m,kgs=v=>num(v)+' kg',semPeso=!m&&corpo,igual=semPeso?'Repita as mesmas reps':'Repita '+kgs(m),A0=S.dias[u.j].antes??ultimaDor(u.j);
 if(!m&&!corpo)return['Anote o peso de hoje','Da última vez ficou sem carga anotada',null];
 if(pesado&&m){
  if(q>=5||S.dias[u.j].parou.gym==='lombar'){const v=baixar(n,m,.8);return['Baixe para '+kgs(v),q>=5?`A lombar ${qd}`:`Em ${dm(u.j)} você parou pela lombar`,v]}
  if(q!=null&&(q>=4||A0!=null&&q-A0>=2))return['Fique em '+kgs(m),`A lombar ${qd}${A0!=null&&q-A0>=2?', antes estava em '+A0:''}`,m]}
 if(semDe(i)===SEM[3])return[semPeso?igual:'Fique em '+kgs(m),'É fase de poupar o corpo, não de subir',m||null];
 if(i-u.j>13)return[igual,`Faz ${i-u.j} dias que você não faz este. Sinta antes de subir`,m||null];
 const falhou=e=>!e.tudo||e.sobra===-1,porque=e=>e.sobra===-1?'faltou completar as reps':`você fez ${e.c.length} de ${e.s} séries`;
 if(falhou(u)){
  if(h[1]&&falhou(h[1])){if(semPeso)return['Faça 1 rep a menos por série','Foram 2 vezes seguidas sem completar',null];const v=baixar(n,m,.9);return['Baixe para '+kgs(v),'Foram 2 vezes seguidas sem completar',v]}
  return[igual,'Da última vez '+porque(u),m||null]}
 if(u.sobra==null)return[igual,'No fim, diga quantas reps sobraram. É isso que define '+(semPeso?'o próximo passo':'a próxima carga'),m||null];
 const sb=['não sobrou nenhuma rep','sobrou só 1 rep','sobraram 2 reps','sobraram 3 reps ou mais'][u.sobra];
 if(u.sobra<2)return[igual,'Da última vez '+sb,m||null];
 if(semPeso)return[u.sobra>2?'Tente 1 rep a mais em cada série':'Tente 1 rep a mais na última série','Da última vez '+sb,null];
 /* pirâmide: a carga mais alta saiu em uma série só */
 if(u.c.length>2&&u.c.filter(v=>v===m).length===1)return[`Faça ${kgs(m)} em pelo menos 2 séries`,`Da última vez só uma série foi com ${kgs(m)}. Depois disso, suba`,m];
 let d=degrau(n,m);if(u.sobra>2&&PERNA.test(n)&&d===2.5&&5/(m+(tipoPeso(n)==='o'?20:0))<=.2)d=5;
 const v=m+d;return['Suba para '+kgs(v),`Da última vez você fechou ${u.c.every(c=>c===m)?`as ${u.s} séries com ${kgs(m)}`:`com ${kgs(m)}`} e ${sb}${tipoPeso(n)==='p'?`. Se não tiver essa barra, fique em ${kgs(m)} e faça 1 rep a mais`:''}`,v]}

/* ---------- na tela ---------- */
const botaoUsar=(i,k,r)=>r?.[2]&&r[2]!==pesoDe(i,k)?`<button class="g-usa" data-a="usar" data-v="${k}:${r[2]}">Usar ${num(r[2])} kg</button>`:'';
function dicaCarga(i,k){if(edg||exFeito(i,k))return'';const r=sugere(nomeEx(i,k),i);return r?`<p class="g-hoje"><b>${r[0]}.</b> ${r[1]}.</p>${botaoUsar(i,k,r)}`:''}
/* no timer vai só a frase principal, para o botão de parar pela lombar nunca sair da tela */
function cargaTimer(i,k){const n=nomeEx(i,k),r=usaCarga(i,k)?sugere(n,i):null;
 return`${usaCarga(i,k)?`<div class="g-ult"><p>${ultimaVez(n,i)}</p>${r?`<p><b>${r[0]}</b></p>`:''}</div>`:''}<div class="t-bts">${botaoUsar(i,k,r)}<button class="troca" data-a="troca" data-v="${k}">Trocar exercício</button></div>`}
const botoesSobra=(i,k)=>`<div class="seg">${SOBRA.map(([v,t])=>`<button data-a="sobra" data-v="${k}:${v}" aria-pressed="${S.dias[i].sobra[k]===v}">${t}</button>`).join('')}</div>`;
function caixaSobra(i,k){if(!perguntaSobra(i,k))return'';const v=S.dias[i].sobra[k],r=v!=null&&sugere(nomeEx(i,k),i+7);
 return`<div class="g-sob"><p><b>Na última série, quantas reps ainda dava para fazer?</b></p>${botoesSobra(i,k)}${r?`<p class="g-prox">Na próxima vez: <b>${r[0][0].toLowerCase()+r[0].slice(1)}</b>.</p>`:''}</div>`}
function folhaBarra(k){const n=nomeEx(S.dia,k),t=tipoBarra(n);
 folha(`<h2>${esc(n)}</h2><p>Com que barra você faz? Se trocar, a comparação de carga recomeça a partir deste dia.</p><div class="opcoes">${Object.entries(TIPOS).map(([q,[a,b]])=>`<button data-a="barraja" data-v="${k}:${q}" aria-pressed="${q===t}"><b>${a}</b>${b}</button>`).join('')}</div><button class="cta sec" data-a="fecha">Voltar</button>`)}
Object.assign(A,{
 usar(v){const[k,x]=v.split(':');mudarPeso(S.dia,k,+x);crono?pintaExtra():render()},
 sobra(v){const[k,x]=v.split(':'),D=dia(S.dia);D.sobra={...D.sobra,[k]:+x};
  if(crono){guardar();return pintaExtra()}
  if($('camada').innerHTML)return refazResultado();
  render()},
 barra(k){folhaBarra(k)},
 barraja(v){const[k,t]=v.split(':'),n=nomeEx(S.dia,k);if(t!==tipoBarra(n)){P.barra={...P.barra,[n]:[t,S.dia]};guardarPref();if(!exFeito(S.dia,k))delete dia(S.dia).peso[k]}fecharFolha()}});
/* redesenha o resultado sem perder a posição da tela */
function refazResultado(){const y=$('camada').querySelector('.folha').scrollTop;folhaResultado(pend.b,pend);$('camada').querySelector('.folha').scrollTop=y}
