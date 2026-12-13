# MISTÓS

Web de muestra para vender vestidos de fiesta (bodas y pedimientos gitanos).
Estática, sin backend y sin coste: HTML, CSS y JavaScript a secas. Cada vestido
lleva su fotografía y, si el archivo falta, la web dibuja la ilustración SVG de
respaldo para que nunca quede un hueco roto.

**En vivo:** <https://gitanillo87.github.io/mistos/>

- **Estilo**: negro tinta, oro viejo y tipografía editorial (Cormorant Garamond + Jost).
- **Páginas**: portada, colección con filtros, ficha de producto, probador virtual, bolsa y legal.
- **Entrada**: el corro preparado para el yeli antes de la portada (vídeo o cortinilla CSS).
- **Tienda**: la bolsa se guarda en `localStorage` y el pedido se cierra con PayPal o por WhatsApp.
- **Probador**: cámara del móvil con el vestido superpuesto, sin subir nada a ningún servidor.
- **Sin dependencias**: solo la tipografía se carga desde Google Fonts (se puede quitar).

---

## Verla en local

Con doble clic en `index.html` ya funciona casi todo. Para que las rutas y las
fuentes se comporten igual que en producción, sirve la carpeta:

```bash
# Python 3
python -m http.server 8080

# o con Node
npx serve .
```

Y abre <http://localhost:8080>.

---

## Cambiar lo importante

Casi todo vive en `assets/js/data.js`:

| Qué | Dónde |
|---|---|
| Número de WhatsApp | `config.whatsapp` (formato `34600000000`, sin `+`, sin espacios) |
| Correo, teléfono, dirección, horario | `config.*` |
| Envío gratis y coste de envío | `config.freeShippingFrom` y `config.shippingCost` |
| Vestidos | array `products` |
| Categorías | array `categories` |
| Paletas de color | objeto `palettes` |

Cada vestido tiene esta forma:

```js
{
  id: "alborea",              // único, sin espacios: se usa en producto.html?id=alborea
  name: "Alboréa",
  category: "pedimiento",     // debe existir en categories
  price: 690,
  oldPrice: 1080,             // opcional
  color: "Rojo pasión",
  palette: "rojo",            // clave de palettes
  shape: "flared",            // flared | mermaid | aline | twopiece
  badge: "Nuevo",             // opcional
  fabric: "Gasa plisada y mikado",
  tagline: "Cola de volantes y escote corazón",
  sizes: ["34", "36", "38", "40", "42", "44"],
  desc: "Texto largo…",
  details: ["…", "…"],
  care: "Limpieza en seco…"
}
```

Para **quitar la demo** sustituye los textos de `index.html`, `legal.html` y los
datos de contacto de los pies de página. El aviso de “Demostración” está en el
`foot__bottom` de cada página.

### Cambiar los colores

En `assets/css/styles.css`, bloque `:root`:

```css
--noir: #0a0908;      /* fondo */
--gold: #d9b46a;      /* oro base */
--gold-hi: #f7e7bb;   /* oro iluminado */
--cream: #f5efe4;     /* texto principal */
```

### Fotos de los vestidos

Las fotos viven en `assets/img/vestidos/<id>.jpg`, con el mismo `id` del catálogo
(`alborea.jpg`, `zaida.jpg`…). El interruptor está en `data.js`:

```js
photos: "assets/img/vestidos/",   // "" desactiva las fotos y deja los dibujos
photoExt: ".jpg?v=4",             // el ?v=4 evita fotos viejas en caché; súbelo al rehacerlas
```

- Una pieza puede llevar su propia foto: añade `img: "assets/img/otra.jpg"` en su objeto.
- Si un archivo no existe, la web dibuja el SVG de esa pieza en su lugar (sin iconos rotos).
- La portada usa `assets/img/hero.jpg` y las categorías reutilizan fotos del catálogo.

Para rehacerlas hay un generador gratuito (Pollinations, 1 imagen cada 45 s):

```bash
python tools/gen_photos.py          # salta las que ya existen
python tools/gen_photos.py --force  # las rehace todas
```

Las fotos actuales están generadas con IA y son de demostración: no representan
prendas ni personas reales. Con fotografía propia, guarda los archivos con el
mismo nombre y no hay que tocar nada más.

### Vídeo de entrada

La portada abre con el corro preparado para el yeli: sillas en círculo, velas,
mantón y guitarra, sin gente. Se configura en `data.js`:

```js
video: {
  src: "assets/video/entrada.mp4",      // "" = solo cortinilla CSS
  poster: "assets/img/entrada-poster.jpg",
  seconds: 9                            // tope de seguridad
}
```

- Se muestra una vez por sesión (`sessionStorage`) y se salta con un clic o `Escape`.
- Con `prefers-reduced-motion` no se muestra nunca.
- Si el archivo tarda o falla, entra la cortinilla dorada en CSS a los 3 segundos.

Con las fotos ya en su sitio, `python tools/make_video.py` monta un clip de
demostración (tres planos con fundido y zoom lento: el corro, el atelier y el
vestido) usando el ffmpeg que trae `imageio-ffmpeg`. Vuelve a lanzarlo cada vez
que rehagas `entrada-poster.jpg`, `hero.jpg` o `alborea.jpg`. Para una boda real,
graba tu propio plano y sustituye el archivo.

### Pago con PayPal

En `data.js`, bloque `paypal`:

```js
paypal: {
  clientId: "",        // client-id de developer.paypal.com → cobra de verdad con el SDK
  me: "mistospago",    // usuario de PayPal.me → enlace de cobro con el importe puesto
  currency: "EUR"
}
```

- **Con `clientId`**: la bolsa monta los botones de PayPal y cobra con `createOrder`/`capture`
  en el navegador. Necesita que el dominio esté dado de alta en la app de PayPal.
- **Sin `clientId` y con un `me` real**: el botón abre `paypal.me/<usuario>/<total>EUR`.
- **Sin ninguno de los dos**: aparece el botón «Simular el pago (modo demo)», que genera un
  pedido de prueba y lo deja listo para enviar por WhatsApp. No cobra nada.

El pago por WhatsApp sigue disponible siempre, como alternativa.

### Probador virtual

`probador.html` pide la cámara con `getUserMedia`, muestra el vídeo en espejo y
superpone el dibujo del vestido (SVG en modo `plain`, sin fondo). Hay controles de
tamaño, altura, lado y opacidad, y un botón que compone una foto JPG en el propio
dispositivo con el vestido donde lo has dejado.

- Funciona por `https://` o en `localhost`; en `file://` el navegador bloquea la cámara.
- No se sube ni se guarda ninguna imagen: todo ocurre en el navegador.
- Sin cámara o con el permiso denegado, la página explica qué hacer y sigue siendo usable.

### Cómo se dibujan los vestidos

`assets/js/art.js` compone cada ilustración con una silueta (`shape`), una paleta
de tejido y una semilla que coloca los destellos. Es el respaldo cuando falta una
foto y el vestido que se superpone en el probador (`plain: true`). Si cambias
`shape` o `palette` en `data.js`, dibujos y fichas se redibujan solos.

---

## Publicar gratis

### GitHub Pages (recomendado)

El repositorio ya está preparado (`.nojekyll` incluido):

1. Sube la carpeta a un repositorio llamado `mistos` (rama `main`).
2. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**.
3. Rama `main`, carpeta `/ (root)`. Guarda.
4. En un minuto: `https://TU-USUARIO.github.io/mistos/`.

El `404.html` apunta a `/mistos/`, así que si cambias el nombre del repositorio,
actualiza esas dos rutas.

### Alternativas sin cuenta

- **Netlify Drop**: arrastra la carpeta a <https://app.netlify.com/drop>.
- **Cloudflare Pages**: conecta el repo o sube un ZIP.
- Cualquier hosting estático vale: no hay PHP, base de datos ni compilación.

---

## Estructura

```
mistos/
├── index.html            Portada (entrada, hero, sello gitano, categorías)
├── coleccion.html        Catálogo con filtros
├── producto.html         Ficha (?id=alborea)
├── probador.html         Probador virtual con cámara
├── carrito.html          Bolsa, PayPal y resumen
├── legal.html            Aviso, privacidad, pagos, envíos, tallas
├── 404.html              Página de error (autocontenida)
├── assets/
│   ├── css/styles.css    Todo el diseño
│   ├── js/data.js        Catálogo, fotos, vídeo y PayPal
│   ├── js/art.js         Generador SVG de vestidos
│   ├── js/app.js         Bolsa, cajón, ficha rápida, fotos y avisos
│   ├── js/coleccion.js   Filtros y orden
│   ├── js/producto.js    Ficha de producto
│   ├── js/carrito.js     Bolsa, PayPal y checkout por WhatsApp
│   ├── js/probador.js    Cámara y superposición del vestido
│   ├── js/entrada.js     Entrada de la portada (vídeo o CSS)
│   ├── img/vestidos/     Fotos del catálogo (<id>.jpg)
│   ├── img/hero.jpg      Foto de portada
│   ├── video/            Vídeo de entrada (opcional)
│   └── img/favicon.svg
├── tools/gen_photos.py   Generador de fotos de demostración
└── README.md
```

---

## Detalles que ya están resueltos

- Bolsa persistente por pestaña/sesión con contador en la cabecera y cajón lateral.
- Filtros por colección y talla, búsqueda por nombre/color/tejido y orden por precio.
- Ficha rápida (talla + añadir) sin salir del catálogo.
- Envío gratis progresivo en la bolsa y resumen con total.
- Pago con PayPal (SDK o enlace PayPal.me) y checkout por WhatsApp con el pedido ya escrito.
- Probador virtual con cámara: vestido superpuesto, controles de encaje y foto guardada en el dispositivo.
- Entrada de portada con vídeo, saltable y una vez por sesión, con cortinilla CSS de respaldo.
- Sello gitano en portada: lunares, volantes, mantón de Manila, peineta y clavel.
- Navegación móvil, foco visible, `aria-*` en controles y `prefers-reduced-motion`.
- Sin cookies, sin analítica, sin peticiones salvo Google Fonts y PayPal (si se activa).
- SEO básico: títulos, descripciones, `theme-color` y `sitemap.xml`.

## Pendiente si la usas de verdad

- Sustituir el número de WhatsApp y los datos fiscales.
- Revisar el texto legal con asesoramiento (RGPD/LSSI/consumo).
- Cambiar las fotos de demostración (generadas con IA) por fotografía propia.
- Sustituir el clip de demostración de entrada por un plano propio de un corro real.
- Activar PayPal con un `client-id` real y probar una compra en el entorno sandbox.

Tipografías: [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) y
[Jost](https://fonts.google.com/specimen/Jost), licencia SIL Open Font.
