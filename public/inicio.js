/* Liga os toques, carrega os dados e abre no dia certo. */
$('app').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='veu'){if(e.target===b)tentarFechar();return}A[b.dataset.a](b.dataset.v)});
$('app').addEventListener('input',e=>{const cg=e.target.dataset.cg;if(cg?.endsWith('-0')){const a=e.target.dataset.ant,v=e.target.value;e.target.closest('.cgs').querySelectorAll('input').forEach(x=>{if(x!==e.target&&(x.value===a||x.value===''))x.value=v});e.target.dataset.ant=v}
 const k=e.target.dataset.kg;if(k!=null){const t=e.target,i=S.dia;t.grupo??=grupoPeso(i,k);mudarPeso(i,k,Math.max(0,+t.value||0),t.grupo);guardar();
  const c=dia(i).carga;t.closest('.g-ex')?.querySelectorAll('.sets button').forEach(b=>{const v=c[b.dataset.v];b.querySelector('small')?.remove();if(v)b.insertAdjacentHTML('beforeend',`<small>${num(v)} kg</small>`)})}if(/^r(Val|Tmp)$/.test(e.target.id)&&$('rRit')){lerRes();$('rRit').textContent=ritmoKm(pend.v,pend.t)}});
$('app').addEventListener('change',e=>{const k=e.target.dataset.pref;if(k&&e.target.value)mudar(k,e.target.value);
 if(/^v_(sug|abd|bar|cor|tempo)$/.test(e.target.id)){lerDia();rasc.mudou=true;const L=$('camada').querySelector('.folha');L.querySelectorAll('[data-a=fez]').forEach(b=>b.setAttribute('aria-checked',!!rasc.feito[b.dataset.v]));L.querySelectorAll('[data-a=st]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===rasc.status))}});
addEventListener('keydown',e=>{if(e.key!=='Escape'||trancado())return;if(!$('pre').hidden)entrarApp();else if(lugar().innerHTML&&(!crono||$('sobre').innerHTML))tentarFechar();else if(crono)A.sair()});
/* virou o dia com o app aberto: passa para o treino novo, sem interromper nada */
function virarDia(){if(DEMO||trancado()||edg)return;const h=limita(diaReal());if(h===S.hoje||crono||$('camada').innerHTML)return;const seguia=S.dia===S.hoje;S.hoje=h;if(seguia){S.dia=h;S.gym=false}render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){saiuEm=Date.now();guardar();return trocaVersao()}aoVoltar();procuraVersao?.();virarDia();sincronizar();if(crono){prenderTela();som?.resume?.();tique()}});
setInterval(virarDia,60000);
$('pre').onclick=entrarApp;
/* versão nova publicada: troca sozinha quando não atrapalha */
let procuraVersao=null,temNova=false;
function trocaVersao(){if(!temNova||crono||desc||$('camada').innerHTML||$('tSenha')?.value)return;temNova=false;guardar();location.reload()}
lerPref();iniciarDados();render(1);comTrava()?trancar():abertura();
if('serviceWorker'in navigator&&!DEMO){const tinha=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha){temNova=true;if(trancado())trocaVersao()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{procuraVersao=()=>r.update().catch(()=>{});if(tinha)procuraVersao()}).catch(()=>{})}
