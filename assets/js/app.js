/* ============================================================
   Portada pública:
   contador de personas, salmos rotativos, muro y copiado.
   ============================================================ */

(function () {
  'use strict';

  var C = window.CONFIG || {};
  var $ = function (sel) { return document.querySelector(sel); };
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- formato ---------- */

  var numero = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });

  function fechaLegible(valor) {
    if (!valor) return '';
    var d = new Date(valor);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function escapar(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- avisos ---------- */

  var aviso = $('#aviso');
  var avisoTexto = $('#avisoTexto');
  var relojAviso;

  function mostrarAviso(texto, tono) {
    if (!aviso) return;
    avisoTexto.textContent = texto;
    aviso.dataset.tono = tono || 'ok';
    aviso.dataset.visible = 'true';
    clearTimeout(relojAviso);
    relojAviso = setTimeout(function () { aviso.dataset.visible = 'false'; }, 2400);
  }

  /* ---------- texto desde config ---------- */

  function pintarTextos() {
    var i = C.iglesia || {}, t = C.transferencia || {}, k = C.campania || {};
    var mapa = {
      nombre: i.nombre, nombreCorto: i.nombreCorto, lema: i.lema,
      titular: t.titular,
      campaniaTitulo: k.titulo, campaniaDescripcion: k.descripcion
    };
    document.querySelectorAll('[data-campo]').forEach(function (el) {
      var v = mapa[el.dataset.campo];
      if (v) el.textContent = v;
    });

    ['titular', 'rut', 'banco', 'tipoCuenta', 'numeroCuenta', 'email'].forEach(function (clave) {
      var el = document.getElementById('val' + clave.charAt(0).toUpperCase() + clave.slice(1));
      if (el && t[clave]) el.textContent = t[clave];
    });

    if (i.nombre) document.title = i.nombre;
  }

  /* ---------- salmos rotativos ----------
     Entrada y salida con transform + opacity, curva ease-out
     fuerte, 620ms. Con prefers-reduced-motion queda solo el
     fundido. Se detiene cuando la pestaña no está a la vista.  */

  var salmos = {
    lista: [], indice: 0, reloj: null, contenedor: null, pasos: null
  };

  function prepararSalmos() {
    salmos.contenedor = $('#salmos');
    salmos.pasos = $('#salmosPasos');
    if (!salmos.contenedor) return;

    salmos.lista = (C.versiculos || []).filter(function (v) { return v && v.texto; });
    if (!salmos.lista.length) { salmos.contenedor.hidden = true; if (salmos.pasos) salmos.pasos.hidden = true; return; }

    salmos.contenedor.innerHTML =
      '<div class="salmos__riel" id="salmosRiel">' +
      salmos.lista.map(function (v, n) {
        return '<blockquote class="salmo" data-activo="' + (n === 0 ? 'true' : 'false') + '">' +
          '<div class="salmo__caja">' +
            '<span class="salmo__texto">' + escapar(v.texto) + '</span>' +
            '<cite class="salmo__ref">' + escapar(v.ref || '') + '</cite>' +
          '</div>' +
        '</blockquote>';
      }).join('') +
      '</div>';
    salmos.riel = document.getElementById('salmosRiel');

    if (salmos.lista.length < 2) { if (salmos.pasos) salmos.pasos.hidden = true; return; }

    salmos.pasos.innerHTML = salmos.lista.map(function (v, n) {
      return '<li><button class="salmos__paso" type="button" data-ir="' + n + '" data-activo="' +
        (n === 0 ? 'true' : 'false') + '" aria-label="Versículo ' + (n + 1) + '"></button></li>';
    }).join('');

    salmos.pasos.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ir]');
      if (!b) return;
      irASalmo(Number(b.dataset.ir));
      arrancarSalmos();
    });

    arrancarSalmos();

    document.addEventListener('visibilitychange', function () {
      document.hidden ? clearInterval(salmos.reloj) : arrancarSalmos();
    });
  }

  function irASalmo(destino) {
    var piezas = salmos.contenedor.querySelectorAll('.salmo');
    if (destino === salmos.indice || !piezas.length) return;

    /* el riel camina: una tarjeta entra por un lado y la otra sale por el otro */
    if (salmos.riel) {
      salmos.riel.style.transform = 'translate3d(' + (-destino * 100) + '%, 0, 0)';
    }
    piezas[salmos.indice].dataset.activo = 'false';
    piezas[destino].dataset.activo = 'true';

    salmos.indice = destino;

    if (salmos.pasos) {
      salmos.pasos.querySelectorAll('[data-ir]').forEach(function (b) {
        b.dataset.activo = Number(b.dataset.ir) === destino ? 'true' : 'false';
      });
    }
  }

  function arrancarSalmos() {
    clearInterval(salmos.reloj);
    var cada = Math.max(4, Number(C.versiculosIntervalo || 9)) * 1000;
    salmos.reloj = setInterval(function () {
      irASalmo((salmos.indice + 1) % salmos.lista.length);
    }, cada);
  }

  /* ---------- copiar al portapapeles ---------- */

  function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto);
    }
    return new Promise(function (resolver, rechazar) {
      var ta = document.createElement('textarea');
      ta.value = texto;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolver() : rechazar(new Error('sin portapapeles'));
    });
  }

  var etiquetas = {
    titular: 'Nombre', rut: 'RUT', banco: 'Banco',
    tipoCuenta: 'Tipo de cuenta', numeroCuenta: 'N.º de cuenta', email: 'Correo'
  };

  function marcarBoton(boton, textoOriginal) {
    boton.dataset.copiado = 'true';
    boton.textContent = 'Copiado';
    setTimeout(function () {
      boton.dataset.copiado = 'false';
      boton.textContent = textoOriginal;
    }, 1600);
  }

  function prepararCopiado() {
    var t = C.transferencia || {};

    document.querySelectorAll('[data-copiar]').forEach(function (boton) {
      var original = boton.textContent;
      boton.addEventListener('click', function () {
        var clave = boton.dataset.copiar;
        var valor = t[clave] || '';
        if (!valor) return;
        copiarTexto(valor).then(function () {
          marcarBoton(boton, original);
          mostrarAviso(etiquetas[clave] + ' copiado');
        }).catch(function () {
          mostrarAviso('No se pudo copiar. Mantén presionado el texto para copiarlo.', 'error');
        });
      });
    });

    var todo = document.getElementById('copiarTodo');
    if (todo) {
      todo.addEventListener('click', function () {
        var bloque = [
          t.titular, 'RUT: ' + t.rut, t.banco, t.tipoCuenta,
          'Cuenta: ' + t.numeroCuenta, t.email
        ].filter(Boolean).join('\n');
        copiarTexto(bloque).then(function () {
          mostrarAviso('Todos los datos copiados');
        }).catch(function () {
          mostrarAviso('No se pudo copiar automáticamente.', 'error');
        });
      });
    }
  }

  /* ---------- redes sociales ---------- */

  var iconos = {
    facebook:  '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>',
    youtube:   '<path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.7 12 4.7 12 4.7s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 4.8 2.8 2.8 0 0 0 2 2c1.7.5 8.5.5 8.5.5s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-4.8z"/><polygon points="10 15.2 15 12 10 8.8" fill="currentColor" stroke="none"/>',
    tiktok:    '<path d="M16 3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.8V15a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.2A2.8 2.8 0 1 0 13 15V3z"/>',
    whatsapp:  '<path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 21l2.3-5.3A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.6 9.1c.2-.5.4-.5.6-.5h.5c.2 0 .4 0 .6.5l.7 1.6c.1.3 0 .5-.1.7l-.4.5c-.1.2-.3.3-.1.6a6 6 0 0 0 2.8 2.4c.3.1.5 0 .6-.1l.5-.6c.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.4.4a2 2 0 0 1-1.9 1.9 7 7 0 0 1-6.4-6.4 2.4 2.4 0 0 1 0-1.7z" fill="currentColor" stroke="none"/>',
    sitio:     '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>'
  };

  function pintarRedes() {
    var lista = document.getElementById('listaRedes');
    if (!lista) return;
    var redes = (C.redes || []).filter(function (r) { return r.url && r.url.trim(); });

    if (!redes.length) {
      lista.innerHTML = '<li class="redes__vacio">Pronto publicaremos nuestras redes sociales.</li>';
      return;
    }

    lista.innerHTML = redes.map(function (r) {
      var svg = iconos[r.icono] || iconos.sitio;
      return '<li><a class="red" href="' + escapar(r.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svg + '</svg>' +
        '<span>' + escapar(r.nombre) + '</span></a></li>';
    }).join('');
  }

  /* ---------- muro de publicaciones ----------
     Marquesina continua: una sola animación linear sobre
     translate3d, con la lista duplicada para que el ciclo
     no tenga costura. Se pausa al pasar el mouse.           */

  function pintarMuro() {
    var pista = document.getElementById('marquesina');
    var muro = C.muro || {};
    if (!pista) return;

    var posts = (muro.publicaciones || []).filter(function (p) {
      return p && (p.instagram || p.medio);
    });
    var seccion = document.getElementById('muro');

    if (!posts.length) { if (seccion) seccion.hidden = true; return; }

    if (muro.titulo)  document.getElementById('muroTitulo').textContent = muro.titulo;
    if (muro.bajada)  document.getElementById('muroBajada').textContent = muro.bajada;

    var enlace = document.getElementById('muroEnlace');
    if (muro.enlaceRed) {
      enlace.href = muro.enlaceRed;
      enlace.querySelector('span').textContent = muro.etiquetaRed || 'Síguenos';
    } else {
      enlace.hidden = true;
    }

    pista.innerHTML = posts.map(tarjetaPosteo).join('');
    prepararCarrusel();
  }

  /* De cualquier enlace de Instagram saca el código y arma el embed
     oficial. Sirve igual para /p/, /reel/ y /tv/. */
  function codigoInstagram(url) {
    var m = String(url || '').match(/instagram\.com\/(?:[^\/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    return m ? m[1] : '';
  }

  function tarjetaPosteo(p) {
    var codigo = codigoInstagram(p.instagram || p.enlace);

    if (codigo) {
      /* El embed de Instagram trae su propia cabecera, su foto o video
         y su pie. Es la publicación de verdad, no una copia. */
      return '<article class="posteo posteo--ig">' +
               '<div class="posteo__marco posteo__marco--ig">' +
                 '<iframe src="https://www.instagram.com/p/' + escapar(codigo) + '/embed/"' +
                 ' loading="lazy" scrolling="no" frameborder="0"' +
                 ' title="Publicación de Instagram de la iglesia"' +
                 ' allow="encrypted-media; clipboard-write"></iframe>' +
               '</div>' +
             '</article>';
    }

    var esVideo = /\.(mp4|webm|mov)$/i.test(p.medio);
    var medio = esVideo
      ? '<video src="' + escapar(p.medio) + '" autoplay muted loop playsinline preload="metadata"></video>'
      : '<img src="' + escapar(p.medio) + '" alt="' + escapar(p.texto || '') + '" loading="lazy" decoding="async">';

    var marca = esVideo
      ? '<span class="posteo__marca"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="8 5 19 12 8 19"/></svg></span>'
      : '';

    var cuerpo =
      '<div class="posteo__marco">' + medio + marca + '</div>' +
      '<div>' +
        '<p class="posteo__texto">' + escapar(p.texto || '') + '</p>' +
        '<p class="posteo__fecha">' + escapar(p.fecha || '') + '</p>' +
      '</div>';

    return p.enlace
      ? '<a class="posteo" href="' + escapar(p.enlace) + '" target="_blank" rel="noopener noreferrer">' + cuerpo + '</a>'
      : '<div class="posteo">' + cuerpo + '</div>';
  }

  /* Carrusel del muro: avanza solo, se detiene si lo tocas. */
  function prepararCarrusel() {
    var pista  = document.getElementById('muroPista');
    var antes  = document.getElementById('muroAntes');
    var desp   = document.getElementById('muroDespues');
    var seccion = document.getElementById('muro');
    if (!pista || !antes || !desp) return;

    function paso() {
      var t = pista.querySelector('.posteo');
      return t ? t.getBoundingClientRect().width + 16 : 300;
    }
    function mover(dir) {
      pista.scrollBy({ left: dir * paso(), behavior: menosMovimiento.matches ? 'auto' : 'smooth' });
    }
    function estado() {
      antes.disabled = pista.scrollLeft < 8;
      desp.disabled  = pista.scrollLeft > pista.scrollWidth - pista.clientWidth - 8;
    }

    antes.addEventListener('click', function () { mover(-1); frenar(); });
    desp.addEventListener('click',  function () { mover(1);  frenar(); });
    pista.addEventListener('scroll', estado, { passive: true });
    estado();

    if (menosMovimiento.matches) return;

    /* Si la persona interactúa, el avance automático calla un rato.
       Nada peor que una tarjeta que se mueve justo al ir a tocarla. */
    var pausaHasta = 0;
    function frenar() { pausaHasta = Date.now() + 14000; }
    ['pointerdown', 'wheel', 'touchstart', 'focusin'].forEach(function (ev) {
      pista.addEventListener(ev, frenar, { passive: true });
    });
    var visor = pista.parentNode;
    visor.addEventListener('pointerenter', function () { pausaHasta = Infinity; });
    visor.addEventListener('pointerleave', function () { pausaHasta = 0; });

    var reloj = null;
    function tic() {
      if (document.hidden || Date.now() < pausaHasta) return;
      if (pista.scrollLeft >= pista.scrollWidth - pista.clientWidth - 8) {
        pista.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        mover(1);
      }
    }

    if ('IntersectionObserver' in window && seccion) {
      new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting && !reloj) { reloj = setInterval(tic, 5200); }
          else if (!e.isIntersecting && reloj) { clearInterval(reloj); reloj = null; }
        });
      }, { threshold: 0.2 }).observe(seccion);
    } else {
      reloj = setInterval(tic, 5200);
    }
  }

  /* ---------- destellos de la portada ---------- */

  function prepararDestellos() {
    var caja = document.getElementById('destellos');
    if (!caja || menosMovimiento.matches) return;

    var cuantos = window.matchMedia('(max-width: 700px)').matches ? 9 : 16;
    var trozos = [];
    for (var i = 0; i < cuantos; i++) {
      trozos.push(
        '<span class="destello" style="' +
        'left:'   + (Math.random() * 100).toFixed(2) + '%;' +
        'bottom:' + (Math.random() * 52).toFixed(2) + '%;' +
        '--d:'      + (2.5 + Math.random() * 4).toFixed(1) + 'px;' +
        '--dur:'    + (12 + Math.random() * 13).toFixed(1) + 's;' +
        '--espera:' + (Math.random() * 16).toFixed(1) + 's;' +
        '--deriva:' + (Math.random() * 70 - 35).toFixed(0) + 'px"></span>'
      );
    }
    caja.innerHTML = trozos.join('');
  }

  /* ---------- títulos palabra por palabra ---------- */

  function prepararPalabras() {
    var titulos = document.querySelectorAll('[data-palabras]');
    for (var i = 0; i < titulos.length; i++) {
      var el = titulos[i];
      var texto = (el.textContent || '').trim();
      if (!texto) continue;
      var palabras = texto.split(/\s+/);
      var html = '';
      for (var j = 0; j < palabras.length; j++) {
        html += '<span class="palabra" style="--i:' + j + '"><span>' + escapar(palabras[j]) + '</span></span>';
        if (j < palabras.length - 1) html += ' ';
      }
      el.innerHTML = html;
    }

    /* las filas de la tarjeta de datos entran una detrás de otra */
    var grupos = document.querySelectorAll('.escalonado');
    for (var g = 0; g < grupos.length; g++) {
      var hijos = grupos[g].children;
      for (var h = 0; h < hijos.length; h++) hijos[h].style.setProperty('--j', h);
    }
  }

  /* ---------- barra de progreso y parallax ---------- */

  function prepararScroll() {
    var barra = document.getElementById('progresoLectura');
    var medio = document.querySelector('.portada__medio');
    var pendiente = false;

    function pintar() {
      pendiente = false;
      var y = window.scrollY || document.documentElement.scrollTop;
      var alto = document.documentElement.scrollHeight - window.innerHeight;
      if (barra) barra.style.setProperty('--avance', alto > 0 ? Math.min(1, y / alto).toFixed(4) : '0');
      if (medio && !menosMovimiento.matches && y < window.innerHeight * 1.3) {
        medio.style.setProperty('--parallax', (y * 0.16).toFixed(1) + 'px');
      }
    }

    window.addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
    }, { passive: true });
    pintar();
  }

  /* ---------- contador de personas ---------- */

  var cifra = document.getElementById('cifra');
  var mostrado = 0;
  var yaContado = false;

  function animarHasta(destino) {
    if (!cifra) return;
    cifra.dataset.cargando = 'false';

    var inicio = mostrado;
    var delta = destino - inicio;

    if (menosMovimiento.matches || Math.abs(delta) < 1) {
      mostrado = destino;
      cifra.textContent = numero.format(destino);
      return;
    }

    var duracion = 1200;
    var t0 = performance.now();
    function paso(ahora) {
      var p = Math.min(1, (ahora - t0) / duracion);
      var suave = 1 - Math.pow(1 - p, 3);
      cifra.textContent = numero.format(Math.round(inicio + delta * suave));
      if (p < 1) requestAnimationFrame(paso);
      else { mostrado = destino; cifra.textContent = numero.format(destino); }
    }
    requestAnimationFrame(paso);
  }

  function pintarRetratos(cantidad) {
    var lista = document.getElementById('retratos');
    if (!lista) return;
    var fotos = ((C.muro && C.muro.publicaciones) || [])
      .filter(function (p) { return p.medio && !/\.(mp4|webm|mov)$/i.test(p.medio); })
      .slice(0, 4);

    if (!cantidad || !fotos.length) { lista.innerHTML = ''; return; }

    var html = fotos.map(function (f) {
      return '<li><img class="retrato" src="' + escapar(f.medio) + '" alt="" loading="lazy"></li>';
    }).join('');

    var resto = cantidad - fotos.length;
    if (resto > 0) html += '<li class="retrato retrato--mas">+' + numero.format(resto) + '</li>';
    lista.innerHTML = html;
  }

  function pintarResumen(r) {
    var k = C.campania || {};
    var personas = r.personas;

    animarHasta(personas);

    var unidad = document.getElementById('cifraUnidad');
    if (unidad) {
      unidad.textContent = personas === 1
        ? (k.palabraSingular || 'persona')
        : (k.palabraPlural || 'personas');
    }

    pintarRetratos(personas);

    var bloque = document.getElementById('bloqueProgreso');
    if (bloque) {
      if (r.meta > 0) {
        bloque.hidden = false;
        var pct = Math.min(100, Math.round((personas / r.meta) * 100));
        document.getElementById('barraProgreso').style.inlineSize = pct + '%';
        document.getElementById('progresoPct').textContent = pct + '% de la meta';
        document.getElementById('progresoMeta').textContent = numero.format(r.meta) + ' ' + (k.palabraPlural || 'personas');
        bloque.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', String(pct));
      } else {
        bloque.hidden = true;
      }
    }

    var ult = document.getElementById('ultimaActualizacion');
    if (ult) ult.textContent = r.actualizado ? 'Última actualización: ' + fechaLegible(r.actualizado) : '';

    var cant = document.getElementById('totalAportes');
    if (cant) cant.textContent = r.cantidad ? r.cantidad + (r.cantidad === 1 ? ' aporte registrado' : ' aportes registrados') : '';
  }

  function cargarContador() {
    if (!window.Datos) return;
    window.Datos.obtenerResumen().then(pintarResumen).catch(function (e) {
      console.error(e);
      if (cifra) { cifra.dataset.cargando = 'false'; cifra.textContent = '0'; }
      var estado = document.getElementById('estadoVivo');
      if (estado) { estado.textContent = 'No se pudo cargar el contador'; estado.classList.remove('punto-vivo'); }
    });
  }

  /* El conteo arranca cuando la sección entra en pantalla:
     si corre antes, el usuario se pierde la animación. */
  function prepararArranqueContador() {
    var seccion = document.getElementById('recaudado');
    if (!seccion || !('IntersectionObserver' in window)) { cargarContador(); return; }

    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting && !yaContado) { yaContado = true; cargarContador(); obs.disconnect(); }
      });
    }, { threshold: 0.25 });
    obs.observe(seccion);

    /* si nunca entra en pantalla (pantalla muy alta), cargar igual */
    setTimeout(function () { if (!yaContado) { yaContado = true; cargarContador(); } }, 2500);
  }

  /* ---------- cabecera e interacciones ---------- */

  function prepararCabecera() {
    var cab = document.getElementById('cabecera');
    if (!cab) return;
    var alternar = function () { cab.classList.toggle('flotando', window.scrollY > 40); };
    alternar();
    window.addEventListener('scroll', alternar, { passive: true });
  }

  function prepararRevelado() {
    var piezas = document.querySelectorAll('.revelar');
    if (!piezas.length || !('IntersectionObserver' in window)) {
      piezas.forEach(function (p) { p.dataset.visto = 'true'; });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.dataset.visto = 'true'; obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    piezas.forEach(function (p) { obs.observe(p); });

    setTimeout(function () {
      piezas.forEach(function (p) { p.dataset.visto = 'true'; });
    }, 2000);
  }

  /* ---------- arranque ---------- */

  pintarTextos();
  prepararSalmos();
  prepararCopiado();
  pintarRedes();
  pintarMuro();
  prepararPalabras();     /* después de pintar: parte del texto viene de config */
  prepararDestellos();
  prepararScroll();
  prepararCabecera();
  prepararRevelado();
  prepararArranqueContador();

  if (window.Datos) window.Datos.suscribir(function () { if (yaContado) cargarContador(); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && yaContado) cargarContador();
  });
})();
