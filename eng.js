//ENGINE
const R=Math.random,rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const $$=n=>(n<0?'−':'')+'R$\u00a0'+Math.abs(Math.round(n)).toLocaleString('pt-BR'),pc=x=>Math.round(x*100)+'%',hh=h=>h<1?Math.round(h*60)+' min':(Math.round(h*10)/10+'').replace('.',',')+' h';
const r10=n=>Math.round(n/10)*10;
const TOOLS={
 phillips:{n:'Chave Phillips',p:25,d:'Abre a maioria dos equipamentos'},
 fenda:{n:'Chave de fenda',p:25,d:'Abre carcaças antigas'},
 multimetro:{n:'Multímetro',p:120,d:'Faz as medições elétricas'},
 torx:{n:'Chave Torx',p:40,d:'Abre parafuso de seis pontas'},
 solda:{n:'Estação de solda',p:260,d:'Reparo em placa rápido e sem trilha solta'},
 manometro:{n:'Manômetro',p:320,d:'Leitura de pressão confiável'},
 cuba:{n:'Cuba ultrassônica',p:700,d:'Limpeza em um terço do tempo'},
 manifold:{n:'Manifold de refrigeração',p:650,d:'Diagnóstico de split e freezer'},
 termometro:{n:'Termômetro padrão',p:140,d:'Confere sensor de temperatura'},
 scanner:{n:'Scanner automotivo',p:1100,d:'Lê a injeção da moto'},
 osciloscopio:{n:'Osciloscópio',p:1900,d:'Libera bisturi eletrônico'},
 analisador:{n:'Analisador de segurança elétrica',p:4200,d:'ESE em 30 min. Libera incubadora neonatal'}};
const MARCA={b:{n:'Quebra-Galho',m:1,r:30},c:{n:'Ferro Nobre',m:3,r:120}};
const precoF=(k,m)=>r10(TOOLS[k].p*(TOOLS[k].p<50?{b:1,c:3.2}[m]:{b:1,c:2.2}[m]))||TOOLS[k].p;
// lote de 5 peças do ramo da casa: já pagas, com desconto sobre a compra avulsa
const LOTE=5,EST={orig:{n:'Peças originais',c:.8},par:{n:'Peças paralelas',c:.34}};
const VAGA=[[2,0],[3,400],[4,700],[6,1500],[9,3000]]; // equipamentos na bancada e preço da ampliação
const BASE={eletro:{dif:'Fácil',cx:600,al:90,aut:24,d:'Muito cliente, valor baixo'},ar:{dif:'Média',cx:500,al:190,aut:15,d:'Equilibrado'},med:{dif:'Média',cx:500,al:150,aut:13,d:'Paga melhor, mas há risco sem ESE'},frio:{dif:'Difícil',cx:450,al:370,aut:10,d:'Conserto caro, cliente com pressa'},vei:{dif:'Difícil',cx:450,al:420,aut:9,d:'Paga bem, custo alto, poucos clientes'}};
const NOMEL=['Conserta Tudo','Dr. Parafuso','Última Chance','Voltou a Funcionar','Zero Gambiarra','Oficina do Jeitinho'];
// medição elétrica: [ideal, serve, errada] conforme o alvo e se o circuito está ligado
const MED={carga:{l:['Tensão','Corrente','Resistência'],d:['Resistência','Continuidade','Tensão']},contato:{l:['Tensão','Corrente','Continuidade'],d:['Continuidade','Resistência','Corrente']},cap:{l:['Corrente','Tensão','Capacitância'],d:['Capacitância','Resistência','Corrente']},bat:{l:['Tensão','Resistência','Corrente'],d:['Tensão','Continuidade','Corrente']}};
const ALVO={auto:{plug:'carga',resm:'carga',senm:'carga',plam:'carga'},bike:{bate:'bat'}};
const ERRO={'Resistência':'Medir resistência em circuito energizado não dá leitura e castiga o multímetro.','Continuidade':'Continuidade com o circuito ligado: o bipe enlouqueceu e nada ficou claro.','Corrente':'Corrente em paralelo é quase um curto: faísca e nenhuma leitura.','Tensão':'Sem energia no circuito, a tensão só podia dar zero.','Capacitância':'Capacitor carregado na ponta do multímetro: estalo e nenhuma leitura.'};
const CHAVE={phillips:['phillips','fenda','torx'],torx:['torx','fenda','phillips'],fenda:['fenda','phillips','torx']};
const ALT={ // improviso quando falta o instrumento
 termometro:{n:'no tato',x:2,ri:.03,cf:.55},
 multimetro:{n:'com lâmpada de teste',x:2,ri:.15,cf:.75},manometro:{n:'no ouvido e na espuma',x:2,ri:.04,cf:.6},
 osciloscopio:{n:'só com multímetro',x:3,ri:.05,cf:.6},manifold:{n:'com a mão no cano',x:2,ri:.08,cf:.55},scanner:{n:'contando piscada do painel',x:3,ri:.03,cf:.6}};
// defeito: [id,nome,preço da original,horas,peso,gambiarra,risco da gambiarra,precisa de solda]
// teste: [id,nome,instrumento,horas,precisa abrir,{defeito:resultado},resultado normal]
const EQ={
 foto:{n:'Fotopolimerizador',ram:'med',val:330,chave:'phillips',q:['A resina não endurece mais.','Às vezes acende, às vezes não. Na frente do paciente!'],
  d:[['led','LED queimado',140,1,3,'Reaproveitar LED de sucata',.45,1],['bat','Bateria viciada',110,.5,4,'Dar uma carga de choque na bateria',.6],['botao','Botão de acionamento com defeito',30,.5,5,'Papel-alumínio embaixo do botão',.5],['fio','Cabo rompido por dentro',45,1,3.5,'Emendar e passar fita',.4],['placa','Placa eletrônica com defeito',190,2,1.2,'Ponte de solda na trilha',.5,1],['base','Base carregadora sem tensão',90,.5,3,'Carregar direto no fio, sem base',.5]],
  t:[['liga','Apertar o botão','',.25,0,{led:'Apita. Sem luz.',bat:'Acende e apaga.',base:'Acende e apaga.',botao:'Nada.',placa:'Nada.',fio:'Nada.'},'',.95,1],
   ['cab','Dobrar o cabo','',.25,0,{fio:'Dobrou, piscou.'},'Cabo inteiro.'],
   ['batt','Medir a bateria','multimetro',.25,1,{bat:'Tensão desaba com carga.'},'Bateria boa.'],
   ['ponte','Fazer uma ponte no botão','',.25,1,{botao:'Acendeu forte! É o botão.',placa:'Nem com ponte.'},'Ponte não muda nada.'],
   ['botm','Medir o botão','multimetro',.25,1,{botao:'Contato não fecha.'},'Botão fecha.'],
   ['tens','Medir a tensão no LED','multimetro',.5,1,{led:'Tem tensão, LED apagado.',placa:'Sem tensão no LED.'},'Tensão do LED normal.'],
   ['basm','Medir a base','multimetro',.25,0,{base:'Zero volt na base.'},'Base com tensão.']]},
 ultra:{n:'Ultrassom odontológico',ram:'med',val:430,chave:'torx',q:['Não está tirando mais o tártaro.','Tem alguma coisa errada com a caneta dele.'],
  d:[['ros','Rosca quebrada, não segura o inserto',180,1,4,'Veda-rosca e cola no inserto',.65],['agu','Vedação da água vazando',35,1,3.5,'Passar silicone em volta',.5],['pla','Placa eletrônica queimada',260,1.5,2,'Ponte na trilha queimada',.6,1],['fio','Fio da caneta rompido',120,1,3,'Emendar e passar fita',.5,1],['inv','Fio da caneta invertido',60,1,1.5,'Isolar a caneta com fita',.7,1],['pot','Potência fora de ajuste',90,1,2.5,'Deixar no máximo e torcer',.55],['par','Pressão do ar desregulada',80,.5,3,'Abrir o ar todo',.5],['ane','Anel de ar vazando',25,.75,3,'Veda-rosca no lugar do anel',.5],['vib','Conjunto vibratório gasto',240,1.25,2,'Lixar e remontar',.55]],
  t:[['liga','Ligar e testar na água','',.5,0,{ros:'O inserto dança na ponta.',agu:'Pinga água pelo corpo da caneta.',pla:'Não vibra nada.',fio:'Não vibra nada.',inv:'Vibra, mas formiga na mão: dá choque!',pot:'Vibra, mas sem força.',par:'Vibra, mas sem força.',ane:'Vibra, mas sem força.',vib:'Vibra, mas sem força.'},'',.95,1],
   ['ins','Rosquear a ponta','',.25,0,{ros:'A rosca gira em falso.'},'A ponta firma bem.'],
   ['agua','Abrir a água e olhar','',.25,0,{agu:'A água brota pela emenda da caneta.'},'A água sai só pela ponta.'],
   ['cab','Medir o cabo da caneta','multimetro',.5,0,{fio:'A continuidade some quando o cabo dobra.',inv:'Fuga: o fio vivo encosta no corpo da caneta.'},'O cabo está inteiro e sem fuga.'],
   ['prea','Medir a pressão do ar','manometro',.5,0,{par:'Chega só metade da pressão de trabalho.',ane:'A pressão é boa parada, mas cai ao ligar.'},'A pressão do ar está certa.'],
   ['vibm','Abrir a caneta','',.5,0,{vib:'O conjunto vibratório está gasto e folgado.'},'O conjunto vibratório está justo.'],
   ['anem','Procurar vazamento de ar','',.25,1,{ane:'O anel está cortado e sopra ar.'},'Nenhum sopro fora do lugar.'],
   ['plam','Medir a saída da placa','multimetro',.25,1,{pla:'Entra energia na placa e não sai nada.'},'A placa manda sinal para a caneta.'],
   ['pots','Conferir o ajuste de potência','multimetro',.25,1,{pot:'O ajuste saiu da marca de fábrica.'},'O ajuste está na marca.']]},
 auto:{n:'Autoclave 12 L',ram:'med',val:560,chave:'phillips',q:['Liga, mas não termina o ciclo.','Fico horas esperando e ela dá erro.'],
  d:[['res','Resistência aberta',210,2,3,'Emendar a resistência',.7],['gua','Guarnição ressecada',80,.5,4,'Virar a borracha do avesso',.5],['val','Válvula solenoide travada',170,1.5,3,'Lavar e bater até destravar',.4],['pre','Pressostato com contato aberto',160,1,3,'Fazer ponte no pressostato',.6],['sen','Sensor de temperatura queimado',120,1,3,'Resistor no lugar do sensor',.7],['des','Sensor descalibrado',120,1,3,'Compensar o erro no ajuste',.45],['pla','Relé da placa queimado',240,1.5,2.5,'Ponte no contato do relé',.6,1]],
  t:[['plug','Medir pelo plugue','multimetro',.25,0,{res:'Circuito aberto: nada passa pela resistência.'},'A resistência fecha o circuito.',.7],
   ['visual','Passar o dedo na borracha',0,.25,0,{gua:'Achou um trecho duro e rachado na borracha.'},'A borracha está macia na volta toda.'],
   ['pres','Medir a pressão','manometro',.5,0,{gua:'Não sobe e assobia pela porta.',val:'Sobe até a metade e desce sozinha.',sen:'Para numa pressão errada.',des:'Para numa pressão errada.'},'A pressão se comporta bem.',.8,1],
   ['ciclo','Rodar um ciclo','',1,0,{res:'Nem esquenta. Pressão zero.',pre:'Nem esquenta. Pressão zero.',pla:'Nem esquenta. Pressão zero.',gua:'Esquenta, vaza pela porta e a pressão não sobe.',val:'Sobe até a metade, desce sozinha e o material queima.',sen:'Esteriliza com pressão e temperatura erradas.',des:'Esteriliza com pressão e temperatura erradas.'},'',.9,1],
   ['resm','Medir a resistência','multimetro',.25,1,{res:'Resistência aberta.'},'A resistência está com o valor certo.'],
   
   ['prem','Testar o pressostato com ar','manometro',.5,1,{pre:'O contato não fecha: não manda ligar a resistência.'},'Abre e fecha na pressão certa.'],
   ['senm','Medir o sensor','multimetro',.25,1,{sen:'Sensor aberto: queimou.'},'O sensor responde.'],
   ['sent','Conferir o sensor com termômetro','termometro',.5,1,{des:'O sensor marca 9 °C a mais.'},'O sensor confere com o termômetro.'],
   ['plam','Medir a saída da placa','multimetro',.25,1,{pla:'O relé não solta tensão para a resistência.'},'A placa comanda a resistência.'],
   ['desm','Desmontar a válvula','',.75,1,{val:'A mola está presa em calcário.'},'A válvula está limpa.']]},
 bist:{n:'Bisturi eletrônico',ram:'med',val:1500,chave:'torx',req:'osciloscopio',crit:1,q:['Parou no meio de um procedimento!','Uma hora corta, outra hora não.'],
  d:[['con','Mau contato no conector do cabo',45,.5,6,'Enrolar fita no conector',.5],['cab','Cabo da placa neutra partido',240,.5,3,'Emendar o cabo',.5],['tra','Transistor de saída em fuga',380,2,2,'Usar transistor parecido',.55,1],['pla','Placa eletrônica com defeito',520,2,1.5,'Ponte na placa',.6,1],['pot','Potenciômetro gasto',70,1,3,'Girar com força até passar',.5,1],['trf','Transformador de alta tensão aberto',460,2,1.5,'Enrolar o fio na mão',.7,1]],
  t:[['liga','Ligar e testar o corte','',.5,0,{con:'O alarme dispara e não deixa cortar.',cab:'O alarme dispara e não deixa cortar.',pla:'O alarme dispara e não deixa cortar.',tra:'Corta fraco, e a potência oscila.',pot:'Corta fraco, e a potência oscila.',trf:'Liga normal, mas não corta nada.'},'',.95,1],
   ['conm','Mexer no conector medindo','multimetro',.25,0,{con:'O contato vai e volta: é o conector!'},'O conector está firme.'],
   ['cabm','Dobrar o cabo da placa medindo','multimetro',.25,0,{cab:'Um trecho do cabo não tem continuidade.'},'O cabo está inteiro.'],
   ['onda','Ver a onda de saída','osciloscopio',.5,0,{tra:'A onda está achatada de um lado.',trf:'Não sai onda nenhuma.',pot:'A onda cresce e encolhe aos saltos.'},'A onda está limpa.',.95,1],
   ['plam','Medir o comando da placa','multimetro',.5,1,{pla:'A placa bloqueia a saída sem motivo.'},'A placa libera a saída.'],
   ['potm','Medir o potenciômetro','multimetro',.25,1,{pot:'A leitura pula quando gira.'},'A leitura sobe lisa.'],
   ['trfm','Medir o transformador','multimetro',.5,1,{trf:'O enrolamento está aberto.'},'O enrolamento está inteiro.'],
   ['tram','Medir o transistor','multimetro',.25,1,{tra:'O transistor está em fuga.'},'O transistor está bom.']]},
 incu:{n:'Incubadora neonatal',ram:'med',val:2400,chave:'phillips',req:'analisador',crit:1,q:['A temperatura não para quieta.','O alarme dispara toda madrugada.'],
  d:[['por','Porta quebrada, vaza ar quente',150,1,5,'Fita em volta da porta',.6],['res','Resistência aberta',220,1.5,3,'Emendar a resistência',.7],['ven','Ventilador travado',260,1,3,'Óleo no eixo',.45],['ter','Termostato fora do ponto',140,1,3.5,'Girar até parecer certo',.6],['sen','Sensor de temperatura com erro',380,1,3,'Colar o sensor no lugar',.6],['pla','Placa eletrônica com defeito',620,2,1.5,'Ponte no relé da placa',.6,1]],
  t:[['liga','Ligar e acompanhar a temperatura','',1,0,{por:'Não segura a temperatura.',ter:'Não segura a temperatura.',sen:'Não segura a temperatura.',res:'Não esquenta.',pla:'Não esquenta.',ven:'Esquenta só de um lado.'},'',.95,1],
   ['mao','Passar a mão em volta da porta','',.25,0,{por:'Sai ar quente pela fresta da porta!'},'A porta veda bem.'],
   ['tmp','Comparar com o termômetro','termometro',.5,0,{sen:'O painel marca 1,4 °C a mais.',ter:'Só desliga 2 °C depois do ajuste.'},'A marcação confere com o termômetro.'],
   ['resm','Medir a resistência','multimetro',.25,1,{res:'Resistência aberta.'},'A resistência está com o valor certo.'],
   ['venm','Girar a hélice com a mão','',.25,1,{ven:'O eixo está duro.'},'Gira solta.'],
   ['term','Medir o termostato','multimetro',.25,1,{ter:'O contato abre na temperatura errada.'},'O termostato abre na hora certa.'],
   ['senm','Medir o sensor','multimetro',.25,1,{sen:'O valor não bate com a tabela.'},'O valor do sensor bate com a tabela.'],
   ['plam','Medir a saída da placa','multimetro',.25,1,{pla:'A placa não libera a resistência.'},'A placa comanda a resistência.']]},
 cafe:{n:'Cafeteira expresso',ram:'eletro',val:270,chave:'torx',q:['Não sai café direito.','Cada dia sai menos café.'],q2:['Sei que não é sua área, mas… não sai café!','Se você arruma autoclave, arruma cafeteira, né?'],
  d:[['calc','Calcário no circuito',25,1,5,'Vinagre e reza',.35],['bomba','Bomba fraca',95,1,2.5,'Pancadinha na bomba',.65],['term','Termostato aberto',40,1,3,'Reaproveitar termostato de sucata',.5],['anel','Anel de vedação gasto',15,.5,3,'Veda-rosca no lugar do anel',.45],['agu','Agulha da cápsula entupida',15,.5,3,'Clipe de papel na agulha',.4]],
  t:[['liga','Passar um café','',.25,0,{calc:'Faz força e sai só um pingo.',bomba:'Faz força e sai só um pingo.',agu:'Faz força e sai só um pingo.',term:'Sai bastante, mas sai frio.',anel:'Metade do café escorre pela lateral.'},'',.95,1],
   ['bico','Olhar o bico de perto','',.25,0,{anel:'O anel está ressecado e rachado.',agu:'A agulha está cheia de pó de café.'},'O bico está limpo e inteiro.'],
   ['mang','Soltar o cano da água','',.25,1,{calc:'O cano está fechado de calcário.'},'O cano está livre.'],
   ['ouv','Sentir a bomba trabalhar','',.25,1,{bomba:'Ela mal treme.'},'A bomba treme forte.'],
   ['termm','Medir o termostato','multimetro',.25,1,{term:'Sem continuidade: abriu.'},'O termostato está bom.']]},
 fryer:{n:'Fritadeira sem óleo',ram:'eletro',val:250,chave:'phillips',q:['Parou no meio do frango.','Estava boa ontem. Hoje, nada.'],
  d:[['res','Resistência queimada',70,1,3,'Emendar a resistência',.65],['fus','Fusível térmico aberto',18,.5,3.5,'Ponte no fusível',.6],['micro','Microchave da gaveta',20,.5,5,'Travar a chave com palito',.5],['motor','Motor da ventoinha travado',85,1,2,'Óleo de máquina de costura',.4],['tim','Timer travado',30,.5,2.5,'Girar com alicate',.5],['pla','Placa do painel queimada',110,1,1.5,'Ponte na placa',.55,1]],
  t:[['liga','Ligar e esperar esquentar','',.25,0,{res:'Ventila, mas não esquenta.',motor:'Esquenta, mas não ventila.',fus:'Não dá sinal de vida.',micro:'Não dá sinal de vida.',tim:'Não dá sinal de vida.',pla:'Não dá sinal de vida.'},'',.95,1],
   ['gav','Encaixar a gaveta','',.25,0,{micro:'A gaveta entra e não faz o clique.'},'A gaveta encaixa e faz o clique.'],
   ['girar','Girar a ventoinha com a mão','',.25,1,{motor:'O eixo está duro.'},'Gira solta.'],
   ['resm','Medir a resistência','multimetro',.25,1,{res:'Resistência aberta.'},'A resistência está com o valor certo.'],
   ['fusm','Medir o fusível térmico','multimetro',.25,1,{fus:'Sem continuidade: abriu.'},'O fusível está inteiro.'],
   ['timm','Medir o timer','multimetro',.25,1,{tim:'Gira e o contato não fecha.'},'O timer fecha contato.'],
   ['plam','Medir a placa do painel','multimetro',.25,1,{pla:'Entra energia e não sai nada.'},'A placa comanda tudo certo.']]},
 moto:{n:'Moto 160',ram:'vei',val:780,chave:'phillips',q:['Morre no semáforo.','Está falhando, e eu trabalho com ela.'],
  d:[['vela','Vela encharcada',35,.5,5,'Secar e lixar a vela',.45],['carb','Carburador sujo',60,1.5,4,'Gasolina com sabão no giclê',.5],['boia','Boia do carburador travada',45,1,2.5,'Batidinha na cuba',.55],['bico','Bico injetor sujo',120,1.5,3,'Aditivo no tanque',.5],['bomba','Bomba de combustível fraca',260,1,2,'Bateria extra na bomba',.6],['sonda','Sonda lambda',280,1,2,'Simulador de sonda',.5],['bobina','Bobina falhando a quente',190,1,3,'Isolar com fita',.6]],
  t:[['liga','Dar a partida','',.25,0,{vela:'Tosse, pega mal e morre.',carb:'Tosse, pega mal e morre.',boia:'Pega mal e pinga gasolina.',bico:'Tosse, pega mal e morre.',bomba:'Tosse, pega mal e morre.',sonda:'Pega, mas a luz do painel acende.',bobina:'Pega bem, falha depois de um tempo.'},'',.95],
   ['visual','Tirar e olhar a vela','',.5,0,{vela:'Preta e molhada.'},'Cor de tijolo, perfeita.'],
   ['rodar','Dar uma volta de meia hora','',.5,0,{bobina:'Falha só depois de quente.'},'O sintoma não depende do calor.'],
   ['scan','Ler a injeção','scanner',.5,0,{sonda:'Código de sonda lambda.',bico:'Correção de combustível no limite.',bomba:'Pressão de combustível baixa.'},'Nenhum código gravado.'],
   ['carbv','Abrir a cuba do carburador','',.5,1,{carb:'Os giclês estão entupidos.',boia:'A boia está presa no fundo.'},'Cuba limpa e boia solta.'],
   ['bicov','Ver o leque do bico','',.25,1,{bico:'Sai um jato torto, não um leque.'},'Leque bonito.'],
   ['bobm','Medir a bobina','multimetro',.25,1,{bobina:'O secundário varia com o calor.'},'A bobina está boa.']]},
 bike:{n:'Bicicleta elétrica',ram:'vei',val:520,chave:'torx',q:['Acelera e corta.','Perdeu a força de repente.'],
  d:[['bat','Bateria com célula ruim',390,1,3,'Isolar a célula ruim',.6],['hall','Sensor do motor',110,1.5,3,'Ligar sem sensor',.45],['acel','Acelerador gasto',60,.5,3,'Mola de caneta no acelerador',.4],['freio','Chave do freio presa',30,.5,5,'Desligar o corte do freio',.55],['ctrl','Controlador queimado',220,1,2,'Ponte no controlador',.6,1]],
  t:[['liga','Acelerar no cavalete','',.25,0,{bat:'Acelera e corta.',freio:'Acelera e corta.',acel:'Só responde num pedacinho do curso.',hall:'Dá trancos.',ctrl:'Nem liga o motor.'},'',.95],
   ['visual','Apertar e soltar o freio','',.25,0,{freio:'O manete não volta até o fim.'},'O manete volta certinho.'],
   ['roda','Girar a roda com a mão','',.25,0,{hall:'O motor dá trancos.'},'A roda gira lisa.'],
   ['bate','Medir a bateria','multimetro',.5,0,{bat:'Cai dez volts quando acelera.'},'A bateria segura a carga.'],
   ['acem','Medir o acelerador','multimetro',.25,1,{acel:'O sinal falha no meio do curso.'},'O sinal sobe liso.'],
   ['ctm','Medir o controlador','multimetro',.25,1,{ctrl:'Entra energia e não sai nada.'},'O controlador comanda o motor.']]},
 split:{n:'Ar-condicionado split',ram:'ar',val:420,chave:'phillips',q:['Só ventila.','Liga, mas não gela nada.'],
  d:[['gas','Vazamento de gás',190,2,3,'Só completar o gás',.75],['filtro','Serpentina imunda',30,1.5,4,'Jato de água rápido',.35],['cap','Capacitor do compressor',45,.5,4,'Reaproveitar capacitor de sucata',.4],['placa','Placa eletrônica',320,1,2,'Ponte no relé',.55,1],['inv','Módulo inverter queimado',520,1.5,2,'Ponte no módulo',.6,1],['sen','Sensor de temperatura',60,.5,3,'Resistor no lugar do sensor',.5]],
  t:[['liga','Ligar pelo controle','',.5,0,{gas:'Ventila, mas o ar sai quase morno.',filtro:'Ventila, mas o ar sai quase morno.',cap:'Ventila, mas o ar sai quase morno.',placa:'Ventila, mas o ar sai quase morno.',inv:'Pisca um código de erro e desliga.',sen:'Gela, mas desliga antes da hora.'},'',.95,1],
   ['visual','Levantar a grade e olhar','',.25,0,{filtro:'A serpentina está coberta de pó.'},'A serpentina está limpa.'],
   ['cond','Escutar a condensadora','',.25,0,{cap:'Zumbe e não parte.',placa:'Nem recebe comando.',inv:'Nem recebe comando.'},'O compressor parte.',.95,1],
   ['pres','Medir a pressão','manifold',.5,0,{gas:'Pressão baixa.',filtro:'Pressão um pouco baixa.'},'Pressão normal.',.95,1],
   ['espuma','Passar espuma nas porcas','',.25,0,{gas:'Faz bolhinha numa porca: vazamento!'},'Nenhuma bolha.'],
   ['capm','Medir o capacitor','multimetro',.25,1,{cap:'Perdeu a capacitância.'},'O capacitor está bom.'],
   ['plam','Medir a placa','multimetro',.25,1,{placa:'O relé da placa não fecha.'},'A placa manda o comando.'],
   ['invm','Medir o módulo inverter','multimetro',.25,1,{inv:'O módulo está em curto.'},'O módulo está bom.'],
   ['senm','Medir o sensor','multimetro',.25,1,{sen:'O valor não bate com a tabela.'},'O sensor bate com a tabela.']]},
 freezer:{n:'Freezer comercial',ram:'frio',val:640,chave:'fenda',q:['Tenho 200 kg de carne aí dentro!','Parou de gelar de ontem para hoje.'],
  d:[['gas','Microvazamento',260,2.5,3,'Tapa-fuga e mais gás',.6],['rele','Relé de partida',60,.5,5,'Partida direta no fio',.55],['deg','Resistência de degelo',110,1,3,'Degelar no secador',.75],['comp','Compressor queimado',900,3,1.5,'Compressor de ferro-velho',.45],['term','Termostato aberto',70,.5,3,'Ponte no termostato',.6]],
  t:[['liga','Ligar e ouvir','',.25,0,{rele:'Clica, clica e não parte.',comp:'Clica, clica e não parte.',gas:'Funciona sem parar e não gela.',deg:'Gela num canto, derrete no outro.',term:'Nem tenta ligar.'},'',.95,1],
   ['visual','Abrir a tampa e olhar','',.25,0,{deg:'Há um bloco de gelo no fundo.'},'Sem gelo acumulado.'],
   ['pres','Medir as pressões','manifold',.5,0,{gas:'Baixa e alta caindo juntas.'},'As pressões estão normais.',.95,1],
   ['relem','Medir o relé','multimetro',.25,1,{rele:'O relé não fecha.'},'O relé está bom.'],
   ['compm','Medir o compressor','multimetro',.25,1,{comp:'Bobina aberta.'},'As bobinas estão boas.'],
   ['termm','Medir o termostato','multimetro',.25,1,{term:'Sem continuidade: abriu.'},'O termostato fecha.']]},
 jan:{n:'Ar de janela',ram:'ar',val:340,chave:'phillips',q:['Faz um barulhão e não gela.','Desarma o disjuntor.'],
  d:[['cap','Capacitor fraco',40,.5,5,'Capacitor de ventilador velho',.45],['comp','Compressor em curto',480,2.5,1.5,'Compressor de ferro-velho',.5],['term','Termostato travado',70,1,3,'Deixar sempre ligado',.4],['helice','Hélice torta',55,1,3,'Chumbinho na pá',.35],['sujo','Filtro e serpentina sujos',20,1,3,'Bater o filtro na parede',.4]],
  t:[['liga','Ligar','',.25,0,{cap:'Zumbe, e o disjuntor cai.',comp:'Zumbe, e o disjuntor cai.',term:'Ventila, mas o compressor nunca liga.',helice:'Gela, mas faz um barulhão.',sujo:'Gela pouco, sai pouco ar.'},'',.95,1],
   ['visual','Tirar a frente e olhar o filtro','',.25,0,{sujo:'O filtro parece um tapete.'},'O filtro está limpo.'],
   ['gira','Girar o termostato','',.25,0,{term:'Não faz o clique em posição nenhuma.'},'O termostato clica.'],
   ['capm','Medir o capacitor','multimetro',.25,1,{cap:'Está com metade do valor.'},'O capacitor está bom.'],
   ['compm','Medir o compressor','multimetro',.25,1,{comp:'Enrolamento em curto com a carcaça.'},'Os enrolamentos estão bons.'],
   ['helm','Girar a hélice com a mão','',.25,1,{helice:'A pá está torta e raspa.'},'A hélice gira reta.']]},
 gela:{n:'Geladeira',ram:'frio',val:470,chave:'phillips',q:['O leite azeda em um dia.','Não para de ligar.'],
  d:[['borr','Borracha da porta vencida',90,1,5,'Vaselina e secador na borracha',.4],['gas','Vazamento de gás',220,2.5,2,'Só completar o gás',.7],['term','Termostato defeituoso',75,1,3,'Temporizador de tomada',.5],['rele','Relé de partida',50,.5,3,'Partida direta no fio',.6],['vent','Ventilador interno parado',130,1,3,'Óleo no eixo',.45],['pla','Placa inverter',380,1,2,'Ponte na placa',.6,1],['sen','Sensor de temperatura',55,.5,3,'Resistor no lugar do sensor',.5]],
  t:[['liga','Ligar e esperar gelar','',.5,0,{borr:'Gela pouco e não para de ligar.',gas:'Gela pouco e não para de ligar.',term:'Nem liga o motor.',rele:'Estala e o motor não parte.',vent:'O congelador gela, embaixo não.',pla:'Nem liga o motor.',sen:'Congela até a alface.'},'',.95,1],
   ['folha','Prender uma folha na porta','',.25,0,{borr:'A folha sai sem resistência.'},'A porta prende bem.'],
   ['ouvir','Abrir o congelador e ouvir','',.25,0,{vent:'Silêncio total no congelador.'},'O ventilador gira.',.95,1],
   ['pres','Medir a pressão','manifold',.5,0,{gas:'Pressão baixa.'},'Pressão normal.',.95,1],
   ['venm','Girar a hélice do ventilador','',.25,1,{vent:'O eixo está duro.'},'Gira solta.'],
   ['termm','Medir o termostato','multimetro',.25,1,{term:'Não abre nem fecha.'},'O termostato comuta.'],
   ['relem','Medir o relé','multimetro',.25,1,{rele:'O relé não fecha.'},'O relé está bom.'],
   ['plam','Medir a placa','multimetro',.25,1,{pla:'Entra energia e não sai nada.'},'A placa comanda o motor.'],
   ['senm','Medir o sensor','multimetro',.25,1,{sen:'O valor não bate com a tabela.'},'O sensor bate com a tabela.']]},
};
const D=(e,i)=>EQ[e].d.find(x=>x[0]===i),T=(e,i)=>EQ[e].t.find(x=>x[0]===i),res=(t,d)=>t[5][d]||t[6];
// tipo define quantas exigências e a chance base de aceitar cada orçamento
const TIPO=[{n:'Parceiro',q:1,a:{b:.92,p:.86,c:.68},d:'Traz serviço sempre e aceita orçamento maior',cor:'#0d6675'},{n:'Neutro',q:2,a:{b:.84,p:.64,c:.34},d:'Pode voltar ou não',cor:'#3d9bd1'},{n:'Problemático',q:3,a:{b:.84,p:.64,c:.34},d:'Exige tudo, mas satisfeito traz gente nova',cor:'#cf2f1b'}];
const EXI={custo:'Custo',prazo:'Prazo',qual:'Qualidade'};
const URG=[{n:'Sem pressa',pz:[20,30],tol:1},{n:'Prazo normal',pz:[13,19],tol:1},{n:'Urgente',pz:[7,11],tol:1.12}];
const ORC={b:{n:'Barato',m:.8},p:{n:'Padrão',m:1},c:{n:'Acima da média',m:1.3}};
const NF='Maria,Ivone,Célia,Bianca,Lurdes,Sônia,Paula,Jurema,Aline,Teresa,Kelly,Rosa,Yumi,Neide,Camila,Dalva,Bruna,Odete,Raíssa,Marta,Cida,Ester,Lia,Nair,Olga,Pilar,Rute,Talita,Vera,Zilda'.split(','),NM='Osvaldo,Renan,Tião,Heitor,Nivaldo,Marcos,Jorge,Kenji,Davi,Raul,Beto,Ciro,Edson,Igor,Laerte,Otávio,Wesley,Caio,Nando,Zeca,Abel,Dirceu,Elias,Fábio,Gil,Hugo,Ivo,Lauro,Samir,Túlio'.split(',');
// tamanho do prédio: clientes na região, teto de bancada (índice de VAGA) e de equipe, e aluguel
const REG=[10,20,40],PRED=[{n:'Garagem',p:0,vg:1,eq:1,al:1},{n:'Loja de rua',p:3500,vg:2,eq:3,al:1.8},{n:'Galpão',p:15000,vg:4,eq:5,al:3.2}];
const RAMO={med:'equipamentos médicos',eletro:'eletrodomésticos',ar:'ar-condicionado',frio:'refrigeração',vei:'veículos'};
const EMP=[{id:'med',n:'Equipamentos médicos',p:10000,l:350,cor:'#2f9e8f'},{id:'eletro',n:'Eletrodomésticos',p:6000,l:210,cor:'#e2583e'},{id:'ar',n:'Ar-condicionado',p:15000,l:520,cor:'#3d9bd1'},{id:'frio',n:'Refrigeração',p:38000,l:1350,cor:'#0d6675'},{id:'vei',n:'Oficina de veículos',p:90000,l:3200,cor:'#7a4b2a'},{id:'eng',n:'Engenharia clínica',p:240000,l:8800,cor:'#e9e4d6'},{id:'fab',n:'Fábrica de equipamentos',p:700000,l:27000,cor:'#8c8573'}];
const EB=i=>EMP.find(e=>e.id===i);
const POL={orig:{n:'Só original',m:.82,ev:.5,rs:.12,d:'Lucro 18% menor, metade dos problemas'},par:{n:'Paralela',m:1,ev:1,rs:0,d:'Equilíbrio'},gam:{n:'Gambiarra',m:1.4,ev:2.3,rs:-1.1,d:'Lucro 40% maior, queima Respeito'}};
const PECA={orig:{n:'Peça original',c:1,f:.05},par:{n:'Peça paralela',c:.42,f:.18},gam:{n:'Gambiarra',c:.04}};
const pecasDe=()=>['orig','par','gam'],peca_=pe=>pe==='orig'||pe==='par';
// preço do lote pela média das peças do ramo; peça do estoque só serve nesse ramo
const precoL=k=>{const q=Object.values(EQ).filter(q=>q.ram===S.base&&!q.req).flatMap(q=>q.d);return r10(q.reduce((a,d)=>a+d[2]*d[4],0)/q.reduce((a,d)=>a+d[4],0)*LOTE*EST[k].c*(S.eu===3?.9:1))};
const noEst=(j,pe)=>peca_(pe)&&EQ[j.eq].ram===S.base&&S.est[pe]>=(j.dois?2:1);
let S;
// desmontagem: passos na ordem, peças com seus testes e achados do álbum
// médio: par de defeitos que se confundem. complexo: [efeito, causa raiz, pista no teste final]
const PARES={foto:['botao placa','led placa','bat botao','fio botao'],ultra:['pla fio','ros agu','inv agu','pot pla','par vib','ane par','vib ane'],auto:['res pre','res pla','gua val','pre pla','des sen'],bist:['con cab','con pla','tra pot','trf tra','pla cab'],incu:['por res','por ter','por sen','res pla','ven res','pla sen'],cafe:['calc bomba','agu calc','anel term','term calc','agu bomba'],fryer:['micro fus','tim micro','pla micro','motor res','tim fus','pla fus'],split:['cap placa','gas filtro','filtro cap','inv sen','gas sen'],jan:['cap comp','term cap','sujo helice','comp helice'],freezer:['gas comp','deg gas','rele comp','term rele'],gela:['borr gas','term rele','vent borr','pla sen','borr sen'],moto:['vela bobina','carb boia','bico sonda','bomba bico','vela carb'],bike:['bat acel','hall freio','ctrl bat','freio bat']};
// dois modelos por dentro, mesma cara por fora: p = pressostato, s = sensor
const DM={p:['res','gua','val','pre','des'],s:['res','gua','val','sen','des','pla'],e:['ros','agu','pla','fio','inv','pot'],n:['ros','agu','par','ane','vib'],b:['led','bat','botao','placa','base'],f:['led','fio','botao','placa'],m:['con','cab','tra','pla'],t:['con','cab','tra','pot','trf'],a:['por','res','ven','ter'],d:['por','res','ven','sen','pla'],v:['calc','bomba','term','anel'],k:['calc','bomba','term','agu'],g:['res','fus','micro','motor','tim'],i:['res','fus','micro','motor','pla'],c:['gas','filtro','cap','placa'],w:['gas','filtro','inv','sen'],j:['cap','comp','term','helice','sujo'],z:['gas','rele','deg','comp','term'],h:['borr','gas','term','rele','vent'],q:['borr','gas','vent','pla','sen'],u:['vela','carb','boia','bobina'],x:['vela','bico','bomba','sonda','bobina'],o:['bat','hall','acel','freio','ctrl']},TM={auto:{prem:'p',senm:'s',plam:'s'},ultra:{cab:'e',plam:'e',pots:'e',prea:'n',anem:'n',vibm:'n'},foto:{cab:'f',batt:'b',basm:'b'},bist:{plam:'m',potm:'t',trfm:'t'},incu:{term:'a',senm:'d',plam:'d'},cafe:{},fryer:{timm:'g',plam:'i'},split:{capm:'c',plam:'c',invm:'w',senm:'w'},jan:{},freezer:{},gela:{termm:'h',relem:'h',plam:'q',senm:'q'},moto:{scan:'x',carbv:'u',bicov:'x'},bike:{}},LOOK=[['#cf2f1b',1],['#3d9bd1',1],['#d4537e',.92],['#e79a1d',.92],['#3f8f4f',1],['#1d1b17',.92]];
const MODN={p:'Esta é de pressostato.',s:'Esta é de sensor.',e:'Este é piezo, eletrônico.',n:'Este é cavitador, movido a ar.',m:'Este é microprocessado.',t:'Este é transistorizado.',a:'Esta é analógica.',d:'Esta é microprocessada.',b:'Este é a bateria.',f:'Este é com fio.',v:'Esta é manual.',k:'Esta é de cápsula.',g:'Esta é de botão.',i:'Esta é digital.',c:'Este é convencional.',w:'Este é inverter.',h:'Esta é convencional.',q:'Esta é inverter.',j:'',z:'',u:'Esta é carburada.',x:'Esta é injetada.',o:''};
// o que se ouve ao ligar pode entregar o modelo
const SOM={u:' Precisou do afogador: é carburada.',x:' A bomba zumbiu antes da partida: é injeção.',c:' O compressor partiu de uma vez: é convencional.',w:' O compressor subiu devagarinho: é inverter.',h:' O motor partiu num tranco: é convencional.',q:' O motor subiu devagarinho: é inverter.',e:' Nenhum sopro: é eletrônico.',n:' Ouviu o sopro do ar.',m:' O painel fez um autoteste.',t:' Nenhum autoteste no painel.',a:' Ouviu o clique do termostato.',d:' Nenhum clique: é eletrônica.'};
const NAOTEM={capm:'Inverter não tem capacitor de partida.',relem:'Inverter não tem relé de partida.',termm:'Inverter não tem termostato: quem manda é a placa.',plam:'Esta não tem placa: é tudo no termostato.',invm:'Este não tem módulo inverter.',senm:'Este não tem sensor: é tudo no termostato.',cab:'Não tem fio aí dentro, só mangueira.',prea:'Não tem ar nenhum nessa linha.',vibm:'Dentro tem pastilhas de cerâmica: vibra por eletricidade.'};
// defeitos que mexem no ajuste: depois da peça, calibrar antes de entregar
const CAL={auto:['pre','des'],ultra:['inv','pot','par'],bist:['tra','pot'],incu:['ter','sen']};
const temCal=e=>!!CAL[e],pedeCal=j=>temCal(j.eq)&&!j.ex.calib&&(j.cal0||j.esc===j.def&&(CAL[j.eq].includes(j.def)||CAL[j.eq].includes(j.dois)));
// aparências: [cor, painel digital, escala]; o modelo por trás é sorteado por partida
const LKS={ultra:[['#cf2f1b',0],['#3d9bd1',1],['#3f8f4f',1],['#e79a1d',0]],bist:[['#6d4fa3',1],['#0d6675',0],['#cf2f1b',0],['#3d9bd1',1]],incu:[['#3d9bd1',0],['#d4537e',1],['#3f8f4f',0],['#e79a1d',1]],foto:[['#0d6675',0],['#6d4fa3',1],['#cf2f1b',0],['#3d9bd1',1]],cafe:[['#cf2f1b',0],['#0d6675',0],['#4a463d',1],['#d4537e',1]],fryer:[['#34312b',0],['#8f1f12',0],['#34312b',1],['#0d4f63',1]],split:[['#3d9bd1',0],['#8c9aa0',1],['#3d9bd1',1],['#d4537e',0]],jan:[['#8c9aa0',0],['#c9b48a',0],['#8c9aa0',1],['#c9b48a',1]],freezer:[['#3d9bd1',0],['#cf2f1b',0],['#3d9bd1',1],['#cf2f1b',1]],gela:[['#8c9aa0',0],['#cf2f1b',1],['#3d9bd1',0],['#8c9aa0',1]],moto:[['#cf2f1b',0],['#1d1b17',0],['#3d9bd1',1],['#e79a1d',1]],bike:[['#3f8f4f',0],['#e79a1d',0],['#3d9bd1',0],['#d4537e',0]]};
const ONE={jan:'j',freezer:'z',bike:'o'},VIS={foto:['b','f'],cafe:['v','k'],fryer:['g','i']}; // o modelo se vê por fora
const modDe=(e,l)=>e==='auto'?S.look[l]:ONE[e]||(VIS[e]?VIS[e][l>>1]:S.lk[e][l]);
// em que pé o aparelho chega: o fotopolimerizador a bateria não tem tomada
const prep=j=>{if((j.eq==='moto'||j.eq==='bike')&&!j.dz)j.er={},j.dz={plug:1};if(VIS[j.eq]||ONE[j.eq]){j.tipo=1;j.hip=j.hip.filter(d=>serve(j,d));if(j.mod==='b'||j.eq==='moto'||j.eq==='bike'){j.er={};j.dz={plug:1}}}};
const serve=(j,d)=>!j.mod||DM[j.mod].includes(d),raizDe=j=>j.mod?{p:['res','val','a água baixa rápido demais e sai vapor cedo.'],s:['res','val','a água baixa rápido demais e sai vapor cedo.'],e:['inv','agu','a caneta continua úmida por dentro. Água conduz.'],n:['vib','par','o ar entra forte demais e castiga a caneta.'],b:['led','placa','o LED esquenta demais. Tem tensão sobrando aí.'],f:['led','placa','o LED esquenta demais. Tem tensão sobrando aí.'],m:['tra','pla','a saída dispara sozinha de vez em quando.'],t:['tra','pot','a potência dá saltos quando gira o botão.'],a:['res','ven','o ar quase não circula e a resistência passa do ponto.'],d:['res','ven','o ar quase não circula e a resistência passa do ponto.'],v:['bomba','calc','a bomba geme para empurrar a água.'],k:['bomba','calc','a bomba geme para empurrar a água.'],g:['fus','motor','a ventoinha mal gira e o ar não sai.'],i:['fus','motor','a ventoinha mal gira e o ar não sai.'],c:['cap','filtro','o compressor está muito quente.'],w:['inv','filtro','o módulo esquenta demais.'],j:['cap','helice','o motor sofre para girar a hélice.'],z:['rele','comp','ele partiu com um tranco forte.'],h:['rele','borr','o motor não desliga nunca.'],q:['pla','borr','o motor não desliga nunca.'],u:['vela','boia','a gasolina sobe demais e afoga a vela.'],x:['vela','bico','o bico pinga e encharca a vela.'],o:['bat','freio','a bateria esquenta, sempre com o motor forçando.']}[j.mod]:RAIZ[j.eq];
const revela=j=>{if(!j.mod||j.tipo)return '';j.tipo=1;j.hip=j.hip.filter(d=>serve(j,d));return ' '+MODN[j.mod]};
const parDe=(e,d,mod)=>{const l=PARES[e].map(x=>x.split(' ')).filter(x=>x.includes(d)&&(!mod||x.every(y=>DM[mod].includes(y))));return l.length?pick(l).find(x=>x!==d):null};
const RAIZ={auto:['res','val','a água baixa rápido demais e sai vapor cedo.'],moto:['vela','bico','sai um cheiro forte de gasolina.'],bike:['bat','freio','a roda gira pesada e a bateria esquenta.']};
// o que o cliente conta se você perguntar: uma dica por defeito
const DICA={foto:{base:'Deixo na base a noite toda e amanhece sem carga.',led:'Faz o barulhinho, mas não sai luz nenhuma.',bat:'Carrego a noite toda e dura dois pacientes.',botao:'Tenho que apertar com força, de ladinho.',fio:'Quando mexo no fio, a luzinha pisca.',placa:'Deu um cheirinho de queimado antes de parar.'},
 ultra:{ros:'Caiu no chão semana passada. Mas foi de leve!',agu:'Minha luva sempre sai molhada.',pla:'Parou de repente, com um estalinho.',fio:'Se eu seguro o cabo de um jeito, às vezes vai.',inv:'Meu cunhado consertou semana passada. Ficou ótimo, só dá uns choquinhos.',pot:'Foi enfraquecendo depois da última revisão.',par:'Trocaram o compressor do prédio mês passado.',ane:'Faz um chiado, parece pneu furado.',vib:'Uso o dia inteiro, há uns seis anos.'},
 auto:{res:'Fica fria, o ponteiro nem mexe.',gua:'Sai vapor pela porta.',val:'Queimou meus instrumentos!',sen:'O visor mostra uma temperatura que não bate.',des:'Termina o ciclo, mas o material sai mal esterilizado.',pla:'Escuto um clique e não acontece nada.',pre:'Liga, mas nem tenta esquentar.'},
 bist:{con:'Se eu mexo no cabo, ele volta a funcionar.',cab:'A roda da maca passou em cima do cabo. Só uma vez.',tra:'Foi perdendo a força aos poucos.',pla:'O alarme toca e nem encostei nele.',pot:'Giro o botão e a potência dá uns pulos.',trf:'Deu um estalo forte e nunca mais cortou.'},
 incu:{por:'Alguém se apoiou na porta, mas ninguém quis falar.',res:'Está fria desde ontem.',ven:'De madrugada ela faz um silêncio estranho.',ter:'O que eu ajusto nunca é o que ela faz.',sen:'O painel diz uma coisa, a mão diz outra.',pla:'Parou depois daquela queda de energia.'},
 cafe:{calc:'Nunca limpei por dentro. Precisava?',bomba:'O barulho dela ficou fraquinho.',term:'Deixo ligada uma hora e continua morno.',anel:'Molha toda a bancada.',agu:'Uso aquela cápsula recarregável, sabe?'},
 fryer:{res:'A luz acende e ela continua fria.',fus:'Ficou muito quente e apagou de vez.',micro:'Se eu seguro a gaveta, às vezes vai.',motor:'Andava fazendo um barulho arrastado.',tim:'O botão do tempo gira sem fazer tique-taque.',pla:'O painel piscou tudo e apagou.'},
 split:{gas:'Foi gelando menos a cada semana.',cap:'Lá fora ele zumbe e não liga.',filtro:'Faz três anos que ninguém limpa.',placa:'Parou depois daquela tempestade.',inv:'Começou a piscar uma luzinha e parou.',sen:'Gela bem, aí desliga sozinho. Liga de novo, desliga.'},
 jan:{comp:'Ele é do tempo do meu avô.',cap:'Dá um zumbido e não parte.',term:'Girar o botão não muda nada.',helice:'Treme a janela inteira.',sujo:'O filtro? Que filtro?'},
 freezer:{gas:'Tem uma mancha de óleo embaixo.',rele:'Fica dando uns cliques lá atrás.',deg:'Virou um iglu por dentro.',comp:'Ele tem vinte anos, coitado.',term:'De repente ficou mudo. Nem barulho faz.'},
 gela:{borr:'A porta abre sozinha de vez em quando.',term:'Mexo no botão e dá na mesma.',rele:'Estala, e as luzes da cozinha piscam.',vent:'Em cima gela bem, embaixo é que não.',gas:'Tem um chiadinho atrás, bem baixinho.',pla:'Parou depois que acabou a luz.',sen:'A alface virou picolé.'},
 moto:{vela:'Faz tempo que não troco nada.',bico:'Abasteci num posto bem baratinho.',sonda:'Está bebendo muito e acendeu uma luz no painel.',bobina:'Fria ela vai bem. Esquentou, falha.',carb:'Ficou parada uns três meses.',boia:'Pinga gasolina embaixo dela.',bomba:'Antes da partida não ouço mais aquele zumbido.'},
 bike:{bat:'Subida, nem pensar.',hall:'Ela arranca aos trancos.',acel:'Só um pedacinho do acelerador funciona.',freio:'Corta sozinha, do nada, e volta.',ctrl:'Deu um cheiro de queimado e apagou tudo.'}};
const PACI=[4,3,2]; // quantas perguntas cada tipo aguenta
const caixa=(x,achados,ex={})=>({paraf:x,x:Object.keys(x).length>2?{s1:'s4',s2:'s3',s3:'s2',s4:'s1'}:0,fora:[],dir:{},passos:['plug',...Object.keys(x),'capa',...(ex.passos||[])],pre:{...Object.fromEntries(Object.keys(x).map(k=>[k,['plug']])),capa:['plug',...Object.keys(x)],...ex.pre},dica:{},erro:{par:'A chave escapou do parafuso.'},quebra:{par:'Espanou o parafuso.'},achados});
const DES={foto:caixa({s1:[14,23],s2:[156,23]},['formiga','resina','clipe','aranha']),ultra:caixa({s1:[12,12],s2:[138,12],s3:[12,72],s4:[138,72]},['fossil','clipe','moeda']),bist:caixa({s1:[12,12],s2:[163,12],s3:[12,76],s4:[163,76]},['aranha','formiga','moeda'],{passos:['cap'],pre:{cap:['capa']}}),cafe:caixa({s1:[11,11],s2:[119,11],s3:[11,136],s4:[119,136]},['formiga','moeda','fossil']),moto:caixa({s1:[104,72],s2:[146,72],s3:[104,100],s4:[146,100]},['moeda','clipe','formiga']),bike:caixa({s1:[94,82],s2:[130,82]},['moeda','aranha','clipe']),split:caixa({s1:[12,12],s2:[188,12],s3:[12,54],s4:[188,54]},['aranha','moeda','barata']),jan:caixa({s1:[12,12],s2:[108,12],s3:[12,74],s4:[108,74]},['barata','formiga','clipe']),freezer:caixa({s1:[12,12],s2:[178,12],s3:[12,80],s4:[178,80]},['moeda','fossil','batata']),gela:caixa({s1:[10,12],s2:[74,12],s3:[10,156],s4:[74,156]},['batata','moeda','barata']),fryer:caixa({s1:[12,12],s2:[113,12],s3:[12,118],s4:[113,118]},['batata','barata','clipe']),incu:caixa({s1:[11,11],s2:[169,11],s3:[11,57],s4:[169,57]},['chupeta','pinca','meia']),
 auto:{paraf:{s1:[108,88],s2:[304,88],s3:[108,214],s4:[304,214]},x:{s1:'s4',s2:'s3',s3:'s2',s4:'s1'},fora:['plug','pres','ciclo','visual'],dir:{plug:[-1,0],capa:[1,0],ter:[0,1]},
 passos:['plug','reg','s1','s2','s3','s4','capa'],pre:{s1:['plug','reg'],s2:['plug','reg'],s3:['plug','reg'],s4:['plug','reg'],capa:['plug','reg','s1','s2','s3','s4'],ter:['capa'],abr:['capa']},
 dica:{plug:'Puxe o plugue da tomada.',reg:'Ainda tem pressão. Segure o registro vermelho até o ponteiro zerar.',s1:'Solte os quatro parafusos. Em X é melhor.',s2:'Solte os quatro parafusos. Em X é melhor.',s3:'Solte os quatro parafusos. Em X é melhor.',s4:'Falta pouco: solte o último parafuso.',capa:'Deslize a tampa para trás, para a direita.',ter:'Puxe os terminais para baixo.',abr:'Gire a abraçadeira para a esquerda.'},
 erro:{plug:'Puxe pelo plugue, reto. Não pelo fio!',capa:'Ela corre para trás, para a direita.',ter:'Puxe reto, para baixo.',abr:'Assim aperta! Gire para a esquerda.',par:'A chave escapou do parafuso.'},
 quebra:{plug:'Entortou um pino do plugue.',capa:'A tampa entortou.',ter:'Quebrou um terminal.',abr:'Espanou a abraçadeira.',par:'Espanou o parafuso.'},
 pecas:{},
 achados:['barata','pinca','fossil']}};
const ACH={batata:['Batata mumificada','Caiu por trás da gaveta em algum verão.'],moeda:['Moeda da sorte','Fechou um curto e parou tudo. Que sorte.'],chupeta:['Chupeta fugitiva','Rolou pela portinhola e nunca mais foi vista.'],meia:['Meia de bebê','Só uma. A outra ninguém sabe.'],barata:['Barata torrada','Entrou pelo calor e fechou o contato.'],pinca:['Pinça esquecida','Esterilizada umas duzentas vezes.'],fossil:['Fóssil de calcário','Dez anos de água da torneira.'],formiga:['Formigueiro na placa','Calor e cantinho escuro: hotel cinco estrelas.'],resina:['Resina pré-histórica','Endureceu dentro do botão há anos.'],clipe:['Clipe perdido','Ninguém sabe como entrou aí.'],aranha:['Aranha eletricista','Fez a teia bem em cima do LED.']};
const dz=j=>j.dz||=(j.er={},{}),feito=(j,k)=>!!dz(j)[k]||k==='reg'&&!j.quente,soPlug=(j,k)=>!feito(j,k)&&!feito(j,'plug')&&(DES[j.eq].pre[k]||[]).every(x=>x==='plug'||feito(j,x)),pode=(j,k)=>!feito(j,k)&&(DES[j.eq].pre[k]||[]).every(x=>feito(j,x)),prox=j=>DES[j.eq].passos.find(k=>!feito(j,k));
const ATV=['diag','peca','inst','final'];
const novo=()=>({v:4,nome:'',base:'med',elenco:elenco(),clis:[],pr:0,adm:0,desc:0,h:0,cash:500,resp:18,fer:{phillips:{m:'b',r:30},fenda:{m:'b',r:30},multimetro:{m:'b',r:30}},aut:{},mkt:{cart:{},rede:{},an:{}},est:{orig:0,par:0},vg:0,verm:0,jobs:[],uid:1,xp:{},ramo:{},port:[],pend:[],evs:[{id:'quem'}],emp:[],tecs:[],auto:true,log:[],divs:[],eu:0,feitos:0,fim:0,ganho:0,f:{g:'eu',p:{},tc:{},fac:{},cur:null,xp:{}},admF:null,aula:0,album:S?.album||{},look:mist(['p','p','p','s','s','s']),lk:{ultra:mist(['e','e','n','n']),bist:mist(['m','m','t','t']),incu:mist(['d','d','a','a']),split:mist(['c','c','w','w']),gela:mist(['h','h','q','q']),moto:mist(['u','u','x','x'])}});
const maxF=t=>MARCA[S.fer[t].m].r,barra=t=>S.fer[t].r/maxF(t);
// desgaste: ideal 1, improvisado 3, errado 8; abaixo de 25% cada uso pode quebrar
// dicas raras: só depois de um aperto real, uma por dia e meio no máximo, cada assunto até 3 vezes
const doi=(k,x)=>{S.dor={k,x}};
function dicaRara(){const d=S.dor;if(!d)return '';S.dor=0;const m=S.dic||={u:-99,n:{},h:{}},id=d.k+(d.x||'');if(S.h-m.u<15||(m.n[id]||0)>2||S.h-(m.h[id]??-99)<50)return '';
 const vaga=S.tecs.length+S.adm<PRED[S.pr].eq,n=d.x&&TOOLS[d.x]?.n,txt={
  chave:n&&(tem(d.x)?`${n} encaixa melhor neste parafuso: o verde fica maior.`:`${n} é a certa para este parafuso: o verde fica maior. Tem na Loja.`),
  instr:n&&!tem(d.x)&&`No improviso demora mais e às vezes engana. ${n} na Loja resolve isso.`,
  gasta:n&&`${n} está no fim da vida e pode quebrar no meio do serviço. Troque na Loja.`,
  pratica:'Cada conserto do mesmo aparelho te dá prática: o verde cresce e tudo fica mais rápido.',
  sair:d.x&&`${d.x} ganha bem menos do que vale e pode pedir as contas. Um aumento segura por 10 dias.`,
  recep:!S.adm&&vaga&&S.cash>=400&&'Perdendo gente no balcão? Uma recepção atende na hora. Veja na Cidade, Agência de empregos.',
  tecnico:vaga&&S.cash>=500&&'Serviço demais para duas mãos? Um técnico toca parte da fila. Veja na Cidade, Agência de empregos.'}[d.k];
 if(!txt)return '';ui_dk=d.k;m.u=S.h;m.n[id]=(m.n[id]||0)+1;m.h[id]=S.h;return txt}
function usa(t,g){const f=S.fer[t];if(!f)return '';const fr=barra(t)<.25;if(fr)doi('gasta',t);f.r-=g;if(f.r<=0||fr&&R()<.07*g){delete S.fer[t];return ' '+diz(`Quebrou: ${TOOLS[t].n}.`)}return ''}
const autR=r=>clamp((S.aut[r]||0)+(S.mkt.an[r]>S.h?28:0),0,100),autd=(r,d)=>{S.aut[r]=clamp((S.aut[r]||0)+(d>0?d*(1.1-(S.aut[r]||0)/100)*(1+.03*casa('mkt')):d),0,100)};
const dono=r=>r===S.base||S.emp.some(e=>e.id===r),vagas=()=>VAGA[S.vg][0],ativos=()=>S.jobs.filter(j=>ATV.includes(j.st)),cabe=()=>ativos().length<vagas();
const tem=t=>!!S.fer[t],dia=()=>Math.floor(S.h/10)+1,respd=d=>S.resp=clamp(S.resp+(d>0?d*.62*(1.12-S.resp/100):d),0,100);
const nivel=e=>{const x=S.xp[e]||0;return x>=15?5:x>=10?4:x>=6?3:x>=3?2:x>=1?1:0},vel=e=>1-.08*nivel(e);
const arr=h=>Math.max(.25,Math.round(h*4)/4);
const diz=t=>{S.log.unshift([dia(),t]);S.log.length=Math.min(S.log.length,40);return t};
const ev=(id,c)=>S.evs.push({id,c});
const cliente=i=>S.clis.find(c=>c.id===i);
const mist=a=>a.map(x=>[R(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
// elenco fixo da partida: 60 pessoas, silhueta (cabelo + acessório) nunca se repete
function elenco(){const par=()=>mist([...Array(30).keys()]),pf=par(),pm=par(),f=mist(NF),m=mist(NM);return mist([...Array(60).keys()].map(i=>{const s=i%2,k=i>>1,c=(s?pm:pf)[k];return{n:(s?m:f)[k],s,h:c%6,a:Math.floor(c/6),p:Math.floor(R()*6),c:Math.floor(R()*5),r:Math.floor(R()*8)}}))}
const gen=c=>S.elenco[c.pi],nomeC=c=>c?gen(c).n:'Cliente',chamado=c=>c?.kn?nomeC(c):'?';
const tam=r=>r===S.base?S.pr:(S.emp.find(e=>e.id===r)?.nv||1)-1,daqui=r=>S.clis.filter(c=>c.r===r);
// cada empresa sorteia na cidade a sua clientela; a personalidade vale só para aquela empresa
function povoa(r){const tem_=daqui(r).map(c=>c.pi);for(const pi of mist(S.elenco.map((_,i)=>i).filter(i=>!tem_.includes(i))).slice(0,Math.max(0,REG[tam(r)]-tem_.length)))S.clis.push({id:S.uid++,pi,r,t:pick([0,0,1,1,1,1,1,2,2,2]),fixa:pick(Object.keys(EXI)),ex:[],v:0,kn:0,fora:0,prox:0})}
const exige=c=>c.ex=[c.fixa,...mist(Object.keys(EXI).filter(k=>k!==c.fixa)).slice(0,TIPO[c.t].q-1)];
const livres=r=>daqui(r).filter(c=>!c.fora&&c.prox<=S.h&&!S.jobs.some(j=>j.cid===c.id)&&!S.pend.some(p=>p.id==='dev'&&p.c.j.cid===c.id));
function muda1(c,d){if(d<0&&c.t>0){c.t--;return nomeC(c)+' abriu um sorriso.'}
 if(d>0){if(c.t===2){c.fora=S.h+150;return nomeC(c)+' não quer mais voltar.'}c.t++;return nomeC(c)+' fechou a cara.'}return ''}
function retorna(c,ok){c.prox=S.h+(c.t===0?rnd(8,20):ok?rnd(25,65):rnd(55,110))}
const ESP=[1,5,2]; // horas que cada tipo espera no balcão
function criar(f={}){const rr=f.ram||S.base;let l=livres(rr);if(S.mkt.an[rr]>S.h&&l.some(c=>c.t))l=l.filter(c=>c.t);const c=f.c||(l.length?pick(l):null);if(!c)return null;let ram=f.eq?EQ[f.eq].ram:rr;
 if(!f.eq&&dia()>=3&&R()<.12){const ou=S.port.filter(x=>x!==ram&&!dono(x));ram=ou.length&&R()<.7?pick(ou):pick(Object.keys(RAMO).filter(x=>x!==ram).concat(ram==='eletro'?[]:['eletro','eletro']))}
 let pool=Object.keys(EQ).filter(k=>EQ[k].ram===ram&&!(EQ[k].req&&!tem(EQ[k].req))&&!(EQ[k].crit&&!S.port.includes(ram))&&!(ram!==rr&&S.nao?.[k]));if(!pool.length){ram=rr;pool=Object.keys(EQ).filter(k=>EQ[k].ram===rr&&!(EQ[k].req&&!tem(EQ[k].req))&&!(EQ[k].crit&&!S.port.includes(rr)))}const e=f.eq||pick(pool),q=EQ[e];
 const look=DES[e]?f.look??Math.floor(R()*(e==='auto'?6:4)):null,mod=look==null?'':modDe(e,look),qd=q.d.filter(d=>!mod||DM[mod].includes(d[0]));let ds=qd.reduce((a,d)=>a+d[4],0)*R(),d=qd.find(d=>(ds-=d[4])<=0)||qd[0];
 if(f.t!=null)c.t=f.t;exige(c);const ur=f.ur??pick(ram==='frio'?[0,1,2,2]:[0,1,1,2]);
 const j={id:S.uid++,eq:e,def:d[0],cid:c.id,cli:nomeC(c),ur,q:pick(q.q2&&S.base==='med'?q.q2:q.q),pz:Math.round(rnd(...URG[ur].pz)+(q.crit?6:0)),esp:ESP[c.t]*(admOn()?2:1)*(S.cad?2:1),e0:ESP[c.t]*(admOn()?2:1)*(S.cad?2:1),st:'novo',hip:q.d.map(x=>x[0]),ft:{},ab:false,dan:0,ex:{},ind:!!f.ind,tp:{orig:arr(rnd(3,10)),par:arr(rnd(1,4))},lig:{},nv:1,m2:1,m3:1,m5:1};if(mod)j.mod=mod,j.look=look;prep(j);
 {const p=nivel(e)/5,x=R(),nv=f.nv||(S.feitos<2?1:x<.25*p?3:x<.25+.4*p?2:1);if(nv===3){j.nv=3;j.def=raizDe(j)[0];j.raiz=raizDe(j)[1]}else if(nv===2){j.par=parDe(e,j.def,mod);if(j.par)j.nv=2}}
 for(const k in ALVO[e]||{})j.lig[k]=e!=='auto'&&R()<.5;j.pz0=j.pz;S.jobs.push(j);atende();return j}
// o administrativo recebe na hora, enquanto houver vaga
const admOn=()=>S.adm&&!aus(S.admF),admL=()=>{const p=pts(S.admF,'neg');return p>=9?4:p>=7?3:p>=4?2:1},ADMT=[0,[.5,.4,.1],[.35,.45,.2],[.2,.45,.35],[.1,.35,.55]],ADMN=['','Recepção','Recepção com curso','Adm experiente','Adm experiente com curso'];
// a recepção atende na hora e já traz as dicas do cliente anotadas
function atende(){if(admOn())for(const j of S.jobs.filter(j=>j.st==='novo')){if(!cabe())break;A.aceitar(j.id);j.adm=1;const c=cliente(j.cid);for(let k=0;k<Math.min(2,paci(c)-1);k++)A.perguntar(j.id);j.nota=DICA[j.eq][j.def];diz(`Recepção atendeu ${j.cli}.`)}}
const job=i=>S.jobs.find(j=>j.id===i),sai=j=>S.jobs=S.jobs.filter(x=>x!==j);
const fatura=e=>EB(e.id).l*1.5*e.nv*(e.es/100)*POL[e.pol].m*(.5+S.resp/140),fixo=e=>EB(e.id).l*.4*e.nv,lucro=e=>fatura(e)-fixo(e);
const valor=e=>EB(e.id).p*(.4+.3*e.es/100+.35*(e.nv-1));
const CF=()=>[['Aluguel e contas da oficina',Math.round(BASE[S.base].al*PRED[S.pr].al)],['Salários',S.tecs.reduce((a,t)=>a+t.f.sal,0)+(S.adm&&S.admF?S.admF.sal:0)],['Calibração dos instrumentos',Math.round(Object.keys(S.fer).reduce((a,t)=>a+TOOLS[t].p,0)*.006)],['Rede social',Object.values(S.mkt.rede).filter(Boolean).length*40],['Empréstimo',S.divs.reduce((a,d)=>a+d.v,0)],...S.emp.map(e=>[EB(e.id).n,fixo(e)])].filter(x=>x[1]>0),ecoG=()=>Math.round(CF().slice(0).filter(x=>x[0]!=='Empréstimo'&&!EMP.some(b=>b.n===x[0])).reduce((a,x)=>a+x[1],0)*.015*casa('ges'));
// ===== fichas: áreas de 0 a 10 por pessoa (prática até 5 + estudo) e experiência própria por aparelho =====
const AREAS={ele:'Elétrica',mec:'Mecânica',neg:'Negociação',mkt:'Marketing',ges:'Gestão',lid:'Liderança'},GRP={eng:['ele','mec'],adm:['neg','mkt','ges','lid']},FAC={eng:{n:'Engenharia',p:5000},adm:{n:'Administração',p:3000}},CTEC=400;
const MECD={ultra:'ros agu par ane vib',auto:'gua val',incu:'por ven',cafe:'calc bomba anel agu',fryer:'motor',moto:'carb boia bico bomba',bike:'freio',split:'gas filtro',freezer:'gas',jan:'helice sujo',gela:'borr gas'};
const areaD=(eq,d)=>(MECD[eq]||'').split(' ').includes(d)?'mec':'ele';
// faixas de contratação: novato nível 0, diplomado nível 4 (cursos), experiente nível 8 (cursos e prática)
const FAIXA={n:{n:'Novato',p:400,nv:0,s:100},d:{n:'Diplomado',p:600,nv:4,s:150},x:{n:'Experiente',p:900,nv:8,s:220}};
const novaF=(g,fx='n')=>{const f={g,p:{},tc:{},fac:{},cur:null,xp:{}};if(g!=='eu')for(const a of GRP[g]){if(fx!=='n')f.tc[a]=2;if(fx==='x')f.p[a]=4}if(g==='eng'&&fx!=='n')for(const k in EQ)if(EQ[k].ram===S.base)f.xp[k]=fx==='x'?3:1;return f};
const grupoDe=a=>GRP.eng.includes(a)?'eng':'adm',pts=(f,a)=>f?Math.min(10,Math.min(5,f.p[a]||0)+(f.tc[a]||0)*2+(f.fac[grupoDe(a)]?7:0)):0;
const prat=(f,a)=>{if(f)f.p[a]=Math.min(5,Math.round(((f.p[a]||0)+.2)*10)/10)},pratAdm=a=>{prat(S.f,a);if(admOn())prat(S.admF,a)};
// quem estuda fica fora no fim do expediente, todo dia até formar: 4 h na faculdade, 2 h no curso técnico
const foraH=f=>f?.cur&&f.g!=='eu'?f.cur.t==='fac'?4:2:0,aus=f=>{const h=foraH(f);return !!h&&S.h%10>=10-h};
const casa=a=>Math.max(pts(S.f,a),admOn()?pts(S.admF,a):0),nivX=x=>x>=15?5:x>=10?4:x>=6?3:x>=3?2:x>=1?1:0;
const tecLivre=()=>S.tecs.find(t=>!t.j&&!aus(t.f));
const pessoas=()=>[{k:'eu',n:'Você',f:S.f},...S.tecs.map(t=>({k:t.n,n:t.n,f:t.f})),...(S.adm?[{k:'adm',n:S.admN>=3?'Adm':'Recepção',f:S.admF}]:[])],pessoa_=k=>pessoas().find(p=>p.k===k);
const metaC=c=>c.t==='fac'?5:2,nomeC_=c=>c.t==='fac'?FAC[c.a].n:'Curso de '+AREAS[c.a].toLowerCase(),alunos=()=>pessoas().filter(p=>p.f?.cur);
const aulaDe=c=>c.t==='tec'?c.a:c.a==='eng'?GRP.eng[c.n%2]:GRP.adm[c.n%4];
// ===== diária, mercado e risco de sair =====
// o mercado cresce com a cidade: ponto maior e mais empresas suas puxam os salários para cima
const merc=()=>[1,1.1,1.25][S.pr]+.05*Math.min(3,S.emp.length),salDe=fx=>Math.round(FAIXA[fx].s*merc());
const nivM=f=>GRP[f.g].reduce((a,x)=>a+pts(f,x),0)/GRP[f.g].length,vale=f=>Math.round((100+20*nivM(f))*merc());
// 0,5% por dia a cada R$ 10 abaixo do que vale; aumento zera por 10 dias; estudando não sai
const riscoS=f=>!f||f.g==='eu'||f.cur||f.sai||S.h<=(f.ok??-1)?0:Math.max(0,vale(f)-f.sal)/10*.005;
const multaD=f=>300+f.sal*Math.floor((dia()-f.d0)/5),contrata_=(f,fx)=>Object.assign(f,{sal:salDe(fx),d0:dia(),ok:-1,sai:0});
function saiDe(k){if(k==='adm'){S.adm=0;S.admN=0;S.admF=null;return}const t=S.tecs.find(t=>t.n===k);if(!t)return;if(t.j){const j=job(t.j);if(j)j.st='diag'}S.tecs=S.tecs.filter(x=>x!==t)}
// vira o dia: quem está defasado pode pedir as contas; quem já avisou vai embora no prazo
function viraEquipe(){for(const p of pessoas().slice(1)){const f=p.f;if(f.sai){if(S.h>=f.sai){saiDe(p.k);S.evs.push({id:'msg',c:{t:p.n+' foi embora',d:'Cumpriu os 2 dias de aviso e levou a experiência junto.'}})}continue}
  const q=riscoS(f);if(q>=.05)doi('sair',p.n);if(R()<q&&!S.evs.some(e=>e.id==='sair'))ev('sair',{k:p.k})}}
// por que não dá para matricular (vazio = pode)
function semVaga(k,t,a){const p=pessoa_(k),f=p?.f;if(!f)return 'Não está na equipe';if(f.cur)return 'Já está estudando';if(t==='tec'){if(k==='eu')return 'Só para funcionários';if(!GRP[f.g].includes(a))return 'Fora da função';if(f.fac[f.g])return 'Já é formado';if((f.tc[a]||0)>1)return 'Fez os 2 desta área';return S.cash<CTEC?'Falta dinheiro':''}
 if(f.g!=='eu'&&f.g!==a)return 'Fora da função';if(f.fac[a])return 'Formado';return S.cash<FAC[a].p?'Falta dinheiro':''}
const custoDia=()=>CF().reduce((a,x)=>a+x[1],0)-ecoG();
// no vermelho: o banco aparece na hora; se o dia virar, a próxima oferta é mais cara
const oferta=k=>{const v=Math.max(2000,Math.ceil((1000-S.cash)/500)*500),p=Math.round(v*[1.35,2][k]/30);return op('Pegar o empréstimo',`${$$(v)} agora, ${$$(p)} por dia por 30 dias`,()=>{S.cash+=v;S.divs.push({k,d:30,v:p});return 'Fôlego comprado.'})};
const vendeF=()=>S.emp.length?[op('Vender '+EB(S.emp[0].id).n,$$(valor(S.emp[0])),()=>A.vender(S.emp[0].u))]:[];
function vigia(){if(S.cash>=0){S.vm=0;return}if(S.vm||S.evs.length||!S.nome)return;S.vm=1;if(S.emp.length||!S.divs.some(d=>d.k===0))ev('aperto')}
// contrato: um equipamento por dia, valor fixo; bancada cheia no dia perde o contrato
const poolCtr=()=>Object.keys(EQ).filter(k=>EQ[k].ram===S.base&&!(EQ[k].req&&!tem(EQ[k].req)));
function chegaCtr(){const k=S.ctr,c=cliente(k.cid);if(!c){S.ctr=null;return}
 if(!cabe()){S.ctr=null;c.t=1;S.evs.push({id:'msg',c:{t:'Contrato perdido',d:`A bancada estava cheia quando chegou o equipamento de hoje. ${nomeC(c)} levou o contrato para outro lugar, mas continua seu cliente.`}});return}
 const j=criar({c,eq:pick(poolCtr()),nv:k.nv,t:0,ur:1});if(!j)return;k.ent++;j.ctr=1;j.cv=k.v;if(j.st==='novo')A.aceitar(j.id);j.pz=j.pz0=Math.max(2,k.fim-S.h);if(k.ent>1)diz(`Chegou o ${k.ent}º equipamento do contrato.`)}
function passar(h){for(let k=0;k<Math.round(h*4);k++){const d0=dia();S.h+=.25;
 S.cash-=custoDia()/40;
 for(const e of S.emp){const g=fatura(e)/40;S.cash+=g;S.ganho+=g;respd(POL[e.pol].rs/40);if(R()<.0032*POL[e.pol].ev&&S.evs.length<3)ev('emp',{u:e.u,k:Math.floor(R()*CE.length)})}
 for(const t of S.tecs){if(aus(t.f)){if(t.j)t.fim+=.25;continue}if(t.j){if(S.h>=t.fim)tecFim(t)}else if(S.auto){const j=S.jobs.find(j=>(j.st==='novo'&&j.esp<=j.e0-.5||j.st==='diag'&&j.adm&&!j.toc&&j.pz<j.pz0-.5)&&!EQ[j.eq].crit);if(j)deleg(t,j)}}
 atende();for(const c of S.clis)if(c.fora&&S.h>=c.fora){c.fora=0;c.t=2;c.prox=0}
 for(const j of [...S.jobs]){if(j.tut&&j.st==='novo'){}else if(j.st==='novo'){j.esp-=.25;const c=cliente(j.cid);if(c?.t===1&&j.esp===2.25&&R()<.5){c.t=2;exige(c);j.esp=2;j.virou=1}if(j.esp<=0)j.gar?recusaGar(j,1):naoAtendeu(j,1)}else if(j.st!=='tec')j.pz-=.25;
   if(j.st==='peca'&&S.h>=j.cheg){j.st='inst';diz(`Chegou a peça: ${EQ[j.eq].n}`)}
   if(j.pz<=-14&&ATV.includes(j.st)&&!j.ctr){sai(j);respd(-5);const c=cliente(j.cid),m=c?muda1(c,1):'';autd(c?.r||S.base,-4);if(c)retorna(c,false);S.evs.push({id:'msg',c:{t:'Cliente levou embora',d:`${j.cli} cansou de esperar e buscou o equipamento sem conserto. ${m}`}})}}
 if(S.recG)S.recG=Math.max(0,S.recG-.25/30);
 for(const p of S.pend.filter(p=>p.t<=S.h)){S.pend=S.pend.filter(x=>x!==p);
  if(p.id==='dev'){if(cliente(p.c.j.cid)){p.c.j.esp=1;S.jobs.push(p.c.j)}}
  else if(p.id==='volta')voltaGar(p.c);else ev(p.id,p.c)}
 // chegada: depende de quanta gente da região está livre e da Autoridade
 for(const r of S.port.filter(dono))if(R()<.25*Math.min(1.1,(livres(r).length/10)**.7*(.1+1.1*autR(r)/100))*(r===S.base?1:.35)&&S.jobs.filter(j=>j.st==='novo').length<4)criar({ram:r});
 if(!S.ctr&&!S.evs.length&&S.feitos>=6&&R()<.0009){const l=daqui(S.base).filter(c=>c.t===0&&c.kn&&!c.fora&&!S.jobs.some(j=>j.cid===c.id));if(l.length){const c=pick(l),nv=pick([1,1,2,2,3]),q=poolCtr().map(k=>EQ[k].val);ev('contrato',{cid:c.id,n:pick([3,4,5]),nv,v:r10(q.reduce((a,b)=>a+b,0)/q.length*[.8,1,1.25][nv-1])})}}
 for(const r in S.aut){S.aut[r]=clamp(S.aut[r]-(.25+S.aut[r]*.014)/40+(S.mkt.rede[r]?.055:0),0,100)}
 if(R()<.0055&&!S.evs.length&&S.h>12)ev('ger',{k:pick(GE.map((_,i)=>i).filter(i=>i>1||S.port.includes('med')))});
 if(dia()!==d0){if(S.ctr&&S.ctr.ent<S.ctr.n)chegaCtr();for(const d of S.divs)d.d--;S.divs=S.divs.filter(d=>d.d>0);if(S.cash<0){S.verm++;if(!S.evs.some(e=>e.id==='verm'||e.id==='falencia'))ev(S.verm>1?'falencia':'verm')}else{S.verm=0;pratAdm('ges')}viraEquipe();if(alunos().length&&!S.evs.some(e=>e.id==='noite'||e.id==='falencia'))ev('noite')}vigia()}}
// parceiro que não é atendido deixa o equipamento de novo até duas vezes
const MOTIVO={nunca:'nunca chegou a funcionar: o defeito era outro',raiz:'a peça nova queimou também, a causa continuava lá',orig:'a peça original falhou, acontece',par:'a peça paralela não aguentou',gam:'a gambiarra abriu o bico',rep:'o reparo não durou',cal:'o ajuste escapou',calib:'saiu fora do ponto, faltou calibrar'};
function voltaGar(p){const c=cliente(p.cid);if(!c)return;
 if(p.gar>=2){c.fora=1;S.evs.push({id:'msg',c:{t:'Perdeu o cliente',d:`${p.n} de ${p.cli} deu defeito de novo depois da garantia. ${nomeC(c)} não quer mais saber da oficina, mas não saiu falando mal.`}});return}
 c.fora=0;const j=criar({c,eq:p.eq,nv:1});if(!j)return;if(p.look!=null)j.look=p.look;if(p.mod!==undefined)j.mod=p.mod;if(serve(j,p.def)&&D(j.eq,p.def))j.def=p.def;j.hip=EQ[j.eq].d.map(x=>x[0]);if(j.tipo)j.hip=j.hip.filter(d=>serve(j,d));j.gar=p.gar;j.ur=0;j.raiz=0;j.par=0;j.nv=1;j.esp*=2;j.e0*=2;
 j.q=['Voltou! Parou de novo.','Olha ele aqui outra vez...','Você garantiu, lembra?'][j.id%3];j.gmo=MOTIVO[p.mo]||'deu defeito';
 S.evs.push({id:'msg',c:{t:'Voltou na garantia',d:`${p.n} de ${p.cli}: ${MOTIVO[p.mo]||'deu defeito'}. Refazer não dá lucro e a peça sai do seu bolso. Recusar queima o seu nome na cidade.`}})}
// recusar garantia: o respeito cai cada vez mais rápido (boca a boca); o tempo e a campanha de desculpas acalmam
function recusaGar(j,esp){const c=cliente(j.cid);sai(j);S.recG=(S.recG||0)+1;const p=Math.min(30,2*Math.pow(1.7,S.recG-1));respd(-p);if(c){c.fora=1;autd(c.r||S.base,-1.5)}
 const m=`${esp?'Cansou de esperar a garantia':'Garantia recusada'}. O boca a boca já começou: −${Math.round(p)} de respeito.`;diz(m);return m}
function naoAtendeu(j,esp){if(esp)doi(S.adm?'tecnico':'recep');sai(j);const c=cliente(j.cid);if(!c)return '';const rr=c.r||S.base;
 if(esp){j.tent=(j.tent||0)+1;if(c.t===0&&j.tent<2){S.pend.push({t:S.h+rnd(3,7),id:'dev',c:{j}});diz(`${c.kn?j.cli:'Um desconhecido'} volta mais tarde.`);return ''}autd(rr,c.t===2?-3:-1.5);const m=c.t!==1||R()<.5?muda1(c,1):'';diz(`${c.kn?j.cli:'Um desconhecido'} desistiu de esperar.`);retorna(c,false);return m}
 autd(rr,-.5);const m=R()<.35?muda1(c,1):'';retorna(c,false);return m}
function deleg(t,j){j.st='tec';const c=cliente(j.cid);if(c)c.kn=1;t.j=j.id;t.fim=S.h+rnd(6,11)*(1-.08*nivX(t.f.xp[j.eq]||0))*(1-.03*pts(t.f,areaD(j.eq,j.def)))*(1-.02*casa('lid'))}
// o técnico entrega com peça paralela e a experiência DELE; se não segurar, volta na garantia
function tecFim(t){const j=job(t.j);t.j=0;if(!j)return;sai(j);const cl=cliente(j.cid),v=j.gar?0:j.ctr?j.cv:refv(j,'par')*.9,c=D(j.eq,j.def)[2]*.42,ok=R()<clamp(SUC.par[nivX(t.f.xp[j.eq]||0)]-.1*(j.nv-1),.05,.95);
 S.cash+=v-c;t.f.xp[j.eq]=(t.f.xp[j.eq]||0)+1;prat(t.f,areaD(j.eq,j.def));pratAdm('lid');if(!j.gar)respd(.8);
 if(j.ctr&&cl&&S.ctr&&S.ctr.cid===cl.id){S.ctr.ok++;if(S.ctr.ok>=S.ctr.n){S.ctr=null;cl.t=0}}
 if(cl){cl.v++;retorna(cl,true);if(!j.gar)autd(cl.r||S.base,.8);if(!ok)S.pend.push({t:(Math.floor(S.h/10)+1)*10+rnd(0,10),id:'volta',c:{cid:cl.id,n:EQ[j.eq].n,cli:j.cli,pr:v,cp:D(j.eq,j.def)[2],mo:'par',eq:j.eq,def:j.def,look:j.look,mod:j.mod,gar:(j.gar||0)+1,pior:false}})}
 diz(`${t.n} entregou: ${EQ[j.eq].n}, ${j.gar?'garantia refeita':'sobrou '+$$(v-c)}`)}
function xp(e,n){S.xp[e]=(S.xp[e]||0)+n}
// quanto o cliente acha justo: serviço, respeito e urgência. Ele não sabe que peça foi usada
function refv(j){const q=EQ[j.eq],c=D(j.eq,j.esc||j.def)[2];return (q.val*(.68+.008*S.resp)*URG[j.ur].tol+c*(.46+S.resp*.004))*(j.ind?1.08:1)*(j.amb?1.15:1)*(j.dois?1.5:1)}
// o que o cliente enxerga no orçamento: 1 atende, 0 em parte, -1 não atende
const tempoP=(j,pe)=>!peca_(pe)||noEst(j,pe)?0:arr(j.tp[pe]),resta=(j,pe)=>(j.st==='peca'?Math.max(0,j.cheg-S.h):j.st==='inst'?0:tempoP(j,pe))+horasP(j,pe);
const visto=(j,pe,o)=>({custo:o==='b'?1:o==='p'?0:-1,prazo:j.pz>=resta(j,pe)+1.5?1:j.pz>=resta(j,pe)?0:-1,qual:0});
const exig=j=>cliente(j.cid)?.ex||[];
function chance(j,pe,o){const c=cliente(j.cid);if(c?.t===0&&o==='p')return 1;const v=visto(j,pe,o),n=exig(j).length||1;return clamp(TIPO[c?c.t:1].a[o]+exig(j).reduce((a,k)=>a+(v[k]>0?.14:v[k]<0?-.3:0)/n,0)+(S.resp-25)*.002+.01*pts(S.f,'neg')+(j.ur===2?.04:0),.05,.95)}
// entrega: lista o que falta para cumprir cada exigência
function falta(j){const f={custo:[],prazo:[],qual:[]};if(j.orc==='c')f.custo.push('orçamento acima da média');else if(j.orc==='p'&&!j.ex.frete)f.custo.push('frete grátis');
 if(j.pz<0)f.prazo.push('atrasado');if(!j.fun)f.qual.push('testar funcionamento');if(j.dan)f.qual.push('corrigir estrago');if(!j.ex.limpo)f.qual.push('limpeza');if(EQ[j.eq].crit&&!j.ex.ese)f.qual.push('ESE');return f}
// chance de o conserto segurar, por experiência no aparelho (0 a 5). Sem calibrar quem pede calibração, o risco dobra
const SUC={orig:[.85,.88,.91,.94,.97,.99],par:[.6,.64,.68,.72,.76,.8],gam:[.4,.46,.52,.58,.64,.7]};
const voltaF=(j,pe)=>{const s=SUC[pe],b=s?1-s[nivel(j.eq)]:Math.max(.03,.1-.08*nivel(j.eq));return clamp((b+j.dan*.1-(j.ex.limpo?.02:0))*(pedeCal(j)?2:1),.005,.95)};
const paci=c=>PACI[(c).t]+(S.eu===5?1:0);
const riscoF=(j,pe)=>1-SUC[pe][nivel(j.eq)];
const custoP=(j,pe)=>noEst(j,pe)?0:Math.max(5,(D(j.eq,j.esc)[2]+(j.dois?D(j.eq,j.dois)[2]:0))*PECA[pe].c);
const horasP=(j,pe)=>{const d=D(j.eq,j.esc);return arr((d[3]+(j.dois?D(j.eq,j.dois)[3]*.6:0))*vel(j.eq)*(1-.03*pts(S.f,areaD(j.eq,j.esc)))*(pe==='gam'?.5:d[7]&&!tem('solda')?2:1))};
const infoT=(j,t)=>{const a=t[2]&&!tem(t[2])?ALT[t[2]]:null;return{h:arr(t[3]*vel(j.eq)*(a?a.x:1)),a}};
function dano(j,t){j.dan++;j.ult=t;return ' '+t}
// multímetro na bancada: peça -> [teste, grandeza ideal, grandeza que serve]
const MB={auto:{plug:['plug','Resistência','Continuidade'],res:['resm','Resistência','Continuidade'],sen:['senm','Resistência','Continuidade'],pla:['plam','Tensão','Continuidade']},
 foto:{con:['botm','Continuidade','Resistência'],botao:['botm','Continuidade','Resistência'],bat:['batt','Tensão',''],base:['basm','Tensão','Continuidade'],led:['tens','Tensão',''],pla:['tens','Tensão','']},
 ultra:{cabo:['cab','Continuidade','Resistência'],caneta:['cab','Continuidade','Resistência'],pla:['plam','Tensão',''],pot:['pots','Resistência','Tensão']},
 bist:{con:['conm','Continuidade','Resistência'],neu:['cabm','Continuidade','Resistência'],pla:['plam','Tensão','Continuidade'],pot:['potm','Resistência','Tensão'],trf:['trfm','Resistência','Continuidade'],tra:['tram','Resistência','Continuidade']},
 cafe:{ter:['termm','Continuidade','Resistência']},fryer:{res:['resm','Resistência','Continuidade'],fus:['fusm','Continuidade','Resistência'],tim:['timm','Continuidade','Resistência'],pla:['plam','Tensão','Continuidade']},
 moto:{bob:['bobm','Resistência','Continuidade']},bike:{bat:['bate','Tensão',''],fio:['acem','Tensão','Continuidade'],ctrl:['ctm','Tensão','Continuidade']},
 split:{pla:['plam','Tensão','Continuidade'],cap:['capm','Resistência',''],inv:['invm','Resistência','Continuidade'],sen:['senm','Resistência','Tensão']},jan:{cap:['capm','Resistência',''],comp:['compm','Resistência','Continuidade']},freezer:{rele:['relem','Continuidade','Resistência'],comp:['compm','Resistência','Continuidade'],term:['termm','Continuidade','Resistência']},gela:{rele:['relem','Continuidade','Resistência'],term:['termm','Continuidade','Resistência'],pla:['plam','Tensão','Continuidade'],sen:['senm','Resistência','Tensão']},
 incu:{res:['resm','Resistência','Continuidade'],ter:['term','Continuidade','Resistência'],sen:['senm','Resistência','Tensão'],pla:['plam','Tensão','Continuidade']}};
const A={
 aceitar(i){const j=job(i);j.st='diag';const c=cliente(j.cid);if(c)c.kn=1},
 recusar(i){const j=job(i),c=cliente(j.cid);if(j.gar)return recusaGar(j);let nv='';if(EQ[j.eq].ram!==S.base&&!dono(EQ[j.eq].ram)){S.nao=S.nao||{};S.nao[j.eq]=1;nv=' Não vão mais trazer '+EQ[j.eq].n.toLowerCase()+'.'}const rr_=A._rec(j,c);return rr_+nv},
 _rec(j,c){if(S.resp>=200/3&&c){sai(j);retorna(c,true);return `Pelo seu respeito, ${chamado(c)==='?'?'o cliente':nomeC(c)} entende e volta outro dia.`}return naoAtendeu(j)},
 abrir(i,ch){const j=job(i),g=CHAVE[EQ[j.eq].chave].indexOf(ch);passar(g===1?1:.5);const u=usa(ch,[1,3,8][g]);
  if(g===2)return (R()<.5?'Chave errada: escapou.'+dano(j,'Você espanou um parafuso.'):'Chave errada: nem encaixou.')+u;j.ab=true;return (g?'Abriu na força, devagar.':'Abriu sem esforço.')+u},
 // gesto de desmontagem: no primeiro erro avisa, no segundo quebra e o passo sai assim mesmo
 gesto(i,k,ok){const j=job(i),e=DES[j.eq],c=e.paraf[k]?'par':k;let m='';
  if(!ok){j.er[k]=(j.er[k]||0)+1;if(j.er[k]<2)return e.erro[c];m=e.quebra[c];j.dan++}
  dz(j)[k]=1;if(k==='bat')j.dz.con=1;if(c==='par'){if(nivel(j.eq)>1)for(const p in e.paraf)j.dz[p]=1;else if(e.x){j.ord=(j.ord||[]).concat(k);if(j.ord.length===2&&e.x[j.ord[0]]!==k){j.torto=1;m+=' Em X é melhor: assim a tampa pode empenar.'}}}if(k==='reg')j.quente=0;if(k==='led')passar(.25);
  if(k==='capa'){for(const p of e.passos.slice(0,e.passos.indexOf('capa')))if(p!=='plug')j.dz[p]=1;j.ab=true;m+=revela(j);if(j.torto&&R()<.35){j.torto=0;j.dan++;m+=' A tampa saiu empenada.'}const l=e.achados;if(!l.some(a=>S.album[a])||R()<.1){const a=pick(l);j.ach=a;const nv=!S.album[a];S.album[a]=(S.album[a]||0)+1;if(nv)S.albNovo=a;m=(m?m+' ':'')+(nv?'Achado novo, registrado no álbum (Saúde › Álbum): ':'De novo: ')+ACH[a][0]+'!'}}
  return m},
 // q: ok = soltou na zona verde, passou = girou demais
 parafuso(i,k,ch,q){const j=job(i),cc=EQ[j.eq].chave,g=CHAVE[cc].indexOf(ch);passar(g===1?.5:.25);const u=usa(ch,[.5,1.5,4][g]);if(g>0)doi('chave',CHAVE[cc][0]);else if(q!=='ok')doi('pratica');
  const tn=TOOLS[cc].n,ens=g===0?'':(g===1?` Esse parafuso é ${tn.replace('Chave ','')}: a ${TOOLS[ch].n.toLowerCase()} até serve, mas vai devagar e gasta a chave.`:` A ${TOOLS[ch].n.toLowerCase()} não encaixa: o parafuso é ${tn.replace('Chave ','')}.`)+(tem(cc)?` Pegue a ${tn.toLowerCase()}.`:` Compre a ${tn.toLowerCase()} na Loja, ${$$(TOOLS[cc].p)}.`);return A.gesto(i,k,q==='ok'&&g<2)+u+ens},
 calma(i,q){const j=job(i),k=q||prox(j),e=DES[j.eq];if(e.paraf[k]){const g=CHAVE[EQ[j.eq].chave].findIndex((c,n)=>n<2&&tem(c));if(g<0)return 'Falta uma chave que sirva.';if(!q&&e.x&&j.ord?.length===1&&!dz(j)[e.x[j.ord[0]]])return A.calma(i,e.x[j.ord[0]]);passar(.5);const u=usa(CHAVE[EQ[j.eq].chave][g],.5);return A.gesto(i,k,true)+u}passar(e.x?.25:.5);if(k==='bat')dz(j).con=1;return A.gesto(i,k,true)},
 // mexer com energia ou pressão: avisa uma vez, depois custa tempo
 choque(i){const j=job(i),p=Math.max(.05,.45-.08*nivel(j.eq));if(R()>=p)return '';if(j.tut){j.susto=1;return 'Zzzt! Foi só um susto. Tire da tomada antes.'}passar(.5);j.er.choque=(j.er.choque||0)+1;return 'Zzzt! Levou um choque mexendo ligado na tomada. Meia hora para se recompor.'},
 perigo(i,q){const j=job(i);dz(j);const n=j.er['!'+q]=(j.er['!'+q]||0)+1;if(n<2)return q==='plug'?'Ainda está na tomada! Puxe o plugue antes.':q==='cap'?'Os capacitores ainda estão carregados! Descarregue antes.':'Olhe o ponteiro: tem pressão aí dentro!';if(j.tut){j.susto=1;return 'Que susto! Desta vez não custou nada.'}passar(.5);return q!=='reg'?'Levou um choque! Meia hora para se recompor.':'Jato de vapor! Que susto. Meia hora perdida.'},
 // antes de fechar preço: procura o que pode ter causado o defeito
 maisFundo(i){const j=job(i);passar(arr(vel(j.eq)));xp(j.eq,.15);j.inv=1;if(j.esc!==j.def){const e=j.esc;j.hip=j.hip.filter(d=>d!==e);j.esc=null;j.inv=0;return `${D(j.eq,e)[1]}? Olhando melhor, não é isso.`}
  if(j.raiz){j.dois=j.raiz;j.raiz=0;autd(cliente(j.cid)?.r||S.base,1);return `Achou a causa: ${D(j.eq,j.dois)[1].toLowerCase()}. Vai tudo em um orçamento só.`}return 'Olhou tudo em volta: não tem mais nada.'},
 medir(i,k,g){const j=job(i),t=T(j.eq,k);if(g<2)return A.teste(i,k,g);passar(infoT(j,t).h);const n=MED[ALVO[j.eq][k]][j.lig[k]?'l':'d'][2];return ERRO[n]+(R()<.3?dano(j,'E queimou uma trilha.'):'')+usa('multimetro',8)},
 teste(i,k,g){const j=job(i),t=T(j.eq,k),f=infoT(j,t);passar(f.h*(g===1?2:1)*(S.eu===1?.9:1));xp(j.eq,.1);if(f.a)doi('instr',t[2]);let m=t[2]&&!f.a?usa(t[2],g===1?3:1):'';
  if(f.a&&R()<f.a.ri)m=dano(j,'O improviso danificou uma trilha.');
  if(t[8]){if(j.eq==='auto'){const pm={res:0,pre:0,pla:0,gua:.05,val:.5,sen:.7,des:.7}[j.def]??1;if(pm>.1)j.quente=1,j.pr=pm,j.dz&&(j.dz.reg=0);else j.quente=0,j.pr=0}else if(j.dz)j.dz.cap=0}if(f.a&&R()>f.a.cf)return 'Leitura inconclusiva. O tempo foi embora.'+m;
  if(t[7]&&R()>t[7]+.04*nivel(j.eq))return 'Por fora não deu para ter certeza.'+m;
  if(j.nv===2&&!j.amb&&j.hip.includes(j.par)&&res(t,j.def)!==res(t,j.par)){j.amb=k;const p=j.hip.filter(d=>d===j.def||d===j.par);j.hip=p;return `Leitura no limite: ${p.map(d=>D(j.eq,d)[1].replace(/^[A-Z](?=[a-zà-ú])/,x=>x.toLowerCase())).join(' ou ')}. Falta confirmar.`+m}
  if(j.eq!=='auto'&&TM[j.eq]?.[k]&&TM[j.eq][k]!==j.mod){j.ft[k]=NAOTEM[k]||'Este modelo não tem isso.';return j.ft[k]+revela(j)+m}
  if(k==='plug'&&j.mod==='s'){j.ft[k]='Só enxerga a placa eletrônica.';return j.ft[k]+revela(j)+m}
  const r=res(t,j.def);j.ft[k]=r;j.hip=j.hip.filter(d=>res(t,d)===r);if(k==='ciclo'&&R()<.5+.1*nivel(j.eq))m=(j.tipo?'':j.mod==='p'?' Ouviu o estalo do pressostato.':j.mod==='s'?' Nenhum estalo: é eletrônica.':'')+m,revela(j);if(k==='liga'&&SOM[j.mod]&&!j.tipo&&R()<.5+.1*nivel(j.eq))m=SOM[j.mod]+m,revela(j);return r+m},
 // bancada: multímetro numa peça com a grandeza escolhida
 medirB(i,p,g){const j=job(i),un=u=>u+usa('multimetro',8),gr=g==='auto'?null:g;
  if(p==='plug'&&!dz(j).plug){passar(.25);return gr==='Tensão'||!gr?'Tem energia na tomada. Não é daí.':un('Faísca! Essa grandeza não se mede com a tomada ligada.')}
  if(j.eq==='auto'&&p==='res'&&!dz(j).ter){passar(.25);return 'A leitura mistura com o resto do circuito. Solte os terminais antes.'}
  const M=MB[j.eq][p];
  if(!M){passar(.25);return (j.eq==='auto'?p==='val'?'A bobina está boa. Se travou, é mecânico.':p==='pre'?'O contato está fechado, normal parado. Só com ar dá para saber.':'':'')||'Não há o que medir aqui.'}
  if(!gr||gr===M[1])return A.teste(i,M[0],0);if(gr===M[2])return A.teste(i,M[0],1);passar(.25);
  return un((gr==='Tensão'?'Sem energia, a tensão só podia dar zero.':gr==='Corrente'?'Corrente assim é quase um curto. Nenhuma leitura.':'Não deu para concluir nada com essa grandeza.')+(gr==='Corrente'&&R()<.3?dano(j,'E queimou um contato.'):''))},
 religar(i){const j=job(i);dz(j).plug=0;return j.ab?'Ligada na tomada, aberta. Cuidado com o choque.':'Ligada na tomada.'},
 orcar(i,pe,o){const j=job(i),c=cliente(j.cid);
  if(j.gar){j.preco=0;j.orc='p';return 'Garantia: sem cobrar. '+A.reparar(i,pe)}
  if(j.ctr){j.preco=j.cv;j.orc='p';return 'Valor do contrato. '+A.reparar(i,pe)}
  if(admOn()&&c?.t!==0){const t=ADMT[admL()],x=R();prat(S.admF,'neg');o=x<t[0]?'b':x<t[0]+t[1]?'p':'c';j.preco=r10(refv(j,pe)*ORC[o].m);j.orc=o;return `A recepção fechou ${{b:'abaixo da média',p:'no preço médio',c:'acima da média'}[o]}. `+A.reparar(i,pe)}
  if(j.tut||R()<chance(j,pe,o)){j.preco=r10(refv(j,pe)*ORC[o].m);j.orc=o;prat(S.f,'neg');return 'Fechado! '+A.reparar(i,pe)}
  j.rec=(j.rec||0)+1;if(j.rec>1){respd(-1);return 'Recusou de novo e foi embora. '+naoAtendeu(j)}return 'Assim não dá. Faz outra proposta?'},
 reparar(i,pe){const j=job(i),doEst=noEst(j,pe),c=custoP(j,pe),t=tempoP(j,pe);S.cash-=c;j.gasto=(j.gasto||0)+c;j.pe=pe;
  if(doEst){S.est[pe]-=j.dois?2:1;if(!S.est[pe])diz('Acabaram as '+EST[pe].n.toLowerCase()+' do estoque.')}
  if(t){j.st='peca';j.cheg=S.h+t;j.tt=t;return 'A peça está a caminho.'}j.st='inst';return !peca_(pe)?'Mãos à obra.':'Pegou a peça do estoque.'},
 instalar(i){const j=job(i),d=D(j.eq,j.esc),pe=j.pe;let m='';passar(horasP(j,pe));if(d[7]&&pe!=='gam')m=tem('solda')?usa('solda',1):R()<.15?dano(j,'O ferro barato soltou uma trilha.'):'';
  if(!serve(j,j.esc)){const e=j.esc;j.st='diag';j.esc=null;const x=revela(j).trim();return `A peça não serve! ${x} ${D(j.eq,e)[1]} é do outro modelo.`}
  j.ok=j.esc===j.def;j.st='final';j.fun=false;return 'Serviço executado.'+m},
 esperar(i){const j=job(i);passar(Math.max(.25,j.cheg-S.h));return job(i)?.st==='inst'?'A peça chegou.':''},
 trocarGam(i){const j=job(i);j.st='diag';return A.reparar(i,'gam')},
 func(i){const j=job(i);passar(.5);j.fun=true;if(j.ok&&pedeCal(j)&&!j.avc){j.avc=1;return 'Funciona, mas saiu do ponto. Sem calibrar, o risco de voltar dobra.'}if(j.ok&&j.raiz){j.pista=1;return 'Funcionou, mas '+raizDe(j)[2]}if(j.ok)return 'Funcionou. Pode entregar tranquilo.';
  if(j.esc!==j.def)j.hip=j.hip.filter(d=>d!==j.esc);const g=j.esc===j.def;j.st='diag';j.esc=null;return g?'A gambiarra não segurou. De volta à bancada.':'O defeito continua: não era isso. A próxima peça sai do seu bolso.'},
 // causa raiz: volta à bancada atrás do defeito que queimou a peça
 investigar(i){const j=job(i);if(pedeCal(j))j.cal0=1;j.hip=EQ[j.eq].d.map(d=>d[0]).filter(d=>d!==j.def&&serve(j,d));j.def=j.raiz;j.raiz=0;j.pista=0;j.ft={};j.esc=null;j.seg=1;j.st='diag';j.fun=false;return 'Alguma coisa queimou essa peça. O quê?'},
 extra:j=>r10(refv(j)*.55),
 complementar(i,pe){const j=job(i),c=cliente(j.cid),v=A.extra(j);j.seg=2;if(R()<[.8,.6,.35][c.t]){j.preco+=v;return 'Tudo bem, faz. '+A.reparar(i,pe)}
  return 'Já combinamos o preço!'+(R()<.5?' '+muda1(c,1):'')},
 // perguntar ao cliente: repete, dá a dica, descarta um suspeito; se insistir demais, ele vai embora
 perguntar(i){const j=job(i),c=cliente(j.cid);if(!c)return '';if(j.st!=='novo'&&j.st!=='diag'||j.seg)return j.st==='final'?'“Já ficou pronto?”':'“E aí, como está indo?”';
  const n=j.tq=(j.tq||0)+1,l=paci(c);if(j.tut&&n>l)return '“Já contei tudo o que sei.”';if(n>l){sai(j);respd(-1.5);autd(c.r||S.base,-2);const m=muda1(c,1);retorna(c,false);return '“Chega de pergunta! Me devolve.” '+m}
  const fim=n===l?' Já deu de pergunta, né?':'';const fora=j.hip.length>2?j.hip.filter(d=>d!==j.def&&d!==j.par&&d!==j.raiz):[],d=fora.length?pick(fora):0;if(d)j.hip=j.hip.filter(x=>x!==d);
  if(n===2)return `“${DICA[j.eq][j.def]}${fim}”${d?` Descartado: ${D(j.eq,d)[1].toLowerCase()}.`:''}`;return d?`“${D(j.eq,d)[1]}? Isso eu já olhei, não é.${fim}”`:`“Já contei tudo o que sei.${fim}”`},
 dan(i){const j=job(i);passar(1);S.cash-=25;j.dan--;return 'Estrago reparado.'},
 ext(i,k){const j=job(i),x=EX(j)[k];passar(x.h);S.cash-=x.c;if(R()>x.cf)return 'A medição não fechou. Horas perdidas.';j.ex[k]=1;const u=k==='limpo'&&tem('cuba')?usa('cuba',1):k==='ese'?usa(tem('analisador')?'analisador':'multimetro',tem('analisador')?1:3):'';return x.ok+u},
 entregar(i){const j=job(i),q=EQ[j.eq],c=cliente(j.cid),f0=falta(j),ls=c.ex.map(k=>[k,!f0[k].length]),ruim=ls.filter(l=>!l[1]).length,t0=c.t;sai(j);S.cash+=j.preco;S.feitos++;c.v++;
  if(j.ctr&&S.ctr&&S.ctr.cid===c.id){S.ctr.ok++;if(S.ctr.ok>=S.ctr.n){S.ctr=null;c.t=0;diz('Contrato cumprido! '+nomeC(c)+' segue como parceiro.')}}
  const faltou=ls.filter(l=>!l[1]).flatMap(l=>f0[l[0]]);let s=82-ruim*(c.t===2?22:30);for(const k of ['limpo','acab','frete'])if(j.ex[k])s+=3;if(j.ex.ese)s+=5;if(j.pz<0&&!c.ex.includes('prazo'))s+=Math.max(-15,j.pz*1.5);if(j.dan)s-=8;s=clamp(Math.round(s),0,100);
  const bonus=j.ex.ese&&q.ram==='med'?r10(j.preco*(q.crit?.2:.08)):0;S.cash+=bonus;const r0=S.resp;if(!j.gar){const g=(s-50-S.resp*.22)/7;respd(g>0&&S.uni?g*1.15:g)};xp(j.eq,1);prat(S.f,areaD(j.eq,j.def));const a0=S.aut[c.r||S.base]||0;if(!j.gar)autd(c.r||S.base,ruim?-2*ruim:q.crit?5:3.5);const da=(S.aut[c.r||S.base]||0)-a0;
  const vt=(a,b,mo)=>S.pend.push({t:(Math.floor(S.h/10)+1)*10+rnd(0,10),id:'volta',c:{cid:c.id,n:q.n,cli:j.cli,pr:j.preco,cp:D(j.eq,j.def)[2],mo,eq:j.eq,def:j.def,look:j.look,mod:j.mod,gar:(j.gar||0)+1,pior:R()<(j.raiz?.35:{orig:.05,par:.1,gam:.2,rep:.1,cal:.05}[j.pe])}});
  if(!j.ok)vt(2,6,'nunca');else if(j.raiz&&R()<.9)vt(8,40,'raiz');else if(R()<voltaF(j,j.pe))vt(12,90,pedeCal(j)&&R()<.5?'calib':j.pe);
  if(j.seg)autd(c.r||S.base,2);
  if(q.ram==='med'&&!j.ex.ese&&R()<(q.crit?.16:.03)+(j.pe==='gam'?.12:0))S.pend.push({t:S.h+rnd(15,80),id:'incid',c:{n:q.n,cli:j.cli}});
  let mu='';if(j.ctr||j.gar){}else if(!ruim){if(c.t&&R()<(admOn()?.8:.55))mu=muda1(c,-1)}else if(c.t===0||R()<(ruim>1?1:.5))mu=muda1(c,1);
  const ind=j.gar?0:!ruim&&t0===2?(R()<.5?2:1):!ruim&&R()<.15?1:0;let nind=0;for(let k=0;k<ind;k++)if(criar({ind:1,ram:c.r||S.base}))nind++;retorna(c,!ruim);S.ramo[q.ram]=(S.ramo[q.ram]||0)+1;
  ev('entrega',{cid:c.id,hu:!ruim?1:ruim>1?-1:0,n:q.n,cli:j.cli,tp:TIPO[t0].n,s,ls,mu,pr:j.preco,bonus,faltou,g:Math.round(j.gasto+Object.keys(j.ex).reduce((a,k)=>a+EX(j)[k].c,0)),dr:S.resp-r0,da,ind:nind});
  if(!S.port.includes(q.ram)&&S.ramo[q.ram]>=2)ev('port',{r:q.ram});return ''},
 devolver(i){if(job(i)?.ctr)return 'Contrato não deixa devolver sem conserto.';respd(-2);return 'Devolvido sem conserto. '+naoAtendeu(job(i))},
 delegar(i){const t=tecLivre();if(t)deleg(t,job(i));return t?t.n+' assumiu o serviço.':'Nenhum técnico livre.'},
 loja(c){S.cash-=totalC(c);for(const k in c){if(TOOLS[k]){S.fer[k]={m:c[k],r:MARCA[c[k]].r};diz(`Comprou: ${TOOLS[k].n} ${MARCA[c[k]].n}`)}}
  if(c.est){S.est[c.est]+=LOTE;diz(`Comprou ${LOTE} ${EST[c.est].n.toLowerCase()}`)}if(c.vg)S.vg++;passar(.5);return 'Compras feitas. Meia hora na rua.'},
 cartao(r){S.cash-=80;pratAdm('mkt');S.mkt.cart[r]=S.h+20;autd(r,6);return 'Cartões espalhados na padaria e no mercado.'},
 rede(r){S.mkt.rede[r]=!S.mkt.rede[r];return S.mkt.rede[r]?'Postando todo dia.':'Perfil abandonado.'},
 anuncio(r){S.cash-=300;pratAdm('mkt');S.mkt.an[r]=S.h+20;autd(r,3);return 'Anúncio no ar por dois dias.'},
 mudar(){S.pr++;S.cash-=PRED[S.pr].p;povoa(S.base);passar(2);return diz('Mudou para: '+PRED[S.pr].n)},
 desculpa(r){S.cash-=200;pratAdm('mkt');S.desc=S.h+50;const l=mist(daqui(r).filter(c=>c.fora)).slice(0,3);for(const c of l){c.fora=0;c.t=2;c.prox=S.h+rnd(2,15)}respd(5);S.recG=Math.max(0,(S.recG||0)-1-l.length*.7);return l.length?`${l.length===1?'Uma pessoa topou':l.length+' pessoas toparam'} dar outra chance.`:'Pegou bem no bairro.'},
 pc(){S.cash-=1800;S.pc=1;return diz('Computador instalado: agora dá para comprar sem sair da oficina.')},
 banco(v){v=+v;if(bDiv()||v>bLimite())return '';S.cash+=v;S.divs.push({k:2,d:30,v:Math.round(v*bFator()/30)});return diz(`Empréstimo de ${$$(v)} na conta.`)},
 quitar(){const d=bDiv();if(!d||S.cash<d.v*d.d)return '';S.cash-=d.v*d.d;S.divs=S.divs.filter(x=>x!==d);return diz('Empréstimo quitado.')},
 cadeira(){S.cash-=250;S.cad=1;for(const j of S.jobs)if(j.st==='novo'){j.esp*=2;j.e0*=2}return diz('Cadeiras de espera na oficina: a clientela aguenta o dobro.')},
 uniforme(){S.cash-=180;S.uni=1;respd(9);return diz('Equipe de uniforme novo!')},
 adm(fx='n'){if(!FAIXA[fx])fx='n';S.cash-=FAIXA[fx].p;S.adm=1;S.admN=fx==='x'?3:1;S.admF=contrata_(novaF('adm',fx),fx);S.admFx=fx;atende();return diz('Administrativo '+FAIXA[fx].n.toLowerCase()+' contratado.')},
 tiraAdm(){return A.demitir('adm')},
 // cursos: paga na matrícula; só aula vencida conta; abandonar perde tudo
 matricula(k,t,a){if(semVaga(k,t,a))return '';const p=pessoa_(k);S.cash-=t==='tec'?CTEC:FAC[a].p;p.f.cur={t,a,n:0};const h=foraH(p.f);return diz(`${p.n==='Você'?'Você entrou':p.n+' entrou'} em ${nomeC_(p.f.cur)}.${h?` Fica fora ${h} h por dia até formar.`:''}`)},
 abandona(k){const p=pessoa_(k);if(!p?.f.cur)return '';const n=nomeC_(p.f.cur);p.f.cur=null;return diz(`${p.n} abandonou: ${n}. O dinheiro não volta.`)},
 aula(ok){const u=S.aula;S.aula=0;const p=u&&pessoa_(u.k),c=p?.f.cur;if(!c)return '';if(!ok)return 'Aula perdida. Dá para tentar de novo outra noite.';if(++c.n<metaC(c))return `Aula ${c.n} de ${metaC(c)} concluída.`;
  const eu_=p.k==='eu';p.f.cur=null;if(c.t==='tec')p.f.tc[c.a]=(p.f.tc[c.a]||0)+1;else{p.f.fac[c.a]=1;if(c.a==='eng'){const x=eu_?S.xp:p.f.xp;for(const q in EQ)x[q]=Math.max(x[q]||0,eu_?6:3)}}
  S.evs.push({id:'msg',c:{t:eu_?'Você se formou!':p.n+' se formou!',d:c.t==='tec'?`${nomeC_(c)}: +2 pontos em ${AREAS[c.a]}.`:`${FAC[c.a].n}: +7 pontos em ${GRP[c.a].map(x=>AREAS[x]).join(', ').replace(/, ([^,]*)$/,' e $1')}.${c.a==='eng'?` Todos os aparelhos a partir do nível ${eu_?3:2}.`:''}`,formou:1}});return diz(`${p.n==='Você'?'Você se formou':p.n+' se formou'}: ${nomeC_(c)}.`)},
 contratar(fx='n'){S.cash-=FAIXA[fx].p;S.tecs.push({f:contrata_(novaF('eng',fx),fx),fx,n:['Jéssica','Breno','Nina','Rui','Suely'].find(n=>!S.tecs.some(t=>t.n===n)),j:0});return diz('Técnico '+FAIXA[fx].n.toLowerCase()+' contratado.')},
 demitir(n){const p=pessoa_(n);if(!p)return '';S.cash-=multaD(p.f);saiDe(n);return diz(p.n+' saiu da empresa.')},
 aumento(k){const p=pessoa_(k),f=p?.f;if(!f||k==='eu')return '';if(f.sai){f.sal=Math.max(f.sal,vale(f));f.sai=0}else f.sal+=20;f.ok=S.h+100;return diz(`${p.n} agora ganha ${$$(f.sal)} por dia. Sem risco de sair por 10 dias.`)},
 preço(id){return EB(id).p*(S.port.includes(id)?.75:1)},
 abrirEmp(id){S.cash-=A.preço(id);S.emp.push({u:S.uid++,id,nv:1,es:85,pol:'par'});if(RAMO[id]&&!S.port.includes(id))S.port.push(id);if(RAMO[id]){S.aut[id]=Math.max(S.aut[id]||0,14);povoa(id)}if(id==='fab'&&!S.fim){S.fim=dia();ev('fim')}return diz('Nova empresa: '+EB(id).n)},
 melhorar(u){const e=S.emp.find(e=>e.u==u);S.cash-=custoUp(e);e.nv++;if(RAMO[e.id])povoa(e.id);return diz(EB(e.id).n+' subiu para o nível '+e.nv)},
 revisar(u){const e=S.emp.find(e=>e.u==u);S.cash-=custoRev(e);e.es=100;return 'Casa em ordem.'},
 vender(u){const e=S.emp.find(e=>e.u==u),v=valor(e);S.cash+=v;S.emp=S.emp.filter(x=>x!==e);return diz(`Vendeu ${EB(e.id).n} por ${$$(v)}`)},
 pol(u,p){S.emp.find(e=>e.u==u).pol=p}};
const totalC=c=>Object.keys(c).reduce((a,k)=>a+(TOOLS[k]?precoF(k,c[k]):k==='est'?precoL(c.est):VAGA[S.vg+1][1]),0);
const custoUp=e=>EB(e.id).p*.45*e.nv,custoRev=e=>EB(e.id).p*.0025*(100-e.es);
const EX=j=>({limpo:{n:'Limpeza completa',h:tem('cuba')?.25:.75,c:10,cf:1,ok:'Ficou brilhando.'},acab:{n:'Acabamento e plastificação',h:1.5,c:25,cf:1,ok:'Parece novo.'},frete:{n:'Frete de devolução grátis',h:0,c:40,cf:1,ok:'Entrega combinada.'},...(temCal(j.eq)?{calib:{n:'Calibrar',h:1,c:0,cf:1,ok:'Tudo dentro do ponto.'}}:{}),
 ...(EQ[j.eq].ram==='med'?{ese:tem('analisador')?{n:'ESE com analisador',h:.5,c:5,cf:1,ok:'ESE aprovado, laudo emitido.'}:{n:'ESE só com multímetro',h:4,c:5,cf:tem('multimetro')?.7:0,ok:'Demorou, mas o ESE fechou.',off:!tem('multimetro')}}:{})});
const op=(n,s,f,x)=>({n,s,f,x});const ganha=(p,a,b)=>R()<p?a():b();
const GE=[
 ()=>({t:'ESE para ontem',d:'Uma clínica precisa do ensaio de segurança elétrica em seis equipamentos até amanhã. Paga R$ 1.800.',o:[tem('analisador')?op('Fazer com o analisador','4 h, garantido',()=>{passar(4);S.cash+=1800;respd(3);return 'Laudos entregues. +R$ 1.800'}):op('Encarar só com multímetro',tem('multimetro')?'14 h de trabalho, 50% de terminar a tempo':'Você nem tem multímetro',()=>{passar(14);return ganha(.5,()=>{S.cash+=1800;respd(4);return 'No limite! +R$ 1.800'},()=>{respd(-5);return 'Não deu tempo. Perdeu o serviço e respeito.'})},!tem('multimetro')),op('Recusar','Sem risco',()=>'Ficou para a próxima.')]}),
 ()=>({t:'Assina aqui rapidinho?',d:'Um cliente oferece R$ 900 por um laudo sem você testar o equipamento.',o:[op('Assinar','Dinheiro agora, 35% de a fiscalização descobrir',()=>{S.cash+=900;if(R()<.35)S.pend.push({t:S.h+rnd(10,50),id:'fisc'});return '+R$ 900. E um frio na barriga.'}),op('Recusar','A fama de sério corre',()=>{respd(2);return 'Seu respeito subiu.'})]}),
 ()=>{const c=r10(250+S.cash*.04);return{t:'Lote misterioso',d:`Um vendedor oferece uma caixa fechada de peças por ${$$(c)}. “Só coisa boa.”`,o:[op('Comprar no escuro','45% de render o triplo',()=>{S.cash-=c;return ganha(.45,()=>{S.cash+=c*3;return 'Peças novas! Revendeu por '+$$(c*3)},()=>'Sucata molhada.')},S.cash<c),op('Deixar passar','',()=>'Passou.')]}},
 ()=>({t:'Acabou a energia',d:'A rua inteira está no escuro.',o:[op('Alugar um gerador','R$ 150, sem perder tempo',()=>{S.cash-=150;return 'O gerador salvou o dia.'}),op('Esperar voltar','Perde 4 h',()=>{passar(4);return 'Voltou quatro horas depois.'})]}),
 ()=>({t:'O concorrente baixou o preço',d:'A oficina da esquina está cobrando 30% a menos e falando mal de você.',o:[op('Ignorar e fazer bem-feito','60% de ganhar respeito',()=>ganha(.6,()=>{respd(3);return 'Os clientes dele estão vindo para cá.'},()=>{respd(-2);return 'Alguns clientes foram embora.'})),op('Fazer um mutirão de revisão','R$ 200 e 3 h, respeito certo',()=>{S.cash-=200;passar(3);respd(4);autd(S.base,5);criar();return 'O mutirão encheu a oficina.'})]}),
 ()=>({t:'Curso de fim de semana',d:'O fabricante oferece treinamento no seu ramo.',o:[op('Fazer o curso','R$ 350 e 5 h, ganha experiência',()=>{S.cash-=350;passar(5);for(const k of Object.keys(EQ).filter(k=>EQ[k].ram===S.base).slice(0,3))xp(k,2.5);return 'Agora você trabalha mais rápido neles.'}),op('Aprender apanhando','Grátis',()=>'A bancada ensina também.')]})];
const CE=[
 (e,b)=>{const g=r10(b.l*4);return{t:'Pedido grande',d:'Um condomínio quer tudo pronto até sexta. Vai exigir hora extra da equipe.',o:[op('Aceitar',`65% de ganhar ${$$(g)}, senão a equipe quebra`,()=>ganha(.65,()=>{S.cash+=g;e.es-=8;return '+'+$$(g)},()=>{e.es-=28;respd(-2);return 'Não deram conta. A estrutura sofreu.'})),op('Recusar','Nada muda',()=>'A equipe agradeceu.')]}},
 (e,b)=>{const c=r10(b.l*1.8);return{t:'Equipamento principal quebrou',d:'Sem ele, a equipe trabalha pela metade.',o:[op('Comprar peça original',$$(c*1.6)+', resolvido',()=>{S.cash-=c*1.6;return 'De volta ao normal.'}),op('Peça paralela',$$(c*.7)+', 25% de piorar',()=>{S.cash-=c*.7;return ganha(.75,()=>'Funcionou.',()=>{e.es-=25;return 'Durou uma tarde.'})}),op('Gambiarra','Grátis, 55% de piorar muito',()=>ganha(.45,()=>'Inacreditável: segurou.',()=>{e.es-=40;respd(-3);return 'Pegou fogo. Literalmente.'}))]}},
 (e,b)=>{const c=r10(b.l*2.2);return{t:'Seu melhor técnico recebeu proposta',d:'O concorrente ofereceu mais.',o:[op('Cobrir a proposta',$$(c),()=>{S.cash-=c;e.es+=5;return 'Ele ficou, e feliz.'}),op('Deixar ir','Estado cai 22 pontos',()=>{e.es-=22;return 'Vai fazer falta.'}),op('Prometer aumento depois','50% de colar',()=>ganha(.5,()=>'Ele acreditou.',()=>{e.es-=30;return 'Saiu e levou um colega.'}))]}},
 (e,b)=>{const v=r10(valor(e)*rnd(1.12,1.5));return{t:'Proposta de compra',d:`Um grupo oferece ${$$(v)}. Pelo mercado, ela vale ${$$(valor(e))}.`,o:[op('Vender','Dinheiro para algo maior',()=>{S.cash+=v;S.emp=S.emp.filter(x=>x!==e);return diz(`Vendeu ${b.n} por ${$$(v)}`)}),op('Pedir 20% a mais','35% de aceitarem, senão desistem',()=>ganha(.35,()=>{S.cash+=v*1.2;S.emp=S.emp.filter(x=>x!==e);return diz('Fechou por '+$$(v*1.2))},()=>'Desistiram do negócio.')),op('Não está à venda','',()=>'Seguimos.')]}},
 (e,b)=>{const c=r10(b.l*2.5);return{t:'Fiscalização na porta',d:'Faltam documentos de segurança do trabalho.',o:[op('Regularizar',$$(c),()=>{S.cash-=c;e.es+=8;return 'Tudo em dia.'}),op('Tentar adiar','50% de multa dobrada',()=>ganha(.5,()=>'Ganhou mais um tempo.',()=>{S.cash-=c*2;respd(-3);return 'Multa de '+$$(c*2)}))]}},
 (e,b)=>({t:'Cliente furioso nas redes',d:'O vídeo do conserto malfeito já tem 80 mil visualizações.',o:[op('Refazer e pedir desculpas',$$(b.l),()=>{S.cash-=b.l;respd(2);return 'Virou elogio.'}),op('Responder à altura','30% de viralizar a seu favor',()=>ganha(.3,()=>{respd(6);return 'A internet ficou do seu lado.'},()=>{respd(-7);e.es-=10;return 'Piorou muito.'}))]})];
function vantagem(i){if(i===0&&TOOLS.torx)S.fer.torx={m:'b',r:30};if(i===2)S.resp=clamp(S.resp+5,0,100)}
const VANT=['Começa com a chave Torx','Testes 10% mais rápidos','Começa com +5 de respeito','Lotes de peças 10% mais baratos','Faixa verde dos parafusos maior','Uma pergunta a mais por cliente'];
let ui_dk='';
const PERS=[{n:'Téo',s:1,h:0,a:0,p:2,c:0,r:7},{n:'Bia',s:0,h:3,a:1,p:4,c:0,r:1},{n:'Nico',s:1,h:4,a:3,p:0,c:2,r:5},{n:'Yara',s:0,h:5,a:4,p:3,c:0,r:3},{n:'Dante',s:1,h:2,a:1,p:5,c:0,r:2},{n:'Cida',s:0,h:2,a:3,p:1,c:4,r:6}];
const EVT={
 contrato:k=>{const c=cliente(k.cid);if(!c||S.ctr)return null;return{t:'Proposta de contrato',d:`${nomeC(c)} quer mandar ${k.n} equipamentos, um por dia. Complexidade ${['simples','média','alta'][k.nv-1]}. ${$$(k.v)} fixo por equipamento, não importa o defeito. Se a bancada estiver cheia quando um chegar, perde o contrato. Começa amanhã. O último tem um dia para ficar pronto.`,ctr:k,o:[op('Aceitar o contrato',`${k.n} × ${$$(k.v)}`,()=>{S.ctr={...k,ent:0,ok:0,fim:(dia()+k.n)*10};return 'Contrato fechado. O primeiro chega amanhã.'}),op('Agora não','',()=>'Fica para a próxima.')]}},
 quem:()=>({t:'Quem vai abrir a oficina?',d:'Escolha o seu personagem para esta partida.',quem:1,o:PERS.map((p,i)=>op(p.n,VANT[i],()=>{S.eu=i;vantagem(i);ev('nome');return ''}))}),
 nome:()=>({t:'Mestre da Gambiarra',d:'Escolha o nome da sua assistência.',o:NOMEL.map(n=>op(n,'',()=>{S.nome=n;ev('ramo');return ''}))}),
 ramo:()=>({ramo:1,t:'Assistência de quê?',d:'A primeira é por sua conta. Os outros ramos você compra depois.',o:Object.entries(BASE).map(([k,b])=>op(RAMO[k][0].toUpperCase()+RAMO[k].slice(1),`<b>${b.dif}.</b> ${b.d}. Caixa: ${$$(b.cx)}`,()=>{S.base=k;S.port=[k];S.cash=b.cx;S.aut={[k]:b.aut};povoa(k);ev('intro');return ''}))}),
 intro:()=>({t:S.nome,leg:1,d:'São só 10 pessoas na sua região, e cada uma se lembra de você. Repare na cara e no que elas pedem:',o:[op('Abrir as portas','',()=>{const e=Object.keys(EQ).filter(k=>EQ[k].ram===S.base&&!EQ[k].req);criar({eq:e[0],t:1,ur:0});criar({eq:S.base==='med'?'cafe':e[1],t:1,ur:1});return 'Seus primeiros clientes chegaram.'})]}),
 aperto:()=>S.cash>=0?null:({t:'Entrou no vermelho',d:`O caixa está em ${$$(S.cash)}. Se o dia virar assim, a próxima oferta do banco vem com juros bem maiores.`,o:[...(S.divs.some(d=>d.k===0)?[]:[oferta(0)]),...vendeF(),op('Seguir sem empréstimo','',()=>'Ainda dá tempo de virar.')]}),
 verm:()=>S.cash>=0?null:({t:'Dia fechado no vermelho',d:`O caixa está em ${$$(S.cash)}. Se amanhã fechar assim de novo, acabou.`,o:[...(S.divs.some(d=>d.k===1)?[]:[oferta(1)]),...vendeF(),op('Dar um jeito até amanhã','',()=>'Um dia para virar o jogo.')]}),
 falencia:()=>({t:'Fechou as portas',d:`Dois dias seguidos no vermelho. ${S.nome} durou ${dia()-1} dias e fez ${S.feitos} ${S.feitos===1?'conserto':'consertos'}.`,o:[op('Começar de novo','',()=>{S=novo();return ''})]}),
 sair:c=>{const p=pessoa_(c.k),f=p?.f;if(!f||f.sai)return null;const v=vale(f),av=()=>{f.sai=(Math.floor(S.h/10)+2)*10;return p.n+' sai em 2 dias.'};return{t:p.n+' recebeu proposta',d:`Ganha ${$$(f.sal)} por dia e o mercado paga ${$$(v)}. Quer sair em 2 dias.`,o:[op('Cobrir a proposta',`Diária sobe para ${$$(v)}`,()=>{f.sal=Math.max(f.sal,v);f.ok=S.h+100;return p.n+' ficou, e feliz.'}),op('Prometer aumento','50% de chance de ficar mais 10 dias',()=>ganha(.5,()=>{f.ok=S.h+100;return p.n+' acreditou. Por enquanto.'},av)),op('Deixar ir','Leva junto o que aprendeu',av)]}},
 // noite: um minigame por noite, de uma pessoa só
 noite:()=>{const l=alunos();return l.length?{t:'Noite do dia '+(dia()-1),d:'Oficina fechada. Só dá tempo de uma aula por noite.',o:[...l.map(p=>op(`${p.k==='eu'?'Estudar':'Ajudar '+p.n}: ${nomeC_(p.f.cur)}`,`Aula ${p.f.cur.n+1} de ${metaC(p.f.cur)}: ${AREAS[aulaDe(p.f.cur)]}`,()=>{S.aula={k:p.k,a:aulaDe(p.f.cur),d:p.f.cur.t==='fac'?1:0};return ''})),op('Dormir','',()=>'Bom dia! Oficina aberta.')]}:null},
 msg:c=>({t:c.t,d:c.d,o:[op('Entendi','',()=>'')]}),
 entrega:c=>({t:`${c.cli}: ${c.hu>0?'“Ficou ótimo!”':c.hu<0?'“Nunca mais!”':'“Hum… tá bom.”'}`,d:[c.mu,c.ind>1?'Trouxe dois conhecidos!':c.ind?'Trouxe um conhecido!':'',c.faltou?.length?'Faltou: '+c.faltou.join(', ')+'.':''].filter(Boolean).join(' ')||c.n+' entregue.',ls:c.ls,rec:c.pr+c.bonus,o:[op('Próximo','',()=>'')]}),
 volta:c=>{const or=c.mo==='orig'&&!c.pior,cp=or?0:c.cp*.42*(c.pior||c.mo==='raiz'?2.4:1),h=c.pior||c.mo==='raiz'?4:2;return{t:c.pior?'Voltou, e pior':'Voltou na garantia',d:`${c.n} de ${c.cli}. `+({nunca:'Nunca chegou a funcionar: o defeito era outro.',raiz:'A peça nova queimou também. A causa continuava lá.',orig:'A peça original falhou. Acontece.',par:'A peça paralela não aguentou.',gam:'A gambiarra abriu o bico.',rep:'O reparo não durou.',cal:'O ajuste escapou.',calib:'Saiu fora do ponto: faltou calibrar.'}[c.mo])+(c.pior?' E levou outra peça junto.':'')+' '+(c.mu||''),o:[op('Refazer de graça',or?'A garantia cobre a peça':$$(cp),()=>{S.cash-=cp;passar(h);respd(or?.5:-1);return 'Refeito e devolvido.'}),op('Devolver o dinheiro',$$(c.pr),()=>{S.cash-=c.pr;respd(-1);return 'Dinheiro devolvido.'}),op('“Foi mau uso”','Quase nunca cola',()=>ganha(.25,()=>'Ele acreditou.',()=>{respd(-8);const x=cliente(c.cid);return 'Ele contou para todo mundo. '+(x&&!x.fora?muda1(x,1):'')}))]}},
 incid:c=>{const m=r10(Math.max(400,S.cash*.12));return{t:'Choque elétrico na clínica',d:`${c.n} de ${c.cli} deu choque num funcionário. Ninguém se feriu com gravidade, mas não havia ESE.`,o:[op('Assumir e indenizar',$$(m),()=>{S.cash-=m;respd(-4);return 'Assumiu a responsabilidade.'}),op('Negar','70% de virar processo',()=>ganha(.3,()=>{respd(-3);return 'O assunto esfriou.'},()=>{S.cash-=m*2.5;respd(-12);return 'Processo perdido: '+$$(m*2.5)}))]}},
 fisc:()=>({t:'Descobriram o laudo',d:'A fiscalização encontrou sua assinatura num equipamento nunca testado.',o:[op('Pagar a multa','R$ 2.000 e respeito',()=>{S.cash-=2000;respd(-14);return 'A lição saiu cara.'})]}),
 port:c=>({t:'Virou especialidade?',d:`De tanto aparecer, você já entende de ${RAMO[c.r]}. Incluir no portfólio?`,o:[op('Incluir','Mais clientes do ramo e 25% de desconto para abrir a empresa',()=>{if(!S.port.includes(c.r))S.port.push(c.r);return diz('Portfólio ampliado: '+RAMO[c.r])}),op('Manter o foco','Eles continuam aparecendo de vez em quando',()=>{S.ramo[c.r]=-2;return 'Foco no que você conhece.'})]}),
 fim:()=>({t:'De duas chaves a uma fábrica',d:`Você chegou lá no dia ${S.fim}, com ${S.feitos} consertos feitos à mão.`,o:[op('Continuar jogando','',()=>'A fábrica é sua.')]}),
 emp:c=>{const e=S.emp.find(e=>e.u===c.u);if(!e)return null;const b=EB(e.id),x=CE[c.k](e,b);return{...x,t:x.t,sub:b.n}},
 ger:c=>GE[c.k]()};
let evAtual=null;
function evento(){while(S.evs.length){if(!evAtual){evAtual=EVT[S.evs[0].id](S.evs[0].c||{});if(!evAtual){S.evs.shift();continue}}return evAtual}return null}
function responde(i){const e=evAtual,o=e.o[i];S.evs.shift();evAtual=null;const m=o.f();for(const x of S.emp)x.es=clamp(x.es,15,100);return m}
function migra(s){if(!s||s.v!==4)return novo();s={...novo(),...s};
 // a autoclave trocou o sensor pelo pressostato
 for(const j of [...s.jobs,...s.pend.filter(p=>p.id==='dev').map(p=>p.c.j)])if(j.eq==='auto'&&!j.m2){j.m2=1;const f=x=>x==='sen'?'pre':x;j.def=f(j.def);j.esc=f(j.esc);j.par=f(j.par);j.hip=j.hip.map(f);if(!j.ft?.plug&&j.st==='diag'){j.ft={};j.amb=0;j.ab=false;j.dz=null}}
 // e depois ganhou dois modelos por dentro
 for(const j of [...s.jobs,...s.pend.filter(p=>p.id==='dev').map(p=>p.c.j)])if(j.eq==='auto'&&!j.m3){j.m3=1;j.mod='p';j.look=s.look.indexOf('p');if(j.st==='diag'&&!j.seg){j.ft={};j.amb=0;j.ab=false;j.dz=null;j.quente=0;j.hip=EQ.auto.d.map(d=>d[0])}}
 // os outros médicos ganharam dois modelos e defeitos novos
 for(const j of [...s.jobs,...s.pend.filter(p=>p.id==='dev').map(p=>p.c.j)])if(['foto','ultra','bist','incu'].includes(j.eq)&&!j.m5){j.m5=1;j.look=0;j.mod=j.eq==='foto'?'b':s.lk[j.eq][0];const l=DM[j.mod];j.def=l.includes(j.def)?j.def:l[0];j.esc=j.esc?j.def:null;j.hip=EQ[j.eq].d.map(d=>d[0]);j.nv=1;j.par=j.amb=j.raiz=j.dois=j.pista=j.tipo=0;j.ft={};j.lig={};if(j.st==='diag'){j.ab=false;j.dz=null}prep(j)}
 // estoque agora é de originais ou paralelas; reparo e calibração saíram da escolha da peça
 if(s.adm&&!s.admN)s.admN=1;for(const j of [...s.jobs,...s.pend.filter(p=>p.id==='dev').map(p=>p.c.j)]){const ok=x=>EQ[j.eq].d.some(d=>d[0]===x);if(!ok(j.def)){j.def={fus:'res',dia:'pre'}[j.def]||EQ[j.eq].d[0][0];if(j.mod&&!DM[j.mod].includes(j.def))j.def=DM[j.mod][0]}if(j.hip)j.hip=j.hip.filter(ok);if(j.hip&&!j.hip.includes(j.def))j.hip.push(j.def);if(j.esc&&!ok(j.esc))j.esc=j.def;if(j.dois&&!ok(j.dois))j.dois=0;if(j.raiz&&!ok(j.raiz))j.raiz=0}
 if(s.ctr===undefined)s.ctr=null;
 if(!s.lk.moto)s.lk.moto=mist(['u','u','x','x']);
 if(!s.lk.split){s.lk.split=mist(['c','c','w','w']);s.lk.gela=mist(['h','h','q','q'])}
 if(s.emprest>0)s.divs=[{k:0,d:s.emprest,v:90}];s.emprest=0;
 for(const j of [...s.jobs,...s.pend.filter(p=>p.id==='dev').map(p=>p.c.j)])if(['cafe','fryer','split','jan','freezer','gela','moto','bike'].includes(j.eq)&&!j.mod){j.m5=1;j.look=0;j.mod=ONE[j.eq]||(VIS[j.eq]||[s.lk?.[j.eq]?.[0]])[0];if(!DM[j.mod].includes(j.def))j.def=DM[j.mod][0];j.esc=j.esc?j.def:null;j.hip=EQ[j.eq].d.map(d=>d[0]);j.ft={};j.nv=1;j.par=j.amb=j.raiz=j.dois=j.pista=0;if(j.st==='diag'){j.ab=false;j.dz=null}prep(j)}
 // cada um ganhou a sua ficha: quem já trabalhava vira diplomado; a recepção mantém o nível que tinha
 for(const t of s.tecs)if(!t.f){t.f={g:'eng',p:{},tc:{ele:2,mec:2},fac:{},cur:null,xp:{}};t.fx='d';for(const k in EQ)if(EQ[k].ram===s.base)t.f.xp[k]=3}
 if(s.adm&&!s.admF){const n=s.admN||1,q=n>1?2:0;s.admF={g:'adm',p:{neg:n>3?5:n>2?4:0},tc:{neg:q,mkt:q,ges:q,lid:q},fac:{},cur:null,xp:{}};s.admFx=n>2?'x':n>1?'d':'n';s.admN=n>2?3:1}s.admC=0;
 for(const [f,fx] of [...s.tecs.map(t=>[t.f,t.fx]),[s.adm?s.admF:null,s.admFx]])if(f&&f.sal==null)Object.assign(f,{sal:FAIXA[fx||'d'].s,d0:Math.floor(s.h/10)+1,ok:s.h+100,sai:0});
 if(s.est.orig==null)s.est={orig:0,par:s.est.n||0};for(const j of s.jobs)if(j.pe==='rep'||j.pe==='cal')j.pe='par';return s}
//FIM ENGINE
