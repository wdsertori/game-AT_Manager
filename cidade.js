// ===== cidade: mapa navegável com as lojas; cada prédio abre o que ele vende =====
const CPRED={ferr:{n:'Loja de ferramentas',d:'Chaves, multímetro e tudo de bancada.'},dist:{n:'Distribuidora de peças',d:'Lotes de peças para o estoque, mais baratos que na hora.'},mov:{n:'Loja de móveis e reformas',d:'Bancadas, cadeiras de espera e o computador.'},
 agen:{n:'Agência de empregos',d:'Técnicos e recepção para a sua equipe.'},banco:{n:'Banco',d:'Empréstimo quando quiser. Quanto mais respeito, menor o juro.'},esc:{n:'Escola Técnica',d:'Cursos rápidos, de 2 noites.'},fac:{n:'Faculdade',d:'Cursos longos: Engenharia e Administração.'},
 praca:{n:'Praça',d:'Marketing: o que você contrata aparece aqui na praça.'},imob:{n:'Ponto à venda',d:'Mudar a empresa para um ponto maior.'},futuro:{n:'Lote à venda',d:'Para a sua próxima empresa.'}};
const CBASE={x:446,y:838,w:873,iw:904,ih:860},CVB={x:0,y:150,w:2048,h:1700},CPRACA={c:[1065,765],q:[[914,768],[1075,654],[1214,761],[1056,878]]};
const cesc_=l=>l.w*1.08/CBASE.w,ctopo=l=>l.B[1]-CBASE.y*cesc_(l)+(l.p==='e_eng'?0:l.p==='escritorio'?60:l.p==='faculdade'?120:150)*cesc_(l);
const CVOLTA=CPRACA.q.map(p=>[CPRACA.c[0]+(p[0]-CPRACA.c[0])*1.32,CPRACA.c[1]+(p[1]-CPRACA.c[1])*1.32]);
const CF_=CFAIXAS.map(([a,b])=>({a,b,L:Math.hypot(b[0]-a[0],b[1]-a[1])})),CGENTE=[];for(let i=0;i<24;i++)CGENTE.push({s:i*7+3,o:(i*.37)%1,v:i%2?1:-1,F:(i*5)%CF_.length,vel:.6+((i*13)%7)/10});
// suas empresas ocupam os terrenos do mapa; as maiores ficam nos lotes maiores
const CEMP={med:['e_med','Médicos'],eletro:['lojinha','Eletro'],ar:['e_ar','Ar'],frio:['e_frio','Frio'],vei:['e_vei','Veículos'],eng:['e_eng','Clínica'],fab:['e_fab','Fábrica']},CALT={e_eng:100},CLIVRE=['u3','u8','u0','s16','s20','e9','r8'],CGRANDE=['s16','s20','e9','u3','u8','u0','r8'];
function cLotes(){const us=new Set(S.emp.map(e=>e.lote).filter(Boolean));for(const e of S.emp)if(!e.lote){e.lote=(['fab','eng'].includes(e.id)?CGRANDE:CLIVRE).find(k=>!us.has(k));us.add(e.lote)}return us}
// o que o mapa mostra de perto: a empresa escolhida ou o próximo terreno
function cAlvo(){const e=evento(),u=e?S.evs[0]?.c?.u:ui.tab==='empresas'?ui.aba:'';if(!e&&ui.tab!=='empresas')return null;const us=cLotes(),x=S.emp.find(x=>x.u==u);return x?{k:'e'+x.u,l:CLOTES[x.lote],z:.62}:S.emp.length>2?{k:'todas',l:null,z:0}:{k:'novo'+us.size,l:CLOTES[CLIVRE.find(k=>!us.has(k))],z:.4}}
let cFk='';
function cFoco(){const a=cAlvo(),k=a?a.k:'';if(k===cFk)return;cFk=k;if(!a||!a.l){cpx=null;CZ=1.5;return}const [W,H]=cMed();CZ=Math.min(9,Math.max(1.5,Math.min(320,Math.min(H,W)*a.z)/(a.l.w*cb0)));cpx=W/2-(a.l.B[0]-CVB.x)*cb0*CZ;cpy=H*.52-(a.l.B[1]-a.l.w*.45-CVB.y)*cb0*CZ}
function cPredio(k,l){if(!l.p)return '';const s=cesc_(l),x=l.B[0]-CBASE.x*s,ex=CALT[l.p]||0,y=l.B[1]+3-(CBASE.y+ex)*s,img=`<image href="cid/${l.p}.webp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(CBASE.iw*s).toFixed(1)}" height="${((CBASE.ih+ex)*s).toFixed(1)}"/>`,g=l.f?`<g transform="matrix(-1 0 0 1 ${2*l.B[0]} 0)">${img}</g>`:img;
 const a=l.u?`empv|${l.u}`:l.r?`pred|${l.r}`:l.emp!=null?`pred|${l.emp===S.pr?'casa':l.emp===S.pr+1?'imob':'futuro'}`:'';
 return a?`<g data-a="${a}" style="cursor:pointer">${g}<rect x="${l.B[0]-l.w/2}" y="${ctopo(l)}" width="${l.w}" height="${l.B[1]-ctopo(l)}" fill="transparent"/></g>`:g}
const cRot=(x,y,t,cor='#16766f',fs=19)=>{const w=t.length*fs*.56+26;return `<g transform="translate(${x} ${y})" style="pointer-events:none"><rect x="${-w/2}" y="-17" width="${w}" height="32" rx="10" fill="#fffaf2" stroke="${cor}" stroke-width="3"/><text y="6" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="${fs}" fill="${cor}">${t}</text></g>`};
function cPlaca(l,t1,t2,a){const x=l.B[0],y=l.B[1]-l.w*.36;return `<g data-a="${a}" style="cursor:pointer" transform="translate(${x} ${y})"><ellipse cy="2" rx="12" ry="5" fill="#3b2a20" opacity=".2"/><path d="M0 0V-46" stroke="#3B2A20" stroke-width="4"/><rect x="-50" y="-92" width="100" height="50" rx="10" fill="#fffaf2" stroke="#F28C38" stroke-width="4"/><text y="-71" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="15" fill="#E76F51">${t1}</text><text y="-52" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="14" fill="#3B2A20">${t2}</text></g>`}
// parte parada: chão, prédios e placas (refeita só quando algo muda)
function cidadeSVG(){let lista=[],topo='';cLotes();const al=evento()?S.evs[0]?.c?.u:0;
 for(const [k,l] of Object.entries(CLOTES)){
  if(l.emp!=null){if(l.emp<=S.pr||l.emp===S.pr+1){if(l.emp===S.pr)lista.push({y:l.B[1],g:cPredio(k,l)});else if(l.emp===S.pr+1)lista.push({y:l.B[1]-l.w*.36,g:cPlaca(l,'PONTO',$$(PRED[l.emp].p).replace('\u00a0',' '),'pred|imob')})}
   else lista.push({y:l.B[1]-l.w*.36,g:cPlaca(l,'PONTO','em breve','pred|futuro')});continue}
  if(l.venda){const e=S.emp.find(e=>e.lote===k);if(e){const m={...l,p:CEMP[e.id][0],f:0,u:e.u},av=al===e.u||e.es<45;lista.push({y:l.B[1],g:cPredio(k,m)});topo+=cRot(l.B[0],ctopo(m)-24,(av?'! ':'')+CEMP[e.id][1]+(e.nv>1?' '+'★'.repeat(e.nv-1):''),av?'#cf2f1b':'#0d6675');continue}lista.push({y:l.B[1]-l.w*.36,g:cPlaca(l,'TERRENO','à venda','empv|novo')});continue}
  lista.push({y:l.B[1],g:cPredio(k,l)});if(l.rot)topo+=cRot(l.B[0],ctopo(l)-24,l.rot)}
 const casa=Object.values(CLOTES).find(l=>l.emp===S.pr);if(casa)topo+=cRot(casa.B[0],ctopo(casa)-24,S.nome||'Sua oficina','#fffaf2',18).replace('fill="#fffaf2" stroke="#fffaf2"','fill="#16766f" stroke="#fffaf2"');
 topo+=`<g data-a="pred|praca" style="cursor:pointer"><polygon points="${CPRACA.q.map(p=>p.join(' ')).join(' ')}" fill="transparent"/></g>`+cRot(CPRACA.c[0],CPRACA.c[1]+120,'Praça','#E76F51');
 lista.sort((a,b)=>a.y-b.y);
 return `<div id="cmun"><svg viewBox="${CVB.x} ${CVB.y} ${CVB.w} ${CVB.h}" aria-label="Mapa da cidade com as lojas"><image href="cid/chao.webp" width="2048" height="2048"/><g id="cbase">${lista.map(o=>o.g).join('')}</g><g id="cgente" style="pointer-events:none"></g><g id="ctopo">${topo}</g></svg></div>`}
// gente e marketing na praça, desenhados pelo relógio
function cidadeGente(t){const el=document.getElementById('cgente');if(!el)return;const r=ramoAt(),ev={som:S.mkt.an[r]>S.h,panf:S.mkt.cart[r]>S.h,bal:!!S.mkt.rede[r],fant:S.desc>S.h};let out='',fx='';const ESC=.38,ls=[];
 for(const g of CGENTE){const f=CF_[g.F],per=f.L/(18*g.vel),q=((t/per+g.o)%2+2)%2,u=q<1?q:2-q,dir=q<1?1:-1,x=f.a[0]+(f.b[0]-f.a[0])*u,y=f.a[1]+(f.b[1]-f.a[1])*u;
  ls.push({y,g:CHIBI.desenha({...CHIBI.aleatorio(g.s),e:'neutro',pose:'anda',vira:(f.b[0]-f.a[0])*dir>0?-1:1,t:t+g.o*5,seed:g.s,x,y,esc:ESC})})}
 if(ev.som){const q=((t/30)%1+1)%1,i=Math.floor(q*4),rr=q*4-i,a=CVOLTA[i],b=CVOLTA[(i+1)%4],x=a[0]+(b[0]-a[0])*rr,y=a[1]+(b[1]-a[1])*rr,vira=b[0]>a[0]?-1:1;
  ls.push({y,g:`<g transform="translate(${x} ${y}) scale(${vira*.8} .8)"><ellipse cy="6" rx="62" ry="22" fill="#3b2a20" opacity=".15"/><rect x="-60" y="-34" width="100" height="40" rx="10" fill="#F28C38" stroke="#3B2A20" stroke-width="2.5"/><path d="M-50-34L-40-60H6L20-34Z" fill="#F28C38" stroke="#3B2A20" stroke-width="2.5"/><path d="M-36-38L-30-54H2L10-38Z" fill="#CDEFF7"/><circle cx="-38" cy="6" r="11" fill="#3B2A20"/><circle cx="22" cy="6" r="11" fill="#3B2A20"/><path d="M-28-66L-44-76V-52L-28-62Z" fill="#1F9E95" stroke="#3B2A20" stroke-width="2"/></g>`});
  for(let k=0;k<3;k++){const z=(t*.8+k/3)%1;fx+=`<text x="${x+(k-1)*20}" y="${y-58-z*70}" font-size="${24+z*8}" fill="${['#F28C38','#1F9E95','#E76F51'][k]}" opacity="${1-z}" font-family="Nunito" font-weight="800">♪</text>`}}
 if(ev.fant){const fx_=1090,fy=770;ls.push({y:fy,g:`<g transform="translate(${fx_} ${fy-Math.abs(Math.sin(t*5))*7})">${CHIBI.desenha({...CHIBI.preset('tecnico'),e:'feliz',pose:'vibra',t,seed:2,x:0,y:0,esc:.46})}<g transform="translate(0 -130)"><path d="M0 0V50" stroke="#3B2A20" stroke-width="5"/><rect x="-70" y="-50" width="140" height="58" rx="10" fill="#fffaf2" stroke="#16766f" stroke-width="5"/><text y="-25" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="17" fill="#16766f">CONSERTA</text><text y="-4" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="17" fill="#E76F51">SEM GAMBIARRA</text></g></g>`})}
 if(ev.panf){const px=985,py=800;ls.push({y:py,g:CHIBI.desenha({...CHIBI.preset('tecnica'),e:'feliz',pose:'segura',t,seed:5,x:px,y:py,esc:ESC})});
  for(let k=0;k<5;k++){const z=(t*.5+k/5)%1,X=px+16+z*130,Y=py-48-Math.sin(z*3.14)*70+z*30;fx+=`<rect x="${X}" y="${Y}" width="18" height="13" rx="2" fill="#fffaf2" stroke="#F28C38" stroke-width="2" transform="rotate(${z*360} ${X+9} ${Y+6})"/>`}}
 if(ev.bal)for(let k=0;k<6;k++){const a=k/6*6.28,x=CPRACA.c[0]+Math.cos(a)*120,y=CPRACA.c[1]+Math.sin(a)*68,b=Math.sin(t*2+k)*7;fx+=`<path d="M${x} ${y}Q${x+7} ${y-40} ${x} ${y-80+b}" stroke="#3B2A20" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y-96+b}" rx="16" ry="20" fill="${['#F28C38','#1F9E95','#FFD23F','#E76F51','#2BB5AA','#F6B26B'][k]}" stroke="#3B2A20" stroke-width="2.5"/>`}
 // destaque do prédio escolhido
 const sel=ui.pred&&Object.values(CLOTES).find(l=>l.r===ui.pred||(ui.pred==='casa'&&l.emp===S.pr)||(ui.pred==='imob'&&l.emp===S.pr+1));
 if(sel)fx+=`<ellipse cx="${sel.B[0]}" cy="${sel.B[1]-sel.w*.36}" rx="${sel.w*.62+Math.sin(t*4)*4}" ry="${sel.w*.42+Math.sin(t*4)*3}" fill="none" stroke="#FFD23F" stroke-width="6" stroke-dasharray="14 10" opacity=".9"/>`;
 if(ui.pred==='praca')fx+=`<polygon points="${CPRACA.q.map(p=>p.join(' ')).join(' ')}" fill="#FFD23F" opacity="${.18+Math.sin(t*4)*.08}"/>`;
 ls.sort((a,b)=>a.y-b.y);el.innerHTML=ls.map(o=>o.g).join('')+fx}
// navegar: arrastar, pinça, roda do mouse
let CZ=1.5,cpx=null,cpy=0,cb0=1,cMov=0;
function cMed(){const ce=$('#cena'),W=ce.clientWidth,H=ce.clientHeight;cb0=Math.min(W/CVB.w,H/CVB.h);return [W,H]}
function cPrende(){const m=document.getElementById('cmun');if(!m)return;const [W,H]=cMed(),mw=CVB.w*cb0*CZ,mh=CVB.h*cb0*CZ;
 if(cpx===null){const casa=Object.values(CLOTES).find(l=>l.emp===S.pr)||{B:[1000,880]};cpx=W/2-(casa.B[0]-CVB.x)*cb0*CZ;cpy=H/2-(casa.B[1]-120-CVB.y)*cb0*CZ}
 cpx=mw<=W?(W-mw)/2:Math.min(0,Math.max(W-mw,cpx));cpy=mh<=H?(H-mh)/2:Math.min(0,Math.max(H-mh,cpy));m.style.width=mw+'px';m.style.height=mh+'px';m.style.transform=`translate(${cpx}px,${cpy}px)`}
function cZoom(nz,cx,cy){const [W,H]=cMed();cx??=W/2;cy??=H/2;const mx=(cx-cpx)/CZ,my=(cy-cpy)/CZ;CZ=Math.min(cFk?9:4,Math.max(1,nz));cpx=cx-mx*CZ;cpy=cy-my*CZ;cPrende()}
{const ce=$('#cena'),T=new Map();let ini=null,d0=null;const on=()=>document.body.classList.contains('cid');
 ce.addEventListener('pointerdown',e=>{if(!on()||e.target.closest('button'))return;T.set(e.pointerId,[e.clientX,e.clientY]);if(T.size===1){cMov=0;d0=[e.clientX,e.clientY]}if(T.size===2){const [a,b]=[...T.values()];ini={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:CZ}}});
 ce.addEventListener('pointermove',e=>{if(!on()||!T.has(e.pointerId))return;const [ox,oy]=T.get(e.pointerId);T.set(e.pointerId,[e.clientX,e.clientY]);if(d0&&Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>8)cMov=1;
  if(T.size===1&&cMov){cpx+=e.clientX-ox;cpy+=e.clientY-oy;cPrende()}else if(T.size===2&&ini){const [a,b]=[...T.values()],r=ce.getBoundingClientRect();cMov=1;cZoom(ini.z*Math.hypot(a[0]-b[0],a[1]-b[1])/ini.d,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top)}});
 const fim=e=>{T.delete(e.pointerId);if(T.size<2)ini=null};ce.addEventListener('pointerup',fim);ce.addEventListener('pointercancel',fim);
 ce.addEventListener('click',e=>{if(on()&&cMov){e.stopPropagation();e.preventDefault();cMov=0}},true);
 ce.addEventListener('wheel',e=>{if(!on())return;e.preventDefault();if(e.ctrlKey){const r=ce.getBoundingClientRect();cZoom(CZ*Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top)}else{cpx-=e.deltaX;cpy-=e.deltaY;cPrende()}},{passive:false})}
(function cLoop(now){if(!salaDedo&&document.body.classList.contains('cid')&&!document.hidden&&now-(cLoop.u||0)>110){cLoop.u=now;try{cidadeGente(calmo?0:now/1000)}catch(e){}}requestAnimationFrame(cLoop)})(0);
function cenaCidade(){document.body.classList.add('cid');document.body.classList.toggle('cpr',!!ui.pred||ui.tab==='empresas'||!!evento());$('#cena').classList.add('sl');muda('#fala','');muda('#tags','');muda('#pal','');
 muda('#fundo',cidadeSVG());cFoco();cPrende();$('#cena').style.background='#fdf1dc'}
// painel da cidade: lista de lugares ou a loja escolhida
function pCidade(){const P=ui.pred,vai=k=>`<button class="cd" data-a="pred|${k}"><b>${CPRED[k].n}</b><small>${CPRED[k].d}</small></button>`;
 if(!P)return `<p class="lg">${S.pc?'Com o computador, as compras saem sem sair da oficina.':'Toque num prédio no mapa. Ir até uma loja leva 30 min.'}</p><div class="cdl">${['ferr','dist','mov','agen','banco','praca','esc','fac'].map(vai).join('')}</div>`;
 const vol=`<div class="cdh"><button class="b" data-a="pred|">← Cidade</button><div><b>${CPRED[P]?.n||S.nome}</b><small>${CPRED[P]?.d||''}</small></div></div>`;
 if(P==='ferr')return vol+pLoja({aba:'inst'});if(P==='dist')return vol+pLoja({aba:'estr',so:'dist'});if(P==='mov')return vol+pLoja({aba:'estr',so:'mov'});if(P==='imob')return vol+pLoja({aba:'estr',so:'imob'});
 if(P==='agen')return vol+pLoja({aba:'equipe'});if(P==='praca')return vol+pLoja({aba:'mkt'});if(P==='banco')return vol+pBanco();
 if(P==='esc')return vol+`<div class="cdl">${['Elétrica','Mecânica','Marketing','Gestão','Negociação','Liderança'].map(n=>`<div class="cd f"><b>${n}</b><small>2 noites · até +2 pontos na área</small></div>`).join('')}</div><p class="lg">Os cursos chegam junto com a noite do jogo.</p>`;
 if(P==='fac')return vol+`<div class="cdl"><div class="cd f"><b>Engenharia</b><small>Experiência em todos os aparelhos até o nível 3</small></div><div class="cd f"><b>Administração</b><small>Gestão, negociação, liderança e marketing</small></div></div><p class="lg">Os cursos chegam junto com a noite do jogo.</p>`;
 if(P==='casa')return vol+`<p class="lg">Esta é a sua oficina.</p>${bt('tab|oficina','Voltar para a oficina','','p')}`;
 return vol+`<p class="lg">Lote livre. Quando der para ter mais de uma empresa, ele vai estar à venda aqui.</p>`}
// banco: empréstimo a qualquer hora; respeito alto, juro menor
const bFator=()=>1.35-.25*clamp(S.resp,0,100)/100,bLimite=()=>Math.floor((2000+S.resp*120)*(1+S.pr*.8)/500)*500,bDiv=()=>S.divs.find(d=>d.k===2);
function pBanco(){const d=bDiv(),f=bFator(),lim=bLimite(),j=Math.round((f-1)*100);
 if(d)return `<div class="cdl"><div class="cd f"><b>Empréstimo em dia</b><small>${$$(d.v)} por dia, faltam ${d.d} dias. Total: ${$$(d.v*d.d)}</small></div></div>${bt('quitar','Quitar agora '+$$(d.v*d.d),S.cash<d.v*d.d?'Falta dinheiro':'','p',S.cash<d.v*d.d)}`;
 const vs=[1000,2000,5000,10000,20000,40000].filter(v=>v<=lim);
 return `<p class="lg">Limite: <b>${$$(lim)}</b> · juro total de <b>${j}%</b> em 30 parcelas. Mais respeito, menos juro.</p><div class="cdl">${vs.map(v=>`<button class="cd" data-a="banco|${v}"><b>${$$(v)}</b><small>${$$(Math.round(v*f/30))} por dia, 30 dias</small></button>`).join('')}</div>`}
