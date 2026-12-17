/* =========================================================
   ALEXA DINORAH · XV AÑOS
   Todo lo que cambia está en EVENTO. Un campo vacío ("")
   deja en la página el texto que ya trae puesto.
   ========================================================= */
const EVENTO = {
  nombre: "Alexa Dinorah",
  frase: "",                              // la frase que elija ella
  fecha: "2027-03-20T17:00",              // año-mes-día T hora:minutos (la misa)
  duracionHoras: 8,                       // para el evento del calendario
  misa: {
    lugar: "Parroquia de Santa Teresita del Niño Jesús",
    direccion: "Circuito Circunvalación Poniente 39, Cd. Satélite, Naucalpan de Juárez, Estado de México, C.P. 53100",
    mapaUrl: ""                           // pega aquí el enlace exacto de Google Maps
  },
  fiesta: {
    lugar: "Puerta Grande",
    direccion: "Alexander Von Humboldt 14, Lomas Verdes 3a sección, 53125, Naucalpan de Juárez, Estado de México",
    hora: "",                             // Ej.: "19:30 h"
    mapaUrl: ""
  },
  whatsapp: "525514947944",               // con lada de país, solo dígitos. Ej.: "5215512345678"
  albumUrl: "",                           // enlace del álbum de fotos, el día del evento

  /* FECHA LÍMITE PARA CONFIRMAR.
     Por defecto se calcula sola, 3 semanas antes del evento.
     Si cambia la fecha del evento, el límite se mueve con ella.
     ¿Quieres una fecha fija distinta? Ponla en rsvpFecha y manda sobre lo demás. */
  rsvpSemanasAntes: 3,
  rsvpFecha: ""                           // Ej.: "2027-02-27"
};

/* PASE POR INVITADO: cada familia recibe su enlace.
   tusitio.com/?invitado=Familia%20Pérez&lugares=4            */
const url = new URLSearchParams(location.search);
const INVITADO = { nombre: url.get("invitado") || "", lugares: url.get("lugares") || "" };

const $ = (s) => document.querySelector(s);
const poner = (campo, texto) => {
  if (!texto) return;
  document.querySelectorAll(`[data-campo="${campo}"]`).forEach((el) => { el.textContent = texto; });
};
const desactivar = (b, motivo) => {
  if (!b) return;
  b.setAttribute("aria-disabled", "true");
  b.removeAttribute("href");
  b.title = motivo;
};
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* ---------- 1. Textos ---------- */
const fecha = new Date(EVENTO.fecha);
const fechaOk = !isNaN(fecha);
if (fechaOk) {
  const d = (o) => fecha.toLocaleDateString("es-MX", o);
  poner("diaSemana", d({ weekday: "long" }));
  poner("diaNumero", d({ day: "numeric" }));
  poner("mes", d({ month: "long" }));
  poner("anio", d({ year: "numeric" }));
  poner("misaHora", fecha.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false }) + " h");
}
poner("frase", EVENTO.frase);
poner("fiestaHora", EVENTO.fiesta.hora);

/* Fecha límite para confirmar: la fija si la hay, si no 3 semanas antes. */
let limite = EVENTO.rsvpFecha ? new Date(EVENTO.rsvpFecha + "T12:00") : null;
if (!limite && fechaOk && EVENTO.rsvpSemanasAntes) {
  limite = new Date(fecha);
  limite.setDate(limite.getDate() - EVENTO.rsvpSemanasAntes * 7);
}
if (limite && !isNaN(limite)) {
  const dia = limite.toLocaleDateString("es-MX", { weekday: "long" });
  const resto = limite.toLocaleDateString("es-MX", { day: "numeric", month: "long" });
  poner("limite", `Confírmame antes del ${dia} ${resto}.`);
}

/* ---------- 2. Botones ---------- */
const mapa = (sede) => sede.mapaUrl
  || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${sede.lugar}, ${sede.direccion}`);
$("#mapaMisa").href = mapa(EVENTO.misa);
$("#mapaFiesta").href = mapa(EVENTO.fiesta);

const btnWa = $("#btnWhatsapp");
if (EVENTO.whatsapp) {
  const firma = INVITADO.nombre ? ` Somos ${INVITADO.nombre}.` : "";
  const texto = `¡Hola! Confirmo mi asistencia a los XV años de ${EVENTO.nombre}.${firma}`;
  btnWa.href = `https://wa.me/${EVENTO.whatsapp}?text=${encodeURIComponent(texto)}`;
} else {
  desactivar(btnWa, "Falta el número de WhatsApp");
}

const btnCal = $("#btnCalendario");
if (fechaOk) {
  const dos = (n) => String(n).padStart(2, "0");
  const sello = (f) => `${f.getFullYear()}${dos(f.getMonth()+1)}${dos(f.getDate())}T${dos(f.getHours())}${dos(f.getMinutes())}00`;
  const fin = new Date(fecha.getTime() + EVENTO.duracionHoras * 3600000);
  btnCal.href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE",
    text: `XV años de ${EVENTO.nombre}`,
    dates: `${sello(fecha)}/${sello(fin)}`,
    location: `${EVENTO.misa.lugar}, ${EVENTO.misa.direccion}`
  });
} else {
  desactivar(btnCal, "Falta la fecha");
}

/* ---------- 3. Cuenta regresiva en vivo ---------- */
const piezasTiempo = {
  dias: $('[data-t="dias"]'), horas: $('[data-t="horas"]'),
  minutos: $('[data-t="minutos"]'), segundos: $('[data-t="segundos"]')
};
function actualizarCuenta() {
  if (!fechaOk) return;
  let restante = Math.max(0, fecha.getTime() - Date.now());
  const dias = Math.floor(restante / 86400000); restante %= 86400000;
  const horas = Math.floor(restante / 3600000); restante %= 3600000;
  const minutos = Math.floor(restante / 60000); restante %= 60000;
  const segundos = Math.floor(restante / 1000);
  piezasTiempo.dias.textContent = dias;
  piezasTiempo.horas.textContent = String(horas).padStart(2, "0");
  piezasTiempo.minutos.textContent = String(minutos).padStart(2, "0");
  piezasTiempo.segundos.textContent = String(segundos).padStart(2, "0");
}
actualizarCuenta();
setInterval(actualizarCuenta, 1000);

/* Apertura del sobre */
const umbral = $("#umbral");
const cuerpo = document.body;
let abierta = false;
const audioFondo = $("#musicaFondo");
const controlMusica = $("#musicControl");
function sincronizarMusica() {
  const activo = !audioFondo.paused;
  controlMusica.classList.toggle("is-playing", activo);
  controlMusica.setAttribute("aria-pressed", String(activo));
  controlMusica.setAttribute("aria-label", activo ? "Pausar música" : "Reproducir música");
}
async function reproducirMusica() {
  try { await audioFondo.play(); } catch { /* el navegador puede esperar al toque en el control */ }
  sincronizarMusica();
}
controlMusica.addEventListener("click", async () => {
  if (audioFondo.paused) await reproducirMusica();
  else { audioFondo.pause(); sincronizarMusica(); }
});
audioFondo.addEventListener("play", sincronizarMusica);
audioFondo.addEventListener("pause", sincronizarMusica);

function abrir() {
  if (abierta) return;
  abierta = true;
  window.scrollTo(0, 0);
  reproducirMusica();
  cuerpo.classList.add("is-opening");
  const duracion = sinMovimiento ? 180 : 1100;
  setTimeout(() => {
    cuerpo.classList.remove("cerrada");
    cuerpo.classList.add("abierta");
    cuerpo.classList.add("is-revealed");
    cuerpo.classList.add("hero-revealed");
    cuerpo.classList.remove("is-opening");
    window.scrollTo(0, 0);
  }, duracion);
}

umbral.addEventListener("click", abrir);
umbral.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); }
});
// quien intente deslizar también la abre, en vez de quedarse atorado
// La mariposa es el gesto principal; el scroll no dispara la apertura por accidente.

/* Pétalos ambientales: empiezan al revelarse la portada y mantienen ritmos desfasados. */
const capaPetalos = $("#petalLayer");
const coloresPetalo = ["#C81D3B", "#E85D75", "#F9D5DC", "#FF8FA3", "#E2B488"];
for (let i = 0; i < 18; i++) {
  const petalo = document.createElement("span");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const forma = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const ancho = 10 + (i * 7 % 13);
  const alto = Math.round(ancho * (1.35 + (i % 3) * .1));
  svg.setAttribute("viewBox", "0 0 24 32");
  svg.setAttribute("width", ancho);
  svg.setAttribute("height", alto);
  forma.setAttribute("d", "M12 1 C20 8 23 17 12 31 C1 17 4 8 12 1Z");
  forma.setAttribute("fill", coloresPetalo[i % coloresPetalo.length]);
  svg.append(forma);
  petalo.append(svg);
  petalo.style.setProperty("--x", `${(i * 47 + 9) % 100}vw`);
  petalo.style.setProperty("--duration", `${8 + (i * 5 % 9)}s`);
  petalo.style.setProperty("--delay", `${-(i * 1.37 % 16)}s`);
  petalo.style.setProperty("--sway", `${(i % 2 ? 1 : -1) * (24 + i % 5 * 9)}px`);
  petalo.style.setProperty("--spin", `${(i % 2 ? 1 : -1) * (160 + i * 17)}deg`);
  petalo.style.setProperty("--opacity", `${.45 + (i % 5) * .08}`);
  capaPetalos.append(petalo);
}

/* ---------- 5. Parallax suave de la portada ---------- */
const portada = $("#portada");
if (!sinMovimiento) {
  let pedido = false;
  addEventListener("scroll", () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => {
      portada.style.setProperty("--sc", Math.min(scrollY, 900));
      pedido = false;
    });
  }, { passive: true });
}

/* ---------- 6. Aparición al deslizar ---------- */
const bloques = document.querySelectorAll(".aparece");
if ("IntersectionObserver" in window && !sinMovimiento) {
  const ojo = new IntersectionObserver((e) => {
    e.forEach((x) => {
      if (!x.isIntersecting) return;
      x.target.classList.add("visible");
      ojo.unobserve(x.target);
    });
  }, { threshold: 0.15 });
  bloques.forEach((b) => ojo.observe(b));
} else {
  bloques.forEach((b) => b.classList.add("visible"));
<<<<<<< HEAD
=======
  const n = document.querySelector('[data-t="dias"]');
  if (n && DIAS !== null) n.textContent = DIAS;
}

/* ---------------------------------------------------------------
   PARALAJE DEL CIELO
   La sección de la cuenta regresiva se mueve con la página, pero
   sus estrellas van más lento. Un solo listener, atado a rAF.
   --------------------------------------------------------------- */
const cielo = document.querySelector(".cuenta");
const actoDos = document.querySelector(".acto.der");
const raiz = document.documentElement;
if (!sinMovimiento) {
  let pedido = false;
  const mueve = () => {
    pedido = false;

    /* EL DÍA QUE CAE.
       El azul entra en un tramo largo que arranca en el segundo
       acto y termina cuando la banda de la cuenta sale por arriba.
       La letra, en cambio, voltea en un tramo corto justo cuando
       esa banda tapa casi toda la pantalla, que es donde no se nota. */
    if (!cielo) return;
    const r = cielo.getBoundingClientRect();

    const suave = (a, b, x) => {
      const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };

    if (actoDos) {
      const arranque = actoDos.getBoundingClientRect().top + scrollY - innerHeight * 0.8;
      const meta = r.top + scrollY + r.height - innerHeight * 0.25;
      const avance = meta > arranque ? (scrollY - arranque) / (meta - arranque) : 0;
      raiz.style.setProperty("--velo", suave(0, 1, Math.max(0, Math.min(1, avance))).toFixed(3));
    }

    const paso = Math.max(0, Math.min(1,
      (innerHeight - r.top) / (innerHeight + r.height)));
    raiz.style.setProperty("--t", paso.toFixed(3));
    raiz.style.setProperty("--letra", suave(.42, .62, paso).toFixed(3));

    /* Las estrellas van más lento que la sección que las lleva. */
    if (r.bottom < 0 || r.top > innerHeight) return;
    const centro = r.top + r.height / 2 - innerHeight / 2;
    cielo.style.setProperty("--py", (-centro * 0.14).toFixed(1) + "px");
  };
  addEventListener("scroll", () => {
    if (!pedido) { pedido = true; requestAnimationFrame(mueve); }
  }, { passive: true });
  addEventListener("resize", mueve, { passive: true });
  mueve();
>>>>>>> 12d8b2408de790e4790cc56d6d784b245ccf2927
}
