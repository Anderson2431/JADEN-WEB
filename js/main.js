// =====================================================
// JADEN - main.js
// =====================================================

const WHATSAPP = "593969453652";

// ---------- DATOS (arreglo de objetos, como structs) ----------
const productos = [
  {
    id: "airpods-pro-2",
    nombre: "AirPods Pro 2",
    precio: 20,
    detalle: "Estuche incluido · Colores disponibles",
    frames: 6,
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
    frames: 6,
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
    frames: 6,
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
    frames: 6,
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
    frames: 6,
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
    frames: 6,
    caracteristicas: [
      "Acoplamiento magnético directo sin cables.",
      "Diseño ultracompacto en acabado negro mate.",
      "Puertos integrados para recarga rápida y práctica."
    ]
  }
];

// ---------- VISOR: arrastrar para girar ----------
function activarVisor(visor) {
  const img = visor.querySelector("img");
  const total = Number(visor.dataset.frames);
  const id = visor.dataset.id;

  let frame = 0;
  let arrastrando = false;
  let xInicial = 0;
  let frameInicial = 0;

  // Precarga las fotos para que no parpadee al girar
  for (let i = 1; i <= total; i++) {
    const pre = new Image();
    pre.src = `img/productos/${id}/${i}.png`;
  }

  visor.addEventListener("pointerdown", (e) => {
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
    frame = (((frameInicial - pasos) % total) + total) % total;
    img.src = `img/productos/${id}/${frame + 1}.png`;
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
    <div class="visor" data-id="${p.id}" data-frames="${p.frames}">
      <img src="img/productos/${p.id}/1.png" alt="${p.nombre}"
           draggable="false" onerror="this.onerror=null;this.src='img/logo.png'">
      <span class="visor__pista">↔ Desliza para girar</span>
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

  activarVisor(tarjeta.querySelector(".visor"));
  return tarjeta;
}

// ---------- ARRANQUE (el "main") ----------
const lista = document.getElementById("lista-productos");
productos.forEach((p) => lista.appendChild(crearTarjeta(p)));

const btnWhatsapp = document.getElementById("btn-whatsapp");
btnWhatsapp.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hola JADEN, quiero información")}`;
btnWhatsapp.target = "_blank";