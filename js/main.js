// =====================================================
// JADEN STORE - main.js
// =====================================================

const WHATSAPP = "593969453652";
const MAX_FOTOS = 120;   // límite de seguridad al contar fotos

// ---------- DATOS (arreglo de objetos, como structs) ----------
const productos = [
  {
    id: "airpods-pro-2",
    nombre: "AirPods Pro 2",
    precio: 20,
    detalle: "Estuche incluido · Colores disponibles",
    caracteristicas: [
      "Cancelación Activa de Ruido y Audio Adaptativo (chip H2).",
      "Resistencia al agua y al sudor IPX4.",
      "Hasta 30 horas de batería con estuche MagSafe."
    ]
  },
  {
    id: "airpods-pro-3",
    nombre: "AirPods Pro 3",
    precio: 30,
    detalle: "Estuche incluido · Colores disponibles",
    caracteristicas: [
      "Cancelación Activa de Ruido y sensor de frecuencia cardiaca.",
      "Resistencia superior al polvo y al agua IP57.",
      "Hasta 8 horas de escucha continua."
    ]
  },
  {
    id: "airpods-4",
    nombre: "AirPods 4.ª gen.",
    precio: 25,
    detalle: "Estuche incluido · Colores disponibles",
    caracteristicas: [
      "Diseño abierto ergonómico con chip H2.",
      "Disponible en versión con Cancelación Activa de Ruido.",
      "Estuche compacto USB-C con hasta 30 horas totales."
    ]
  },
  {
    id: "apple-watch-ultra-3",
    nombre: "Apple Watch Ultra 3",
    precio: 35,
    detalle: "Colores disponibles",
    caracteristicas: [
      "Caja de titanio de 49 mm y pantalla de 3.000 nits.",
      "GPS de doble frecuencia y sensores deportivos avanzados.",
      "Hasta 42 horas de batería (72 h en bajo consumo)."
    ]
  },
  {
    id: "airpods-max",
    nombre: "AirPods Max",
    precio: 33,
    detalle: "Colores disponibles",
    caracteristicas: [
      "Sonido de alta fidelidad con Cancelación Activa de Ruido.",
      "Copas de aluminio anodizado y diadema de malla transpirable.",
      "Almohadillas acústicas diseñadas para máxima comodidad."
    ]
  },
  {
    id: "battery-pack",
    nombre: "Battery Pack (iPhone)",
    precio: 30,
    detalle: "Blanco y negro",
    caracteristicas: [
      "Acoplamiento magnético directo sin cables.",
      "Diseño ultracompacto en acabado negro mate.",
      "Puertos integrados para recarga rápida y práctica."
    ]
  }
];

// ---------- CONTAR FOTOS AUTOMÁTICAMENTE ----------
// Devuelve una promesa: true si la imagen existe, false si da error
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

  // Muestra la foto número n (con vuelta al inicio/final)
  function mostrar(n) {
    frame = ((n % total) + total) % total;   // módulo que nunca da negativo
    img.src = `img/productos/${id}/${frame + 1}.png`;
    contador.textContent = `${frame + 1} / ${total}`;
  }

  // Muestra los controles ocultos (flechas, contador, pista)
  visor.querySelectorAll("[hidden]").forEach((el) => (el.hidden = false));
  mostrar(0);

  // --- Botones anterior / siguiente ---
  visor.querySelector(".visor__btn--prev").addEventListener("click", () => {
    detenerAuto();
    mostrar(frame - 1);
  });
  visor.querySelector(".visor__btn--next").addEventListener("click", () => {
    detenerAuto();
    mostrar(frame + 1);
  });

  // --- Carrusel automático al pasar el mouse (solo PC) ---
  const velocidad = total >= 12 ? 120 : 900;   // muchas fotos = giro rápido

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
    if (e.pointerType === "mouse") mostrar(0);   // vuelve a la foto principal
  });

  // --- Arrastrar con mouse o dedo ---
  visor.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".visor__btn")) return;   // los botones no inician arrastre
    detenerAuto();
    arrastrando = true;
    xInicial = e.clientX;
    frameInicial = frame;
    visor.setPointerCapture(e.pointerId);
    visor.classList.add("activo");
  });

  visor.addEventListener("pointermove", (e) => {
    if (!arrastrando) return;
    const pxPorFrame = visor.clientWidth / total;   // arrastrar todo el ancho = una vuelta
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

  const textoPrecio = p.precio === null ? "Consultar precio" : `$${p.precio}`;
  const mensaje = encodeURIComponent(
    `Hola JADEN, me interesa el ${p.nombre} (${textoPrecio}). ¿Está disponible?`
  );

  const listaCaract = p.caracteristicas
    .map((c) => `<li>${c}</li>`)
    .join("");

  tarjeta.innerHTML = `
    <div class="visor" data-id="${p.id}">
      <img src="img/productos/${p.id}/1.png" alt="${p.nombre}" draggable="false"
           onerror="this.onerror=null;this.src='img/logo.png';this.classList.add('sin-foto')">
      <button class="visor__btn visor__btn--prev" aria-label="Foto anterior" hidden>
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <button class="visor__btn visor__btn--next" aria-label="Foto siguiente" hidden>
        <i class="fa-solid fa-chevron-right"></i>
      </button>
      <span class="visor__contador" hidden></span>
      <span class="visor__pista" hidden>↔ Desliza para girar</span>
    </div>
    <h3>${p.nombre}</h3>
    <p class="precio">${textoPrecio}</p>
    <p class="detalle">${p.detalle}</p>
    <details class="caract" open>
      <summary>Características</summary>
      <ul>${listaCaract}</ul>
    </details>
    <a class="btn" target="_blank" rel="noopener"
       href="https://wa.me/${WHATSAPP}?text=${mensaje}">Pedir por WhatsApp</a>
  `;

  // Cuenta las fotos de esa carpeta y activa el carrusel solo si hay 2 o más
  const visor = tarjeta.querySelector(".visor");
  contarFotos(p.id).then((total) => {
    if (total >= 2) activarVisor(visor, total);
  });

  return tarjeta;
}

// ---------- ARRANQUE (el "main") ----------
const lista = document.getElementById("lista-productos");
productos.forEach((p) => lista.appendChild(crearTarjeta(p)));