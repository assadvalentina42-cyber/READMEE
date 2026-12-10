/* Hebra · plantilla para salón de estética. Todo el contenido sale de config.js */
(function () {
  'use strict';
  var S = window.SITIO;
  if (!S) return;

  var CLAVE = 'plantilla-hebra:saltado';
  var HTML = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function h(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function T(k, def) { return (S.textos && S.textos[k]) || def || ''; }
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reducido() { return rm.matches; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function tramo(g, a, b) { return clamp((g - a) / (b - a), 0, 1); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeIO(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function guardar(v) { try { if (v) localStorage.setItem(CLAVE, '1'); else localStorage.removeItem(CLAVE); } catch (e) {} }
  function leerGuardado() { try { return localStorage.getItem(CLAVE) === '1'; } catch (e) { return false; } }

  /* ---------- Color ---------- */
  var ctxColor = document.createElement('canvas').getContext('2d');
  function rgb(c) {
    ctxColor.fillStyle = '#000'; ctxColor.fillStyle = c;
    var v = ctxColor.fillStyle, m;
    if (v.charAt(0) === '#') return [parseInt(v.substr(1, 2), 16), parseInt(v.substr(3, 2), 16), parseInt(v.substr(5, 2), 16)];
    m = v.match(/[\d.]+/g) || [139, 106, 130];
    return [+m[0], +m[1], +m[2]];
  }
  function mezcla(c, k) { // k > 0 aclara, k < 0 oscurece
    var t = k > 0 ? 255 : 0, a = Math.abs(k);
    return [Math.round(lerp(c[0], t, a)), Math.round(lerp(c[1], t, a)), Math.round(lerp(c[2], t, a))];
  }

  /* ---------- Formatos ---------- */
  var loc = (S.moneda && S.moneda.locale) || 'es-AR';
  function precio(n) { return (S.moneda.simbolo || '$') + ' ' + new Intl.NumberFormat(loc).format(n); }
  function duracion(min) { var hh = Math.floor(min / 60), m = min % 60; return (hh ? hh + ' h' : '') + (hh && m ? ' ' : '') + (m ? m + ' min' : ''); }
  function linkWa(texto) { return 'https://wa.me/' + S.whatsapp.numero + '?text=' + encodeURIComponent(texto); }
  var ICONO_WA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.2-4A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c.4 2.4 2.600 4.300 5.500 5l1.100-1.200-1.800-1-.8.700c-.9-.4-1.700-1.200-2.100-2.100l.7-.8-1-1.800z"/></svg>';

  $$('[data-t]').forEach(function (e) { e.textContent = T(e.getAttribute('data-t')); });

  /* ---------- Servicio elegido (estado compartido) ---------- */
  var servicios = S.servicios, porId = {};
  servicios.forEach(function (s) { porId[s.id] = s; });
  var estado = { servicio: null };
  var oyentes = [];
  var colorObj = rgb(S.colores.hebra);

  function elegir(id) {
    if (id && !porId[id]) id = null;
    estado.servicio = id;
    var s = id ? porId[id] : null;
    if (s) HTML.style.setProperty('--servicio', s.color); else HTML.style.removeProperty('--servicio');
    colorObj = rgb(s ? s.color : S.colores.hebra);
    if (reducido()) { todasHebras.forEach(function (H) { H.col = colorObj.slice(); if (H.vis) H.pintar(); }); }
    else despertar();
    oyentes.forEach(function (f) { f(id); });
  }

  /* ---------- Hebras: líneas fluidas que toman el color del servicio ---------- */
  var todasHebras = [], raf = 0, ultimo = 0;
  function Hebras(canvas, cfg) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.cfg = cfg;
    this.col = colorObj.slice(); this.t = Math.random() * 10; this.vis = false;
    this.A = cfg.A; this.B = cfg.B; this.llegada = 1; this.d = 1;
    var self = this;
    this.size();
    if (window.ResizeObserver) new ResizeObserver(function () { self.size(); if (self.vis && reducido()) self.pintar(); }).observe(canvas);
    todasHebras.push(this);
  }
  Hebras.prototype.size = function () {
    var r = this.canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    this.d = d; this.w = Math.max(1, Math.round(r.width * d)); this.h = Math.max(1, Math.round(r.height * d));
    this.canvas.width = this.w; this.canvas.height = this.h;
  };
  Hebras.prototype.avanzar = function (dt) {
    this.t += dt / 1000;
    var k = 1 - Math.exp(-dt / 200);
    for (var i = 0; i < 3; i++) this.col[i] += (colorObj[i] - this.col[i]) * k;
  };
  Hebras.prototype.pintar = function () {
    var c = this.cfg, ctx = this.ctx, w = this.w, h = this.h, u = Math.min(w, h) / 100;
    ctx.clearRect(0, 0, w, h);
    if (this.llegada <= .001 || w < 4) return;
    var ax = this.A[0] * w / 100, ay = this.A[1] * h / 100, bx = this.B[0] * w / 100, by = this.B[1] * h / 100;
    var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    var steps = 80;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var i = 0; i < c.n; i++) {
      var off = (i - (c.n - 1) / 2) * c.gap * u, col = mezcla(this.col, ((i % 3) - 1) * .2);
      ctx.strokeStyle = 'rgba(' + Math.round(col[0]) + ',' + Math.round(col[1]) + ',' + Math.round(col[2]) + ',.92)';
      ctx.lineWidth = (1 + ((i * 7) % 3) * .6) * this.d * (c.grosor || 1);
      ctx.beginPath();
      for (var k = 0; k <= steps; k++) {
        var s = k / steps * this.llegada;
        var onda = (Math.sin(s * c.freq * 6.283 + this.t * c.vel + i * .8) + .35 * Math.sin(s * c.freq * 12.566 - this.t * c.vel * 1.3 + i)) * c.amp * u * (.55 + .45 * Math.sin(i * 1.7 + 1));
        var x = ax + dx * s + nx * (off + onda), y = ay + dy * s + ny * (off + onda);
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };
  function bucle(ts) {
    raf = 0;
    var dt = Math.min(64, ts - ultimo) || 16; ultimo = ts;
    var viva = false;
    todasHebras.forEach(function (H) { if (!H.vis) return; viva = true; H.avanzar(dt); H.pintar(); });
    if (viva && !reducido()) raf = requestAnimationFrame(bucle);
  }
  function despertar() { if (!raf && !reducido()) { ultimo = performance.now(); raf = requestAnimationFrame(bucle); } }
  function mostrarHebras(H, v) { H.vis = v; if (v) { if (reducido()) { H.col = colorObj.slice(); H.pintar(); } else despertar(); } }

  var tira = new Hebras($('.hebras--tira'), { n: 7, gap: 7, amp: 11, freq: 1.5, vel: .9, A: [-3, 50], B: [103, 50], grosor: 1.1 });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { mostrarHebras(tira, es[0].isIntersecting); }).observe(tira.canvas);
  else mostrarHebras(tira, true);

  /* ---------- Imágenes ---------- */
  var cache = {}, faltan = {};
  function cargarUrl(src) {
    if (!cache[src]) cache[src] = new Promise(function (res) { var i = new Image(); i.onload = function () { res(true); }; i.onerror = function () { res(false); }; i.src = src; });
    return cache[src];
  }
  function srcDe(d) { return (window.innerWidth < 760 && d.chica) ? d.chica : d.src; }
  function fondo(el, src, reemplazo, clave) {
    cargarUrl(src).then(function (ok) {
      el.style.backgroundImage = 'url("' + (ok ? src : reemplazo) + '")';
      if (!ok && clave) { faltan[clave] = src; pintarNotas(); }
    });
  }
  function pintarNotas() {
    $$('[data-falta]').forEach(function (e) {
      var cl = e.getAttribute('data-falta').split(' ').filter(function (c) { return faltan[c]; });
      e.hidden = !cl.length;
      if (cl.length) e.textContent = T('notaFalta', 'Imagen de reemplazo. Subí') + ' ' + cl.map(function (c) { return faltan[c]; }).join(' y ') + '.';
    });
  }
  function ponerImagen(el, clave) { var d = S.imagenes[clave]; fondo(el, srcDe(d), d.reemplazo, clave); }

  /* ---------- Chips de servicio ---------- */
  var chipsTodos = [];
  var TILDE = '<svg class="chip__tilde" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.500"/></svg>';
  function chipServicio(id, accion) {
    var s = porId[id];
    var b = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, '<span class="chip__punto" aria-hidden="true"></span>' + TILDE + '<span>' + esc(s.nombre) + '</span>');
    b.style.setProperty('--c', s.color);
    b.setAttribute('data-id', id);
    b.addEventListener('click', function () { accion ? accion(id) : elegir(id); });
    chipsTodos.push(b);
    return b;
  }
  oyentes.push(function (id) { chipsTodos.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === id ? 'true' : 'false'); }); });

  /* ---------- Hoja y componente de reserva ---------- */
  var hoja = $('.hoja');
  function abrirReserva() {
    if (hoja.showModal) { if (!hoja.open) { hoja.showModal(); HTML.classList.add('hoja-abierta'); } }
    else $('#reserva').scrollIntoView();
  }
  hoja.addEventListener('close', function () { HTML.classList.remove('hoja-abierta'); });
  hoja.addEventListener('click', function (e) { if (e.target === hoja) hoja.close(); });
  $('.hoja__cerrar').addEventListener('click', function () { hoja.close(); });
  $('.hoja__cab h2').textContent = T('reservar', 'reservar');
  $('.reservar-fijo').addEventListener('click', abrirReserva);

  function diasDisponibles() {
    var ahora = new Date(), out = [], n = S.horarios.ventana || 7, d = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    var hoy = S.horarios.dias[d.getDay()];
    if (hoy) { var p = hoy.cierra.split(':'); if (ahora.getHours() * 60 + ahora.getMinutes() >= (+p[0]) * 60 + (+p[1]) - 60) d.setDate(d.getDate() + 1); }
    else d.setDate(d.getDate() + 1);
    for (var i = 0; i < n; i++) {
      var f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      out.push({ f: f, abierto: !!S.horarios.dias[f.getDay()] });
    }
    return out;
  }
  function limpiar(t) { return t.replace(/[.,]/g, '').replace(/\s+/g, ' ').trim(); }
  function montarReserva(cont) {
    cont.innerHTML = '<div class="reserva"><div class="reserva__paso" data-paso="1"><h3><span class="etq">' + esc(T('paso', 'paso')) + ' 1</span>' + esc(T('paso1', 'servicio')) + '</h3><div class="chips"></div></div>' +
      '<div class="reserva__paso" data-paso="2"><h3><span class="etq">' + esc(T('paso', 'paso')) + ' 2</span>' + esc(T('paso2', 'día')) + '</h3><div class="dias"></div></div>' +
      '<p class="reserva__resumen" aria-live="polite"></p></div>';
    var root = $('.reserva', cont), chips = $('.chips', cont), dias = $('.dias', cont), resumen = $('.reserva__resumen', cont);
    servicios.forEach(function (s) { chips.appendChild(chipServicio(s.id)); });
    var lista = diasDisponibles().map(function (d) {
      var corto = limpiar(d.f.toLocaleDateString(loc, { weekday: 'short' })), mes = limpiar(d.f.toLocaleDateString(loc, { month: 'short' }));
      var largo = limpiar(d.f.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }));
      var e;
      if (d.abierto) {
        e = h('a', { class: 'dia', href: '#', target: '_blank', rel: 'noopener', 'aria-disabled': 'true', 'aria-label': largo }, '<span class="etq">' + esc(corto) + '</span><strong>' + d.f.getDate() + '</strong><span class="etq">' + esc(mes) + '</span>');
        e.addEventListener('click', function (ev) {
          if (!estado.servicio) { ev.preventDefault(); root.classList.add('pide-servicio'); resumen.textContent = T('faltaServicio', 'Elegí primero un servicio.'); var p = $('.chip', chips); if (p) p.focus(); }
        });
      } else {
        e = h('span', { class: 'dia dia--cerrado', 'aria-label': largo + ', cerrado' }, '<span class="etq">' + esc(corto) + '</span><strong>' + d.f.getDate() + '</strong><span class="etq">' + esc(T('cerrado', 'cerrado')) + '</span>');
      }
      dias.appendChild(e);
      return { el: e, largo: largo, abierto: d.abierto };
    });
    function render(id) {
      var s = id ? porId[id] : null;
      root.classList.remove('pide-servicio');
      lista.forEach(function (d) {
        if (!d.abierto) return;
        if (s) { d.el.setAttribute('href', linkWa(S.whatsapp.mensajeReserva.replace('{servicio}', s.nombre).replace('{dia}', d.largo))); d.el.removeAttribute('aria-disabled'); }
        else { d.el.setAttribute('href', '#'); d.el.setAttribute('aria-disabled', 'true'); }
      });
      resumen.innerHTML = s ? '<b>' + esc(s.nombre) + '</b> · ' + esc(T('desde', 'desde')) + ' ' + esc(precio(s.desde)) + ' · ' + esc(duracion(s.duracion)) + '. ' + esc(T('tocaDia', 'Tocá un día y se abre WhatsApp con el mensaje escrito.')) : esc(T('elegiServicio', 'Elegí un servicio para activar los días.'));
    }
    oyentes.push(render);
    render(estado.servicio);
  }
  montarReserva($('.hoja__cuerpo'));
  montarReserva($('.reserva-inline'));

  /* ---------- Antes y después ---------- */
  function azar(sem) { var a = sem; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ilustracion(s, tipo) {
    var r = azar(s.id.length * 977 + (tipo === 'antes' ? 3 : 11)), c = rgb(s.color), p = '', i, x, n = 15;
    var base = tipo === 'antes' ? mezcla([c[0] * .35 + 140 * .65, c[1] * .35 + 135 * .65, c[2] * .35 + 148 * .65], 0) : c;
    for (i = 0; i < n; i++) {
      x = 6 + i * (88 / (n - 1));
      var col = mezcla(base, ((i % 4) - 1.5) * .12);
      var cs = 'rgb(' + col.map(Math.round).join(',') + ')';
      if (tipo === 'antes') {
        var d = 'M' + x + ' -5';
        for (var k = 1; k <= 5; k++) d += ' Q' + (x + (r() - .5) * 26) + ' ' + (k * 26 - 13) + ' ' + (x + (r() - .5) * 14) + ' ' + (k * 26 - 5);
        p += '<path d="' + d + '" fill="none" stroke="' + cs + '" stroke-width="' + (.5 + r() * .9) + '" stroke-opacity=".8" stroke-linecap="round"/>';
      } else {
        var dr = (i - n / 2) * .9;
        var d2 = 'M' + x + ' -5 C' + (x + 14) + ' 38,' + (x - 14) + ' 86,' + (x + dr) + ' 130';
        p += '<path d="' + d2 + '" fill="none" stroke="' + cs + '" stroke-width="3.4" stroke-linecap="round"/><path d="' + d2 + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".7" transform="translate(-.9 0)"/>';
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice"><rect width="100" height="125" fill="#D5CFDC"/>' + p + '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  function antesDespues(s) {
    var ad = h('div', { class: 'ad' }), nota = h('p', { class: 'nota', hidden: '' });
    ad.innerHTML = '<div class="ad__img ad__despues"></div><div class="ad__img ad__antes"></div><span class="ad__linea"></span><span class="ad__perilla"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span>' +
      '<span class="ad__etq ad__etq--a etq">' + esc(T('antes', 'antes')) + '</span><span class="ad__etq ad__etq--d etq">' + esc(T('despues', 'después')) + '</span>' +
      '<span class="ad__ilus etq">' + esc(T('ilustrativa', 'Imagen ilustrativa')) + '</span>' +
      '<input type="range" min="0" max="100" value="50" aria-label="' + esc(T('compararEtq', 'Comparar antes y después de')) + ' ' + esc(s.nombre) + '">';
    var inp = $('input', ad), ilus = $('.ad__ilus', ad);
    inp.addEventListener('input', function () { ad.style.setProperty('--pos', inp.value); });
    var a = $('.ad__antes', ad), d = $('.ad__despues', ad), faltas = [];
    function listo() {
      if (faltas.length) { nota.hidden = false; nota.textContent = T('notaFalta', 'Imagen de reemplazo. Subí') + ' ' + faltas.join(' y ') + '.'; }
      ilus.hidden = (s.ilustrativa === false) && !faltas.length;
    }
    [[a, s.antes, 'antes'], [d, s.despues, 'despues']].forEach(function (p) {
      var fb = ilustracion(s, p[2]);
      if (!p[1]) { p[0].style.backgroundImage = 'url("' + fb + '")'; faltas.push('assets/' + p[2] + '-' + s.id + '.webp'); listo(); return; }
      cargarUrl(p[1]).then(function (ok) { p[0].style.backgroundImage = 'url("' + (ok ? p[1] : fb) + '")'; if (!ok) faltas.push(p[1]); listo(); });
    });
    var w = h('div'); w.appendChild(ad); w.appendChild(nota);
    return w;
  }

  /* ---------- Lista de servicios ---------- */
  var MAS = '<svg class="ico-mas" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><svg class="ico-tilde" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.500"/></svg>';
  var filas = {};
  servicios.forEach(function (s) {
    var li = h('li', { class: 'servicio' });
    li.style.setProperty('--c', s.color);
    li.innerHTML = '<button class="servicio__cab" type="button" aria-expanded="false" aria-controls="p-' + esc(s.id) + '"><span class="servicio__guarda" aria-hidden="true"></span>' +
      '<span><span class="servicio__nombre">' + esc(s.nombre) + '</span><span class="servicio__meta etq">' + esc(T('desde', 'desde')) + ' ' + esc(precio(s.desde)) + ' · ' + esc(duracion(s.duracion)) + '</span></span>' +
      '<span class="servicio__marca" aria-hidden="true">' + MAS + '</span></button>' +
      '<div class="servicio__panel" id="p-' + esc(s.id) + '" role="region" aria-label="' + esc(s.nombre) + '" inert><div><div class="servicio__interior"></div></div></div>';
    var cab = $('.servicio__cab', li), panel = $('.servicio__panel', li), hecho = false;
    cab.addEventListener('click', function () { elegir(estado.servicio === s.id ? null : s.id); });
    filas[s.id] = { li: li, cab: cab, panel: panel, abrir: function (on) {
      li.classList.toggle('es-elegido', on); cab.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
      if (on && !hecho) {
        hecho = true;
        var int = $('.servicio__interior', li);
        int.appendChild(antesDespues(s));
        var d = h('div', null, '<p>' + esc(s.texto) + '</p><p class="etq" style="margin-top:.7rem">' + esc(T('desde', 'desde')) + ' ' + esc(precio(s.desde)) + ' · ' + esc(duracion(s.duracion)) + '</p>');
        var b = h('button', { class: 'boton', type: 'button', style: 'margin-top:1.1rem' }, esc(T('reservarServicio', 'Reservar')) + ' ' + esc(s.nombre));
        b.addEventListener('click', abrirReserva);
        d.appendChild(b); int.appendChild(d);
      }
    } };
    $('.servicios').appendChild(li);
  });
  oyentes.push(function (id) { servicios.forEach(function (s) { filas[s.id].abrir(s.id === id); }); });
  function abrirServicio(id) {
    elegir(id);
    var f = filas[id]; if (!f) return;
    setTimeout(function () { f.li.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block: 'start' }); }, 60);
  }

  /* ---------- Estilistas ---------- */
  S.estilistas.forEach(function (e) {
    var a = h('article', { class: 'estilista' });
    var primero = porId[e.servicios[0]];
    a.innerHTML = '<div class="estilista__foto" role="img" aria-label="' + esc(T('fotoDe', 'Foto de ejemplo de')) + ' ' + esc(e.nombre) + '"><span class="estilista__guarda" aria-hidden="true"></span></div><div><h3>' + esc(e.nombre) + '</h3><p class="rol">' + esc(e.rol) + '</p><p class="texto">' + esc(e.texto) + '</p><p class="dias-txt etq">' + esc(T('atiende', 'atiende')) + ' ' + esc(e.dias) + '</p><div class="chips"></div></div>';
    var foto = $('.estilista__foto', a);
    if (primero) foto.style.setProperty('--c', primero.color);
    fondo(foto, e.foto || S.imagenes.estilista.reemplazo, S.imagenes.estilista.reemplazo);
    e.servicios.forEach(function (id) { if (porId[id]) $('.chips', a).appendChild(chipServicio(id, abrirServicio)); });
    $('.estilistas').appendChild(a);
  });
  /* En estilistas los chips llevan al servicio: no muestran estado de selección propio */

  /* ---------- Cierre ---------- */
  (function () {
    var c = $('.cierre'), filasH = '';
    Object.keys(S.horarios.dias).sort(function (a, b) { return ((+a + 6) % 7) - ((+b + 6) % 7); }).forEach(function (k) {
      var d = S.horarios.dias[k], nombre = new Date(2024, 0, 7 + (+k)).toLocaleDateString(loc, { weekday: 'long' });
      filasH += '<dt>' + esc(nombre) + '</dt><dd>' + esc(d.abre) + ' – ' + esc(d.cierra) + '</dd>';
    });
    c.innerHTML = '<div class="cierre__col"><p class="direccion">' + esc(S.contacto.direccion) + '</p><p class="nota">' + esc(S.contacto.nota) + '</p></div>' +
      '<div class="cierre__col"><dl>' + filasH + '</dl><a class="boton boton--claro" target="_blank" rel="noopener" href="' + esc(linkWa(S.whatsapp.mensajeGeneral)) + '">' + ICONO_WA + '<span>' + esc(T('escribinos', 'Escribinos por WhatsApp')) + '</span></a></div>';
  })();

  /* ---------- Recorrido por scroll ---------- */
  var seccion = $('#recorrido'), pista = $('.recorrido__pista'), estatico = $('.recorrido__estatico'), marco = $('[data-marco]');
  var L = { entrada: $('.capa--entrada', marco), apagados: $('.capa--apagados', marco), sillon: $('.capa--sillon', marco), productos: $('.capa--productos', marco) };
  var imgs = S.imagenes, escenas = S.recorrido.escenas;
  var CLAVES = { entrada: ['entrada'], espejos: ['apagados', 'encendidos'], sillon: ['sillon'], productos: ['productos'] };
  var E = [0, .2, .45, .7, 1], OBJ = [.012, .405, .6, .985];

  function brillo(z) {
    function g(cx, cy, rx, ry, a) { return 'radial-gradient(ellipse ' + rx + '% ' + ry + '% at ' + cx + '% ' + cy + '%, rgba(255,240,200,' + a + ') 0%, rgba(255,230,176,' + (a * .4) + ') 50%, rgba(255,226,170,0) 100%)'; }
    var cy = z.y + z.h * .6;
    return [g(z.x + z.w * .12, cy, z.w * .3, z.h * .5, .8), g(z.x + z.w * .88, cy, z.w * .3, z.h * .5, .8), g(z.x + z.w / 2, z.y + z.h * .5, z.w * .5, z.h * .55, .18)].join(',');
  }
  L.enc = S.espejos.map(function (z) {
    var d = h('div', { class: 'capa capa--encendidos' });
    d.style.clipPath = 'inset(' + z.y + '% ' + (100 - z.x - z.w) + '% ' + (100 - z.y - z.h) + '% ' + z.x + '% round 1.2%)';
    d.style.opacity = 0;
    marco.insertBefore(d, L.sillon);
    if (S.espejosBrillo) { d.style.clipPath = 'none'; d.style.backgroundImage = brillo(z); d.style.mixBlendMode = 'screen'; }
    else ponerImagen(d, 'encendidos');
    return d;
  });
  ponerImagen(L.entrada, 'entrada'); ponerImagen(L.apagados, 'apagados'); ponerImagen(L.sillon, 'sillon'); ponerImagen(L.productos, 'productos');
  L.entrada.style.transformOrigin = imgs.entrada.foco.x + '% ' + imgs.entrada.foco.y + '%';
  L.sillon.style.transformOrigin = imgs.sillon.foco.x + '% ' + imgs.sillon.foco.y + '%';
  var pv = $('.pliegue--v', marco), ph = $('.pliegue--h', marco);

  var hebrasMarco = new Hebras($('.hebras--marco', marco), { n: 6, gap: 3.4, amp: 4.2, freq: 1.0, vel: .8, grosor: 1.7, A: [104, 47], B: [50, 54] });
  var G2 = { A: [104, 47], B: [50, 54] }, G3 = { A: [104, 26], B: [-4, 82] };

  function rectPuerta(z) {
    var P = imgs.entrada.puerta, f = imgs.entrada.foco;
    function tx(x) { return f.x + (x - f.x) * z; } function ty(y) { return f.y + (y - f.y) * z; }
    return { x0: tx(P.x), y0: ty(P.y), x1: tx(P.x + P.w), y1: ty(P.y + P.h) };
  }

  function pintar(g) {
    var D = imgs.entrada;
    var a = tramo(g, E[0], E[1]), b = tramo(g, E[1], E[2]), c = tramo(g, E[2], E[3]), d = tramo(g, E[3], E[4]);
    /* Entrada: acercamiento y puerta que se abre hacia los espejos */
    var z = 1 + (D.zoom - 1) * easeIO(tramo(a, 0, .75));
    L.entrada.style.transform = 'scale(' + z + ')';
    var t = easeIO(tramo(a, .6, 1));
    var r = rectPuerta(z), cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
    var sc = (1 + .2 * (1 - t)) * (1 + .04 * b);
    var orig = t < 1 ? cx + '% ' + cy + '%' : '50% 50%';
    L.entrada.style.visibility = t >= 1 ? 'hidden' : 'visible';
    L.apagados.style.visibility = t > 0 ? 'visible' : 'hidden';
    if (t > 0) {
      var lx0 = cx - (cx - r.x0) / sc, lx1 = cx + (r.x1 - cx) / sc, ly0 = cy - (cy - r.y0) / sc, ly1 = cy + (r.y1 - cy) / sc;
      L.apagados.style.clipPath = t >= 1 ? 'none' : 'inset(' + Math.max(0, ly0 * (1 - t)) + '% ' + Math.max(0, (100 - lx1) * (1 - t)) + '% ' + Math.max(0, (100 - ly1) * (1 - t)) + '% ' + Math.max(0, lx0 * (1 - t)) + '%)';
      L.apagados.style.transformOrigin = orig; L.apagados.style.transform = 'scale(' + sc + ')';
    }
    /* Espejos: se encienden de a uno */
    L.enc.forEach(function (el, i) {
      var tz = easeOut(tramo(b, .08 + .22 * i, .3 + .22 * i));
      el.style.opacity = tz; el.style.visibility = (tz > 0 && t >= 1) ? 'visible' : 'hidden';
      el.style.transformOrigin = orig; el.style.transform = 'scale(' + sc + ')';
    });
    /* Sillón: entra doblando el paño desde abajo */
    var f1 = easeIO(tramo(b, .82, 1));
    L.sillon.style.visibility = (f1 > 0 || g >= E[2]) ? 'visible' : 'hidden';
    L.sillon.style.clipPath = f1 >= 1 ? 'none' : 'inset(' + (1 - f1) * 100 + '% 0 0 0)';
    L.sillon.style.transform = 'scale(' + (1 + (imgs.sillon.zoom - 1) * easeIO(c)) + ')';
    pv.style.top = (1 - f1) * 100 + '%'; pv.style.opacity = (f1 > 0 && f1 < 1) ? Math.sin(Math.PI * f1) : 0;
    /* Productos: entra doblando el paño desde la derecha */
    var f2 = easeIO(tramo(c, .82, 1));
    L.productos.style.visibility = (f2 > 0 || g >= E[3]) ? 'visible' : 'hidden';
    L.productos.style.clipPath = f2 >= 1 ? 'none' : 'inset(0 0 0 ' + (1 - f2) * 100 + '%)';
    L.productos.style.transform = 'scale(' + (1.06 - .06 * easeOut(d)) + ')';
    ph.style.left = (1 - f2) * 100 + '%'; ph.style.opacity = (f2 > 0 && f2 < 1) ? Math.sin(Math.PI * f2) : 0;
    /* Hebras: entran por el borde derecho y cruzan en diagonal */
    var hc = tramo(g, E[2] - .02, E[2] + .05), u = easeIO(tramo(c, .8, 1));
    var base = .55 * easeIO(tramo(c, .05, .7));
    hebrasMarco.llegada = base + (1 - base) * u;
    hebrasMarco.A = [lerp(G2.A[0], G3.A[0], u), lerp(G2.A[1], G3.A[1], u)];
    hebrasMarco.B = [lerp(G2.B[0], G3.B[0], u), lerp(G2.B[1], G3.B[1], u)];
    hebrasMarco.canvas.style.opacity = hc;
    if (!reducido()) mostrarHebras(hebrasMarco, hc > 0 && tourActivo);
    mostrar(g < E[1] ? 0 : g < E[2] ? 1 : g < E[3] ? 2 : 3);
  }

  /* Leyendas y navegación de escenas */
  var leyendas = $('.leyendas'), navEsc = $('.escenas'), activa = -1, leyEls = [], navEls = [];
  escenas.forEach(function (e, i) {
    var d = h('div', { class: 'leyenda', 'data-i': i }), cl = (CLAVES[e.id] || []).join(' ');
    if (i === 0) d.innerHTML = '<h1 class="marca__nombre">' + esc(S.marca.nombre) + '</h1><p>' + esc(S.marca.bajada) + '</p><p class="etq" style="margin-top:.4rem">' + esc(e.texto) + '</p>';
    else d.innerHTML = '<h2>' + esc(e.titulo) + '</h2><p>' + esc(e.texto) + '</p>';
    d.appendChild(h('p', { class: 'nota-imagen', 'data-falta': cl, hidden: '' }));
    if (i === escenas.length - 1) d.appendChild(extraFinal());
    leyendas.appendChild(d); leyEls.push(d);
    var bt = h('button', { type: 'button', 'aria-label': e.corto }, '<span>' + esc(e.corto) + '</span>');
    bt.addEventListener('click', function () { irA(OBJ[i]); });
    navEsc.appendChild(bt); navEls.push(bt);
  });
  function extraFinal() {
    var w = h('div', { class: 'leyenda__chips' });
    (S.recorrido.destacados || []).forEach(function (id) { if (porId[id]) w.appendChild(chipServicio(id)); });
    var b = h('button', { class: 'boton boton--claro', type: 'button' }, esc(T('elegirDia', 'Elegir día')));
    b.addEventListener('click', abrirReserva);
    w.appendChild(b);
    return w;
  }
  function mostrar(i) {
    if (i === activa) return;
    activa = i;
    leyEls.forEach(function (e, k) { e.classList.toggle('es-activa', k === i); if (k === i) e.removeAttribute('inert'); else e.setAttribute('inert', ''); });
    navEls.forEach(function (e, k) { e.classList.toggle('es-activa', k === i); if (k === i) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
  }
  function irA(g) {
    var r = pista.getBoundingClientRect(), span = r.height - window.innerHeight;
    window.scrollTo({ top: r.top + window.pageYOffset + g * span, behavior: reducido() ? 'auto' : 'smooth' });
  }

  /* Bucle con inercia */
  var tourActivo = false, enPantalla = true, actual = 0, objetivo = 0, ult = 0, rafTour = 0;
  function leerG() { var r = pista.getBoundingClientRect(), span = r.height - window.innerHeight; return span > 0 ? clamp(-r.top / span, 0, 1) : 0; }
  function paso(ts) {
    rafTour = 0;
    if (!tourActivo) return;
    var dt = Math.min(64, ts - ult) || 16; ult = ts;
    objetivo = leerG();
    actual += (objetivo - actual) * (1 - Math.exp(-dt / 110));
    if (Math.abs(objetivo - actual) < .0002) actual = objetivo;
    pintar(actual);
    if (enPantalla) rafTour = requestAnimationFrame(paso);
  }
  function arrancarTour() { if (tourActivo && enPantalla && !rafTour) { ult = performance.now(); rafTour = requestAnimationFrame(paso); } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { enPantalla = es[0].isIntersecting; if (enPantalla) arrancarTour(); else mostrarHebras(hebrasMarco, false); }, { rootMargin: '10% 0px' }).observe(pista);
  window.addEventListener('scroll', arrancarTour, { passive: true });
  window.addEventListener('resize', function () { todasHebras.forEach(function (H) { H.size(); }); arrancarTour(); });

  /* Modo quieto: reducir movimiento o recorrido salteado */
  var estaticoArmado = false;
  function armarEstatico() {
    if (estaticoArmado) { return; } estaticoArmado = true;
    var cab = h('div', { class: 'estatico__cab' }), bt = h('button', { class: 'boton boton--claro', type: 'button' }, esc(T('verRecorrido', 'Ver el recorrido animado')));
    bt.addEventListener('click', function () { guardar(false); activarQuieto(false); window.scrollTo({ top: seccion.getBoundingClientRect().top + window.pageYOffset, behavior: 'auto' }); });
    cab.appendChild(bt);
    if (reducido()) bt.hidden = true;
    estatico.appendChild(cab);
    estatico._boton = bt;
    escenas.forEach(function (e, i) {
      var f = h('div', { class: 'estatico__escena' }), m = h('div', { class: 'estatico__marco', role: 'img', 'aria-label': e.corto }), tx = h('div');
      var brillo = S.espejosBrillo && e.imagen === 'encendidos';
      ponerImagen(m, brillo ? 'apagados' : e.imagen);
      if (brillo) { m.style.position = 'relative'; S.espejos.forEach(function (z) { var g = h('div'); g.style.cssText = 'position:absolute;inset:0;mix-blend-mode:screen;background-image:' + brillo(z); m.appendChild(g); }); }
      if (i === 0) tx.innerHTML = '<h1 class="marca__nombre">' + esc(S.marca.nombre) + '</h1><p>' + esc(S.marca.bajada) + '</p><p class="etq" style="margin-top:.4rem">' + esc(e.texto) + '</p>';
      else tx.innerHTML = '<h2>' + esc(e.titulo) + '</h2><p>' + esc(e.texto) + '</p>';
      tx.appendChild(h('p', { class: 'nota-imagen', 'data-falta': (CLAVES[e.id] || []).join(' '), hidden: '' }));
      if (i === escenas.length - 1) tx.appendChild(extraFinal());
      f.appendChild(m); f.appendChild(tx); estatico.appendChild(f);
    });
    pintarNotas();
  }
  function activarQuieto(on) {
    HTML.classList.toggle('recorrido-quieto', on);
    estatico.hidden = !on;
    tourActivo = !on;
    if (on) { armarEstatico(); mostrarHebras(hebrasMarco, false); if (estatico._boton) estatico._boton.hidden = reducido(); }
    else { hebrasMarco.size(); actual = objetivo = leerG(); arrancarTour(); }
  }
  $('[data-saltear]').textContent = T('saltear', 'Saltear recorrido');
  $('[data-saltear]').addEventListener('click', function () {
    guardar(true); activarQuieto(true);
    $('#servicios').scrollIntoView({ behavior: 'auto' });
  });
  rm.addEventListener && rm.addEventListener('change', function () { activarQuieto(reducido() || leerGuardado()); });

  elegir(null);
  mostrar(0);
  pintar(0);
  activarQuieto(reducido() || leerGuardado());
  pintarNotas();

  /* Calibración: abrí la página con ?calibrar para ver las zonas de los espejos y la puerta */
  if (/[?&]calibrar/.test(location.search)) {
    var cal = h('div', { style: 'position:absolute;inset:0;pointer-events:none;z-index:4' });
    function caja(z, col) { return '<div style="position:absolute;left:' + z.x + '%;top:' + z.y + '%;width:' + z.w + '%;height:' + z.h + '%;outline:2px dashed ' + col + '"></div>'; }
    cal.innerHTML = S.espejos.map(function (z) { return caja(z, '#ffcf3f'); }).join('') + caja(imgs.entrada.puerta, '#3fd0ff');
    marco.appendChild(cal);
  }
})();
