/* ===========================================================
   CONFIGURACIÓN DEL SITIO
   Este es el ÚNICO archivo que necesitas editar para cambiar
   datos de la iglesia, versículos, redes o conectar Supabase.
   =========================================================== */

window.CONFIG = {

  /* --- Identidad --------------------------------------- */
  iglesia: {
    nombre: 'Iglesia Cristiana Pentecostal de la Restauración',
    nombreCorto: 'Restauración',
    lema: 'Una casa abierta para todos',
    direccion: '',              // ej: 'Av. Siempre Viva 123, San Ramón'
    telefono: '',               // ej: '+56 9 1234 5678'
    email: 'Icpdelarestauracion@gmail.com'
  },

  /* --- Salmos y versículos de la portada --------------- */
  /* Se van mostrando uno a uno, con una transición suave. */
  /* Agrega o quita los que quieras; el orden es el que    */
  /* escribas aquí.                                        */
  versiculos: [
    { texto: 'Yo restauraré tu salud, y sanaré tus heridas, dice el Señor.', ref: 'Jeremías 30:17' },
    { texto: 'El Señor es mi pastor; nada me faltará.', ref: 'Salmo 23:1' },
    { texto: 'Cercano está el Señor a los quebrantados de corazón.', ref: 'Salmo 34:18' },
    { texto: 'Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.', ref: 'Salmo 46:1' },
    { texto: 'Crea en mí, oh Dios, un corazón limpio, y renueva un espíritu recto dentro de mí.', ref: 'Salmo 51:10' },
    { texto: 'Lámpara es a mis pies tu palabra, y lumbrera a mi camino.', ref: 'Salmo 119:105' },
    { texto: 'Alzaré mis ojos a los montes; ¿de dónde vendrá mi socorro?', ref: 'Salmo 121:1' },
    { texto: 'Esta es la casa del Señor: entrad por sus puertas con acción de gracias.', ref: 'Salmo 100:4' }
  ],

  /* Segundos que se muestra cada versículo antes de cambiar */
  versiculosIntervalo: 9,

  /* --- Datos para transferencia ------------------------ */
  transferencia: {
    titular: 'Iglesia Cristiana Pentecostal de la Restauración',
    rut: '65.231.076-1',
    banco: 'Banco Estado',
    tipoCuenta: 'Cuenta Vista',
    numeroCuenta: '39170723183',
    email: 'Icpdelarestauracion@gmail.com'
  },

  /* --- Contador de personas ---------------------------- */
  /* En la portada se muestra CUÁNTAS PERSONAS han donado, */
  /* nunca el monto en dinero. El monto queda solo en el   */
  /* panel de administración, para el control interno.     */
  campania: {
    titulo: 'Personas que ya han aportado',
    descripcion: 'Cada hermano y cada hermana que ha dado su ofrenda suma aquí. Gracias por sostener esta obra.',
    palabraSingular: 'persona',
    palabraPlural: 'personas',
    meta: 0,                    // 0 = sin meta. Si pones un número, se muestra
    mostrarMeta: false          // la barra de avance (en personas, no en pesos)
  },

  /* --- Muro de publicaciones (estilo Instagram) -------- */
  /* Las tarjetas se desplazan solas de izquierda a        */
  /* derecha. Acepta fotos (.jpg/.png) y videos (.mp4).    */
  /*                                                       */
  /* Para poner publicaciones reales de Instagram:         */
  /*   1. Guarda la foto o el video en assets/img/galeria/ */
  /*   2. Copia el enlace del post en "enlace"             */
  /* --- Muro de Instagram -------------------------------- */
  /* Cada tarjeta es el embed oficial de la publicación: se ve
     la foto o el video de verdad, con su texto y sus "me gusta".
     Para agregar una nueva: abre la publicación en Instagram,
     copia el enlace de la barra del navegador y pégalo aquí
     arriba de la lista. Sirve igual para fotos y para reels.
     Si la publicación se borra en Instagram, desaparece de aquí. */
  muro: {
    titulo: 'Lo último de nuestra comunidad',
    bajada: 'Las publicaciones de @jovenes_restauracion_, tal como están en Instagram.',
    enlaceRed: 'https://www.instagram.com/jovenes_restauracion_',
    etiquetaRed: 'Síguenos en Instagram',
    publicaciones: [
      { instagram: 'https://www.instagram.com/reel/DgJZB5XKSEY/' },
      { instagram: 'https://www.instagram.com/reel/De98mjcKqJI/' },
      { instagram: 'https://www.instagram.com/p/Defu5XglugO/'    },
      { instagram: 'https://www.instagram.com/p/DefgeMUluF8/'    },
      { instagram: 'https://www.instagram.com/p/DefWQhZFrib/'    },
      { instagram: 'https://www.instagram.com/p/Dd69cr2lgvY/'    },
      { instagram: 'https://www.instagram.com/reel/DcMk0Q7KK2I/' },
      { instagram: 'https://www.instagram.com/p/DcG9t9_FkL_/'    },
      { instagram: 'https://www.instagram.com/p/DbTuqwZlkjs/'    },
      { instagram: 'https://www.instagram.com/reel/DYvqasWqCR-/' }
    ]
  },

  /* --- Redes sociales ----------------------------------- */
  /* Deja la url vacía ('') para ocultar esa red.          */
  redes: [
    { nombre: 'Facebook',  url: 'https://www.facebook.com/share/1JAjVRrTe7/',      icono: 'facebook'  },
    { nombre: 'Instagram', url: 'https://www.instagram.com/jovenes_restauracion_', icono: 'instagram' },
    { nombre: 'YouTube',   url: 'https://youtube.com/@icpdelarestauracion',        icono: 'youtube'   },
    { nombre: 'TikTok',    url: 'https://www.tiktok.com/@jvenes.icp.de.la',        icono: 'tiktok'    },
    { nombre: 'WhatsApp',  url: '',                                                icono: 'whatsapp'  }
  ],

  /* --- Supabase ----------------------------------------- */
  /* Proyecto: restauracion (organización Iglesia de la    */
  /* Restauracion). Settings > API Keys.                   */
  /* La clave "publishable" es pública por diseño: es      */
  /* seguro dejarla acá. La clave "secret" NUNCA va aquí.  */
  /* Si se dejan vacíos, el sitio vuelve al modo local     */
  /* (los datos se guardan solo en este navegador).        */
  supabase: {
    url: 'https://fdnkbruloixszfblhpmm.supabase.co',
    anonKey: 'sb_publishable_QhCPA9Ow8oBS5nDES9zflA_IljSM7-e'
  }
};
