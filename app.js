const apertura = document.getElementById("apertura");
const sobre = document.getElementById("sobre");
const abrirBtn = document.getElementById("abrir-carta");
const saltarBtn = document.getElementById("saltar-apertura");
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visor-img");
const visorTitulo = document.getElementById("visor-titulo");
const fotosEstado = document.getElementById("fotos-estado");
const pista = document.getElementById("pista");
const musica = document.getElementById("musica");
const musicaBtn = document.getElementById("musica-btn");
const musicaEstado = document.getElementById("musica-estado");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const RUTA_PISTA = "assets/audio/fondo.mp3";
const fotos = [
  {
    id: "xiomara-atardecer",
    src: "assets/fotos/xiomara-atardecer.jpg",
    alt: "Xiomara sonriendo en el malecón, con polera amarilla, al atardecer",
  },
  {
    id: "xiomara-calle",
    src: "assets/fotos/xiomara-calle.jpg",
    alt: "Xiomara sonriendo, con chaqueta celeste, en la calle",
  },
  {
    id: "nosotros-casa",
    src: "assets/fotos/nosotros-casa.jpg",
    alt: "Selfie de Osvaldo y Xiomara en casa",
  },
  {
    id: "nosotros-parque",
    src: "assets/fotos/nosotros-parque.jpg",
    alt: "Selfie de Xiomara y Osvaldo al aire libre, bajo un árbol",
  },
  {
    id: "nosotros-lago",
    src: "assets/fotos/nosotros-lago.jpg",
    alt: "Osvaldo y Xiomara abrazados frente al lago, al atardecer",
  },
  {
    id: "xiomara-dojo",
    src: "assets/fotos/xiomara-dojo.jpg",
    alt: "Xiomara sonriendo en el dojo, con cinturón café y polerón negro",
  },
  {
    id: "xiomara-patada",
    src: "assets/fotos/xiomara-patada.jpg",
    alt: "Xiomara en el examen de karate, con el uniforme blanco, lanzando una patada",
  },
  {
    id: "xiomara-psicologa",
    src: "assets/fotos/xiomara-psicologa.jpg",
    alt: "Xiomara en el escenario de la licenciatura de Psicología, con el diploma y flores",
  },
  {
    id: "xiomara-cinturon",
    src: "assets/fotos/xiomara-cinturon.jpg",
    alt: "Xiomara sonriendo con el certificado del cinturón negro",
  },
  {
    id: "nosotros-noche",
    src: "assets/fotos/nosotros-noche.jpg",
    alt: "Selfie de Osvaldo y Xiomara de noche, bajo un farol",
  },
  {
    id: "nosotros-teatro",
    src: "assets/fotos/nosotros-teatro.jpg",
    alt: "Xiomara y Osvaldo frente al Teatro Municipal de Temuco",
  },
  {
    id: "xiomara-retrato",
    src: "assets/fotos/xiomara-retrato.jpg",
    alt: "Retrato de Xiomara con suéter burdeo",
  },
];

let fotoActual = 0;
let ultimoFoco = null;
let abriendo = false;
let musicaFallida = false;

function mostrarPagina() {
  document.documentElement.classList.add("carta-abierta");
  document.body.style.overflow = "";
  const destino = document.getElementById("contenido");
  destino.setAttribute("tabindex", "-1");
  destino.focus({ preventScroll: true });
}

function setEstadoMusica(mensaje) {
  if (!musicaEstado) return;
  if (!mensaje) {
    musicaEstado.hidden = true;
    musicaEstado.textContent = "";
    return;
  }
  musicaEstado.hidden = false;
  musicaEstado.textContent = mensaje;
}

function pintarMusica() {
  if (!musicaBtn || !pista) return;
  const sonando = !musicaFallida && !pista.paused && !pista.ended && !pistaRota();
  musicaBtn.setAttribute("aria-pressed", sonando ? "true" : "false");
  musicaBtn.textContent = sonando ? "Pausar música" : "Poner música";
}

async function hayPista() {
  try {
    const respuesta = await fetch(RUTA_PISTA, { method: "HEAD" });
    return respuesta.ok;
  } catch {
    return false;
  }
}

function pistaRota() {
  return Boolean(pista?.error) || pista?.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;
}

function avisarPistaRota() {
  if (!musica || musica.hidden) return;
  musicaFallida = true;
  if (musicaBtn) musicaBtn.disabled = true;
  setEstadoMusica("No se pudo cargar la música. El resto de la carta sigue disponible.");
  pintarMusica();
}

async function reproducirPista() {
  if (!pista || !musicaBtn) return;
  musicaBtn.disabled = true;
  setEstadoMusica("Cargando la música.");
  try {
    pista.volume = 0.14;
    await pista.play();
    if (pistaRota()) throw new Error("pista");
    musicaFallida = false;
    setEstadoMusica("");
    musicaBtn.disabled = false;
  } catch {
    if (pistaRota()) avisarPistaRota();
    else {
      setEstadoMusica("No se pudo reproducir la música. Puedes intentarlo de nuevo.");
      musicaBtn.disabled = false;
    }
  } finally {
    pintarMusica();
  }
}

function pausarPista() {
  if (!pista) return;
  pista.pause();
  setEstadoMusica("");
  pintarMusica();
}

async function prepararMusica(arrancar) {
  if (!pista || !musica || !musicaBtn) return;
  const existe = await hayPista();
  if (!existe) {
    musica.hidden = true;
    return;
  }
  musica.hidden = false;
  pintarMusica();
  if (arrancar) await reproducirPista();
}

musicaBtn?.addEventListener("click", () => {
  if (!pista) return;
  if (pista.paused) reproducirPista();
  else pausarPista();
});

pista?.addEventListener("play", pintarMusica);
pista?.addEventListener("pause", pintarMusica);
pista?.addEventListener("error", avisarPistaRota);
pista?.querySelector("source")?.addEventListener("error", avisarPistaRota);

function cerrarApertura(conSobre) {
  if (abriendo) return;
  abriendo = true;
  if (reduceMotion) {
    mostrarPagina();
    return;
  }
  if (conSobre) sobre.classList.add("is-open");
  window.setTimeout(() => {
    apertura.classList.add("is-saliendo");
    window.setTimeout(mostrarPagina, 520);
  }, conSobre ? 850 : 0);
}

function abrirCarta() {
  prepararMusica(true);
  cerrarApertura(true);
}

function saltarApertura() {
  prepararMusica(true);
  cerrarApertura(false);
}

if (reduceMotion || !apertura) {
  prepararMusica(false);
} else if (apertura) {
  document.body.style.overflow = "hidden";
  window.setTimeout(() => {
    if (!document.documentElement.classList.contains("carta-abierta")) {
      abrirBtn.focus();
    }
  }, 900);
}

abrirBtn?.addEventListener("click", abrirCarta);
saltarBtn?.addEventListener("click", saltarApertura);

apertura?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    saltarApertura();
    return;
  }
  if (event.key !== "Tab") return;
  const focusables = [abrirBtn, saltarBtn];
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal, .reveal-foto").forEach((el) => observer.observe(el));

function setEstadoFotos(mensaje) {
  if (!mensaje) {
    fotosEstado.hidden = true;
    fotosEstado.textContent = "";
    return;
  }
  fotosEstado.hidden = false;
  fotosEstado.textContent = mensaje;
}

document.querySelectorAll(".foto-btn img").forEach((img) => {
  img.addEventListener("error", () => {
    setEstadoFotos("No se pudo cargar una foto. El resto de la carta sigue disponible.");
  });
});

function pintarFoto(indice) {
  fotoActual = (indice + fotos.length) % fotos.length;
  const foto = fotos[fotoActual];
  const aplicar = () => {
    visorImg.src = foto.src;
    visorImg.alt = foto.alt;
    visorTitulo.textContent = foto.alt;
    visorImg.classList.remove("is-cambiando");
  };
  if (reduceMotion || !visor.open) {
    aplicar();
    return;
  }
  visorImg.classList.add("is-cambiando");
  window.setTimeout(aplicar, 180);
}

function abrirVisor(id, trigger) {
  const indice = fotos.findIndex((foto) => foto.id === id);
  if (indice < 0) {
    setEstadoFotos("Esa foto no está en la galería.");
    return;
  }
  ultimoFoco = trigger;
  pintarFoto(indice);
  visor.showModal();
}

document.querySelectorAll(".foto-btn").forEach((btn) => {
  btn.addEventListener("click", () => abrirVisor(btn.dataset.foto, btn));
});

document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());
document.getElementById("visor-prev").addEventListener("click", () => pintarFoto(fotoActual - 1));
document.getElementById("visor-next").addEventListener("click", () => pintarFoto(fotoActual + 1));

visor.addEventListener("close", () => {
  ultimoFoco?.focus();
});

visor.addEventListener("keydown", (event) => {
  if (event.key === "Escape") visor.close();
});

visor.addEventListener("click", (event) => {
  if (event.target === visor) visor.close();
});

if (document.querySelectorAll(".foto-btn").length === 0) {
  setEstadoFotos("Todavía no hay fotos en esta página.");
}
