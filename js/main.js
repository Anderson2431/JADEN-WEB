// =====================================================
// JADEN STORE - main.js
// =====================================================

const WHATSAPP = "593969453652";
const MAX_FOTOS = 120;   // límite de seguridad al contar fotos

// ---------- PROMOCIÓN DE NAVIDAD ----------
// Para cambiar el porcentaje o la fecha, edita solo estas dos líneas.
// Para apagar la oferta antes de tiempo, pon DESCUENTO = 0.
const DESCUENTO = 15;                              // porcentaje
const FECHA_FIN = new Date(2026, 11, 31, 23, 59, 59);   // mes 11 = diciembre (enero es 0)

// ¿La oferta sigue activa? (compara con la fecha del dispositivo del visitante)
function promoActiva() {
  return DESCUENTO > 0 && new Date() <= FECHA_FIN;
}

// Precio con descuento, redondeado a centavos (20 -> 17, 25 -> 21.25)
function precioConDescuento(precio) {
  return Math.round(precio * (100 - DESCUENTO)) / 100;
}

// Formato: 17 -> "$17", 21.25 -> "$21.25", 25.5 -> "$25.50"
function formatoPrecio(n) {
  return "$" + (Number.isInteger(n) ? n : n.toFixed(2));
}

// Franja roja de arriba
(function mostrarFranja() {
  if (!promoActiva()) return;

  const dias = Math.ceil((FECHA_FIN - new Date()) / 86400000);
  const quedan =
    dias <= 1 ? "¡último día!" : `quedan ${dias} días`;

  document.getElementById("promo-texto").innerHTML =
    `<strong>${DESCUENTO}% de descuento por Navidad</strong> · hasta el 31 de diciembre · ${quedan}`;
  document.getElementById("promo").hidden = false;
})();

// ---------- COLORES REUTILIZABLES ----------
const BLANCO = { nombre: "Blanco", hex: "#f5f5f7" };
const NEGRO  = { nombre: "Negro",  hex: "#1c1c1e" };

// ---------- DATOS (arreglo de objetos, como structs) ----------
// categoria: airpods | airpods-max | apple-watch | accesorios
// colores: si no tiene, no se muestra la paleta
// palabras: sinónimos para que el buscador los encuentre
const productos = [
  {
    id: "airpods-pro-2",
    nombre: "AirPods Pro 2",
    categoria: "airpods",
    palabras: "audifonos auriculares inalambricos",
    precio: 20,
    detalle: "Estuche incluido",
    caracteristicas: [
      "Cancelación Activa de Ruido y Audio Adaptativo (chip H2).",
      "Resistencia al agua y al sudor IPX4.",
      "Hasta 30 horas de batería con estuche MagSafe."
    ]
  },
  {
    id: "airpods-pro-3",
    nombre: "AirPods Pro 3",
    categoria: "airpods",
    palabras: "audifonos auriculares inalambricos",
    precio: 30,
    detalle: "Estuche incluido",
    caracteristicas: [
      "Cancelación Activa de Ruido y sensor de frecuencia cardiaca.",
      "Resistencia superior al polvo y al agua IP57.",
      "Hasta 8 horas de escucha continua."
    ]
  },
  {
    id: "airpods-4",
    nombre: "AirPods 4.ª gen.",
    categoria: "airpods",
    palabras: "audifonos auriculares inalambricos cuarta generacion",
    precio: 25,
    detalle: "Estuche incluido",
    caracteristicas: [
      "Diseño abierto ergonómico con chip H2.",
      "Disponible en versión con Cancelación Activa de Ruido.",
      "Estuche compacto USB-C con hasta 30 horas totales."
    ]
  },
  {
    id: "apple-watch-ultra-3",
    nombre: "Apple Watch Ultra 3",
    categoria: "apple-watch",
    palabras: "reloj smartwatch",
    precio: 35,
    detalle: "",
    colores: [
      BLANCO,
      NEGRO,
      { nombre: "Naranja", hex: "#ff7a1a" }
    ],
    caracteristicas: [
      "Caja de titanio de 49 mm y pantalla de 3.000 nits.",
      "GPS de doble frecuencia y sensores deportivos avanzados.",
      "Hasta 42 horas de batería (72 h en bajo consumo)."
    ]
  },
  {
    id: "airpods-max",
    nombre: "AirPods Max",
    categoria: "airpods-max",
    palabras: "audifonos diadema over ear inalambricos",
    precio: 33,
    detalle: "",
    colores: [
      BLANCO,
      NEGRO,
      { nombre: "Rosa",     hex: "#ffaef8" },
      { nombre: "Morado",   hex: "#c084e4" },
      { nombre: "Azul",     hex: "#3e83ca" },
      { nombre: "Amarillo", hex: "#f3d47c" },
      { nombre: "Verde",    hex: "#85c96e" }
    ],
    caracteristicas: [
      "Sonido de alta fidelidad con Cancelación Activa de Ruido.",
      "Copas de aluminio anodizado y diadema de malla transpirable.",
      "Almohadillas acústicas diseñadas para máxima comodidad."
    ]
  },
  {
    id: "battery-pack",
    nombre: "Battery Pack (iPhone)",
    categoria: "accesorios",
    palabras: "bateria cargador power bank accesorio",
    precio: 30,
    detalle: "",
    colores: [BLANCO, NEGRO],
    caracteristicas: [
      "Acoplamiento magnético directo sin cables.",
      "Diseño ultracompacto en acabado negro mate.",
      "Puertos integrados para recarga rápida y práctica."
    ]
  }
];

// ---------- BÚSQUEDA: utilidades ----------
// Pasa a minúsculas y quita tildes ("Batería" -> "bateria")
function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Texto donde se busca: nombre, categoría, sinónimos, colores y características
function textoBusqueda(p) {
  const colores = (p.colores || []).map((c) => c.nombre).join(" ");
  return normalizar(
    [p.nombre, p.categoria.replace("-", " "), p.palabras, p.detalle, colores, p.caracteristicas.join(" ")].join(" ")
  );
}

// ---------- CONTAR FOTOS AUTOMÁTICAMENTE ----------
function existeImagen(src) {
  return new Promise((resolver) => {
    const img = new Image();
    img.onload = () => resolver(true);
    img.onerror = () => resolver(false);
    img.src = src;
  });
}

// Prueba 1.png, 2.png, 3.png... hasta que una no exista
async function contarFotos(id) {
  let total = 0;
  while (total < MAX_FOTOS) {
    const hay = await existeImagen(`img/productos/${id}/${total + 1}.png`);
    if (!hay) break;
    total++;
  }
  return total;
}

// ---------- HERO: si existe img/hero.png, se activa el diseño con imagen ----------
existeImagen("img/hero.png").then((hay) => {
  if (hay) document.getElementById("inicio").classList.add("hero--con-imagen");
});

// ---------- VISOR: carrusel (flechas + arrastrar + hover automático) ----------
function activarVisor(visor, total) {
  const img = visor.querySelector("img");
  const contador = visor.querySelector(".visor__contador");
  const id = visor.dataset.id;

  let frame = 0;
  let arrastrando = false;
  let xInicial = 0;
  let frameInicial = 0;
  let temporizador = null;

  function mostrar(n) {
    frame = ((n % total) + total) % total;   // módulo que nunca da negativo
    img.src = `img/productos/${id}/${frame + 1}.png`;
    contador.textContent = `${frame + 1} / ${total}`;
  }

  visor.querySelectorAll("[hidden]").forEach((el) => (el.hidden = false));
  mostrar(0);

  visor.querySelector(".visor__btn--prev").addEventListener("click", () => {
    detenerAuto();
    mostrar(frame - 1);
  });
  visor.querySelector(".visor__btn--next").addEventListener("click", () => {
    detenerAuto();
    mostrar(frame + 1);
  });

  // Carrusel automático al pasar el mouse (solo PC)
  const velocidad = total >= 12 ? 120 : 900;

  function iniciarAuto() {
    detenerAuto();
    temporizador = setInterval(() => mostrar(frame + 1), velocidad);
  }

  function detenerAuto() {
    clearInterval(temporizador);
    temporizador = null;
  }

  visor.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !arrastrando) iniciarAuto();
  });

  visor.addEventListener("pointerleave", (e) => {
    detenerAuto();
    if (e.pointerType === "mouse") mostrar(0);
  });

  // Arrastrar con mouse o dedo
  visor.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".visor__btn")) return;
    detenerAuto();
    arrastrando = true;
    xInicial = e.clientX;
    frameInicial = frame;
    visor.setPointerCapture(e.pointerId);
    visor.classList.add("activo");
  });

  visor.addEventListener("pointermove", (e) => {
    if (!arrastrando) return;
    const pxPorFrame = visor.clientWidth / total;
    const pasos = Math.floor((e.clientX - xInicial) / pxPorFrame);
    mostrar(frameInicial - pasos);
  });

  const soltar = () => {
    arrastrando = false;
    visor.classList.remove("activo");
  };
  visor.addEventListener("pointerup", soltar);
  visor.addEventListener("pointercancel", soltar);
}

// ---------- TARJETA DE PRODUCTO ----------
function crearTarjeta(p) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "producto";
  tarjeta.dataset.categoria = p.categoria;
  tarjeta.dataset.busqueda = textoBusqueda(p);

  // --- Precio (con o sin oferta) ---
  const enOferta = promoActiva() && p.precio !== null;
  const precioFinal = enOferta ? precioConDescuento(p.precio) : p.precio;
  const textoPrecio = p.precio === null ? "Consultar precio" : formatoPrecio(precioFinal);

  const htmlPrecio = enOferta
    ? `<p class="precio">
         <span class="precio__antes">${formatoPrecio(p.precio)}</span>
         <span class="precio__ahora">${textoPrecio}</span>
         <span class="precio__etiqueta">-${DESCUENTO}%</span>
       </p>`
    : `<p class="precio">${textoPrecio}</p>`;

  const htmlOferta = enOferta
    ? `<span class="visor__oferta">-${DESCUENTO}% Navidad</span>`
    : "";

  const listaCaract = p.caracteristicas
    .map((c) => `<li>${c}</li>`)
    .join("");

  // Detalle (solo si tiene texto)
  const htmlDetalle = p.detalle ? `<p class="detalle">${p.detalle}</p>` : "";

  // Paleta de colores (solo si el producto tiene colores)
  let htmlColores = "";
  if (p.colores) {
    const botones = p.colores
      .map(
        (c) => `<button class="color" style="--c:${c.hex}" title="${c.nombre}"
                  aria-label="${c.nombre}" data-nombre="${c.nombre}"></button>`
      )
      .join("");
    htmlColores = `
      <div class="colores">
        <p class="colores__titulo">Colores disponibles <strong class="colores__sel"></strong></p>
        <div class="colores__lista">${botones}</div>
      </div>`;
  }

  tarjeta.innerHTML = `
    <div class="visor" data-id="${p.id}">
      <img src="img/productos/${p.id}/1.png" alt="${p.nombre}" draggable="false"
           onerror="this.onerror=null;this.src='img/logo.png';this.classList.add('sin-foto')">
      ${htmlOferta}
      <button class="visor__btn visor__btn--prev" aria-label="Foto anterior" hidden>
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <button class="visor__btn visor__btn--next" aria-label="Foto siguiente" hidden>
        <i class="fa-solid fa-chevron-right"></i>
      </button>
      <span class="visor__contador" hidden></span>
    </div>
    <h3>${p.nombre}</h3>
    ${htmlPrecio}
    ${htmlDetalle}
    ${htmlColores}
    <details class="caract" open>
      <summary>Características</summary>
      <ul>${listaCaract}</ul>
    </details>
    <a class="btn btn-wa" target="_blank" rel="noopener" href="#">Pedir por WhatsApp</a>
  `;

  // --- Enlace de WhatsApp (incluye el color elegido y la oferta) ---
  const btnWa = tarjeta.querySelector(".btn-wa");
  let colorElegido = "";

  function actualizarWhatsapp() {
    const extra = colorElegido ? ` Color: ${colorElegido}.` : "";
    const detallePrecio = enOferta
      ? `${textoPrecio}, con ${DESCUENTO}% de descuento navideño, antes ${formatoPrecio(p.precio)}`
      : textoPrecio;
    const mensaje = `Hola JADEN, me interesa el ${p.nombre} (${detallePrecio}).${extra} ¿Está disponible?`;
    btnWa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  }
  actualizarWhatsapp();

  // --- Selección de color ---
  if (p.colores) {
    const swatches = tarjeta.querySelectorAll(".color");
    const etiqueta = tarjeta.querySelector(".colores__sel");

    swatches.forEach((s) => {
      s.addEventListener("click", () => {
        const yaActivo = s.classList.contains("activo");
        swatches.forEach((x) => x.classList.remove("activo"));

        if (yaActivo) {
          colorElegido = "";                       // segundo clic = quitar selección
        } else {
          s.classList.add("activo");
          colorElegido = s.dataset.nombre;
        }
        etiqueta.textContent = colorElegido ? `· ${colorElegido}` : "";
        actualizarWhatsapp();
      });
    });
  }

  // --- Carrusel de fotos: se activa solo si hay 2 o más ---
  const visor = tarjeta.querySelector(".visor");
  contarFotos(p.id).then((total) => {
    if (total >= 2) activarVisor(visor, total);
  });

  return tarjeta;
}

// ---------- RENDER DEL CATÁLOGO ----------
const lista = document.getElementById("lista-productos");
productos.forEach((p) => lista.appendChild(crearTarjeta(p)));

// ---------- FILTROS: categoría + búsqueda ----------
const botonesCat = document.querySelectorAll(".cat");
const sinResultados = document.getElementById("sin-resultados");
const estado = { categoria: "todos", texto: "" };

function irAlCatalogo() {
  document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
}

function aplicarFiltros() {
  const palabras = normalizar(estado.texto.trim()).split(/\s+/).filter(Boolean);
  let visibles = 0;

  document.querySelectorAll(".producto").forEach((t) => {
    const okCategoria = estado.categoria === "todos" || t.dataset.categoria === estado.categoria;
    const okTexto = palabras.every((w) => t.dataset.busqueda.includes(w));
    t.hidden = !(okCategoria && okTexto);
    if (!t.hidden) visibles++;
  });

  botonesCat.forEach((b) => b.classList.toggle("activo", b.dataset.filtro === estado.categoria));

  sinResultados.hidden = visibles > 0;
  if (visibles === 0) {
    sinResultados.textContent = `No encontramos productos para «${estado.texto.trim()}». Prueba con otra palabra.`;
  }
}

// Clic en una categoría: limpia la búsqueda y filtra
botonesCat.forEach((b) => {
  b.addEventListener("click", () => {
    estado.categoria = b.dataset.filtro;
    estado.texto = "";
    campo.value = "";
    btnLimpiar.hidden = true;
    aplicarFiltros();
    irAlCatalogo();
  });
});

// ---------- BUSCADOR (lupa) ----------
const btnBuscar = document.getElementById("btn-buscar");
const buscador = document.getElementById("buscador");
const campo = document.getElementById("campo-buscar");
const btnLimpiar = document.getElementById("btn-limpiar");

function abrirBuscador() {
  cerrarMenu();
  buscador.hidden = false;
  btnBuscar.setAttribute("aria-expanded", true);
  campo.focus();
}

function cerrarBuscador() {
  buscador.hidden = true;
  btnBuscar.setAttribute("aria-expanded", false);
  // Al cerrar, se borra la búsqueda y vuelven todos los productos
  if (estado.texto !== "") {
    estado.texto = "";
    campo.value = "";
    btnLimpiar.hidden = true;
    aplicarFiltros();
  }
}

btnBuscar.addEventListener("click", () => {
  if (buscador.hidden) abrirBuscador();
  else cerrarBuscador();
});

campo.addEventListener("input", () => {
  const eraVacio = estado.texto.trim() === "";
  estado.texto = campo.value;
  btnLimpiar.hidden = campo.value === "";

  // Al buscar, se miran todas las categorías
  if (estado.texto.trim() !== "") estado.categoria = "todos";

  aplicarFiltros();

  // Al empezar a escribir, baja al catálogo
  if (eraVacio && estado.texto.trim() !== "") irAlCatalogo();
});

campo.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    irAlCatalogo();
    campo.blur();
  }
  if (e.key === "Escape") cerrarBuscador();
});

btnLimpiar.addEventListener("click", () => {
  campo.value = "";
  estado.texto = "";
  btnLimpiar.hidden = true;
  aplicarFiltros();
  campo.focus();
});

// ---------- MENÚ DE CELULAR ----------
const menu = document.getElementById("menu");
const btnMenu = document.getElementById("btn-menu");

function cerrarMenu() {
  menu.classList.remove("abierto");
  btnMenu.setAttribute("aria-expanded", false);
}

btnMenu.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  btnMenu.setAttribute("aria-expanded", abierto);
  if (abierto && !buscador.hidden) cerrarBuscador();
});

menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", cerrarMenu));

// ---------- MENÚ: resalta la sección donde estás ----------
const enlaces = document.querySelectorAll(".navbar__menu a");
const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) {
        enlaces.forEach((a) =>
          a.classList.toggle("activo", a.getAttribute("href") === `#${e.target.id}`)
        );
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

["inicio", "categorias", "catalogo", "nosotros"].forEach((id) =>
  observador.observe(document.getElementById(id))
);