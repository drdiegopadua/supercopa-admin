/* Relatório das edições da Supercopa AFC — revista A4 paisagem (modelo: relatório anual de atividades do ICM). */
(function () {
'use strict';
var API = 'https://hngwasixgyvnvfanpuax.supabase.co/functions/v1/api';
var SITE = 'https://www.supercopaafc.com.br/';
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var N = function (n) { return Math.round(+n || 0).toLocaleString('pt-BR'); };
var R = function (n) { return 'R$ ' + N(n); };
var C = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(2).replace('.', ',') + ' mi' : n >= 1e3 ? N(n / 1e3) + ' mil' : N(n); };
var FOTO = function (n) { return SITE + 'galeria/f-' + String(n).padStart(2, '0') + '.webp'; };
/* fotos oficiais da edição 2026 (pasta fotos2026/, NN.webp = grande, tNN.webp = miniatura) */
var F26B = 'https://drdiegopadua.github.io/supercopa-admin/relatorio/fotos2026/';
var F26 = function (n) { return F26B + String(n).padStart(2, '0') + '.webp'; };
var NOVAS = []; for (var i26 = 1; i26 <= 20; i26++) NOVAS.push({ f: F26(i26), t: F26B + 't' + String(i26).padStart(2, '0') + '.webp' });
/* ---------- fotos do relatório: cada lugar tem um código, um tamanho (mm) e pode ser trocado/enquadrado no editor ---------- */
var SLOTS = {
  inicio:   { n: 'Capa', w: 184.1, h: 210, src: F26(18), k: 'capa', nota: 'O lado esquerdo fica coberto pelo azul e pelo título: deixe os rostos à direita.' },
  historia: { n: 'Abertura · A Supercopa', w: 297, h: 210, src: F26(17), k: 'bg', nota: 'Ocupa a página inteira, esmaecida ao fundo.' },
  f10:      { n: 'Quem somos (arco)', w: 92, h: 170, src: F26(4), k: 'arco', nota: 'Os cantos de cima são arredondados: mantenha o rosto no centro.' },
  f21:      { n: 'Linha do tempo (faixa lateral)', w: 48, h: 210, src: F26(6), k: '', nota: 'Faixa vertical estreita na lateral direita.' },
  jogos:    { n: 'Abertura · As edições em números', w: 297, h: 210, src: F26(2), k: 'bg', nota: 'Ocupa a página inteira, esmaecida ao fundo.' },
  f14:      { n: 'Edições em números (foto do rodapé)', w: 120, h: 50, src: F26(7), k: '', nota: 'Faixa baixa e larga: enquadre rostos no meio.' },
  galeria:  { n: 'Abertura · Alcance e audiência', w: 297, h: 210, src: F26(20), k: 'bg', nota: 'Ocupa a página inteira, esmaecida ao fundo.' },
  times:    { n: 'Abertura · Impacto na cidade', w: 297, h: 210, src: F26(13), k: 'bg', nota: 'Ocupa a página inteira, esmaecida ao fundo.' },
  f29:      { n: 'Impacto na cidade (foto larga)', w: 265, h: 62, src: F26(12), k: '', nota: 'Faixa larga e baixa no rodapé da página.' },
  destaque: { n: 'Abertura · Edição 2026', w: 297, h: 210, src: F26(1), k: 'bg', nota: 'Ocupa a página inteira, esmaecida ao fundo.' }
};
var OV = {};
window.RV = { SLOTS: SLOTS, SITE: SITE, API: API, NOVAS: NOVAS, get: function () { return OV; }, set: function (o) { OV = o || {}; } };
/* estilo da imagem com enquadramento: x,y (0-100) = ponto focal; z = aproximação (1 a 4) */
var imgEstilo = function (o) { if (!o) return ''; var z = Math.max(1, +o.z || 1), x = o.x == null ? 50 : +o.x, y = o.y == null ? 50 : +o.y;
  return 'inset:auto;width:' + (z * 100) + '%;height:' + (z * 100) + '%;left:' + (-(z - 1) * x) + '%;top:' + (-(z - 1) * y) + '%;object-position:' + x + '% ' + y + '%'; };
window.RV.imgEstilo = imgEstilo;
var ph = function (id, estilo) { var d = SLOTS[id], o = OV[id], src = (o && o.src) || d.src;
  return '<figure class="rv-ph" style="' + (estilo || '') + '"><img src="' + esc(src) + '" alt="" style="' + imgEstilo(o) + '"></figure>'; };
var get = function (a, p) { var q = new URLSearchParams(Object.assign({ action: a }, p || {})); return fetch(API + '?' + q, { cache: 'no-store' }).then(function (r) { return r.json(); }); };
var safe = function (p) { return p.catch(function () { return null; }); };

/* ---------- dados das edições (informados pela organização) ---------- */
var ANOS = [2021, 2022, 2023, 2024, 2025, 2026];
var TIMES = [6, 12, 12, 12, 12, 18];
var PESS = 16;
var ALCANCE = [5000, 150000, 340000, 580000, 880000];
var YT = [['Sábado 28/11 · fase de grupos', 2400, '9h32'], ['Domingo 29/11 · quartas', 1000, '4h21'], ['Domingo 29/11 · semifinais e final', 921, '4h16']], YTV = 4321, YTH = 18;   // YouTube em 02/12
var ALC26 = 299000;   // visualizações do Instagram em 2026 até 02/12 (informado pela organização)
/* vôlei 2026 real: elenco inscrito no app, hospedagem informada na inscrição e cidade de cada equipe */
var V26 = { equipes: 12, pessoas: 164, atletas: 151, comissao: 13, hosped: 119, local: 16, estados: ['ES', 'RJ', 'SP'],
  vis: [['Alpha Vôlei', 160], ['CTV Aravôlei', 170], ['CTVA Voleibol', 130], ['Equipe UVI', 330], ['ES Vôlei', 125], ['MS Vôlei', 115], ['RPB Vôlei', 125], ['Super Vôlei', 950], ['Supra Vôlei', 125], ['Tiger Volley', 125], ['União Vôlei', 175]] };
var KM = { 'Afonso Cláudio': 0, 'Castelo': 90, 'Cachoeiro de Itapemirim': 125, 'Venda Nova do Imigrante': 50, 'Santa Maria de Jetibá': 80, 'Vitória': 125, 'Vila Velha': 135, 'Serra': 115, 'Itabaiana': 150, 'Itaperuna': 330, 'Atílio Vivácqua': 150, 'Manhuaçu': 180, 'Baixo Guandu': 160, 'Aracruz': 170, 'Colatina': 130, 'São Paulo': 950 };
var C23 = ['Vitória', 'Serra', 'Vila Velha', 'Itabaiana', 'Itaperuna', 'Cachoeiro de Itapemirim', 'Atílio Vivácqua'];
var CID = { 2021: ['Afonso Cláudio', 'Castelo', 'Cachoeiro de Itapemirim', 'Venda Nova do Imigrante', 'Santa Maria de Jetibá'], 2022: ['Vitória', 'Vila Velha', 'Cachoeiro de Itapemirim', 'Venda Nova do Imigrante'], 2023: C23, 2024: C23.concat(['Manhuaçu']), 2025: C23.concat(['Manhuaçu']), 2026: ['Baixo Guandu', 'Afonso Cláudio', 'Aracruz', 'Colatina', 'Itaperuna', 'Vitória', 'Serra', 'Cachoeiro de Itapemirim', 'São Paulo'] };
var CAMP = [['2021', 'Vôlei VNI', 'Venda Nova do Imigrante/ES', 'Vôlei'], ['2022', 'RPB Vôlei', 'Cachoeiro de Itapemirim/ES', 'Vôlei'], ['2023', 'Equipe UVI', 'Itaperuna/RJ', 'Vôlei'], ['2024', 'Liverpool Vôlei', 'Grande Vitória/ES', 'Vôlei'], ['2025', 'ES Vôlei', 'Grande Vitória/ES', 'Vôlei'], ['2026', 'Equipe UVI', 'Itaperuna/RJ', 'Vôlei · 6ª edição'], ['2026', 'São Pedro', 'Espírito Santo', 'Basquete · 1ª edição']];
var PREM = { alim: 85, hosp: 90, noites: 1, gas: 6.3, kml: 10, carros: 4, dias: 2 };
var PARC = [['Realização', 'l', [['prefeitura-afonso-claudio', 'Prefeitura de Afonso Cláudio']]], ['Patrocinador Master', 'l', [['coroa-instituto', 'Coroa Instituto']]], ['Patrocinadores Prata', '', [['planet-sports', 'Planet Sports'], ['acai-do-diego', 'Açaí do Diego'], ['casa-homem-do-campo', 'Casa Homem do Campo'], ['sicredi', 'Sicredi'], ['express-pizzas-e-lanches', 'Express Pizzas e Lanches'], ['izi-internet', 'IZI Internet']]], ['Patrocinador Bronze', '', [['prato-fino', 'Prato Fino'], ['restaurante-do-marcao', 'Restaurante do Marcão'], ['elite-suplementos', 'Elite Suplementos'], ['jacare-fotografia', 'Jacaré Fotografia'], ['laboratorio-cda', 'Laboratório CDA']]], ['Apoio', '', [['basquetebol-das-montanhas', 'Basquetebol das Montanhas'], ['instituto-cultural-das-montanhas', 'Instituto Cultural das Montanhas']]]];
var NOMEPARC = {}; PARC.forEach(function (g) { g[2].forEach(function (x) { NOMEPARC[x[0]] = x[1]; }); });

function economia(p) {
  return ANOS.map(function (a, i) {
    var t = TIMES[i], cs = CID[a].filter(function (c) { return c !== 'Afonso Cláudio'; }), dist = cs.length ? cs.reduce(function (s, c) { return s + (KM[c] || 150); }, 0) / cs.length : 0,
      alim = PESS * p.alim * p.dias, hosp = PESS * p.hosp * p.noites, comb = p.carros * (2 * dist / p.kml) * p.gas, vis = Math.max(0, t - 1);
    return { a: a, t: t, dist: dist, alim: alim, hosp: hosp, comb: comb, visita: alim + hosp + comb, total: t * alim + vis * (hosp + comb), alimT: t * alim, hospT: vis * hosp, combT: vis * comb };
  });
}

/* ---------- gráficos em SVG (unidades em mm, viewBox 100 x H) ---------- */
function bars(d, o) {
  o = o || {}; var W = 100, H = o.h || 52, pt = 8, pb = 8, mx = Math.max.apply(null, d.map(function (x) { return x.v; }).concat([1])) * 1.12, bw = W / d.length, s = '<svg class="rv-chart" viewBox="0 0 ' + W + ' ' + H + '">';
  for (var i = 0; i <= 3; i++) { var y = pt + (H - pt - pb) * i / 3; s += '<line class="g" x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"/>'; }
  d.forEach(function (x, i) { var h = (H - pt - pb) * x.v / mx, x0 = i * bw + bw * .17, w = bw * .66, y = H - pb - h; s += '<rect class="b' + (x.hi ? ' hi' : '') + '" x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" rx=".6"/><text class="v" x="' + (x0 + w / 2) + '" y="' + (y - 1.6) + '" text-anchor="middle">' + (o.fmt ? o.fmt(x.v) : N(x.v)) + '</text><text x="' + (x0 + w / 2) + '" y="' + (H - 2.2) + '" text-anchor="middle">' + esc(x.l) + '</text>'; });
  return s + '</svg>';
}
function line(d, o) {
  o = o || {}; var W = 100, H = o.h || 52, pl = 4, pr = 4, pt = 9, pb = 8, mx = Math.max.apply(null, d.map(function (x) { return x.v; }).concat([1])) * 1.15, st = (W - pl - pr) / (d.length - 1 || 1);
  var P = d.map(function (x, i) { return [pl + i * st, H - pb - (H - pt - pb) * x.v / mx]; }), s = '<svg class="rv-chart" viewBox="0 0 ' + W + ' ' + H + '">';
  for (var i = 0; i <= 3; i++) { var y = pt + (H - pt - pb) * i / 3; s += '<line class="g" x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"/>'; }
  var path = P.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
  s += '<path class="ar" d="' + path + 'L' + P[P.length - 1][0] + ' ' + (H - pb) + 'L' + P[0][0] + ' ' + (H - pb) + 'Z"/><path class="ln" d="' + path + '"/>';
  d.forEach(function (x, i) { s += '<circle class="dot" cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="1.3"/><text class="v" x="' + P[i][0] + '" y="' + (P[i][1] - 3) + '" text-anchor="middle">' + (o.fmt ? o.fmt(x.v) : N(x.v)) + '</text><text x="' + P[i][0] + '" y="' + (H - 2.2) + '" text-anchor="middle">' + esc(x.l) + '</text>'; });
  return s + '</svg>';
}
function stack(d, cores) {
  var W = 100, H = 52, pt = 6, pb = 8, mx = Math.max.apply(null, d.map(function (x) { return x.p.reduce(function (s, v) { return s + v; }, 0); }).concat([1])) * 1.1, bw = W / d.length, s = '<svg class="rv-chart" viewBox="0 0 ' + W + ' ' + H + '">';
  for (var i = 0; i <= 3; i++) { var y = pt + (H - pt - pb) * i / 3; s += '<line class="g" x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"/>'; }
  d.forEach(function (x, i) { var yb = H - pb, x0 = i * bw + bw * .17, w = bw * .66; x.p.forEach(function (v, k) { var h = (H - pt - pb) * v / mx; yb -= h; s += '<rect x="' + x0 + '" y="' + yb + '" width="' + w + '" height="' + h + '" fill="' + cores[k] + '"/>'; }); s += '<text class="v" x="' + (x0 + w / 2) + '" y="' + (yb - 1.6) + '" text-anchor="middle">' + C(x.p.reduce(function (a, b) { return a + b; }, 0)) + '</text><text x="' + (x0 + w / 2) + '" y="' + (H - 2.2) + '" text-anchor="middle">' + esc(x.l) + '</text>'; });
  return s + '</svg>';
}
function donut(parts, tam, centro) {
  var tot = parts.reduce(function (s, p) { return s + p.v; }, 0) || 1, R_ = 40, Cc = 2 * Math.PI * R_, off = 0, s = '<svg viewBox="0 0 100 100" style="width:' + tam + 'mm;height:' + tam + 'mm;flex:none"><circle cx="50" cy="50" r="' + R_ + '" fill="none" stroke="rgba(120,130,170,.18)" stroke-width="16"/>';
  parts.forEach(function (p) { var len = Cc * p.v / tot; s += '<circle cx="50" cy="50" r="' + R_ + '" fill="none" stroke="' + p.cor + '" stroke-width="16" stroke-dasharray="' + len.toFixed(1) + ' ' + (Cc - len).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 50 50)"/>'; off += len; });
  return s + (centro ? '<text x="50" y="55" text-anchor="middle" style="font:800 15px Barlow Condensed;fill:currentColor">' + centro + '</text>' : '') + '</svg>';
}
function barrasH(d, fmt) { var mx = Math.max.apply(null, d.map(function (x) { return x.v; }).concat([1])); return '<div class="rv-barras">' + d.map(function (x) { return '<div class="b"><span>' + esc(x.l) + '</span><i style="width:' + (x.v / mx * 100).toFixed(1) + '%"></i><b>' + (fmt ? fmt(x.v) : N(x.v)) + '</b></div>'; }).join('') + '</div>'; }
var arco = function () { return [].slice.call(arguments).map(function (a) { return '<div class="rv-arc" style="left:' + a[0] + 'mm;top:' + a[1] + 'mm;width:' + a[2] + 'mm;height:' + a[2] + 'mm"></div>'; }).join(''); };
var fotoOLD = function (n, estilo, cap) { return '<figure class="rv-ph" style="' + (estilo || '') + '"><img src="' + FOTO(n) + '" alt="">' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>'; };
var fotoSiteOLD = function (nome, estilo) { return '<figure class="rv-ph" style="' + (estilo || '') + '"><img src="' + SITE + 'novo/fotos/' + nome + '.webp" alt=""></figure>'; };

/* ---------- montagem ---------- */
function montar(D) {
  var P = [], eco = economia(PREM), tot = {}, tot_alc = function () { return tot.alc; };
  (function () { var p = PREM, va = V26.pessoas * p.alim * p.dias, vh = V26.hosped * p.hosp * p.noites, vc = V26.vis.reduce(function (t, x) { return t + p.carros * (2 * x[1] / p.kml) * p.gas; }, 0);
    var ba = 6 * PESS * p.alim * p.dias, bh = 5 * PESS * p.hosp * p.noites, bc = 5 * p.carros * (2 * 150 / p.kml) * p.gas;
    eco[5] = { a: 2026, t: 18, alimT: va + ba, hospT: vh + bh, combT: vc + bc, total: va + vh + vc + ba + bh + bc, volei: va + vh + vc, vAlim: va, vHosp: vh, vComb: vc, km: V26.vis.reduce(function (t, x) { return t + 2 * x[1] * p.carros; }, 0) }; })();
  tot.times = TIMES.reduce(function (a, b) { return a + b; }, 0); tot.atl = tot.times * PESS;
  var uniq = {}; ANOS.forEach(function (a) { CID[a].forEach(function (c) { uniq[c] = 1; }); }); tot.cid = Object.keys(uniq).length;
  tot.alc = ALCANCE.reduce(function (a, b) { return a + b; }, 0) + ALC26; tot.eco = eco.reduce(function (s, x) { return s + x.total; }, 0);
  var add = function (o) { P.push(o); };
  var hoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  var A = D.acc || {}, tem = function (n, min) { return n != null && n >= (min || 1); };

  add({ tipo: 'capa', html: function () { return '<div class="orb" style="width:130mm;height:130mm;left:-40mm;top:-55mm"></div><div class="orb" style="width:22mm;height:22mm;left:44mm;top:24mm"></div>' + ph('inicio') + '<div class="tit"><div class="k">Supercopa AFC · Afonso Cláudio / ES</div><div class="a">Relatório<br>das Edições</div><div class="b">2021–2026</div><div class="rv-maior">★ O maior campeonato de vôlei amador do Espírito Santo</div></div><div class="marca"><img src="' + SITE + 'novo/logo-branco.png" alt="Supercopa AFC"></div>'; } });
  var ind = { tipo: 'std', sec: '', html: function () { return ''; } }; add(ind);

  /* A maior do Espírito Santo */
  add({ tipo: 'cor', sec: '', titulo: 'A maior do Espírito Santo', cor: '#0b2a8f', html: function () {
    var av = D.av || [], nAv = av.length, top1 = av.filter(function (r) { return r.melhor_estrutura === 'Sim, a melhor'; }).length;
    var nt = av.map(function (r) { return r.nota_geral; }).filter(function (v) { return v != null; }), med = nt.length ? nt.reduce(function (a, b) { return a + b; }, 0) / nt.length : null;
    var k = [[V26.equipes, 'equipes no vôlei', 'de ' + V26.estados.length + ' estados: ' + V26.estados.join(', ')], [V26.pessoas, 'atletas e comissões', 'inscritos no app oficial'], [C(tot.alc), 'visualizações no Instagram', 'somando todas as edições']];
    if (nAv >= 5) k.push([Math.round(top1 / nAv * 100) + '%', 'dos atletas: a melhor do ES', 'na avaliação pós-evento']);
    if (D.pat && D.pat.total) k.push([N(D.pat.total), 'exibições de logos', 'telão, app e site, em 2 dias']);
    k.push([N(YTV), 'visualizações no YouTube', YTH + ' horas de transmissão ao vivo']);
    if (med != null && nAv >= 5) k.push([med.toFixed(1).replace('.', ','), 'nota geral dos atletas', 'de 0 a 10']);
    return '<div class="rv-in"><div class="rv-h2" style="color:#f5b800">Supercopa 2026 · 6ª edição</div><h1 class="rv-h" style="font-size:64pt;line-height:.9;max-width:260mm;margin-top:2mm"><span style="color:#f5b800">Somos o maior</span><br>do Espírito Santo</h1><div style="font:800 17pt Barlow Condensed;text-transform:uppercase;letter-spacing:.06em;margin-top:2mm">O maior campeonato de vôlei amador do estado</div>'
      + '<p class="rv-lead" style="max-width:225mm;margin-top:4mm;color:#fff">O vôlei é o segundo esporte mais popular do Brasil. Em seis edições, a Supercopa saiu de 6 equipes locais para 12 equipes de três estados, com atletas de nível nacional e internacional, e foi apontada pelos próprios atletas como a melhor estrutura do estado.</p>'
      + '<div class="rv-cols-3" style="margin-top:6mm;gap:4mm">' + k.slice(0, 6).map(function (x) { return '<div class="rv-kpi"><div class="n">' + x[0] + '</div><div class="l">' + x[1] + '</div><p>' + x[2] + '</p></div>'; }).join('') + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin-top:5mm"><div style="background:#f5b800;color:#0b2a8f;border-radius:3mm;padding:3.5mm 5mm;display:flex;align-items:center;gap:4mm"><div style="font-size:24pt;line-height:1">📺</div><div><div style="font:800 8.5pt Barlow;letter-spacing:.14em;text-transform:uppercase">★ Inédito no vôlei amador do ES</div><div style="font:800 19pt/1 Barlow Condensed;text-transform:uppercase;margin-top:1mm">Transmissão profissional no YouTube</div></div></div><div style="background:#f5b800;color:#0b2a8f;border-radius:3mm;padding:3.5mm 5mm;display:flex;align-items:center;gap:4mm"><div style="font-size:24pt;line-height:1">🎥</div><div><div style="font:800 8.5pt Barlow;letter-spacing:.14em;text-transform:uppercase">★ Inédito no vôlei amador do ES</div><div style="font:800 19pt/1 Barlow Condensed;text-transform:uppercase;margin-top:1mm">Video Check, o VAR do vôlei</div></div></div></div></div>';
  } });


  /* A Supercopa */
  var S1 = 'A Supercopa';
  add({ tipo: 'div', sec: S1, html: function () { return ph('historia') + '<div class="t">' + S1 + '</div><div class="s">Seis edições de esporte, integração e crescimento</div>'; } });
  add({ sec: S1, titulo: 'Quem somos', html: function () { return '<div class="rv-blob" style="width:200mm;height:260mm;left:-110mm;top:-30mm"></div>' + ph('f10', 'position:absolute;left:12mm;top:22mm;width:92mm;height:170mm;border-radius:46mm 46mm 6mm 6mm') + '<div style="position:absolute;left:116mm;right:18mm;top:20mm"><h1 class="rv-h">Quem somos</h1><p class="rv-lead">Do primeiro jogo ao maior campeonato multiesporte da Região das Montanhas.</p><div class="rv-col"><p>A Supercopa de Afonso Cláudio é o principal campeonato multiesporte da cidade, realizado anualmente desde 2021. Nasceu da vontade de reunir a comunidade em torno do esporte, promovendo competição, integração e valorização dos atletas locais.</p><p>Começou no vôlei, com ' + TIMES[0] + ' equipes, e dobrou de tamanho já na segunda edição. Em 2026 o torneio ganha o basquete e chega a <b>' + TIMES[5] + ' equipes</b>: 12 no vôlei e 6 no basquete.</p><p>Cada equipe inscreve ' + PESS + ' pessoas entre atletas e comissão técnica. A cada edição o campeonato recebe times de mais cidades do Espírito Santo e de estados vizinhos, movimenta o comércio local e leva o nome de Afonso Cláudio para milhares de pessoas nas redes sociais.</p></div></div>'; } });
  add({ sec: S1, titulo: 'Linha do tempo', html: function () {
    var it = [['2021 · 1ª edição', 'A Supercopa nasce em Afonso Cláudio, reunindo ' + TIMES[0] + ' times da cidade e da região pela primeira vez. Campeão: Vôlei VNI.'], ['2022 · 2ª edição', 'O número de equipes dobra para ' + TIMES[1] + '. Times da Grande Vitória passam a disputar o título. Campeão: RPB Vôlei.'], ['2023 · 3ª edição', 'Chegam equipes de Itaperuna (RJ) e de mais cidades capixabas. Campeão: Equipe UVI.'], ['2024 · 4ª edição', 'Manhuaçu (MG) entra no mapa e a estrutura do evento cresce. Campeão: Liverpool Vôlei.'], ['2025 · 5ª edição', 'Edição comemorativa e a primeira com premiação em dinheiro: R$ 1.000 ao campeão e R$ 500 ao vice. Campeão: ES Vôlei.'], ['2026 · 6ª edição', 'Pela primeira vez, vôlei e basquete juntos, com ' + TIMES[5] + ' equipes. O basquete estreou em julho com São Pedro campeão; o vôlei decide o título em 28 e 29 de novembro.']];
    return arco([190, -50, 160]) + '<div class="rv-in"><h1 class="rv-h">Linha do tempo</h1><div class="rv-tl" style="width:230mm;margin-top:6mm">' + it.map(function (x) { return '<div class="it"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div></div>' + ph('f21', 'position:absolute;right:0;top:0;bottom:0;width:48mm;border-radius:0'); } });

  /* Números */
  var S2 = 'As edições em números';
  add({ tipo: 'div', sec: S2, cor: '#0b2a8f', cor2: '#22c3ee', html: function () { return ph('jogos') + '<div class="t">' + S2 + '</div><div class="s">Crescimento, abrangência e alcance</div>'; } });
  add({ tipo: 'cor', sec: S2, titulo: 'Transformação em números', html: function () {
    return '<div class="rv-in"><h1 class="rv-h">Transformação em números</h1><p style="width:200mm">De ' + TIMES[0] + ' equipes em 2021 para ' + TIMES[5] + ' em 2026. Os números abaixo somam as seis edições do campeonato.</p><div class="rv-cols-4" style="margin-top:6mm">' +
      [[tot.times, 'participações de equipes', 'somando todas as edições'], [N(tot.atl), 'vagas de atletas e comissão', PESS + ' pessoas por equipe'], [tot.cid, 'cidades representadas', 'ES, RJ, MG e SP'], [C(tot.alc), 'visualizações no Instagram', 'de 2021 a 2025']].map(function (k) { return '<div class="rv-kpi"><div class="n">' + k[0] + '</div><div class="l">' + k[1] + '</div><p>' + k[2] + '</p></div>'; }).join('') + '</div>' +
      '<div class="rv-cols" style="margin-top:9mm"><div><div class="rv-h2">Equipes por edição</div>' + bars(ANOS.map(function (a, i) { return { l: a, v: TIMES[i], hi: i === 5 }; }), { h: 54 }) + '</div><div><div class="rv-h2">Pessoas inscritas por edição</div>' + line(ANOS.map(function (a, i) { return { l: a, v: TIMES[i] * PESS }; }), { h: 54 }) + '</div></div></div><div class="rv-nota">Cada equipe inscreve 16 pessoas. Em 2026 os números incluem vôlei (12 equipes) e basquete (6 equipes).</div>'; } });
  add({ sec: S2, titulo: 'Crescimento das equipes', html: function () {
    var x3 = (TIMES[5] * PESS) / (TIMES[0] * PESS);
    return arco([-30, 120, 150]) + '<div class="rv-in"><h1 class="rv-h">Crescimento sem parar</h1><div style="display:grid;grid-template-columns:1fr 92mm;gap:12mm"><div><p class="rv-lead">Em seis anos, o campeonato triplicou de tamanho.</p><p>Foram <b>' + TIMES[0] + ' equipes</b> na primeira edição e <b>' + TIMES[5] + '</b> na sexta. Em 2022 o torneio dobrou para ' + TIMES[1] + ' equipes e se manteve nesse patamar até 2025, consolidando a estrutura. Em 2026, com a chegada do basquete, o número de pessoas inscritas chega a <b>' + N(TIMES[5] * PESS) + '</b>, ' + x3.toFixed(0) + ' vezes mais que em 2021.</p>' +
      '<div class="rv-cols" style="margin-top:6mm"><div class="rv-kpi"><div class="n">' + x3.toFixed(0) + '×</div><div class="l">mais pessoas em quadra</div><p>' + (TIMES[0] * PESS) + ' em 2021 · ' + (TIMES[5] * PESS) + ' em 2026</p></div><div class="rv-kpi"><div class="n">+' + Math.round((TIMES[5] / TIMES[4] - 1) * 100) + '%</div><div class="l">de 2025 para 2026</div><p>' + TIMES[4] + ' para ' + TIMES[5] + ' equipes com a estreia do basquete</p></div></div></div>' +
      '<div class="rv-card"><div class="rv-h2">Equipes por edição</div>' + barrasH(ANOS.map(function (a, i) { return { l: String(a), v: TIMES[i] }; })) + '</div></div></div>' + ph('f14', 'position:absolute;left:16mm;bottom:12mm;width:120mm;height:50mm'); } });
  add({ sec: S2, titulo: 'Abrangência', html: function () {
    return '<div class="rv-in"><h1 class="rv-h">Cidades que já vieram</h1><div style="display:grid;grid-template-columns:105mm 1fr;gap:12mm"><div><p>O campeonato cresce também no mapa: foram <b>' + tot.cid + ' cidades</b> com equipes ao longo das seis edições, do interior do Espírito Santo à Grande Vitória, e ainda Itaperuna (RJ), Manhuaçu (MG) e São Paulo (SP) em 2026.</p><div class="rv-h2" style="margin-top:4mm">Cidades por edição</div>' + bars(ANOS.map(function (a, i) { return { l: a, v: CID[a].length, hi: i === 5 }; }), { h: 50 }) + '</div><div>' +
      ANOS.slice().reverse().map(function (a) { return '<div style="margin-bottom:4mm"><div class="rv-h2" style="margin-bottom:1mm">' + a + '</div><div class="rv-chips">' + CID[a].map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div></div></div>'; } });
  add({ sec: S2, titulo: 'Campeões', html: function () {
    return '<div class="rv-blob" style="width:330mm;height:330mm;left:-10mm;top:-60mm;opacity:.7"></div><div class="rv-in"><h1 class="rv-h">Hall da fama</h1><p style="width:200mm">Seis edições e sete títulos: o vôlei todos os anos e, em 2026, também o basquete. Cada nome abaixo entrou para a história da Supercopa.</p><div class="rv-champ" style="margin-top:6mm;grid-template-columns:repeat(4,1fr)">' + CAMP.map(function (c) { return '<div class="c"><div class="y">' + c[0] + '</div><div class="t">' + esc(c[1]) + '</div><div class="d">' + esc(c[2]) + '<br>' + esc(c[3]) + '</div></div>'; }).join('') + '</div></div><div class="rv-nota">O título do vôlei de 2026 será decidido em 28 e 29 de novembro, em Afonso Cláudio.</div>'; } });

  /* Alcance e audiência */
  var S3 = 'Alcance e audiência';
  add({ tipo: 'div', sec: S3, cor: '#7c3aed', cor2: '#22c3ee', html: function () { return ph('galeria') + '<div class="t">' + S3 + '</div><div class="s">Instagram, site e aplicativo</div>'; } });
  add({ sec: S3, titulo: 'Instagram', cor: '#7c3aed', html: function () {
    return arco([200, -60, 160]) + '<div class="rv-in"><h1 class="rv-h">Instagram: alcance que explode</h1><div style="display:grid;grid-template-columns:1fr 94mm;gap:12mm"><div><p class="rv-lead">De 5 mil para 880 mil visualizações em quatro anos.</p><div class="rv-h2">Visualizações da página por edição</div>' + bars(ALCANCE.map(function (v, i) { return { l: ANOS[i], v: v, hi: i === 4 }; }), { fmt: C, h: 56 }) + '</div><div><div class="rv-kpi"><div class="n">' + C(tot.alc) + '</div><div class="l">visualizações acumuladas</div><p>de 2021 até hoje · +' + C(ALC26) + ' só em 2026</p></div><div class="rv-kpi" style="margin-top:4mm"><div class="n">' + N(ALCANCE[4] / ALCANCE[0]) + '×</div><div class="l">crescimento 2021 → 2025</div><p>' + C(ALCANCE[0]) + ' em 2021 · ' + C(ALCANCE[4]) + ' em 2025</p></div><div class="rv-kpi" style="margin-top:4mm"><div class="n">+' + Math.round((ALCANCE[4] / ALCANCE[3] - 1) * 100) + '%</div><div class="l">de 2024 para 2025</div><p>' + C(ALCANCE[3]) + ' para ' + C(ALCANCE[4]) + '</p></div></div></div></div><div class="rv-nota">Números de alcance informados pela organização a partir das estatísticas do perfil oficial no Instagram. 2026: ' + C(ALC26) + ' visualizações até 02/12, com o ano ainda em andamento.</div>'; } });
  add({ sec: S3, titulo: 'Na imprensa', cor: '#7c3aed', html: function () {
    return arco([190, 100, 170]) + '<div class="rv-in"><h1 class="rv-h">Na imprensa</h1><p style="width:230mm">A Supercopa 2026 virou pauta antes mesmo da bola subir: o portal regional Montanhas Capixabas publicou matéria completa no site e no Instagram na semana do evento.</p>'
      + '<div class="rv-cols" style="margin-top:7mm;gap:8mm;align-items:stretch"><div class="rv-card" style="background:#fff;border:.4mm solid #dfe6f5"><div style="font:800 9pt Barlow;letter-spacing:.12em;text-transform:uppercase;color:#7c3aed">Montanhas Capixabas · portal · Esportes</div><div class="rv-h2" style="font-size:19pt;line-height:1.05;margin:3mm 0">Supercopa reúne 12 equipes de vôlei e estreia basquete em Afonso Cláudio</div><p style="font-size:9.5pt">Publicada em 23/11/2026. A matéria apresenta a 6ª edição, as 12 equipes de vôlei em quatro grupos, a estreia do basquete, a entrada gratuita, a premiação em dinheiro e o histórico de campeões.</p><p style="font-size:9.5pt;border-left:1mm solid #f5b800;padding-left:4mm;font-style:italic">“Nasceu de um sonho. É uma grande responsabilidade, mas, acima de tudo, uma realização pessoal.” · Diêgo Padua, idealizador</p><p class="rv-small">montanhascapixabas.com.br</p></div>'
      + '<div class="rv-card" style="background:#fff;border:.4mm solid #dfe6f5"><div style="font:800 9pt Barlow;letter-spacing:.12em;text-transform:uppercase;color:#7c3aed">Instagram · @montanhas.capixabas</div><div class="rv-h2" style="font-size:15pt;line-height:1.15;margin:3mm 0">“Afonso Cláudio recebe, nos dias 28 e 29 de novembro, a sexta edição da Supercopa AFC.”</div><p style="font-size:9.5pt">O post destaca as 12 equipes, a estreia do basquete, as quadras Eurico Vieira de Rezende e Anadir Barone, a entrada gratuita e que o evento movimenta o comércio e o turismo local com a chegada de atletas de diferentes municípios.</p><p class="rv-small">Publicado em 23/11/2026</p></div></div></div>';
  } });
  add({ tipo: 'cor', sec: S3, titulo: 'Site e aplicativo', cor: '#1b52e0', html: function () {
    var meses = D.meses && D.meses.length ? D.meses : null;
    var kp = [];
    if (tem(A.siteTotal)) kp.push([N(A.siteTotal), 'acessos ao site', 'cada visita conta 1']);
    if (tem(A.appTotal)) kp.push([N(A.appTotal), 'acessos ao app', 'cada abertura conta 1']);
    if (tem(A.siteTotal) || tem(A.appTotal)) kp.push([N((A.siteTotal || 0) + (A.appTotal || 0)), 'acessos no total', 'site e app somados']);
    if (tem(A.instal, 10)) kp.push([N(A.instal), 'instalações do app', 'no celular dos atletas e do público']);
    if (tem(A.quiz, 10)) kp.push([N(A.quiz), 'participantes do quiz', 'respostas registradas']);
    return '<div class="rv-in"><h1 class="rv-h">Site e aplicativo</h1><p style="width:215mm">A Supercopa tem site oficial e aplicativo próprios, com jogos, classificação, transmissão e atleta destaque. Cada vez que alguém abre o site ou o app, o acesso é registrado, mesmo que seja a mesma pessoa voltando várias vezes.</p>' +
      '<div class="rv-cols-4" style="margin-top:6mm">' + (kp.length ? kp.slice(0, 4).map(function (k) { return '<div class="rv-kpi"><div class="n">' + k[0] + '</div><div class="l">' + k[1] + '</div><p>' + k[2] + '</p></div>'; }).join('') : '<div class="rv-kpi" style="grid-column:1/-1"><div class="l">Os acessos começam a ser somados aqui assim que o sistema registrar o primeiro mês completo.</div></div>') + '</div>' +
      (meses ? '<div class="rv-cols" style="margin-top:8mm"><div><div class="rv-h2">Acessos por mês</div>' + stack(meses.map(function (m) { return { l: m.l, p: [m.a, m.b] }; }), ['rgba(255,255,255,.55)', '#ffffff']) + '<div class="rv-small" style="margin-top:1mm">Site (claro) e app (branco)</div></div><div class="rv-donut" style="justify-content:center;gap:10mm">' + donut([{ v: A.siteTotal || 0, cor: 'rgba(255,255,255,.55)' }, { v: A.appTotal || 0, cor: '#ffffff' }], 52, C((A.siteTotal || 0) + (A.appTotal || 0))) + '<div class="rv-leg"><div><i style="background:rgba(255,255,255,.55)"></i>Site · ' + N(A.siteTotal || 0) + '</div><div><i style="background:#fff"></i>App · ' + N(A.appTotal || 0) + '</div></div></div></div>' : '') + '</div><div class="rv-nota">Dados registrados pelo sistema da Supercopa no momento da geração deste relatório (' + hoje + ').</div>'; } });

  if (D.pat && D.pat.total > 0) add({ sec: S3, titulo: 'Visibilidade dos patrocinadores', cor: '#0ea5e9', html: function () {
    var pp = D.pat.porPatrocinador.slice(0, 12).map(function (x) { return { l: NOMEPARC[x.patrocinador] || x.patrocinador, v: +x.n }; });
    var plat = {}; (D.pat.porPlataforma || []).forEach(function (x) { plat[x.plataforma] = +x.n; });
    return arco([190, 100, 170]) + '<div class="rv-in"><h1 class="rv-h">Visibilidade dos patrocinadores</h1><div style="display:grid;grid-template-columns:1fr 92mm;gap:12mm"><div><p class="rv-lead">Cada vez que um logo aparece na tela de alguém, conta 1 exibição.</p><div class="rv-h2">Exibições por patrocinador</div>' + barrasH(pp) + '</div><div><div class="rv-kpi"><div class="n">' + N(D.pat.total) + '</div><div class="l">exibições de logos</div><p>desde ' + (D.pat.desde ? new Date(D.pat.desde + 'T12:00').toLocaleDateString('pt-BR') : '—') + '</p></div><div class="rv-donut" style="margin-top:6mm">' + donut([{ v: plat.site || 0, cor: '#1b52e0' }, { v: plat.app || 0, cor: '#22c3ee' }, { v: plat.telao || 0, cor: '#f5b800' }], 36) + '<div class="rv-leg"><div><i style="background:#1b52e0"></i>Site · ' + N(plat.site || 0) + '</div><div><i style="background:#22c3ee"></i>App · ' + N(plat.app || 0) + '</div>' + (plat.telao ? '<div><i style="background:#f5b800"></i>Telão · ' + N(plat.telao) + '</div>' : '') + '</div></div></div></div></div>'; } });

  if (D.pat && D.pat.telao && D.pat.telao.total > 0) add({ sec: S3, titulo: 'Logos no telão de LED', cor: '#f5b800', html: function () {
    var T = D.pat.telao, lc = T.porLocal || {};
    var pp = T.porPatrocinador.map(function (x) { return { l: NOMEPARC[x.patrocinador] || x.patrocinador, v: +x.n }; });
    return arco([190, 100, 170]) + '<div class="rv-in"><h1 class="rv-h">Logos no telão do ginásio</h1><div style="display:grid;grid-template-columns:1fr 92mm;gap:12mm"><div><p class="rv-lead">Exibições no telão de LED a partir de 28/11/2026, 13h. Cada passagem do logo na faixa do rodapé e cada vez que ele aparece numa tela conta 1.</p><div class="rv-h2">Exibições por patrocinador</div>' + barrasH(pp) + '</div><div><div class="rv-kpi"><div class="n">' + N(T.total) + '</div><div class="l">exibições no telão</div><p>soma de todos os patrocinadores</p></div><div class="rv-kpi" style="margin-top:5mm"><div class="n">' + N(lc['telao-rodape'] || 0) + '</div><div class="l">na faixa do rodapé</div><p>presente em todas as telas</p></div><div class="rv-kpi" style="margin-top:5mm"><div class="n">' + N(lc['telao-tela'] || 0) + '</div><div class="l">em telas cheias</div><p>Patrocinadores, Obrigado e outras</p></div></div></div></div>'; } });

  /* Impacto */
  var S4 = 'Impacto na cidade';
  add({ tipo: 'div', sec: S4, cor: '#047857', cor2: '#22c3ee', html: function () { return ph('times') + '<div class="t">' + S4 + '</div><div class="s">Economia local e valorização dos atletas</div>'; } });
  add({ sec: S4, titulo: 'Impacto econômico', cor: '#047857', html: function () {
    var u = eco[5];
    return arco([200, -40, 150]) + '<div class="rv-in"><h1 class="rv-h">Dinheiro que circula na cidade</h1><div style="display:grid;grid-template-columns:1fr 100mm;gap:12mm"><div><p class="rv-lead">Em 2026, só o vôlei trouxe ' + N(V26.pessoas - V26.local) + ' atletas e membros de comissão de fora para Afonso Cláudio: ' + R(u.volei) + ' movimentados em um fim de semana.</p><div class="rv-h2">Movimento estimado por edição</div>' + stack(eco.map(function (x) { return { l: x.a, p: [x.alimT, x.hospT, x.combT] }; }), ['#047857', '#10b981', '#86efac']) + '<div class="rv-leg" style="display:flex;gap:6mm"><div><i style="background:#047857"></i>Alimentação</div><div><i style="background:#10b981"></i>Hospedagem</div><div><i style="background:#86efac"></i>Combustível</div></div><p class="rv-small" style="margin-top:3mm">Somando as seis edições: ' + R(tot.eco) + ' estimados.</p></div>'
      + '<div><div class="rv-kpi"><div class="n">' + R(u.total) + '</div><div class="l">movimento estimado em 2026</div><p>vôlei (novembro) + basquete (julho)</p></div><div style="margin-top:4mm"><div class="rv-h2">Só o vôlei 2026</div>' + barrasH([{ l: 'Alimentação · ' + V26.pessoas + ' pessoas, 2 dias', v: u.vAlim }, { l: 'Hospedagem · ' + V26.hosped + ' pessoas', v: u.vHosp }, { l: 'Combustível · ' + V26.vis.length + ' equipes', v: u.vComb }], R) + '</div>'
      + '<div class="rv-cols" style="margin-top:4mm;gap:4mm"><div class="rv-kpi"><div class="n">' + V26.hosped + '</div><div class="l">pessoas hospedadas</div><p>na cidade, no fim de semana</p></div><div class="rv-kpi"><div class="n">' + N(u.km / 1000) + ' mil</div><div class="l">km rodados</div><p>até Afonso Cláudio, ida e volta</p></div></div></div></div></div>'
      + '<div class="rv-nota">2026: elenco real do vôlei (' + V26.pessoas + ' inscritos no app) e hospedagem informada pelas equipes na inscrição; basquete com premissas médias (6 equipes de 16 pessoas). Alimentação R$ ' + PREM.alim + ' por pessoa/dia, hospedagem R$ ' + PREM.hosp + ' por pessoa/noite, 4 carros por equipe a 10 km/L, gasolina a R$ ' + PREM.gas.toFixed(2).replace('.', ',') + '. Estimativas, não dados auditados.</div>'; } });
  add({ sec: S4, titulo: 'Premiação', html: function () {
    return '<div class="rv-blob" style="width:260mm;height:260mm;left:60mm;top:-40mm;opacity:.7"></div><div class="rv-in"><h1 class="rv-h">Valorizando quem joga</h1><p style="width:200mm">Durante quatro edições o título valia troféu e reconhecimento. Em 2025, pela primeira vez, a Supercopa passou a premiar em dinheiro, e a regra chega a 2026 como parte da identidade do torneio.</p><div class="rv-cols-4" style="margin-top:8mm">' +
      [['2021 a 2024', 'Troféus', 'Sem premiação em dinheiro'], ['2025 · campeão', 'R$ 1.000', 'Primeira premiação em dinheiro'], ['2025 · vice-campeão', 'R$ 500', 'Total de R$ 1.500 distribuídos'], ['2026 · campeão', 'R$ 1.000', 'Equipe UVI, de Itaperuna/RJ']].map(function (k) { return '<div class="rv-kpi"><div class="l">' + k[0] + '</div><div class="n">' + k[1] + '</div><p>' + k[2] + '</p></div>'; }).join('') + '</div></div>' + ph('f29', 'position:absolute;left:16mm;right:16mm;bottom:14mm;height:62mm'); } });

  /* 2026 */
  var S5 = 'Edição 2026';
  add({ tipo: 'div', sec: S5, cor: '#0b2a8f', cor2: '#1b52e0', html: function () { return ph('destaque') + '<div class="t">' + S5 + '</div><div class="s">Vôlei e basquete, pela primeira vez juntos</div>'; } });
  add({ sec: S5, titulo: 'Equipes de 2026', html: function () {
    var ts = D.times || [];
    var cad = D.cad;
    return arco([210, 100, 170]) + '<div class="rv-in"><h1 class="rv-h">Equipes confirmadas no vôlei</h1><p style="width:210mm">O vôlei de 2026 foi disputado em 28 e 29 de novembro, em Afonso Cláudio, com 12 equipes de ' + (CID[2026].length) + ' cidades. A Equipe UVI venceu o ES Vôlei na final e é a campeã.</p>' +
      (ts.length ? '<div class="rv-esc" style="margin-top:5mm">' + ts.map(function (t) { return '<div>' + (t.escudo ? '<img src="' + esc(/^http/.test(t.escudo) ? t.escudo : SITE + t.escudo) + '" alt="" onerror="this.remove()">' : '') + esc(t.nome) + '<br><span style="font-weight:500;color:#5b6788">' + esc(String(t.cidade || '').replace(/ - [A-Z]{2}$/, '')) + '</span></div>'; }).join('') + '</div>' : '') +
      (cad && cad.pct >= 50 ? '<div class="rv-card" style="margin-top:6mm"><div class="rv-h2">Cadastro de atletas</div><div class="rv-cols" style="gap:8mm"><div class="rv-kpi" style="background:#fff"><div class="n">' + N(cad.atletas) + '</div><div class="l">atletas cadastrados</div><p>meta: ' + N(cad.meta) + ' vagas (14 por equipe)</p></div><div class="rv-kpi" style="background:#fff"><div class="n">' + cad.pct + '%</div><div class="l">das vagas preenchidas</div><p>prazo até 27 de novembro</p></div></div></div>' : '') + '</div>'; } });

  add({ sec: S5, titulo: 'Nível técnico', cor: '#0b2a8f', html: function () {
    var A = [['atl-luciano.webp', 'Luciano Ferreira de Paula', 'Vôlei de praia', 'Campeão Brasileiro, Mundial, Sul-Americano, da Continental Cup e do Challenger.'], ['atl-vinicius.webp', 'Vinícius dos Santos', 'Carreira internacional', 'Jogador profissional com passagens pelo vôlei de Chipre, Portugal e Israel, representado por agência internacional.'], ['atl-suzano.webp', 'Atleta formado no Suzano Vôlei', 'Base de clube da Superliga', 'Revelado em um dos clubes mais tradicionais do vôlei brasileiro.']];
    return arco([200, 100, 170]) + '<div class="rv-in"><h1 class="rv-h">Nível de Superliga, Mundial e Europa</h1><p style="width:230mm">A Supercopa deixou de ser um torneio regional: em 2026 a quadra recebeu campeão mundial de vôlei de praia, jogador com carreira na Europa e atleta formado em clube da Superliga, ao lado das principais equipes do Espírito Santo, do Rio de Janeiro e de São Paulo.</p>'
      + '<div class="rv-cols-3" style="margin-top:6mm;gap:6mm">' + A.map(function (a) { return '<div class="rv-card" style="text-align:center"><img src="' + F26B + a[0] + '" alt="" style="width:34mm;height:34mm;border-radius:50%;object-fit:cover;border:1mm solid #f5b800"><div class="rv-h2" style="margin:3mm 0 1mm">' + esc(a[1]) + '</div><div style="font-size:8pt;font-weight:800;color:var(--c);text-transform:uppercase;letter-spacing:.05em">' + a[2] + '</div><p style="font-size:8.8pt;margin:2mm 0 0">' + a[3] + '</p></div>'; }).join('') + '</div>'
      + '<div class="rv-cols-3" style="margin-top:6mm;gap:6mm"><div class="rv-kpi"><div class="n">3</div><div class="l">estados</div><p>Espírito Santo, Rio de Janeiro e São Paulo</p></div><div class="rv-kpi"><div class="n">950 km</div><div class="l">a viagem mais longa</div><p>Super Vôlei, de São Paulo</p></div><div class="rv-kpi"><div class="n">2×</div><div class="l">campeã: Equipe UVI</div><p>Itaperuna/RJ, títulos em 2023 e 2026</p></div></div></div>';
  } });

  add({ tipo: 'cor', sec: S5, titulo: 'Inédito no vôlei amador do ES', cor: '#1b52e0', html: function () {
    var av = D.av || [], md = function (k) { var v = av.map(function (r) { return r[k]; }).filter(function (x) { return x != null; }); return v.length >= 5 ? (v.reduce(function (a, b) { return a + b; }, 0) / v.length).toFixed(1).replace('.', ',') : null; };
    var tr = md('transmissao'), ap = md('app_site');
    return '<div class="rv-in"><h1 class="rv-h">Inédito no vôlei amador do ES</h1><p class="rv-lead" style="width:230mm;color:#fff">A Supercopa 2026 levou para o vôlei amador capixaba a estrutura de um campeonato profissional.</p>'
      + '<div class="rv-cols" style="margin-top:6mm;gap:8mm"><div class="rv-card" style="background:rgba(255,255,255,.12)"><div class="rv-h2">📺 Transmissão profissional no YouTube</div><p>Os dois dias de jogos da quadra principal ao vivo, com imagem, narração e placar na tela. Os jogos seguem gravados no YouTube e no site oficial.</p><div style="display:flex;gap:8mm;margin:3mm 0"><div><div class="n" style="font:800 26pt Barlow Condensed">' + N(YTV) + '</div><p class="rv-small">visualizações no YouTube</p></div><div><div class="n" style="font:800 26pt Barlow Condensed">' + YTH + 'h</div><p class="rv-small">de jogos ao vivo</p></div></div>' + (tr ? '<div class="n" style="font:800 30pt Barlow Condensed">' + tr + ' ★</div><p class="rv-small">nota dos atletas para a transmissão</p>' : '') + '</div>'
      + '<div class="rv-card" style="background:rgba(255,255,255,.12)"><div class="rv-h2">🎥 Video Check, o VAR do vôlei</div><p>Revisão em vídeo das jogadas duvidosas, como na Superliga: as equipes pedem o desafio e a arbitragem confere a imagem antes de confirmar o ponto.</p><div class="n" style="font:800 30pt Barlow Condensed">1º</div><p class="rv-small">campeonato amador do ES com Video Check</p></div>'
      + '<div class="rv-card" style="background:rgba(255,255,255,.12)"><div class="rv-h2">📱 App e site oficiais</div><p>Placar ao vivo, tabela, chaveamento, votação do Destaque da Galera, quiz e fotos, no celular de atletas e público.</p>' + (ap ? '<div class="n" style="font:800 30pt Barlow Condensed">' + ap + ' ★</div><p class="rv-small">nota dos atletas para o app e o site</p>' : '') + '</div></div></div>';
  } });

  if (D.av && D.av.length >= 5) add({ sec: S5, titulo: 'Avaliação dos atletas', cor: '#0b2a8f', html: function () {
    var L = D.av, md = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }, f1 = function (v) { return v == null ? '—' : v.toFixed(1).replace('.', ','); };
    var est = function (v) { var c = '', i; for (i = 1; i <= 5; i++) c += '<span style="color:' + (v >= i - .25 ? '#f5b800' : '#d7deee') + '">★</span>'; return c; };
    var IT = [['app_site', 'App e site'], ['pizzaria_express', 'Pizzaria Express'], ['bebidas_coroa', 'Bebidas da Coroa'], ['transmissao', 'Transmissão ao vivo'], ['comunicacao', 'Comunicação'], ['acolhimento', 'Acolhimento'], ['alojamento', 'Alojamento'], ['organizacao', 'Organização geral'], ['formato', 'Formato do campeonato'], ['arbitragem', 'Arbitragem'], ['video_check', 'Video Check']];
    var it = IT.map(function (x) { var v = L.map(function (r) { return r[x[0]]; }).filter(function (y) { return y != null; }); return { l: x[1], v: md(v) }; }).filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    var nt = L.map(function (r) { return r.nota_geral; }).filter(function (v) { return v != null; }), n910 = nt.filter(function (v) { return v >= 9; }).length;
    var e = {}; L.forEach(function (r) { if (r.melhor_estrutura) e[r.melhor_estrutura] = (e[r.melhor_estrutura] || 0) + 1; });
    var p1 = Math.round((e['Sim, a melhor'] || 0) / L.length * 100), p3 = Math.round(((e['Sim, a melhor'] || 0) + (e['Top 2'] || 0) + (e['Top 3'] || 0)) / L.length * 100);
    var g = Math.round(it.filter(function (x) { return x.v >= 4.5; }).length);
    return arco([200, 100, 170]) + '<div class="rv-in"><h1 class="rv-h">A melhor estrutura do Espírito Santo</h1><p style="width:235mm">Quem jogou aprovou: ' + L.length + ' atletas e representantes de ' + Object.keys(L.reduce(function (o, r) { o[r.equipe] = 1; return o; }, {})).length + ' equipes avaliaram a Supercopa 2026 em um formulário anônimo, logo após o evento.</p>'
      + '<div class="rv-cols-4" style="margin-top:5mm">' + [[p1 + '%', 'dizem: a melhor do ES', 'estrutura número 1 do estado'], [p3 + '%', 'colocam no top 3 do ES', 'entre todos os campeonatos'], [f1(md(nt)), 'nota geral', 'de 0 a 10'], [Math.round(n910 / nt.length * 100) + '%', 'deram nota 9 ou 10', 'recomendam a Supercopa']].map(function (k) { return '<div class="rv-kpi"><div class="n">' + k[0] + '</div><div class="l">' + k[1] + '</div><p>' + k[2] + '</p></div>'; }).join('') + '</div>'
      + '<div style="margin-top:6mm"><div class="rv-h2">Notas de 1 a 5 estrelas · ' + g + ' de ' + it.length + ' itens com 4,5 ou mais</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:1.6mm 12mm;margin-top:2mm">' + it.map(function (x) { return '<div style="display:flex;align-items:center;gap:3mm;font-size:9.5pt;border-bottom:.3mm solid #e3e9f6;padding:1.2mm 0"><span style="flex:1;font-weight:700">' + x.l + '</span><span style="font-size:13pt;letter-spacing:.5mm">' + est(x.v) + '</span><b style="width:10mm;text-align:right">' + f1(x.v) + '</b></div>'; }).join('') + '</div></div></div>';
  } });

  var avPos = (D.av || []).map(function (r) { return String(r.positivos || '').trim(); }).filter(function (t) { return t.length > 3; });
  if (avPos.length >= 3) add({ sec: S5, titulo: 'O que os atletas disseram', cor: '#0b2a8f', html: function () {
    var cit = avPos.slice().sort(function (a, b) { return b.length - a.length; }).slice(0, 10);
    return '<div class="rv-blob" style="width:260mm;height:260mm;left:80mm;top:-60mm;opacity:.6"></div><div class="rv-in"><h1 class="rv-h">O que os atletas disseram</h1><p style="width:230mm">Pontos positivos escritos pelos próprios atletas no formulário de avaliação, sem identificação.</p><div style="columns:2;column-gap:10mm;margin-top:5mm">'
      + cit.map(function (t) { return '<p style="break-inside:avoid;margin:0 0 3.5mm;font-size:10pt;line-height:1.45;border-left:1mm solid #f5b800;padding-left:4mm">“' + esc(t.replace(/\s+/g, ' ').slice(0, 300)) + '”</p>'; }).join('') + '</div></div>';
  } });


  /* Resultado por patrocinador (uma página para cada; ?patro=slug gera só a dele) */
  var SP = 'Resultado por patrocinador', AVP = { 'coroa-instituto': ['bebidas_coroa', 'Bebidas da Coroa'], 'express-pizzas-e-lanches': ['pizzaria_express', 'Pizzaria Express'] };
  var exTot = {}, exTel = {}; ((D.pat && D.pat.porPatrocinador) || []).forEach(function (x) { exTot[x.patrocinador] = +x.n; }); ((D.pat && D.pat.telao && D.pat.telao.porPatrocinador) || []).forEach(function (x) { exTel[x.patrocinador] = +x.n; });
  var rankEx = Object.keys(exTot).sort(function (a, b) { return exTot[b] - exTot[a]; });
  var cotas = PARC.filter(function (g) { return g[0] !== 'Realização'; });
  if (D.pat && D.pat.total) {
    add({ tipo: 'div', sec: SP, cor: '#f5b800', cor2: '#0b2a8f', html: function () { return ph('destaque') + '<div class="t">' + SP + '</div><div class="s">O retorno de cada marca na Supercopa 2026</div>'; } });
    var soP = new URLSearchParams(location.search).get('patro');
    if (!soP) {
      var todas = []; cotas.forEach(function (g) { g[2].forEach(function (x) { todas.push({ slug: x[0], nome: x[1], cota: g[0] }); }); });
      var notaAv = function (k) { if (!k || !D.av) return null; var v = D.av.map(function (r) { return r[k]; }).filter(function (y) { return y != null; }); return v.length >= 5 ? { m: v.reduce(function (a, b) { return a + b; }, 0) / v.length, n: v.length } : null; };
      var totTel = ((D.pat.telao && D.pat.telao.total) || 0);
      add({ sec: SP, titulo: 'Exibições por marca', cor: '#0b2a8f', html: function () {
        return arco([210, 110, 170]) + '<div class="rv-in"><h1 class="rv-h">Todas as marcas apareceram, o tempo todo</h1><p style="width:235mm">Em dois dias de jogos, os logos dos ' + todas.length + ' patrocinadores somaram <b>' + N(D.pat.total) + ' exibições</b>: ' + N(totTel) + ' no telão de LED do ginásio e ' + N(D.pat.total - totTel) + ' no app e no site oficiais. A distribuição foi equilibrada: cada marca teve entre ' + N(Math.min.apply(null, todas.map(function (t) { return exTot[t.slug] || 0; }))) + ' e ' + N(Math.max.apply(null, todas.map(function (t) { return exTot[t.slug] || 0; }))) + ' exibições.</p>'
          + '<div class="rv-cols-3" style="margin-top:5mm;gap:4mm">' + [[N(D.pat.total), 'exibições de logos', 'todas as marcas, em 2 dias'], [N(Math.round(D.pat.total / todas.length)), 'exibições por marca', 'média de cada patrocinador'], [N(Math.round(totTel / 18)), 'exibições no telão por hora', 'em ' + 18 + ' horas de jogos na quadra principal']].map(function (k) { return '<div class="rv-kpi"><div class="n">' + k[0] + '</div><div class="l">' + k[1] + '</div><p>' + k[2] + '</p></div>'; }).join('') + '</div>'
          + '<div class="rv-h2" style="margin-top:6mm">Exibições por marca (telão + app e site)</div>' + barrasH(todas.map(function (t) { return { l: t.nome, v: exTot[t.slug] || 0 }; }).sort(function (a, b) { return b.v - a.v; })) + '</div>';
      } });
      for (var pg = 0; pg < todas.length; pg += 8) (function (lote, nPg) {
        add({ sec: SP, titulo: 'Resultado por marca' + (nPg ? ' (' + (nPg + 1) + ')' : ''), cor: '#0b2a8f', html: function () {
          return '<div class="rv-in"><h1 class="rv-h">Resultado por marca' + (nPg ? ' · continuação' : '') + '</h1><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-top:4mm">' + lote.map(function (t) {
            var tot = exTot[t.slug] || 0, tel = exTel[t.slug] || 0, pos = rankEx.indexOf(t.slug) + 1, av = AVP[t.slug], nv = av && notaAv(av[0]);
            var st = ''; if (nv) for (var i = 1; i <= 5; i++) st += '<span style="color:' + (nv.m >= i - .25 ? '#f5b800' : '#d7deee') + '">★</span>';
            return '<div style="background:#fff;border:.4mm solid #dfe6f5;border-radius:4mm;padding:3.5mm;display:flex;flex-direction:column;gap:1.5mm">'
              + '<div style="height:20mm;display:flex;align-items:center;justify-content:center"><img src="' + SITE + 'novo/parceiros/' + t.slug + '.png" alt="" style="max-width:100%;max-height:100%;object-fit:contain"></div>'
              + '<div style="font:800 7pt Barlow;letter-spacing:.1em;text-transform:uppercase;color:#b88a00">' + esc(t.cota.replace(/^Patrocinadores?\s*/, '')) + '</div><div style="font:800 11.5pt/1.05 Barlow Condensed;text-transform:uppercase;color:#0b2a8f;min-height:9mm">' + esc(t.nome) + '</div>'
              + '<div style="font:800 22pt/1 Barlow Condensed;color:#1b52e0">' + N(tot) + '</div><div style="font-size:7.5pt;font-weight:800;text-transform:uppercase;color:#334">exibições · ' + pos + 'º de ' + rankEx.length + '</div>'
              + '<div style="display:flex;justify-content:space-between;font-size:8pt;border-top:.3mm solid #eef2fa;padding-top:1.5mm"><span>Telão de LED</span><b>' + N(tel) + '</b></div><div style="display:flex;justify-content:space-between;font-size:8pt"><span>App e site</span><b>' + N(Math.max(0, tot - tel)) + '</b></div>'
              + (nv ? '<div style="background:#fff8e1;border-radius:2mm;padding:1.5mm 2mm;font-size:8pt;display:flex;align-items:center;gap:2mm"><b style="font:800 14pt Barlow Condensed">' + nv.m.toFixed(1).replace('.', ',') + '</b><span style="font-size:11pt">' + st + '</span></div><div style="font-size:7pt;color:#667">nota dos atletas · ' + nv.n + ' avaliações</div>' : '')
              + '</div>'; }).join('') + '</div><p class="rv-small" style="margin-top:4mm">Cada exibição é 1 vez que o logo apareceu numa tela: telão de LED da quadra principal, app ou site oficiais. Além disso, todas as marcas estiveram ao lado de ' + C(tot.alc) + ' visualizações no Instagram, ' + N(YTV) + ' no YouTube e de ' + V26.pessoas + ' atletas e comissões de ' + V26.estados.length + ' estados.</p></div>';
        } });
      })(todas.slice(pg, pg + 8), pg / 8);
    }
    if (soP) cotas.forEach(function (g) { g[2].forEach(function (x) {
      var slug = x[0], nome = x[1], tot = exTot[slug] || 0, tel = exTel[slug] || 0, out = Math.max(0, tot - tel), pos = rankEx.indexOf(slug) + 1, av = AVP[slug];
      add({ sec: SP, titulo: nome, slug: slug, cor: '#0b2a8f', html: function () {
        var avh = '';
        if (av && D.av && D.av.length) { var v = D.av.map(function (r) { return r[av[0]]; }).filter(function (y) { return y != null; });
          if (v.length >= 5) { var m = v.reduce(function (a, b) { return a + b; }, 0) / v.length, st = ''; for (var i = 1; i <= 5; i++) st += '<span style="color:' + (m >= i - .25 ? '#f5b800' : '#d7deee') + '">★</span>';
            avh = '<div class="rv-kpi" style="margin-top:5mm;background:#fff8e1"><div class="l">Avaliação dos atletas · ' + av[1] + '</div><div style="display:flex;align-items:center;gap:4mm"><div class="n">' + m.toFixed(1).replace('.', ',') + '</div><div style="font-size:22pt;letter-spacing:1mm">' + st + '</div></div><p>' + v.length + ' avaliações no formulário pós-evento, de 1 a 5 estrelas</p></div>'; } }
        return arco([210, 110, 170]) + '<div class="rv-in"><div style="display:grid;grid-template-columns:88mm 1fr;gap:12mm;align-items:start">'
          + '<div><div style="background:#fff;border:.4mm solid #dfe6f5;border-radius:5mm;height:62mm;display:flex;align-items:center;justify-content:center;padding:6mm"><img src="' + SITE + 'novo/parceiros/' + slug + '.png" alt="" style="max-width:100%;max-height:100%;object-fit:contain"></div>'
          + '<div style="margin-top:4mm;font:800 9pt Barlow;letter-spacing:.12em;text-transform:uppercase;color:#f5b800">' + esc(g[0]) + '</div><div class="rv-h2" style="font-size:20pt;line-height:1.05;margin-top:1mm">' + esc(nome) + '</div>' + avh + '</div>'
          + '<div><h1 class="rv-h" style="margin-top:0">Sua marca na Supercopa 2026</h1><p style="margin-top:2mm">Cada exibição conta 1 vez que o logo apareceu numa tela: no telão de LED do ginásio, durante os jogos, ou no celular e no computador do público, no app e no site oficiais.</p>'
          + '<div class="rv-cols-3" style="margin-top:5mm;gap:4mm"><div class="rv-kpi"><div class="n">' + N(tot) + '</div><div class="l">exibições do seu logo</div><p>' + (pos ? pos + 'º entre ' + rankEx.length + ' marcas' : 'em 2 dias de evento') + '</p></div><div class="rv-kpi"><div class="n">' + N(tel) + '</div><div class="l">no telão de LED</div><p>quadra principal, durante os jogos</p></div><div class="rv-kpi"><div class="n">' + N(out) + '</div><div class="l">no app e no site</div><p>na tela de atletas e público</p></div></div>'
          + '<div class="rv-h2" style="margin-top:7mm">Ao lado da sua marca</div><div class="rv-cols-4" style="margin-top:2mm;gap:4mm">' + [[C(tot_alc()), 'visualizações no Instagram'], [N(YTV), 'visualizações no YouTube'], [V26.pessoas, 'atletas e comissões'], [V26.equipes + ' · ' + V26.estados.length, 'equipes · estados']].map(function (k) { return '<div class="rv-kpi" style="padding:4mm"><div class="n" style="font-size:24pt">' + k[0] + '</div><div class="l">' + k[1] + '</div></div>'; }).join('') + '</div>'
          + '<p class="rv-small" style="margin-top:5mm">O maior campeonato de vôlei amador do Espírito Santo: 77% dos atletas apontam a Supercopa como a melhor estrutura do estado.</p></div></div></div>';
      } });
    }); });
  }
  /* Parceiros */
  var S6 = 'Parceiros';
  add({ sec: S6, titulo: 'Quem apoia a Supercopa', cor: '#0b2a8f', html: function () {
    return '<div class="rv-in"><h1 class="rv-h">Quem faz a Supercopa acontecer</h1><p style="width:220mm">Empresas e instituições que acreditam no esporte da Região das Montanhas e tornam o torneio gratuito para as equipes.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm 14mm;margin-top:4mm">' + PARC.map(function (g) { return '<div><div class="rv-h2">' + g[0] + '</div><div class="rv-pl ' + g[1] + '">' + g[2].map(function (x) { return '<img src="' + SITE + 'novo/parceiros/' + x[0] + '.png" alt="' + esc(x[1]) + '">'; }).join('') + '</div></div>'; }).join('') + '</div></div>'; } });

  add({ tipo: 'fim', html: function () { return '<div class="orb" style="width:180mm;height:180mm;left:-50mm;top:-60mm"></div><div class="orb" style="width:120mm;height:120mm;right:-30mm;bottom:-40mm"></div><div style="position:relative"><img src="' + SITE + 'novo/logo-branco.png" alt=""><div class="m">Obrigado a todos<br>que fazem a Supercopa</div><div class="u">supercopaafc.com.br · @supercopaafc</div></div>'; } });

  var soPatro = new URLSearchParams(location.search).get('patro');
  if (soPatro) P = P.filter(function (o) { return o.tipo === 'capa' || o.tipo === 'fim' || o.titulo === 'A maior do Espírito Santo' || o.titulo === 'Avaliação dos atletas' || o.slug === soPatro; });
  /* numeração e índice */
  var corpo = ''; var grupos = []; var cur = null;
  P.forEach(function (o, i) { o.n = i + 1; if (o.tipo === 'div') { cur = { t: o.sec, itens: [], cor: o.cor || '#1b52e0' }; grupos.push(cur); } else if (o.titulo && cur) cur.itens.push([o.titulo, o.n]); });
  grupos.forEach(function (g) { if (g.t === SP && g.itens.length > 4) { var a = g.itens[0][1], b = g.itens[g.itens.length - 1][1]; g.itens = [[g.itens.length + ' marcas · uma página para cada', a + '–' + b]]; } });
  ind.html = function () { return arco([200, 90, 180]) + '<div class="rv-in"><h1 class="rv-h" style="margin-left:30mm">Índice</h1><div class="rv-indice">' + grupos.map(function (g) { return '<div class="g" style="--gc:' + g.cor + '"><b>' + esc(g.t) + '</b>' + g.itens.map(function (x) { return '<div><span>' + esc(x[0]) + '</span><span>' + x[1] + '</span></div>'; }).join('') + '</div>'; }).join('') + '</div></div>'; };
  P.forEach(function (o, i) {
    var tipo = o.tipo || 'std', n = i + 1;
    var crumb = o.sec && tipo !== 'capa' && tipo !== 'fim' ? '<div class="rv-crumb">' + esc(o.sec) + '</div>' : '';
    var num = tipo !== 'capa' && tipo !== 'fim' ? '<div class="rv-num"><i></i>' + n + '</div>' : '';
    corpo += '<section class="rv-page rv-' + tipo + '" style="--c:' + (o.cor || '#1b52e0') + ';--c2:' + (o.cor2 || '#22c3ee') + '">' + crumb + o.html(n) + num + '</section>';
  });
  return corpo;
}

/* ---------- dados ao vivo ---------- */
function carregar() {
  var D = { acc: {} };
  return Promise.all([safe(get('count_acessos_site')), safe(get('count_acessos')), safe(get('count_installs')), safe(get('ranking_quiz')), safe(get('acessos_log')), safe(get('patrocinio_stats')), safe(get('timesPublicos')), safe(get('atletasTodos')), safe(get('statusCadastroEquipes')), safe(get('avaliacao'))]).then(function (r) {
    D.acc = { siteTotal: r[0] && r[0].total, appTotal: r[1] && r[1].total, instal: r[2] && r[2].total, quiz: r[3] && r[3].ranking ? r[3].ranking.length : null };
    var log = (r[4] && r[4].log) || [], m = {}; log.forEach(function (x) { var k = String(x.data).slice(0, 7); m[k] = m[k] || { a: 0, b: 0 }; if (x.plataforma === 'app') m[k].b++; else m[k].a++; });
    var MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    D.meses = Object.keys(m).sort().slice(-8).map(function (k) { return { l: MS[+k.slice(5) - 1] + '/' + k.slice(2, 4), a: m[k].a, b: m[k].b }; });
    D.pat = r[5] && r[5].ok ? r[5] : null;
    var FORA = ['prefeitura-afonso-claudio'], soma = function (l) { return l.reduce(function (t, x) { return t + (+x.n || 0); }, 0); };
    if (D.pat) {
      var pf = (D.pat.porPatrocinador || []).filter(function (x) { return FORA.indexOf(x.patrocinador) >= 0; }).reduce(function (t, x) { return t + (+x.n || 0); }, 0);
      D.pat.porPatrocinador = (D.pat.porPatrocinador || []).filter(function (x) { return FORA.indexOf(x.patrocinador) < 0; }); D.pat.total = soma(D.pat.porPatrocinador);
      if (D.pat.telao) { var tf = (D.pat.telao.porPatrocinador || []).filter(function (x) { return FORA.indexOf(x.patrocinador) >= 0; }); D.pat.telao.porPatrocinador = (D.pat.telao.porPatrocinador || []).filter(function (x) { return FORA.indexOf(x.patrocinador) < 0; }); D.pat.telao.total = soma(D.pat.telao.porPatrocinador); if (tf.length && D.pat.telao.porLocal && D.pat.telao.porLocal['telao-tela'] != null) D.pat.telao.porLocal['telao-tela'] = Math.max(0, D.pat.telao.porLocal['telao-tela'] - soma(tf)); }
      if (pf && D.pat.porPlataforma) { var pl = D.pat.porPlataforma, tot = soma(pl); if (tot > D.pat.total) { var exc = tot - D.pat.total, tl = (D.pat.telao && D.pat.telao.total) || 0, te = pl.filter(function (x) { return x.plataforma === 'telao'; })[0]; if (te) { exc -= Math.max(0, te.n - tl); te.n = tl; } var ap = pl.filter(function (x) { return x.plataforma === 'app'; })[0]; if (ap && exc > 0) ap.n = Math.max(0, ap.n - exc); } }
    }
    D.times = (r[6] && r[6].times) || [];
    D.times.forEach(function (t) { if (/^ct das montanhas$/i.test(t.nome)) t.escudo = 'novo/escudos/ct-das-montanhas.png'; if (/^uni[aã]o v[oô]lei$/i.test(t.nome)) t.escudo = 'novo/escudos/uniao-volei.png'; });
    var at = (r[7] && r[7].atletas) || [], st = (r[8] && r[8].equipes) || [];
    if (st.length) { var na = at.filter(function (a) { return !a.tipo || /^atleta$/i.test(a.tipo); }).length, meta = st.length * 14; D.cad = { atletas: na, meta: meta, pct: Math.round(na / meta * 100) }; }
    D.av = ((r[9] && r[9].respostas) || []).filter(function (x) { return x.perfil !== 'TESTE'; });
    return D;
  });
}

function iniciar() {
  var q = new URLSearchParams(location.search), pdf = q.has('pdf');
  document.body.classList.toggle('pdf', pdf);
  var host = document.getElementById('rv'); host.innerHTML = '<div class="rv-wrap"><p style="color:#fff;text-align:center;padding:40px">Reunindo os números...</p></div>';
  Promise.all([carregar(), safe(get('relatorioFotos'))]).then(function (rr) {
    var D = rr[0], sv = rr[1] && rr[1].slots; if (!sv) { try { sv = JSON.parse(localStorage.getItem('rv_fotos26') || 'null'); } catch (e) { sv = null; } } OV = sv || {};
    host.innerHTML = '<div class="rv-wrap">' + montar(D) + '</div>';
    var go = function () { window.__pronto = true; if (q.get('fotos') === '1' && window.rvFotos && !window.__fotosAberto) { window.__fotosAberto = true; window.rvFotos(); } if (q.get('print') === '1') setTimeout(function () { window.print(); }, 600); };
    var imgs = [].slice.call(document.images).filter(function (i) { return !i.complete; });
    if (!imgs.length) return go();
    var left = imgs.length, fim = function () { if (--left <= 0) go(); };
    imgs.forEach(function (i) { i.addEventListener('load', fim); i.addEventListener('error', fim); });
    setTimeout(go, 9000);
  });
}
window.rvIniciar = iniciar;
document.addEventListener('DOMContentLoaded', iniciar);
})();
