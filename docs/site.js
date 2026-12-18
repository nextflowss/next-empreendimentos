'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const safe=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mobile=matchMedia('(max-width:760px)'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const header=$('header'),menu=$('#menu'),wizard=$('#wizard'),stage=$('#stage'),viewer=$('#viewer'),gallery=$('#portfolio');
const phone='5598991358067';
const message=s=>'https://wa.me/'+phone+'?text='+encodeURIComponent('Olá, Next Engenharia! '+s);
const tracking=(event,source,service)=>{
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({event,origem:source,servico:service});
};
function toggleMenu(v){
 header.classList.toggle('open',v);menu.setAttribute('aria-expanded',v);
 menu.setAttribute('aria-label',v?'Fechar menu':'Abrir menu');
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'));
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))toggleMenu(false);
 const link=e.target.closest('[data-contact]');
 if(link)tracking('whatsapp_click',link.dataset.contact,state.flow||campaign||'geral');
});
header.onfocusout=e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))toggleMenu(false)};
const nav=all('nav a');
function scrollState(){
 const idx=nav.findLastIndex(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.39);
 nav.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',scrollState,{passive:true});
window.addEventListener('resize',scrollState);scrollState();
function compare(el,x){
 const range=el.querySelector('input');
 range.value=Math.round(x);
 range.setAttribute('aria-valuetext',Math.round(x)+'% antes, '+(100-Math.round(x))+'% depois');
 el.style.setProperty('--at',x+'%');
 const w=el.clientWidth;
 el.querySelector('.before').hidden=w*x/100<85;
 el.querySelector('.after').hidden=w*(1-x/100)<(el.id==='cover'?148:100);
}
const cover=$('#cover'),range=cover.querySelector('input'),motion=$('.motion');
for(const staticCompare of all('[data-static-compare]')){
 const control=staticCompare.querySelector('input');
 const redraw=()=>compare(staticCompare,Number(control.value));
 control.addEventListener('input',redraw);
 window.addEventListener('resize',redraw,{passive:true});
 redraw();
}

let anim,visible=true,playing=!reduce.matches,phase=0,lastTime=0,position=37;
function tick(time){
 if(lastTime)phase+=Math.min(50,time-lastTime)/1000;
 lastTime=time;
 const progress=(phase%13)/13;
 const step=progress<.36?progress/.36:progress<.5?1:progress<.86?(1-(progress-.5)/.36):0;
 const fraction=(1-Math.cos(Math.PI*step))/2;
 position=37+(mobile.matches?17:25)*fraction;
 compare(cover,position);
 anim=requestAnimationFrame(tick);
}
function animate(){
 cancelAnimationFrame(anim);lastTime=0;
 motion.innerHTML=icon(playing?'pause':'play');motion.setAttribute('aria-label',playing?'Pausar comparação':'Reproduzir comparação');
 if(playing&&visible&&!cover.hidden&&!document.hidden&&!wizard.open&&!viewer.open)anim=requestAnimationFrame(tick);
}
range.onpointerdown=()=>{playing=false;animate()};
range.oninput=()=>{playing=false;animate();position=+range.value;compare(cover,position)};
range.onkeydown=()=>{playing=false;animate()};
motion.onclick=()=>{playing=!playing;phase=0;animate()};
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;animate()}).observe(cover);
document.addEventListener('visibilitychange',animate);
compare(cover,position);animate();
const showcaseButtons=all('[data-showcase]');
showcaseButtons.forEach(b=>b.addEventListener('click',()=>{
 const mode=b.dataset.showcase;
 showcaseButtons.forEach(c=>c.setAttribute('aria-pressed',c===b));
 all('[data-showcase-panel]').forEach(el=>el.hidden=el.dataset.showcasePanel!==mode);
 if(mode==='obra')compare(cover,position);
 const comparison=all('[data-static-compare]').find(el=>el.dataset.showcasePanel===mode);
 if(comparison)compare(comparison,Number(comparison.querySelector('input').value));
 animate();
}));
const projectChoices=all('[data-project-view]');
projectChoices.forEach(b=>b.addEventListener('click',()=>{
 const plan=b.dataset.projectView==='planta';
 const img=$('#hero-project-image');
 img.src=plan?'assets/brisa-planta.webp':'assets/brisa-maquete.webp';
 img.alt=plan?'Planta baixa da Casa Maracaju':'Maquete 3D mobiliada da Casa Maracaju';
 projectChoices.forEach(c=>c.setAttribute('aria-pressed',c===b));
}));


// Alterna os dois ângulos do complexo esportivo enquanto o bloco está visível.
const methodRotator=$('#complexo-vistas'), methodPlay=methodRotator?.querySelector('button');
if(methodPlay){
 const images=[...methodRotator.querySelectorAll('img')];
 let showSecond=false, active=!reduce.matches, inView=false, timer=null;
 const advance=()=>{
  showSecond=!showSecond;
  methodRotator.classList.toggle('second-view',showSecond);
  images.forEach((img,i)=>img.setAttribute('aria-hidden',String(i!==Number(showSecond))));
 };
 const sync=()=>{
  clearInterval(timer);
  if(active&&inView&&!document.hidden)timer=setInterval(advance,4500);
  methodPlay.innerHTML=icon(active?'pause':'play');
  methodPlay.setAttribute('aria-label',active?'Pausar alternância de fotos':'Reproduzir alternância de fotos');
 };
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()},{threshold:.2}).observe(methodRotator);
 document.addEventListener('visibilitychange',sync);
 reduce.addEventListener('change',()=>{active=!reduce.matches;sync()});
 methodPlay.addEventListener('click',()=>{active=!active;if(active)advance();sync()});
 methodPlay.hidden=false;
 sync();
}

// Registros fornecidos pelo engenheiro. Não atribuir endereços ou datas sem confirmação.
const shots=[
 ['estrutura','Estruturas metálicas','Montagem de cobertura','Treliças metálicas brancas apoiadas sobre pilares, antes da instalação da cobertura.'],
 ['quadra','Esporte e lazer','Quadra e campo society','Passeio pela quadra azul e pelo campo de futebol cercado.'],
 ['concreto','Construção civil','Concretagem de laje','Equipe trabalhando na concretagem sobre a armadura da laje.'],
 ['canteiro','Execução de obra','Alvenaria em andamento','Vista elevada das paredes de tijolo e pilares no canteiro.'],
 ['fundacao','Infraestrutura','Execução de fundações','Fôrmas de madeira e armaduras da fundação.'],
 ['campo','Esporte e lazer','Campo de futebol','Gramado sintético com marcação de linhas e alambrado.'],
 ['gramado','Esporte e lazer','Instalação do gramado','Aplicação de areia sobre o gramado sintético.'],
 ['praca','Urbanização','Praça e área de lazer','Praça com bancos, jardins e quadra.']
];
const media=(s,big)=>s[0]==='quadra'?'<video src="assets/quadra.mp4" poster="assets/quadra.webp" aria-label="'+s[3]+'" muted loop playsinline preload="metadata" '+(big?'controls':'')+'></video>':'<img src="assets/'+s[0]+'.webp" alt="'+s[3]+'" '+(big?'':'loading="lazy"')+'>';
gallery.innerHTML=shots.map((s,i)=>'<div class="piece"><button data-index="'+i+'" aria-label="Ampliar '+s[2]+'">'+media(s,false)+'<span class="cap"><small>'+s[1]+'</small>'+s[2]+'</span><svg class="ico expand" aria-hidden="true"><use href="#expand"/></svg></button>'+(s[0]==='quadra'?'<button class="circle media-control" aria-label="Reproduzir vídeo">'+icon('play')+'</button>':'')+'</div>').join('');
const strip=$('#case-strip');
if(strip){
 const cards=[...strip.querySelectorAll('.case-card')];
 const controls=all('[data-case-step]');
 const leftOf=i=>cards[i].offsetLeft-cards[0].offsetLeft;
 const update=()=>{controls[0].disabled=strip.scrollLeft<2;controls[1].disabled=strip.scrollLeft>=strip.scrollWidth-strip.clientWidth-2};
 controls.forEach(b=>b.onclick=()=>{
  const direction=Number(b.dataset.caseStep);
  let i=0;
  if(direction>0){i=cards.findIndex((_,j)=>leftOf(j)>strip.scrollLeft+4);if(i<0)i=cards.length-1}
  else{i=cards.findLastIndex((_,j)=>leftOf(j)<strip.scrollLeft-4);if(i<0)i=0}
  strip.scrollTo({left:leftOf(i),behavior:reduce.matches?'instant':'smooth'});
 });
 strip.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update,{passive:true});update();
}
const clip=gallery.querySelector('video'),control=$('.media-control');
let hasClip=false,allowClip=!reduce.matches,current=0;
function clipState(){
 const canPlay=hasClip&&allowClip&&!document.hidden&&!viewer.open&&!wizard.open;
 if(canPlay)clip.play().catch(()=>{});else clip.pause();
}
function updateClip(){control.innerHTML=icon(clip.paused?'play':'pause');control.setAttribute('aria-label',clip.paused?'Reproduzir vídeo':'Pausar vídeo')}
clip.onplay=clip.onpause=updateClip;
control.onclick=()=>{allowClip=clip.paused;clipState()};
new IntersectionObserver(([e])=>{hasClip=e.intersectionRatio>.28;clipState()},{threshold:[0,.28]}).observe(clip);
reduce.onchange=()=>{playing=allowClip=!reduce.matches;animate();clipState()};
document.addEventListener('visibilitychange',clipState);
all('[data-slide]').forEach(b=>b.onclick=()=>{
 const dir=+b.dataset.slide, mx=gallery.scrollWidth-gallery.clientWidth;
 const step=gallery.children[1].offsetLeft-gallery.children[0].offsetLeft;
 let left=gallery.scrollLeft+step*dir;
 if(dir===1&&gallery.scrollLeft>=mx-4)left=0;
 if(dir===-1&&gallery.scrollLeft<4)left=mx;
 gallery.scrollTo({left,behavior:reduce.matches?'instant':'smooth'});
});
function showMedia(i){
 current=(i+shots.length)%shots.length;
 const s=shots[current];$('#media').innerHTML=media(s,true);
 $('#caption').innerHTML=s[2]+'<small>'+s[1]+' · '+(current+1)+' de '+shots.length+'</small>';
 if(!viewer.open)viewer.showModal();
 animate();clipState();
 const video=$('#media video');if(video)video.play().catch(()=>{});
}
all('[data-index]').forEach(b=>b.onclick=()=>showMedia(+b.dataset.index));
all('[data-step]').forEach(b=>b.onclick=()=>showMedia(current+(+b.dataset.step)));
viewer.onclose=()=>{$('#media').replaceChildren();animate();clipState()};
let swipe=null;
$('#media').ontouchstart=e=>{swipe=e.touches[0]};
$('#media').ontouchend=e=>{if(!swipe||e.target.tagName==='VIDEO')return;let dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy))showMedia(current-Math.sign(dx));swipe=null};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}
 if(viewer.open&&e.target.tagName!=='VIDEO'){
   if(e.key==='ArrowRight')showMedia(current+1);
   if(e.key==='ArrowLeft')showMedia(current-1);
 }
});
for(const d of [wizard,viewer]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
}
const definitions={
 obras:['Reformas e construções','O que você planeja fazer?',[
   ['Reformar um ambiente','Conte o que deseja mudar no imóvel.','reforma','camera'],
   ['Construir uma casa','Calcule uma faixa por área e padrão de obra.','construcao','home'],
   ['Outro tipo de obra','Comércio, condomínio, área pública ou ampliação.','outra','layers']
 ]],
 ia:['Automação com IA','O que sua equipe quer automatizar?',[
   ['Diário de obra','Organizar fotos, áudios e mensagens do canteiro.','A equipe registra o avanço e as pendências. A IA organiza as informações em um diário para validação pelo responsável técnico.'],
   ['Compras e requisições','Separar os pedidos por obra e prazo.','Um pedido de material vira uma requisição com quantidade, unidade, destino e data. A equipe confere antes de comprar.'],
   ['Comparação de cotações','Comparar valores, fretes e condições.','As propostas ficam lado a lado, com frete e prazo de entrega. A equipe confirma as especificações antes da decisão.'],
   ['Outra automação','Planejar um fluxo personalizado.','Descreva a tarefa que se repete e as ferramentas que usa hoje. Podemos avaliar um teste com dados de exemplo.']
 ]],
 projetos:['Projetos e orçamentos','Que tipo de projeto ou serviço você precisa?',[
   ['Projeto arquitetônico','Layout e organização dos ambientes.'],
   ['Projeto estrutural','Estrutura para obra nova, ampliação ou intervenção.'],
   ['Projeto de galpão','Projetos para espaços comerciais e industriais.'],
   ['Projeto elétrico','Iluminação, tomadas e distribuição elétrica.'],
   ['Projeto de SPDA','Proteção contra descargas atmosféricas.'],
   ['Projeto hidrossanitário','Instalações de água e esgoto.'],
   ['Conjunto de projetos','Combinar duas ou mais disciplinas.'],
   ['Ainda não sei qual projeto preciso','Receber orientação sobre o que a obra exige.'],
   ['Orçamento detalhado','Separar custos por etapa.','Informe quais etapas serão orçadas e quais projetos já estão disponíveis. O orçamento pode detalhar materiais e mão de obra.'],
   ['Lista de materiais','Levantar quantidades para cotação.','Uma cobertura metálica, por exemplo, pode ter os materiais organizados por trecho. Envie os desenhos disponíveis no WhatsApp.'],
   ['Planejamento da execução','Organizar atividades, prazos e medições.','Conte quais serviços já começaram e se há data prevista para a entrega.']
 ]],
 laudos:['Laudos e perícias','Qual é a finalidade da avaliação?',[
   ['Vistoria de imóvel','Entrega, recebimento ou registro do estado atual.','Informe se é uma casa, apartamento, comércio ou área comum e indique o prazo disponível para vistoria.'],
   ['Laudo técnico','Fissuras, infiltrações ou outras ocorrências.','Descreva o que observou e desde quando. O engenheiro avalia o escopo da vistoria. A foto sozinha não permite concluir a causa ou a segurança do imóvel.'],
   ['Perícia ou assistência técnica','Análise técnica para uma questão específica.','Resuma a finalidade e eventual prazo. A necessidade de documentos e visita será definida com o engenheiro. Evite dados pessoais ou documentos sigilosos neste primeiro contato.'],
   ['Preciso de orientação','Entender qual avaliação solicitar.','Descreva o imóvel e a dúvida principal. O engenheiro pode indicar qual serviço se aplica.']
 ]]
};
const options={
 reforma:[['Leve',500,900,'Pintura, troca de piso, pequenos reparos e revisão de pontos elétricos.'],['Intermediária',900,1800,'Troca de revestimentos, louças, metais, forro ou marcenaria, além de acabamentos.'],['Completa',1800,3500,'Remoções, alterações de layout e renovação elétrica ou hidráulica.']],
 construcao:[['Econômico',1999,2400,'Materiais básicos e soluções simples para uma casa.'],['Normal',2290,2750,'Materiais de linha intermediária e acabamentos de padrão médio.'],['Alto',2839,3410,'Materiais de padrão superior e acabamentos mais elaborados.']]
};
const defaults=()=>({flow:'',area:'',level:1,room:'Sala',palette:0,layer:2,city:'',notes:'',item:null});
let state=defaults(),photo=null,model=null,example=false,ticket=0,action=null;
const request=new URLSearchParams(location.search).get('servico');
const campaign=['ia','projetos','laudos','obras','reforma','construcao','terreno'].includes(request)?request:'';
const heading={reforma:'Simular reforma',construcao:'Construção de casa',outra:'Outro tipo de obra'};
const nameOf=k=>definitions[k]?.[0]||heading[k]||'Next Engenharia';
all('[data-contact]').forEach(a=>a.href=message(campaign?'Tenho interesse em '+({reforma:'reformar um ambiente',construcao:'construir uma casa'}[campaign]||nameOf(campaign).toLowerCase())+'.':'Gostaria de falar com os engenheiros da Next sobre um serviço.'));
function page(label,html,back,wide=false){
 ++ticket;
 wizard.classList.toggle('wide',wide);
 $('#context').textContent=label;
 $('#back').hidden=!back;$('#back').onclick=back;
 stage.innerHTML=html;
 if(!wizard.open)wizard.showModal();
 wizard.scrollTop=0;
 const title=$('#title');
 if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
 animate();clipState();
}
wizard.onclose=()=>{ticket++;stage.replaceChildren();photo=model=null;state=defaults();example=false;action=null;clipState();animate()};
const wa=(txt,label='Continuar no WhatsApp')=>'<a class="btn submit" data-contact="resumo" target="_blank" rel="noopener noreferrer" href="'+message(txt)+'">'+icon('wa')+label+'</a>';
const property=['Casa','Apartamento em condomínio','Casa em condomínio','Área comum de condomínio','Comércio ou escritório','Galpão ou indústria','Terreno','Outro','Ainda não sei'];
const timing=['O quanto antes','Nos próximos 30 dias','Nos próximos 3 meses','Ainda estou planejando'];
const works=[
 ['Reforma','Melhorar ou adaptar um espaço existente.'],
 ['Construção','Começar uma obra ou ampliar o que já existe.'],
 ['Preparar ou murar um terreno','Planejar a preparação, o fechamento ou a futura construção.']
];
const scopes={
 Reforma:['Um ambiente','Vários ambientes','Reforma completa','Ainda não sei'],
 Construção:['Obra nova','Ampliação','Retomar uma obra','Ainda não sei'],
 'Preparar ou murar um terreno':['Muro ou fechamento','Limpeza ou nivelamento','Planejar o que construir','Ainda não sei']
};
let lead={};
function identify(flow){
 const preset=flow==='reforma'?'Reforma':flow==='construcao'?'Construção':flow==='terreno'?works[2][0]:'';
 state.flow=preset?'obras':flow;
 lead={flow:state.flow,goal:preset,property:'',scope:'',city:'',bairro:'',timing:'',notes:'',area:'',front:'',depth:''};
 if(preset){identifyDetails();return}
 identifyGoal();
}
function step(label,title,options,select,back){
 page(label,'<h2 id="title">'+title+'</h2><p>Escolha a opção mais próxima do que você precisa.</p>'+options.map(([name,desc],i)=>'<button type="button" class="choice" data-answer="'+i+'"><span>'+safe(name)+(desc?'<small>'+safe(desc)+'</small>':'')+'</span>'+icon('right')+'</button>').join(''),back);
 all('[data-answer]').forEach(b=>b.onclick=()=>select(options[Number(b.dataset.answer)][0]));
}
function identifyGoal(){
 const def=definitions[lead.flow], isWorks=lead.flow==='obras';
 step('1 de 2 · '+def[0],isWorks?'Você quer reformar ou construir?':def[1],isWorks?works:def[2],v=>{
   if(v!==lead.goal){lead.scope='';lead.property=''}
   lead.goal=v;
   identifyDetails();
 },()=>wizard.close());
}
function field(id,label,placeholder,extra=''){
 return '<label for="'+id+'">'+label+'</label><input id="'+id+'" '+extra+' placeholder="'+placeholder+'" value="'+safe(lead[id])+'">';
}
function identifyDetails(){
 const terrain=lead.goal===works[2][0];
 const context=scopes[lead.goal];
 const selectField=(id,caption,opts)=>'<label for="'+id+'">'+caption+' <small>(opcional)</small></label><select id="'+id+'"><option value="">Selecione, se souber</option>'+opts.map(v=>'<option'+(v===lead[id]?' selected':'')+'>'+safe(v)+'</option>').join('')+'</select>';
 const kinds=terrain?['Terreno','Área comum de condomínio','Comércio ou escritório','Galpão ou indústria','Outro']:property;
 const hint=lead.goal==='Projeto de galpão'?'Ex.: galpão para armazenar materiais':lead.flow==='projetos'?'Ex.: projeto estrutural para ampliar minha casa':lead.goal==='Reforma'?'Ex.: reformar a cozinha do apartamento':'Ex.: preciso de uma vistoria na área comum';
 page('2 de 2 · '+nameOf(lead.flow),'<h2 id="title">Conte sobre seu pedido</h2><p>'+safe(lead.goal)+'</p><form id="lead-details">'+
 '<div class="formgrid"><div>'+field('city','Cidade','Ex.: São Luís','maxlength="70" autocomplete="address-level2" required')+'</div><div>'+field('bairro','Bairro (se souber)','Ex.: Turu','maxlength="70"')+'</div></div>'+
 '<label for="notes">O que você precisa? <small>(opcional)</small></label><textarea id="notes" maxlength="280" rows="2" placeholder="'+hint+'">'+safe(lead.notes)+'</textarea>'+
 '<details class="lead-extras"'+(lead.property||lead.scope||lead.timing||lead.area||lead.front||lead.depth?' open':'')+'><summary>Adicionar detalhes, se souber</summary>'+
 (lead.flow==='ia'?'':selectField('property','Tipo de imóvel',kinds))+
 (context?selectField('scope','Escopo',context):'')+
 (terrain?'<div class="formgrid"><div>'+field('front','Frente em metros','Ex.: 10','inputmode="decimal" maxlength="8" pattern="[0-9]+([.,][0-9]{1,2})?"')+'</div><div>'+field('depth','Profundidade em metros','Ex.: 25','inputmode="decimal" maxlength="8" pattern="[0-9]+([.,][0-9]{1,2})?"')+'</div></div>':lead.flow==='ia'?'':field('area','Metragem aproximada','Ex.: 80 m²','maxlength="32"'))+
 selectField('timing','Quando pretende começar?',timing)+
 '</details><button class="btn submit" type="submit">Ver resumo</button></form>',identifyGoal);
 $('#lead-details').onsubmit=e=>{
   e.preventDefault();
   for(const k of ['city','bairro','property','scope','timing','notes','area','front','depth']){const el=$('#'+k);if(el)lead[k]=el.value.trim()}
   if(!lead.city){$('#city').focus();return}
   leadSummary();
 };
}
function leadSummary(){
 const terrain=lead.goal===works[2][0];
 const front=Number(lead.front.replace(',','.')),depth=Number(lead.depth.replace(',','.'));
 const sizes=terrain?[front>0?'frente '+lead.front+' m':'',depth>0?'profundidade '+lead.depth+' m':''].filter(Boolean).join(' × '):'';
 const area=terrain&&front>0&&depth>0?(front*depth).toLocaleString('pt-BR',{maximumFractionDigits:2})+' m² (se retangular)':'';
 const data=[['Serviço',nameOf(lead.flow)],['Objetivo',lead.goal],['Imóvel ou área',lead.property],['Cidade',lead.city],['Bairro',lead.bairro],['Escopo inicial',lead.scope],['Medidas do lote',sizes],['Área aproximada',terrain?area:lead.area],['Prazo',lead.timing],['Observações',lead.notes]].filter(([,v])=>v);
 const txt='Gostaria de falar com os engenheiros da Next sobre um orçamento.\n'+data.map(([k,v])=>k+': '+v).join('\n');
 const example=definitions[lead.flow]?.[2].find(x=>x[0]===lead.goal)?.[2];
 const related=lead.flow==='obras'?(lead.goal==='Construção'?2:terrain?4:null):null;
 const more=lead.flow==='laudos'?'<a href="cases/vistoria-creche/" class="text-link center">Ver case de vistoria</a>':related!==null?'<button type="button" id="lead-case" class="text-link center">Ver registro de obra</button>':lead.goal==='Reforma'?'<button type="button" id="lead-case" class="text-link center">Ver antes e depois no Araçagy</button>':example?'<details><summary>Ver exemplo de aplicação</summary><p>'+safe(example)+'</p></details>':'';
 page('Seu pedido','<h2 id="title">Seu pedido está pronto</h2><dl class="sum">'+data.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+safe(v)+'</dd></div>').join('')+'</dl>'+wa(txt,'Pedir orçamento no WhatsApp')+'<p class="hint">Você revisa e envia a mensagem no WhatsApp. Não é necessário anexar fotos.</p>'+more,identifyDetails);
 const button=$('#lead-case');if(button)button.onclick=()=>{if(related!==null)showMedia(related);else{wizard.close();const tab=$('[data-showcase="aracagy"]');tab.click();tab.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});$('[data-showcase-panel="aracagy"] input').focus({preventScroll:true})}};
}
function start(flow){identify(flow)}
all('[data-go]').forEach(btn=>btn.onclick=()=>{tracking('servico_iniciado','entrada',btn.dataset.go);start(btn.dataset.go)});
all('[data-estimate]').forEach(btn=>btn.onclick=()=>{state=defaults();photo=model=null;state.flow='reforma';planner()});
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:Number.isInteger(n)?0:2});
const metragem=a=>a.toLocaleString('pt-BR',{maximumFractionDigits:2})+' m²';
function estimate(k,a,level){
 const [label,lo,hi,scope]=options[k][level],round=n=>Math.round(n*100)/100;
 return {label,lo,hi,scope,low:round(a*lo),high:round(a*hi)};
}
const choices=(names,selected)=>names.map((n,i)=>'<option value="'+i+'" '+(n===selected||i===selected?'selected':'')+'>'+n+'</option>').join('');
const rooms=['Sala','Cozinha','Quarto','Banheiro','Varanda','Casa ou apartamento','Outro ambiente'];
const palettes=()=>'<div class="input-label">Acabamento da prévia</div><div class="switches palette" role="group" aria-label="Estilo">'+Studio.schemes.map((s,i)=>'<button type="button" data-palette="'+i+'" aria-pressed="'+(state.palette===i)+'">'+s.name+'</button>').join('')+'</div>';
function selectPalette(callback){
 all('[data-palette]').forEach(b=>b.onclick=()=>{
  state.palette=+b.dataset.palette;
  all('[data-palette]').forEach(c=>c.setAttribute('aria-pressed',b===c));
  if(callback)callback();
 });
}
function planner(){
 const isR=state.flow==='reforma',levels=options[state.flow];
 const form='<form class="form" id="planner" novalidate><div class="formgrid">'+(isR?'<div><label for="room">Ambiente</label><select id="room">'+choices(rooms,state.room)+'</select></div>':'')+
 '<div><label for="area">Área em m²</label><input id="area" inputmode="decimal" autocomplete="off" maxlength="9" required placeholder="'+(isR?'Ex. 16':'Ex. 100')+'" value="'+safe(state.area)+'" aria-describedby="area-error"></div>'+
 (isR?'':'<div><label for="level">Padrão</label><select id="level">'+choices(levels.map(l=>l[0]),state.level)+'</select></div>')+
 '</div><div id="area-error" role="alert" class="error"></div>'+
 (isR?'<label for="level">Tipo de reforma</label><select id="level">'+choices(levels.map(l=>l[0]),state.level)+'</select>':'')+
 '<p class="hint" id="scope"></p><div id="visual-options" hidden>'+(isR?palettes():'')+'</div>'+
 '<button class="btn submit" id="calculate">Ver estimativa</button><p class="hint">'+(isR?'A área de piso deve ser informada por você. A imagem não fornece medidas.':'Referência para casa residencial em São Luís, MA. Informe a área total a construir, sem incluir o terreno.')+'</p></form>';
 page(nameOf(state.flow),'<h2 id="title">'+(isR?'Simule sua reforma':'Estime o custo da construção')+'</h2><p>'+(isR?'Informe a área e o tipo de reforma para ver uma faixa inicial.':'Escolha o padrão de acabamento para ter uma primeira faixa de custo.')+'</p>'+form,()=>wizard.close());
 function read(){
   state.level=+$('#level').value;
   state.area=$('#area').value.trim();
   if(isR)state.room=rooms[$('#room').selectedIndex];
   $('#scope').textContent=levels[state.level][3];
 }
 $('#planner').oninput=read;$('#level').onchange=read;read();
 $('#area').addEventListener('input',()=>{$('#area-error').textContent='';$('#area').removeAttribute('aria-invalid')});

 $('#planner').onsubmit=async e=>{
   e.preventDefault();read();
   const a=Number(state.area.replace(',','.'));
   if(!/^\d{1,5}(?:[.,]\d{1,2})?$/.test(state.area)||!(a>=1&&a<=10000)){
     $('#area-error').textContent='Digite uma área entre 1 e 10.000 m², por exemplo 12,5.';
     $('#area').setAttribute('aria-invalid','true');$('#area').focus();return;
   }
   state.m2=a;
   const hasImage=isR&&photo;
   if(hasImage&&!model){
     page('Simulação','<h2 id="title">Analisando o ambiente</h2><div class="loading" role="status">Identificando o piso e as paredes no seu aparelho…</div>',planner);
     const task=ticket;
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     if(task!==ticket||!wizard.open)return;
     try{model=Studio.analyse(photo.canvas)}catch{model=null}
   }
   tracking('estimativa_calculada',hasImage?'foto':'area',state.flow);
   result();
 };
}
function photoBox(){
 const root=$('#upload'),file='<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" id="file" aria-label="Selecionar uma foto do ambiente">';
 $('#visual-options').hidden=!photo;
 $('#calculate').textContent=photo?'Simular e ver estimativa':'Ver estimativa';
 root.innerHTML=photo?'<div class="form-image"><img src="'+photo.url+'" alt="Ambiente selecionado"></div><div class="row btnline"><button class="text-link" id="change">Trocar foto</button><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" id="file" hidden><button id="remove" class="text-link">Remover foto</button></div>':
 '<label for="file" class="drop">'+icon('camera')+'<b>Escolher foto do ambiente</b><small>JPG, PNG ou WebP de até 20 MB</small>'+file+'</label><button id="sample" class="text-link center">Usar foto de exemplo</button>';
 const f=$('#file');f.onchange=()=>{if(f.files[0])loadPhoto(f.files[0])};
 if(photo){
   $('#remove').onclick=()=>{++ticket;photo=model=null;example=false;$('#file-status').textContent='';$('#calculate').disabled=false;photoBox()};
   $('#change').onclick=()=>f.click();
 }else{
   $('#sample').onclick=()=>loadPhoto(null);
   const drop=$('.drop');drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
   drop.ondragleave=()=>drop.classList.remove('over');
   drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');if(e.dataTransfer.files[0])loadPhoto(e.dataTransfer.files[0])};
 }
}
async function loadPhoto(file){
 const active=++ticket,status=$('#file-status'),button=$('#calculate');
 let url;
 try{
   if(file&&(file.size>20*1024*1024||!(/\.(jpe?g|png|webp|heic|heif)$/i).test(file.name)))throw Error('format');
   status.textContent='Carregando foto…';button.disabled=true;
   const img=new Image();url=file?URL.createObjectURL(file):'assets/original.webp';
   img.src=url;await img.decode();
   if(active!==ticket||!wizard.open)return;
   const w=img.naturalWidth,h=img.naturalHeight;
   if(w<80||h<80||w/h>4||h/w>4)throw Error('size');
   const factor=Math.min(1,1200/Math.max(w,h));
   const c=Studio.canvas(Math.round(w*factor),Math.round(h*factor));
   const ctx=c.getContext('2d',{willReadFrequently:true});
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
   photo={canvas:c,url:c.toDataURL('image/jpeg',.92)};example=!file;model=null;state.layer=2;
   status.textContent='';photoBox();
 }catch(err){
   if(active===ticket)status.textContent=err.message==='size'?'Use uma foto maior, sem formato panorâmico.':'Não foi possível abrir a foto. Use JPG, PNG ou WebP de até 20 MB.';
 }finally{
   if(file&&url)URL.revokeObjectURL(url);
   if(active===ticket){button.disabled=false;if($('#file'))$('#file').value=''}
 }
}
function result(){
 const isR=state.flow==='reforma',studio=!!(isR&&photo&&model);
 const {label,lo,hi,scope,low,high}=estimate(state.flow,state.m2,state.level);
 const cost=money(low)+' a '+money(high);
 const price='<div class="output"><span>Estimativa preliminar</span><b>'+cost+'</b><div class="arithmetic">'+metragem(state.m2)+' × '+money(lo)+' a '+money(hi)+' por m²</div></div>';
 const sources=isR?'<p>Faixas gerais de reforma residencial com materiais e mão de obra, segundo <a href="https://www.mercadoprofissional.com.br/blog/quanto-custa-uma-reforma" target="_blank" rel="noopener noreferrer">Mercado Profissional, set. 2026</a>. O preço local depende de medidas, instalações e materiais, especialmente em áreas molhadas e ambientes pequenos.</p>':
 '<p>Faixas por padrão para construção residencial em São Luís, segundo <a href="https://www.cronoshare.com.br/quanto-custa/construir-casa/sao-luis" target="_blank" rel="noopener noreferrer">Cronoshare, nov. 2026</a>. O terreno, as fundações especiais e as condições de acesso podem alterar o investimento.</p>';
 const notes='<p class="hint">Referência para planejamento. A proposta depende de avaliação técnica. '+(studio?'A escolha visual não muda a faixa de preço.':'')+'</p><details><summary>Como calculamos?</summary><p>'+scope+'</p>'+sources+'<p>Sem acréscimo separado por projetos, taxas, móveis soltos, equipamentos ou imprevistos. Reserve verba para esses itens quando aplicável.</p></details>';
 const summary='<div><h2 id="title">'+(isR?safe(state.room)+' · reforma '+label.toLowerCase():'Casa · padrão '+label.toLowerCase())+'</h2>'+price+notes+
 (studio?palettes()+'<div class="input-label">Aplicar em</div><div class="switches" role="group" aria-label="Superfícies">'+['Paredes','Piso','Ambos'].map((v,i)=>'<button data-layer="'+i+'" aria-pressed="'+(i===state.layer)+'">'+v+'</button>').join('')+'</div>':'')+
 (isR&&photo&&!model?'<p class="error">A prévia falhou neste aparelho. Volte e tente uma foto menor. A estimativa já está disponível.</p>':'')+
 wa('','Solicitar orçamento')+'<p class="hint" id="follow">'+(studio?'O link prepara o texto. Para enviar a imagem, salve a comparação e anexe no WhatsApp.':'Você pode revisar a mensagem antes de enviar.')+'</p><button class="text-link center" id="retry">'+(isR&&!photo?'Ajustar dados':'Ajustar dados')+'</button></div>';
 page(isR?'Sua reforma':'Sua construção',studio?'<div class="two">'+previewMarkup()+summary+'</div>':summary,planner,studio);
 $('#retry').onclick=planner;
 function update(){
  const intro=isR?'Quero orçar uma reforma.\nAmbiente: '+state.room+'\nIntervenção: '+label:'Quero construir uma casa.\nPadrão: '+label;
  const finish=studio?'\nEstilo: '+Studio.schemes[state.palette].name+' · '+['paredes','piso','piso e paredes'][state.layer]:'';
  const txt=intro+'\nÁrea: '+metragem(state.m2)+finish+'\nEstimativa preliminar do site: '+cost+'.\nPodemos conversar sobre a proposta?';
  $('#stage [data-contact]').href=message(txt);
 }
 update();if(studio)mountPreview(update,cost);
}
function previewMarkup(){
 return '<div><div class="workspace"><div class="compare" id="changeview"><canvas id="processed" aria-label="Prévia dos acabamentos"></canvas><img class="original" alt="Ambiente antes da simulação" src="'+photo.url+'"><span class="tag before">Antes</span><span class="tag after">Prévia</span><div class="seam"><div class="handle"><svg viewBox="0 0 32 24"><path d="m11 6-6 6 6 6m10-12 6 6-6 6"/></svg></div></div><input type="range" min="0" max="100" value="32" aria-label="Comparar original e prévia"></div></div>'+
 '<div class="row btnline"><button class="text-link" id="edit">Ajustar seleção</button><button class="text-link" id="download">Salvar comparação</button></div>'+
 '<div id="brushes" hidden><div class="row" role="group" aria-label="Pincéis">'+['Parede','Piso','Apagar'].map((v,i)=>'<button class="paint" data-brush="'+i+'" aria-pressed="'+(i===0)+'">'+v+'</button>').join('')+'</div><div class="row"><label for="size">Tamanho</label><input id="size" type="range" min="1" max="13" value="4"><button class="text-link" id="undo">Desfazer</button><button class="text-link" id="restore">Restaurar</button></div></div>'+
 '<p class="hint" id="help">Arraste a divisória para comparar. A seleção por IA pode errar em sombras e móveis. Use “Ajustar seleção” para corrigir.</p><p class="hint">'+(example?'Foto de exemplo. ':'')+'Prévia de materiais e cores, sem alterar móveis ou layout.</p><div id="exports" class="error" role="status"></div></div>';
}
function mountPreview(update,cost){
 const c=$('#processed'),parent=$('#changeview'),slider=parent.querySelector('input'),src=model.src;
 parent.style.aspectRatio=src.width+'/'+src.height;
 parent.style.width='min(100%, '+(Math.min(520,src.width/src.height*445))+'px)';
 compare(parent,32);slider.oninput=()=>compare(parent,+slider.value);
 const render=()=>{model.render(c,state.palette,state.layer);update();guidance()};
 const help=$('#help'),hint=help.textContent;
 let editing=false,brush=0,last=null;
 function guidance(){
   const [wall,floor]=model.coverage();
   const weak=(state.layer!==1&&wall<.035)||(state.layer!==0&&floor<.023);
   help.classList.toggle('caution',weak&&!editing);
   help.textContent=editing?'Pinte a área desejada com o dedo ou o mouse. “Apagar” recupera o trecho original.':
    weak?'A seleção automática encontrou pouca área livre. Toque em “Ajustar seleção” e pinte as superfícies que deseja mudar.':hint;
 }
 function setLayer(index){
   state.layer=index;all('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.layer===index));render();
 }
 selectPalette(render);render();
 all('[data-layer]').forEach(b=>b.onclick=()=>setLayer(+b.dataset.layer));
 all('[data-brush]').forEach(b=>b.onclick=()=>{
   brush=+b.dataset.brush;all('[data-brush]').forEach(k=>k.setAttribute('aria-pressed',b===k));
   if(brush!==2&&state.layer!==2&&brush!==state.layer)setLayer(2);
 });
 $('#edit').onclick=()=>{
   editing=!editing;parent.classList.toggle('edit',editing);$('#brushes').hidden=!editing;
   $('#edit').textContent=editing?'Concluir ajustes':'Ajustar seleção';
   if(editing&&state.layer<2)$('[data-brush="'+state.layer+'"]').click();
   guidance();
 };
 $('#undo').onclick=()=>{model.undo();render()};
 $('#restore').onclick=()=>{model.reset();render()};
 function draw(e){
    const b=c.getBoundingClientRect();
    const x=clamp((e.clientX-b.left)/b.width)*c.width,y=clamp((e.clientY-b.top)/b.height)*c.height;
    const r=Math.min(c.width,c.height)*Number($('#size').value)/100;
    const start=last||[x,y],steps=Math.max(1,Math.ceil(Math.hypot(x-start[0],y-start[1])/(r*.6)));
    for(let k=1;k<=steps;k++){
      const box=model.brush(start[0]+(x-start[0])*k/steps,start[1]+(y-start[1])*k/steps,r,brush);
      if(box)model.render(c,state.palette,state.layer,box);
    }
    last=[x,y];
 }
 c.onpointerdown=e=>{if(!editing||last)return;c.setPointerCapture(e.pointerId);model.save();draw(e)};
 c.onpointermove=e=>{if(last&&c.hasPointerCapture(e.pointerId))draw(e)};
 c.onlostpointercapture=()=>{last=null};
 function comparison(){
  const w=Math.min(src.width,850),h=Math.round(w*src.height/src.width),out=Studio.canvas(2*w, h+Math.round(w*.23)),x=out.getContext('2d');
  x.fillStyle='#0c3639';x.fillRect(0,0,out.width,out.height);
  x.drawImage(src,0,0,w,h);x.drawImage(c,w,0,w,h);
  x.fillStyle='#fff';x.font='bold '+(w*.05)+'px sans-serif';
  x.fillText('Antes',w*.04,h+w*.08);x.fillText('Simulação de acabamentos',w*1.04,h+w*.08,w*.92);
  x.font=(w*.041)+'px sans-serif';x.fillStyle='#e2f3f2';
  x.fillText('NEXT · '+Studio.schemes[state.palette].name+'  |  '+metragem(state.m2)+'  |  Faixa estimada de '+cost+(example?'  |  Exemplo':''),w*.04,h+w*.18,w*1.92);
  return out;
 }
 const exportStatus=$('#exports');
 if(!example&&navigator.canShare&&navigator.share){
   const option=document.createElement('button');
   option.textContent='Compartilhar foto e prévia';
   option.type='button';option.className='text-link center';
   exportStatus.before(option);
   option.onclick=async()=>{
      exportStatus.textContent='';
      try{
        const encoded=comparison().toDataURL('image/jpeg',.94).split(',')[1];
        const file=new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],'Next-simulacao.jpg',{type:'image/jpeg'});
        if(!navigator.canShare({files:[file]}))throw Error('unavailable');
        await navigator.share({files:[file],title:'Minha simulação de reforma'});
      }catch(err){
        if(err.name!=='AbortError')exportStatus.textContent='Salve a comparação e anexe o arquivo no WhatsApp.';
      }
   };
   $('#follow').textContent='O orçamento abre uma mensagem para revisão. Para incluir a foto, use “Compartilhar foto e prévia” e escolha a conversa da Next no WhatsApp.';
 }
 $('#download').onclick=()=>{
  exportStatus.textContent='';
  comparison().toBlob(blob=>{
    if(!blob){exportStatus.textContent='Falha ao salvar. Tente uma foto menor.';return}
    const link=document.createElement('a');link.download='Next-simulacao.jpg';link.href=URL.createObjectURL(blob);document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  },'image/jpeg',.94);
 };
}
if(campaign&&!location.hash)start(campaign);
