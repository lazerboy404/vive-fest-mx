# Vive Fest MX

Revista digital de música y festivales + panel editorial + reproductor de radio
persistente. Next.js (App Router) + Tailwind CSS v4 + Firebase (plan Spark),
listo para desplegar en Vercel.

---

## Qué incluye

**Sitio público**
- Portada editorial con hero destacado, feed en grid y píldoras de filtro instantáneas.
- Secciones: Festivales, Noticias, Reseñas, Coberturas.
- Vista de nota con columna de lectura óptima, citas con borde degradado,
  galerías, embeds (YouTube, Spotify, SoundCloud, Instagram, TikTok, Vimeo),
  botones de compartir y notas relacionadas.
- Búsqueda rápida en modal (⌘K / Ctrl+K).
- SEO: metadata dinámica por nota, Open Graph, JSON-LD, sitemap y robots.
- Modo oscuro editorial con la paleta del logo (azul noche + coral/naranja).

**Reproductor de radio**
- Montado en el Root Layout: el audio **no se corta** al navegar.
- Dos modos configurables desde `/admin/radio`: **stream de audio** (HTML5, MP3/AAC/HLS)
  o **código embed** (iframe).
- Metadatos *Now Playing* opcionales vía proxy del servidor (sin CORS):
  carátula, título, artista y estado `EN VIVO` / `24/7`.
- Fallback automático al logo circular de Vive Fest MX.
- Estados manejados: cargando, reconectando, fuera del aire (con reintento),
  volumen, mute y ecualizador animado.

**Panel `/admin`**
- Login con Firebase Auth (correo y contraseña).
- CRUD completo de notas en Firestore, con borrador/publicado y destacada.
- **Coberturas**: álbumes fotográficos de eventos ya cubiertos (colección
  `coverages`), con hasta 24 fotos, pie por foto y visor a pantalla completa
  en la página pública (`/coberturas` y `/coberturas/[slug]`).
- Editor enriquecido (Tiptap): negritas, subtítulos, listas, enlaces, imágenes,
  citas y bloque de embeds.
- Slug automático con validación de unicidad.
- Imagen de portada por URL o subida a Cloudinary (preset unsigned).
- Módulo de radio con prueba de stream en vivo antes de guardar.
- Botón para cargar 6 notas de prueba realistas.

---

## Requisitos

- Node.js 20 o superior.
- Cuenta de Firebase (plan **Spark**, gratuito).
- Cuenta de Vercel (para desplegar).

---

## 1. Instalación local

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Abre http://localhost:3000.

> **Modo demo:** sin variables de Firebase el sitio funciona igual, sirviendo
> 6 notas de ejemplo desde `src/lib/demo-data.ts`. El panel `/admin` avisa que
> falta configurar Firebase. Esto permite ver el proyecto completo en Vercel
> antes de crear el proyecto de Firebase.

---

## 2. Conectar Firebase (plan Spark)

1. Entra a [console.firebase.google.com](https://console.firebase.google.com) y
   crea un proyecto (por ejemplo `vive-fest-mx`). **No** actives Analytics si
   quieres mantenerlo mínimo.
2. En el proyecto, **Compilación → Firestore Database → Crear base de datos**.
   Elige la ubicación más cercana (por ejemplo `us-central1`) y empieza en
   **modo producción**.
3. **Compilación → Authentication → Comenzar**. Habilita el proveedor
   **Correo electrónico/contraseña**.
4. En la pestaña **Users**, crea el usuario del equipo editorial (correo y
   contraseña). Ese es el login de `/admin`.
5. **Configuración del proyecto → Tus apps → Web (`</>`)**. Registra la app y
   copia el objeto `firebaseConfig`.
6. Pega los valores en `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=vive-fest-mx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=vive-fest-mx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=vive-fest-mx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

7. **Firestore → Reglas**: pega el contenido de `firestore.rules` y publica.
   - Lectura pública solo de notas `published` y de `settings/radio`.
   - Escritura solo para usuarios autenticados.
   - Al final del archivo hay una variante comentada con lista blanca de
     correos, recomendada para producción.

8. Reinicia `npm run dev`. Entra a `/admin`, inicia sesión y pulsa
   **Cargar notas de prueba**.

### Índices de Firestore

La primera consulta con `status + publishedAt` o `category + status + publishedAt`
puede pedir un índice compuesto. Firestore muestra un enlace directo en la
consola para crearlo con un clic.

El código está preparado para no romperse mientras tanto: si la consulta con
filtros falla por índice faltante, reintenta sin filtro y descarta los
borradores en memoria. Cuesta unas lecturas extra en el peor caso, nunca una
página en blanco.

---

## 3. Cloudinary (opcional, para subir imágenes)

Firebase Storage exige el plan Blaze. Cloudinary tiene capa gratuita y permite
subir desde el navegador con un preset *unsigned*:

1. Crea una cuenta en [cloudinary.com](https://cloudinary.com).
2. **Settings → Upload → Add upload preset**.
3. Signing Mode: **Unsigned**. Guarda el nombre del preset.
4. Agrega en `.env.local`:

```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=tu-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=vivefest_unsigned
```

Sin estas variables el campo de imagen sigue funcionando: solo acepta URLs.

---

## 4. Desplegar en Vercel

1. Sube el proyecto a GitHub:

```bash
git init
git add .
git commit -m "Vive Fest MX"
git remote add origin https://github.com/tu-usuario/vive-fest-mx.git
git push -u origin main
```

2. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repo.
3. Framework: **Next.js** (se detecta solo). No cambies el build command.
4. **Environment Variables**: agrega todas las de `.env.local`, más:

```env
NEXT_PUBLIC_SITE_URL=https://tudominio.com
```

5. **Deploy**. La primera vez tarda un par de minutos.

6. En Firebase → **Authentication → Settings → Dominios autorizados**, agrega
   tu dominio de Vercel (`tu-proyecto.vercel.app`) y tu dominio propio. Sin esto
   el login del panel falla en producción.

### Revalidación (opcional)

El sitio usa ISR con `revalidate = 60`: el contenido se refresca solo cada
minuto. Al guardar desde `/admin` se llama a `/api/revalidate` para que el
cambio se vea al instante.

Si quieres proteger ese endpoint, define `REVALIDATE_SECRET` y
`NEXT_PUBLIC_REVALIDATE_SECRET` con el mismo valor en Vercel.

---

## 5. Conectar tu radio real

El reproductor es agnóstico al proveedor. Solo necesitas una URL de stream
HTTPS y, opcionalmente, una API de metadatos.

### AzuraCast

1. En AzuraCast, abre la estación → **Perfil público** y copia la URL del
   stream. Debe verse así:
   `https://tu-servidor.azuracast.com/listen/vivefest/radio.mp3`
2. La API de Now Playing es:
   `https://tu-servidor.azuracast.com/api/nowplaying/vivefest`
3. En `/admin/radio`:
   - Modo: **Stream de audio**
   - Proveedor: **AzuraCast**
   - URL del stream: la del paso 1
   - URL de API Now Playing: la del paso 2
4. Pulsa **Probar stream**. Si suena, guarda.

### Zeno.fm / Icecast genérico

1. URL del stream: `https://stream.zeno.fm/tu-id` (o la que te dé el panel).
2. Metadatos: `https://stream.zeno.fm/tu-id/status-json.xsl`
3. En `/admin/radio`: Proveedor **Zeno.fm / Icecast genérico**.

### Consideraciones importantes

- **HTTPS obligatorio.** Vercel sirve el sitio por HTTPS y el navegador bloquea
  audio mixto. El panel lo valida y avisa antes de guardar.
- **CORS.** El proxy `/api/now-playing` evita CORS para los metadatos. El audio
  en sí no necesita CORS salvo que uses HLS; si tu servidor lo restringe,
  habilita el origen de tu dominio.
- **HLS.** Si la URL termina en `.m3u8`, el reproductor carga `hls.js`
  automáticamente (Safari lo reproduce nativo).
- **Modo embed.** Si tu proveedor solo ofrece un widget, pega el `<iframe>` en
  `/admin/radio` con el modo **Código embed**. Solo se aceptan iframes HTTPS de
  reproductores conocidos.

### URL de prueba incluida

La carga de datos de prueba configura `https://stream.radioparadise.com/aac-320`
(Radio Paradise, stream público) y su API de metadatos
`https://api.radioparadise.com/api/now_playing?chan=0`, que devuelve carátula
real. **Reemplázalos por tu servidor** antes de publicar el sitio.

---

## 6. Estructura del proyecto

```
src/
├─ app/
│  ├─ layout.tsx              Root Layout: fuentes, RadioProvider, Header, RadioBar
│  ├─ page.tsx                Portada: hero + feed + filtros
│  ├─ categoria/[slug]/       Listado por categoría
│  ├─ nota/[slug]/            Artículo (ISR + metadata dinámica)
│  ├─ radio/                  Vista extendida del reproductor
│  ├─ api/
│  │  ├─ posts/               Feed cacheado para la búsqueda
│  │  ├─ now-playing/         Proxy de metadatos (evita CORS)
│  │  └─ revalidate/          Refresco bajo demanda al publicar
│  └─ admin/
│     ├─ login/               Firebase Auth
│     └─ (panel)/             Notas, nueva, editar, radio
├─ components/
│  ├─ site/                   header, footer, hero, cards, feed, búsqueda, share
│  ├─ radio/                  provider, bar, now-playing, equalizer
│  └─ admin/                  auth, shell, post-form, rich-editor, radio-form
├─ lib/
│  ├─ firebase/               config, client (SDK), rest (lector servidor)
│  ├─ posts.ts                Capa de datos del sitio público
│  ├─ admin-api.ts            Escrituras del panel
│  ├─ radio.ts                Normalizadores AzuraCast / Icecast
│  ├─ sanitize.ts             Sanitización de HTML del artículo
│  ├─ embed.ts                Sanitización de iframes del reproductor
│  ├─ seed-data.ts            6 notas de ejemplo
│  └─ demo-data.ts            Contenido cuando no hay Firebase
└─ hooks/use-now-playing.ts   Polling de metadatos cada 15 s
```

---

## 7. Esquema de Firestore

### `posts/{postId}`

| Campo | Tipo | Notas |
|---|---|---|
| `title` | string | obligatorio |
| `slug` | string | autogenerado, único |
| `category` | string | `festivales` \| `noticias` \| `resenas` \| `coberturas` |
| `excerpt` | string | ≤ 220 caracteres |
| `coverImage` | string | URL |
| `coverImageAlt` | string | accesibilidad |
| `content` | string | HTML sanitizado |
| `author` | string | nombre visible |
| `status` | string | `draft` \| `published` |
| `featured` | boolean | controla el hero |
| `tags` | array\<string\> | opcional |
| `readingTime` | number | minutos, calculado al guardar |
| `publishedAt` | timestamp | orden del feed |
| `createdAt` / `updatedAt` | timestamp | auditoría |

### `coverages/{coverageId}`

Álbum fotográfico de un evento ya cubierto. Separado de `posts`: no tiene
texto largo, su contenido es la galería.

| Campo | Tipo | Notas |
|---|---|---|
| `title` | string | obligatorio |
| `slug` | string | autogenerado, único |
| `event` | string | nombre del evento |
| `eventDate` | timestamp | fecha del evento (puede diferir de `publishedAt`) |
| `venue` | string | lugar |
| `description` | string | ≤ 400 caracteres |
| `coverImage` | string | URL; cae en la primera foto si no se eligió |
| `coverImageAlt` | string | accesibilidad |
| `author` | string | nombre visible |
| `status` | string | `draft` \| `published` |
| `featured` | boolean | controla el primer lugar de `/coberturas` |
| `photos` | array\<{ url, caption }\> | máx. 24, en orden de publicación |
| `publishedAt` | timestamp | orden del índice |
| `createdAt` / `updatedAt` | timestamp | auditoría |

### `settings/radio`

| Campo | Tipo | Notas |
|---|---|---|
| `enabled` | boolean | muestra/oculta la barra |
| `mode` | string | `stream` \| `embed` |
| `stationName` | string | fallback |
| `tagline` | string | eslogan fallback |
| `streamUrl` | string | HTTPS validado |
| `provider` | string | `azuracast` \| `icecast` |
| `nowPlayingUrl` | string | API JSON opcional |
| `embedCode` | string | iframe cuando `mode = embed` |
| `fallbackArtwork` | string | imagen de respaldo |
| `updatedAt` | timestamp | |

---

## 8. Decisiones técnicas

**Lectura pública por REST + ISR.** Los componentes de servidor leen Firestore
con la API REST pública (la misma `apiKey`, sin credenciales de servicio) y las
páginas se regeneran cada 60 s. Resultado: HTML indexable para SEO y muy pocas
lecturas diarias. El SDK modular se usa solo para Auth y el CRUD del panel.

**Modo demo automático.** Sin `NEXT_PUBLIC_FIREBASE_*` el sitio sirve contenido
de ejemplo. El build de Vercel nunca falla por falta de llaves.

**Radio desacoplada.** El `<audio>` vive en el Root Layout y nunca se desmonta.
Los metadatos los resuelve un proxy del servidor que normaliza la respuesta de
cada proveedor. Cambiar de servidor es cambiar una URL en el panel.

**Sin Firebase Storage.** Imágenes por URL o Cloudinary unsigned. Nada que
obligue a salir del plan Spark.

**Sanitización en dos capas.** El HTML del artículo y el código embed del
reproductor se filtran en el servidor antes de renderizarse. Los iframes se
restringen a una lista de hosts de reproductores conocidos.

---

## 9. Scripts

```bash
npm run dev        # desarrollo
npm run build      # build de producción
npm start          # servidor de producción
npm run typecheck  # verificación de tipos
```

---

## 10. Checklist antes de publicar

- [ ] Proyecto de Firebase creado y variables en Vercel.
- [ ] Reglas de Firestore publicadas (`firestore.rules`).
- [ ] Usuario del equipo creado en Authentication.
- [ ] Dominio de Vercel agregado a dominios autorizados de Firebase.
- [ ] `NEXT_PUBLIC_SITE_URL` con el dominio real.
- [ ] 6 notas de prueba reemplazadas por contenido real.
- [ ] URL de radio de prueba cambiada por el servidor definitivo.
- [ ] Prueba de stream en `/admin/radio` exitosa.
- [ ] Lista blanca de correos activada en las reglas (recomendado).
