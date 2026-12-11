/* ============================================================
   Iglesia Cristiana Pentecostal de la Restauración
   Transmisión en vivo — archivo aparte MIENTRAS SE PRUEBA.

   index.html todavía no lo carga. Lo usa prueba-vivo.html.
   Cuando el cliente apruebe el directo, index.html carga este
   archivo y le pasa lo que venga del panel; lo de abajo no
   cambia.

   La única puerta de entrada es Vivo.pintar(datos):

     Vivo.pintar({
       activo:  true,                 // el interruptor del panel
       enlace:  'https://youtu.be/…', // enlace o ID del directo
       titulo:  'Estamos en vivo',
       bajada:  'Acompáñanos desde donde estés.',
       solo:    false                 // empezar solo, sin sonido
     });

   Con activo en false no se crea el reproductor, así que con el
   bloque apagado no se le pide absolutamente nada a YouTube.

   El segundo parámetro, 'donde', solo lo usa el banco de
   pruebas: es la página que tiene dentro, cargada en una
   ventanita. En la web de verdad no se pasa y entonces pinta
   sobre su propia página, que es lo normal.
   ============================================================ */

window.Vivo = (function () {
  'use strict';

  /* Saca el identificador del video de cualquiera de las formas
     en que YouTube reparte un enlace:
       youtube.com/watch?v=ID   youtu.be/ID
       youtube.com/live/ID      youtube.com/embed/ID
     o el ID pelado, que son 11 caracteres. */
  function identificador(texto) {
    var t = (texto || '').trim();
    if (!t) return '';

    if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;

    var patrones = [
      /[?&]v=([A-Za-z0-9_-]{11})/,
      /youtu\.be\/([A-Za-z0-9_-]{11})/,
      /\/live\/([A-Za-z0-9_-]{11})/,
      /\/embed\/([A-Za-z0-9_-]{11})/,
      /\/shorts\/([A-Za-z0-9_-]{11})/
    ];
    for (var i = 0; i < patrones.length; i++) {
      var m = t.match(patrones[i]);
      if (m) return m[1];
    }
    return '';
  }

  /* nocookie: YouTube no deja rastro en el visitante hasta que
     le da al play. rel=0 quita los videos de otros canales al
     final, que es lo último que queremos después de un culto. */
  function direccion(id, solo) {
    var u = 'https://www.youtube-nocookie.com/embed/' + id +
            '?rel=0&modestbranding=1&playsinline=1';
    /* Sin sonido es la única forma de que los navegadores dejen
       arrancar un video solo. Con sonido lo bloquean y se queda
       en negro, que es peor que no arrancar. */
    if (solo) u += '&autoplay=1&mute=1';
    return u;
  }

  function puntoRojo(doc) {
    var p = doc.createElement('span');
    p.className = 'vivo__punto';
    p.setAttribute('aria-hidden', 'true');
    return p;
  }

  /* El aviso del menú. Se crea y se destruye entero, para no
     dejar un enlace vacío cuando se acaba la transmisión. */
  function avisoEnMenu(encender, doc) {
    var viejo = doc.getElementById('navVivo');
    if (viejo) viejo.remove();

    /* La cabecera lleva una marca mientras hay transmisión: en
       un teléfono no caben a la vez el nombre de la iglesia y
       el aviso, y vivo.css usa esto para dejar solo el aviso. */
    var cab = doc.querySelector('.cabecera');
    if (cab) cab.classList.toggle('hay-vivo', !!encender);

    if (!encender) return;

    var nav = doc.querySelector('.nav');
    if (!nav) return;

    var a = doc.createElement('a');
    a.className = 'nav__enlace nav__enlace--vivo';
    a.id = 'navVivo';
    a.href = '#vivo';
    a.appendChild(puntoRojo(doc));
    a.appendChild(doc.createTextNode('En vivo'));
    nav.insertBefore(a, nav.firstElementChild);
  }

  function pintar(d, donde) {
    d = d || {};
    var doc = donde || document;

    var caja = doc.getElementById('vivo');
    if (!caja) return { ok: false, motivo: 'No existe la sección #vivo' };

    var id = identificador(d.enlace);

    /* Apagado, o sin un enlace que se entienda: fuera el bloque
       y fuera el iframe, para que el video deje de sonar. */
    if (!d.activo || !id) {
      caja.hidden = true;
      doc.getElementById('vivoMarco').textContent = '';
      avisoEnMenu(false, doc);
      return { ok: false, id: id, motivo: !d.activo ? 'Apagado' : 'El enlace no trae un video' };
    }

    var t = doc.getElementById('vivoTitulo');
    if (t) t.textContent = d.titulo || 'Estamos en vivo';

    var b = doc.getElementById('vivoBajada');
    if (b) {
      b.textContent = d.bajada || '';
      b.hidden = !d.bajada;
    }

    var marco = doc.getElementById('vivoMarco');
    var dir = direccion(id, d.solo);

    /* Si ya está puesto el mismo video no se vuelve a crear el
       iframe: recrearlo cortaría la transmisión al que la está
       viendo cada vez que el panel refresque. */
    var actual = marco.firstElementChild;
    if (!actual || actual.src !== dir) {
      marco.textContent = '';
      var f = doc.createElement('iframe');
      f.src = dir;
      f.title = d.titulo || 'Transmisión en vivo';
      f.loading = 'lazy';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
      f.setAttribute('allowfullscreen', '');
      marco.appendChild(f);
    }

    var enlace = doc.getElementById('vivoEnlace');
    if (enlace) enlace.href = 'https://www.youtube.com/watch?v=' + id;

    caja.hidden = false;
    avisoEnMenu(true, doc);
    return { ok: true, id: id, direccion: dir };
  }

  return { pintar: pintar, identificador: identificador, direccion: direccion };
})();
