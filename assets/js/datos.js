/* ============================================================
   Capa de datos.
   Si Supabase está configurado en config.js, usa Supabase.
   Si no, usa el almacenamiento del navegador (modo local),
   para que el sitio funcione desde el primer momento.
   ============================================================ */

window.Datos = (function () {
  'use strict';

  var cfg = (window.CONFIG && window.CONFIG.supabase) || { url: '', anonKey: '' };
  var hayNube = Boolean(cfg.url && cfg.anonKey);
  var cliente = null;
  var cargandoSdk = null;

  var CLAVE_MOV  = 'restauracion.movimientos';
  var CLAVE_AJUS = 'restauracion.ajustes';

  /* ---------- utilidades ---------- */

  function leerLocal(clave, porDefecto) {
    try {
      var crudo = localStorage.getItem(clave);
      return crudo ? JSON.parse(crudo) : porDefecto;
    } catch (e) { return porDefecto; }
  }

  function guardarLocal(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
  }

  function cargarSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    if (cargandoSdk) return cargandoSdk;
    cargandoSdk = new Promise(function (resolver, rechazar) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
      s.crossOrigin = 'anonymous';
      s.onload = resolver;
      s.onerror = function () { rechazar(new Error('No se pudo cargar Supabase')); };
      document.head.appendChild(s);
    });
    return cargandoSdk;
  }

  function obtenerCliente() {
    if (!hayNube) return Promise.resolve(null);
    if (cliente) return Promise.resolve(cliente);
    return cargarSdk().then(function () {
      cliente = window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
      return cliente;
    });
  }

  /* ---------- lectura ---------- */

  function listarMovimientos() {
    if (!hayNube) {
      var locales = leerLocal(CLAVE_MOV, []);
      locales.sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)) || b.id - a.id; });
      return Promise.resolve(locales);
    }
    return obtenerCliente().then(function (sb) {
      return sb.from('movimientos')
        .select('id, personas, monto, detalle, fecha, creado_en')
        .order('fecha', { ascending: false })
        .order('id', { ascending: false })
        .limit(500);
    }).then(function (r) {
      if (r.error) throw r.error;
      return r.data || [];
    });
  }

  function obtenerAjustes() {
    if (!hayNube) return Promise.resolve(leerLocal(CLAVE_AJUS, {}));
    return obtenerCliente().then(function (sb) {
      return sb.from('ajustes').select('clave, valor');
    }).then(function (r) {
      if (r.error) throw r.error;
      var mapa = {};
      (r.data || []).forEach(function (f) { mapa[f.clave] = f.valor; });
      return mapa;
    });
  }

  function obtenerResumen() {
    return Promise.all([listarMovimientos(), obtenerAjustes()]).then(function (res) {
      var movs = res[0], ajustes = res[1];
      var total = movs.reduce(function (acc, m) { return acc + Number(m.monto || 0); }, 0);
      /* Lo que se muestra en la portada: PERSONAS, no pesos. */
      var personas = movs.reduce(function (acc, m) {
        var n = Number(m.personas);
        return acc + (Number.isFinite(n) && n > 0 ? n : 1);
      }, 0);
      var ultima = movs.reduce(function (acc, m) {
        var t = m.creado_en || m.fecha;
        return (!acc || String(t) > String(acc)) ? t : acc;
      }, null);
      var metaCfg = (window.CONFIG && window.CONFIG.campania) || {};
      var meta = ajustes.meta != null ? Number(ajustes.meta) : Number(metaCfg.meta || 0);
      return {
        personas: personas,
        total: total,
        cantidad: movs.length,
        actualizado: ultima,
        meta: meta,
        /* Cuántas faltan para la meta. Nunca negativo: si ya se pasó,
           es 0 y la portada dice que la meta está alcanzada. */
        faltan: meta > 0 ? Math.max(0, meta - personas) : 0,
        /* El aviso de la portada («se actualiza todos los días a las
           9 de la mañana»). Se escribe desde el panel; config.js solo
           da el texto de partida. */
        nota: ajustes.nota != null ? String(ajustes.nota) : String(metaCfg.nota || ''),
        movimientos: movs
      };
    });
  }

  /* ---------- escritura (requiere sesión en modo nube) ---------- */

  function agregarMovimiento(datos) {
    var personas = Math.round(Number(datos.personas));
    var monto = Math.round(Number(datos.monto));

    var fila = {
      personas: Number.isFinite(personas) ? personas : 1,
      monto: Number.isFinite(monto) ? monto : 0,
      detalle: (datos.detalle || '').trim() || null,
      fecha: datos.fecha || new Date().toISOString().slice(0, 10)
    };

    if (fila.personas === 0 && fila.monto === 0) {
      return Promise.reject(new Error('Escribe al menos la cantidad de personas o un monto.'));
    }
    if (!hayNube) {
      var movs = leerLocal(CLAVE_MOV, []);
      fila.id = Date.now();
      fila.creado_en = new Date().toISOString();
      movs.push(fila);
      guardarLocal(CLAVE_MOV, movs);
      return Promise.resolve(fila);
    }
    return obtenerCliente().then(function (sb) {
      return sb.from('movimientos').insert(fila).select().single();
    }).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }

  function eliminarMovimiento(id) {
    if (!hayNube) {
      var movs = leerLocal(CLAVE_MOV, []).filter(function (m) { return String(m.id) !== String(id); });
      guardarLocal(CLAVE_MOV, movs);
      return Promise.resolve();
    }
    return obtenerCliente().then(function (sb) {
      return sb.from('movimientos').delete().eq('id', id);
    }).then(function (r) {
      if (r.error) throw r.error;
    });
  }

  function fijarMeta(meta) {
    var valor = Math.max(0, Math.round(Number(meta) || 0));
    if (!hayNube) {
      var a = leerLocal(CLAVE_AJUS, {});
      a.meta = valor;
      guardarLocal(CLAVE_AJUS, a);
      return Promise.resolve(valor);
    }
    return obtenerCliente().then(function (sb) {
      return sb.from('ajustes')
        .upsert({ clave: 'meta', valor: valor, actualizado_en: new Date().toISOString() }, { onConflict: 'clave' });
    }).then(function (r) {
      if (r.error) throw r.error;
      return valor;
    });
  }

  function fijarNota(texto) {
    var valor = String(texto == null ? '' : texto).trim().slice(0, 240);
    if (!hayNube) {
      var a = leerLocal(CLAVE_AJUS, {});
      a.nota = valor;
      guardarLocal(CLAVE_AJUS, a);
      return Promise.resolve(valor);
    }
    return obtenerCliente().then(function (sb) {
      return sb.from('ajustes')
        .upsert({ clave: 'nota', valor: valor, actualizado_en: new Date().toISOString() }, { onConflict: 'clave' });
    }).then(function (r) {
      if (r.error) throw r.error;
      return valor;
    });
  }

  /* ---------- tiempo real ---------- */

  function suscribir(alCambiar) {
    if (!hayNube) {
      window.addEventListener('storage', function (e) {
        if (e.key === CLAVE_MOV || e.key === CLAVE_AJUS) alCambiar();
      });
      return function () {};
    }
    var canal = null;
    obtenerCliente().then(function (sb) {
      canal = sb.channel('cambios-publicos')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'movimientos' }, alCambiar)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'ajustes' }, alCambiar)
        .subscribe();
    }).catch(function () {});
    return function () { if (canal && cliente) cliente.removeChannel(canal); };
  }

  /* ---------- sesión ---------- */

  function entrar(email, clave) {
    if (!hayNube) {
      return Promise.reject(new Error('Supabase no está configurado. Mientras tanto el panel funciona sin contraseña en este navegador.'));
    }
    return obtenerCliente().then(function (sb) {
      return sb.auth.signInWithPassword({ email: email, password: clave });
    }).then(function (r) {
      if (r.error) throw r.error;
      return r.data.user;
    });
  }

  function salir() {
    if (!hayNube) return Promise.resolve();
    return obtenerCliente().then(function (sb) { return sb.auth.signOut(); });
  }

  function sesion() {
    if (!hayNube) return Promise.resolve(null);
    return obtenerCliente().then(function (sb) {
      return sb.auth.getSession();
    }).then(function (r) {
      return (r && r.data && r.data.session) || null;
    }).catch(function () { return null; });
  }

  return {
    enLaNube: hayNube,
    obtenerResumen: obtenerResumen,
    listarMovimientos: listarMovimientos,
    agregarMovimiento: agregarMovimiento,
    eliminarMovimiento: eliminarMovimiento,
    fijarMeta: fijarMeta,
    fijarNota: fijarNota,
    suscribir: suscribir,
    entrar: entrar,
    salir: salir,
    sesion: sesion
  };
})();
