try{document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${ISO.defs()}${CHIBI.defs()}</defs></svg>`)}catch(e){}
// ===== balcão em sala isométrica: kit ISO (móveis e aparelhos) + CHIBI (gente com emoções) =====
const SALA={
 garagem:{img:'garagem_iso.webp',esc:1.3,cesc:2.0,cx:512,cy:880,itens:[
  {mv:'pegboard',u:0,v:150,vira:-1,o:{cor:'laranja'},parede:1},
  {mv:'prateleira',u:60,v:30,o:{slots:[['caixa'],['fryer','foto'],['ultrassom']]}},
  {mv:'bancada',u:40,v:300,vira:-1,o:{tam:'g'},itens:[{eq:'autoclave',du:-110},{k:'alvo',du:-10},{mv:'luminaria',du:134,dv:-18}]},
  {mv:'caixa_ferramentas',u:40,v:120,vira:-1},{mv:'planta',u:420,v:470,o:{v:1}},{mv:'banquinho',u:150,v:250}],
  tec:{u:110,v:250,vira:1},col:[{u:200,v:110,vira:1},{u:250,v:200,vira:1}],adm:{u:380,v:180,vira:1},
  cli:[{u:330,v:330,vira:1},{u:250,v:470,vira:1}],chao:{u:300,v:215}},
 loja:{img:'loja_iso.webp',esc:1.0,cesc:1.55,cx:512,cy:900,itens:[
  {eq:'geladeira',u:50,v:48},
  {mv:'bancada',u:282,v:52,o:{tam:'g'},itens:[{eq:'bisturi',du:-100},{k:'alvo',du:20},{mv:'luminaria',du:140,dv:-20}]},
  {mv:'prateleira',u:28,v:190,vira:-1,o:{slots:[['caixa'],['jan','fryer'],['cafe','foto']]}},
  {mv:'sofa',u:40,v:368,vira:-1},{mv:'mesinha',u:150,v:372},{mv:'planta',u:110,v:235,o:{v:2}},{mv:'balcao',u:350,v:320},{mv:'planta',u:440,v:420,o:{v:1}}],
  tec:{u:215,v:140,vira:-1},col:[{u:120,v:120,vira:1},{u:330,v:150,vira:-1}],adm:{u:385,v:285,vira:1},
  cli:[{u:410,v:405,vira:1},{u:52,v:362,vira:-1,sent:1}],chao:{u:360,v:200}},
 galpao:{img:'galpao_iso.webp',esc:.9,cesc:1.35,cx:530,cy:820,itens:[
  {mv:'bancada',u:265,v:-8,o:{tam:'g'},itens:[{k:'alvo',du:-40},{mv:'luminaria',du:118,dv:-18}]},
  {mv:'bancada',u:38,v:105,vira:-1,o:{tam:'p'},itens:[{eq:'ultrassom',du:0}]},
  {mv:'balcao',u:440,v:160}],
  tec:{u:230,v:75,vira:-1},col:[{u:125,v:110,vira:1},{u:325,v:220,vira:-1}],adm:{u:450,v:100,vira:1},
  cli:[{u:455,v:265,vira:1},{u:18,v:355,vira:-1,sent:1}],chao:{u:360,v:50}}};
const ISOID={auto:'autoclave',ultra:'ultrassom',foto:'foto',bist:'bisturi',incu:'incubadora',cafe:'cafe',fryer:'fryer',split:'split',jan:'jan',gela:'geladeira',freezer:'freezer',moto:'moto',bike:'bike'};
const salaDe=()=>S.pr===2?'galpao':S.pr===1?'loja':'garagem';
// aparência do jogo (gen) -> chibi
const CAB_M=['curto','curto','curto','calvo','cacheado','curto'],CAB_F=['liso_longo','coque','cacheado','liso_longo','cacheado','coque'],BAIXO=['#2E3447','#3E5C8A','#5a4a3a','#2E3447'];
function chibiDe(g,tipo='cliente'){const o={tipo,pele:PELE[g.p],cabelo:{cor:CAB[g.c],estilo:g.s?CAB_M[g.h]:CAB_F[g.h]},roupa:{cor:ROU[g.r],cor2:BAIXO[g.r%4],baixo:g.s?'calca':(g.r%3===1?'saia':'calca')}};
 if(g.a===1)o.oculos=true;if(g.a===2&&tipo==='cliente'){o.cabelo.estilo='bone';o.boneCor=['#F28C38','#E76F51','#6C8EBF','#F2C230'][g.r%4]}if(g.a===3)g.s?o.bigode=true:o.acessorio='bolsa';if(g.a===4)o.acessorio='mochila';
 if(tipo==='tecnico'){o.roupa=S.uni?{cor:'#1F9E95',cor2:'#2E3447'}:{cor:ROU[g.r],cor2:'#2E3447'};o.bone=!!S.uni}return o}
// emoção do cliente a partir do humor que o jogo já calcula
function emoCli(c,j,h){if(!c)return ['neutro','parado'];if(j&&j.st==='novo'&&(j.tq>=paci(c)||j.esp<=.5))return ['furia','aponta',['alerta2','vapor']];
 if(j&&j.st==='novo'&&pressa(j))return ['urgente','relogio',['alerta']];if(j&&j.gar)return h>0?['neutro','parado']:['bravo','cintura'];
 return h>0?['feliz','tchau']:h<0?(c.t===2?['bravo','cintura']:['preocupado','bochecha']):['neutro','parado']}
function emoTec(fx,j,ent){if(ent)return ent.hu>=0?['feliz','vibra',['estrelas']]:['preocupado','bochecha'];
 if(fx==='check')return ['feliz','vibra',['estrelas']];if(fx==='xis')return ['susto','maos',['alerta']];if(fx==='fumaca')return ['susto','maos'];if(fx==='duvida'||fx==='alerta')return ['preocupado','bochecha'];
 return j&&j.st!=='peca'?['neutro','conserta']:['neutro','parado']}
function estEq(j,fx){if(fx==='fumaca'||j.dan)return 'fumaca';if(j.st==='final'&&j.fun)return 'pronto';if(j.ab)return 'aberto';return 'quebrado'}
// monta a sala: a parte parada vai para #fundo; a gente animada fica em ui.salaG e é redesenhada pelo relógio
function salaMonta(ui,j,nv,ent,fx){const nm=salaDe(),C=SALA[nm];ISO.proj(nm);const obj=[],gente=[];let fumo=[];
 const jb=j||S.jobs.find(x=>ATV.includes(x.st)&&!S.tecs.some(t=>t.j===x.id)),alvo=jb&&ISOID[jb.eq]?{id:ISOID[jb.eq],st:estEq(jb,j?fx:'')}:null,chao=alvo&&ISO.info(alvo.id).chao;
 for(const it of C.itens){const pos=ISO.piso(it.u,it.v),id=it.eq||it.mv,o={...(it.o||{}),vira:it.vira};
  let g=it.so?'':`<g transform="translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) scale(${C.esc})">${it.eq?ISO.eq(id,'ok',o):ISO.movel(id,o)}</g>`;
  if(it.itens)for(const sub of it.itens){let sid=sub.eq||sub.mv,st='ok';if(sub.k==='alvo'){if(!alvo||chao)continue;sid=alvo.id;st=alvo.st}
   const p=ISO.ponto(sub.du||0,sub.dv||-6,140,{vira:it.vira}),x=pos[0]+p[0]*C.esc,y=pos[1]+p[1]*C.esc;
   if(st==='fumaca'){const f=ISO.info(sid,{vira:it.vira}).fumacaXY;fumo.push([x+f[0]*C.esc,y+f[1]*C.esc])}
   g+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${C.esc})"${sub.k==='alvo'?' class="alvoS"':''}>${sub.mv?ISO.movel(sid,{vira:it.vira}):ISO.eq(sid,st,{vira:it.vira})}</g>`}
  obj.push({y:it.parede?-1:pos[1],g})}
 if(alvo&&chao){const pos=ISO.piso(C.chao.u,C.chao.v);obj.push({y:pos[1],g:`<g transform="translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) scale(${C.esc})">${ISO.eq(alvo.id,alvo.st,{vira:1})}</g>`});if(alvo.st==='fumaca'){const f=ISO.info(alvo.id,{vira:1}).fumacaXY;fumo.push([pos[0]+f[0]*C.esc,pos[1]+f[1]*C.esc])}}
 // seu técnico, colegas e recepção
 const eu_=eu(),[te,tp,tf]=emoTec(fx,j,ent);gente.push({o:chibiDe(eu_,'tecnico'),p:C.tec,e:te,pose:tp,efs:tf,seed:3});
 S.tecs.filter(t=>!aus(t.f)).slice(0,2).forEach((t,i)=>{const q=t.j&&job(t.j);gente.push({o:chibiDe(APAR[t.n]||REC,'tecnico'),p:C.col[i],e:'neutro',pose:q?'conserta':'parado',seed:11+i})});
 if(S.adm&&!aus(S.admF))gente.push({o:{...chibiDe(S.admN>=3?ADMX:REC,'adm'),fone:true},p:C.adm,e:'neutro',pose:'parado',seed:21});
 // clientes: quem está sendo atendido, quem espera ou quem veio buscar
 const cl=[];if(j&&cliente(j.cid))cl.push({c:cliente(j.cid),j,h:humor(j),a:`perg|${j.id}`});
 else if(ent)cl.push({c:cliente(ent.cid),hu:ent.hu});
 else for(const n of nv){const c=cliente(n.cid);cl.push({c,j:n,h:c.t===2||n.virou||n.tq>=paci(c)?-1:c.t===0&&!pressa(n)?1:0,a:`${ui.sel===n.id?'perg':'ficha'}|${n.id}`,sel:ui.sel===n.id&&nv.length>1})}
 cl.slice(0,2).forEach((x,i)=>{if(!x.c)return;const [e,pose,efs]=x.hu!==undefined?(x.hu>0?['feliz','vibra',['estrelas']]:x.hu<0?['furia','aponta',['alerta2','vapor']]:['neutro','tchau']):emoCli(x.c,x.j,x.h);
  const p=C.cli[i];gente.push({o:chibiDe(gen(x.c)),p,e,pose:p.sent&&!efs?'sentado':pose,efs,seed:31+i*7,a:x.a,sel:x.sel})});
 obj.sort((a,b)=>a.y-b.y);
 ui.salaG={nm,C,gente,fumo};
 return `<svg class="sala" viewBox="${salaVB(C)}" preserveAspectRatio="xMidYMid slice" aria-label="Oficina com técnico e clientes"><image href="${C.img}" width="1024" height="1536"/>${obj.map(o=>o.g).join('')}<g id="sgente"></g></svg>`}
function salaVB(C){const ce=$('#cena'),W=ce?.clientWidth||400,H=ce?.clientHeight||240,a=W/H;let h=Math.min(1300,Math.max(860,1024/a)),w=h*a;if(w<760){w=760;h=w/a}return `${(C.cx-w/2).toFixed(0)} ${(C.cy-h/2).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`}
// desenha a gente com o relógio (pisca, respira, acena)
function salaGente(t){const el=document.getElementById('sgente'),G=ui.salaG;if(!el||!G)return;ISO.proj(G.nm);const C=G.C,obj=[];let fx='';
 for(const g of G.gente){const pos=ISO.piso(g.p.u,g.p.v),o={...g.o,e:g.e,pose:g.pose,vira:g.p.vira,t,seed:g.seed};
  const ce=g.esc||C.cesc;let s=CHIBI.desenha({...o,x:pos[0],y:pos[1],esc:ce});
  if(g.sel)s=`<ellipse cx="${pos[0]}" cy="${pos[1]+4}" rx="${46*ce}" ry="${17*ce}" fill="#ffcb2e" opacity=".55"/>`+s;
  if(g.a)s=`<g data-a="${g.a}" style="cursor:pointer">${s}<rect x="${pos[0]-45*ce}" y="${pos[1]-180*ce}" width="${90*ce}" height="${185*ce}" fill="transparent"/></g>`;
  obj.push({y:pos[1]+1,g:s});
  if(g.efs){const a=CHIBI.ancora(o,pos[0],pos[1],ce);for(const ef of g.efs){
   if(ef==='alerta'||ef==='alerta2')fx+=CHIBI.efeito(ef,a.balao.x,a.balao.y,t,C.cesc*.62);
   else if(ef==='vapor')fx+=CHIBI.efeito('vapor',a.cabeca.x,a.cabeca.y,t,C.cesc*1.1);
   else fx+=CHIBI.efeito(ef,a.cabeca.x,a.cabeca.y,t,C.cesc*.62)}}}
 for(const [x,y] of G.fumo)fx+=CHIBI.efeito('fumaca',x,y,t,C.esc*.8);
 obj.sort((a,b)=>a.y-b.y);el.innerHTML=obj.map(o=>o.g).join('')+fx}
let salaT0=performance.now(),salaUlt=0,salaDedo=0;
addEventListener('pointerdown',()=>salaDedo=1,true);addEventListener('pointerup',()=>setTimeout(()=>salaDedo=0,250),true);addEventListener('pointercancel',()=>salaDedo=0,true);
(function salaLoop(now){if(!salaDedo&&now-salaUlt>110&&!document.hidden){salaUlt=now;salaGente(calmo?0:(now-salaT0)/1000)}requestAnimationFrame(salaLoop)})(performance.now());
// rosto do cliente nos cartões: o busto do chibi
const rostoChibi=(c,hu=0)=>c?`<svg class="ro" viewBox="-44 -176 88 92" aria-hidden="true">${CHIBI.desenha({...chibiDe(gen(c)),e:hu>0?'feliz':hu<0?'bravo':'neutro',pose:'parado',vira:1,t:0,seed:c.id})}</svg>`:'';

// escolha do personagem: os 6 na garagem, acenando; tocar num deles escolhe
function salaQuem(ui){const svg=salaMonta(ui,null,[],null,'');const C=SALA.garagem,pos=[[300,150],[380,260],[460,370],[200,300],[280,410],[360,500]];
 ui.salaG.gente=PERS.map((p,i)=>({o:{...chibiDe(p,'tecnico'),bone:false},p:{u:pos[i][0],v:pos[i][1],vira:1},e:'feliz',pose:i%2?'tchau':'cintura',seed:40+i,a:'ev|'+i,esc:1.55}));return svg.replace('aria-label="Oficina com técnico e clientes"','aria-label="Escolha quem vai abrir a oficina"')}
