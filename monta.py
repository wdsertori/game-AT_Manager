pre="""<script>{
const $=s=>document.querySelector(s),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ui={tab:'oficina',job:0,sel:0,pe:'orig',o:'p',sub:'t',aba:'',pg:0,abrir:0,med:'',cart:{},mr:'',cl:0,pc:'',par:'',ch:'',vista:'',tr:[],fer:'mao',gra:'',pop:'',zoom:0,conf:'',run:false,busy:false,fx:'',msg:''};
const CH='jogo-manutencao-v4',salva=()=>{try{localStorage.setItem(CH,JSON.stringify(S));localStorage.setItem('cg-salvo-em',String(Date.now()))}catch(e){}if(typeof salvaNuvem==='function')salvaNuvem()};
"""
L=lambda f:open(f).read()
open('index.html','w').write((L('head.html')+'<script>\n'+L('kit_iso.js')+'\n</script>\n<script>\n'+L('kit_chibi.js')+'\n</script>\n<script>\n'+L('abertura.js')+'\n</script>\n<script>\n'+L('eng.js')+'</script>\n'+pre+L('sp.js')+L('sala.js')+L('cid_dados.js')+L('cidade.js')+L('mini.js')+L('ui.js')).replace('</body></html>',L('nuvem.html')+'</body></html>'))
