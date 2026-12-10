# Sitio web — Iglesia Cristiana Pentecostal de la Restauración

Sitio estático (HTML, CSS y JavaScript, sin compilación) con:

- **Portada** con el emblema, la foto de la comunidad y un **rotador de salmos** que va cambiando solo.
- **Contador público de PERSONAS que han donado** (nunca el monto en dinero), con olas animadas y barra de meta opcional.
- **Muro de la comunidad**: tarjetas con fotos o videos que se desplazan solas, estilo Instagram.
- **Menú de celular**: bajo 960px los enlaces se guardan en un panel que abre el botón de tres rayas.
- **Datos de transferencia plegados**: arrancan siempre cerrados y se abren solo al tocar el botón.
- **Datos de transferencia** con botón de copiar en cada campo y un "Copiar todos los datos".
- **Un versículo** encima de la tarjeta de datos (puede llevar también un título y un texto, si los escribes en `invitacion`).
- **Mapa de Google pequeño en el pie**, con la dirección; al tocarlo abre Google Maps.
- **Filetes de oro** en los cambios de sección, para que el corte entre una y otra no quede vacío.
- **Panel de administración** (`admin.html`) para registrar donaciones, corregir montos y fijar la meta. Se instala en el celular como aplicación.
- **Redes sociales** de la iglesia.

---

## 1. Estructura

```
index.html                  Portada pública
admin.html                  Panel de administración
assets/css/styles.css       Estilos del sitio
assets/css/admin.css        Estilos del panel
assets/js/config.js         ← EL ÚNICO ARCHIVO QUE SE EDITA A MANO
assets/js/datos.js          Conexión con Supabase (o modo local)
assets/js/app.js            Lógica de la portada
assets/js/admin.js          Lógica del panel
assets/img/logo.png         Emblema de la iglesia (PNG transparente)
assets/img/comunidad.jpg    Foto de portada
assets/img/ig/              Fotos de las publicaciones de Instagram
supabase/schema.sql         Script para crear la base de datos
.github/workflows/          Acción que mantiene Supabase despierto
CNAME                       Dominio propio
```

### El logo

`assets/img/logo.png` ya es el emblema oficial, convertido a PNG real
con fondo transparente (el original queda guardado en
`assets/img/originales/`). Si alguna vez hay que cambiarlo, basta con
reemplazar ese archivo: el sitio lo toma en la cabecera, la tarjeta de
datos, el pie, el panel y el ícono de la pestaña.

> Ojo: cambiarle la extensión a un archivo **no** cambia su formato.
> Un `.jpeg` renombrado a `.png` sigue siendo JPEG y no tiene fondo
> transparente. Si necesitas convertir uno, pídemelo.

---

## 1-bis. Qué se muestra y qué no

| Dato | ¿Se ve en la portada? |
|------|----------------------|
| Personas que han donado | **Sí**, es el número grande |
| Monto en pesos recaudado | **No**, solo en el panel de administración |
| Detalle de cada donación | **No**, solo en el panel |

El panel registra las dos cosas, pero el sitio público únicamente
publica cuántas personas han dado su ofrenda.

---

## 2. Probar en el computador

No necesita instalar nada: basta con abrir `index.html` con doble clic.
Para que funcione igual que en internet (y que el botón de copiar
funcione siempre), conviene levantar un servidor local:

```powershell
npx -y serve -l 4173 .
```

Luego abre `http://localhost:4173`.

**Modo local:** mientras Supabase no esté configurado, el contador guarda
los datos únicamente en el navegador que se está usando. Sirve para
probar, pero nadie más ve esos montos. El panel avisa de esto en pantalla.

---

## 3. Configurar Supabase (modo compartido)

### 3.1 Crear el proyecto

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta gratuita.
2. **New project**. Elige la región más cercana (South America (São Paulo)).
3. Guarda bien la contraseña de la base de datos que te pide.

### 3.2 Crear las tablas

1. En el proyecto, ve a **SQL Editor → New query**.
2. Abre el archivo `supabase/schema.sql` de esta carpeta, copia **todo**
   su contenido, pégalo y presiona **Run**.

Esto crea las tablas, deja la lectura pública (cualquiera ve el contador)
y restringe la escritura solo a quien inicie sesión.

### 3.3 Crear el usuario administrador

1. **Authentication → Users → Add user → Create new user**.
2. Escribe el correo y la contraseña que usará la iglesia.
3. Marca **Auto Confirm User** y crea.
4. Ve a **Authentication → Sign In / Providers** y **desactiva**
   "Allow new users to sign up", para que nadie más pueda registrarse.

### 3.4 Conectar el sitio

Esto **ya está hecho** en este repositorio. Queda documentado por si
alguna vez hay que rehacerlo o cambiar de proyecto:

1. Ve a **Settings → API Keys**.
2. Copia **Project URL** y la **Publishable key** (`sb_publishable_...`).
3. Pégalos en `assets/js/config.js`:

```js
supabase: {
  url: 'https://fdnkbruloixszfblhpmm.supabase.co',
  anonKey: 'sb_publishable_...'
}
```

> La *publishable key* es pública por diseño: es segura de publicar, y lo
> que protege los datos son las políticas RLS del esquema.
> La que **nunca** se publica es la **secret key** (`sb_secret_...`).

Listo. Desde ahora el contador es compartido y se actualiza en vivo
en todos los dispositivos apenas se registra una donación.

---

## 4. Publicar en GitHub Pages

### 4.1 Subir el sitio

```powershell
git init
git add .
git commit -m "Sitio de la Iglesia de la Restauración"
git branch -M main
git remote add origin https://github.com/USUARIO/REPOSITORIO.git
git push -u origin main
```

### 4.2 Activar Pages

En el repositorio: **Settings → Pages → Build and deployment**
→ Source: **Deploy from a branch** → Branch: `main` / carpeta `/ (root)` → Save.

### 4.3 Conectar el dominio de NIC.cl

**Importante:** NIC Chile **no guarda registros A ni CNAME**. En la ficha
del dominio, la sección *4. Configuración Técnica* solo permite declarar
los **servidores de nombre** donde vive la zona (o un redireccionamiento
web, que para GitHub Pages no sirve: queda en bucle). Por eso la zona DNS
está hospedada en **Cloudflare**, que es gratis.

Esto ya está hecho. Queda documentado por si hay que rehacerlo:

1. En el archivo `CNAME` de esta carpeta debe estar el dominio exacto,
   sin `https://` y sin barra final: `icpdelarestauracion.cl`
2. En **Cloudflare** (cuenta `icpdelarestauracion.cl@gmail.com`), dominio
   `icpdelarestauracion.cl` → **DNS → Records**:

   | Tipo  | Nombre | Valor | Proxy |
   |-------|--------|-------|-------|
   | A     | @      | `185.199.108.153` | DNS only |
   | A     | @      | `185.199.109.153` | DNS only |
   | A     | @      | `185.199.110.153` | DNS only |
   | A     | @      | `185.199.111.153` | DNS only |
   | CNAME | www    | `icpdelarestauracioncl.github.io.` | DNS only |

   Los cinco van en **DNS only** (nube gris), no proxied. Así GitHub emite
   su propio certificado HTTPS sin conflictos.

3. En **nic.cl** → dominio → *4. Configuración Técnica* → tipo de servicio
   **Servidores DNS**, y los dos de Cloudflare:

   - `aiden.ns.cloudflare.com`
   - `blair.ns.cloudflare.com`

   Sin punto final, y sin marcar "Configurar a NIC Chile como servidor
   secundario". Luego **Actualizar datos de dominio**.

4. En GitHub: **Settings → Pages → Custom domain**, escribe el dominio y
   guarda. Cuando aparezca el visto bueno, marca **Enforce HTTPS**.

NIC Chile republica la zona `.cl` cada cierto rato, así que la delegación
puede tardar desde unos minutos hasta algunas horas en verse desde fuera.

---

## 5. Que Supabase no se duerma

En el plan gratuito, Supabase **pausa el proyecto si pasa ~7 días sin
actividad**. El archivo `.github/workflows/mantener-activo.yml` lo evita:
hace una consulta corta cada 2 días desde GitHub Actions, gratis.

Para activarlo, en el repositorio ve a
**Settings → Secrets and variables → Actions → New repository secret**
y crea estos dos:

| Nombre | Valor |
|--------|-------|
| `SUPABASE_URL` | `https://fdnkbruloixszfblhpmm.supabase.co` |
| `SUPABASE_ANON_KEY` | la *publishable key* (`sb_publishable_...`) |

Puedes comprobar que funciona en la pestaña **Actions → Mantener Supabase
activo → Run workflow**.

---

## 6. Uso diario del panel

Entra a `https://tu-dominio.cl/admin.html` con el correo y la contraseña
del administrador.

- **Registrar movimiento:** indica cuántas **personas** donaron (con los
  botones `−` y `+`, o escribiendo el número) y el **monto en pesos**, que
  es **obligatorio**: no se publica nunca, solo queda en el control interno
  del panel. Agrega un detalle y la fecha.
- **Corregir un error:** registra un número **negativo** de personas y de
  monto (por ejemplo `-2` y `-50.000`), o elimina el movimiento desde el
  historial.
- **Meta de personas:** si pones un número mayor a 0, la portada dice
  **cuántas faltan** («Faltan 59.995 personas para llegar a 60.000») y
  muestra la barra de avance, siempre **en personas**, nunca en pesos.
  Con 0 no se muestra nada de esto. Mientras escribes la meta, el panel
  te enseña la frase exacta que va a salir en la portada.
- **Aviso bajo el contador:** el texto que se lee debajo del número, por
  ejemplo «Se actualiza todos los días a las 9 de la mañana». Déjalo
  vacío y no aparece. Se guarda junto con la meta.

El número de la portada es siempre la suma de la columna "Personas" del
historial, así que siempre cuadra.

### Instalarlo como aplicación en el celular

El panel trae su propio `admin.webmanifest`, así que se puede dejar en la
pantalla de inicio y abrirse sin barra de direcciones, con su icono:

- **Android (Chrome):** menú de tres puntos → *Instalar aplicación*.
- **iPhone (Safari):** botón de compartir → *Agregar a pantalla de inicio*.

Instalado se ve como cualquier otra app del teléfono. El zoom está
apagado a propósito para que no se descuadre al escribir; en Safari de
iPhone, Apple ignora esa orden mientras se use dentro del navegador, pero
sí la respeta una vez instalado.

En pantallas chicas el historial deja de ser una tabla y cada movimiento
se vuelve una ficha, para no tener que arrastrar de lado.

---

## 6-bis. Cambiar los salmos y el muro de la comunidad

### Salmos de la portada

En `assets/js/config.js`, la lista `versiculos`. Agrega, quita o reordena:

```js
versiculos: [
  { texto: 'El Señor es mi pastor; nada me faltará.', ref: 'Salmo 23:1' },
  // ...
],
versiculosIntervalo: 9,   // segundos que dura cada uno
```

### Muro de la comunidad (las publicaciones de Instagram)

La cinta avanza sola, sin parar; al pasar el mouse baja a un tercio de
la velocidad pero sigue caminando, y también se puede arrastrar con el
mouse o deslizar con el dedo. Respeta «reducir movimiento» del sistema:
a quien lo tenga puesto le queda quieta y la corre a mano.

Cada publicación lleva **su enlace a Instagram y una copia de su foto**
guardada en `assets/img/ig/`. La copia no es un capricho: el recuadro
que sirve Instagram viene de otro dominio y el navegador solo lo puede
mover de a un píxel entero, así que en una cinta lenta se veía a
tirones. Con la foto propia se desliza fino, y además las seis juntas
pesan 259 KB — menos que un solo recuadro de Instagram.

Para agregar una publicación:

1. Abre el post en Instagram y copia el enlace de la barra (sirve igual
   para fotos y para reels). El código es lo que va después de `/p/` o
   `/reel/`: en `instagram.com/reel/DgJZB5XKSEY/` el código es
   `DgJZB5XKSEY`.
2. Guarda su foto en `assets/img/ig/<código>.webp`, recortada a 4:5
   (640 × 800) para que todas las tarjetas calcen igual.
3. Agrégala arriba de `muro.publicaciones` en `config.js`:

```js
{
  instagram: 'https://www.instagram.com/reel/DgJZB5XKSEY/',
  medio:     'assets/img/ig/DgJZB5XKSEY.webp',
  reel:      true,                       // pone el triangulito de video
  texto:     'Culto de adoración de los martes'
}
```

Si no le pones `medio`, la tarjeta vuelve sola al recuadro oficial de
Instagram: se ve la publicación de verdad, pero se mueve a tirones.
Un `.mp4`, `.webm` o `.mov` en `medio` se reproduce solo, en silencio
y en bucle.

Seis publicaciones es un buen número. La cinta hace copias de las
tarjetas solo si hacen falta para tapar el ancho de la pantalla: en el
celular no hace ninguna.

---

## 7. Cambios frecuentes

Todo lo editable está en `assets/js/config.js`:

| Qué cambiar | Dónde |
|-------------|-------|
| Nombre, lema, versículo | `iglesia` |
| RUT, banco, cuenta, correo | `transferencia` |
| Título y texto del contador | `campania` |
| Mensaje que invita a donar y su versículo | `invitacion` |
| Dirección del mapa del pie (calle, comuna) | `lugar` |
| Redes sociales (deja `url: ''` para ocultar una) | `redes` |
| Conexión a Supabase | `supabase` |

Después de editar, sube el cambio:

```powershell
git add . ; git commit -m "Actualiza datos" ; git push
```
