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

  /* --- Visión y misión --------------------------------- */
  /* Salen justo debajo de la portada. Si dejas los dos     */
  /* textos vacíos, la sección entera desaparece sola.      */
  identidad: {
    kicker: 'Quiénes somos',
    vision: {
      titulo: 'Visión',
      texto: 'Ser una iglesia comprometida con Dios, que predique el evangelio de Jesucristo, forme discípulos y promueva la restauración espiritual y familiar, guiada por el Espíritu Santo.'
    },
    mision: {
      titulo: 'Misión',
      texto: 'Predicar la Palabra de Dios, anunciar la salvación en Jesucristo, enseñar las Sagradas Escrituras, fortalecer a las familias y servir a la comunidad con amor, fe y compromiso cristiano.'
    }
  },

  /* --- Salmos y versículos de la portada --------------- */
  /* Caminan de a uno en tarjetas, en rueda: después del   */
  /* último vuelve al primero sin que se note el salto.    */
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
    { texto: 'Esta es la casa del Señor: entrad por sus puertas con acción de gracias.', ref: 'Salmo 100:4' },
    { texto: 'Bueno es alabarte, oh Señor, y cantar salmos a tu nombre.', ref: 'Salmo 92:1' },
    { texto: 'El Señor sana a los quebrantados de corazón, y venda sus heridas.', ref: 'Salmo 147:3' },
    { texto: 'Mi socorro viene del Señor, que hizo los cielos y la tierra.', ref: 'Salmo 121:2' },
    { texto: 'Este es el día que hizo el Señor; nos gozaremos y alegraremos en él.', ref: 'Salmo 118:24' },
    { texto: 'Echa sobre el Señor tu carga, y él te sustentará.', ref: 'Salmo 55:22' },
    { texto: 'Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo.', ref: 'Salmo 23:4' },
    { texto: 'Cada mañana se renuevan sus misericordias; grande es su fidelidad.', ref: 'Lamentaciones 3:23' },
    { texto: 'Dad gracias al Señor, porque él es bueno; porque para siempre es su misericordia.', ref: 'Salmo 136:1' }
  ],

  /* Segundos que se muestra cada versículo antes de cambiar */
  versiculosIntervalo: 5,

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
    // Lo que se lee sobre la cifra: el nombre de la campaña (letra
    // pequeña dorada), el titular grande y dos párrafos de bajada.
    // Deja 'descripcion2' vacío ('') si quieres un solo párrafo.
    kicker: 'Un templo para generaciones',
    titulo: '60.000 corazones, 1.000 pesos, una sola vez.',
    descripcion: 'Nuestra iglesia ha sido un refugio, un lugar donde Dios ha restaurado vidas, ha sanado corazones y levantado familias.',
    descripcion2: 'Tu aporte, por muy pequeño que parezca, es una semilla de fe para las futuras generaciones.',
    palabraSingular: 'persona',
    palabraPlural: 'personas',
    meta: 0,                    // 0 = sin meta. Si pones un número, se muestra
    mostrarMeta: false,         // la barra de avance (en personas, no en pesos)

    // Aviso bajo el contador. Esto es solo el texto de partida: una vez
    // guardado desde el panel manda lo del panel, no lo de aquí.
    nota: 'Se actualiza todos los días a las 9 de la mañana.'
  },

  /* --- Invitación a donar ------------------------------- */
  /* El mensaje que aparece en la sección de transferencia. */
  /* Deja 'versiculo' vacío ('') si no quieres la cita.     */
  invitacion: {
    titulo: 'Tu ofrenda sostiene la casa',
    texto: 'Con lo que das se sostienen los cultos, la ayuda a las familias del barrio y el lugar donde nos reunimos cada semana. No hay ofrenda pequeña: lo que puedas dar, dado de corazón, basta.',
    versiculo: 'Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre.',
    referencia: '2 Corintios 9:7'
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
     Cada una lleva el enlace a Instagram y una copia de su foto
     guardada en assets/img/ig/. La copia es lo que hace que la
     cinta se deslice fina: el recuadro que sirve Instagram viene
     de otro dominio y el navegador solo lo puede mover de a un
     píxel entero, así que se veía a tirones. Además las seis
     fotos juntas pesan 259 KB, menos que un solo recuadro.

     Para agregar una publicación: pega aquí su enlace, guarda su
     foto en assets/img/ig/<código>.webp recortada a 4:5 (640x800)
     y escribe una línea de texto. Si no le pones «medio», la
     tarjeta vuelve sola al recuadro oficial de Instagram.
     Seis es un buen número; más no caben en la cinta. */
  muro: {
    titulo: 'Lo último de nuestra comunidad',
    bajada: 'Lo que compartimos en @jovenes_restauracion_. Toca una publicación para verla completa.',
    enlaceRed: 'https://www.instagram.com/jovenes_restauracion_',
    etiquetaRed: 'Síguenos en Instagram',
    publicaciones: [
      { instagram: 'https://www.instagram.com/reel/DgJZB5XKSEY/',
        medio: 'assets/img/ig/DgJZB5XKSEY.webp', reel: true,
        texto: 'Culto de adoración de los martes' },

      { instagram: 'https://www.instagram.com/reel/De98mjcKqJI/',
        medio: 'assets/img/ig/De98mjcKqJI.webp', reel: true,
        texto: 'Día Nacional de las Iglesias Evangélicas' },

      { instagram: 'https://www.instagram.com/p/Defu5XglugO/',
        medio: 'assets/img/ig/Defu5XglugO.webp',
        texto: 'Domingo junto a la Iglesia Asamblea de Dios Pentecostal' },

      { instagram: 'https://www.instagram.com/p/Dd69cr2lgvY/',
        medio: 'assets/img/ig/Dd69cr2lgvY.webp',
        texto: '«Acuérdate de tu Creador en los días de tu juventud»' },

      { instagram: 'https://www.instagram.com/reel/DcMk0Q7KK2I/',
        medio: 'assets/img/ig/DcMk0Q7KK2I.webp', reel: true,
        texto: 'Segundo encuentro de varones' },

      { instagram: 'https://www.instagram.com/p/DbTuqwZlkjs/',
        medio: 'assets/img/ig/DbTuqwZlkjs.webp',
        texto: 'Culto de Santa Cena' }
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

  /* --- Dónde estamos (el mapa del pie) ------------------ */
  /* La dirección se escribe debajo del mapa y, al tocarlo, */
  /* se abre Google Maps con ella. Si cambias la dirección, */
  /* no hay nada más que tocar. Déjala vacía ('') y el     */
  /* mapa desaparece del pie.                              */
  lugar: {
    direccion: 'Ismael Tocornal 8224',
    comuna: 'San Ramón, Santiago'
  },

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
