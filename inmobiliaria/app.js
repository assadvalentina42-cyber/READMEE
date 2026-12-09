/* Alero · lógica de la plantilla. No hace falta editar este archivo: todo sale de config.js. */
(function () {
  'use strict';
  var S = window.SITIO;
  if (!S) { document.body.insertAdjacentHTML('afterbegin', '<p style="padding:1rem">Falta config.js</p>'); return; }

  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var T = S.textos;
  var E = S.edificio;
  var CLAVE = 'plantilla-' + (S.marca.nombre || 'sitio').toLowerCase().replace(/[^a-z0-9]+/g, '-') + ':';
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
  var calibrar = /[?&]calibrar\b/.test(location.search);

  /* ---------- utilidades ---------- */
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) { if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]); }
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sinTildes(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var fmt = new Intl.NumberFormat(S.moneda.formato || 'es-AR', { maximumFractionDigits: 0 });
  function precio(n) { return S.moneda.simbolo + ' ' + fmt.format(n); }
  function leer(k, def) { try { var v = localStorage.getItem(CLAVE + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } }
  function guardar(k, v) { try { localStorage.setItem(CLAVE + k, JSON.stringify(v)); } catch (e) { /* modo privado */ } }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function tramo(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function suave(t) { return 1 - Math.pow(1 - t, 3); }
  var ICONO_CORAZON = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path class="corazon" d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>';
  var ICONO_WA = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1.1-3.6A8 8 0 1 1 8.4 18.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 8.6c.3 2.6 2.2 4.6 4.9 5.3l1.2-1.2 1.6.8-.4 1.7c-3.8.3-7.6-3.5-7.4-7.4l1.7-.4.8 1.6z" fill="currentColor"/></svg>';
  var ICONO_X = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8"/></svg>';

  /* ---------- datos ---------- */
  var ESTADOS = { disponible: 'Disponible', reservado: 'Reservado', vendido: 'Vendido' };
  var LUGARES = { escuela: 'escuelas', plaza: 'plazas', transporte: 'transporte' };
  function centro(l) { return l.w ? { x: l.x + l.w / 2, y: l.y + l.h / 2 } : l; }
  function distancias(x, y) {
    var d = {};
    S.mapa.lugares.forEach(function (l) {
      var c = centro(l), v = Math.hypot(c.x - x, c.y - y);
      if (d[l.tipo] === undefined || v < d[l.tipo].d) d[l.tipo] = { d: v, nombre: l.nombre };
    });
    return d;
  }
  var items = [];
  S.unidades.forEach(function (u) {
    items.push({
      id: 'u-' + u.piso + u.unidad, edificio: true, tipo: 'departamento', piso: u.piso, unidad: u.unidad,
      nombre: S.marca.edificio + ' · ' + u.piso + '.º ' + u.unidad, corto: u.piso + '.º ' + u.unidad,
      x: E.ubicacion.x, y: E.ubicacion.y, ambientes: u.ambientes, dormitorios: u.dormitorios, m2: u.m2,
      precio: u.precio, estado: u.estado, extras: u.extras || [], orientacion: u.orientacion
    });
  });
  S.propiedades.forEach(function (p) {
    items.push({
      id: 'p-' + p.id, edificio: false, tipo: p.tipo, nombre: p.nombre, corto: p.nombre,
      x: p.x, y: p.y, ambientes: p.ambientes, dormitorios: p.dormitorios, m2: p.m2,
      precio: p.precio, estado: p.estado, extras: p.extras || []
    });
  });
  items.forEach(function (it) { it.cerca = distancias(it.x, it.y); });
  var porId = {}; items.forEach(function (it) { porId[it.id] = it; });

  /* ---------- estado ---------- */
  var FILTROS_BASE = { alcance: 'todas', dorm: 0, precioMax: 0, disponibles: false, favoritos: false, q: '', texto: {} };
  var estado = {
    filtros: Object.assign({}, FILTROS_BASE, leer('filtros', {})),
    favoritos: leer('favoritos', []),
    sel: null
  };
  estado.filtros.texto = estado.filtros.texto || {};

  /* ---------- textos fijos ---------- */
  document.title = S.marca.tituloPestana || document.title;
  $$('[data-texto]').forEach(function (n) { n.textContent = T[n.getAttribute('data-texto')] || ''; });
  $('#busqueda').placeholder = 'Ej.: ' + T.buscadorEjemplo;

  /* ---------- imágenes con reemplazo ---------- */
  function imagen(clave) {
    var cfg = S.imagenes[clave];
    var img = el('img', { alt: cfg.alt, decoding: 'async', loading: clave === 'aerea' ? 'eager' : 'lazy', sizes: '(min-width: 900px) 50vw, 100vw' });
    if (cfg.chica) img.srcset = cfg.chica + ' 1200w, ' + cfg.src + ' 2000w';
    img.src = cfg.src;
    img.addEventListener('error', function fallo() {
      img.removeEventListener('error', fallo);
      img.removeAttribute('srcset');
      img.src = cfg.reemplazo;
      img.dataset.reemplazo = '1';
      $$('[data-nota="' + clave + '"]').forEach(function (n) { n.textContent = 'Dibujo de reemplazo: subí ' + cfg.src; n.classList.add('cota'); });
    });
    return img;
  }
  $$('[data-nota]').forEach(function (n) { n.textContent = T.imagenIlustrativa; n.classList.add('cota'); });

  /* ---------- líneas de plano (coordenadas: % de una imagen 4:5 → viewBox 100 × 125) ---------- */
  var Y = 1.25;
  function svgCapa(clase) { return svg('svg', { viewBox: '0 0 100 125', preserveAspectRatio: 'none', 'aria-hidden': 'true', class: clase || '' }); }
  function trazo(parent, d, fino) {
    var g = svg('g', {}, parent);
    svg('path', { d: d, class: 'plano-halo', pathLength: 1 }, g);
    svg('path', { d: d, class: 'plano' + (fino ? ' plano--fino' : ''), pathLength: 1 }, g);
    return g;
  }
  function dibujar(g, t) { $$('path', g).forEach(function (p) { p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = String(1 - t); }); }
  function rect(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z'; }

  function planoAereo(s) {
    var L = S.lote, x = L.x, y = L.y * Y, w = L.w, h = L.h * Y, i = Math.min(w, h) * 0.14;
    var g = svg('g', { class: 'plano-lote' }, s);
    var lote = trazo(g, rect(x, y, w, h));
    var planta = trazo(g, rect(x + i, y + i, w - 2 * i, h - 2 * i), true);
    var cy = y - 3.2;
    var cota = trazo(g, 'M' + x + ' ' + cy + 'H' + (x + w) + 'M' + (x - .9) + ' ' + (cy + .9) + 'l1.8 -1.8M' + (x + w - .9) + ' ' + (cy + .9) + 'l1.8 -1.8M' + x + ' ' + (cy - 1) + 'v' + (y - cy + 1) + 'M' + (x + w) + ' ' + (cy - 1) + 'v' + (y - cy + 1), true);
    return { g: g, lote: lote, planta: planta, cota: cota, base: y + h };
  }

  function pisosY() {
    var ys = [], paso = (E.abajo - E.arriba) / E.pisos;
    for (var i = 0; i <= E.pisos; i++) ys.push(E.abajo - i * paso);
    return { ys: ys, paso: paso };
  }
  function cortesX() { return [E.izquierda].concat(E.cortes || [], [E.derecha]); }

  function planoFachada(s) {
    var g = svg('g', {}, s), P = pisosY(), xs = cortesX();
    var lineas = P.ys.map(function (yy) { return trazo(g, 'M' + (E.izquierda - 2) + ' 0H' + (E.derecha + 2)); });
    var pb = trazo(g, 'M' + (E.izquierda - 2) + ' ' + (E.plantaBaja * Y) + 'H' + (E.derecha + 2));
    var verticales = xs.map(function (x) { return trazo(g, 'M' + x + ' ' + (E.abajo * Y) + 'V' + (E.arriba * Y), true); });
    var luces = svg('g', {}, s);
    var ventanas = [];
    S.unidades.forEach(function (u) {
      var col = E.columnas.indexOf(u.unidad); if (col < 0) return;
      var x0 = xs[col], x1 = xs[col + 1];
      var y1 = P.ys[u.piso - 1], y0 = P.ys[u.piso];
      var r = svg('rect', { x: x0 + 2, y: (y0 + P.paso * .14) * Y, width: x1 - x0 - 4, height: P.paso * .62 * Y, class: 'ventana-luz', opacity: 0 }, luces);
      ventanas.push({ r: r, on: u.estado === 'disponible' });
    });
    return { lineas: lineas, ys: P.ys, pb: pb, verticales: verticales, ventanas: ventanas };
  }

  function grillaCalibrar(s) {
    var g = svg('g', { class: 'calibrar-grilla' }, s);
    for (var i = 0; i <= 10; i++) {
      svg('line', { x1: i * 10, y1: 0, x2: i * 10, y2: 125 }, g);
      svg('line', { x1: 0, y1: i * 12.5, x2: 100, y2: i * 12.5 }, g);
      var t1 = svg('text', { x: i * 10 + .5, y: 3 }, g); t1.textContent = i * 10;
      var t2 = svg('text', { x: .5, y: i * 12.5 - .6 }, g); t2.textContent = i * 10;
    }
  }

  /* ---------- ambientes del departamento ---------- */
  var D = S.departamento || { ambientes: [] };
  var AMB = D.ambientes.filter(function (a) { return a.foto; });
  function centroPaso(a) { return a.paso ? { x: a.paso.x + a.paso.w / 2, y: a.paso.y + a.paso.h / 2 } : (a.foco || { x: 50, y: 50 }); }
  AMB.forEach(function (a, i) {
    var img = { src: a.foto, chica: null, reemplazo: 'assets/reemplazo-interior.svg', alt: a.nombre + ' del departamento', foco: centroPaso(a), zoom: 1 };
    if (i === 0) S.imagenes.interior = img; else S.imagenes['amb-' + a.id] = img;
  });
  if (!S.imagenes.interior) S.imagenes.interior = { src: 'assets/interior.webp', reemplazo: 'assets/reemplazo-interior.svg', alt: 'Interior', foco: { x: 50, y: 50 }, zoom: 1 };
  var claveAmb = function (i) { return i === 0 ? 'interior' : 'amb-' + AMB[i].id; };

  /* Plano chico del departamento (grilla 100 × 68) */
  function planoDepto(alElegir) {
    var s = svg('svg', { viewBox: '-1 -1 102 70', class: 'plano-depto', role: 'group', 'aria-label': 'Plano del departamento' });
    var d = svg('defs', {}, s);
    var pt = svg('pattern', { id: 'pd-puntos-' + Math.random().toString(36).slice(2, 7), width: 2.4, height: 2.4, patternUnits: 'userSpaceOnUse' }, d);
    svg('circle', { cx: 1.2, cy: 1.2, r: .35, class: 'pd-punto' }, pt);
    var zonasP = {};
    D.ambientes.forEach(function (a) {
      var r = a.plano; if (!r) return;
      var idx = AMB.indexOf(a), tiene = idx >= 0;
      var g = svg('g', { class: 'pd-amb' + (tiene ? ' pd-amb--foto' : ' pd-amb--sin'), 'data-amb': a.id }, s);
      if (tiene) { g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Ir a ' + a.nombre); }
      else g.setAttribute('aria-label', a.nombre + ', ' + D.sinFoto);
      svg('rect', { x: r.x, y: r.y, width: r.w, height: r.h, class: 'pd-fondo', fill: tiene ? '' : 'url(#' + pt.id + ')' }, g);
      svg('rect', { x: r.x, y: r.y, width: r.w, height: r.h, class: 'pd-linea' }, g);
      var t = svg('text', { x: r.x + r.w / 2, y: r.y + r.h / 2 + (tiene ? 1.4 : 0), class: 'pd-nombre' }, g); t.textContent = a.nombre;
      if (!tiene) { var t2 = svg('text', { x: r.x + r.w / 2, y: r.y + r.h / 2 + 4.6, class: 'pd-nombre pd-sin' }, g); t2.textContent = D.sinFoto; }
      if (tiene && alElegir) {
        g.addEventListener('click', function () { alElegir(idx); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); alElegir(idx); } });
      }
      zonasP[a.id] = g;
    });
    return { svg: s, zonas: zonasP };
  }

  /* ---------- recorrido ---------- */
  var rec = $('#recorrido');
  var capas = {};
  $$('.marco[data-marco="recorrido"] .capa', rec).forEach(function (c) { capas[c.dataset.imagen] = c; c.appendChild(imagen(c.dataset.imagen)); });
  var sAerea = svgCapa(); capas.aerea.appendChild(sAerea);
  var pa = planoAereo(sAerea);
  var sFach = svgCapa(); capas.fachada.appendChild(sFach);
  var pf = planoFachada(sFach);
  if (calibrar) { grillaCalibrar(sAerea); grillaCalibrar(sFach); }
  ['aerea', 'interior'].forEach(function (k) { var f = S.imagenes[k].foco; capas[k].style.transformOrigin = f.x + '% ' + f.y + '%'; });
  var capasAmb = [capas.interior];
  AMB.forEach(function (a, i) {
    if (!i) return;
    var c = el('div', { class: 'capa capa--ambiente', 'data-imagen': claveAmb(i) });
    c.appendChild(imagen(claveAmb(i)));
    var f = centroPaso(a); c.style.transformOrigin = f.x + '% ' + f.y + '%';
    capas.interior.parentNode.appendChild(c);
    capasAmb.push(c);
  });
  var K = capasAmb.length - 1;
  var LARGO_AFUERA = 4.2, LARGO_AMB = 1.1, COLA = .6;
  var largoAdentro = K > 0 ? (K + COLA) * LARGO_AMB : 0;
  var F = LARGO_AFUERA / (LARGO_AFUERA + largoAdentro);

  var CORTES = [0, .1, .33, .58, .8];
  var leyendas = $('.leyendas', rec);
  T.escenas.forEach(function (e, i) {
    var div = el('div', { class: 'leyenda', 'data-i': i });
    if (i === 0) {
      div.innerHTML = '<h1 class="marca__nombre">' + esc(S.marca.nombre) + '<span class="marca__bajada cota">' + esc(S.marca.bajada) + '</span></h1>' +
        '<p>' + esc(e.texto) + '</p><span class="pista-baja cota"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v9M2 6.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>' + esc(T.bajaParaRecorrer) + '</span>';
    } else {
      div.innerHTML = '<h2 class="titulo-elevacion">' + esc(e.titulo) + '</h2><p>' + esc(e.texto) + '</p>' +
        (i === 1 ? '<p class="nota-imagen" data-nota="aerea"></p>' : i === 4 ? '<p class="nota-imagen" data-nota="interior"></p>' : '');
    }
    leyendas.appendChild(div);
  });
  $$('.nota-imagen[data-nota]', leyendas).forEach(function (n) { n.textContent = T.imagenIlustrativa; n.classList.add('cota'); });

  var cota = $('.cota-progreso', rec);
  var lleno = el('span', { class: 'cota-progreso__lleno' }); cota.appendChild(lleno);
  var pista = $('.recorrido__pista', rec);
  pista.style.height = ((LARGO_AFUERA + largoAdentro + 1) * 100) + 'svh';
  T.escenas.forEach(function (e, i) {
    var b = el('button', { type: 'button', 'aria-label': 'Escena ' + (i + 1) + ': ' + (e.titulo || S.marca.nombre) });
    b.style.left = (i / (T.escenas.length - 1) * 100) + '%';
    b.addEventListener('click', function () { irA(F * (CORTES[i] + .02)); });
    cota.appendChild(b);
  });
  function irA(p) {
    var r = pista.getBoundingClientRect();
    var total = pista.offsetHeight - innerHeight;
    window.scrollTo({ top: r.top + scrollY + total * p, behavior: reducir.matches ? 'auto' : 'smooth' });
  }

  // Ventana por la que se entra al interior (config: edificio.entrarPor)
  var ventanaEntrada = (function () {
    var e = E.entrarPor || {}, P = pisosY(), xs = cortesX();
    var u = S.unidades.filter(function (x) { return x.piso === e.piso && x.unidad === e.unidad; })[0] ||
      S.unidades.filter(function (x) { return x.estado === 'disponible'; }).sort(function (a, b) { return Math.abs(a.piso - E.pisos / 2) - Math.abs(b.piso - E.pisos / 2); })[0] || S.unidades[0];
    var c = Math.max(0, E.columnas.indexOf(u.unidad));
    var x0 = xs[c] + 1.5, x1 = xs[c + 1] - 1.5, y0 = P.ys[u.piso] + P.paso * .12, y1 = P.ys[u.piso - 1] - P.paso * .2;
    return { u: u, x0: x0, x1: x1, y0: y0, y1: y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  })();
  var lavado = el('div', { class: 'capa capa--lavado', 'aria-hidden': 'true' });
  capas.aerea.after(lavado);
  capas.fachada.style.transformOrigin = ventanaEntrada.cx + '% ' + ventanaEntrada.cy + '%';
  var imgFach = capas.fachada.querySelector('img');
  function mezcla(a, b, t) { return a + (b - a) * t; }
  function suaveDoble(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* Leyendas de los ambientes y controles del departamento */
  var unidadEntrada = porId['u-' + ventanaEntrada.u.piso + ventanaEntrada.u.unidad];
  AMB.forEach(function (a, i) {
    var div = el('div', { class: 'leyenda leyenda--ambiente', 'data-i': 5 + i });
    div.innerHTML = '<h2 class="titulo-elevacion">' + esc(a.nombre) + '</h2>' +
      '<p class="cota">≈ ' + a.m2 + ' m² · ejemplo</p>' + (a.texto ? '<p>' + esc(a.texto) + '</p>' : '');
    if (i === K && unidadEntrada) {
      var cta = el('a', { class: 'boton boton--verde leyenda__cta', href: linkWa(unidadEntrada), target: '_blank', rel: 'noopener' }, ICONO_WA + '<span>' + esc(D.consultar) + '</span>');
      div.appendChild(cta);
    }
    leyendas.appendChild(div);
  });
  var activa = -1;
  function mostrarLeyenda(i) {
    if (i === activa) return;
    $$('.leyenda', leyendas).forEach(function (n) { var on = +n.dataset.i === i; n.classList.toggle('es-activa', on); n.setAttribute('aria-hidden', on ? 'false' : 'true'); n.inert = !on; });
    activa = i;
  }
  var textoRec = $('.recorrido__texto', rec);
  var depto = el('div', { class: 'depto', hidden: '' });
  var pd = planoDepto(function (i) { irAmbiente(i); });
  var aqui = el('p', { class: 'depto__aqui cota', 'aria-live': 'polite' });
  var nav = el('div', { class: 'depto__nav' });
  var bAnt = el('button', { type: 'button', class: 'boton boton--linea' }, '‹ Anterior');
  var bSig = el('button', { type: 'button', class: 'boton boton--linea' }, 'Siguiente ›');
  nav.appendChild(bAnt); nav.appendChild(bSig);
  var planoCaja = el('div', { class: 'depto__plano' }); planoCaja.appendChild(pd.svg); planoCaja.appendChild(aqui);
  depto.appendChild(planoCaja);
  nav.hidden = true;
  textoRec.insertBefore(depto, cota);
  textoRec.insertBefore(nav, cota);
  var ambActual = 0;
  function irAmbiente(i) { i = clamp(i, 0, K); irA(F + (1 - F) * ((i + .2) / (K + COLA))); }
  bAnt.addEventListener('click', function () { if (ambActual === 0) irA(F * .97); else irAmbiente(ambActual - 1); });
  bSig.addEventListener('click', function () { if (ambActual < K) irAmbiente(ambActual + 1); else $('#edificio').scrollIntoView({ behavior: reducir.matches ? 'auto' : 'smooth' }); });
  document.addEventListener('keydown', function (ev) {
    if (rec.classList.contains('es-estatico') || depto.hidden) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); bSig.click(); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); bAnt.click(); }
  });

  function marcoDe(a, c, s, dx, dy) {
    // rectángulo de paso de un ambiente, ya transformado, en % del marco
    var o = centroPaso(a);
    function fx(v) { return o.x + dx + (v - o.x) * s; }
    function fy(v) { return o.y + dy + (v - o.y) * s; }
    return { t: fy(a.paso.y), b: fy(a.paso.y + a.paso.h), l: fx(a.paso.x), r: fx(a.paso.x + a.paso.w) };
  }
  function pintarDepto(q) {
    var seg = Math.min(Math.floor(q), K), f = q - seg;
    var cerrar = null;
    capasAmb.forEach(function (c, i) {
      var a = AMB[i];
      if (i < seg || i > seg + 1) { c.style.opacity = '0'; return; }
      if (i === seg) {
        c.style.opacity = '1'; c.style.clipPath = 'none'; c.style.filter = 'none';
        if (seg === K) { c.style.transform = 'scale(' + (1 + .08 * suave(tramo(f, 0, COLA))) + ')'; return; }
        var o = centroPaso(a);
        var deriva = 1 + .03 * suave(tramo(f, 0, .45));
        var acerca = suaveDoble(tramo(f, .45, .88));
        var zt = Math.min(2.6, 75 / Math.max(a.paso.w, a.paso.h));
        var sc = mezcla(1.03, zt, acerca) * (acerca > 0 ? 1 : deriva / 1.03);
        var dx = (50 - o.x) * acerca, dy = (50 - o.y) * acerca;
        c.style.transform = 'translate(' + dx + '%, ' + dy + '%) scale(' + sc + ')';
        cerrar = marcoDe(a, c, sc, dx, dy);
        return;
      }
      // el siguiente se abre desde el paso del actual
      var abre = suaveDoble(tramo(f, .62, 1));
      c.style.opacity = abre > 0 ? '1' : '0';
      var m = cerrar || { t: 0, b: 100, l: 0, r: 100 };
      c.style.clipPath = 'inset(' + mezcla(m.t, 0, abre) + '% ' + mezcla(100 - m.r, 0, abre) + '% ' + mezcla(100 - m.b, 0, abre) + '% ' + mezcla(m.l, 0, abre) + '%)';
      c.style.transform = 'scale(' + mezcla(1.18, 1, abre) + ')';
    });
    var r = Math.min(K, Math.floor(q + .3));
    if (r !== ambActual || aqui.textContent === '') {
      ambActual = r;
      Object.keys(pd.zonas).forEach(function (id) { pd.zonas[id].classList.toggle('es-aca', id === AMB[r].id); });
      aqui.textContent = 'Estás en: ' + AMB[r].nombre;
      bAnt.disabled = false;
      bSig.textContent = r < K ? 'Siguiente ›' : 'Ver el edificio ›';
    }
    mostrarLeyenda(5 + r);
  }
  var enDepto = null;
  function pintarTodo(g) {
    var dentro = K > 0 && g > F;
    if (dentro !== enDepto) {
      enDepto = dentro;
      depto.hidden = !dentro; nav.hidden = !dentro; cota.hidden = dentro;
      saltear.textContent = dentro ? D.saltear : T.saltear;
      if (!dentro) capasAmb.forEach(function (c, i) { if (i) c.style.opacity = '0'; });
      activa = -1;
    }
    if (!dentro) { pintar(F ? g / F : g); return; }
    pintar(1, true);
    pintarDepto((g - F) / (1 - F) * (K + COLA));
  }

  function pintar(p, soloVisual) {
    // escena 1: acercamiento a la aérea y planta del lote
    var z = S.imagenes.aerea.zoom || 1;
    capas.aerea.style.transform = 'scale(' + (1 + (z - 1) * suaveDoble(tramo(p, 0, .46))) + ')';
    capas.aerea.style.opacity = p > .64 ? '0' : '1';
    dibujar(pa.lote, suave(tramo(p, .08, .24)));
    dibujar(pa.planta, suave(tramo(p, .17, .3)));
    dibujar(pa.cota, suave(tramo(p, .23, .32)));
    var flat = suaveDoble(tramo(p, .36, .45));
    pa.g.setAttribute('transform', 'translate(0 ' + (pa.base * flat) + ') scale(1 ' + (1 - flat) + ')');
    pa.g.style.opacity = String(1 - tramo(p, .43, .46));
    // la foto queda como fantasma bajo el papel mientras se arma el plano
    lavado.style.opacity = String(.8 * suaveDoble(tramo(p, .32, .44)));

    // escena 2: el plano se levanta y la fachada aparece debajo
    capas.fachada.style.opacity = String(tramo(p, .41, .44));
    var subir = tramo(p, .43, .58), base = E.abajo * Y;
    pf.lineas.forEach(function (g, i) {
      var t = suaveDoble(clamp(subir * (pf.lineas.length * .62) - i * .5, 0, 1));
      g.setAttribute('transform', 'translate(0 ' + (base + (pf.ys[i] * Y - base) * t) + ')');
      g.style.opacity = i === 0 || t > 0 ? '1' : '0';
      dibujar(g, 1);
    });
    dibujar(pf.pb, suave(tramo(p, .43, .48)));
    var alto = suaveDoble(subir);
    pf.verticales.forEach(function (g) {
      g.setAttribute('transform', 'translate(0 ' + base + ') scale(1 ' + alto + ') translate(0 ' + (-base) + ')');
      dibujar(g, alto > 0 ? 1 : 0);
    });
    var foto = suaveDoble(tramo(p, .5, .63));
    imgFach.style.opacity = String(foto);
    imgFach.style.transform = 'scale(' + mezcla(1.04, 1, foto) + ')';
    var trazos = 1 - .6 * tramo(p, .6, .68) - .4 * tramo(p, .72, .78);
    pf.lineas.concat(pf.verticales, [pf.pb]).forEach(function (g) { g.style.opacity = g.style.opacity === '0' ? '0' : String(trazos); });

    // escena 3: se prenden las ventanas
    var luz = tramo(p, .58, .7), on = 0, total = pf.ventanas.filter(function (v) { return v.on; }).length;
    pf.ventanas.forEach(function (v) {
      if (!v.on) return;
      var t = clamp(luz * total - on, 0, 1); on++;
      v.r.setAttribute('opacity', String(.85 * suave(t) * (1 - tramo(p, .84, .9))));
    });

    // escena 4: la cámara se acerca a una ventana encendida y entra por ella
    var V = ventanaEntrada, zv = Math.min(2.6, 72 / (V.x1 - V.x0));
    var acerca = suaveDoble(tramo(p, .7, .84)), s = mezcla(1, zv, acerca);
    var dx = (50 - V.cx) * acerca, dy = (50 - V.cy) * acerca;
    capas.fachada.style.transform = 'translate(' + dx + '%, ' + dy + '%) scale(' + s + ')';
    var abre = suaveDoble(tramo(p, .78, .9));
    function enMarco(v, o, d) { return o + d + (v - o) * s; }
    var t0 = enMarco(V.y0, V.cy, dy), b0 = enMarco(V.y1, V.cy, dy), l0 = enMarco(V.x0, V.cx, dx), r0 = enMarco(V.x1, V.cx, dx);
    capas.interior.style.opacity = p > .78 ? '1' : '0';
    capas.interior.style.clipPath = 'inset(' + mezcla(t0, 0, abre) + '% ' + mezcla(100 - r0, 0, abre) + '% ' + mezcla(100 - b0, 0, abre) + '% ' + mezcla(l0, 0, abre) + '%)';
    var zi = S.imagenes.interior.zoom || 1;
    capas.interior.style.transform = 'scale(' + (mezcla(1.18, 1, abre) + (zi - 1) * suave(tramo(p, .88, 1))) + ')';
    capas.interior.style.filter = 'brightness(' + (0.92 + 0.08 * tramo(p, .86, 1)) + ')';

    if (soloVisual) return;
    // leyendas y cota
    var i = 0; for (var k = 0; k < CORTES.length; k++) if (p >= CORTES[k]) i = k;
    $$('button', cota).forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    lleno.style.width = (p * 100) + '%';
    mostrarLeyenda(i);
  }

  // El recorrido sigue al scroll con inercia, para que no salte con cada tirón del dedo.
  var actual = null, objetivo = 0, ultimo = 0, corriendo = false;
  function medir() {
    var r = pista.getBoundingClientRect(), total = pista.offsetHeight - innerHeight;
    return clamp(-r.top / total, 0, 1);
  }
  function paso(ts) {
    var dt = ultimo ? Math.min(64, ts - ultimo) : 16; ultimo = ts;
    if (actual === null || Math.abs(objetivo - actual) > .25) actual = objetivo;
    else actual += (objetivo - actual) * (1 - Math.exp(-dt / 110));
    if (Math.abs(objetivo - actual) < .0004) actual = objetivo;
    pintarTodo(actual);
    if (actual !== objetivo) requestAnimationFrame(paso); else { corriendo = false; ultimo = 0; }
  }
  function alScroll() {
    if (rec.classList.contains('es-estatico')) return;
    objetivo = medir();
    if (!corriendo) { corriendo = true; requestAnimationFrame(paso); }
  }

  /* Recorrido quieto: para "reducir movimiento" o si ya se salteó */
  var estatico = $('.recorrido__estatico', rec);
  function armarEstatico() {
    if (estatico.childElementCount) return;
    var env = el('div', { class: 'envoltura' });
    var pasos = [
      { img: 'aerea', titulo: null, textos: [T.escenas[0].texto, T.escenas[1].texto] },
      { img: 'fachada', titulo: T.escenas[3].titulo, textos: [T.escenas[2].texto, T.escenas[3].texto] },
      { img: 'interior', titulo: T.escenas[4].titulo, textos: [T.escenas[4].texto] }
    ].filter(function (p) { return !(p.img === 'interior' && AMB.length > 1); });
    pasos.forEach(function (p, i) {
      var paso = el('div', { class: 'estatico__paso' });
      var txt = el('div');
      txt.innerHTML = (p.titulo === null
        ? '<h1 class="marca__nombre" style="font-size:clamp(2.6rem,1.4rem + 8vw,6rem)">' + esc(S.marca.nombre) + '<span class="marca__bajada cota" style="display:block;margin-top:.35rem">' + esc(S.marca.bajada) + '</span></h1>'
        : '<h2 class="titulo-elevacion">' + esc(p.titulo) + '</h2>') +
        p.textos.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
        '<p class="nota-imagen cota" data-nota="' + p.img + '">' + esc(T.imagenIlustrativa) + '</p>';
      if (i === 0) {
        var acc = el('div', { class: 'estatico__acciones' });
        var ir = el('a', { class: 'boton boton--verde', href: '#edificio' }, esc(T.edificioTitulo));
        acc.appendChild(ir);
        if (!reducir.matches) {
          var ver = el('button', { type: 'button', class: 'boton boton--linea' }, esc(T.verRecorrido));
          ver.addEventListener('click', function () { guardar('salteado', false); modoRecorrido(true); rec.scrollIntoView(); });
          acc.appendChild(ver);
        }
        txt.appendChild(acc);
      }
      var marco = el('div', { class: 'marco' });
      var capa = el('div', { class: 'capa' }); capa.appendChild(imagen(p.img)); marco.appendChild(capa);
      var s = svgCapa(); capa.appendChild(s);
      if (p.img === 'aerea') { var a = planoAereo(s); [a.lote, a.planta, a.cota].forEach(function (g) { dibujar(g, 1); }); }
      if (p.img === 'fachada') {
        var f = planoFachada(s); s.style.opacity = '.55';
        f.lineas.forEach(function (g, j) { g.setAttribute('transform', 'translate(0 ' + f.ys[j] * Y + ')'); dibujar(g, 1); });
        dibujar(f.pb, 1); f.verticales.forEach(function (g) { dibujar(g, 1); });
        f.ventanas.forEach(function (v) { if (v.on) v.r.setAttribute('opacity', '.85'); });
      }
      if (calibrar) grillaCalibrar(s);
      paso.appendChild(txt); paso.appendChild(marco);
      env.appendChild(paso);
    });
    if (AMB.length > 1) {
      var sec = el('div', { class: 'estatico__depto' });
      var cab = el('div', { class: 'estatico__depto-cabeza' });
      cab.appendChild(el('h2', { class: 'titulo-elevacion' }, esc(D.titulo)));
      var plano = planoDepto(function (i) { var n = $('#amb-' + AMB[i].id); if (n) n.scrollIntoView({ behavior: reducir.matches ? 'auto' : 'smooth' }); });
      plano.svg.classList.add('plano-depto--grande');
      cab.appendChild(plano.svg);
      sec.appendChild(cab);
      AMB.forEach(function (a, i) {
        var paso = el('div', { class: 'estatico__paso', id: 'amb-' + a.id });
        var txt = el('div');
        txt.innerHTML = '<h3 class="titulo-elevacion" style="font-size:clamp(1.4rem,1rem + 2vw,2.2rem)">' + esc(a.nombre) + '</h3><p class="cota">≈ ' + a.m2 + ' m² · ejemplo</p>' + (a.texto ? '<p>' + esc(a.texto) + '</p>' : '');
        if (i === AMB.length - 1 && unidadEntrada) txt.appendChild(el('a', { class: 'boton boton--verde', href: linkWa(unidadEntrada), target: '_blank', rel: 'noopener', style: 'margin-top:1rem' }, ICONO_WA + '<span>' + esc(D.consultar) + '</span>'));
        var marco = el('div', { class: 'marco' });
        var capa = el('div', { class: 'capa' }); capa.appendChild(imagen(claveAmb(i))); marco.appendChild(capa);
        paso.appendChild(txt); paso.appendChild(marco);
        sec.appendChild(paso);
      });
      env.appendChild(sec);
    }
    estatico.appendChild(env);
  }
  function modoRecorrido(animado) {
    rec.classList.toggle('es-estatico', !animado);
    estatico.hidden = animado;
    if (!animado) armarEstatico(); else { activa = -1; alScroll(); }
  }
  var saltear = $('[data-saltear]', rec);
  saltear.textContent = T.saltear;
  saltear.addEventListener('click', function () {
    guardar('salteado', true);
    var destino = $('#edificio');
    destino.scrollIntoView({ behavior: reducir.matches ? 'auto' : 'smooth' });
    destino.focus({ preventScroll: true });
  });
  function decidirModo() { modoRecorrido(!(reducir.matches || leer('salteado', false))); }
  decidirModo();
  if (reducir.addEventListener) reducir.addEventListener('change', decidirModo);
  addEventListener('scroll', alScroll, { passive: true });
  addEventListener('resize', alScroll);
  // Si saltea y después vuelve arriba en la misma visita, se respeta el recorrido hasta recargar.

  /* ---------- edificio interactivo ---------- */
  var marcoEd = $('.marco[data-marco="edificio"]');
  var capaEd = $('.capa', marcoEd);
  capaEd.appendChild(imagen('fachada'));
  var sEd = svgCapa(); capaEd.appendChild(sEd);
  sEd.removeAttribute('aria-hidden');
  sEd.setAttribute('role', 'group');
  sEd.setAttribute('aria-label', 'Fachada con unidades tocables');
  var defs = svg('defs', {}, sEd);
  var pat = svg('pattern', { id: 'rayado', width: 2.2, height: 2.2, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  svg('rect', { width: 2.2, height: 2.2, fill: 'rgba(15,59,62,.35)' }, pat);
  svg('line', { x1: 0, y1: 0, x2: 0, y2: 2.2, stroke: 'rgba(228,226,220,.8)', 'stroke-width': .5 }, pat);
  var P = pisosY(), XS = cortesX();
  var zonas = {};
  S.unidades.forEach(function (u) {
    var col = E.columnas.indexOf(u.unidad); if (col < 0) return;
    var id = 'u-' + u.piso + u.unidad, it = porId[id];
    var x0 = XS[col], x1 = XS[col + 1], y0 = P.ys[u.piso] * Y, y1 = P.ys[u.piso - 1] * Y;
    if (u.zona) { x0 = u.zona.x; x1 = u.zona.x + u.zona.w; y0 = u.zona.y * Y; y1 = (u.zona.y + u.zona.h) * Y; }
    var g = svg('g', { class: 'u u--' + u.estado, tabindex: 0, role: 'button', 'data-id': id, 'aria-label': it.corto + ', ' + ESTADOS[u.estado] + ', ' + precio(u.precio) }, sEd);
    svg('rect', { class: 'u__brillo', x: x0 + .6, y: y0 + .6, width: x1 - x0 - 1.2, height: y1 - y0 - 1.2 }, g);
    svg('rect', { class: 'u__area', x: x0 + .6, y: y0 + .6, width: x1 - x0 - 1.2, height: y1 - y0 - 1.2 }, g);
    g.addEventListener('click', function () { elegir(id, 'fachada'); });
    g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegir(id, 'fachada'); } });
    zonas[id] = g;
  });
  if (calibrar) { grillaCalibrar(sEd); document.body.classList.add('calibrar'); }

  var botonera = $('.botonera');
  for (var piso = E.pisos; piso >= 1; piso--) {
    var fila = el('div', { class: 'botonera__piso' });
    fila.appendChild(el('span', { class: 'botonera__num' }, piso + '.º'));
    E.columnas.forEach(function (c) {
      var it = porId['u-' + piso + c];
      if (!it) { fila.appendChild(el('span')); return; }
      var b = el('button', { type: 'button', class: 'b-u b-u--' + it.estado, 'data-id': it.id, 'aria-pressed': 'false', 'aria-label': it.corto + ', ' + ESTADOS[it.estado] + ', ' + it.ambientes + ' ambientes, ' + it.m2 + ' metros cuadrados' },
        '<span class="b-u__nombre">' + esc(c) + '</span><span class="b-u__dato">' + it.ambientes + ' amb · ' + it.m2 + ' m²</span>');
      b.addEventListener('click', function () { elegir(it.id, 'fachada'); });
      fila.appendChild(b);
    });
    botonera.appendChild(fila);
  }

  var ficha = $('.ficha');
  var esMovil = window.matchMedia('(max-width: 899px)');
  function textoExtras(it) { return it.extras.length ? it.extras.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(' · ') : ''; }
  function cercanias(it) {
    var r = [];
    Object.keys(LUGARES).forEach(function (t) { if (it.cerca[t] && it.cerca[t].d <= S.mapa.cerca) r.push(it.cerca[t].nombre.replace(/\s*\(ejemplo\)/i, '')); });
    return r;
  }
  function esFav(id) { return estado.favoritos.indexOf(id) >= 0; }
  function botonFav(it) {
    var b = el('button', { type: 'button', class: 'boton boton--linea boton-fav', 'aria-pressed': esFav(it.id) ? 'true' : 'false' }, ICONO_CORAZON + '<span>' + (esFav(it.id) ? 'En favoritos' : 'Guardar') + '</span>');
    b.addEventListener('click', function () { alternarFav(it.id); });
    return b;
  }
  function botonWa(it, clase) {
    return el('a', { class: 'boton ' + (clase || 'boton--verde'), href: linkWa(it), target: '_blank', rel: 'noopener' }, ICONO_WA + '<span>Consultar</span>');
  }
  function pintarFicha() {
    var it = estado.sel && porId[estado.sel];
    ficha.innerHTML = '';
    ficha.classList.remove('es-hoja'); document.body.classList.remove('hoja-abierta');
    if (!it || !it.edificio) {
      ficha.appendChild(el('p', { class: 'ficha__vacia' }, 'Elegí una unidad para ver su ficha.'));
      return;
    }
    var h = el('div', { class: 'ficha__hoja' });
    h.innerHTML = '<span class="estado estado--' + it.estado + '">' + ESTADOS[it.estado] + '</span>' +
      '<h3 class="ficha__titulo">Piso ' + it.piso + ' · Unidad ' + esc(it.unidad) + '</h3>' +
      '<p class="ficha__precio">' + precio(it.precio) + '<small>Precio de ejemplo</small></p>' +
      '<dl class="datos"><div><dt>Superficie</dt><dd>' + it.m2 + ' m²</dd></div><div><dt>Ambientes</dt><dd>' + it.ambientes + '</dd></div><div><dt>Dormitorios</dt><dd>' + it.dormitorios + '</dd></div></dl>' +
      '<p class="ficha__extras">' + esc([it.orientacion, textoExtras(it)].filter(Boolean).join(' · ')) + '</p>';
    var cerrar = el('button', { type: 'button', class: 'ficha__cerrar', 'aria-label': 'Cerrar ficha' }, ICONO_X);
    cerrar.addEventListener('click', function () { elegir(null); });
    h.appendChild(cerrar);
    var acc = el('div', { class: 'acciones' });
    acc.appendChild(botonWa(it));
    acc.appendChild(botonFav(it));
    var verMapa = el('button', { type: 'button', class: 'boton boton--linea' }, 'Ver en el barrio');
    verMapa.addEventListener('click', function () { elegir(it.id, 'externo'); var n = $('.item[data-id="' + it.id + '"]'); $('#barrio').scrollIntoView({ behavior: reducir.matches ? 'auto' : 'smooth' }); if (n) setTimeout(function () { n.scrollIntoView({ block: 'nearest' }); }, reducir.matches ? 0 : 500); });
    acc.appendChild(verMapa);
    h.appendChild(acc);
    ficha.appendChild(h);
  }
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && ficha.classList.contains('es-hoja')) elegir(null); });

  /* ---------- mapa ---------- */
  var mapa = $('.mapa');
  var sMapa = svg('svg', { viewBox: '0 0 100 100', role: 'presentation' });
  mapa.appendChild(sMapa);
  $('.mapa__nota').textContent = S.mapa.nombre + ' · mapa ilustrativo, no a escala';
  var mdefs = svg('defs', {}, sMapa);
  var mp = svg('pattern', { id: 'm-rayado', width: 1.4, height: 1.4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, mdefs);
  svg('rect', { width: 1.4, height: 1.4, fill: 'var(--verde-claro)' }, mp);
  svg('line', { x1: 0, y1: 0, x2: 0, y2: 1.4, stroke: 'rgba(228,226,220,.35)', 'stroke-width': .35 }, mp);
  svg('rect', { width: 100, height: 100, class: 'm-manzana' }, sMapa);
  var gCalles = svg('g', {}, sMapa);
  S.mapa.calles.forEach(function (c) {
    svg('line', { x1: c[0], y1: c[1], x2: c[2], y2: c[3], class: 'm-calle', 'stroke-width': c[5] || 2 }, gCalles);
  });
  S.mapa.calles.forEach(function (c) {
    var hor = c[1] === c[3];
    var t = svg('text', { class: 'm-calle-nombre', x: hor ? 2 : c[0] + .6, y: hor ? c[1] + .6 : 3, transform: hor ? '' : 'rotate(90 ' + (c[0] + .6) + ' 3)', 'dominant-baseline': 'middle' }, gCalles);
    t.textContent = c[4] || '';
  });
  var gLug = svg('g', {}, sMapa);
  S.mapa.lugares.forEach(function (l) {
    var gg = svg('g', { 'aria-hidden': 'true' }, gLug);
    var tt = svg('title', {}, gg); tt.textContent = l.nombre;
    if (l.tipo === 'plaza') {
      svg('rect', { x: l.x, y: l.y, width: l.w, height: l.h, class: 'm-plaza' }, gg);
      svg('circle', { cx: l.x + l.w * .3, cy: l.y + l.h * .4, r: 1.1, fill: 'none', stroke: 'rgba(228,226,220,.6)', 'stroke-width': .3 }, gg);
      svg('circle', { cx: l.x + l.w * .7, cy: l.y + l.h * .62, r: 1.4, fill: 'none', stroke: 'rgba(228,226,220,.6)', 'stroke-width': .3 }, gg);
      return;
    }
    svg('rect', { x: l.x - 2.4, y: l.y - 2.4, width: 4.8, height: 4.8, class: 'm-lugar-fondo' }, gg);
    if (l.tipo === 'escuela') svg('path', { class: 'm-lugar', d: 'M' + (l.x - 1.6) + ' ' + (l.y - .2) + 'l1.6 -1.1 1.6 1.1M' + (l.x - 1.1) + ' ' + (l.y - .2) + 'v1.6h2.2v-1.6M' + (l.x - .3) + ' ' + (l.y + 1.4) + 'v-.9h.6v.9' }, gg);
    else svg('path', { class: 'm-lugar', d: 'M' + (l.x - 1.2) + ' ' + (l.y - 1.4) + 'h2.4v2.2h-2.4zM' + (l.x - 1.2) + ' ' + (l.y - .2) + 'h2.4M' + (l.x - .9) + ' ' + (l.y + 1.5) + 'l-.4 .6M' + (l.x + .9) + ' ' + (l.y + 1.5) + 'l.4 .6' }, gg);
  });
  var gRadio = svg('g', {}, sMapa);
  var gPins = svg('g', {}, sMapa);
  var pins = {};
  function crearPin(id, x, y, edificio, etiqueta, estadoP) {
    var g = svg('g', { class: 'pin pin--' + (estadoP || 'disponible'), tabindex: 0, role: 'button', 'data-id': id, 'aria-label': etiqueta }, gPins);
    svg('circle', { class: 'pin__halo', cx: x, cy: y, r: 4.6 }, g);
    svg('circle', { class: 'pin__toque', cx: x, cy: y, r: 5.2 }, g);
    if (edificio) svg('rect', { class: 'pin__forma', x: x - 2.4, y: y - 2.9, width: 4.8, height: 5.8 }, g);
    else svg('circle', { class: 'pin__forma', cx: x, cy: y, r: 2 }, g);
    return g;
  }
  var pinEd = crearPin('edificio', E.ubicacion.x, E.ubicacion.y, true, S.marca.edificio, 'disponible');
  var cuentaEd = svg('text', { class: 'pin__cuenta', x: E.ubicacion.x, y: E.ubicacion.y }, pinEd);
  pins.edificio = pinEd;
  items.forEach(function (it) { if (!it.edificio) pins[it.id] = crearPin(it.id, it.x, it.y, false, it.nombre + ', ' + ESTADOS[it.estado], it.estado); });
  Object.keys(pins).forEach(function (k) {
    var g = pins[k];
    function act() {
      if (k === 'edificio') {
        var vis = visibles.filter(function (it) { return it.edificio; });
        var dest = (estado.sel && porId[estado.sel].edificio) ? null : (vis[0] || items[0]);
        if (dest) elegir(dest.id, 'mapa'); else { var n = $('.item[data-id="' + estado.sel + '"]'); if (n) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      } else elegir(k === estado.sel ? null : k, 'mapa');
    }
    g.addEventListener('click', act);
    g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } });
  });
  var gEtiq = svg('g', { class: 'pin__etiqueta', 'aria-hidden': 'true' }, sMapa);
  function pintarEtiqueta() {
    gEtiq.innerHTML = '';
    var it = estado.sel && porId[estado.sel]; if (!it) return;
    var txt = it.edificio ? S.marca.edificio + ' ' + it.corto : it.nombre;
    var t = svg('text', { x: 0, y: 0 }, gEtiq); t.textContent = txt;
    var w = t.getComputedTextLength ? t.getComputedTextLength() : txt.length * 1.2;
    var fs = parseFloat(getComputedStyle(t).fontSize) || 2.3;
    var x = clamp(it.x - w / 2, 1.5, 98.5 - w), y = it.y - (it.edificio ? 4.5 : 3.5) - fs * .4;
    if (y - fs < 1) y = it.y + 5 + fs;
    var r = svg('rect', { x: x - 1, y: y - fs * 1.05, width: w + 2, height: fs * 1.5 }, gEtiq);
    gEtiq.insertBefore(r, t);
    t.setAttribute('x', x); t.setAttribute('y', y);
  }

  /* ---------- búsqueda por reglas ---------- */
  var NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
  function aNum(s) { return NUM[s] || parseInt(s, 10); }
  function contiene(txt, palabras) {
    return palabras.some(function (p) { return new RegExp('(^|[^a-z0-9])' + sinTildes(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])').test(txt); });
  }
  function interpretar(q) {
    var t = sinTildes(q), r = {};
    var m = t.match(/(\d+|un|uno|una|dos|tres|cuatro|cinco)\s*(dormitorios?|dorms?\.?|habitacion(es)?|cuartos?)/);
    if (m) r.dorm = aNum(m[1]);
    if (/monoambiente/.test(t)) r.amb = 1;
    m = t.match(/(\d+|un|uno|dos|tres|cuatro|cinco)\s*(ambientes?|amb\.?)(?![a-z])/);
    if (m) r.amb = aNum(m[1]);
    var alias = (S.moneda.alias || []).map(sinTildes).join('|').replace(/\$/g, '\\$');
    m = t.match(new RegExp('(hasta|menos de|maximo|max|tope|no mas de)\\s*(?:' + (alias || 'usd') + ')?\\s*\\$?\\s*([\\d.,]+)\\s*(mil|k|millon(?:es)?)?'));
    if (m) {
      var n = parseFloat(m[2].replace(/\./g, '').replace(',', '.'));
      if (m[3] === 'mil' || m[3] === 'k') n *= 1000; else if (m[3] && m[3].indexOf('millon') === 0) n *= 1e6; else if (n < 1000) n *= 1000;
      if (n > 0) r.precioMax = Math.round(n);
    }
    var cerca = [];
    var B = S.buscador;
    Object.keys(B.cerca).forEach(function (k) { if (contiene(t, B.cerca[k])) cerca.push(k); });
    if (cerca.length) r.cerca = cerca;
    var extras = [];
    Object.keys(B.extras).forEach(function (k) { if (contiene(t, B.extras[k])) extras.push(k); });
    if (extras.length) r.extras = extras;
    Object.keys(B.tipos).forEach(function (k) { if (!r.tipo && contiene(t, B.tipos[k])) r.tipo = k; });
    if (/piso alto|pisos altos/.test(t)) r.piso = 'alto';
    if (/piso bajo|pisos bajos|planta baja/.test(t)) r.piso = 'bajo';
    if (/disponible/.test(t)) r.disponibles = true;
    return r;
  }
  function etiquetasTexto(r) {
    var out = [];
    if (r.dorm) out.push(['dorm', r.dorm + (r.dorm === 1 ? ' dormitorio o más' : ' dormitorios o más')]);
    if (r.amb) out.push(['amb', r.amb === 1 ? 'Monoambiente' : r.amb + ' ambientes']);
    if (r.precioMax) out.push(['precioMax', 'Hasta ' + precio(r.precioMax)]);
    (r.cerca || []).forEach(function (c) { out.push(['cerca:' + c, 'Cerca de ' + LUGARES[c]]); });
    (r.extras || []).forEach(function (x) { out.push(['extras:' + x, 'Con ' + x]); });
    if (r.tipo) out.push(['tipo', { edificio: 'En ' + S.marca.edificio, casa: 'Casas', departamento: 'Departamentos', ph: 'PH o dúplex' }[r.tipo]]);
    if (r.piso) out.push(['piso', r.piso === 'alto' ? 'Piso alto (5.º o más)' : 'Piso bajo (hasta 3.º)']);
    if (r.disponibles) out.push(['disponibles', 'Solo disponibles']);
    return out;
  }
  function cumple(it, f, ignorar) {
    ignorar = ignorar || {};
    var r = f.texto || {};
    if (f.alcance === 'edificio' && !it.edificio) return false;
    if (f.alcance === 'barrio' && it.edificio) return false;
    if (f.dorm && it.dormitorios < f.dorm) return false;
    if (f.precioMax && it.precio > f.precioMax) return false;
    if (f.disponibles && it.estado !== 'disponible') return false;
    if (f.favoritos && !esFav(it.id)) return false;
    if (r.dorm && !ignorar.dorm && it.dormitorios < r.dorm) return false;
    if (r.amb && !ignorar.amb && it.ambientes !== r.amb) return false;
    if (r.precioMax && !ignorar.precioMax && it.precio > r.precioMax) return false;
    if (r.cerca && !ignorar.cerca && !r.cerca.every(function (c) { return it.cerca[c] && it.cerca[c].d <= S.mapa.cerca; })) return false;
    if (r.extras && !ignorar.extras && !r.extras.every(function (x) { return it.extras.indexOf(x) >= 0; })) return false;
    if (r.tipo && !ignorar.tipo && (r.tipo === 'edificio' ? !it.edificio : it.tipo !== r.tipo)) return false;
    if (r.piso && !ignorar.piso) { if (!it.edificio) return false; if (r.piso === 'alto' ? it.piso < 5 : it.piso > 3) return false; }
    if (r.disponibles && it.estado !== 'disponible') return false;
    return true;
  }

  /* ---------- filtros ---------- */
  var cajaFiltros = $('.filtros');
  var preciosTope = [75000, 100000, 125000, 150000, 200000, 250000];
  function segmento(nombre, clave, opciones) {
    var fs = el('fieldset', { class: 'filtro' });
    fs.appendChild(el('legend', { class: 'cota-etiqueta' }, esc(nombre)));
    var seg = el('div', { class: 'segmentos' });
    opciones.forEach(function (o) {
      var b = el('button', { type: 'button', 'aria-pressed': String(estado.filtros[clave] === o[0]) }, esc(o[1]));
      b.addEventListener('click', function () { estado.filtros[clave] = o[0]; actualizar(); });
      seg.appendChild(b);
    });
    fs.appendChild(seg);
    return fs;
  }
  function pintarFiltros() {
    cajaFiltros.innerHTML = '';
    cajaFiltros.appendChild(segmento('Dónde', 'alcance', [['todas', 'Todo'], ['edificio', S.marca.edificio], ['barrio', 'Barrio']]));
    cajaFiltros.appendChild(segmento('Dormitorios', 'dorm', [[0, 'Todos'], [1, '1+'], [2, '2+'], [3, '3+']]));
    var fs = el('fieldset', { class: 'filtro' });
    fs.appendChild(el('legend', { class: 'cota-etiqueta' }, 'Precio máximo'));
    var lab = el('label', { class: 'sr', for: 'f-precio' }, 'Precio máximo');
    var sel = el('select', { id: 'f-precio' });
    sel.appendChild(el('option', { value: 0 }, 'Sin tope'));
    preciosTope.forEach(function (v) { sel.appendChild(el('option', { value: v }, 'Hasta ' + precio(v))); });
    sel.value = String(estado.filtros.precioMax || 0);
    sel.addEventListener('change', function () { estado.filtros.precioMax = +sel.value; actualizar(); });
    fs.appendChild(lab); fs.appendChild(sel);
    cajaFiltros.appendChild(fs);
    var fs2 = el('fieldset', { class: 'filtro' });
    fs2.appendChild(el('legend', { class: 'cota-etiqueta' }, 'Mostrar'));
    var seg = el('div', { class: 'segmentos', style: 'gap:.4rem' });
    var disp = el('button', { type: 'button', class: 'interruptor', 'aria-pressed': String(!!estado.filtros.disponibles) }, '<span class="marca-luz" aria-hidden="true"></span>Solo disponibles');
    disp.addEventListener('click', function () { estado.filtros.disponibles = !estado.filtros.disponibles; actualizar(); });
    var favs = el('button', { type: 'button', class: 'interruptor', 'aria-pressed': String(!!estado.filtros.favoritos) }, ICONO_CORAZON.replace('class="icono"', '') + 'Favoritos (' + estado.favoritos.length + ')');
    favs.addEventListener('click', function () { estado.filtros.favoritos = !estado.filtros.favoritos; actualizar(); });
    seg.appendChild(disp); seg.appendChild(favs);
    fs2.appendChild(seg);
    cajaFiltros.appendChild(fs2);
    var hay = JSON.stringify(Object.assign({}, estado.filtros, { texto: {}, q: '' })) !== JSON.stringify(Object.assign({}, FILTROS_BASE, { texto: {}, q: '' })) || Object.keys(estado.filtros.texto).length;
    if (hay) {
      var limpiar = el('button', { type: 'button', class: 'filtros__limpiar' }, 'Limpiar todo');
      limpiar.addEventListener('click', function () { estado.filtros = JSON.parse(JSON.stringify(FILTROS_BASE)); $('#busqueda').value = ''; actualizar(); });
      cajaFiltros.appendChild(limpiar);
    }
  }

  var form = $('.buscador');
  var entendi = $('.buscador__entendi');
  $('#busqueda').value = estado.filtros.q || '';
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = $('#busqueda').value.trim();
    estado.filtros.q = q;
    estado.filtros.texto = q ? interpretar(q) : {};
    actualizar();
  });
  var ejemplos = $('.buscador__ejemplos');
  S.buscador.ejemplos.forEach(function (x) {
    var b = el('button', { type: 'button', class: 'ejemplo' }, esc(x));
    b.addEventListener('click', function () { $('#busqueda').value = x; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); });
    ejemplos.appendChild(b);
  });
  function quitarTexto(clave) {
    var r = estado.filtros.texto, p = clave.split(':');
    if (p.length === 2) { r[p[0]] = (r[p[0]] || []).filter(function (v) { return v !== p[1]; }); if (!r[p[0]].length) delete r[p[0]]; }
    else delete r[clave];
    if (!Object.keys(r).length) { estado.filtros.q = ''; $('#busqueda').value = ''; }
    actualizar();
  }
  function pintarEntendi() {
    entendi.innerHTML = '';
    var q = estado.filtros.q;
    if (!q) return;
    var et = etiquetasTexto(estado.filtros.texto);
    if (!et.length) { entendi.appendChild(el('span', {}, 'No reconocí filtros en “' + esc(q) + '”. Probá con uno de los ejemplos.')); return; }
    entendi.appendChild(el('span', { class: 'cota-etiqueta' }, 'Entendí:'));
    et.forEach(function (e) {
      var c = el('button', { type: 'button', class: 'chip', 'aria-label': 'Quitar ' + e[1] }, esc(e[1]) + '<span aria-hidden="true">' + ICONO_X + '</span>');
      c.addEventListener('click', function () { quitarTexto(e[0]); });
      entendi.appendChild(c);
    });
  }

  /* ---------- lista ---------- */
  var lista = $('.lista');
  var conteo = $('.lista__conteo');
  var visibles = items.slice();
  function datosItem(it) {
    var d = [it.ambientes === 1 ? 'Monoambiente' : it.ambientes + ' amb.', it.dormitorios ? it.dormitorios + ' dorm.' : null, it.m2 + ' m²', ESTADOS[it.estado]];
    return d.filter(Boolean).join(' · ');
  }
  function pintarLista() {
    lista.innerHTML = '';
    conteo.textContent = visibles.length === 1 ? '1 propiedad' : visibles.length + ' propiedades';
    if (!visibles.length) {
      var li = el('li', { class: 'lista__vacia' });
      li.appendChild(el('p', {}, 'Ninguna propiedad cumple todo a la vez.'));
      var sug = sugerencia();
      if (sug) {
        var b = el('button', { type: 'button', class: 'boton boton--linea' }, esc(sug.texto));
        b.addEventListener('click', sug.accion);
        li.appendChild(b);
      }
      lista.appendChild(li);
      return;
    }
    visibles.forEach(function (it) {
      var li = el('li', { class: 'item' + (estado.sel === it.id ? ' es-elegido' : ''), 'data-id': it.id });
      var b = el('button', { type: 'button', class: 'item__boton', 'aria-expanded': String(estado.sel === it.id) },
        '<span class="item__nombre">' + esc(it.nombre) + (esFav(it.id) ? '<span class="item__fav" aria-label="(favorito)">' + ICONO_CORAZON + '</span>' : '') + '</span>' +
        '<span class="item__precio">' + precio(it.precio) + '</span>' +
        '<span class="item__datos"><span class="estado estado--' + it.estado + '" aria-hidden="true" style="font-size:0;vertical-align:-.1em"></span> ' + esc(datosItem(it)) + '</span>' +
        '<span class="item__datos" style="text-align:right">' + (it.edificio ? 'Edificio' : esc({ casa: 'Casa', departamento: 'Depto.', ph: 'PH' }[it.tipo] || '')) + '</span>');
      b.addEventListener('click', function () { elegir(estado.sel === it.id ? null : it.id, 'lista'); });
      li.appendChild(b);
      if (estado.sel === it.id) {
        var mas = el('div', { class: 'item__mas' });
        var cer = cercanias(it);
        mas.appendChild(el('p', { class: 'item__cerca' }, esc((cer.length ? 'Cerca de: ' + cer.join(', ') : 'Sin escuelas ni plazas a menos de ' + S.mapa.cerca + ' unidades de mapa') + (it.extras.length ? '. ' + textoExtras(it) : '') + '.') + ' <span class="cota">Precio de ejemplo</span>'));
        var acc = el('div', { class: 'acciones' });
        acc.appendChild(botonWa(it));
        acc.appendChild(botonFav(it));
        if (it.edificio) {
          var vf = el('button', { type: 'button', class: 'boton boton--linea' }, 'Ver en la fachada');
          vf.addEventListener('click', function () { $('#edificio').scrollIntoView({ behavior: reducir.matches ? 'auto' : 'smooth' }); });
          acc.appendChild(vf);
        }
        mas.appendChild(acc);
        li.appendChild(mas);
      }
      lista.appendChild(li);
    });
  }
  function sugerencia() {
    var f = estado.filtros, r = f.texto || {};
    var pruebas = [['cerca', 'Ver sin “cerca de”'], ['precioMax', 'Ver sin tope de precio'], ['extras', 'Ver sin extras'], ['dorm', 'Ver con menos dormitorios'], ['tipo', 'Ver otros tipos'], ['piso', 'Ver todos los pisos'], ['amb', 'Ver otros ambientes']];
    for (var i = 0; i < pruebas.length; i++) {
      var k = pruebas[i][0]; if (!r[k]) continue;
      var ig = {}; ig[k] = true;
      var n = items.filter(function (it) { return cumple(it, f, ig); }).length;
      if (n) return { texto: pruebas[i][1] + ' (' + n + ')', accion: (function (kk) { return function () { quitarTexto(kk === 'cerca' || kk === 'extras' ? kk + ':' + r[kk][0] : kk); }; })(k) };
    }
    if (f.disponibles || f.favoritos || f.dorm || f.precioMax || f.alcance !== 'todas') {
      return { texto: 'Quitar los filtros de arriba', accion: function () { var t = f.texto, q = f.q; estado.filtros = Object.assign(JSON.parse(JSON.stringify(FILTROS_BASE)), { texto: t, q: q }); actualizar(); } };
    }
    return null;
  }

  /* ---------- selección compartida ---------- */
  function elegir(id, origen) {
    estado.sel = id;
    // fachada y botonera
    Object.keys(zonas).forEach(function (k) { zonas[k].classList.toggle('es-elegida', k === id); });
    $$('.b-u').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === id)); });
    // mapa
    var it = id && porId[id];
    Object.keys(pins).forEach(function (k) {
      pins[k].classList.toggle('es-elegido', !!it && (k === id || (k === 'edificio' && it.edificio)));
    });
    pintarEtiqueta();
    pintarFicha();
    pintarLista();
    pintarWa();
    if (origen === 'fachada' && it && esMovil.matches) {
      ficha.classList.add('es-hoja'); document.body.classList.add('hoja-abierta');
      var cerrar = $('.ficha__cerrar', ficha); if (cerrar) cerrar.focus({ preventScroll: true });
    }
    if (origen === 'mapa' && it) {
      var n = $('.item[data-id="' + id + '"]');
      if (n) n.scrollIntoView({ block: 'nearest', behavior: reducir.matches ? 'auto' : 'smooth' });
    }
    if (origen === 'lista' && it && esMovil.matches) {
      var nn = $('.item[data-id="' + id + '"]');
      if (nn) nn.scrollIntoView({ block: 'nearest' });
    }
  }

  function alternarFav(id) {
    var i = estado.favoritos.indexOf(id);
    if (i >= 0) estado.favoritos.splice(i, 1); else estado.favoritos.push(id);
    guardar('favoritos', estado.favoritos);
    actualizar(true);
  }

  /* ---------- WhatsApp ---------- */
  function rellenar(tpl, it) {
    var d = { sitio: S.marca.sitio };
    if (it) { d.propiedad = it.nombre; d.ambientes = it.ambientes; d.dormitorios = it.dormitorios; d.m2 = it.m2; d.precio = precio(it.precio).replace(/\u00a0/g, ' '); }
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return d[k] !== undefined ? d[k] : m; });
  }
  function linkWa(it) {
    var msg = it ? rellenar(S.whatsapp.mensajePropiedad, it) : rellenar(S.whatsapp.mensajeGeneral);
    return 'https://wa.me/' + String(S.whatsapp.numero).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
  }
  function pintarWa() {
    var it = estado.sel && porId[estado.sel];
    var fijo = $('[data-wa="fijo"]');
    fijo.href = linkWa(it);
    $('[data-wa-etiqueta]').textContent = S.whatsapp.etiqueta;
    $('[data-wa-sel]').textContent = it ? 'por ' + it.corto : '';
    fijo.setAttribute('aria-label', S.whatsapp.etiqueta + (it ? ' por ' + it.nombre : ''));
    var gen = $('[data-wa="general"]');
    gen.href = linkWa(null); gen.target = '_blank'; gen.rel = 'noopener';
    gen.innerHTML = ICONO_WA + '<span>' + esc(S.whatsapp.etiqueta) + '</span>';
  }

  /* ---------- contacto ---------- */
  var dl = $('.contacto');
  T.contacto.forEach(function (c) { var d = el('div'); d.innerHTML = '<dt class="cota-etiqueta">' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd>'; dl.appendChild(d); });

  /* ---------- todo junto ---------- */
  function actualizar(soloFav) {
    var f = estado.filtros;
    guardar('filtros', f);
    visibles = items.filter(function (it) { return cumple(it, f); });
    var ok = {}; visibles.forEach(function (it) { ok[it.id] = true; });
    Object.keys(zonas).forEach(function (k) { zonas[k].classList.toggle('no-coincide', !ok[k]); });
    $$('.b-u').forEach(function (b) { b.classList.toggle('no-coincide', !ok[b.dataset.id]); });
    var nEd = visibles.filter(function (it) { return it.edificio; }).length;
    cuentaEd.textContent = nEd;
    pinEd.classList.toggle('no-coincide', !nEd);
    pinEd.setAttribute('aria-label', S.marca.edificio + ': ' + nEd + ' unidades con estos filtros');
    Object.keys(pins).forEach(function (k) { if (k !== 'edificio') pins[k].classList.toggle('no-coincide', !ok[k]); });
    // radio de "cerca" alrededor de los lugares buscados
    gRadio.innerHTML = '';
    (f.texto.cerca || []).forEach(function (c) {
      S.mapa.lugares.forEach(function (l) { if (l.tipo === c) { var ce = centro(l); svg('circle', { class: 'm-radio', cx: ce.x, cy: ce.y, r: S.mapa.cerca }, gRadio); } });
    });
    favMarcas();
    pintarFiltros();
    pintarEntendi();
    if (estado.sel && !ok[estado.sel] && !soloFav) { /* la selección queda, pero fuera de la lista */ }
    pintarLista();
    if (soloFav) pintarFicha();
  }
  function favMarcas() {
    $$('.pin__fav', sMapa).forEach(function (n) { n.remove(); });
    estado.favoritos.forEach(function (id) {
      var it = porId[id]; if (!it || it.edificio) return;
      var p = svg('path', { class: 'pin__fav', d: 'M' + (it.x + 2.4) + ' ' + (it.y - 1.2) + 'c-.9-.9-2.2-.2-1.6.9l1.6 1.6 1.6-1.6c.6-1.1-.7-1.8-1.6-.9z' }, pins[id]);
      p.setAttribute('aria-hidden', 'true');
    });
  }

  actualizar();
  elegir(null);
  alScroll();
})();
