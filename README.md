# MISTÓS

Web de muestra para vender vestidos de fiesta (bodas y pedimientos gitanos).
Estática, sin backend y sin coste: HTML, CSS y JavaScript a secas. Las
ilustraciones de los vestidos se generan con SVG, así que no hay imágenes que
descargar ni licencias que pagar.

**En vivo:** <https://gitanillo87.github.io/mistos/>

- **Estilo**: negro tinta, oro viejo y tipografía editorial (Cormorant Garamond + Jost).
- **Páginas**: portada, colección con filtros, ficha de producto, bolsa y legal.
- **Tienda**: la bolsa se guarda en `localStorage` y el pedido se cierra por WhatsApp.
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

### Cómo se dibujan los vestidos

`assets/js/art.js` compone cada ilustración con una silueta (`shape`), una paleta
de tejido y una semilla que coloca los destellos. No hace falta ninguna imagen:
si cambias `shape` o `palette` en `data.js`, la ficha y las tarjetas se redibujan
solas. Para fotos reales, sustituye el bloque `.art` por un `<img>` en
`producto.js`, `app.js` (`productCard`) y `carrito.js`.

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
├── index.html            Portada
├── coleccion.html        Catálogo con filtros
├── producto.html         Ficha (?id=alborea)
├── carrito.html          Bolsa y resumen
├── legal.html            Aviso, privacidad, envíos, tallas
├── 404.html              Página de error (autocontenida)
├── assets/
│   ├── css/styles.css    Todo el diseño
│   ├── js/data.js        Catálogo y configuración
│   ├── js/art.js         Generador SVG de vestidos
│   ├── js/app.js         Bolsa, cajón, ficha rápida, avisos
│   ├── js/coleccion.js   Filtros y orden
│   ├── js/producto.js    Ficha de producto
│   ├── js/carrito.js     Bolsa y checkout por WhatsApp
│   └── img/favicon.svg
└── README.md
```

---

## Detalles que ya están resueltos

- Bolsa persistente por pestaña/sesión con contador en la cabecera y cajón lateral.
- Filtros por colección y talla, búsqueda por nombre/color/tejido y orden por precio.
- Ficha rápida (talla + añadir) sin salir del catálogo.
- Envío gratis progresivo en la bolsa y resumen con total.
- Checkout por WhatsApp con el pedido ya escrito.
- Navegación móvil, foco visible, `aria-*` en controles y `prefers-reduced-motion`.
- Sin cookies, sin analítica, sin peticiones salvo Google Fonts.
- SEO básico: títulos, descripciones y `theme-color`.

## Pendiente si la usas de verdad

- Sustituir el número de WhatsApp y los datos fiscales.
- Revisar el texto legal con asesoramiento (RGPD/LSSI/consumo).
- Añadir fotografía real de las piezas (hoy son ilustraciones SVG).
- Conectar un pago real si lo necesitas: Stripe Payment Links o Shopify Buy Button
  funcionan sin backend; la web está preparada para añadir un botón en `carrito.js`.

Tipografías: [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) y
[Jost](https://fonts.google.com/specimen/Jost), licencia SIL Open Font.
