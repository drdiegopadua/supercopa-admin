(function(){
'use strict';
var U='https://hngwasixgyvnvfanpuax.supabase.co/functions/v1/api';
var PUSH='https://supercopa-push-server.onrender.com/api/push';
var SITE='https://www.supercopaafc.com.br/',APPU='https://drdiegopadua.github.io/supercopa-app/';
var EVENTO=new Date('2026-11-28T08:00:00-03:00'),PRAZO=new Date('2026-11-27T23:59:00-03:00');
var $=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var N=function(n){return Math.round(+n||0).toLocaleString('pt-BR')};
var AUTH=null,TAB='painel',LOADED={};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}return null}
function toast(m,er){var t=$('toast');t.textContent=m;t.className='toast on'+(er?' er':'');clearTimeout(toast.t);toast.t=setTimeout(function(){t.className='toast'},3200)}

/* ---------- API ---------- */
function get(a,p){var q=new URLSearchParams(Object.assign({action:a},p||{})),t=performance.now();return fetch(U+'?'+q,{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){j._ms=Math.round(performance.now()-t);return j})}
function post(a,d,auth){var t=performance.now();return fetch(U,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({acao:a,auth:auth||AUTH},d||{}))}).then(function(r){return r.json()}).then(function(j){j._ms=Math.round(performance.now()-t);return j})}
function safe(p){return p.catch(function(){return null})}

/* ---------- gráficos ---------- */
function bars(d,o){o=o||{};var W=560,H=o.h||220,pl=10,pr=10,pt=28,pb=34,mx=Math.max.apply(null,d.map(function(x){return x.v}).concat([1]))*1.14,bw=(W-pl-pr)/d.length,s='<svg viewBox="0 0 '+W+' '+H+'" class="nmc">';
 for(var i=0;i<=3;i++){var y=pt+(H-pt-pb)*i/3;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" class="nmg"/>'}
 d.forEach(function(x,i){var h=(H-pt-pb)*x.v/mx,x0=pl+i*bw+bw*.16,w=bw*.68,y=H-pb-h;s+='<rect x="'+x0+'" y="'+y+'" width="'+w+'" height="'+h+'" class="nmb'+(x.hi?' hi':'')+'" style="--d:'+i*60+'ms"/>'+(d.length<=14?'<text x="'+(x0+w/2)+'" y="'+(y-7)+'" class="nmv" text-anchor="middle">'+N(x.v)+'</text>':'')+'<text x="'+(x0+w/2)+'" y="'+(H-12)+'" class="nml" text-anchor="middle">'+x.l+'</text>'});
 return s+'</svg>'}
function stack(d,sk){var W=560,H=220,pl=10,pr=10,pt=18,pb=34,mx=Math.max.apply(null,d.map(function(x){return x.a+x.b}).concat([1]))*1.1,bw=(W-pl-pr)/d.length,s='<svg viewBox="0 0 '+W+' '+H+'" class="nmc">';
 for(var i=0;i<=3;i++){var y=pt+(H-pt-pb)*i/3;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" class="nmg"/>'}
 d.forEach(function(x,i){var ha=(H-pt-pb)*x.a/mx,hb=(H-pt-pb)*x.b/mx,x0=pl+i*bw+bw*.12,w=bw*.76,yb=H-pb-hb,ya=yb-ha;s+='<rect x="'+x0+'" y="'+yb+'" width="'+w+'" height="'+hb+'" class="nmb app"/><rect x="'+x0+'" y="'+ya+'" width="'+w+'" height="'+ha+'" class="nmb"/>'+((i%(sk||1)===0)?'<text x="'+(x0+w/2)+'" y="'+(H-12)+'" class="nml" text-anchor="middle">'+x.l+'</text>':'')});
 return s+'</svg>'}
function hbars(d,fmt){var mx=Math.max.apply(null,d.map(function(x){return x.v}).concat([1]));return '<div class="nmh">'+d.map(function(x,i){return '<div class="nmhr"><span>'+esc(x.l)+'</span><b>'+(fmt?fmt(x.v):N(x.v))+'</b><div class="nmht"><i style="width:'+(x.v/mx*100).toFixed(1)+'%;animation-delay:'+i*60+'ms"></i></div></div>'}).join('')+'</div>'}
function donut(parts,label){var tot=parts.reduce(function(s,p){return s+p.v},0)||1,R=54,C=2*Math.PI*R,off=0,s='<svg viewBox="0 0 140 140" class="nmdn"><circle cx="70" cy="70" r="'+R+'" class="nmdb"/>';
 parts.forEach(function(p,i){var len=C*p.v/tot;s+='<circle cx="70" cy="70" r="'+R+'" class="nmds s'+i+'" stroke-dasharray="'+len.toFixed(1)+' '+(C-len).toFixed(1)+'" stroke-dashoffset="'+(-off).toFixed(1)+'" transform="rotate(-90 70 70)"/>';off+=len});
 return s+'<text x="70" y="76" text-anchor="middle" class="nmdt">'+N(tot)+'</text></svg>'}
function skel(){return '<div class="card"><p class="empty"><span class="ld"></span> Carregando...</p></div>'}

/* ---------- login ---------- */
function entrar(u,p,keep,silent){
 var a={usuario:u,senha:p};$('lb').disabled=true;$('le').textContent='';
 return post('loginPainel',{},a).then(function(r){
  if(!r||!r.ok){throw new Error((r&&r.erro)||'Não foi possível entrar.')}
  if(r.papel!=='admin'){throw new Error('Este aplicativo é só para administradores.')}
  AUTH=a;(keep?ls:ss)('sca_auth',JSON.stringify(a));if(!keep)ls('sca_auth',null);
  $('login').classList.add('hide');$('app').classList.remove('hide');iniciar();
 }).catch(function(e){ss('sca_auth',null);ls('sca_auth',null);if(!silent)$('le').textContent=e.message||'Erro de conexão.';$('login').classList.remove('hide');$('app').classList.add('hide')}).then(function(){$('lb').disabled=false});
}
$('lf').addEventListener('submit',function(e){e.preventDefault();entrar($('lu').value.trim(),$('lp').value,$('lk').checked)});
$('lo').addEventListener('click',function(){ss('sca_auth',null);ls('sca_auth',null);location.reload()});
(function(){var s=ss('sca_auth')||ls('sca_auth');if(s){try{var a=JSON.parse(s);entrar(a.usuario,a.senha,!!ls('sca_auth'),true)}catch(e){}}})();

/* ---------- navegação ---------- */
var ICONS={placar:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M7 10v4M17 10v4"/>',telao:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',galeria:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',zap:'<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/>',interesse:'<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',avaliacao:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',relatorios:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',painel:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',elencos:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.5a3 3 0 010 5.6M18 14.5c2 .6 3.5 2.6 3.5 5.5"/>',noticias:'<path d="M5 4h11v16H5zM16 8h3v12H8M8 8h5M8 12h5"/>',push:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0"/>',saude:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',premios:'<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 20h8"/>',mais:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'};
var TABS=[['painel','Painel'],['elencos','Elencos'],['noticias','Notícias'],['push','Push'],['saude','Saúde'],['premios','Prêmios'],['relatorios','Relatórios'],['avaliacao','Avaliação'],['interesse','Interesse 2027'],['zap','WhatsApp'],['chat','Chat'],['placar','Placar'],['telao','Telão'],['galeria','Galeria'],['mais','Mais']];
var MAIN=['painel','elencos','noticias','zap'];
var SVG=function(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+k+'</svg>'};
var IMENU='<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>';
function tabBtn(t,cls){return '<button type="button" data-t="'+t[0]+'"'+(cls?' class="'+cls+'"':'')+'>'+SVG(ICONS[t[0]])+'<span>'+t[1]+'</span></button>'}
var EXTRA=TABS.filter(function(t){return MAIN.indexOf(t[0])<0});
$('nav').innerHTML=TABS.filter(function(t){return MAIN.indexOf(t[0])>=0}).map(function(t){return tabBtn(t)}).join('')
 +EXTRA.map(function(t){return tabBtn(t,'x')}).join('')
 +'<button type="button" class="mn" id="nmais">'+SVG(IMENU)+'<span>Mais</span></button>';
var SH=document.createElement('div');SH.className='sheet';SH.id='sheet';
SH.innerHTML='<div class="sh-bg" data-c="1"></div><div class="sh-p"><i class="sh-h"></i><b>Mais opções</b><div class="sh-g">'+EXTRA.map(function(t){return '<button type="button" data-t="'+t[0]+'">'+SVG(ICONS[t[0]])+'<span>'+(t[0]==='mais'?'Checklist e atalhos':t[1])+'</span></button>'}).join('')+'</div></div>';
document.body.appendChild(SH);
function fechaSheet(){SH.classList.remove('on')}
SH.addEventListener('click',function(e){if(e.target.dataset.c)return fechaSheet();var b=e.target.closest('button[data-t]');if(b){fechaSheet();ir(b.dataset.t)}});
$('nav').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.id==='nmais'){SH.classList.toggle('on');return}fechaSheet();ir(b.dataset.t)});
$('rf').addEventListener('click',function(){LOADED[TAB]=false;ir(TAB,true)});
function ir(t,force){TAB=t;document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x.id==='t-'+t)});document.querySelectorAll('#nav button').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});var nm2=$('nmais');if(nm2)nm2.classList.toggle('on',MAIN.indexOf(t)<0);
 var nm=TABS.filter(function(x){return x[0]===t})[0][1];$('tt').firstChild.nodeValue=nm;ss('sca_tab',t);window.scrollTo(0,0);
 if(!LOADED[t]||force){LOADED[t]=true;var rb=$('rf');rb.classList.add('spin');Promise.resolve(({painel:pPainel,elencos:pElencos,noticias:pNoticias,push:pPush,saude:pSaude,premios:pPremios,relatorios:pRelatorios,avaliacao:pAvaliacao,interesse:pInteresse,zap:pZap,chat:pChat,placar:pPlacar,telao:pTelao,galeria:pGaleria,mais:pMais})[t]()).catch(function(e){$('t-'+t).innerHTML='<div class="al er"><div><b>Erro</b>'+esc(e.message||e)+'</div></div>'}).then(function(){rb.classList.remove('spin');$('ts').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})})}}
function iniciar(){var h=location.hash==='#zap';ir(h?'zap':(ss('sca_tab')||'painel'));zLiga()}

/* ---------- PAINEL ---------- */
function kpi(v,l,sub){return '<div class="card kpi"><b>'+v+'</b><small>'+l+'</small>'+(sub?'<i>'+sub+'</i>':'')+'</div>'}
function pPainel(){
 var el=$('t-painel');el.innerHTML=skel();
 var T=function(a,p){return safe(get(a,p))};
 return Promise.all([T('timesPublicos'),T('statusCadastroEquipes'),T('atletasTodos'),T('count_acessos_site'),T('count_acessos'),T('count_installs'),T('ranking_quiz'),T('feedback'),T('votacao'),safe(fetch(PUSH+'/status').then(function(r){return r.json()})),T('partidasTodas'),T('acessos_log'),T('torneio',{modalidade:'volei'}),T('torneio',{modalidade:'basquete'}),safe(post('inscricoes',{}))]).then(function(r){
  var tp=r[0]||{},st=(r[1]&&r[1].equipes)||[],at=(r[2]&&r[2].atletas)||[],cs=r[3]||{},ca=r[4]||{},ci=r[5]||{},qz=(r[6]&&r[6].ranking)||[],fb=(r[7]&&r[7].respostas)||[],vt=r[8]||{},pu=r[9],pa=(r[10]&&r[10].partidas)||[],lg=(r[11]&&r[11].log)||[],tv=r[12]||{},tb=r[13]||{},ins=(r[14]&&r[14].inscricoes)||[];
  var times=tp.times||[],semAt=st.filter(function(e){return !e.atletas}),comp=st.filter(function(e){return e.confirmou&&e.atletas>=6&&e.tecnico&&e.assTecnico&&e.assCapitao&&e.lgpd}).length;
  var dias=Math.ceil((EVENTO-new Date())/864e5),ms=EVENTO-new Date();
  var aoVivo=pa.filter(function(p){return p.status==='em_andamento'}).length,fin=pa.filter(function(p){return p.status==='finalizada'}).length;
  var notas=fb.map(function(x){return parseFloat(x['4. Qual sua nota geral para o evento?'])}).filter(function(n){return n>0}),media=notas.length?(notas.reduce(function(a,b){return a+b},0)/notas.length).toFixed(1).replace('.',','):'-';
  var uni=(cs.unicos||0)+(ca.unicos||0),tot=(cs.total||0)+(ca.total||0);
  var al=[];
  if(ms>0)al.push('<div class="al in"><div><b>Faltam '+dias+' dias para o vôlei</b>Início em 28/11/2026 às 08h, em Afonso Cláudio.</div></div>');
  if(semAt.length&&new Date()<PRAZO)al.push('<div class="al wa"><div><b>'+semAt.length+' de '+st.length+' equipes sem atletas cadastrados</b>Prazo até 27/11 às 23h59. A súmula exige atletas cadastrados.</div></div>');
  if(semAt.length&&new Date()>=PRAZO)al.push('<div class="al er"><div><b>Prazo encerrado com '+semAt.length+' equipes sem atletas</b>'+esc(semAt.map(function(e){return e.equipe}).join(', '))+'</div></div>');
  if(!(tv.jogos||[]).length)al.push('<div class="al wa"><div><b>Chave do vôlei ainda não criada</b>Sem ela, Jogos, Classificação e Atleta Destaque ficam vazios no site e no app.</div></div>');
  if(pu&&pu.total<30)al.push('<div class="al wa"><div><b>Só '+pu.total+' aparelho(s) com notificação ativa</b>Incentive o pessoal a ativar as notificações no app.</div></div>');
  if(!pu)al.push('<div class="al wa"><div><b>Servidor de push não respondeu</b>Ele pode estar dormindo. Abra a aba Push para acordá-lo.</div></div>');
  if(!al.length)al.push('<div class="al ok"><div><b>Tudo em ordem</b>Nenhum alerta no momento.</div></div>');
  var dm={},ma={};lg.forEach(function(x){var d=String(x.data).slice(0,10);dm[d]=dm[d]||{a:0,b:0};if(x.plataforma==='app')dm[d].b++;else dm[d].a++;var m=d.slice(0,7);ma[m]=ma[m]||{a:0,b:0};if(x.plataforma==='app')ma[m].b++;else ma[m].a++});
  var dias30=[];for(var i=29;i>=0;i--){var dd=new Date(Date.now()-i*864e5),k=dd.toISOString().slice(0,10);dias30.push({l:k.slice(8),a:(dm[k]||{a:0}).a,b:(dm[k]||{b:0}).b})}
  var MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],meses=Object.keys(ma).sort().slice(-12).map(function(k){return{l:MS[+k.slice(5)-1]+'/'+k.slice(2,4),a:ma[k].a,b:ma[k].b}});
  var porc={};times.forEach(function(t){var c=String(t.cidade||'').split(' - ')[0];if(c)porc[c]=(porc[c]||0)+1});
  var cid=Object.keys(porc).map(function(c){return{l:c,v:porc[c]}}).sort(function(a,b){return b.v-a.v});
  var atl=st.map(function(e){return{l:e.equipe,v:e.atletas||0}}).sort(function(a,b){return b.v-a.v});
  var pill=function(ok,t){return '<span class="pill '+(ok?'ok':'er')+'">'+t+'</span> '};
  el.innerHTML='<div class="sec"><h2>Alertas</h2></div>'+al.join('')
  +'<div class="sec"><h2>Visão geral</h2></div><div class="grid kp">'
  +kpi(times.length+'<span style="font-size:20px;color:var(--mute)">/'+(tp.vagas||12)+'</span>','Times no vôlei')
  +kpi(N(at.length),'Atletas cadastrados',comp+' de '+st.length+' equipes completas')
  +kpi(N(ins.length),'Inscrições recebidas')
  +kpi(N(uni),'Aparelhos únicos',N(tot)+' acessos')
  +kpi(N(ci.total||0),'Instalações do app')
  +kpi(pu?N(pu.total):'-','Push ativos')
  +kpi(N(qz.length),'Quiz participantes')
  +kpi(N(vt.totalVotos||0),'Votos destaque')
  +kpi(N(pa.length),'Súmulas',aoVivo+' ao vivo · '+fin+' finalizadas')
  +kpi(N((tv.jogos||[]).length+(tb.jogos||[]).length),'Jogos na chave','vôlei '+(tv.jogos||[]).length+' · basquete '+(tb.jogos||[]).length)
  +kpi(N(fb.length),'Respostas feedback','nota geral '+media)
  +'</div>'
  +'<div class="sec"><h2>Audiência</h2><small>site e app, últimos 30 dias</small></div><div class="grid g2"><div class="card"><h3>Acessos por dia</h3>'+stack(dias30,5)+'<div class="leg"><span><i></i>Site</span><span><i class="app"></i>App</span></div></div><div class="card"><h3>Acessos por mês</h3>'+(meses.length?bars(meses.map(function(m){return{l:m.l,v:m.a+m.b}})):'<p class="empty">Sem dados</p>')+'<div class="dw" style="margin-top:12px">'+donut([{v:cs.total||0},{v:ca.total||0}])+'<div><b style="font:800 22px var(--display)">'+N(cs.total||0)+'</b> <span class="mut">no site</span><br><b style="font:800 22px var(--display)">'+N(ca.total||0)+'</b> <span class="mut">no app</span></div></div></div></div>'
  +'<div class="sec"><h2>Equipes</h2><small>cadastro e origem</small></div><div class="grid g2"><div class="card"><h3>Atletas por equipe</h3>'+(atl.length?hbars(atl):'<p class="empty">Sem dados</p>')+'</div><div class="card"><h3>Equipes por cidade</h3>'+(cid.length?hbars(cid):'<p class="empty">Sem dados</p>')+'</div></div>'
  +'<div class="card" style="margin-top:12px"><h3>Situação do cadastro</h3><div class="lst">'+(st.length?st.map(function(e){return '<div class="row"><div class="t"><b>'+esc(e.equipe)+'</b><small>'+(e.atletas||0)+' atletas</small></div><div style="text-align:right">'+pill(e.confirmou,'confirmou')+pill(e.atletas>=6,'elenco')+pill(e.tecnico,'técnico')+pill(e.assTecnico&&e.assCapitao,'assinaturas')+pill(e.lgpd,'termo')+'</div></div>'}).join(''):'<p class="empty">Sem equipes</p>')+'</div></div>';
 });
}


/* ---------- ELENCOS ---------- */
var LIM_ATL=14,LIM_COM=2,MIN_SUM=6;
function ehCom(tp){tp=String(tp||'').toLowerCase();return tp&&tp!=='atleta'}
function pElencos(){
 var el=$('t-elencos');el.innerHTML=skel();
 return Promise.all([safe(get('statusCadastroEquipes')),safe(get('atletasTodos')),safe(get('timesPublicos'))]).then(function(r){
  var st=(r[0]&&r[0].equipes)||[],at=(r[1]&&r[1].atletas)||[],tm=(r[2]&&r[2].times)||[];
  var esc_={};tm.forEach(function(x){esc_[String(x.nome).toLowerCase()]=x.escudo});
  var _E=SITE+'novo/escudos/';esc_['alpha vôlei']=_E+'alpha-volei.png';esc_['ct das montanhas']=_E+'ct-das-montanhas.png';esc_['ctv aravôlei']=_E+'ctv-aravolei.png';esc_['ctva voleibol']=_E+'ctva-voleibol.png';esc_['equipe uvi']=_E+'equipe-uvi.png';esc_['es vôlei']=_E+'es-volei.png';esc_['ms vôlei']=_E+'ms-volei.png';esc_['rpb volei']=_E+'rpb-volei.png';esc_['super vôlei']=_E+'super-volei.png';esc_['supra vôlei']=_E+'supra-volei.png';esc_['tiger volley']=_E+'tiger-volley.png';esc_['união vôlei']=_E+'uniao-volei.png';
  var rows=st.map(function(e){
   var l=at.filter(function(a){return String(a.equipe).toLowerCase()===String(e.equipe).toLowerCase()});
   var atl=l.filter(function(a){return !ehCom(a.tipo)}),com=l.filter(function(a){return ehCom(a.tipo)});
   var pct=Math.min(100,Math.round(atl.length/LIM_ATL*100));
   return {e:e,atl:atl,com:com,pct:pct,ok:atl.length>=MIN_SUM,esc:esc_[String(e.equipe).toLowerCase()]||''}});
  rows.sort(function(a,b){return b.pct-a.pct||a.e.equipe.localeCompare(b.e.equipe)});
  var tot=rows.reduce(function(s,x){return s+x.atl.length},0),meta=rows.length*LIM_ATL,geral=meta?Math.round(tot/meta*100):0,prontas=rows.filter(function(x){return x.ok}).length,comp=rows.filter(function(x){var e=x.e;return e.confirmou&&x.ok&&e.tecnico&&e.assTecnico&&e.assCapitao&&e.lgpd}).length;
  var pill=function(ok,t){return '<span class="pill '+(ok?'ok':'er')+'">'+t+'</span> '};
  var pend=rows.filter(function(x){var e=x.e;return !(e.confirmou&&x.ok&&e.tecnico&&e.assTecnico&&e.assCapitao&&e.lgpd)}).map(function(x){var e=x.e,f=[];if(!e.confirmou)f.push('confirmar presença');if(x.atl.length<MIN_SUM)f.push('atletas ('+x.atl.length+'/'+LIM_ATL+')');if(!e.tecnico)f.push('técnico');if(!(e.assTecnico&&e.assCapitao))f.push('assinaturas');if(!e.lgpd)f.push('termo LGPD');return '- '+e.equipe+': '+f.join(', ')});
  var txt='Pendências de cadastro - Supercopa AFC\nPrazo: 27/11 às 23h59\n\n'+(pend.length?pend.join('\n'):'Todas as equipes estão completas.');
  el.innerHTML='<div class="sec"><h2>Visão geral</h2><small>meta: '+LIM_ATL+' atletas por equipe</small></div>'
  +'<div class="card"><div style="display:flex;align-items:baseline;gap:10px"><b style="font:800 54px/1 var(--display);color:var(--b1)">'+geral+'%</b><span class="mut">'+N(tot)+' de '+N(meta)+' vagas de atletas preenchidas</span></div><div class="nmht" style="margin-top:10px"><i style="width:'+geral+'%"></i></div>'
  +'<div class="grid kp" style="margin-top:14px;grid-template-columns:repeat(3,1fr)"><div class="kpi"><b>'+prontas+'/'+rows.length+'</b><small>com '+MIN_SUM+'+ atletas</small></div><div class="kpi"><b>'+comp+'/'+rows.length+'</b><small>completas</small></div><div class="kpi"><b>'+N(rows.reduce(function(s,x){return s+x.com.length},0))+'</b><small>na comissão</small></div></div></div>'
  +'<div class="sec"><h2>Por equipe</h2><small>toque para ver o elenco</small></div><div class="grid g2">'
  +rows.map(function(x,i){var e=x.e,cor=x.pct>=70?'var(--ok)':x.ok?'#e0a21a':'var(--er)';
   return '<div class="card el" data-i="'+i+'" style="cursor:pointer"><div style="display:flex;gap:12px;align-items:center">'+(x.esc?'<img src="'+esc(x.esc)+'" alt="" style="width:46px;height:46px;object-fit:contain;flex:none" onerror="this.style.visibility=\'hidden\'">':'<div style="width:46px;height:46px;flex:none"></div>')+'<div style="flex:1;min-width:0"><b style="display:block;word-break:break-word">'+esc(e.equipe)+'</b><small class="mut">'+x.atl.length+'/'+LIM_ATL+' atletas · '+x.com.length+'/'+LIM_COM+' comissão</small></div><b style="font:800 30px var(--display);color:'+cor+'">'+x.pct+'%</b></div>'
   +'<div class="nmht" style="margin:10px 0"><i style="width:'+x.pct+'%;background:'+cor+'"></i></div><div>'+pill(e.confirmou,'confirmou')+pill(x.ok,'elenco mín.')+pill(e.tecnico,'técnico')+pill(e.assTecnico&&e.assCapitao,'assinaturas')+pill(e.lgpd,'termo')+'</div>'
   +'<div class="elx hide" style="margin-top:12px">'+(x.atl.length||x.com.length?'<div class="lst">'+x.atl.concat(x.com).map(function(a){return '<div class="row"><span class="pill">'+esc(a.numero||'-')+'</span><div class="t"><b>'+esc(a.nome)+'</b><small>'+esc(a.tipo||'Atleta')+'</small></div></div>'}).join('')+'</div>':'<p class="empty">Nenhum atleta cadastrado.</p>')+'</div></div>'}).join('')+'</div>'
  +'<div class="sec"><h2>Cobrar as equipes</h2></div><div class="card"><p class="mut" style="margin-bottom:10px">Lista de pendências pronta para colar no grupo.</p><div class="btns"><button class="btn" id="e-c">Copiar pendências</button><button class="btn gh" id="e-w">Enviar por WhatsApp</button></div></div>';
  el.querySelectorAll('.el').forEach(function(c){c.onclick=function(){c.querySelector('.elx').classList.toggle('hide')}});
  $('e-c').onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){toast('Pendências copiadas')},function(){toast('Não foi possível copiar',1)})};
  $('e-w').onclick=function(){window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')};
 });
}
/* ---------- NOTÍCIAS ---------- */
var NOT=[],AVI=[];function MESANO(){var m=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],d=new Date();return m[d.getMonth()]+' '+d.getFullYear()}
function pNoticias(){
 var el=$('t-noticias');el.innerHTML=skel();
 return Promise.all([get('noticias'),get('avisos')]).then(function(r){NOT=(r[0].noticias||[]).slice().reverse();AVI=r[1].avisos||[];desenharNoticias()});
}
function desenharNoticias(){
 var el=$('t-noticias');
 el.innerHTML='<div class="sec"><h2>Nova notícia</h2></div><div class="card" id="nf"></div>'
 +'<div class="sec"><h2>Publicadas</h2><small>'+NOT.length+' notícias</small></div><div class="card"><div class="lst">'+(NOT.length?NOT.map(function(n){return '<div class="row"><div style="font-size:24px">'+esc(n.ic)+'</div><div class="t"><b>'+esc(n.titulo)+'</b><small>'+esc(n.cat)+' · '+esc(n.data)+'</small></div><button class="btn sm gh" data-ed="'+n.id+'">Editar</button></div>'}).join(''):'<p class="empty">Nenhuma notícia.</p>')+'</div></div>'
 +'<div class="sec"><h2>Avisos fixos</h2><small>aparecem no topo do app</small></div><div class="card"><div class="f"><span>Título</span><input id="av-t" maxlength="80"></div><div class="f"><span>Texto</span><textarea id="av-x" style="min-height:70px"></textarea></div><label class="chk"><input type="checkbox" id="av-f"> Fixar no topo</label><button class="btn" id="av-s">Publicar aviso</button><div class="lst" style="margin-top:14px">'+AVI.map(function(a){return '<div class="row"><div class="t"><b>'+(a.fixado?'[fixo] ':'')+esc(a.titulo)+'</b><small>'+esc(a.criadoEm)+'</small></div><button class="btn sm er" data-da="'+a.id+'">Apagar</button></div>'}).join('')+'</div></div>';
 formNoticia(null);
 el.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){formNoticia(NOT.filter(function(n){return n.id===b.dataset.ed})[0]);$('nf').scrollIntoView({behavior:'smooth',block:'center'})}});
 el.querySelectorAll('[data-da]').forEach(function(b){b.onclick=function(){if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Confirmar?';return}post('excluirAviso',{id:b.dataset.da}).then(function(r){if(r.ok){toast('Aviso apagado');pNoticias()}else toast(r.erro,1)})}});
 $('av-s').onclick=function(){var t=$('av-t').value.trim();if(!t)return toast('Informe o título do aviso',1);post('salvarAviso',{titulo:t,texto:$('av-x').value.trim(),fixado:$('av-f').checked}).then(function(r){if(r.ok){toast('Aviso publicado');pNoticias()}else toast(r.erro,1)})};
}
function formNoticia(n){
 var f=$('nf');n=n||{};
 f.innerHTML='<div class="chips" id="n-em">'+['📰','🏆','🏐','🏀','📣','⚠️','👑','🎉','📅','📍'].map(function(e){return '<button type="button" data-e="'+e+'">'+e+'</button>'}).join('')+'</div><div class="fr"><div class="f"><span>Ícone</span><input id="n-i" maxlength="4" value="'+esc(n.ic||'')+'" placeholder="📰"></div><div class="f"><span>Categoria</span><select id="n-c">'+['Notícia','Jogo','Patrocínio','Resultado','Bastidores','Aviso'].map(function(c){return '<option'+(c===n.cat?' selected':'')+'>'+c+'</option>'}).join('')+'</select></div></div>'
 +'<div class="f"><span>Título</span><input id="n-t" maxlength="140" value="'+esc(n.titulo||'')+'"></div><div class="f"><span>Data (texto livre)</span><input id="n-d" value="'+esc(n.data||(n.id?'':MESANO()))+'" placeholder="novembro 2026"></div><div class="f"><span>Texto</span><textarea id="n-x">'+esc(n.corpo||'')+'</textarea></div>'
 +'<div class="mut" style="margin:0 0 6px">Como aparece no app</div><div class="al in" id="n-v" style="margin-bottom:14px"></div>'+'<label class="chk"><input type="checkbox" id="n-p"> Avisar por push ao publicar</label><div class="btns"><button class="btn" id="n-s">'+(n.id?'Salvar alterações':'Publicar notícia')+'</button>'+(n.id?'<button class="btn gh" id="n-n">Cancelar</button><button class="btn er" id="n-e">Excluir</button>':'')+'</div>';
 var pv=function(){$('n-v').innerHTML='<div style="display:flex;gap:10px"><span style="font-size:26px">'+esc($('n-i').value||'📰')+'</span><div><b>'+esc($('n-t').value||'Título da notícia')+'</b><span class="mut">'+esc($('n-c').value)+' · '+esc($('n-d').value)+'</span><div style="margin-top:4px">'+esc($('n-x').value.slice(0,140))+'</div></div></div>'};
 ['n-i','n-t','n-c','n-d','n-x'].forEach(function(i){$(i).addEventListener('input',pv)});pv();
 $('n-em').onclick=function(e){var b=e.target.closest('button');if(b){$('n-i').value=b.dataset.e;pv()}};
 if(!n.id){try{var dr=JSON.parse(ls('sca_nd')||'null');if(dr){$('n-t').value=dr.t||'';$('n-x').value=dr.x||'';pv()}}catch(e){}['n-t','n-x'].forEach(function(i){$(i).addEventListener('input',function(){ls('sca_nd',JSON.stringify({t:$('n-t').value,x:$('n-x').value}))})})}
 $('n-s').onclick=function(){var t=$('n-t').value.trim();if(!t)return toast('Informe o título',1);var b=$('n-s');b.disabled=true;
  post('salvarNoticia',{id:n.id,ic:$('n-i').value.trim()||'📰',cat:$('n-c').value,titulo:t,data:$('n-d').value.trim(),corpo:$('n-x').value.trim()}).then(function(r){b.disabled=false;if(!r.ok)return toast(r.erro||'Erro ao salvar',1);toast(n.id?'Notícia atualizada':'Notícia publicada');ls('sca_nd',null);
   if($('n-p').checked)enviarPush(t,$('n-x').value.trim().slice(0,110)||'Nova notícia no app da Supercopa',APPU).then(function(x){toast(x.ok?'Push enviado':'Notícia salva, mas o push falhou',!x.ok)});pNoticias()}).catch(function(){b.disabled=false;toast('Falha de conexão',1)})};
 if(n.id){$('n-n').onclick=function(){formNoticia(null)};$('n-e').onclick=function(){var b=$('n-e');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Confirmar exclusão?';return}post('excluirNoticia',{id:n.id}).then(function(r){if(r.ok){toast('Notícia excluída');pNoticias()}else toast(r.erro,1)})}}
}

/* ---------- PUSH ---------- */
function enviarPush(title,body,url,target){
 var c=new AbortController(),t=setTimeout(function(){c.abort()},70000);
 return fetch(PUSH+'/enviar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:title,body:body,url:url||'/',category:'geral',target:target||'all'}),signal:c.signal}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);var h=JSON.parse(ls('sca_ph')||'[]');h.unshift({t:title,b:body,q:Date.now(),n:j.sucesso||0});ls('sca_ph',JSON.stringify(h.slice(0,30)));return{ok:true,n:j.sucesso||0,j:j}}).catch(function(e){clearTimeout(t);return{ok:false,erro:e.name==='AbortError'?'O servidor demorou demais.':e.message}});
}
function pPush(){
 var el=$('t-push');
 var modelos=[['Jogo começando','Próximo jogo na quadra','O próximo jogo da Supercopa está começando. Venha torcer!'],['Ao vivo agora','Jogo ao vivo','A partida está rolando. Acompanhe o placar em tempo real no app.'],['Resultado','Resultado disponível','Confira o resultado do jogo e a classificação atualizada.'],['Vote','Vote no atleta destaque','A votação está aberta. Escolha o melhor jogador em campo.'],['Quiz','Quiz da Supercopa liberado','Responda o quiz e concorra a prêmio. Você só tem uma tentativa.'],['Intervalo','Intervalo','Aproveite o intervalo. Já voltamos com o próximo jogo.']];
 el.innerHTML='<div class="sec"><h2>Enviar notificação</h2></div><div class="card"><div class="al in" id="pst"><div><b>Inscritos</b><span class="ld"></span> consultando o servidor...</div></div><div class="chips">'+modelos.map(function(m,i){return '<button type="button" data-m="'+i+'">'+m[0]+'</button>'}).join('')+'</div><div class="f"><span>Título</span><input id="p-t" maxlength="60"></div><div class="f"><span>Mensagem</span><textarea id="p-b" maxlength="180" style="min-height:80px"></textarea></div><div class="f"><span>Abrir ao tocar</span><input id="p-u" value="'+APPU+'"></div><div class="btns"><button class="btn" id="p-s">Enviar agora</button></div><p class="mut" style="margin-top:10px">Envio imediato e sem volta. Se o servidor estiver dormindo, o primeiro envio pode levar até 1 minuto.</p></div><div class="sec"><h2>Enviadas</h2></div><div class="card" id="ph"></div>';
 el.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){var m=modelos[b.dataset.m];$('p-t').value=m[1];$('p-b').value=m[2]}});
 var hist=function(){var h=JSON.parse(ls('sca_ph')||'[]');$('ph').innerHTML=h.length?'<div class="lst">'+h.map(function(x){return '<div class="row"><div class="t"><b>'+esc(x.t)+'</b><small>'+esc(x.b)+'</small></div><div style="text-align:right"><span class="pill ok">'+x.n+' ok</span><br><small class="mut">'+new Date(x.q).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</small></div></div>'}).join('')+'</div>':'<p class="empty">Nada enviado por este aparelho ainda.</p>'};hist();
 fetch(PUSH+'/status').then(function(r){return r.json()}).then(function(j){$('pst').className='al '+(j.total>=30?'ok':'wa');$('pst').innerHTML='<div><b>'+N(j.total)+' aparelho(s) com notificação ativa</b>'+(j.total<30?'Poucos inscritos: divulgue o botão de ativar notificações no app.':'Servidor online.')+'</div>'}).catch(function(){$('pst').className='al er';$('pst').innerHTML='<div><b>Servidor não respondeu</b>Tente de novo em instantes.</div>'});
 var s=$('p-s');s.onclick=function(){var t=$('p-t').value.trim(),b=$('p-b').value.trim();if(!t||!b)return toast('Preencha título e mensagem',1);if(s.dataset.c!=='1'){s.dataset.c='1';s.textContent='Confirmar envio?';setTimeout(function(){s.dataset.c='';s.textContent='Enviar agora'},5000);return}
  s.dataset.c='';s.disabled=true;s.textContent='Enviando...';enviarPush(t,b,$('p-u').value.trim()).then(function(r){s.disabled=false;s.textContent='Enviar agora';if(r.ok){toast('Enviado para '+r.n+' aparelho(s)');$('p-t').value='';$('p-b').value='';hist()}else toast(r.erro,1)})};
 return Promise.resolve();
}

/* ---------- SAÚDE ---------- */
function ping(url){var t=performance.now();return fetch(url,{mode:'no-cors',cache:'no-store'}).then(function(){return{ok:true,ms:Math.round(performance.now()-t)}}).catch(function(){return{ok:false,ms:Math.round(performance.now()-t)}})}
function pSaude(){
 var el=$('t-saude');el.innerHTML=skel();var R=[];
 var add=function(grupo,nome,st,det,ms){R.push({g:grupo,n:nome,s:st,d:det,ms:ms})};
 var lat=function(ms){return ms>2500?'wa':'ok'};
 var T=function(a,p){return get(a,p).then(function(j){return j},function(e){return{ok:false,erro:e.message,_ms:0}})};
 return Promise.all([ping(SITE),ping(APPU),T('noticias'),T('timesPublicos'),T('torneio',{modalidade:'volei'}),T('partidasTodas'),T('count_acessos_site'),post('saudeSistema',{}),ping(PUSH+'/status'),fetch(PUSH+'/status').then(function(r){return r.json()}).catch(function(){return null}),ping(SITE+'novo/app.js'),ping(APPU+'novo/skin.js'),T('feedback')]).then(function(r){
  add('Site','Site público',r[0].ok?lat(r[0].ms):'er',r[0].ok?'respondeu em '+r[0].ms+' ms':'não respondeu',r[0].ms);
  add('Site','Script do site',r[10].ok?lat(r[10].ms):'er',r[10].ok?'carregou em '+r[10].ms+' ms':'não carregou',r[10].ms);
  add('Site','Registro de acessos',r[6].ok===false||r[6].unicos==null?'er':'ok',r[6].unicos!=null?N(r[6].unicos)+' aparelhos registrados':'sem resposta',r[6]._ms);
  add('App','App (PWA)',r[1].ok?lat(r[1].ms):'er',r[1].ok?'respondeu em '+r[1].ms+' ms':'não respondeu',r[1].ms);
  add('App','Script do app',r[11].ok?lat(r[11].ms):'er',r[11].ok?'carregou em '+r[11].ms+' ms':'não carregou',r[11].ms);
  add('App','Notícias',r[2].ok?lat(r[2]._ms):'er',r[2].ok?(r[2].noticias||[]).length+' notícias · '+r[2]._ms+' ms':(r[2].erro||'erro'),r[2]._ms);
  add('App','Times',r[3].ok?lat(r[3]._ms):'er',r[3].ok?(r[3].times||[]).length+' times · '+r[3]._ms+' ms':(r[3].erro||'erro'),r[3]._ms);
  add('App','Torneio (jogos e classificação)',r[4].ok?lat(r[4]._ms):'er',r[4].ok?(r[4].jogos||[]).length+' jogos na chave · '+r[4]._ms+' ms':(r[4].erro||'erro'),r[4]._ms);
  var pa=(r[5].partidas||[]),av=pa.filter(function(p){return p.status==='em_andamento'}).length,fa=pa.filter(function(p){return p.status==='sets_completos'}).length,fi=pa.filter(function(p){return p.status==='finalizada'}).length;
  add('Súmula','Banco da súmula',r[5].ok?lat(r[5]._ms):'er',r[5].ok?pa.length+' partidas · '+r[5]._ms+' ms':(r[5].erro||'erro'),r[5]._ms);
  add('Súmula','Partidas ao vivo',av?'ok':'in',av+' em andamento · '+fi+' finalizadas',0);
  add('Súmula','Esperando finalizar',fa?'wa':'ok',fa?fa+' partida(s) com sets completos sem finalizar':'nenhuma pendente',0);
  var sa=r[7];
  if(sa&&sa.ok){sa.itens.forEach(function(i){add('Sistema',i.nome,i.status==='ok'?'ok':i.status==='erro'?'er':'wa',i.detalhe,0)})}else add('Sistema','Verificação do servidor','er',(sa&&sa.erro)||'sem resposta',0);
  add('Notificações','Servidor de push',r[9]?'ok':'er',r[9]?N(r[9].total)+' aparelho(s) inscritos · '+r[8].ms+' ms':'não respondeu (pode estar dormindo)',r[8].ms);
  add('Feedback','Respostas do público',r[12].ok?'ok':'er',r[12].ok?(r[12].respostas||[]).length+' respostas':(r[12].erro||'erro'),r[12]._ms);
  var er=R.filter(function(x){return x.s==='er'}).length,wa=R.filter(function(x){return x.s==='wa'}).length,lv=er?'er':wa?'wa':'ok';
  var txt='RELATÓRIO DE FUNCIONAMENTO - SUPERCOPA\n'+new Date().toLocaleString('pt-BR')+'\nStatus geral: '+(er?er+' falha(s)':wa?wa+' aviso(s)':'tudo ok')+'\n';var gs=[];R.forEach(function(x){if(gs.indexOf(x.g)<0)gs.push(x.g)});
  gs.forEach(function(g){txt+='\n'+g.toUpperCase()+'\n';R.filter(function(x){return x.g===g}).forEach(function(x){txt+=(x.s==='ok'?'[ok] ':x.s==='er'?'[FALHA] ':x.s==='wa'?'[atenção] ':'[info] ')+x.n+': '+x.d+'\n'})});
  var h=JSON.parse(ls('sca_sh')||'[]');h.unshift({q:Date.now(),e:er,w:wa});ls('sca_sh',JSON.stringify(h.slice(0,12)));
  el.innerHTML='<div class="hlt '+lv+'"><b>'+(er?er+' falha(s) encontrada(s)':wa?wa+' ponto(s) de atenção':'Tudo funcionando')+'</b><span style="flex:1"></span><span>'+R.length+' verificações</span></div>'
  +gs.map(function(g){return '<div class="sec"><h2>'+g+'</h2></div><div class="card"><div class="lst">'+R.filter(function(x){return x.g===g}).map(function(x){return '<div class="row"><span class="dot '+(x.s==='in'?'':x.s)+'"></span><div class="t"><b>'+esc(x.n)+'</b><small>'+esc(x.d)+'</small></div></div>'}).join('')+'</div></div>'}).join('')
  +'<div class="sec"><h2>Relatório</h2></div><div class="card"><div class="btns"><button class="btn" id="s-c">Copiar relatório</button><button class="btn gh" id="s-w">Enviar por WhatsApp</button><button class="btn gh" id="s-r">Verificar de novo</button></div><p class="mut" style="margin-top:10px">As verificações são feitas agora, a partir deste aparelho. Últimos testes aqui: '+h.slice(0,6).map(function(x){return new Date(x.q).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+(x.e?' ('+x.e+' falha)':x.w?' ('+x.w+' aviso)':' ok')}).join(' · ')+'</p></div>';
  $('s-c').onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){toast('Relatório copiado')},function(){toast('Não foi possível copiar',1)})};
  $('s-w').onclick=function(){window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')};
  $('s-r').onclick=function(){LOADED.saude=false;ir('saude',true)};
 });
}

/* ---------- PRÊMIOS ---------- */
function wa(fone,msg){var d=String(fone||'').replace(/\D/g,'');if(d.length<=11)d='55'+d;return 'https://wa.me/'+d+'?text='+encodeURIComponent(msg)}

/* ---------- DESTAQUE DA PARTIDA (nome, time e foto) ---------- */
var BASQ_T=['São Pedro Basquete','Central Serrano Basquete','Aracruz Basquete','Marlins','Crossover Basquete','CT das Montanhas'];
var DFOTO='';
function reduzirFoto(file,max){return new Promise(function(ok,no){var fr=new FileReader();fr.onerror=function(){no(new Error('Não foi possível ler a foto.'))};fr.onload=function(){var im=new Image();im.onerror=function(){no(new Error('Imagem inválida.'))};im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.84))};im.src=fr.result};fr.readAsDataURL(file)})}
function destaqueHtml(lista,times){
 DFOTO='';
 var op=function(a){return a.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')};
 setTimeout(bindDestaque,0);
 return '<div class="sec"><h2>Destaque da partida</h2><small>aparece no site e no app</small></div><div class="card"><div class="fr" style="grid-template-columns:1fr 1fr"><div class="f"><span>Modalidade</span><select id="d-m"><option>Vôlei</option><option>Basquete</option></select></div><div class="f"><span>Jogo</span><input id="d-j" maxlength="60" placeholder="Jogo 5 · Semifinal"></div></div>'
 +'<div class="f"><span>Time</span><select id="d-e"></select></div><div class="f"><span>Nome do atleta</span><input id="d-n" maxlength="80" autocapitalize="words"></div><div class="f"><span>Observação (opcional)</span><input id="d-o" maxlength="140" placeholder="Ex.: 22 pontos e 3 bloqueios"></div>'
 +'<div class="f"><span>Foto</span><input type="file" id="d-f" accept="image/*"></div><div id="d-p" style="margin-bottom:12px"></div><label class="chk" style="margin:0 0 12px"><input type="checkbox" id="d-g" checked> Publicar também na galeria</label><button class="btn w" id="d-s">Salvar destaque</button>'
 +'<div class="lst" style="margin-top:16px">'+(lista.length?lista.map(function(x){return '<div class="row">'+(x.foto?'<img src="'+esc(x.foto)+'" alt="" style="width:52px;height:52px;object-fit:cover;flex:none">':'<div style="width:52px;height:52px;background:var(--soft);flex:none"></div>')+'<div class="t"><b>'+esc(x.nome)+'</b><small>'+esc(x.equipe)+' · '+esc(x.modalidade)+' · '+esc(x.jogo||'')+'</small></div><button class="btn sm er" data-dd="'+x.id+'">Apagar</button></div>'}).join(''):'<p class="empty">Nenhum destaque cadastrado ainda.</p>')+'</div></div>'
 +'<script type="application/json" id="d-times">'+JSON.stringify({v:times,b:BASQ_T}).replace(/</g,'\\u003c')+'</script>';
}
function bindDestaque(){
 var el=$('d-m');if(!el)return;var T={v:[],b:BASQ_T};try{T=JSON.parse($('d-times').textContent)}catch(e){}
 var fill=function(){var l=$('d-m').value==='Basquete'?T.b:T.v;$('d-e').innerHTML=l.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')};fill();$('d-m').onchange=fill;
 $('d-f').onchange=function(){var inp=this,f=inp.files[0];DFOTO='';$('d-p').innerHTML='';if(!f)return;recortar(f,{asp:1,saida:800,circulo:true,titulo:'Enquadre a foto do atleta (círculo do telão)'}).then(function(u){DFOTO=u;$('d-p').innerHTML='<img src="'+u+'" alt="" style="width:120px;height:120px;object-fit:cover;border-radius:50%">'}).catch(function(e){inp.value='';if(e&&e.message!=='cancelado')toast(e.message,1)})};
 $('d-s').onclick=function(){var n=$('d-n').value.trim();if(!n)return toast('Informe o nome do atleta',1);if(!DFOTO)return toast('Escolha a foto do atleta',1);var b=$('d-s');b.disabled=true;b.textContent='Salvando...';
  post('salvarDestaquePartida',{modalidade:$('d-m').value,jogo:$('d-j').value.trim(),equipe:$('d-e').value,nome:n,observacao:$('d-o').value.trim(),fotoBase64:DFOTO}).then(function(r){b.disabled=false;b.textContent='Salvar destaque';if(!r.ok)return toast(r.erro||'Erro ao salvar',1);
   var fim=function(){toast('Destaque salvo');LOADED.premios=false;ir('premios',true)};
   if(!$('d-g')||!$('d-g').checked)return fim();
   dataImg(DFOTO).then(function(im){var t=galReduz(im,480,.78);return post('galeriaEnviar',{full:DFOTO,thumb:t.data,w:im.naturalWidth,h:im.naturalHeight,tw:t.w,th:t.h,legenda:'Destaque: '+n})}).then(function(g){if(g&&g.ok)toast('Destaque salvo e publicado na galeria');else toast('Destaque salvo, mas a galeria falhou: '+((g&&g.erro)||''),1);LOADED.premios=false;ir('premios',true)}).catch(fim)}).catch(function(){b.disabled=false;b.textContent='Salvar destaque';toast('Falha de conexão',1)})};
 document.querySelectorAll('[data-dd]').forEach(function(b){b.onclick=function(){if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Confirmar?';return}post('excluirDestaquePartida',{id:b.dataset.dd}).then(function(r){if(r.ok){toast('Destaque apagado');LOADED.premios=false;ir('premios',true)}else toast(r.erro,1)})}});
}
function pPremios(){
 var el=$('t-premios');el.innerHTML=skel();
 return Promise.all([safe(get('ranking_quiz')),safe(get('rankingDestaque')),safe(post('listarVotosDestaque',{})),safe(get('votacao')),safe(get('destaques')),safe(get('timesPublicos'))]).then(function(r){
  var q=(r[0]&&r[0].ranking)||[],rk=(r[1]&&r[1].ranking)||[],vt=(r[2]&&r[2].votos)||[],vo=r[3]||{};
  var dpl=((r[4]&&r[4].destaques)||[]).slice().reverse(),tms=((r[5]&&r[5].times)||[]).map(function(x){return x.nome});
  el.innerHTML=destaqueHtml(dpl,tms)+'<div class="sec"><h2>Quiz</h2><small>'+q.length+' participante(s)</small></div><div class="card"><p class="mut" style="margin-bottom:8px">Ranking geral: maior % de acertos; no empate, menor tempo. Vale o melhor resultado por WhatsApp. Hoje o ranking mistura vôlei e basquete.</p><div class="lst">'+(q.length?q.slice(0,30).map(function(p,i){return '<div class="row"><span class="pill'+(i===0?' ok':'')+'">'+(i+1)+'º</span><div class="t"><b>'+esc(p.nome)+'</b><small>'+p.acertos+' de '+p.total+' · '+p.tempo+'s · '+esc(p.fone)+'</small></div><b style="font:800 22px var(--display)">'+Math.round(p.pct)+'%</b>'+(i===0?'<a class="btn sm" target="_blank" rel="noopener" href="'+wa(p.fone,'Olá, '+p.nome.split(' ')[0]+'! Você ficou em 1º lugar no Quiz da Supercopa AFC. Parabéns! Venha buscar seu prêmio com a organização.')+'">Avisar</a>':'')+'</div>'}).join(''):'<p class="empty">Ninguém respondeu ainda.</p>')+'</div></div>'
  +'<div class="sec"><h2>Atleta da galera</h2><small>'+N(vo.totalVotos||0)+' votos · votação '+(vo.aberta?'✅ aberta':vo.antes?'ainda não abriu':'❌ fechada')+'</small></div><div class="card"><p class="mut" style="margin-bottom:8px">Horário: abre sábado 28/11 às 14h30 e fecha domingo 29/11 às 14h. '+(vo.abreEm?'Agora: abre '+esc(new Date(vo.abreEm).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}))+' · fecha '+esc(new Date(vo.encerraEm).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}))+'.':'')+'</p><div class="btns"><button class="btn" id="v-abrir">✅ Abrir votação agora</button><button class="btn gh" id="v-fim">Encerrar agora</button><button class="btn gh" id="v-pad">Horário padrão</button></div><p class="mut" style="margin-top:8px;font-size:12px">Acesse no app: <b>supercopaafc.com.br#destaque</b></p></div><div class="card"><div class="lst">'+(rk.length?rk.slice(0,20).map(function(p){return '<div class="row"><span class="pill">'+p.pos+'º</span><div class="t"><b>'+esc(p.nome)+'</b><small>'+esc(p.equipe)+' · camisa '+esc(p.numero||'-')+'</small></div><b style="font:800 20px var(--display)">'+p.votos+' <span class="mut" style="font:500 13px var(--body)">('+p.pct+'%)</span></b></div>'}).join(''):'<p class="empty">Sem votos ainda.</p>')+'</div></div>'
  +'<div class="sec"><h2>Últimos votos</h2></div><div class="card"><div class="lst">'+(vt.length?vt.slice(0,12).map(function(v){return '<div class="row"><div class="t"><b>'+esc(v.atleta_nome)+'</b><small>'+esc(v.equipe)+' · votante '+esc(v.nome_votante)+' · fone final '+esc(v.tel_final)+(v.teste?' · teste':'')+'</small></div><small class="mut">'+esc(v.criado_em)+'</small></div>'}).join(''):'<p class="empty">Nenhum voto.</p>')+'</div></div>';
 var vc=function(id,dados,msg){var b=$(id);if(!b)return;b.onclick=function(){b.disabled=true;post('definirVotacao',dados).then(function(r){b.disabled=false;if(!r.ok)return toast(r.erro||'Erro',1);toast(msg);pPremios()})}};
 vc('v-abrir',{aberta:true,forceAberta:true},'✅ Votação aberta!');vc('v-fim',{aberta:false},'Votação encerrada');vc('v-pad',{aberta:true},'Votação no horário padrão');
 });
}

/* ---------- MAIS ---------- */
var CHK=['Criar a chave do vôlei (Torneio → Criar chave)','Todas as equipes com atletas, técnico e assinaturas','Ensaiar o protocolo de contingência da súmula','Confirmar árbitros cadastrados com assinatura','Testar a súmula com um jogo de teste e limpar os testes','Conferir a transmissão ao vivo (link do YouTube)','Mandar push avisando que o app está pronto','Liberar o quiz de vôlei (dia 28/11)','Abrir a votação do atleta destaque','Manter o projeto do Supabase ativo e fazer backup'];
/* ---------- WHATSAPP: texto pronto + aviso quando o jogo muda ---------- */
var ZAP={D:{},mod:'volei',pend:null,prev:null,tm:null};
var Z_FASE={grupos:'Fase de grupos',oitavas:'Oitavas de final',quartas:'Quartas de final',semi:'Semifinal',semifinal:'Semifinal',final:'FINAL',terceiro:'Disputa do 3º lugar'};
var Z_ROD='\n📲 Acompanhe ao vivo: https://www.supercopaafc.com.br';
function zFn(d){return d?String(d).split('-').reverse().slice(0,2).join('/'):''}
function zNome(j,l){return j[l+'Definida']?j[l]:(j['rotulo'+(l==='casa'?'Casa':'Visitante')]||'A definir')}
function zCab(m){return (m==='basquete'?'🏀':'🏐')+' *SUPERCOPA AFC 2026*\n'}
function zLoc(j){return [j.hora&&('⏰ '+j.hora),j.quadra&&('📍 '+j.quadra)].filter(Boolean).join('  ')}
function zIni(j,m){return zCab(m)+'*VAI COMEÇAR!* 🔥\n'+(Z_FASE[j.fase]||j.fase)+(j.grupo?' · Grupo '+j.grupo:'')+'\n\n*'+zNome(j,'casa')+'* x *'+zNome(j,'visitante')+'*\n'+zLoc(j)+Z_ROD}
function zRes(j,m){var p=(j.parciais||[]).map(function(x){return x.a+'x'+x.b}).join(' · ');if(j.wo)return zCab(m)+'*W.O.* ⚠️\n'+zNome(j,'casa')+' x '+zNome(j,'visitante')+'\nVitória de *'+j.vencedor+'*'+Z_ROD;return zCab(m)+'*FIM DE JOGO* ✅\n'+(Z_FASE[j.fase]||j.fase)+(j.grupo?' · Grupo '+j.grupo:'')+'\n\n'+zNome(j,'casa')+' *'+j.setsCasa+' x '+j.setsVisitante+'* '+zNome(j,'visitante')+(p?'\nParciais: '+p:'')+'\n🏆 Vitória de *'+j.vencedor+'*'+Z_ROD}
function zClassif(g,m){var md=['🥇','🥈','🥉'];return zCab(m)+'*CLASSIFICAÇÃO · GRUPO '+g.grupo+'*\n\n'+g.tabela.map(function(t,i){return (md[i]||(i+1)+'º')+' *'+t.equipe+'* · '+t.pontos+' pts · '+t.vitorias+'V '+t.derrotas+'D · saldo '+(t.saldoSets>0?'+':'')+t.saldoSets+' sets'}).join('\n')+Z_ROD}
function zAgenda(dia,js,m){return zCab(m)+'*JOGOS DE '+zFn(dia)+'*\n\n'+js.map(function(j){return '⏰ '+(j.hora||'--')+' · '+zNome(j,'casa')+' x '+zNome(j,'visitante')+(j.quadra?' ('+j.quadra+')':'')}).join('\n')+Z_ROD}
function zBusca(){return Promise.all([safe(get('torneio',{modalidade:'volei'})),safe(get('torneio',{modalidade:'basquete'}))]).then(function(r){ZAP.D={volei:r[0]||{},basquete:r[1]||{}};return ZAP.D})}
/* compara com a leitura anterior e avisa: jogo começou / jogo acabou */
function zVigia(){
 zBusca().then(function(D){
  var snap={};['volei','basquete'].forEach(function(m){((D[m]&&D[m].jogos)||[]).forEach(function(j){snap[m+':'+j.id]={s:j.status,j:j,m:m}})});
  if(ZAP.prev){Object.keys(snap).forEach(function(k){var a=ZAP.prev[k],b=snap[k];if(!a||a.s===b.s)return;
   var fim=b.s==='finalizado',ini=/andamento|ao_vivo|aovivo/i.test(b.s);if(!fim&&!ini)return;
   var t=fim?zRes(b.j,b.m):zIni(b.j,b.m),tit=(fim?'Fim de jogo: ':'Vai começar: ')+zNome(b.j,'casa')+' x '+zNome(b.j,'visitante');
   ZAP.pend={t:t,tit:tit};try{ss('sca_zpend',JSON.stringify(ZAP.pend))}catch(e){}
   if('Notification' in window&&Notification.permission==='granted'){try{navigator.serviceWorker.ready.then(function(reg){reg.showNotification(tit,{body:'Toque para abrir o texto e enviar no grupo.',icon:'icon-192.png',tag:'zap-'+k,data:{tab:'zap'}})})}catch(e){new Notification(tit)}}
   if(TAB==='zap')pZap();else toast('📲 '+tit+' (aba WhatsApp)')})}
  ZAP.prev=snap});
}
function zLiga(){if(ZAP.tm)return;zVigia();ZAP.tm=setInterval(zVigia,20000)}
function pZap(){
 var el=$('t-zap');el.innerHTML=skel();
 return zBusca().then(function(){
  var mod=ss('sca_zmod')||'volei';
  if(!ZAP.pend){try{ZAP.pend=JSON.parse(ss('sca_zpend')||'null')}catch(e){}}
  var T=ZAP.D[mod],js=((T&&T.jogos)||[]).slice().sort(function(a,b){return (a.data+a.hora)<(b.data+b.hora)?-1:1}),gr=(T&&T.grupos)||[],dias={};
  js.forEach(function(j){(dias[j.data]=dias[j.data]||[]).push(j)});
  var perm=('Notification' in window)?Notification.permission:'unsupported';
  var h='<div class="sec"><h2>Mensagens do WhatsApp</h2><small>o texto sai pronto; você só toca em enviar</small></div>';
  if(perm!=='granted')h+='<div class="card"><p class="mut">'+(perm==='unsupported'?'Este aparelho não permite notificações do navegador.':perm==='denied'?'As notificações estão bloqueadas nas configurações do navegador.':'Ative o aviso para receber uma notificação quando um jogo começar ou terminar.')+'</p>'+(perm==='default'?'<div class="btns"><button class="btn" id="z-n">Ativar avisos</button></div>':'')+'</div>';
  else h+='<div class="card"><p class="mut">Avisos ativos: com o app aberto (ou em segundo plano), você recebe uma notificação quando um jogo começa ou termina.</p></div>';
  if(ZAP.pend)h+='<div class="card" style="border-left:4px solid var(--b1)"><b>'+esc(ZAP.pend.tit)+'</b><div class="btns" style="margin-top:8px"><button class="btn" id="z-p">Abrir texto</button></div></div>';
  h+='<div class="card"><div class="btns"><button class="btn'+(mod==='volei'?'':' gh')+'" data-m="volei">Vôlei</button><button class="btn'+(mod==='basquete'?'':' gh')+'" data-m="basquete">Basquete</button></div></div>';
  if(!js.length)h+='<div class="al"><div><b>Sem jogos ainda</b>Crie a chave em Torneio no painel completo e as mensagens aparecem aqui.</div></div>';
  else{
   h+='<div class="sec"><h2>Jogos</h2></div><div class="card">'+js.map(function(j){var fim=j.status==='finalizado';return '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(128,128,128,.25)"><div style="min-width:0"><b>'+esc(zNome(j,'casa'))+' x '+esc(zNome(j,'visitante'))+'</b><br><small class="mut">'+zFn(j.data)+' '+esc(j.hora||'')+' · '+esc(Z_FASE[j.fase]||j.fase)+(fim?' · '+j.setsCasa+'x'+j.setsVisitante:'')+'</small></div><div class="btns" style="flex:none"><button class="btn gh" data-i="'+esc(j.id)+'" data-k="ini">Vai começar</button>'+(fim?'<button class="btn" data-i="'+esc(j.id)+'" data-k="res">Resultado</button>':'')+'</div></div>'}).join('')+'</div>';
   h+='<div class="sec"><h2>Agenda e classificação</h2></div><div class="card"><div class="btns">'+Object.keys(dias).map(function(d){return '<button class="btn gh" data-d="'+d+'">Jogos de '+zFn(d)+'</button>'}).join('')+gr.map(function(g,i){return '<button class="btn gh" data-g="'+i+'">Classificação '+esc(g.grupo)+'</button>'}).join('')+(T.campeao?'<button class="btn" data-c="1">Campeão</button>':'')+'</div></div>';
  }
  h+='<div class="sec"><h2>Mensagem</h2></div><div class="card"><textarea id="z-t" rows="10" style="width:100%;font:inherit;padding:10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit" placeholder="Toque em um botão acima para gerar o texto. Você pode editar antes de enviar."></textarea><div class="btns" style="margin-top:10px"><a class="btn" id="z-w" target="_blank" rel="noopener" href="#">Enviar no WhatsApp</a><button class="btn gh" id="z-c">Copiar</button></div><p class="mut" style="margin-top:8px">Ao tocar em enviar, o WhatsApp abre e você escolhe o grupo.</p></div>';
  el.innerHTML=h;
  var ta=$('z-t'),upd=function(){$('z-w').href='https://wa.me/?text='+encodeURIComponent(ta.value)};ta.oninput=upd;
  var set=function(t){ta.value=t;upd();ta.scrollIntoView({behavior:'smooth',block:'center'})};
  var q=function(s,f){el.querySelectorAll(s).forEach(f)};
  q('[data-m]',function(b){b.onclick=function(){ss('sca_zmod',b.dataset.m);pZap()}});
  q('[data-k]',function(b){b.onclick=function(){var j=js.filter(function(x){return x.id===b.dataset.i})[0];set(b.dataset.k==='ini'?zIni(j,mod):zRes(j,mod))}});
  q('[data-d]',function(b){b.onclick=function(){set(zAgenda(b.dataset.d,dias[b.dataset.d],mod))}});
  q('[data-g]',function(b){b.onclick=function(){set(zClassif(gr[+b.dataset.g],mod))}});
  q('[data-c]',function(b){b.onclick=function(){var c=T.campeao;set(zCab(mod)+'🏆 *CAMPEÃO!* 🏆\n\nParabéns, *'+(c.equipe||c.nome||c)+'*!\n\nObrigado a todas as equipes, atletas e ao público que fizeram a Supercopa.'+Z_ROD)}});
  var zp=$('z-p');if(zp)zp.onclick=function(){set(ZAP.pend.t)};
  var zn=$('z-n');if(zn)zn.onclick=function(){Notification.requestPermission().then(function(){pZap()})};
  var cp=$('z-c');cp.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(function(){toast('Texto copiado')}).catch(function(){ta.select();toast('Selecione e copie',1)})};
  if(ZAP.pend&&!ta.value)set(ZAP.pend.t);
 });
}
function pTelao(){
 var el=$('t-telao');el.innerHTML=skel();var TL='https://drdiegopadua.github.io/supercopapainelcontrole/telao-led.html';
 return get('telaoAviso').then(function(a){
  el.innerHTML='<div class="sec"><h2>Telão de LED</h2><small>controle do que aparece no ginásio</small></div>'
  +'<div class="card"><h3>Aviso da organização</h3><p class="mut" style="margin:6px 0 10px">Aparece em uma faixa vermelha por cima de tudo no telão, em até 8 segundos.</p><div class="f"><span>Texto do aviso</span><textarea id="t-t" rows="3" maxlength="220" placeholder="Ex.: Jogo da quadra alternativa adiado em 15 minutos" style="width:100%;padding:10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></textarea></div>'
  +'<div class="f"><span>Sai sozinho depois de</span><select id="t-m"><option value="0">Fica até eu tirar</option><option value="2">2 minutos</option><option value="5">5 minutos</option><option value="10">10 minutos</option><option value="30">30 minutos</option></select></div>'
  +'<div class="btns"><button class="btn" id="t-on">Mostrar no telão</button><button class="btn gh" id="t-off">Tirar do telão</button></div><p class="mut" id="t-s" style="margin-top:10px"></p></div>'
  +(function(){var f=(['pre','apresentacao','jogos','publicidade','entretenimento','encerramento']);var fn=['Pré-evento','Equipes','Jogos','Publicidade','Diversão','Encerramento'];var ativa=(function(){try{return localStorage.getItem('sc-telao-fase')||'jogos';}catch(e){return 'jogos';}})();return '<div class="card" id="tc-card"><h3>Fase do telão</h3><p class="mut" style="margin:6px 0 10px">Escolha o que aparece agora no telão do ginásio. Muda imediatamente.</p><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px" id="tc-fases">'+f.map(function(k,i){return '<button class="btn'+(ativa===k?' ':'  gh')+'" style="font-size:12px;padding:9px 4px;'+(ativa===k?'background:var(--b1);color:#fff;':'')+'" data-f="'+k+'" id="tc-f-'+k+'">'+fn[i]+'</button>';}).join('')+'</div><div class="btns" style="margin-top:12px"><button class="btn gh" id="tc-prev">◀ Anterior</button><button class="btn gh" id="tc-next">Próxima ▶</button><button class="btn gh" id="tc-pause">⏸ Pausar</button></div><p class="mut" id="tc-status" style="margin-top:8px">Fase ativa: <b id="tc-fase-label">'+fn[f.indexOf(ativa)]+'</b></p></div>';})()
  +'<div class="card"><h3>O que passa sozinho</h3><p class="mut" style="margin-top:6px">Classificação, jogos do dia, mata-mata (quando as quartas forem sorteadas), destaques, quiz, patrocinadores e fotos. Quando um jogo termina, o placar final aparece em cartão grande por 20 segundos. As fotos você escolhe em Mais, Galeria.</p><div class="btns" style="margin-top:10px"><a class="btn gh" href="'+TL+'" target="_blank" rel="noopener">Abrir o telão</a></div></div>'
  +'<div class="card"><h3>Overlay do placar (OBS)</h3><p class="mut" style="margin-top:6px">Coloque como fonte do tipo Browser no OBS. Use o placar manual para controlar os pontos.</p><div class="btns" style="margin-top:10px"><a class="btn gh" href="https://drdiegopadua.github.io/supercopapainelcontrole/overlay-volei.html?estilo=cinema" target="_blank" rel="noopener">Abrir overlay</a><a class="btn gh" href="https://drdiegopadua.github.io/supercopapainelcontrole/placar-manual.html" target="_blank" rel="noopener">Placar manual</a></div></div>'
  +'<div class="card"><h3>Overlay pré-jogo (OBS)</h3><p class="mut" style="margin-top:6px">Aparece antes de cada partida. Fonte Browser 1920×1080 no OBS.</p>'
  +'<div class="f"><span>Time da casa</span><input id="pm-casa" type="text" placeholder="ES Vôlei" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div>'
  +'<div class="f"><span>Visitante</span><input id="pm-vis" type="text" placeholder="CTV Arabôlei" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px"><div class="f"><span>Data</span><input id="pm-data" type="text" placeholder="28/11" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div><div class="f"><span>Horário</span><input id="pm-hora" type="text" placeholder="13H00" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div></div>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px"><div class="f"><span>Quadra</span><input id="pm-quadra" type="text" placeholder="Quadra Principal" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div><div class="f"><span>Grupo</span><select id="pm-grupo" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"><option value="">—</option><option>A</option><option>B</option><option>C</option><option>D</option></select></div></div>'
  +'<div class="btns" style="margin-top:12px"><button class="btn" id="pm-btn">Abrir overlay pré-jogo</button></div></div>';
  $('t-t').value=a.texto||'';
  var st=function(x){$('t-s').textContent=x.ativo?'No ar agora: “'+x.texto+'”':'Nenhum aviso no ar.'};st(a);
  $('t-on').onclick=function(){var t=$('t-t').value.trim();if(!t)return toast('Escreva o aviso',1);var b=$('t-on');b.disabled=true;post('telaoAvisoSalvar',{texto:t,ativo:true,minutos:+$('t-m').value}).then(function(r){b.disabled=false;if(!r.ok)return toast(r.erro||'Erro',1);toast('Aviso no ar');st(r)})};
  $('t-off').onclick=function(){post('telaoAvisoSalvar',{texto:$('t-t').value.trim(),ativo:false}).then(function(r){if(!r.ok)return toast(r.erro||'Erro',1);toast('Aviso retirado');st(r)})};
  // controle de fase do telão
  (function(){
   var FNAMES={'pre':'Pré-evento','apresentacao':'Equipes','jogos':'Jogos','publicidade':'Publicidade','entretenimento':'Diversão','encerramento':'Encerramento'};
   var bc=null;try{bc=new BroadcastChannel('supercopa-telao');}catch(e){}
   var pausado=false;
   function enviar(msg){
    msg=Object.assign({cid:Date.now().toString(36)+Math.random().toString(36).slice(2,8)},msg);
    try{if(bc)bc.postMessage(msg);}catch(e){}
    post('telaoCmd',{cmd:msg}).then(function(r){if(!r||!r.ok)toast('Telão: '+((r&&r.erro)||'não recebeu'),1)}).catch(function(){toast('Telão: sem conexão',1)});
   }
   function setFase(f){
    try{localStorage.setItem('sc-telao-fase',f);}catch(e){}
    enviar({type:'fase',fase:f});
    document.querySelectorAll('#tc-fases button').forEach(function(b){
     var on=b.dataset.f===f;
     b.className='btn'+(on?'':' gh');
     b.style.background=on?'var(--b1)':'';b.style.color=on?'#fff':'';
    });
    var lb=$('tc-fase-label');if(lb)lb.textContent=FNAMES[f]||f;
    toast('Telão: '+FNAMES[f]);
   }
   document.querySelectorAll('#tc-fases button').forEach(function(b){b.onclick=function(){setFase(b.dataset.f);};});
   $('tc-prev').onclick=function(){enviar({type:'voltar'});toast('◀');};
   $('tc-next').onclick=function(){enviar({type:'avancar'});toast('▶');};
   var mdDiv=document.createElement('div');mdDiv.style.cssText='margin-top:10px';
   var fixoAtual=(function(){try{return localStorage.getItem('sc-telao-fixo')==='1'}catch(e){return false}})();
   mdDiv.innerHTML='<p class="mut" style="margin-bottom:6px;font-size:12px">Modo:</p><div class="btns"><button class="btn" data-m="0">🔁 Loop</button><button class="btn" data-m="1">📌 Tela fixa</button></div>';
   function pintaModo(){mdDiv.querySelectorAll('button[data-m]').forEach(function(b){var on=(b.dataset.m==='1')===fixoAtual;b.className='btn'+(on?'':' gh')})}
   mdDiv.querySelectorAll('button[data-m]').forEach(function(b){b.onclick=function(){fixoAtual=b.dataset.m==='1';try{localStorage.setItem('sc-telao-fixo',fixoAtual?'1':'0')}catch(e){}enviar({type:'modo',fixo:fixoAtual});pintaModo();toast(fixoAtual?'Telão: tela fixa':'Telão: loop')}});
   pintaModo();$('tc-card').appendChild(mdDiv);
   $('tc-pause').onclick=function(){pausado=!pausado;enviar({type:'pausa',val:pausado});$('tc-pause').textContent=pausado?'▶ Retomar':'⏸ Pausar';toast(pausado?'Telão pausado':'Telão retomado');};
   var telas=[['contagem','⏳ Contagem'],['boasvindas','👋 Boas-vindas'],['equipes','🛡️ Equipes'],['aovivo','🔴 Ao vivo'],['proximo','⏭️ Próximo jogo'],['classificacao','📊 Classificação'],['resultado','🏁 Resultado'],['destaquepartida','⭐ Destaque da partida'],['publicidade','🎯 Patrocinadores'],['quiz','🧠 Quiz'],['destaque','🏅 Destaque da Galera'],['galera','📸 Galera'],['video','🎬 Vídeo'],['podio','🥇 Pódio'],['campeao','🏆 Campeão'],['premiacao','🎖️ Premiação'],['agradecimento','🙏 Obrigado']];
   var tlDiv=document.createElement('div');tlDiv.style.cssText='margin-top:10px';
   tlDiv.innerHTML='<p class="mut" style="margin-bottom:6px;font-size:12px">Ir direto para a tela:</p><div class="btns" style="flex-wrap:wrap;gap:6px">'+telas.map(function(t){return '<button class="btn gh" style="font-size:11px;padding:7px 10px" data-tela="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>';
   tlDiv.querySelectorAll('button[data-tela]').forEach(function(b){b.onclick=function(){enviar({type:'tela',tela:b.dataset.tela});toast('▶ '+b.textContent.trim());};});
   $('tc-card').appendChild(tlDiv);
   // loop personalizado: gravado no banco, o telão obedece de qualquer aparelho
   var DURP={contagem:20,boasvindas:20,equipes:60,aovivo:30,proximo:15,classificacao:20,resultado:18,destaquepartida:18,publicidade:15,quiz:20,destaque:20,galera:25,video:30,podio:18,campeao:25,premiacao:22,agradecimento:18};
   var lpDiv=document.createElement('div');lpDiv.className='card';
   lpDiv.innerHTML='<h3>Loop do telão</h3><p class="mut" style="margin:6px 0 10px">Marque as telas que passam em sequência e o tempo de cada uma. Sem nenhuma marcada, o telão segue a sequência da fase.</p><p class="mut" id="lp-st" style="margin-bottom:8px;font-weight:700"></p><div id="lp-l"></div><div class="btns" style="margin-top:12px"><button class="btn" id="lp-s">Salvar loop</button><button class="btn gh" id="lp-f">Usar a sequência da fase</button></div>';
   $('tc-card').parentNode.insertBefore(lpDiv,$('tc-card').nextSibling);
   var lpSel={},lpDur={};
   function lpDraw(){
    var n=telas.filter(function(t){return lpSel[t[0]]}).length;
    $('lp-st').textContent=n?n+' tela(s) no loop':'Seguindo a sequência da fase';
    $('lp-l').innerHTML=telas.map(function(t){var k=t[0];return '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.15)"><input type="checkbox" data-lc="'+k+'"'+(lpSel[k]?' checked':'')+' style="width:20px;height:20px;accent-color:#1b52e0"><span style="flex:1;font-weight:700">'+t[1]+'</span><input type="number" data-ld="'+k+'" min="5" max="300" value="'+(lpDur[k]||DURP[k]||20)+'" style="width:64px;padding:6px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;text-align:right"><small class="mut">s</small></label>'}).join('');
    $('lp-l').querySelectorAll('[data-lc]').forEach(function(c){c.onchange=function(){lpSel[c.dataset.lc]=c.checked;var n2=telas.filter(function(t){return lpSel[t[0]]}).length;$('lp-st').textContent=n2?n2+' tela(s) no loop':'Seguindo a sequência da fase'}});
    $('lp-l').querySelectorAll('[data-ld]').forEach(function(c){c.onchange=function(){var v=Math.max(5,Math.min(300,Math.round(+c.value||0)));c.value=v;lpDur[c.dataset.ld]=v}});
   }
   function lpEnviar(sel){
    var ts=telas.map(function(t){return t[0]}).filter(function(k){return sel&&lpSel[k]});
    var dur={};telas.forEach(function(t){dur[t[0]]=lpDur[t[0]]||DURP[t[0]]||20});
    enviar({type:'loop',telas:ts,dur:dur});toast(ts.length?'Loop salvo: '+ts.length+' tela(s)':'Telão seguindo a fase');
    if(!sel){lpSel={};lpDraw()}else lpDraw();
   }
   $('lp-s').onclick=function(){lpEnviar(true)};
   $('lp-f').onclick=function(){lpEnviar(false)};
   lpDraw();
   get('telaoCmds',{desde:999999999}).then(function(j){var l=j&&j.loop;if(!l)return;lpSel={};(l.telas||[]).forEach(function(k){lpSel[k]=true});lpDur=l.dur||{};lpDraw()}).catch(function(){});
   if(bc)bc.onmessage=function(e){var d=e.data||{};if(d.type==='estado'&&d.fase){var lb=$('tc-fase-label');if(lb)lb.textContent=FNAMES[d.fase]||d.fase;document.querySelectorAll('#tc-fases button').forEach(function(b){var on=b.dataset.f===d.fase;b.className='btn'+(on?'':' gh');b.style.background=on?'var(--b1)':'';b.style.color=on?'#fff':'';});}};
  })();
  $('pm-btn').onclick=function(){var base='https://drdiegopadua.github.io/supercopapainelcontrole/overlay-prematch.html',c=$('pm-casa').value.trim(),v=$('pm-vis').value.trim();if(!c||!v)return toast('Preencha os dois times',1);var q=new URLSearchParams();q.set('casa',c);q.set('visitante',v);var d=$('pm-data').value.trim(),h=$('pm-hora').value.trim(),qd=$('pm-quadra').value.trim(),g=$('pm-grupo').value;if(d)q.set('data',d);if(h)q.set('horario',h);if(qd)q.set('quadra',qd);if(g)q.set('grupo',g);window.open(base+'?'+q.toString(),'_blank')};
  // fotos direto no telão com recorte
  var ftDiv=document.createElement('div');
  ftDiv.innerHTML='<div class="sec"><h2>Fotos no telão</h2><small>você define quais fotos aparecem na tela de galeria</small></div>'
   +'<div class="card"><p class="mut" style="margin-bottom:10px">Adicione fotos do seu celular. Cada foto é enquadrada no formato do telão (2,1:1) antes de enviar — arraste para posicionar e use o controle deslizante para aproximar.</p>'
   +'<input type="file" id="tf-f" accept="image/*" multiple hidden>'
   +'<div class="btns"><button class="btn" id="tf-b">Adicionar fotos ao telão</button></div>'
   +'<p class="mut" id="tf-s" style="margin-top:10px"></p></div>';
  el.appendChild(ftDiv);
  var tfFi=document.getElementById('tf-f'),tfSt=document.getElementById('tf-s');
  document.getElementById('tf-b').onclick=function(){tfFi.click()};
  tfFi.onchange=function(){
   var files=[].slice.call(tfFi.files||[]);if(!files.length)return;
   var b=document.getElementById('tf-b');b.disabled=true;var ok=0,bad=0;
   (function prox(i){
    if(i>=files.length){b.disabled=false;tfFi.value='';tfSt.textContent=ok+' foto(s) adicionada(s) ao telão'+(bad?' · '+bad+' com erro':'')+'.';toast(ok+' foto(s) no telão',bad?1:0);if(ok)pTelao();return}
    tfSt.textContent='Enquadrando '+(i+1)+' de '+files.length+'…';
    recortar(files[i],{asp:2.1,saida:1800,titulo:'Foto '+(i+1)+' de '+files.length}).then(dataImg).then(function(im){
     var f=galReduz(im,1800,.82);if(f.data.length>2300000)f=galReduz(im,1600,.68);
     var t=galReduz(im,720,.78);
     return post('galeriaEnviar',{full:f.data,thumb:t.data,w:f.w,h:f.h,tw:t.w,th:t.h,telao:true});
    }).then(function(r){
     if(r&&r.ok){ok++;if(r.id){return get('telaoFotos').then(function(tf){var ids=((tf&&tf.ids)||[]).map(String);if(ids.indexOf(String(r.id))<0)ids.push(String(r.id));return post('telaoFotosSalvar',{ids:ids})})}}else{bad++;if(r&&r.erro)toast(r.erro,1)}
    }).catch(function(e){if(e&&e.message==='cancelado')return;bad++;toast((e&&e.message)||'Erro na foto',1)}).then(function(){prox(i+1)});
   })(0);
  };
  get('galeriaLista').then(function(d){telaoSecao(el,d.fotos||[]);telaoVideosSecao(el)});
 })}
/* ---------- PLACAR (lançar resultado manual, ex.: quadra Anadir Barone) ---------- */
var PL_TODAS=false;
function pPlacar(){
 var el=$('t-placar');el.innerHTML=skel();
 return get('torneio',{modalidade:'volei'}).then(function(d){
  var js=(d.jogos||[]).filter(function(j){return j.casaDefinida&&j.visitanteDefinida&&(PL_TODAS||/anadir/i.test(j.quadra||''))});
  js.sort(function(a,b){return String(a.data||'9').localeCompare(String(b.data||'9'))||String(a.hora||'99').localeCompare(String(b.hora||'99'))});
  var pend=js.filter(function(j){return j.status!=='finalizado'&&j.status!=='wo'}),fin=js.filter(function(j){return j.status==='finalizado'||j.status==='wo'});
  var dm=function(x){return x?x.slice(8,10)+'/'+x.slice(5,7):''};
  var card=function(j){
   var p=j.parciais||[],v=function(i,k){return p[i]&&p[i][k]!=null?p[i][k]:''};
   var ok=j.status==='finalizado'||j.status==='wo';
   return '<div class="card" data-j="'+esc(j.id)+'"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>'+esc(j.casa)+' × '+esc(j.visitante)+'</b><small class="mut">'+esc(j.id)+' · '+dm(j.data)+' '+esc(j.hora||'')+'</small></div>'
    +'<p class="mut" style="margin:4px 0 10px;font-size:12px">'+esc(j.quadra||'')+(ok?' · <b style="color:#16a34a">'+(j.status==='wo'?'W.O.':'Encerrado '+j.setsCasa+' × '+j.setsVisitante)+'</b>':j.status==='ao_vivo'?' · <b style="color:#dc2626">ao vivo</b>':'')+'</p>'
    +'<div style="display:grid;grid-template-columns:1fr 64px 64px;gap:6px 8px;align-items:center;font-size:13px"><span></span><small class="mut" style="text-align:center">'+esc(j.casa).slice(0,10)+'</small><small class="mut" style="text-align:center">'+esc(j.visitante).slice(0,10)+'</small>'
    +[0,1,2].map(function(i){return '<span style="font-weight:700">'+(i+1)+'º set'+(i===2?' <small class="mut">(se houver)</small>':'')+'</span><input type="number" inputmode="numeric" min="0" max="60" data-s="'+i+'a" value="'+v(i,'a')+'" style="padding:8px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;text-align:center"><input type="number" inputmode="numeric" min="0" max="60" data-s="'+i+'b" value="'+v(i,'b')+'" style="padding:8px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;text-align:center">'}).join('')+'</div>'
    +'<div class="f" style="margin-top:10px"><span>W.O.</span><select data-wo><option value="">Ninguém faltou</option><option value="casa"'+(j.wo==='casa'?' selected':'')+'>'+esc(j.casa)+' faltou</option><option value="visitante"'+(j.wo==='visitante'?' selected':'')+'>'+esc(j.visitante)+' faltou</option><option value="ambos"'+(j.wo==='ambos'?' selected':'')+'>As duas faltaram</option></select></div>'
    +'<div class="btns" style="margin-top:10px"><button class="btn" data-sv="'+esc(j.id)+'">'+(ok?'Corrigir resultado':'Salvar resultado')+'</button></div></div>';
  };
  el.innerHTML='<div class="sec"><h2>Placar dos jogos</h2><small>'+(PL_TODAS?'todas as quadras':'quadra Anadir Barone')+'</small></div>'
   +'<div class="card"><p class="mut">Digite o placar de cada set e toque em Salvar. A classificação do site, do app e do telão atualiza na hora. O 3º set só se houver (vai a 15).</p><div class="btns" style="margin-top:8px"><button class="btn gh" id="pl-q">'+(PL_TODAS?'Mostrar só a Anadir Barone':'Mostrar todas as quadras')+'</button></div></div>'
   +'<div class="sec"><h2>A lançar</h2><small>'+pend.length+' jogo(s)</small></div>'+(pend.length?pend.map(card).join(''):'<div class="card"><p class="empty">Nenhum jogo pendente.</p></div>')
   +'<div class="sec"><h2>Encerrados</h2><small>'+fin.length+' jogo(s)</small></div>'+(fin.length?fin.map(card).join(''):'<div class="card"><p class="empty">Nenhum jogo encerrado ainda.</p></div>');
  $('pl-q').onclick=function(){PL_TODAS=!PL_TODAS;pPlacar()};
  el.querySelectorAll('[data-sv]').forEach(function(b){b.onclick=function(){
   var c=b.closest('[data-j]'),wo=c.querySelector('[data-wo]').value,parc=[];
   [0,1,2].forEach(function(i){var a=c.querySelector('[data-s="'+i+'a"]').value,bb=c.querySelector('[data-s="'+i+'b"]').value;if(a!==''&&bb!=='')parc.push({a:+a,b:+bb})});
   if(!wo&&parc.length<2)return toast('Informe pelo menos 2 sets',1);
   b.disabled=true;b.textContent='Salvando…';
   post('lancarResultado',{modalidade:'volei',id:b.dataset.sv,parciais:wo?[]:parc,wo:wo||null}).then(function(r){
    if(!r||!r.ok){b.disabled=false;b.textContent='Salvar resultado';return toast((r&&r.erro)||'Erro ao salvar',1)}
    toast('Resultado salvo');pPlacar();
   }).catch(function(){b.disabled=false;b.textContent='Salvar resultado';toast('Sem conexão',1)});
  }});
 });
}
function pChat(){
 var el=$('t-chat');el.innerHTML=skel();
 return get('chat').then(function(d){
  var ms=(d.mensagens||[]).slice().reverse(),est=d.pausado?'pausado':d.aberta?'aberto':d.antes?'ainda não abriu':'encerrado';
  el.innerHTML='<div class="sec"><h2>Chat da galera</h2><small>chat '+est+' · '+ms.length+' mensagens recentes</small></div>'
  +'<div class="card"><div class="btns"><button class="btn'+(d.pausado?'':' gh')+'" id="c-p">'+(d.pausado?'Reabrir o chat':'Pausar o chat')+'</button><button class="btn gh" id="c-r">Atualizar</button></div><div class="btns" style="margin-top:8px"><button class="btn'+(d.aberta?' gh':'')+'" id="c-ab">Abrir agora</button><button class="btn gh" id="c-pd">Voltar ao horário padrão</button></div><p class="mut" style="margin-top:8px">Abre sábado 28/11 às 12h e fecha domingo 29/11 às 23h. Depois disso fica só para leitura.</p></div>'
  +'<div class="sec"><h2>Mensagem da organização</h2></div><div class="card"><textarea id="c-t" rows="3" maxlength="280" placeholder="Aviso para todos no chat…" style="width:100%;padding:10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></textarea><div class="btns" style="margin-top:8px"><button class="btn" id="c-e">Enviar como Organização</button></div></div>'
  +'<div class="sec"><h2>Mensagens</h2><small>apague ou bloqueie quem abusar</small></div><div class="card"><div class="lst">'+(ms.length?ms.map(function(m){return '<div class="row"><div class="t"><b>'+esc(m.apelido)+(m.oficial?' · organização':'')+'</b><small>'+esc(m.hora)+'</small><div style="margin-top:4px;word-break:break-word">'+esc(m.texto)+'</div></div><div class="btns" style="flex:none"><button class="btn gh" data-a="'+m.id+'">Apagar</button>'+(m.oficial?'':'<button class="btn gh" data-b="'+m.id+'">Bloquear</button>')+'</div></div>'}).join(''):'<p class="empty">Nenhuma mensagem ainda.</p>')+'</div></div>';
  var rec=function(){LOADED.chat=false;pChat()};
  $('c-r').onclick=rec;
  $('c-ab').onclick=function(){post('chatConfigurar',{pausado:false,abreEm:new Date().toISOString()}).then(function(r){if(!r.ok)return toast(r.erro||'Erro',1);toast('Chat aberto agora');pChat()})};
  $('c-pd').onclick=function(){post('chatConfigurar',{pausado:false,abreEm:null,encerraEm:null}).then(function(r){if(!r.ok)return toast(r.erro||'Erro',1);toast('Horário padrão restaurado');pChat()})};
  $('c-p').onclick=function(){post('chatConfigurar',{pausado:!d.pausado}).then(function(r){if(!r.ok)return toast(r.erro||'Erro',1);toast(d.pausado?'Chat reaberto':'Chat pausado');pChat()})};
  $('c-e').onclick=function(){var t=$('c-t').value.trim();if(!t)return;post('chatEnviar',{apelido:'Organização',texto:t,deviceId:'org-'+(AUTH&&AUTH.usuario)}).then(function(r){if(!r.ok)return toast(r.erro||'Erro',1);toast('Mensagem enviada');pChat()})};
  el.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){b.disabled=true;post('chatApagar',{id:b.dataset.a}).then(function(r){if(!r.ok){b.disabled=false;return toast(r.erro||'Erro',1)}toast('Mensagem apagada');pChat()})}});
  el.querySelectorAll('[data-b]').forEach(function(b){b.onclick=function(){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Confirmar?';setTimeout(function(){b.dataset.ok='';b.textContent='Bloquear'},4000);return}b.disabled=true;post('chatBloquear',{id:b.dataset.b}).then(function(r){if(!r.ok){b.disabled=false;return toast(r.erro||'Erro',1)}toast('Pessoa bloqueada ('+(r.apagadas||0)+' mensagens apagadas)');pChat()})}});
 });
}
function galLer(file){return new Promise(function(ok,er){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){URL.revokeObjectURL(u);ok(im)};im.onerror=function(){URL.revokeObjectURL(u);er(new Error('Não consegui ler a foto'))};im.src=u})}
function galReduz(im,max,q){var w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,max/Math.max(w,h)),cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k)),c=document.createElement('canvas');c.width=cw;c.height=ch;c.getContext('2d').drawImage(im,0,0,cw,ch);return {data:c.toDataURL('image/jpeg',q),w:cw,h:ch}}
/* ---------- recorte de imagem no tamanho do quadro do telão ---------- */
function dataImg(u){return new Promise(function(ok,er){var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){er(new Error('Imagem inválida'))};im.src=u})}
function recortar(fileOrUrl,o){
 var load=typeof fileOrUrl==='string'
  ?new Promise(function(r,er){var im=new Image();im.crossOrigin='anonymous';im.onload=function(){r(im)};im.onerror=function(){er(new Error('Foto não carregou'))};im.src=fileOrUrl})
  :galLer(fileOrUrl);
 return new Promise(function(ok,no){load.then(function(im){
  var m=document.createElement('div');m.className='cropm';
  m.innerHTML='<div class="cp"><b>'+esc(o.titulo||'Enquadrar foto')+'</b><small>Arraste a foto para posicionar e use o controle para aproximar. A área clara é o que aparece.</small><div class="cf" id="cf"><canvas id="cc"></canvas><div class="cg'+(o.circulo?' ci':'')+'"></div></div><input type="range" id="cz" min="100" max="400" value="100"><div class="btns"><button type="button" class="btn gh" id="cn">Cancelar</button><button type="button" class="btn" id="cu">Usar recorte</button></div></div>';
  document.body.appendChild(m);
  var W=Math.min(innerWidth-40,540),H=Math.round(W/o.asp);if(H>innerHeight*.5){H=Math.round(innerHeight*.5);W=Math.round(H*o.asp)}
  var cf=m.querySelector('#cf'),cv=m.querySelector('#cc'),ctx=cv.getContext('2d');cv.width=W;cv.height=H;cf.style.width=W+'px';cf.style.height=H+'px';
  var base=Math.max(W/im.naturalWidth,H/im.naturalHeight),z=1,ox=0,oy=0;
  function dim(){return [im.naturalWidth*base*z,im.naturalHeight*base*z]}
  function clamp(){var d=dim();ox=Math.max(-(d[0]-W)/2,Math.min((d[0]-W)/2,ox));oy=Math.max(-(d[1]-H)/2,Math.min((d[1]-H)/2,oy))}
  function pinta(c,w,h,k){var d=dim();c.fillStyle='#000';c.fillRect(0,0,w,h);c.drawImage(im,((W-d[0])/2+ox)*k,((H-d[1])/2+oy)*k,d[0]*k,d[1]*k)}
  function draw(){clamp();pinta(ctx,W,H,1)}draw();
  var dr=null;cf.onpointerdown=function(e){dr={x:e.clientX,y:e.clientY,ox:ox,oy:oy};cf.setPointerCapture(e.pointerId)};
  cf.onpointermove=function(e){if(!dr)return;ox=dr.ox+(e.clientX-dr.x);oy=dr.oy+(e.clientY-dr.y);draw()};
  cf.onpointerup=cf.onpointercancel=function(){dr=null};
  cf.onwheel=function(e){e.preventDefault();var r=m.querySelector('#cz');r.value=Math.max(100,Math.min(400,+r.value-e.deltaY*.2));r.oninput()};
  m.querySelector('#cz').oninput=function(){z=this.value/100;draw()};
  function fecha(){m.remove()}
  m.querySelector('#cn').onclick=function(){fecha();no(new Error('cancelado'))};
  m.querySelector('#cu').onclick=function(){var S=o.saida||1200,oc=document.createElement('canvas');oc.width=S;oc.height=Math.round(S/o.asp);pinta(oc.getContext('2d'),oc.width,oc.height,S/W);var u=oc.toDataURL('image/jpeg',.88);fecha();ok(u)};
 }).catch(no)})}
function telaoSecao(el,up){
 var SITE='https://www.supercopaafc.com.br/';
 return Promise.all([get('telaoFotos'),fetch(SITE+'galeria/galeria.json').then(function(r){return r.json()}).catch(function(){return {fotos:[]}})]).then(function(r){
  var sel=r[0]&&r[0].ids,all=[].concat(up.map(function(f){return {id:String(f.id),t:f.t,full:f.f||f.t}}),((r[1]&&r[1].fotos)||[]).map(function(f){return {id:'s-'+f.id,t:SITE+f.t,full:SITE+(f.f||f.t)}}));
  var on={};(sel||all.map(function(f){return f.id})).forEach(function(i){on[i]=1});
  var box=document.createElement('div');
  box.innerHTML='<div class="sec"><h2>Fotos no telão</h2><small id="tl-n"></small></div>'
   +'<div class="card"><p class="mut" style="margin-bottom:10px">Toque na foto para marcar/desmarcar. Use ✂ para recortar no formato do telão (2,1:1) antes de publicar.</p>'
   +'<div class="btns"><button class="btn gh" id="tl-t">Marcar todas</button><button class="btn gh" id="tl-x">Limpar</button><button class="btn" id="tl-s">Salvar seleção</button></div>'
   +'<div id="tl-g" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:12px;max-height:70vh;overflow:auto"></div></div>';
  el.appendChild(box);
  function draw(){
   var n=Object.keys(on).filter(function(k){return on[k]}).length;
   document.getElementById('tl-n').textContent=n+' de '+all.length+' no telão';
   document.getElementById('tl-g').innerHTML=all.map(function(f,fi){
    var sel=on[f.id];
    return '<div style="position:relative;border:3px solid '+(sel?'#1b52e0':'rgba(128,128,128,.2)')+';border-radius:8px;overflow:hidden;background:#0003">'
     +'<button type="button" data-i="'+esc(f.id)+'" style="padding:0;border:none;background:none;display:block;width:100%;cursor:pointer">'
     +'<img src="'+esc(f.t)+'" alt="" loading="lazy" crossorigin="anonymous" style="width:100%;aspect-ratio:2.1/1;object-fit:cover;display:block;opacity:'+(sel?1:.4)+'">'
     +(sel?'<span style="position:absolute;left:6px;top:6px;background:#1b52e0;color:#fff;width:22px;height:22px;border-radius:50%;font:800 14px/22px sans-serif;text-align:center;pointer-events:none">✓</span>':'')
     +'</button>'
     +'<button type="button" data-c="'+fi+'" title="Recortar" style="position:absolute;right:6px;top:6px;background:rgba(0,0,0,.7);color:#fff;border:none;border-radius:50%;width:28px;height:28px;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center">✂</button>'
     +(f.id.indexOf('s-')===0?'':'<button type="button" data-d="'+fi+'" title="Excluir foto" style="position:absolute;right:6px;bottom:6px;background:rgba(200,30,30,.9);color:#fff;border:none;border-radius:14px;min-width:28px;height:28px;padding:0 8px;font:700 13px sans-serif;cursor:pointer">🗑</button>')
     +'</div>';
   }).join('');
  }
  draw();
  document.getElementById('tl-g').addEventListener('click',function(e){
   var dl=e.target.closest('[data-d]');
   if(dl){
    var fd0=all[parseInt(dl.dataset.d)];if(!fd0)return;
    if(dl.dataset.ok!=='1'){dl.dataset.ok='1';dl.textContent='Excluir?';setTimeout(function(){if(dl.isConnected){dl.dataset.ok='';dl.textContent='🗑'}},4000);return}
    dl.disabled=true;
    post('galeriaRemover',{id:fd0.id}).then(function(rr){
     if(!rr||!rr.ok){dl.disabled=false;return toast((rr&&rr.erro)||'Erro ao excluir',1)}
     all=all.filter(function(x){return x.id!==fd0.id});delete on[fd0.id];draw();toast('Foto excluída');
     return get('telaoFotos').then(function(tf){var ids=tf&&tf.ids;if(!ids)return;ids=ids.map(String).filter(function(i){return i!==fd0.id});return post('telaoFotosSalvar',{ids:ids})});
    }).catch(function(){dl.disabled=false;toast('Erro ao excluir',1)});
    return;
   }
   var c=e.target.closest('[data-c]');
   if(c){
    var fi=parseInt(c.dataset.c),f=all[fi];if(!f)return;
    var url=f.full||f.t;
    recortar(url,{asp:2.1,saida:1800,titulo:'Recortar para o telão'}).then(dataImg).then(function(im){
     var fd=galReduz(im,1800,.82);if(fd.data.length>2300000)fd=galReduz(im,1600,.68);
     var t=galReduz(im,720,.78);
     return post('galeriaEnviar',{full:fd.data,thumb:t.data,w:fd.w,h:fd.h,tw:t.w,th:t.h,telao:true});
    }).then(function(rx){
     if(rx&&rx.ok){
      toast('Foto recortada adicionada ao telão');
      if(rx.id){var nid=String(rx.id);all.push({id:nid,t:f.t,full:f.full||f.t});on[nid]=1;return get('telaoFotos').then(function(tf){var ids=((tf&&tf.ids)||[]).map(String);if(ids.indexOf(nid)<0)ids.push(nid);return post('telaoFotosSalvar',{ids:ids})}).then(function(){draw()})}
     }else toast((rx&&rx.erro)||'Erro no recorte',1);
    }).catch(function(e2){if(e2&&e2.message==='cancelado')return;toast((e2&&e2.message)||'Erro',1)});
    return;
   }
   var b=e.target.closest('button[data-i]');if(!b)return;on[b.dataset.i]=!on[b.dataset.i];draw();
  });
  document.getElementById('tl-t').onclick=function(){all.forEach(function(f){on[f.id]=1});draw()};
  document.getElementById('tl-x').onclick=function(){on={};draw()};
  document.getElementById('tl-s').onclick=function(){var b=document.getElementById('tl-s');b.disabled=true;var ids=all.map(function(f){return f.id}).filter(function(i){return on[i]});post('telaoFotosSalvar',{ids:ids.length===all.length?null:ids}).then(function(x){b.disabled=false;if(!x.ok)return toast(x.erro||'Erro ao salvar',1);toast(ids.length+' foto(s) no telão')})};
 })}
function telaoVideosSecao(el){
 var TIPOS={melhores:'🎬 Melhores momentos',institucional:'📺 Supercopa TV',patrocinador:'🤝 Patrocinador'};
 var FASES={pre:'Pré-evento',apresentacao:'Equipes',jogos:'Jogos',publicidade:'Publicidade',entretenimento:'Diversão'};
 var vids=[];
 function salvar(cb){post('telaoVideosSalvar',{videos:vids}).then(function(r){if(!r||!r.ok)toast((r&&r.erro)||'Erro ao salvar vídeos',1);else toast('Vídeos salvos');if(cb)cb()}).catch(function(){toast('Erro ao salvar vídeos',1)})}
 function render(){
  var box=document.getElementById('tv-box');if(!box)return;
  box.innerHTML=vids.length?vids.map(function(v,i){
   return '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--ln)">'
    +'<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:13px">'+esc(TIPOS[v.tipo]||v.tipo)+' '+esc(v.titulo||'')+'</div>'
    +'<div style="font-size:11px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(v.url||'')+'</div>'
    +'<div style="font-size:11px;color:var(--mute);margin-top:2px">'+(v.telaCheia?'Tela cheia · ':'')+((v.fases||[]).map(function(f){return FASES[f]||f}).join(', ')||'Todas as fases')+'</div></div>'
    +'<button type="button" class="btn gh" data-vd="'+i+'" style="flex:none;font-size:12px;padding:6px 10px">Remover</button></div>';
  }).join(''):'<p class="empty">Nenhum vídeo cadastrado.</p>';
  box.querySelectorAll('[data-vd]').forEach(function(b){b.onclick=function(){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Confirmar?';setTimeout(function(){b.dataset.ok='';b.textContent='Remover'},4000);return}vids.splice(parseInt(b.dataset.vd),1);salvar(function(){render()})}});
 }
 var sec=document.createElement('div');
 sec.innerHTML='<div class="sec"><h2>Vídeos no telão</h2><small>aparecem na tela de vídeo durante o evento</small></div>'
  +'<div class="card"><p class="mut" style="margin-bottom:12px">Adicione links diretos de vídeo (MP4). O vídeo precisa estar acessível publicamente.</p>'
  +'<div class="f"><span>URL do vídeo (MP4)</span><input id="tv-u" type="url" placeholder="https://…/video.mp4" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div>'
  +'<div class="f"><span>Título (opcional)</span><input id="tv-ti" type="text" maxlength="80" placeholder="Melhores momentos do dia" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"></div>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="f"><span>Tipo</span><select id="tv-tp" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"><option value="melhores">Melhores momentos</option><option value="institucional">Supercopa TV</option><option value="patrocinador">Patrocinador</option></select></div>'
  +'<div class="f"><span>Fase</span><select id="tv-fs" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit"><option value="">Todas as fases</option><option value="pre">Pré-evento</option><option value="jogos">Jogos</option><option value="entretenimento">Diversão</option></select></div></div>'
  +'<label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer"><input type="checkbox" id="tv-fc"> Tela cheia (ocupa o telão inteiro)</label>'
  +'<div class="btns"><button class="btn" id="tv-add">Adicionar vídeo</button></div>'
  +'<div id="tv-box" style="margin-top:12px"></div></div>';
 el.appendChild(sec);
 get('telaoVideos').then(function(d){vids=(d&&d.videos)||[];render()}).catch(function(){render()});
 document.getElementById('tv-add').onclick=function(){
  var url=(document.getElementById('tv-u').value||'').trim();
  if(!url)return toast('Informe a URL do vídeo',1);
  var v={url:url,titulo:(document.getElementById('tv-ti').value||'').trim(),tipo:document.getElementById('tv-tp').value,telaCheia:document.getElementById('tv-fc').checked};
  var fs=document.getElementById('tv-fs').value;if(fs)v.fases=[fs];
  vids.push(v);
  document.getElementById('tv-u').value='';document.getElementById('tv-ti').value='';document.getElementById('tv-fc').checked=false;
  salvar(function(){render()});
 };
}
function pGaleria(){
 var el=$('t-galeria');el.innerHTML=skel();
 return get('galeriaLista').then(function(d){
  var fs=d.fotos||[];
  el.innerHTML='<div class="sec"><h2>Galeria</h2><small>fotos do celular para o site e o app</small></div>'
  +'<div class="card"><p class="mut" style="margin-bottom:10px">Escolha fotos da galeria do seu iPhone. Elas são reduzidas automaticamente e aparecem na Galeria do site e do app em alguns segundos.</p>'
  +'<div class="f"><span>Enquadramento</span><select id="g-q"><option value="0">Original (sem recorte)</option><option value="2.1">Recortar no quadro do telão (2,1 : 1)</option><option value="1">Recortar quadrado (1 : 1)</option></select></div><input type="file" id="g-f" accept="image/*" multiple hidden><div class="btns"><button class="btn" id="g-b">Escolher fotos</button></div><p class="mut" id="g-s" style="margin-top:10px"></p></div>'
  +'<div class="sec"><h2>Enviadas pelo app</h2><small>'+fs.length+' foto(s)</small></div><div class="card">'+(fs.length?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+fs.map(function(f){return '<div style="position:relative"><img src="'+esc(f.t)+'" alt="" loading="lazy" style="width:100%;aspect-ratio:1;object-fit:cover;display:block;background:#0003"><button type="button" class="btn gh" data-r="'+esc(f.id)+'" style="width:100%;padding:6px 0;font-size:13px;margin-top:4px">Remover</button></div>'}).join('')+'</div>':'<p class="empty">Nenhuma foto enviada por aqui ainda.</p>')+'</div>';
  telaoSecao(el,fs);
  telaoVideosSecao(el);
  var fi=$('g-f'),st=$('g-s');
  $('g-b').onclick=function(){fi.click()};
  fi.onchange=function(){
   var files=[].slice.call(fi.files||[]);if(!files.length)return;var b=$('g-b');b.disabled=true;var ok=0,bad=0;
   (function prox(i){
    if(i>=files.length){b.disabled=false;fi.value='';st.textContent=ok+' foto(s) enviada(s)'+(bad?' · '+bad+' com erro':'')+'.';toast(ok+' foto(s) na galeria',bad?1:0);if(ok)pGaleria();return}
    st.textContent='Enviando '+(i+1)+' de '+files.length+'…';
    var modo=+$('g-q').value;(modo?recortar(files[i],{asp:modo,saida:modo===1?1200:1800,titulo:'Foto '+(i+1)+' de '+files.length+' · '+(modo===1?'quadrado':'quadro do telão')}).then(dataImg):galLer(files[i])).then(function(im){
     var f=galReduz(im,1800,.82);if(f.data.length>2300000)f=galReduz(im,1600,.68);
     var t=galReduz(im,720,.78);
     return post('galeriaEnviar',{full:f.data,thumb:t.data,w:f.w,h:f.h,tw:t.w,th:t.h})
    }).then(function(r){if(r&&r.ok)ok++;else{bad++;if(r&&r.erro)toast(r.erro,1)}}).catch(function(e){if(e&&e.message==='cancelado')return;bad++;toast((e&&e.message)||'Erro na foto',1)}).then(function(){prox(i+1)})
   })(0)
  };
  el.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Confirmar?';setTimeout(function(){b.dataset.ok='';b.textContent='Remover'},4000);return}b.disabled=true;post('galeriaRemover',{id:b.dataset.r}).then(function(r){if(!r.ok){b.disabled=false;return toast(r.erro||'Erro',1)}toast('Foto removida');pGaleria()})}});
 });
}
function pRelatorios(){
 var el=$('t-relatorios'),base=location.href.replace(/[^\/]*$/,'')+'relatorio/';
 el.innerHTML='<div class="sec"><h2>Relatório das Edições</h2><small>revista em PDF, 2021 a 2026</small></div><div class="card"><p class="mut">Gráficos e números das seis edições, no modelo do relatório anual do Instituto: equipes, cidades, alcance no Instagram, acessos ao site e ao app, visibilidade dos patrocinadores, impacto econômico e parceiros. Os acessos e as exibições de logos entram com os valores do momento em que o relatório é aberto.</p><div class="btns"><a class="btn" href="'+base+'relatorio-supercopa-edicoes.pdf" target="_blank" rel="noopener">Abrir o PDF pronto</a><a class="btn gh" href="'+base+'index.html" target="_blank" rel="noopener">Gerar com números de hoje</a><a class="btn gh" href="'+base+'index.html?fotos=1" target="_blank" rel="noopener">✂️ Ajustar e cortar fotos</a></div><p class="mut" style="margin-top:10px">Para salvar uma versão atualizada: abra “Gerar com números de hoje” no computador e use Imprimir → Salvar como PDF (papel A4 paisagem, margens nenhuma, gráficos de fundo ligados).</p></div>'
 +'<div class="sec"><h2>Feedback do público</h2></div><div class="card"><p class="mut">Link para enviar no WhatsApp:</p><p><b>https://www.supercopaafc.com.br/#feedback</b></p><div class="btns"><button class="btn gh" id="r-fb">Copiar link</button></div></div>';
 $('r-fb').onclick=function(){var u='https://www.supercopaafc.com.br/#feedback';(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('Link copiado')}).catch(function(){toast('Copie manualmente: '+u)})};
 return Promise.resolve();
}
/* ---------- AVALIAÇÃO (formulário supercopaafc.com.br/avaliacao.html) ---------- */
var AV_ITENS=[['organizacao','Organização geral'],['comunicacao','Comunicação'],['acolhimento','Acolhimento'],['alojamento','Alojamento'],['arbitragem','Arbitragem'],['video_check','Vídeo check'],['formato','Formato'],['app_site','App e site'],['transmissao','Transmissão'],['bebidas_coroa','Bebidas da Coroa'],['pizzaria_express','Pizzaria Express']];
var AV_EST=['Sim, a melhor','Top 2','Top 3','Top 5','Top 10'],AV_ALL=[],AV_F={p:'',e:''},AV_LINK='https://www.supercopaafc.com.br/avaliacao.html';
function avMed(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
function avF1(v){return v==null?'—':v.toFixed(1).replace('.',',')}
function avBar(l,pct,v,cor){return '<div style="display:flex;align-items:center;gap:10px;margin:7px 0"><span style="width:118px;flex-shrink:0;font-size:13.5px;font-weight:600">'+esc(l)+'</span><span style="flex:1;height:10px;border-radius:6px;background:var(--ln);overflow:hidden"><i style="display:block;height:100%;width:'+Math.max(0,Math.min(100,pct))+'%;background:'+(cor||'#f4c542')+';border-radius:6px"></i></span><b style="width:64px;text-align:right;font-size:13px">'+v+'</b></div>'}
function pAvaliacao(){
 var el=$('t-avaliacao');el.innerHTML=skel();
 return get('avaliacao').then(function(j){AV_ALL=(j.respostas||[]).filter(function(r){return r.perfil!=='TESTE'});avRender()});
}
function avRender(){
 var el=$('t-avaliacao'),L=AV_ALL.filter(function(r){return(!AV_F.p||r.perfil===AV_F.p)&&(!AV_F.e||r.equipe===AV_F.e)});
 var uni=function(k){var u={};AV_ALL.forEach(function(r){if(r[k])u[r[k]]=1});return Object.keys(u).sort()};
 var sel=function(id,k,f,ph){return '<select id="'+id+'" style="flex:1;min-width:140px;padding:10px;border-radius:10px;border:1.5px solid var(--ln);background:var(--card);color:inherit;font:600 14px var(--body)"><option value="">'+ph+'</option>'+uni(k).map(function(v){return '<option'+(AV_F[f]===v?' selected':'')+'>'+esc(v)+'</option>'}).join('')+'</select>'};
 var h='<div class="sec"><h2>Avaliação da Supercopa</h2><small>representantes e atletas</small></div>'
  +'<div class="card"><p class="mut">Link do formulário para enviar no WhatsApp:</p><p style="margin:6px 0 10px;word-break:break-all"><b>'+AV_LINK+'</b></p><div class="btns"><button class="btn gh sm" id="av-cp">Copiar link</button><a class="btn gh sm" href="'+AV_LINK+'" target="_blank" rel="noopener">Abrir formulário</a><button class="btn gh sm" id="av-csv">Baixar planilha</button></div></div>';
 if(!AV_ALL.length){el.innerHTML=h+'<div class="card" style="margin-top:12px"><p class="empty">Nenhuma resposta ainda.</p></div>';avLiga();return}
 h+='<div class="btns" style="margin:12px 0">'+sel('av-p','perfil','p','Todos os perfis')+sel('av-e','equipe','e','Todas as equipes')+'</div>';
 if(!L.length){el.innerHTML=h+'<div class="card"><p class="empty">Nenhuma resposta com esse filtro.</p></div>';avLiga();return}
 var nt=L.map(function(r){return r.nota_geral}).filter(function(v){return v!=null}),pr=nt.filter(function(v){return v>=9}).length,de=nt.filter(function(v){return v<=6}).length,nps=nt.length?Math.round((pr-de)/nt.length*100):0;
 var it=AV_ITENS.map(function(x){var v=L.map(function(r){return r[x[0]]}).filter(function(y){return y!=null});return {l:x[1],m:avMed(v),n:v.length}});
 var ok=it.filter(function(x){return x.m!=null}).sort(function(a,b){return b.m-a.m});
 h+='<div class="grid kp">'+kpi(L.length,'respostas')+kpi(avF1(avMed(nt)),'nota geral','de 0 a 10')+kpi(nps,'NPS',pr+' promotores · '+de+' detratores')+(ok.length?kpi(esc(ok[0].l),'melhor avaliado',avF1(ok[0].m)+' ★'):'')+'</div>';
 h+='<div class="grid g2" style="margin-top:12px"><div class="card"><h3>Notas por item (1 a 5 ★)</h3>'+it.map(function(x){return avBar(x.l,(x.m||0)*20,x.m==null?'—':avF1(x.m)+' ★')}).join('')+'<p class="mut" style="margin-top:6px">Média só de quem usou o serviço.</p></div>';
 var es={};L.forEach(function(r){if(r.melhor_estrutura)es[r.melhor_estrutura]=(es[r.melhor_estrutura]||0)+1});
 h+='<div class="card"><h3>A estrutura é a melhor do ES?</h3>'+AV_EST.map(function(k){var c=es[k]||0,p=Math.round(c/L.length*100);return avBar(k,p,p+'% ('+c+')','#1b52e0')}).join('');
 var d=[];for(var i=0;i<=10;i++)d.push(nt.filter(function(v){return v===i}).length);var mx=Math.max.apply(null,d)||1;
 h+='<h3 style="margin-top:16px">Distribuição da nota geral</h3><div style="display:grid;grid-template-columns:repeat(11,1fr);gap:4px;align-items:end;height:90px">'+d.map(function(c,i){return '<div title="'+c+'" style="height:'+Math.max(3,Math.round(c/mx*100))+'%;background:'+(i>=9?'#16a34a':i<=6?'#e5484d':'#f4c542')+';border-radius:4px 4px 0 0;opacity:'+(c?1:.25)+'"></div>'}).join('')+'</div><div style="display:grid;grid-template-columns:repeat(11,1fr);gap:4px;text-align:center;font:700 11px var(--body);color:var(--mute);margin-top:4px">'+d.map(function(c,i){return '<span>'+i+'</span>'}).join('')+'</div></div></div>';
 var pf={},eq={};L.forEach(function(r){pf[r.perfil||'—']=(pf[r.perfil||'—']||0)+1;eq[r.equipe||'—']=(eq[r.equipe||'—']||0)+1});
 var tb=function(o){var ks=Object.keys(o).sort(function(a,b){return o[b]-o[a]});var m=o[ks[0]]||1;return ks.map(function(k){return avBar(k,o[k]/m*100,o[k],'#22c3ee')}).join('')};
 h+='<div class="grid g2" style="margin-top:12px"><div class="card"><h3>Quem respondeu</h3>'+tb(pf)+'</div><div class="card"><h3>Respostas por equipe</h3>'+tb(eq)+'</div></div>';
 var cm=function(k,t){var c=L.filter(function(r){return r[k]}).slice().reverse();return '<div class="card"><h3>'+t+' ('+c.length+')</h3>'+(c.length?c.map(function(r){return '<div class="row"><div class="t"><small>'+esc(r.perfil||'')+' · '+esc(r.equipe||'')+' · nota '+r.nota_geral+'</small><b style="font-weight:500">'+esc(r[k])+'</b></div></div>'}).join(''):'<p class="mut">Nenhum comentário.</p>')+'</div>'};
 h+='<div class="grid g2" style="margin-top:12px">'+cm('positivos','👍 Pontos positivos')+cm('negativos','👎 Pontos negativos')+'</div>';
 el.innerHTML=h;avLiga();
}
function avLiga(){
 var c=$('av-cp');if(c)c.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(AV_LINK):Promise.reject()).then(function(){toast('Link copiado')}).catch(function(){toast('Copie manualmente: '+AV_LINK)})};
 var p=$('av-p');if(p)p.onchange=function(){AV_F.p=p.value;avRender()};
 var e=$('av-e');if(e)e.onchange=function(){AV_F.e=e.value;avRender()};
 var x=$('av-csv');if(x)x.onclick=function(){
  var C=[['criado_em','Data'],['perfil','Perfil'],['equipe','Equipe']].concat(AV_ITENS,[['melhor_estrutura','Melhor estrutura do ES'],['nota_geral','Nota geral'],['positivos','Pontos positivos'],['negativos','Pontos negativos']]);
  var q=function(v){v=v==null?'':String(v);return '"'+v.replace(/"/g,'""')+'"'};
  var rows=[C.map(function(c){return q(c[1])}).join(';')].concat(AV_ALL.map(function(r){return C.map(function(c){return q(c[0]==='criado_em'?new Date(r[c[0]]).toLocaleString('pt-BR'):r[c[0]])}).join(';')}));
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='avaliacao-supercopa-2026.csv';document.body.appendChild(a);a.click();a.remove()};
}
/* ---------- INTERESSE 2027 (pré-inscrição: supercopaafc.com.br/#2027) ---------- */
var IN_ALL=[],IN_F='',IN_LINK='https://www.supercopaafc.com.br/#2027';
function pInteresse(){var el=$('t-interesse');el.innerHTML=skel();
 return post('interesse2027Lista',{}).then(function(r){if(!r||!r.ok){el.innerHTML='<div class="al er"><div><b>Erro</b>'+esc((r&&r.erro)||'Não foi possível carregar.')+'</div></div>';return}IN_ALL=(r.lista||[]).slice().reverse();inRender()})}
function inRender(){
 var el=$('t-interesse'),L=IN_ALL.filter(function(x){return !IN_F||x.modalidade===IN_F});
 var mods={},ufs={},pes=0,hosp=0;IN_ALL.forEach(function(x){mods[x.modalidade]=(mods[x.modalidade]||0)+1;ufs[x.uf]=(ufs[x.uf]||0)+1;pes+=(+x.pessoas||0);if(x.hospedagem==='Sim')hosp+=(+x.pessoas||0)});
 var h='<div class="sec"><h2>Supercopa 2027</h2><small>lista de interesse das equipes</small></div>'
  +'<div class="card"><p class="mut">Link da pré-inscrição para divulgar:</p><p style="margin:6px 0 10px;word-break:break-all"><b>'+IN_LINK+'</b></p><div class="btns"><button class="btn gh sm" id="in-cp">Copiar link</button><a class="btn gh sm" href="'+IN_LINK+'" target="_blank" rel="noopener">Abrir página</a>'+(IN_ALL.length?'<button class="btn gh sm" id="in-csv">Baixar planilha</button>':'')+'</div></div>';
 if(!IN_ALL.length){el.innerHTML=h+'<div class="card" style="margin-top:12px"><p class="empty">Nenhuma equipe na lista ainda.</p></div>';inLiga();return}
 h+='<div class="grid kp" style="margin-top:12px">'+kpi(IN_ALL.length,'equipes interessadas')+kpi(pes||'—','pessoas previstas','atletas + comissão')+kpi(hosp||'—','precisam de alojamento','pessoas')+kpi(Object.keys(ufs).length,'estados',Object.keys(ufs).join(', '))+'</div>';
 h+='<div class="btns" style="margin:12px 0"><button class="btn sm'+(IN_F?' gh':'')+'" data-in="">Todas ('+IN_ALL.length+')</button>'+Object.keys(mods).sort().map(function(m){return '<button class="btn sm'+(IN_F===m?'':' gh')+'" data-in="'+esc(m)+'">'+esc(m)+' ('+mods[m]+')</button>'}).join('')+'</div>';
 h+=L.map(function(x){var w=String(x.whatsapp||'').replace(/\D/g,'');if(w.length<=11)w='55'+w;
  return '<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><b style="font-size:17px">'+esc(x.equipe)+'</b><div class="mut">'+esc(x.cidade)+'/'+esc(x.uf)+' · '+esc(x.modalidade)+(x.participou==='Sim'?' · já jogou':'')+'</div></div><small class="mut">'+new Date(x.criado_em).toLocaleDateString('pt-BR')+'</small></div>'
  +'<p style="margin:8px 0 0">'+esc(x.responsavel)+' · <b>'+esc(x.whatsapp)+'</b>'+(x.instagram?' · '+esc(x.instagram):'')+'</p>'
  +((x.pessoas||x.hospedagem)?'<p class="mut" style="margin:4px 0 0">'+(x.pessoas?x.pessoas+' pessoas':'')+(x.hospedagem?' · alojamento: '+esc(x.hospedagem):'')+'</p>':'')
  +(x.mensagem?'<p style="margin:6px 0 0;font-style:italic">“'+esc(x.mensagem)+'”</p>':'')
  +'<div class="btns" style="margin-top:10px"><a class="btn sm" href="https://wa.me/'+w+'" target="_blank" rel="noopener">WhatsApp</a></div></div>'}).join('');
 el.innerHTML=h;inLiga();
}
function inLiga(){
 var c=$('in-cp');if(c)c.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(IN_LINK):Promise.reject()).then(function(){toast('Link copiado')}).catch(function(){toast('Copie manualmente: '+IN_LINK)})};
 document.querySelectorAll('[data-in]').forEach(function(b){b.onclick=function(){IN_F=b.dataset.in;inRender()}});
 var x=$('in-csv');if(x)x.onclick=function(){
  var C=[['criado_em','Data'],['equipe','Equipe'],['cidade','Cidade'],['uf','UF'],['modalidade','Modalidade'],['responsavel','Responsável'],['whatsapp','WhatsApp'],['instagram','Instagram'],['participou','Já jogou'],['pessoas','Pessoas'],['hospedagem','Alojamento'],['mensagem','Recado']];
  var q=function(v){v=v==null?'':String(v);return '"'+v.replace(/"/g,'""')+'"'};
  var rows=[C.map(function(c){return q(c[1])}).join(';')].concat(IN_ALL.map(function(r){return C.map(function(c){return q(c[0]==='criado_em'?new Date(r[c[0]]).toLocaleString('pt-BR'):r[c[0]])}).join(';')}));
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='interesse-supercopa-2027.csv';document.body.appendChild(a);a.click();a.remove()};
}
/* ---------- Voucher da comissão organizadora (2 pizzas): QR gerado aqui, lido na pizzaria ---------- */
function vcSheet(html){var o=document.getElementById('vcO');if(o)o.remove();o=document.createElement('div');o.id='vcO';o.className='cropm';o.innerHTML='<div class="cp" style="background:#fff;color:#0a1640;border-radius:22px;padding:22px 18px;gap:10px">'+html+'</div>';document.body.appendChild(o);return o}
var VCT=null;function vcFecha(){clearInterval(VCT);VCT=null;var o=document.getElementById('vcO');if(o)o.remove()}
function vcHora(i){try{return new Date(i).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})}catch(e){return ''}}
function vcComissao(item,rotulo){
 var o=vcSheet('<b style="font:800 22px var(--display);text-transform:uppercase">'+rotulo+' · Comissão</b><small style="color:#475569">Digite o PIN da comissão organizadora.</small><input id="vcPin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" style="width:100%;text-align:center;letter-spacing:14px;font-size:26px;font-weight:800;padding:12px;border:2px solid #dfe6f5;border-radius:14px"><div id="vcE" style="color:#e5484d;font-weight:700;min-height:18px"></div><div class="btns" style="justify-content:center"><button class="btn gh" id="vcN">Cancelar</button><button class="btn" id="vcG">Gerar QR</button></div>');
 o.querySelector('#vcN').onclick=vcFecha;var go=o.querySelector('#vcG');
 function env(){var pin=o.querySelector('#vcPin').value.trim();if(!/^\d{4}$/.test(pin)){o.querySelector('#vcE').textContent='O PIN tem 4 números.';return}go.disabled=true;
  post('voucherComissao',{pin:pin,item:item}).then(function(r){go.disabled=false;if(!r||!r.ok){o.querySelector('#vcE').textContent=(r&&r.erro)||'Erro ao gerar.';return}
   if(r.retirado)return vcFeito(rotulo,r.em);
   var svg='';try{var q=qrcode(0,'M');q.addData(r.codigo);q.make();svg=q.createSvgTag({cellSize:6,margin:0,scalable:true})}catch(e){}
   var o2=vcSheet('<b style="font:800 22px var(--display);text-transform:uppercase">'+rotulo+' · Comissão organizadora</b><small style="color:#475569">Mostre este QR na Pizzaria Express. Vale uma única vez.</small><div style="background:#fff;border-radius:18px;padding:12px;width:min(72vw,290px);box-shadow:0 0 0 4px #1b52e0">'+svg+'</div><small id="vcW" style="color:#6b7aa5">Aguardando a leitura…</small><button class="btn gh" id="vcX">Fechar</button>');
   o2.querySelector('#vcX').onclick=vcFecha;
   VCT=setInterval(function(){post('voucherComissao',{pin:pin,item:item}).then(function(x){if(x&&x.ok&&x.retirado)vcFeito(rotulo,x.em)}).catch(function(){})},4000)}).catch(function(){go.disabled=false;o.querySelector('#vcE').textContent='Sem conexão.'})}
 go.onclick=env;o.querySelector('#vcPin').addEventListener('keydown',function(e){if(e.key==='Enter')env()});setTimeout(function(){o.querySelector('#vcPin').focus()},50)}
function vcFeito(rotulo,em){clearInterval(VCT);VCT=null;var o=vcSheet('<div style="font-size:70px">✅</div><b style="font:800 24px var(--display);text-transform:uppercase">'+rotulo+' retirada</b><small style="color:#475569">Registrado às '+vcHora(em)+'. Este voucher não vale mais.</small><button class="btn" id="vcX">Fechar</button>');o.querySelector('#vcX').onclick=function(){vcFecha();LOADED.mais=false;if(typeof pMais==='function')pMais()}}
function vcCard(){return '<div class="sec"><h2>Voucher da comissão (pizzas)</h2></div><div class="card"><p class="mut" style="margin-bottom:10px">A comissão organizadora também tem direito a 2 pizzas da Pizzaria Express. Gere o QR aqui e mostre na pizzaria (vale uma vez cada).</p><div class="btns"><button class="btn" data-vc="pizza1">🍕 Pizza 1</button><button class="btn" data-vc="pizza2">🍕 Pizza 2</button></div></div>'}
function pMais(){
 var el=$('t-mais'),ck=JSON.parse(ls('sca_ck')||'{}');
 var links=[['App da Pizzaria (vouchers)','https://drdiegopadua.github.io/supercopapainelcontrole/pizzaria/'],['Telão de LED','https://drdiegopadua.github.io/supercopapainelcontrole/telao-led.html'],['Overlay do placar','https://drdiegopadua.github.io/supercopapainelcontrole/overlay-volei.html?estilo=fino'],['Overlay de patrocinadores','https://drdiegopadua.github.io/supercopapainelcontrole/overlay-patrocinadores.html'],['Site oficial',SITE],['App do público',APPU],['Painel completo',"https://drdiegopadua.github.io/supercopapainelcontrole/"],['Súmula (mesa)','https://drdiegopadua.github.io/supercopapainelcontrole/mesa.html'],['Árbitro 2','https://drdiegopadua.github.io/supercopapainelcontrole/arbitro2.html'],['TV basquete','https://drdiegopadua.github.io/supercopapainelcontrole/tv-basquete.html'],['Placar Manual','https://drdiegopadua.github.io/supercopapainelcontrole/placar-manual.html']];
 var PZ='https://drdiegopadua.github.io/supercopapainelcontrole/pizzaria/',PZM='Olá! Este é o app de vouchers da Pizzaria Express na Supercopa AFC.\nLink: '+PZ+'\nPIN de acesso: 2026\nAbra o link, entre com o PIN e toque em "Ler QR code" para validar as pizzas das equipes.';
 el.innerHTML=vcCard()+'<div class="sec"><h2>App da Pizzaria Express</h2></div><div class="card"><p class="mut" style="margin-bottom:8px">Envie este link para a pizzaria abrir no celular e instalar. PIN de acesso: <b>2026</b></p><div style="word-break:break-all;font-weight:700;margin-bottom:10px">'+PZ+'</div><div class="btns"><button class="btn" id="pz-l">Copiar link</button><button class="btn gh" id="pz-m">Copiar mensagem pronta</button><a class="btn gh" style="text-decoration:none" target="_blank" rel="noopener" href="'+PZ+'">Abrir</a></div></div>'
 +'<div class="sec"><h2>Checklist do evento</h2><small id="ckn"></small></div><div class="card">'+CHK.map(function(c,i){return '<label class="chk" style="margin:0 0 10px"><input type="checkbox" data-c="'+i+'"'+(ck[i]?' checked':'')+'> '+esc(c)+'</label>'}).join('')+'</div>'
 +'<div class="sec"><h2>Atalhos</h2></div><div class="grid g2">'+links.map(function(l){return '<a class="card" style="text-decoration:none;font-weight:700;display:flex;justify-content:space-between" target="_blank" rel="noopener" href="'+l[1]+'">'+l[0]+'<span>↗</span></a>'}).join('')+'</div>'
 +'<div class="sec"><h2>Dados</h2></div><div class="card"><div class="btns"><button class="btn" id="m-b">Baixar backup completo</button><button class="btn gh" id="m-i">Baixar inscrições (CSV)</button><button class="btn gh" id="m-f">Baixar feedback (CSV)</button><button class="btn gh" id="m-t">Apagar dados de teste</button></div><p class="mut" style="margin-top:10px">O backup inclui partidas, atletas, PINs, assinaturas e avisos. Guarde em local seguro: contém dados pessoais.</p></div>'
 +'<div class="sec"><h2>Conta</h2></div><div class="card"><p class="mut">Conectado como <b>'+esc(AUTH&&AUTH.usuario)+'</b> (administrador). Este aparelho '+(ls('sca_auth')?'mantém você conectado.':'pede a senha ao fechar o navegador.')+'</p></div>';
 [].forEach.call(el.querySelectorAll('[data-vc]'),function(bt){bt.onclick=function(){vcComissao(bt.dataset.vc,bt.dataset.vc==='pizza2'?'Pizza 2':'Pizza 1')}});
 var cop=function(id,t,ok){$(id).onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast(ok)},function(){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(ok)}catch(e){toast('Copie manualmente: '+t,1)}ta.remove()})}};cop('pz-l',PZ,'Link copiado');cop('pz-m',PZM,'Mensagem copiada');
 var cnt=function(){var n=Object.keys(ck).filter(function(k){return ck[k]}).length;$('ckn').textContent=n+' de '+CHK.length+' feitos'};cnt();
 el.querySelectorAll('[data-c]').forEach(function(i){i.onchange=function(){ck[i.dataset.c]=i.checked;ls('sca_ck',JSON.stringify(ck));cnt()}});
 var dl=function(nome,txt,tipo){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:tipo}));a.download=nome;document.body.appendChild(a);a.click();a.remove()};
 var csv=function(rows){return '﻿'+rows.map(function(r){return r.map(function(c){return '"'+String(c==null?'':c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n')};
 $('m-t').onclick=function(){var b=$('m-t');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Toque de novo para confirmar';setTimeout(function(){b.dataset.ok='';b.textContent='Apagar dados de teste'},5000);return}b.disabled=true;post('limparTestes',{}).then(function(r){b.disabled=false;b.dataset.ok='';b.textContent='Apagar dados de teste';if(!r.ok)return toast(r.erro||'Erro ao apagar',1);var n=0;Object.keys(r.removidos||{}).forEach(function(k){n+=r.removidos[k]});toast(n+' registro(s) de teste apagados')})};
 $('m-b').onclick=function(){var b=$('m-b');b.disabled=true;post('exportarTudo',{}).then(function(r){b.disabled=false;if(!r.ok)return toast(r.erro||'Erro no backup',1);dl('supercopa-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(r,null,1),'application/json');toast('Backup baixado')}).catch(function(){b.disabled=false;toast('Falha de conexão',1)})};
 $('m-i').onclick=function(){post('inscricoes',{}).then(function(r){var l=r.inscricoes||[];if(!l.length)return toast('Sem inscrições');var ks=Object.keys(l[0]).filter(function(k){return k!=='_linha'});dl('inscricoes.csv',csv([ks].concat(l.map(function(x){return ks.map(function(k){return x[k]})}))),'text/csv');toast('CSV baixado')})};
 $('m-f').onclick=function(){get('feedback').then(function(r){var l=r.respostas||[],ks=r.headers||[];if(!l.length)return toast('Sem respostas');dl('feedback.csv',csv([ks].concat(l.map(function(x){return ks.map(function(k){return x[k]})}))),'text/csv');toast('CSV baixado')})};
 return Promise.resolve();
}
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
