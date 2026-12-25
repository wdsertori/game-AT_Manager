// ===== minigames dos cursos: MINI.abre(area, difícil, título, fim(venceu)) =====
const MINI=(()=>{const $=s=>document.querySelector('#mini '+s);
const R=n=>Math.floor(Math.random()*n),emb=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let DIF=0,timer=null,J=null,volta=null,anim=0;
const rosto=(o,e,pose='parado')=>`<svg viewBox="-60 -185 120 140">${CHIBI.desenha({...o,e,pose,vira:1,t:performance.now()/1000,seed:5})}</svg>`;
const corpo=(o,e,pose='parado')=>`<svg viewBox="-70 -190 140 200">${CHIBI.desenha({...o,e,pose,vira:1,t:0,seed:5})}</svg>`;
const MG={
 eletrica:{n:'Elétrica',d:'Ligar os fios',ini:eletrica},
 mecanica:{n:'Mecânica',d:'Peça e ferramenta',ini:mecanica},
 marketing:{n:'Marketing',d:'Anúncio certo',ini:marketing},
 gestao:{n:'Gestão',d:'Separar as contas',ini:gestao},
 negociacao:{n:'Negociação',d:'Argumentos',ini:negociacao},
 lideranca:{n:'Liderança',d:'Arrastar p/ bancada',ini:lideranca}};
function relogio(seg,acabou){let t=seg;const p=()=>{const el=$('#rel');if(!el)return;el.textContent=`⏱ ${t}s`;el.classList.toggle('pouco',t<=5)};p();clearInterval(timer);timer=setInterval(()=>{t--;p();if(t<=0){clearInterval(timer);acabou()}},1000);return ()=>t}
function limpa(){clearInterval(timer);cancelAnimationFrame(anim);if(J){J.onclick=null;J.onpointerdown=null}}
function fim(ok,txt){limpa();try{som(ok?'ok':'paf')}catch(e){}J.innerHTML=`<div class="fim"><b class="${ok?'ok':'no'}">${ok?'Aula vencida!':'Não foi dessa vez'}</b><p>${txt}</p><button class="btn pri" id="mfim">${ok?'Boa! Ir dormir':'Ir dormir e tentar outra noite'}</button></div>`;$('#mfim').onclick=()=>fecha(ok)}
function fecha(ok){limpa();document.getElementById('mini')?.remove();J=null;const v=volta;volta=null;v&&v(ok)}
const topo=(t,inst)=>`<div class="topo"><h2>${t}</h2><span class="relogio" id="rel"></span></div><p class="inst">${inst}</p>`;

// ---------- Elétrica: ligar cada fio do cabo no borne certo do esquema ----------
function eletrica(){intro('Elétrica: ligar os fios','Cada fio do cabo vai num borne do esquema. Ligação errada solta faísca.','Toque num fio à esquerda e depois no borne certo à direita. 3 faíscas e o disjuntor desarma.',eletrica2)}
function eletrica2(){const F=[['Fase','#E76F51','L'],['Neutro','#3E7BD6','N'],['Terra','#3FA34D','⏚'],['Resistência','#F2C230','R1'],['Termostato','#8E5BB5','T1'],['Sensor','#F28C38','S']];
 const n=DIF?6:4,fs=F.slice(0,n),esq=emb(fs),dir=emb(fs);let sel=null,ok=0,erros=0;
 J.innerHTML=topo('Elétrica: ligar os fios','Toque num fio à esquerda e no borne certo à direita. O esquema mostra a letra de cada borne.')+
  `<div class="legenda"><b>Esquema:</b> ${fs.map(f=>`${f[0]} → <b>${f[2]}</b>`).join(' · ')}</div>`+
  `<div class="fios" id="fios"><div class="col">${esq.map((f,i)=>`<div class="term" data-l="${f[0]}"><span class="bol" style="background:${f[1]}"></span>${DIF?'':f[0]}</div>`).join('')}</div><div></div><div class="col">${dir.map(f=>`<div class="term" data-r="${f[0]}">${f[2]}</div>`).join('')}</div><svg id="linhas"></svg></div>`;
 if(DIF)$('.legenda').innerHTML=`<b>Esquema:</b> ${fs.map(f=>`<span class="bol" style="display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid #3B2A20;background:${f[1]};vertical-align:middle"></span> ${f[0]} → <b>${f[2]}</b>`).join(' · ')}`;
 const tempo=relogio(DIF?40:30,()=>fim(false,'O relógio acabou antes de fechar a ligação.'));
 $('#fios').onclick=e=>{const t=e.target.closest('.term');if(!t||t.classList.contains('ok'))return;
  if(t.dataset.l){document.querySelectorAll('.term.sel').forEach(x=>x.classList.remove('sel'));t.classList.add('sel');sel=t;return}
  if(!sel)return;if(sel.dataset.l===t.dataset.r){const a=sel.getBoundingClientRect(),b=t.getBoundingClientRect(),c=$('#fios').getBoundingClientRect(),cor=F.find(f=>f[0]===t.dataset.r)[1];
   $('#linhas').insertAdjacentHTML('beforeend',`<path d="M${a.right-c.left} ${a.top+a.height/2-c.top}C${a.right-c.left+40} ${a.top+a.height/2-c.top} ${b.left-c.left-40} ${b.top+b.height/2-c.top} ${b.left-c.left} ${b.top+b.height/2-c.top}" stroke="${cor}" stroke-width="6" fill="none" stroke-linecap="round"/>`);
   sel.classList.add('ok');t.classList.add('ok');sel.classList.remove('sel');sel=null;ok++;if(ok===n)fim(true,`Tudo ligado com ${tempo()}s sobrando${erros?` e ${erros} faísca(s)`:''}.`)}
  else{erros++;t.classList.add('err');sel.classList.remove('sel');sel=null;J.querySelector('.inst').innerHTML=`<b style="color:#E76F51">Faísca! (${erros}/3)</b> Ligação errada.`;if(erros>=3)fim(false,'Três faíscas: o disjuntor desarmou.')}}}

// ---------- Mecânica: peça certa + ferramenta certa, passo a passo ----------
const FER={phil:['Chave Phillips','<path d="M23 4v22" stroke="#3B2A20" stroke-width="5" stroke-linecap="round"/><rect x="17" y="24" width="12" height="16" rx="5" fill="#E76F51" stroke="#3B2A20" stroke-width="3"/><path d="M19 6h8M23 2v8" stroke="#fff" stroke-width="2"/>'],
 ingl:['Chave inglesa','<path d="M12 36L30 14" stroke="#9aa9ae" stroke-width="8" stroke-linecap="round"/><path d="M27 6a9 9 0 1 0 9 11l-6-1-3-5z" fill="#9aa9ae" stroke="#3B2A20" stroke-width="3"/><path d="M12 36L30 14" stroke="#3B2A20" stroke-width="2" opacity=".4"/>'],
 alic:['Alicate','<path d="M16 40l6-18M30 40l-6-18" stroke="#E76F51" stroke-width="7" stroke-linecap="round"/><path d="M18 22l5-16 5 16z" fill="#9aa9ae" stroke="#3B2A20" stroke-width="3"/>'],
 mart:['Martelo de borracha','<path d="M23 18v22" stroke="#B5651D" stroke-width="6" stroke-linecap="round"/><rect x="9" y="8" width="28" height="12" rx="5" fill="#2E3447" stroke="#3B2A20" stroke-width="3"/>'],
 graxa:['Graxa','<rect x="13" y="12" width="20" height="26" rx="5" fill="#F2C230" stroke="#3B2A20" stroke-width="3"/><path d="M18 12V7h10v5" fill="#9aa9ae" stroke="#3B2A20" stroke-width="3"/><path d="M17 24h12" stroke="#3B2A20" stroke-width="2"/>']};
const PEC={carc:['Carcaça','<path d="M8 16h30v20H8z" fill="#1F9E95" stroke="#3B2A20" stroke-width="3"/><circle cx="23" cy="26" r="6" fill="#16766f" stroke="#3B2A20" stroke-width="2"/>'],
 rol:['Rolamento','<circle cx="23" cy="24" r="13" fill="#cfd8db" stroke="#3B2A20" stroke-width="3"/><circle cx="23" cy="24" r="6" fill="#fff" stroke="#3B2A20" stroke-width="3"/>'],
 eixo:['Eixo','<rect x="6" y="20" width="34" height="8" rx="4" fill="#9aa9ae" stroke="#3B2A20" stroke-width="3"/>'],
 rotor:['Rotor','<rect x="12" y="12" width="22" height="24" rx="4" fill="#B5651D" stroke="#3B2A20" stroke-width="3"/><path d="M12 18h22M12 24h22M12 30h22" stroke="#3B2A20" stroke-width="1.5"/>'],
 bob:['Bobina','<rect x="10" y="12" width="26" height="24" rx="10" fill="#E07A2E" stroke="#3B2A20" stroke-width="3"/><path d="M14 16v16M19 16v16M24 16v16M29 16v16" stroke="#9B4A12" stroke-width="2"/>'],
 tampa:['Tampa','<path d="M8 30q15-22 30 0z" fill="#16766f" stroke="#3B2A20" stroke-width="3"/>'],
 paraf:['Parafusos','<circle cx="15" cy="18" r="6" fill="#cfd8db" stroke="#3B2A20" stroke-width="3"/><path d="M12 18h6M15 15v6" stroke="#3B2A20" stroke-width="2"/><circle cx="31" cy="30" r="6" fill="#cfd8db" stroke="#3B2A20" stroke-width="3"/><path d="M28 30h6M31 27v6" stroke="#3B2A20" stroke-width="2"/>'],
 trava:['Anel trava','<path d="M14 24a9 9 0 1 1 4 7" fill="none" stroke="#9aa9ae" stroke-width="5" stroke-linecap="round"/><path d="M14 24a9 9 0 1 1 4 7" fill="none" stroke="#3B2A20" stroke-width="1.5"/>']};
const ic=(d,svg)=>`<svg viewBox="0 0 46 44">${svg}</svg>`;
// desenho do motor montado, camada por camada (de baixo para cima)
const MONT={carc:'<path d="M40 120v70q0 12 12 12h96q12 0 12-12v-70" fill="#1F9E95" stroke="#3B2A20" stroke-width="4"/><path d="M52 124v62h96v-62" fill="#16766f" opacity=".5"/><rect x="30" y="196" width="140" height="14" rx="6" fill="#16766f" stroke="#3B2A20" stroke-width="4"/>',
 rol:'<ellipse cx="100" cy="182" rx="22" ry="9" fill="#cfd8db" stroke="#3B2A20" stroke-width="4"/><ellipse cx="100" cy="182" rx="8" ry="3.5" fill="#fff" stroke="#3B2A20" stroke-width="2.5"/>',
 eixo:'<rect x="94" y="40" width="12" height="144" rx="5" fill="#9aa9ae" stroke="#3B2A20" stroke-width="4"/>',
 rotor:'<rect x="74" y="110" width="52" height="58" rx="8" fill="#B5651D" stroke="#3B2A20" stroke-width="4"/><path d="M74 124h52M74 139h52M74 154h52" stroke="#3B2A20" stroke-width="2"/>',
 trava:'<ellipse cx="100" cy="104" rx="14" ry="5" fill="none" stroke="#9aa9ae" stroke-width="6"/><ellipse cx="100" cy="104" rx="14" ry="5" fill="none" stroke="#3B2A20" stroke-width="1.5"/>',
 bob:'<rect x="52" y="116" width="20" height="50" rx="8" fill="#E07A2E" stroke="#3B2A20" stroke-width="4"/><rect x="128" y="116" width="20" height="50" rx="8" fill="#E07A2E" stroke="#3B2A20" stroke-width="4"/><path d="M52 126h20M52 136h20M52 146h20M52 156h20M128 126h20M128 136h20M128 146h20M128 156h20" stroke="#9B4A12" stroke-width="2"/>',
 tampa:'<path d="M34 120q66-70 132 0z" fill="#16766f" stroke="#3B2A20" stroke-width="4"/><circle cx="100" cy="70" r="9" fill="#9aa9ae" stroke="#3B2A20" stroke-width="3"/>',
 paraf:'<g fill="#cfd8db" stroke="#3B2A20" stroke-width="3"><circle cx="48" cy="114" r="7"/><circle cx="152" cy="114" r="7"/><circle cx="76" cy="90" r="7"/><circle cx="124" cy="90" r="7"/></g><path d="M44 114h8M48 110v8M148 114h8M152 110v8M72 90h8M76 86v8M120 90h8M124 86v8" stroke="#3B2A20" stroke-width="2"/>'};
const montSVG=(feitos,prox,alvo)=>`<svg viewBox="0 20 200 200">${Object.keys(MONT).map(k=>feitos.includes(k)?MONT[k]:k===prox&&alvo?`<g opacity=".22">${MONT[k]}</g>`:'').join('')}</svg>`;
// arrastar e soltar: um "fantasma" segue o dedo; soltou em cima do motor, conta
function arrasta(sel,alvoSel,solta){J.onpointerdown=e=>{const el=e.target.closest(sel);if(!el)return;e.preventDefault();const r=el.getBoundingClientRect(),g=el.cloneNode(true);
 Object.assign(g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',pointerEvents:'none',zIndex:9,opacity:.9,transform:'scale(1.08)'});document.body.appendChild(g);const dx=e.clientX-r.left,dy=e.clientY-r.top;
 const mv=ev=>{g.style.left=ev.clientX-dx+'px';g.style.top=ev.clientY-dy+'px';$(alvoSel)?.classList.toggle('sobre',dentro(ev))},dentro=ev=>{const a=$(alvoSel)?.getBoundingClientRect();return a&&ev.clientX>a.left&&ev.clientX<a.right&&ev.clientY>a.top&&ev.clientY<a.bottom};
 const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);g.remove();$(alvoSel)?.classList.remove('sobre');if(dentro(ev))solta(el)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}}
function mecanica(){const PASSOS=[['carc',null],['rol','mart'],['eixo','graxa'],['rotor',null],['trava','alic'],['bob',null],['tampa',null],['paraf','phil']];
 const ps=DIF?PASSOS:PASSOS.filter((p,i)=>i!==4),ord=ps.map(p=>p[0]);let i=0,vidas=3,fase='peca';
 intro('Mecânica: montar o motor','Monte o motor do ventilador igual ao modelo. Arraste cada peça até a bancada, de baixo para cima. Algumas peças só encaixam com a ferramenta certa.','Arraste a peça para o motor. Se ela pedir ferramenta, arraste a ferramenta também. 3 erros e sobra parafuso.',()=>{
  const desenha=()=>{const p=ps[i],feitos=ord.slice(0,i);J.innerHTML=topo('Mecânica: montar o motor',fase==='peca'?'Arraste a <b>próxima peça</b> para o motor.':`<b>${PEC[p[0]][0]}</b> não entra sozinho: arraste a ferramenta certa.`)+
   `<div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px;align-items:start"><div class="mont" id="mont">${montSVG(fase==='fer'?ord.slice(0,i+1):feitos,p[0],!DIF)}${fase==='fer'?'<span class="pede">🔧?</span>':''}</div>
   <div><div class="vidas">${'❤️'.repeat(vidas)}${'🖤'.repeat(3-vidas)}</div><p class="nota" style="margin:4px 0">Modelo pronto:</p><div class="modelo">${montSVG(ord,null)}</div></div></div>
   <div class="pecas">${fase==='peca'?emb(ord.filter(k=>!feitos.includes(k))).map(k=>`<div class="peca arr" data-p="${k}">${ic(0,PEC[k][1])}${PEC[k][0]}</div>`).join(''):emb(Object.keys(FER)).map(k=>`<div class="peca arr" data-f="${k}">${ic(0,FER[k][1])}${FER[k][0]}</div>`).join('')}</div>`};
  const erro=el=>{vidas--;$('#mont').animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:300});if(!vidas)return fim(false,'Três erros: sobrou parafuso e o motor não gira.');setTimeout(()=>J&&desenha(),320)};
  arrasta('.peca.arr','#mont',el=>{const p=ps[i];
   if(fase==='peca'){if(el.dataset.p!==p[0])return erro(el);if(p[1]){fase='fer';return desenha()}i++}
   else{if(el.dataset.f!==p[1])return erro(el);fase='peca';i++}
   if(i===ps.length)return fim(true,'Montado igual ao modelo e girando liso.');desenha()});
  relogio(DIF?60:90,()=>fim(false,'Acabou o tempo com o motor aberto.'));desenha()})}
// ---------- Marketing: cada pessoa liga para uma coisa ----------
function marketing(){const AN={rap:['⚡ Ficou pronto hoje','Conserto no mesmo dia'],bar:['💸 Precinho de estudante','Desconto no pix'],gar:['🛡️ 90 dias de garantia','Se der ruim, a gente refaz'],fam:['⭐ 4,9 no Google','Mais de 300 avaliações']};
 const T=[
 {n:'Lari, 17',q:'Meu fone parou e eu tô sem grana...',o:{tipo:'cliente',pele:'#8D5A3B',cabelo:{cor:'#1d1b17',estilo:'cacheado'},roupa:{cor:'#F28C38',cor2:'#3E5C8A'},acessorio:'mochila'},a:'bar'},
 {n:'Dudu, motoboy',q:'Moto parada é dia sem entrega!',o:{tipo:'cliente',pele:'#A86A45',cabelo:{cor:'#1d1b17',estilo:'bone'},roupa:{cor:'#3FA34D',cor2:'#2E3447'}},a:'rap'},
 {n:'Mel, influencer',q:'Só vou em lugar que todo mundo recomenda.',o:{tipo:'cliente',pele:'#F1C7A5',cabelo:{cor:'#B5651D',estilo:'liso_longo'},roupa:{cor:'#E86FA0',cor2:'#2E3447'},acessorio:'bolsa'},a:'fam'},
 {n:'Seu Jorge',q:'Da última vez me enganaram. Não caio de novo.',o:{tipo:'cliente',pele:'#E0B48C',cabelo:{cor:'#cfcfcf',estilo:'calvo'},roupa:{cor:'#6C8EBF',cor2:'#5a4a3a'},oculos:true},a:'gar'},
 {n:'Kaique, gamer',q:'Meu PC desligou no meio da partida! Preciso pra ontem.',o:{tipo:'cliente',pele:'#C98E62',cabelo:{cor:'#3B2A20',estilo:'curto'},roupa:{cor:'#6C3BB5',cor2:'#2E3447'},oculos:true},a:'rap'},
 {n:'Dra. Bia',q:'Não posso arriscar: se o aparelho falhar, perco paciente.',o:{tipo:'cliente',pele:'#F1C7A5',cabelo:{cor:'#3B2A20',estilo:'coque'},roupa:{cor:'#FFFFFF',cor2:'#2E3447'}},a:'gar'},
 {n:'Theo, 19',q:'Vi um monte de gente falando de vocês no TikTok.',o:{tipo:'cliente',pele:'#E0B48C',cabelo:{cor:'#F2C230',estilo:'curto'},roupa:{cor:'#1F9E95',cor2:'#3E5C8A'}},a:'fam'},
 {n:'Ana, universitária',q:'Mesada acabou... quanto fica?',o:{tipo:'cliente',pele:'#C98E62',cabelo:{cor:'#1d1b17',estilo:'liso_longo'},roupa:{cor:'#F2C230',cor2:'#3E5C8A'},acessorio:'mochila'},a:'bar'}];
 const rod=emb(T).slice(0,DIF?7:5),meta=DIF?6:4;let r=0,ac=0;
 intro('Marketing: o anúncio certo','Cada cliente liga para uma coisa diferente: <b>rapidez</b>, <b>preço</b>, <b>confiança</b> ou <b>fama</b>. Leia o que a pessoa fala e mostre o anúncio que fala com ela.',`${rod.length} clientes, acerte ${meta}. Você tem ${DIF?8:15}s para cada um.`,()=>{
  const mostra=()=>{const c=rod[r];J.innerHTML=topo(`Marketing (${r+1}/${rod.length})`,`Acertos: ${ac} de ${meta}`)+
   `<div class="cli">${rosto(c.o,'neutro')}<p><b>${c.n}</b>“${c.q}”</p></div><div class="opcoes">${emb(Object.keys(AN)).map(k=>`<button class="btn" data-a="${k}">${AN[k][0]}<small>${AN[k][1]}</small></button>`).join('')}</div>`;
   relogio(DIF?8:15,()=>prox(false))};
  const prox=ok=>{if(ok)ac++;r++;if(r>=rod.length)return fim(ac>=meta,`${ac} de ${rod.length} anúncios certos.`);mostra()};
  J.onclick=function f(e){const b=e.target.closest('.opcoes .btn');if(!b)return;const ok=b.dataset.a===rod[r].a;b.style.background=ok?'#1F9E95':'#E76F51';b.style.color='#fff';
   if(!ok)J.querySelector(`[data-a="${rod[r].a}"]`).style.outline='4px solid #1F9E95';J.onclick=null;clearInterval(timer);setTimeout(()=>{if(!J)return;J.onclick=f;prox(ok)},ok?500:1100)};
  mostra()})}

// ---------- Gestão: separar as contas do mês ----------
function gestao(){const C={ent:['Entrada','💰','Dinheiro que entra'],fixo:['Custo fixo','🏠','Paga todo mês, tendo cliente ou não'],var:['Custo variável','🔧','Só existe se tiver serviço'],inv:['Investimento','📈','Compra para crescer']};
 const IT=[['Conserto da autoclave','ent'],['Aluguel da garagem','fixo'],['Peça trocada no ultrassom','var'],['Bancada nova','inv'],['Salário do técnico','fixo'],['Sinal do contrato da clínica','ent'],['Frete da peça','var'],['Multímetro novo','inv'],['Internet','fixo'],['Fita isolante gasta no serviço','var'],['Revisão da moto do cliente','ent'],['Curso de elétrica','inv'],['Conta de luz','fixo'],['Venda de sucata','ent'],['Comissão do indicado','var'],['Computador para a loja','inv']];
 const ls=emb(IT).slice(0,DIF?12:8),meta=DIF?11:6;let i=0,ac=0;
 intro('Gestão: separar as contas','Sem conta de cabeça: o importante é saber <b>que tipo</b> de dinheiro é cada coisa. Quem separa direito sabe onde cortar e quando dá para crescer.',`Toque na caixa certa para cada item. ${ls.length} itens, acerte ${meta}. Você tem ${DIF?15:25}s por item.`,()=>{
  const mostra=()=>{const it=ls[i];J.innerHTML=topo(`Gestão (${i+1}/${ls.length})`,`Acertos: ${ac} de ${meta}`)+`<div class="cli" style="justify-content:center;min-height:80px"><p style="text-align:center"><b>${it[0]}</b></p></div>`+
   `<div class="opcoes">${Object.entries(C).map(([k,c])=>`<button class="btn" data-c="${k}">${c[1]} ${c[0]}<small>${c[2]}</small></button>`).join('')}</div>`;relogio(DIF?15:25,()=>prox(false))};
  const prox=ok=>{if(ok)ac++;i++;if(i>=ls.length)return fim(ac>=meta,`${ac} de ${ls.length} contas no lugar certo.`);mostra()};
  J.onclick=function f(e){const b=e.target.closest('.opcoes .btn');if(!b)return;const ok=b.dataset.c===ls[i][1];b.style.background=ok?'#1F9E95':'#E76F51';b.style.color='#fff';if(!ok)J.querySelector(`[data-c="${ls[i][1]}"]`).style.outline='4px solid #1F9E95';
   J.onclick=null;clearInterval(timer);setTimeout(()=>{if(!J)return;J.onclick=f;prox(ok)},ok?450:1100)};mostra()})}

// ---------- Negociação: responder cada objeção com o argumento certo ----------
function negociacao(){const o={tipo:'cliente',pele:'#E0B48C',cabelo:{cor:'#6B4226',estilo:'curto'},roupa:{cor:'#6C8EBF',cor2:'#2E3447'},oculos:true};
 const OB=[{q:'Nossa, R$ 400? Tá caro!',r:[['Mostro a peça original e explico por que dura mais.',1],['Tá bom, faço por R$ 250.',-1],['Caro é ficar sem o aparelho, né?',0]]},
  {q:'O cara da esquina faz por metade.',r:[['Então vai lá.',-1],['Ele usa peça paralela. A minha tem garantia de 90 dias.',1],['Cubro o preço dele.',0]]},
  {q:'Preciso dele funcionando amanhã cedo.',r:[['Faço hoje, com taxa de urgência.',1],['Vou tentar, mas não prometo.',0],['Impossível.',-1]]},
  {q:'E se der problema de novo?',r:[['Aí a gente vê.',-1],['Tem garantia: se voltar, refaço sem cobrar.',1],['Não vai dar, confia.',0]]},
  {q:'Dá pra parcelar?',r:[['Só à vista.',-1],['Em 2x no cartão, sem juros.',1],['Pago do meu bolso a diferença.',0]]},
  {q:'Meu cunhado disse que é só trocar um fusível.',r:[['Seu cunhado tá errado.',-1],['Testei: o fusível queimou porque a placa deu curto. Te mostro.',1],['Pode ser, quer arriscar?',0]]}];
 const rs=emb(OB).slice(0,DIF?5:4),meta=DIF?5:3;let i=0,conf=2,pts=0;
 intro('Negociação: segurar o preço','Sem chute: o cliente vai jogando objeções. Responda com o argumento que mostra <b>valor</b> (garantia, peça boa, rapidez, prova). Baixar o preço na hora ou ser grosso derruba a confiança.',`${rs.length} objeções. Bons argumentos: ${meta} para fechar no preço cheio.`,()=>{
  const cara=()=>conf>=3?'feliz':conf===2?'neutro':conf===1?'preocupado':'bravo';
  const mostra=(fala)=>{const b=rs[i];J.innerHTML=topo(`Negociação (${i+1}/${rs.length})`,`Confiança do cliente: ${'💚'.repeat(Math.max(0,conf))}${'🤍'.repeat(Math.max(0,4-conf))}`)+
   `<div class="cli">${rosto(o,cara(),conf>=3?'tchau':conf<=0?'cintura':'parado')}<p><b>Cliente do bisturi</b>“${fala||b.q}”</p></div><div class="opcoes" style="grid-template-columns:1fr">${emb(b.r).map((x,k)=>`<button class="btn" data-v="${x[1]}">${x[0]}</button>`).join('')}</div>`;relogio(DIF?12:20,()=>prox(-1))};
  const prox=v=>{if(v>0)pts++;conf=Math.max(0,Math.min(4,conf+v));i++;if(conf<=0)return fim(false,'A confiança zerou: o cliente foi embora.');if(i>=rs.length)return fim(pts>=meta,pts>=meta?`Fechou no preço cheio com ${pts} bons argumentos.`:`Fechou, mas pedindo desconto: ${pts} de ${meta} bons argumentos.`);mostra()};
  J.onclick=function f(e){const b=e.target.closest('.opcoes .btn');if(!b)return;const v=+b.dataset.v;b.style.background=v>0?'#1F9E95':v<0?'#E76F51':'#F2C230';b.style.color=v?'#fff':'#3B2A20';
   if(v<=0)J.querySelector('[data-v="1"]').style.outline='4px solid #1F9E95';J.onclick=null;clearInterval(timer);setTimeout(()=>{if(!J)return;J.onclick=f;prox(v)},v>0?500:1200)};mostra()})}

// ---------- Liderança: aparelhos caindo, arraste para a bancada certa ----------
function lideranca(){const BAN=[{k:'med',n:'Médico',c:'#1F9E95'},{k:'coz',n:'Eletroportáteis',c:'#F28C38'},{k:'fri',n:'Refrigeração',c:'#3E7BD6'}];
 const EQ=[['autoclave','med',2,'Autoclave'],['ultrassom','med',1,'Ultrassom'],['foto','med',1,'Fotopolimerizador'],['bisturi','med',2,'Bisturi elétrico'],['incubadora','med',2,'Incubadora neonatal'],['cafe','coz',1,'Cafeteira'],['fryer','coz',2,'Fritadeira'],['split','fri',2,'Ar-condicionado'],['jan','fri',1,'Ar de janela'],['geladeira','fri',3,'Geladeira'],['freezer','fri',2,'Freezer']];
 const N=DIF?12:9,LIM=8,fila=(()=>{for(;;){const f=Array.from({length:N},()=>EQ[R(EQ.length)]),t=k=>f.reduce((a,x)=>a+(x[1]===k?x[2]:0),0);if(['med','coz','fri'].every(k=>t(k)<=(DIF?8:6)&&t(k)>1))return f}})();let h={med:0,coz:0,fri:0},caiu=0,certo=0,item=null,vel=DIF?.11:.075,an;
 intro('Liderança: dividir a oficina','Aparelhos chegam caindo. Arraste cada um para a bancada certa antes de chegar no chão. Bancada certa: o tempo normal. Errada: demora o dobro.',`${N} aparelhos. Nenhuma bancada pode passar de ${LIM}h, senão estoura o expediente.`,()=>{
  J.innerHTML=topo('Liderança: dividir a oficina','Arraste para a esquerda ou a direita.')+`<div id="poco" style="user-select:none;-webkit-user-select:none;position:relative;height:380px;background:#FFF3E0;border-radius:16px;overflow:hidden;touch-action:none">
   <div id="cai" style="position:absolute;width:84px;height:84px;left:0;top:0;cursor:grab"></div>
   <div style="position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px">${BAN.map(b=>`<div class="ban" data-b="${b.k}" style="background:#fffaf2;border:3px solid ${b.c};border-radius:12px;padding:6px;text-align:center;font-weight:800;font-size:13px">${b.n}<div class="bar" style="height:10px;border-radius:5px;background:#F6E2C2;margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:0;background:${b.c}"></i></div><small class="hb">0h de ${LIM}h</small></div>`).join('')}</div></div>`;
  const poco=$('#poco'),cai=$('#cai');let x=0,y=-20,arr=null;
  const novo=()=>{if(caiu>=N){cancelAnimationFrame(an);const pior=Math.max(h.med,h.coz,h.fri);return fim(pior<=LIM,pior<=LIM?`Tudo dentro do expediente: ${certo} de ${N} na bancada certa.`:`Uma bancada fechou com ${pior}h: estourou o expediente.`)}
   item=fila[caiu];x=(poco.clientWidth-84)/2;y=-20;cai.innerHTML=ISO.icone(item[0],'quebrado',84)+`<div style="position:absolute;top:84px;left:-30px;right:-30px;text-align:center;font-weight:800;font-size:12px;background:#fffaf2cc;border-radius:8px">${item[3]} · ${item[2]}h</div>`};
  const col=()=>Math.max(0,Math.min(2,Math.floor((x+42)/(poco.clientWidth/3))));
  const pousa=()=>{const b=BAN[col()].k,ok=b===item[1],t=ok?item[2]:item[2]*2;h[b]+=t;if(ok)certo++;caiu++;
   const el=poco.querySelector(`[data-b="${b}"]`);el.querySelector('i').style.width=Math.min(100,h[b]/LIM*100)+'%';el.querySelector('.hb').textContent=`${h[b]}h de ${LIM}h`;if(h[b]>LIM)el.style.background='#ffd9cf';
   el.animate([{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:250});if(!ok)el.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:300});novo()};
  const passo=()=>{if(!cai.isConnected)return;if(!arr)y+=vel*16;cai.style.transform=`translate(${x}px,${y}px)`;if(y>poco.clientHeight-160)pousa();an=anim=requestAnimationFrame(passo)};
  cai.onpointerdown=e=>{cai.setPointerCapture(e.pointerId);arr={x0:e.clientX-x}};cai.onpointermove=e=>{if(arr)x=Math.max(0,Math.min(poco.clientWidth-84,e.clientX-arr.x0))};cai.onpointerup=cai.onpointercancel=()=>arr=null;
  poco.onpointerdown=e=>{if(e.target.closest('#cai'))return;x=Math.max(0,Math.min(poco.clientWidth-84,e.clientX-poco.getBoundingClientRect().left-42))};
  novo();an=anim=requestAnimationFrame(passo)})}

// tela de começo: explica o objetivo antes do relógio correr
function intro(tit,obj,como,go){clearInterval(timer);J.onclick=null;J.onpointerdown=null;J.innerHTML=`<div class="topo"><h2>${tit}</h2></div><p class="inst" style="font-size:15px">${obj}</p><p class="inst"><b>Como jogar:</b> ${como}</p><button class="btn pri" id="go" style="width:100%">Começar</button>`;$('#go').onclick=()=>{try{som('clique')}catch(e){}go()}}

const AR={ele:eletrica,mec:mecanica,mkt:marketing,ges:gestao,neg:negociacao,lid:lideranca};
return {aberto:()=>!!document.getElementById('mini'),abre(a,dif,tit,cb){document.getElementById('mini')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="mini" role="dialog" aria-label="${tit}"><div class="mcx"><div class="mtt"><b>${tit}</b><button class="msai">Desistir</button></div><div class="card" id="jogo"></div></div></div>`);J=$('#jogo');DIF=dif;volta=cb;let cf=0;$('.msai').onclick=e=>{if(!cf){cf=1;e.target.textContent='Perder a noite?';return}fecha(false)};AR[a]()},fecha}})();
try{if(localStorage.getItem('testes'))window.MINI=MINI}catch(e){}
