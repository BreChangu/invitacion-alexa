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

/* ---------- 3. Días que faltan ---------- */
const DIAS = fechaOk ? Math.max(0, Math.ceil((fecha - new Date()) / 86400000)) : null;
function cuentaSube(el) {
  if (DIAS === null) return;
  if (sinMovimiento) { el.textContent = DIAS; return; }
  const t0 = performance.now(), DUR = 1100;
  (function paso(t) {
    const k = Math.min(1, (t - t0) / DUR);
    el.textContent = Math.round(DIAS * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(paso);
  })(t0);
}

/* =========================================================
   4. EL UMBRAL DEL EQUINOCCIO
   Un toque (o el primer scroll) lo dispara. Primero el sol se va
   al centro, que es el equinoccio; luego amanece, en 3,2 s.
   ========================================================= */
const umbral = $("#umbral");
const escena = $("#portada");
const cuerpo = document.body;
const CENTRO = 0.5, GLIDE = 800, AMANECER = 3300;
let p = 0.86, abierta = false;

escena.style.setProperty("--p", p);

function anima(desde, hasta, dur, fin) {
  const t0 = performance.now();
  (function paso(t) {
    const k = Math.min(1, (t - t0) / dur);
    const e = k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2) / 2;   // suave al entrar y al salir
    p = desde + (hasta - desde) * e;
    escena.style.setProperty("--p", p.toFixed(4));
    k < 1 ? requestAnimationFrame(paso) : fin();
  })(t0);
}

function abrir() {
  if (abierta) return;
  abierta = true;
  if (sinMovimiento) {
    cuerpo.classList.remove("cerrada");
    cuerpo.classList.add("abriendo", "abierta");
    return;
  }
  // 1. las dos mitades se igualan: ahí está el equinoccio
  anima(p, CENTRO, 700, () => {
    escena.style.setProperty("--ps", CENTRO);          // el sol se queda al centro
    setTimeout(() => {
      // 2. la noche cubre el resto de día, para que el amanecer no cruce con el papel
      anima(CENTRO, 1, 450, () => {
        // 3. y entonces amanece, de un solo tirón
        cuerpo.classList.add("abriendo");
        setTimeout(() => {
          cuerpo.classList.remove("cerrada");
          cuerpo.classList.add("abierta");
        }, AMANECER);
      });
    }, 200);
  });
}

umbral.addEventListener("click", abrir);
umbral.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); }
});
// quien intente deslizar también la abre, en vez de quedarse atorado
addEventListener("wheel", abrir, { passive: true, once: true });
addEventListener("touchmove", abrir, { passive: true, once: true });

if (sinMovimiento) abrir();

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
      const n = x.target.querySelector('[data-t="dias"]');
      if (n) cuentaSube(n);
      ojo.unobserve(x.target);
    });
  }, { threshold: 0.15 });
  bloques.forEach((b) => ojo.observe(b));
} else {
  bloques.forEach((b) => b.classList.add("visible"));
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
}
