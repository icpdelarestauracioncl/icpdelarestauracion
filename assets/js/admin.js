/* ============================================================
   Panel de administración del contador.
   ============================================================ */

(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var D = window.Datos;

  var pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
  var miles = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });

  function enPesos(n) { return pesos.format(Math.round(Number(n) || 0)); }

  function aNumero(texto) {
    var limpio = String(texto == null ? '' : texto).replace(/[^\d-]/g, '');
    if (limpio === '' || limpio === '-') return NaN;
    return parseInt(limpio, 10);
  }

  function fechaCorta(valor) {
    if (!valor) return '';
    var d = new Date(String(valor).length === 10 ? valor + 'T12:00:00' : valor);
    if (isNaN(d)) return String(valor);
    return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function hoy() {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  /* ---------- avisos ---------- */

  var aviso = $('#aviso'), avisoTexto = $('#avisoTexto'), reloj;

  function mostrarAviso(texto, tono) {
    avisoTexto.textContent = texto;
    aviso.dataset.tono = tono || 'ok';
    aviso.dataset.visible = 'true';
    clearTimeout(reloj);
    reloj = setTimeout(function () { aviso.dataset.visible = 'false'; }, 2600);
  }

  function mostrarError(el, mensaje) {
    el.textContent = mensaje || '';
  }

  /* ---------- hoja de confirmación ----------
     Devuelve una promesa que se resuelve con true o false, igual que
     el window.confirm del navegador, pero sin sacarte de la app. */

  var hoja = $('#hoja');
  var resolverHoja = null;

  function confirmar(titulo, texto, textoSi) {
    $('#hojaTitulo').textContent = titulo;
    $('#hojaTexto').textContent = texto;
    $('#hojaSi').textContent = textoSi || 'Eliminar';

    var antes = document.activeElement;
    hoja.hidden = false;
    hoja.dataset.abriendo = 'true';
    $('#hojaSi').focus();

    return new Promise(function (listo) {
      resolverHoja = function (respuesta) {
        resolverHoja = null;
        hoja.hidden = true;
        hoja.dataset.abriendo = 'false';
        if (antes && antes.focus) antes.focus();
        listo(respuesta);
      };
    });
  }

  function prepararHoja() {
    $('#hojaSi').addEventListener('click', function () { if (resolverHoja) resolverHoja(true); });
    hoja.addEventListener('click', function (e) {
      if (e.target.closest('[data-cerrar-hoja]') && resolverHoja) resolverHoja(false);
    });
    /* Escape cierra, como cualquier diálogo */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && resolverHoja) resolverHoja(false);
    });
  }

  function textoDeError(e) {
    var m = (e && e.message) || '';
    if (/Invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
    if (/Email not confirmed/i.test(m))      return 'La cuenta aún no confirma su correo.';
    if (/row-level security|violates/i.test(m)) return 'Tu cuenta no tiene permiso para escribir. Revisa las políticas en Supabase.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Sin conexión con el servidor. Revisa tu internet.';
    return m || 'Ocurrió un error inesperado.';
  }

  /* ---------- pantallas ---------- */

  var pantallaAcceso = $('#pantallaAcceso');
  var pantallaPanel  = $('#pantallaPanel');

  function abrirPanel(usuario) {
    pantallaAcceso.hidden = true;
    pantallaPanel.hidden = false;
    if (usuario && usuario.email) $('#barraUsuario').textContent = usuario.email;
    $('#avisoModo').hidden = D.enLaNube;
    $('#fecha').value = hoy();
    refrescar();
    D.suscribir(refrescar);
  }

  function abrirAcceso() {
    pantallaPanel.hidden = true;
    pantallaAcceso.hidden = false;
    $('#email').focus();
  }

  /* ---------- carga ---------- */

  var metaActual = 0;
  var personasActuales = 0;

  /* Lo que va a decir la portada, escrito aquí mismo mientras se
     teclea la meta: así no hay que ir al sitio a comprobarlo. */
  function pintarVistaFaltan() {
    var caja = $('#vistaFaltan');
    if (!caja) return;
    var meta = aNumero($('#meta').value);
    if (!Number.isFinite(meta) || meta <= 0) { caja.hidden = true; return; }
    var faltan = Math.max(0, meta - personasActuales);
    caja.textContent = faltan === 0
      ? 'En la portada: «¡Meta alcanzada!»'
      : 'En la portada: «Faltan ' + miles.format(faltan) +
        (faltan === 1 ? ' persona' : ' personas') + ' para llegar a ' + miles.format(meta) + '.»';
    caja.hidden = false;
  }

  function refrescar() {
    return D.obtenerResumen().then(function (r) {
      metaActual = r.meta || 0;
      $('#totalPersonas').textContent = miles.format(r.personas);
      $('#totalPanel').textContent = enPesos(r.total);

      var linea = $('#metaLinea');
      if (metaActual > 0) {
        var pct = Math.min(100, Math.round((r.personas / metaActual) * 100));
        linea.textContent = pct + '% de la meta de ' + miles.format(metaActual) + ' personas' +
          ' · ' + r.cantidad + (r.cantidad === 1 ? ' movimiento' : ' movimientos');
      } else {
        linea.textContent = r.cantidad + (r.cantidad === 1 ? ' movimiento registrado' : ' movimientos registrados');
      }

      var campoMeta = $('#meta');
      if (document.activeElement !== campoMeta) {
        campoMeta.value = metaActual ? miles.format(metaActual) : '';
      }

      var campoNota = $('#nota');
      if (document.activeElement !== campoNota) campoNota.value = r.nota || '';

      personasActuales = r.personas;
      pintarVistaFaltan();
      pintarTabla(r.movimientos || []);
    }).catch(function (e) {
      mostrarAviso(textoDeError(e), 'error');
    });
  }

  /* Los ids que ya estaban en la tabla la vez anterior. La tabla se
     vuelve a dibujar entera en cada cambio, así que sin esto no habría
     forma de saber cuál fila es la recién llegada. */
  var idsVistos = null;

  function pintarTabla(movs) {
    var cuerpo = $('#cuerpoTabla');
    var vacio  = $('#tablaVacia');

    if (!movs.length) {
      cuerpo.innerHTML = '';
      vacio.hidden = false;
      idsVistos = {};
      return;
    }
    vacio.hidden = true;

    var primeraVez = idsVistos === null;
    var antes = idsVistos || {};
    var ahora = {};
    movs.forEach(function (m) { ahora[String(m.id)] = true; });

    cuerpo.innerHTML = movs.map(function (m) {
      var monto = Number(m.monto || 0);
      var personas = Number(m.personas);
      if (!Number.isFinite(personas)) personas = 1;
      var detalle = m.detalle ? escapar(m.detalle) : '<span style="color:var(--tinta-suave)">Sin detalle</span>';
      var nueva = !primeraVez && !antes[String(m.id)];
      return '<tr' + (nueva ? ' data-nueva="true"' : '') + '>' +
        '<td class="col-fecha">' + fechaCorta(m.fecha) + '</td>' +
        '<td class="col-detalle">' + detalle + '</td>' +
        /* data-etiqueta es lo que el CSS escribe delante del dato
           cuando la fila se convierte en ficha, ya que ahí no hay
           encabezado de columna que mirar. */
        '<td class="col-monto col-personas' + (personas < 0 ? ' negativo' : '') + '" data-etiqueta="Personas">' +
          (personas > 0 ? '+' : '') + miles.format(personas) + '</td>' +
        '<td class="col-monto col-dinero' + (monto < 0 ? ' negativo' : '') + '" data-etiqueta="Monto">' +
          (monto ? enPesos(monto) : '—') + '</td>' +
        '<td class="col-acciones"><button class="borrar" type="button" data-borrar="' + escapar(String(m.id)) + '">Eliminar</button></td>' +
        '</tr>';
    }).join('');

    idsVistos = ahora;
  }

  function escapar(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- acciones ---------- */

  function prepararAcceso() {
    $('#formAcceso').addEventListener('submit', function (e) {
      e.preventDefault();
      mostrarError($('#errorAcceso'), '');
      var boton = $('#botonEntrar');
      boton.disabled = true;
      boton.textContent = 'Entrando…';

      D.entrar($('#email').value.trim(), $('#clave').value).then(function (usuario) {
        $('#clave').value = '';
        abrirPanel(usuario);
        mostrarAviso('Sesión iniciada');
      }).catch(function (err) {
        mostrarError($('#errorAcceso'), textoDeError(err));
      }).finally(function () {
        boton.disabled = false;
        boton.textContent = 'Entrar';
      });
    });

    $('#botonSalir').addEventListener('click', function () {
      D.salir().finally(function () {
        if (D.enLaNube) abrirAcceso();
        else window.location.href = 'index.html';
      });
    });
  }

  function prepararFormularios() {
    /* separadores de miles mientras se escribe */
    ['#monto', '#meta', '#personas'].forEach(function (sel) {
      var campo = $(sel);
      campo.addEventListener('input', function () {
        var negativo = campo.value.trim().charAt(0) === '-';
        var n = aNumero(campo.value);
        campo.value = isNaN(n) ? (negativo ? '-' : '') : miles.format(Math.abs(n)).replace(/^/, (n < 0 || negativo) ? '-' : '');
      });
    });

    /* atajos de monto */
    var atajos = [1000, 5000, 10000, 20000, 50000];
    $('#atajosMonto').innerHTML = atajos.map(function (v) {
      return '<button class="atajo" type="button" data-sumar="' + v + '">+' + miles.format(v) + '</button>';
    }).join('');

    $('#atajosMonto').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sumar]');
      if (!b) return;
      var actual = aNumero($('#monto').value);
      var nuevo = (isNaN(actual) ? 0 : actual) + Number(b.dataset.sumar);
      $('#monto').value = miles.format(nuevo);
      $('#monto').focus();
    });

    /* registrar movimiento */
    /* + y − del campo de personas */
    document.querySelectorAll('[data-sumar-personas]').forEach(function (b) {
      b.addEventListener('click', function () {
        var actual = aNumero($('#personas').value);
        if (isNaN(actual)) actual = 0;
        $('#personas').value = miles.format(actual + Number(b.dataset.sumarPersonas));
      });
    });

    $('#formMovimiento').addEventListener('submit', function (e) {
      e.preventDefault();
      mostrarError($('#errorMovimiento'), '');

      var personas = aNumero($('#personas').value);
      var monto = aNumero($('#monto').value);
      if (isNaN(personas)) personas = 0;
      if (isNaN(monto)) monto = 0;

      /* El monto es obligatorio: sin él el registro interno queda
         cojo y después no hay manera de saber cuánto entró ese día.
         En la portada nunca se publica, solo se guarda aquí. */
      if (monto === 0) {
        mostrarError($('#errorMovimiento'), 'Escribe el monto en pesos. Es obligatorio, aunque no se publique.');
        $('#monto').focus();
        $('#monto').select();
        return;
      }

      if (personas === 0) {
        mostrarError($('#errorMovimiento'), 'Escribe cuántas personas donaron.');
        $('#personas').focus();
        return;
      }

      var boton = $('#botonGuardar');
      boton.disabled = true;
      boton.textContent = 'Guardando…';

      D.agregarMovimiento({
        personas: personas,
        monto: monto,
        detalle: $('#detalle').value,
        fecha: $('#fecha').value || hoy()
      }).then(function () {
        $('#personas').value = '1';
        $('#monto').value = '';
        $('#detalle').value = '';
        $('#fecha').value = hoy();
        var resumen = (personas > 0 ? '+' : '') + miles.format(personas) +
          (Math.abs(personas) === 1 ? ' persona' : ' personas');
        mostrarAviso('Registrado: ' + resumen);
        return refrescar();
      }).catch(function (err) {
        mostrarError($('#errorMovimiento'), textoDeError(err));
      }).finally(function () {
        boton.disabled = false;
        boton.textContent = 'Sumar al contador';
      });
    });

    /* la vista previa sigue a lo que se escribe */
    $('#meta').addEventListener('input', pintarVistaFaltan);

    var campoNota = $('#nota');
    function contarNota() {
      $('#notaRestan').textContent = campoNota.value.length
        ? 'Quedan ' + (240 - campoNota.value.length) + ' caracteres.'
        : '';
    }
    campoNota.addEventListener('input', contarNota);

    /* meta y aviso, en un solo guardado */
    $('#formMeta').addEventListener('submit', function (e) {
      e.preventDefault();
      mostrarError($('#errorMeta'), '');
      var valor = aNumero($('#meta').value);
      if (isNaN(valor)) valor = 0;
      if (valor < 0) {
        mostrarError($('#errorMeta'), 'La meta no puede ser negativa.');
        return;
      }
      var boton = e.target.querySelector('[type="submit"]');
      boton.disabled = true;

      Promise.all([D.fijarMeta(valor), D.fijarNota(campoNota.value)]).then(function () {
        mostrarAviso(valor > 0
          ? 'Guardado: faltan ' + miles.format(Math.max(0, valor - personasActuales)) + ' personas'
          : 'Guardado. La meta queda oculta en la portada');
        return refrescar();
      }).catch(function (err) {
        mostrarError($('#errorMeta'), textoDeError(err));
      }).finally(function () {
        boton.disabled = false;
      });
    });

    /* eliminar */
    $('#cuerpoTabla').addEventListener('click', function (e) {
      var b = e.target.closest('[data-borrar]');
      if (!b) return;
      var id = b.dataset.borrar;
      confirmar(
        '¿Eliminar este movimiento?',
        'Se descuenta del contador que se ve en la portada. No se puede deshacer.',
        'Eliminar'
      ).then(function (si) {
        if (!si) return;
        b.disabled = true;
        return D.eliminarMovimiento(id).then(function () {
          mostrarAviso('Movimiento eliminado');
          return refrescar();
        }).catch(function (err) {
          b.disabled = false;
          mostrarAviso(textoDeError(err), 'error');
        });
      });
    });
  }

  /* ---------- que no se pueda agrandar con los dedos ----------
     El <meta viewport> y el touch-action del css bastan en Android,
     pero el Safari del iPhone los ignora mientras el panel se ve en
     el navegador (los respeta cuando está instalado como aplicación).
     Estas dos cosas tapan ese hueco: los gestos de zoom propios de
     Safari y el arrastre con dos dedos. El doble toque ya lo frena
     el touch-action. No se toca el zoom del sistema (Ajustes >
     Accesibilidad), que es el que de verdad necesita quien ve poco. */
  function prepararSinZoom() {
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (gesto) {
      document.addEventListener(gesto, function (e) { e.preventDefault(); });
    });

    document.addEventListener('touchmove', function (e) {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  }

  /* ---------- arranque ---------- */

  prepararSinZoom();
  prepararAcceso();
  prepararFormularios();
  prepararHoja();

  if (!D.enLaNube) {
    /* Sin Supabase no hay cuentas que validar: se entra directo
       y los datos quedan guardados solo en este navegador. */
    abrirPanel(null);
  } else {
    D.sesion().then(function (s) {
      if (s && s.user) abrirPanel(s.user);
      else abrirAcceso();
    }).catch(abrirAcceso);
  }
})();
