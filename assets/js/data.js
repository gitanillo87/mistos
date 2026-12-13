/* =========================================================
   MISTÓS — datos de la tienda
   Cambia aquí el WhatsApp, el correo y el catálogo.
   ========================================================= */
window.MISTOS = (function () {
  "use strict";

  var config = {
    brand: "Mistós",
    claim: "Alta costura de fiesta",
    whatsapp: "34600000000", // ← sustituir por el número real (sin + ni espacios)
    email: "hola@mistos.es",
    phone: "+34 600 000 000",
    address: "C/ Sierpes 12, 41004 Sevilla",
    hours: "Lun–Vie 10:00–14:00 · 17:00–20:30",
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
    freeShippingFrom: 150,
    shippingCost: 5,

    /* --- fotografía ---
       Deja photos en "" mientras no haya fotos: la web dibuja el SVG.
       Cuando las tengas, pon "assets/img/vestidos/" y cada pieza coge
       <carpeta><id>.jpg. Una pieza puede llevar la suya con img: "...". */
    photos: "assets/img/vestidos/",
    photoExt: ".jpg?v=4", // el ?v=4 evita que el navegador enseñe fotos viejas en caché

    /* --- vídeo de entrada (portada) ---
       Cuando tengas el clip, pon src: "assets/video/entrada.mp4" (y un póster
       en assets/img/entrada-poster.jpg). Mientras src esté vacío, la web entra
       con la cortinilla dorada en CSS, sin pedir ningún archivo. */
    video: {
      src: "assets/video/entrada.mp4?v=2",
      poster: "assets/img/entrada-poster.jpg?v=4",
      seconds: 9
    },

    /* --- PayPal ---
       Modo real: pega aquí el client-id de https://developer.paypal.com/dashboard/applications
       y el botón de la bolsa cobra con PayPal Checkout (sin backend, con capture en el cliente).
       Sin client-id: el botón abre el enlace de cobro de PayPal.me con el importe puesto. */
    paypal: {
      clientId: "",
      me: "mistospago",
      currency: "EUR"
    }
  };

  var categories = [
    { id: "pedimiento", name: "Pedimiento", note: "Volumen, color y volantes" },
    { id: "invitada", name: "Invitada", note: "Elegancia sin esfuerzo" },
    { id: "madrina", name: "Madrina", note: "Presencia y sofisticación" },
    { id: "novia", name: "Novia", note: "Piezas únicas a medida" },
    { id: "fiesta", name: "Fiesta", note: "Para la noche larga" }
  ];

  var palettes = {
    rojo: { light: "#d33a45", mid: "#9b1626", dark: "#49070f", glow: "#ff7c86", accent: "#f3d59b" },
    dorado: { light: "#f2d795", mid: "#c39a45", dark: "#6a4a12", glow: "#ffe9b0", accent: "#fff4d6" },
    fucsia: { light: "#d63a7f", mid: "#9a1453", dark: "#4a0626", glow: "#ff86bd", accent: "#ffd9e8" },
    esmeralda: { light: "#2aa37f", mid: "#116047", dark: "#052b20", glow: "#6ff0c6", accent: "#d9f7ea" },
    champan: { light: "#f6e7c6", mid: "#cdb184", dark: "#7e6640", glow: "#fff6df", accent: "#fffaf0" },
    cobre: { light: "#d98652", mid: "#94502a", dark: "#421d0c", glow: "#ffb37a", accent: "#ffe2c9" },
    marfil: { light: "#fbf5e8", mid: "#decfb6", dark: "#9a8869", glow: "#fffdf7", accent: "#fffefb" },
    negro: { light: "#3a3438", mid: "#1a1618", dark: "#070607", glow: "#8b7a63", accent: "#e8c877" },
    burdeos: { light: "#8e2438", mid: "#5c0f20", dark: "#26040c", glow: "#e05874", accent: "#f3d59b" },
    lila: { light: "#b891d8", mid: "#7a5299", dark: "#33204a", glow: "#e0c7ff", accent: "#f4e9ff" }
  };

  var sizesAll = ["34", "36", "38", "40", "42", "44", "46"];

  var products = [
    {
      id: "alborea",
      name: "Alboréa",
      category: "pedimiento",
      price: 690,
      color: "Rojo pasión",
      palette: "rojo",
      shape: "flared",
      badge: "Nuevo",
      fabric: "Gasa plisada y mikado",
      tagline: "Cola de volantes y escote corazón",
      sizes: sizesAll,
      desc: "El vestido que abre la noche. Cuerpo armado con ballenas, escote corazón y una falda de volantes que se mueve con cada paso. Pensado para pedimientos donde el suelo se convierte en escenario.",
      details: [
        "Cuerpo interior con ballenas y copa forrada",
        "Tres capas de gasa plisada con volante de remate",
        "Cola desmontable de 60 cm con botón forrado",
        "Cierre invisible en la espalda"
      ],
      care: "Limpieza en seco. Guardar en funda de algodón, nunca en plástico."
    },
    {
      id: "zaida",
      name: "Zaída",
      category: "pedimiento",
      price: 840,
      color: "Oro viejo",
      palette: "dorado",
      shape: "mermaid",
      badge: "Icono",
      fabric: "Bordado en hilo de oro",
      tagline: "Sirena bordada a mano",
      sizes: ["34", "36", "38", "40", "42", "44"],
      desc: "Bordado a mano sobre tul ilusión, con hilo metálico y pedrería cosida una a una. La silueta sirena abraza la cadera y estalla en la rodilla. Un vestido que pesa poco y se recuerda mucho.",
      details: [
        "Bordado artesanal de 180 horas por pieza",
        "Forro interior en crepé de seda",
        "Abertura discreta en la espalda",
        "Pedrería cosida, sin pegamentos"
      ],
      care: "Limpieza especializada en bordados. Repaso de pedrería gratuito el primer año."
    },
    {
      id: "triana",
      name: "Triana",
      category: "pedimiento",
      price: 780,
      color: "Fucsia flamenco",
      palette: "fucsia",
      shape: "flared",
      badgge: "",
      badge: "",
      fabric: "Gasa doble y satén",
      tagline: "Falda infinita, vuelo de feria",
      sizes: sizesAll,
      desc: "Volumen generoso y caída ligera para bailar sin parar. El fucsia se enciende con la luz y la falda dibuja círculos perfectos. Combinado con joya dorada, no necesita nada más.",
      details: [
        "Falda de 7 metros de vuelo",
        "Cintura interior elástica de confort",
        "Forro fresco de viscosa",
        "Bolsillos interiores ocultos"
      ],
      care: "Lavado a mano en frío o limpieza en seco. Planchar del revés a baja temperatura."
    },
    {
      id: "esmeralda",
      name: "Esmeralda",
      category: "pedimiento",
      price: 920,
      oldPrice: 1080,
      color: "Verde esmeralda",
      palette: "esmeralda",
      shape: "flared",
      badge: "Edición limitada",
      fabric: "Terciopelo y gasa",
      tagline: "Terciopelo con cola de catedral",
      sizes: ["36", "38", "40", "42", "44"],
      desc: "Terciopelo profundo en el cuerpo y gasa en la falda, con una cola que se arrastra como una sombra. Solo veinte piezas en el mundo, numeradas y firmadas.",
      details: [
        "Terciopelo de algodón con forro de seda",
        "Cola de 1,2 m con enganche desmontable",
        "20 unidades numeradas",
        "Incluye percha de madera y funda"
      ],
      care: "Limpieza en seco. Cepillar el terciopelo en el sentido de la fibra."
    },
    {
      id: "cali",
      name: "Calí",
      category: "invitada",
      price: 320,
      color: "Champán",
      palette: "champan",
      shape: "aline",
      badge: "",
      fabric: "Satén y encaje",
      tagline: "Capa de encaje y satén",
      sizes: sizesAll,
      desc: "La invitada que no necesita hablar alto. Satén fluido, capa de encaje bordado y un escote que ilumina el rostro. Perfecto para bodas de día y pedimientos de tarde.",
      details: [
        "Capa de encaje bordado desmontable",
        "Cintura marcada con cinta de seda",
        "Falda con forro y enagua de tul",
        "Cremallera oculta lateral"
      ],
      care: "Limpieza en seco. Guardar colgado para conservar la caída."
    },
    {
      id: "luna",
      name: "Luna de Cobre",
      category: "invitada",
      price: 295,
      color: "Cobre",
      palette: "cobre",
      shape: "mermaid",
      badge: "",
      fabric: "Creppe y lentejuela mate",
      tagline: "Sirena de lentejuela mate",
      sizes: ["34", "36", "38", "40", "42"],
      desc: "Lentejuela mate que refleja sin deslumbrar. La silueta sirena estiliza y el tono cobre favorece a todas las pieles. Un comodín de invitada que funciona de día y de noche.",
      details: [
        "Lentejuela mate cosida sobre tul",
        "Abertura trasera hasta la cintura",
        "Forro elástico de confort",
        "Largo estándar 150 cm (ajustable)"
      ],
      care: "Limpieza en seco. No planchar directamente sobre la lentejuela."
    },
    {
      id: "azahar",
      name: "Azahar",
      category: "invitada",
      price: 260,
      color: "Marfil",
      palette: "marfil",
      shape: "aline",
      badge: "Última unidad",
      fabric: "Crepé de seda",
      tagline: "Línea A en crepé de seda",
      sizes: ["36", "38", "40"],
      desc: "Sencillez que se nota en el tejido. Crepé de seda con caída pesada, manga corta y cintura limpia. El vestido que se puede repetir en tres bodas sin que nadie lo note.",
      details: [
        "100 % seda con forro de acetato",
        "Manga corta con puño forrado",
        "Largo midi 120 cm",
        "Bolsillos laterales"
      ],
      care: "Lavado a mano en frío con jabón neutro. Secar en horizontal."
    },
    {
      id: "faraona",
      name: "Faraona",
      category: "madrina",
      price: 540,
      color: "Negro y oro",
      palette: "negro",
      shape: "flared",
      badge: "",
      fabric: "Crepé y bordado dorado",
      tagline: "Negro con bordado de oro",
      sizes: sizesAll,
      desc: "El negro de madrina, elevado. Bordado dorado en el escote y una falda con vuelo justo para caminar del brazo. Elegancia rotunda sin renunciar a la fiesta.",
      details: [
        "Bordado dorado cosido a mano en el escote",
        "Falda con vuelo y forro opaco",
        "Manga francesa desmontable",
        "Cintura con cinta de raso"
      ],
      care: "Limpieza en seco. No usar suavizante ni secadora."
    },
    {
      id: "dukas",
      name: "Dukas",
      category: "madrina",
      price: 480,
      color: "Burdeos",
      palette: "burdeos",
      shape: "twopiece",
      badge: "",
      fabric: "Crepé y satén",
      tagline: "Dos piezas con falda de godets",
      sizes: ["36", "38", "40", "42", "44"],
      desc: "Dos piezas que se pueden separar y repetir. Top de crepé con escote cuadrado y falda de godets en satén. Comodidad de madrina, presencia de protagonista.",
      details: [
        "Top forrado con cremallera lateral",
        "Falda de godets con cintura alta",
        "Piezas vendidas juntas",
        "Largo de falda 105 cm"
      ],
      care: "Limpieza en seco. Planchar a baja temperatura."
    },
    {
      id: "rumba",
      name: "Rumba",
      category: "fiesta",
      price: 210,
      color: "Rojo cereza",
      palette: "rojo",
      shape: "twopiece",
      badge: "",
      fabric: "Gasa y punto elástico",
      tagline: "Dos piezas para bailar",
      sizes: sizesAll,
      desc: "Top corto con lazada y falda de gasa con abertura. Ligero, fresco y pensado para moverse. La pieza que se queda hasta el último pasodoble.",
      details: [
        "Punto elástico de secado rápido",
        "Falda con abertura lateral",
        "Lazada ajustable en la espalda",
        "Lavar y listo"
      ],
      care: "Lavado a máquina 30°. No usar secadora."
    },
    {
      id: "sombra",
      name: "Sombra",
      category: "fiesta",
      price: 240,
      color: "Negro noche",
      palette: "negro",
      shape: "mermaid",
      badge: "",
      fabric: "Tul y pedrería",
      tagline: "Transparencias y pedrería",
      sizes: ["34", "36", "38", "40", "42"],
      desc: "Tul negro con pedrería cosida en los laterales. Silueta sirena, espalda abierta y un brillo que solo aparece cuando te mueves. Para noches que piden poco y dicen mucho.",
      details: [
        "Tul doble con forro interior",
        "Pedrería cosida en laterales",
        "Espalda abierta con cierre de gancho",
        "Largo 155 cm con cola corta"
      ],
      care: "Limpieza en seco. Guardar colgado y protegido del sol."
    },
    {
      id: "aurora",
      name: "Aurora",
      category: "novia",
      price: 1290,
      color: "Marfil antiguo",
      palette: "marfil",
      shape: "flared",
      badge: "A medida",
      fabric: "Mikado y encaje de bolillos",
      tagline: "Novia gitana, hecha contigo",
      sizes: ["36", "38", "40", "42", "44"],
      desc: "Nuestra pieza de novia: mikado con cuerpo armado, encaje de bolillos en el escote y una falda que se abre como una flor. Se ajusta en dos pruebas y se termina a mano en el atelier.",
      details: [
        "Dos pruebas incluidas en Sevilla",
        "Encaje de bolillos cosido a mano",
        "Cuerpo con ballenas y copa forrada",
        "Cola de 1,5 m desmontable"
      ],
      care: "Limpieza en seco especializada. Incluye funda de algodón y percha."
    }
  ];

  /* Cada pieza hereda su foto de la carpeta común. Una pieza puede llevar la
     suya propia añadiendo img: "assets/img/loquesea.jpg" en su objeto. */
  products.forEach(function (p) {
    if (p.img === undefined) {
      p.img = config.photos ? config.photos + p.id + config.photoExt : "";
    }
  });

  /* ---- utilidades de datos ---- */
  function byId(id) {
    for (var i = 0; i < products.length; i++) if (products[i].id === id) return products[i];
    return null;
  }
  function categoryName(id) {
    for (var i = 0; i < categories.length; i++) if (categories[i].id === id) return categories[i].name;
    return id;
  }
  function palette(name) {
    return palettes[name] || palettes.dorado;
  }

  return {
    config: config,
    categories: categories,
    palettes: palettes,
    products: products,
    byId: byId,
    categoryName: categoryName,
    palette: palette
  };
})();
