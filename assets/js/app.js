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

  /* 6 de 60.000 es 0,01%, no 0%. Redondear a entero borraba a las
     personas que ya donaron, que es justo lo contrario de lo que el
     contador quiere contar. Se usan los decimales que hagan falta
     para que la cifra no quede en cero, hasta dos. */
  function porcentajeLegible(p) {
    var decimales = p >= 10 ? 0 : (p >= 1 ? 1 : 2);
    if (p > 0 && p < 0.005) return 'menos de 0,01%';
    return new Intl.NumberFormat('es-CL', {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales
    }).format(p) + '%';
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
      campaniaKicker: k.kicker,
      campaniaTitulo: k.titulo,
      campaniaDescripcion: k.descripcion,
      campaniaDescripcion2: k.descripcion2
    };
    document.querySelectorAll('[data-campo]').forEach(function (el) {
      var v = mapa[el.dataset.campo];
      if (v) el.textContent = v;
    });

    ['titular', 'rut', 'banco', 'tipoCuenta', 'numeroCuenta', 'email'].forEach(function (clave) {
      var el = document.getElementById('val' + clave.charAt(0).toUpperCase() + clave.slice(1));
      if (el && t[clave]) el.textContent = t[clave];
    });

    /* El segundo párrafo es opcional: sin texto en config.js se va
       entero, porque el bucle de arriba solo escribe lo que existe y
       si no dejaría a la vista el texto de ejemplo del HTML. */
    var bajada2 = document.getElementById('campaniaBajada2');
    if (bajada2) bajada2.hidden = !k.descripcion2;

    if (i.nombre) document.title = i.nombre;

    pintarIdentidad();
    pintarInvitacion();
    pintarLugar();
  }

  /* ---------- invitación a donar ---------- */

  /* ---------- visión y misión (debajo de la portada) ---------- */

  function pintarIdentidad() {
    var d = C.identidad || {};
    var caja = document.getElementById('identidad');
    if (!caja) return;

    var v = d.vision || {}, m = d.mision || {};

    /* Sin ninguno de los dos textos no hay nada que mostrar: la
       sección se va entera en vez de dejar un hueco oscuro. */
    if (!v.texto && !m.texto) { caja.hidden = true; return; }

    function poner(id, texto) {
      var el = document.getElementById(id);
      if (el && texto) el.textContent = texto;
    }
    poner('identidadKicker', d.kicker);
    poner('visionTitulo', v.titulo);
    poner('visionTexto', v.texto);
    poner('misionTitulo', m.titulo);
    poner('misionTexto', m.texto);

    /* Si solo escribieron uno, el otro se va y el que queda se
       centra, en vez de quedar media sección en blanco. */
    document.getElementById('bloqueVision').hidden = !v.texto;
    document.getElementById('bloqueMision').hidden = !m.texto;
  }

  function pintarInvitacion() {
    var v = C.invitacion || {};
    var caja = document.getElementById('invita');
    if (!caja) return;

    /* Sin nada que decir el recuadro se va entero; con una sola de
       las tres cosas se queda, y las otras dos se esconden para no
       dejar huecos ni márgenes sueltos. */
    if (!v.titulo && !v.texto && !v.versiculo) { caja.hidden = true; return; }
    caja.hidden = false;

    var t = document.getElementById('invitaTitulo');
    if (t) { t.textContent = v.titulo || ''; t.hidden = !v.titulo; }
    var x = document.getElementById('invitaTexto');
    if (x) { x.textContent = v.texto || ''; x.hidden = !v.texto; }

    var cita = document.getElementById('invitaCita');
    if (cita) {
      if (v.versiculo) {
        document.getElementById('invitaVersiculo').textContent = '«' + v.versiculo + '»';
        document.getElementById('invitaRef').textContent = v.referencia || '';
        cita.hidden = false;
      } else {
        cita.hidden = true;
      }
    }
  }

  /* ---------- dónde estamos (en el pie) ----------
     El mapa se arma con la dirección de config.js: el iframe la
     muestra y la capa de encima abre Google Maps en ella. Sin
     dirección, el bloque entero no aparece. */

  function pintarLugar() {
    var l = C.lugar || {};
    var caja = document.getElementById('pieLugar');
    if (!caja) return;

    if (!l.direccion) { caja.hidden = true; return; }

    var completa = [l.direccion, l.comuna, 'Chile'].filter(Boolean).join(', ');
    var visible = [l.direccion, l.comuna].filter(Boolean).join(', ');

    var dir = document.getElementById('lugarDireccion');
    if (dir) dir.textContent = visible;

    var marco = document.getElementById('lugarMarco');
    if (marco) {
      /* iwloc= vacío apaga la tarjeta que Google abre sobre el mapa:
         en un mapa de este porte la taparía entera. */
      marco.src = 'https://www.google.com/maps?q=' + encodeURIComponent(completa) +
                  '&z=16&hl=es&iwloc=&output=embed';
      marco.title = 'Mapa de ' + visible;
    }

    var enlace = document.getElementById('lugarEnlace');
    if (enlace) {
      enlace.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(completa);
      enlace.setAttribute('aria-label', 'Abrir ' + visible + ' en Google Maps');
    }

    caja.hidden = false;
  }

  /* ---------- salmos rotativos ----------
     Entrada y salida con transform + opacity, curva ease-out
     fuerte, 620ms. Con prefers-reduced-motion queda solo el
     fundido. Se detiene cuando la pestaña no está a la vista.  */

  var salmos = {
    lista: [], indice: 0, reloj: null, contenedor: null, pasos: null,
    riel: null, volviendo: false
  };

  function prepararSalmos() {
    salmos.contenedor = $('#salmos');
    salmos.pasos = $('#salmosPasos');
    if (!salmos.contenedor) return;

    salmos.lista = (C.versiculos || []).filter(function (v) { return v && v.texto; });
    if (!salmos.lista.length) { salmos.contenedor.hidden = true; if (salmos.pasos) salmos.pasos.hidden = true; return; }

    /* Al final va una COPIA del primero. Así el riel puede seguir
       caminando hacia adelante después del último y, cuando llega a
       la copia, vuelve al principio sin animación: como la tarjeta es
       la misma, el salto no se ve y la rueda parece infinita. */
    var enRueda = salmos.lista.concat(salmos.lista.length > 1 ? [salmos.lista[0]] : []);

    salmos.contenedor.innerHTML =
      '<div class="salmos__riel" id="salmosRiel">' +
      enRueda.map(function (v, n) {
        return '<blockquote class="salmo" data-activo="' + (n === 0 ? 'true' : 'false') + '"' +
          (n === salmos.lista.length ? ' aria-hidden="true"' : '') + '>' +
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
    if (!piezas.length || salmos.volviendo) return;
    if (destino === salmos.indice) return;

    /* el riel camina: una tarjeta entra por un lado y la otra sale por el otro */
    if (salmos.riel) {
      salmos.riel.style.transform = 'translate3d(' + (-destino * 100) + '%, 0, 0)';
    }
    piezas[salmos.indice].dataset.activo = 'false';
    piezas[destino].dataset.activo = 'true';
    salmos.indice = destino;

    var ultimo = salmos.lista.length;          /* el índice de la copia */
    marcarPaso(destino === ultimo ? 0 : destino);

    /* Llegamos a la copia del primero: en cuanto la tarjeta termina de
       entrar, el riel salta al principio con las transiciones apagadas.
       En pantalla no cambia nada, porque es el mismo versículo. */
    if (destino === ultimo) {
      salmos.volviendo = true;
      setTimeout(function () {
        salmos.contenedor.classList.add('salmos--salto');
        salmos.riel.style.transform = 'translate3d(0, 0, 0)';
        piezas[ultimo].dataset.activo = 'false';
        piezas[0].dataset.activo = 'true';
        void salmos.riel.offsetWidth;          /* obliga a repintar ya */
        salmos.contenedor.classList.remove('salmos--salto');
        salmos.indice = 0;
        salmos.volviendo = false;
      }, 880);                                  /* el riel tarda 820ms */
    }
  }

  function marcarPaso(n) {
    if (!salmos.pasos) return;
    salmos.pasos.querySelectorAll('[data-ir]').forEach(function (b) {
      b.dataset.activo = Number(b.dataset.ir) === n ? 'true' : 'false';
    });
  }

  function arrancarSalmos() {
    clearInterval(salmos.reloj);
    var cada = Math.max(2.5, Number(C.versiculosIntervalo || 9)) * 1000;
    salmos.reloj = setInterval(function () {
      /* nunca da la vuelta con un módulo: avanza siempre hacia adelante,
         y la copia del final se encarga de cerrar la rueda */
      irASalmo(salmos.indice + 1);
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

  var VISTO =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"' +
    ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="20 6 9 17 4 12"/></svg>';

  /* El botón guarda sus dos caras una encima de la otra. Antes el texto
     saltaba de «Copiar» a «Copiado» de golpe; ahora una sube y se va
     mientras la otra entra desde abajo. */
  function vestirBoton(boton) {
    var pedir = boton.textContent.trim() || 'Copiar';
    boton.classList.add('copiar--doble');
    boton.innerHTML =
      '<span class="copiar__cara copiar__cara--pedir">' + escapar(pedir) + '</span>' +
      '<span class="copiar__cara copiar__cara--hecho">' + VISTO + 'Copiado</span>';
    return pedir;
  }

  function marcarBoton(boton) {
    boton.dataset.copiado = 'true';
    clearTimeout(boton._reloj);
    boton._reloj = setTimeout(function () { boton.dataset.copiado = 'false'; }, 1800);
  }

  function prepararCopiado() {
    var t = C.transferencia || {};

    document.querySelectorAll('[data-copiar]').forEach(function (boton) {
      vestirBoton(boton);
      boton.addEventListener('click', function () {
        var clave = boton.dataset.copiar;
        var valor = t[clave] || '';
        if (!valor) return;
        copiarTexto(valor).then(function () {
          marcarBoton(boton);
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

    /* Van solo las publicaciones de verdad. Las copias que hagan falta
       para que la cinta nunca quede vacía las saca prepararCinta según
       el ancho de la pantalla: en el celular no copia ninguna. */
    pista.innerHTML = posts.map(tarjetaPosteo).join('');
    prepararCinta();
  }

  /* De cualquier enlace de Instagram saca el código y arma el embed
     oficial. Sirve igual para /p/, /reel/ y /tv/. */
  function codigoInstagram(url) {
    var m = String(url || '').match(/instagram\.com\/(?:[^\/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    return m ? m[1] : '';
  }

  function tarjetaPosteo(p) {
    var codigo = codigoInstagram(p.instagram || p.enlace);
    var enlace = p.instagram || p.enlace ||
                 (codigo ? 'https://www.instagram.com/p/' + codigo + '/' : '');

    /* Sin foto propia, se cae al recuadro oficial de Instagram: la
       publicación de verdad, con su pie y sus «me gusta». Es el plan B,
       porque viene de otro dominio y el navegador solo lo mueve de a un
       píxel entero: en una cinta lenta eso se ve a tirones. */
    if (!p.medio && codigo) {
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
      : '<img src="' + escapar(p.medio) + '" alt="' + escapar(p.texto || 'Publicación de la iglesia') + '"' +
        ' width="640" height="800" decoding="async">';

    /* El triángulo avisa que detrás hay un video (un reel) */
    var marca = (esVideo || p.reel)
      ? '<span class="posteo__marca"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="8 5 19 12 8 19"/></svg></span>'
      : '';

    var pie = p.fecha ? '<p class="posteo__fecha">' + escapar(p.fecha) + '</p>' : '';
    var cuerpo =
      '<div class="posteo__marco">' + medio + marca + '</div>' +
      '<div>' +
        '<p class="posteo__texto">' + escapar(p.texto || '') + '</p>' + pie +
      '</div>';

    return enlace
      ? '<a class="posteo" href="' + escapar(enlace) + '" target="_blank" rel="noopener noreferrer">' + cuerpo + '</a>'
      : '<div class="posteo">' + cuerpo + '</div>';
  }

  /* La cinta del muro.

     No se anima la fila entera, sino cada tarjeta: para una posición
     dada, la tarjeta i va en ((i*paso - pos) módulo largo), y la que
     se sale por un lado vuelve a entrar por el otro. Dos ventajas:
     no hay salto cuando el bucle vuelve a empezar, y cada tarjeta es
     una capa aparte para el navegador, de modo que los recuadros de
     Instagram —que son de otro dominio— se deslizan en vez de avanzar
     a saltos de un píxel.

     La velocidad va en píxeles por segundo, no en segundos de vuelta,
     así no cambia el ritmo si un día hay más o menos publicaciones. */
  function prepararCinta() {
    var pista = document.getElementById('marquesina');
    var visor = document.getElementById('muroPista');
    if (!pista || !visor) return;

    /* Quien pidió menos movimiento la ve quieta y la corre a mano:
       el CSS deja el visor con barra de desplazamiento. */
    if (menosMovimiento.matches) return;

    var originales = Array.prototype.slice.call(pista.children);
    if (originales.length < 2) return;

    var piezas = [], paso = 0, largo = 0, anchoVisor = 0, pos = 0;

    function pintar() {
      if (!largo) return;
      pos = ((pos % largo) + largo) % largo;
      for (var i = 0; i < piezas.length; i++) {
        var x = (((i * paso - pos) % largo) + largo) % largo;
        if (x > largo - paso) x -= largo;   /* la que ya pasó espera por la izquierda */
        piezas[i].style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      }
    }

    function copiar() {
      originales.forEach(function (n) {
        var c = n.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.classList.add('posteo--copia');
        /* las copias no se tabulan: el teclado recorre las de verdad */
        var dentro = c.querySelectorAll('a, button, iframe, [tabindex]');
        for (var k = 0; k < dentro.length; k++) dentro[k].setAttribute('tabindex', '-1');
        pista.appendChild(c);
      });
    }

    function medir() {
      pista.classList.remove('cinta-medida');
      pista.style.height = '';
      piezas.forEach(function (n) { n.style.transform = ''; });

      anchoVisor = visor.clientWidth;
      var ancho = originales[0].getBoundingClientRect().width;
      if (!ancho) return;
      paso = ancho + (parseFloat(getComputedStyle(pista).columnGap) || 0);

      /* tantas copias como hagan falta para cubrir el visor y una más
         a cada lado; en una pantalla angosta no hace falta ninguna */
      for (var k = 0; k < 4 && pista.children.length * paso < anchoVisor + 2 * paso; k++) copiar();

      piezas = Array.prototype.slice.call(pista.children);
      largo = piezas.length * paso;

      var cs = getComputedStyle(pista);
      var arriba = parseFloat(cs.paddingTop) || 0;
      var abajo  = parseFloat(cs.paddingBottom) || 0;
      var alto = 0;
      piezas.forEach(function (n) { alto = Math.max(alto, n.getBoundingClientRect().height); });

      pista.style.setProperty('--ancho', ancho + 'px');
      pista.style.setProperty('--pt', arriba + 'px');
      pista.style.setProperty('--alto', Math.ceil(alto) + 'px');
      pista.style.height = Math.ceil(alto + arriba + abajo) + 'px';
      pista.classList.add('cinta-medida');
      pintar();
    }

    medir();
    window.addEventListener('resize', function () {
      if (visor.clientWidth !== anchoVisor) medir();
    });
    /* el alto cambia cuando los recuadros de Instagram terminan de cargar */
    window.addEventListener('load', medir);
    setTimeout(medir, 2500);

    var enCelular = window.matchMedia('(max-width: 767px)');
    var LENTO = 0.3;                     /* con el mouse encima: sigue, más despacio */
    var antes = 0, encima = false, foco = false, visible = true;
    var arrastre = null, movio = false, espera = 0, inercia = 0, hist = [];

    function velocidad() { return enCelular.matches ? 24 : 38; }   /* píxeles por segundo */
    function objetivo() {
      if (foco || !visible || document.hidden || performance.now() < espera) return 0;
      return -velocidad() * (encima ? LENTO : 1);                  /* negativa: avanza hacia la izquierda */
    }

    var vAhora = -velocidad();

    function latido(t) {
      var dt = antes ? Math.min(50, t - antes) / 1000 : 0;
      antes = t;
      if (largo > 0 && !arrastre) {
        if (Math.abs(inercia) > 15) {
          pos += inercia * dt;
          inercia *= Math.exp(-dt * 3.2);
          pintar();
          espera = Math.max(espera, performance.now() + 1500);
          vAhora = 0;
        } else {
          inercia = 0;
          /* la velocidad real persigue a la buscada: ni frenazo ni tirón */
          vAhora += (objetivo() - vAhora) * (1 - Math.exp(-dt * 3));
          if (Math.abs(vAhora) > 0.02) { pos -= vAhora * dt; pintar(); }
        }
      }
      requestAnimationFrame(latido);
    }
    requestAnimationFrame(latido);

    /* El recuadro de Instagram se traga el mouse por dentro, pero entrar
       y salir del visor sí avisa, que es lo que necesitamos. */
    visor.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') encima = true; });
    visor.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') encima = false; });
    visor.addEventListener('focusin',  function () { foco = true; });
    visor.addEventListener('focusout', function () { foco = false; });

    /* arrastrar con el mouse o deslizar con el dedo, con inercia */
    visor.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      arrastre = { x: e.clientX, pos: pos, id: e.pointerId };
      movio = false; inercia = 0; vAhora = 0;
      hist = [[performance.now(), 0]];
    });
    window.addEventListener('pointermove', function (e) {
      if (!arrastre || e.pointerId !== arrastre.id) return;
      var d = e.clientX - arrastre.x;
      if (!movio) {
        if (Math.abs(d) < 6) return;
        movio = true;
        visor.classList.add('arrastrando');
        try { visor.setPointerCapture(e.pointerId); } catch (err) {}
      }
      hist.push([performance.now(), d]);
      if (hist.length > 6) hist.shift();
      pos = arrastre.pos - d;
      pintar();
    }, { passive: true });

    function soltar(e) {
      if (!arrastre || (e && e.pointerId !== arrastre.id)) return;
      var fue = movio, tipo = e && e.pointerType;
      arrastre = null;
      visor.classList.remove('arrastrando');
      if (fue) {
        var a = hist[0], b = hist[hist.length - 1];
        var dtm = Math.max(16, b[0] - a[0]);
        if (tipo !== 'mouse' && performance.now() - b[0] < 120) {
          inercia = Math.max(-2500, Math.min(2500, -(b[1] - a[1]) / dtm * 1000));
        }
        if (tipo === 'mouse') {
          try { encima = visor.matches(':hover'); } catch (err) { encima = false; }
        }
      }
      espera = performance.now() + 1800;
    }
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    /* si venía arrastrando, el clic de soltar no debe abrir nada */
    visor.addEventListener('click', function (e) {
      if (movio) { e.preventDefault(); e.stopPropagation(); movio = false; }
    }, true);
    visor.addEventListener('dragstart', function (e) { e.preventDefault(); });

    /* fuera de la pantalla no gasta batería */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; },
        { rootMargin: '200px 0px' }).observe(visor);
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

  var personasVistas = null;

  function pintarResumen(r) {
    var k = C.campania || {};
    var personas = r.personas;

    /* Si el número sube con la página ya abierta, es que alguien acaba
       de donar: la cifra se enciende una vez para contarlo. La primera
       carga no cuenta, claro, que ahí sube desde cero. */
    if (cifra && personasVistas !== null && personas > personasVistas) {
      cifra.dataset.nueva = 'false';
      void cifra.offsetWidth;            /* reinicia la animación */
      cifra.dataset.nueva = 'true';
    }
    personasVistas = personas;

    animarHasta(personas);

    var unidad = document.getElementById('cifraUnidad');
    if (unidad) {
      unidad.textContent = personas === 1
        ? (k.palabraSingular || 'persona')
        : (k.palabraPlural || 'personas');
    }

    var bloque = document.getElementById('bloqueProgreso');
    if (bloque) {
      if (r.meta > 0) {
        bloque.hidden = false;
        var pct = Math.min(100, (personas / r.meta) * 100);
        document.getElementById('barraProgreso').style.inlineSize = pct.toFixed(3) + '%';
        document.getElementById('progresoPct').textContent = porcentajeLegible(pct) + ' de la meta';
        document.getElementById('progresoMeta').textContent = numero.format(r.meta) + ' ' + (k.palabraPlural || 'personas');
        bloque.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', String(Math.round(pct)));

        /* Lo primero que se lee no es el porcentaje sino cuántas
           faltan: es la cifra que mueve a alguien a donar. */
        var faltan = document.getElementById('progresoFaltan');
        if (faltan) {
          var n = Math.max(0, r.meta - personas);
          faltan.textContent = n === 0
            ? '¡Meta alcanzada! Gracias a cada persona que dio su ofrenda.'
            : 'Faltan ' + numero.format(n) + ' ' +
              (n === 1 ? (k.palabraSingular || 'persona') : (k.palabraPlural || 'personas')) +
              ' para llegar a ' + numero.format(r.meta) + '.';
          faltan.dataset.lograda = n === 0 ? 'true' : 'false';
        }
      } else {
        bloque.hidden = true;
      }
    }

    /* El aviso de cada cuánto se actualiza. Se escribe en el panel. */
    var nota = document.getElementById('notaDia');
    if (nota) {
      var texto = (r.nota || '').trim();
      if (texto) {
        document.getElementById('notaDiaTexto').textContent = texto;
        nota.hidden = false;
      } else {
        nota.hidden = true;
      }
    }

  }

  function cargarContador() {
    if (!window.Datos) return;
    window.Datos.obtenerResumen().then(pintarResumen).catch(function (e) {
      console.error(e);
      if (cifra) { cifra.dataset.cargando = 'false'; cifra.textContent = '0'; }
      var unidad = document.getElementById('cifraUnidad');
      if (unidad) unidad.textContent = 'no se pudo cargar el contador';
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

  /* la deja a mano para que el menú del celular pueda devolver la
     cabecera a lo que le toque al cerrarse */
  var ajustarCabecera = function () {};

  function prepararCabecera() {
    var cab = document.getElementById('cabecera');
    if (!cab) return;
    ajustarCabecera = function () { cab.classList.toggle('flotando', window.scrollY > 40); };
    ajustarCabecera();
    window.addEventListener('scroll', ajustarCabecera, { passive: true });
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

  /* ---------- menú del celular ---------- */

  function prepararMenu() {
    var boton = document.getElementById('menuBoton');
    var panel = document.getElementById('menuMovil');
    if (!boton || !panel) return;

    /* Los enlaces se copian del menú de siempre: así no hay dos listas
       que mantener, y si mañana cambia uno, cambia en los dos. */
    var enlaces = document.querySelectorAll('.nav .nav__enlace:not(.nav__enlace--cta)');
    if (!enlaces.length) return;
    Array.prototype.forEach.call(enlaces, function (a, n) {
      var copia = a.cloneNode(true);
      copia.className = '';
      copia.style.setProperty('--i', n);
      panel.appendChild(copia);
    });

    var cerrando = null;

    function abrir() {
      clearTimeout(cerrando);
      panel.hidden = false;
      void panel.offsetWidth;              /* para que la transición arranque */
      panel.dataset.abierto = 'true';
      boton.setAttribute('aria-expanded', 'true');
      boton.setAttribute('aria-label', 'Cerrar el menú');
      document.getElementById('cabecera').classList.add('flotando');
    }

    function cerrar() {
      if (boton.getAttribute('aria-expanded') !== 'true') return;
      panel.dataset.abierto = 'false';
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', 'Abrir el menú');
      /* se esconde recién cuando termina de irse, para que se vea salir */
      cerrando = setTimeout(function () { panel.hidden = true; }, 260);
      ajustarCabecera();                   /* devuelve la cabecera a lo que toque */
    }

    boton.addEventListener('click', function () {
      boton.getAttribute('aria-expanded') === 'true' ? cerrar() : abrir();
    });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#menuMovil') && !e.target.closest('#menuBoton')) cerrar();
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) cerrar(); });
  }

  /* ---------- la tarjeta de datos se pliega ---------- */

  function prepararPlegado() {
    var boton = document.getElementById('desplegarDatos');
    var caja = document.getElementById('plegableDatos');
    if (!boton || !caja) return;
    var texto = boton.querySelector('.desplegar__texto');

    function poner(abierto) {
      caja.dataset.abierto = abierto ? 'true' : 'false';
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      if (texto) texto.textContent = abierto ? 'Ocultar los datos' : 'Ver los datos para transferir';
    }

    boton.addEventListener('click', function () {
      poner(caja.dataset.abierto !== 'true');
    });

    /* Los datos arrancan siempre plegados, incluso llegando desde
       «Quiero donar»: que se abran solos deja la página distinta
       según por dónde entraste, y eso confunde más de lo que ayuda.
       Abrirlos es decisión de quien mira. */
    poner(false);
  }

  /* ---------- el brillo del arco, una sola vez ---------- */

  function prepararArco() {
    var arco = document.getElementById('arco');
    if (!arco || menosMovimiento.matches || !('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      arco.dataset.brillo = 'true';
      obs.disconnect();
    }, { threshold: 0.5 });
    obs.observe(arco);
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
  prepararMenu();
  prepararPlegado();
  prepararArco();
  prepararRevelado();
  prepararArranqueContador();

  if (window.Datos) window.Datos.suscribir(function () { if (yaContado) cargarContador(); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && yaContado) cargarContador();
  });
})();
