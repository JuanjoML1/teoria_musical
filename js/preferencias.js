// =====================================================
// preferencias.js
// Tema claro/oscuro, nivel (Usuario/Aprendiz) e instrumento
// (Guitarra/Ukelele/guitarLele). Misma lógica y mismas claves
// por sitio que cambiar_tema.js de los cancioneros, para que
// los tres sitios de juanjoml1.github.io no se pisen.
// =====================================================

/* =====================================================
   0. PREFERENCIAS PROPIAS DE CADA SITIO
   ===================================================== */
// La raíz es la carpeta donde está js/ (sirve igual en la portada que en
// guitarra/lo-basico.html y demás subcarpetas)
const RAIZ_SITIO = (() => {
    try {
        const src = new URL(document.currentScript.src);
        return src.pathname.replace(/js\/[^/]*$/, "");
    } catch (e) {
        return location.pathname.replace(/[^/]*$/, "");
    }
})();

function clavePreferencia(nombre) {
    return nombre + "@" + RAIZ_SITIO;
}

function leerPreferencia(nombre) {
    try {
        return localStorage.getItem(clavePreferencia(nombre));
    } catch (e) {
        return null;
    }
}

function guardarPreferencia(nombre, valor) {
    try {
        localStorage.setItem(clavePreferencia(nombre), valor);
    } catch (e) {
        /* Sin localStorage, no persiste */
    }
}

/* =====================================================
   1. TEMA CLARO / OSCURO
   ===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const guardado = leerPreferencia("theme");
    const prefiereOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.body.classList.toggle("dark", guardado === "dark" || (!guardado && prefiereOscuro));

    const btn = document.getElementById("btn-theme");
    if (!btn) return;

    const icono = () => {
        btn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    };
    icono();

    btn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        guardarPreferencia("theme", document.body.classList.contains("dark") ? "dark" : "light");
        icono();
    });
});

/* =====================================================
   2. NIVEL (botón 🎸/📖) E INSTRUMENTO (menú del instrumento)
   Cada preferencia pone una clase en <body> y avisa con el
   evento "preferencia" para que otros scripts (diagramas de
   la portada, diccionario) se actualicen.
   - Nivel: el botón alterna entre las dos opciones.
   - Instrumento: como en los cancioneros, el botón abre el
     menú lateral #instrumento-lateral (barra_lateral.js) y
     se elige ahí. El botón muestra la letra del elegido.
   ===================================================== */
const OPCIONES = {
    nivel: [
        { valor: "usuario", letra: "🎸", titulo: "Nivel Usuario: toca" },
        { valor: "aprendiz", letra: "📖", titulo: "Nivel Aprendiz: entiende" }
    ],
    instrumento: [
        { valor: "guitarra", letra: "G", titulo: "Instrumento: guitarra" },
        { valor: "ukelele", letra: "U", titulo: "Instrumento: ukelele" },
        { valor: "guitarlele", letra: "E", titulo: "Instrumento: guitalele" },
        { valor: "bajo", letra: "B", titulo: "Instrumento: bajo", menu: "B · Bajo", afinacion: "Mi La Re Sol" },
        { valor: "mandolina", letra: "M", titulo: "Instrumento: mando/bouzuki", menu: "M · Mando/bouzuki", afinacion: "Sol Re La Mi" },
        { valor: "bouzuki", letra: "I", titulo: "Instrumento: bouzuki irlandés", menu: "I · Bouzuki irlandés", afinacion: "Sol Re La Re" },
        { valor: "laud", letra: "L", titulo: "Instrumento: laúd/bandurria", menu: "L · Laúd/bandurria", afinacion: "Sol# Do# Fa# Si Mi La" },
        // No sale en el menú: es el ukelele con el interruptor «transpositor» encendido
        { valor: "ukelelet", letra: "U", titulo: "Instrumento: ukelele (transpositor)", oculto: true }
    ]
};

/* ---------- Transpositor (ukelele y guitalele) ----------
   Encendido, los acordes se llaman como en la guitarra: la forma de Re de la guitarra es «Re»
   aunque en el ukelele suene Sol. El guitalele transpositor es, a todos los efectos, la guitarra;
   el ukelele transpositor, la guitarra sin sus dos cuerdas graves.
   instrumentoReal(): el que está elegido en el menú (para afinar, por ejemplo).
   preferenciaActual("instrumento"): con el que se calculan acordes, textos, etc. */
const CON_TRANSPOSITOR = { ukelele: "ukelelet", guitarlele: "guitarra" };
function transpositorEncendido() { return leerPreferencia("transpositor") === "si"; }
function instrumentoReal() {
    const guardado = leerPreferencia("instrumento");
    const validos = OPCIONES.instrumento.filter(o => !o.oculto).map(o => o.valor);
    return validos.includes(guardado) ? guardado : "guitarra";
}
function instrumentoEfectivo(real) {
    return transpositorEncendido() && CON_TRANSPOSITOR[real] ? CON_TRANSPOSITOR[real] : real;
}
// Para añadir un instrumento: una línea aquí (con menu y afinacion) y su afinación en INSTRUMENTOS
// (motor-acordes.js). El botón del menú del instrumento se añade solo en las páginas que no lo tengan.

/* Páginas que aún no sirven para algún instrumento. Sus tarjetas y enlaces salen desactivados
   (en gris, sin poder pulsarse) cuando ese instrumento está elegido, y si se llega a la página
   por otro camino sale un aviso arriba. Para activar una página, quita el instrumento de su lista. */
const NO_DISPONIBLE = {
    "instrumento/acordes-con-bajo.html": ["mandolina", "bouzuki"],
    "instrumento/caged.html": ["bajo", "mandolina", "bouzuki", "laud"],
};

function claveNoDisponible(url) {
    const ruta = decodeURIComponent(new URL(url, location.href).pathname);
    return Object.keys(NO_DISPONIBLE).find(k => ruta.endsWith("/" + k));
}

function marcarNoDisponibles(instrumento) {
    const nombre = ((OPCIONES.instrumento.find(o => o.valor === instrumento) || {}).titulo || instrumento).replace(/^Instrumento: /, "");
    document.querySelectorAll("a[href]").forEach(a => {
        const href = a.getAttribute("href");
        if (/^(#|https?:|mailto:)/.test(href)) return;
        const k = claveNoDisponible(href);
        const no = !!k && NO_DISPONIBLE[k].includes(instrumento);
        a.classList.toggle("no-disponible", no);
        if (no) {
            a.setAttribute("aria-disabled", "true");
            a.setAttribute("tabindex", "-1");
            a.dataset.aviso = "Aún no para " + nombre.toLowerCase();
            a.title = "Esta página aún no está adaptada a " + nombre.toLowerCase();
        } else if (a.hasAttribute("aria-disabled")) {
            a.removeAttribute("aria-disabled"); a.removeAttribute("tabindex"); a.removeAttribute("title");
            delete a.dataset.aviso;
        }
    });
    // la propia página
    const k = claveNoDisponible(location.href);
    let aviso = document.getElementById("aviso-no-disponible");
    if (k && NO_DISPONIBLE[k].includes(instrumento)) {
        if (!aviso) {
            aviso = document.createElement("p");
            aviso.id = "aviso-no-disponible";
            aviso.className = "aviso-bajo aviso-pagina";
            const primero = document.querySelector("section.apartado");
            if (primero) primero.before(aviso); else document.body.prepend(aviso);
        }
        aviso.textContent = "⚠ Esta página aún no está adaptada a " + nombre.toLowerCase() +
            ": lo que hay está pensado para guitarra.";
    } else if (aviso) aviso.remove();
}

// En las páginas con acordes, un aviso arriba cuando el transpositor está encendido
function avisoTranspositor(real, efectivo) {
    let aviso = document.getElementById("aviso-transpositor");
    if (efectivo === real || !document.querySelector(".juego-acordes, .acordes-abiertos, .diagrama-sonoro, .mueve-cejillas")) {
        if (aviso) aviso.remove();
        return;
    }
    if (!aviso) {
        aviso = document.createElement("p");
        aviso.id = "aviso-transpositor";
        aviso.className = "aviso-bajo aviso-pagina";
        const primero = document.querySelector("section.apartado");
        if (primero) primero.before(aviso); else document.body.prepend(aviso);
    }
    const raiz = typeof RAIZ_SITIO === "string" ? RAIZ_SITIO : (location.pathname.match(/\/(instrumento|entiende|practica|herramientas)\//) ? "../" : "");
    aviso.innerHTML = (real === "guitarlele"
        ? "<b>Guitalele transpositor:</b> todo se lee como en la guitarra: formas, nombres y explicaciones. Suena una cuarta más agudo (la forma de Do suena Fa)."
        : "<b>Ukelele transpositor:</b> los acordes se llaman como en la guitarra y tocas sus cuatro cuerdas agudas. Suena una cuarta más agudo (la forma de Do suena Fa).")
        + ` <a href="${raiz}entiende/transpositores-cuerda.html">¿Qué es esto?</a>`;
}

function preferenciaActual(nombre) {
    if (nombre === "instrumento") return instrumentoEfectivo(instrumentoReal());
    const guardado = leerPreferencia(nombre);
    const lista = OPCIONES[nombre];
    return lista.some(o => o.valor === guardado) ? guardado : lista[0].valor;
}

function aplicarPreferencia(nombre, valor) {
    // En el instrumento, valor es el del menú; la clase de <body> es la del instrumento con el que se calcula
    const real = valor;
    if (nombre === "instrumento") valor = instrumentoEfectivo(real);
    OPCIONES[nombre].forEach(o => document.body.classList.remove(nombre + "-" + o.valor));
    document.body.classList.add(nombre + "-" + valor);

    const btn = document.getElementById("btn-" + nombre);
    if (btn) {
        const op = OPCIONES[nombre].find(o => o.valor === real);
        const trans = nombre === "instrumento" && valor !== real;
        btn.textContent = op.letra + (trans ? "ᵀ" : "");
        btn.title = op.titulo + (trans ? " (transpositor)" : "") + (nombre === "instrumento" ? ". Pulsa para elegir" : "");
        btn.setAttribute("aria-label", btn.title);
    }
    // Opción marcada en el menú de instrumento, y el interruptor del transpositor
    if (nombre === "instrumento") {
        document.body.classList.toggle("con-transpositor", valor !== real);
        document.querySelectorAll(".opcion-instrumento").forEach(o =>
            o.setAttribute("aria-pressed", o.dataset.instrumento === real ? "true" : "false"));
        const bt = document.getElementById("btn-transpositor");
        if (bt) {
            bt.hidden = !CON_TRANSPOSITOR[real];             // solo con ukelele o guitalele
            bt.classList.toggle("activo", valor !== real);
            bt.setAttribute("aria-pressed", valor !== real ? "true" : "false");
            bt.title = valor !== real
                ? "Transpositor encendido: los acordes se llaman como en la guitarra. Pulsa para llamarlos por lo que suenan"
                : "Transpositor apagado: los acordes se llaman por lo que suenan. Pulsa para llamarlos como en la guitarra";
            bt.setAttribute("aria-label", bt.title);
        }
        marcarNoDisponibles(valor);
        avisoTranspositor(real, valor);
    }
    document.dispatchEvent(new CustomEvent("preferencia", { detail: { nombre, valor } }));
}

document.addEventListener("DOMContentLoaded", () => {
    // Nivel: botón que alterna
    aplicarPreferencia("nivel", preferenciaActual("nivel"));
    document.getElementById("btn-nivel")?.addEventListener("click", () => {
        const siguiente = preferenciaActual("nivel") === "usuario" ? "aprendiz" : "usuario";
        guardarPreferencia("nivel", siguiente);
        aplicarPreferencia("nivel", siguiente);
    });

    // Instrumento: opciones del menú lateral (las que falten en el HTML se añaden aquí)
    const menu = document.getElementById("instrumento-lateral");
    if (menu) OPCIONES.instrumento.forEach(op => {
        if (op.oculto || !op.menu || menu.querySelector(`[data-instrumento="${op.valor}"]`)) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-indice opcion-instrumento";
        b.dataset.instrumento = op.valor;
        b.innerHTML = `<span>${op.menu}</span><small>${op.afinacion}</small>`;
        b.addEventListener("click", () => document.body.click());   // cierra el menú, como las demás
        menu.appendChild(b);
    });
    // Interruptor del transpositor (ukelele y guitalele), en la barra de arriba junto al instrumento
    const btnInst = document.getElementById("btn-instrumento");
    if (btnInst && !document.getElementById("btn-transpositor")) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "btn-transpositor";
        b.className = "btn-letra";
        b.textContent = "⇄";
        b.addEventListener("click", () => {
            guardarPreferencia("transpositor", transpositorEncendido() ? "no" : "si");
            aplicarPreferencia("instrumento", instrumentoReal());
        });
        btnInst.after(b);
    }
    aplicarPreferencia("instrumento", instrumentoReal());
    document.querySelectorAll(".opcion-instrumento").forEach(o => o.addEventListener("click", () => {
        guardarPreferencia("instrumento", o.dataset.instrumento);
        aplicarPreferencia("instrumento", o.dataset.instrumento);
    }));
});

/* ---------- Profundidad: básico / medio / avanzado (páginas de teoría) ----------
   Un botón con barritas (como la cobertura del móvil) en la barra de arriba, solo en
   las páginas con apartados marcados con data-nivel="B|M|A". Se elige una vez y vale
   para todo el portal. Los apartados de más nivel no desaparecen: se quedan plegados
   en una línea que se abre al pulsarla. */
const NIVEL_NUM = { B: 1, M: 2, A: 3 };
const NOMBRE_PROFUNDIDAD = ["", "básico", "medio", "avanzado"];
function profundidadActual() {
    const v = Number(leerPreferencia("profundidad"));
    return v >= 1 && v <= 3 ? v : 3;
}
function barritas(n) {
    return `<span class="barritas" aria-hidden="true">${[1, 2, 3].map(k => `<i class="${k <= n ? "llena" : ""}"></i>`).join("")}</span>`;
}
function aplicarProfundidad(avisar = true) {
    const max = profundidadActual();
    document.querySelectorAll("section[data-nivel]").forEach(s => {
        const oculta = NIVEL_NUM[s.dataset.nivel] > max && !s.dataset.abierta;
        s.classList.toggle("plegada-nivel", oculta);
        let aviso = s.previousElementSibling && s.previousElementSibling.classList.contains("aviso-nivel-plegado") ? s.previousElementSibling : null;
        if (oculta && !aviso) {
            const h = s.querySelector("h2");
            const titulo = h ? (h.dataset.corto || h.textContent.replace(/\s+[BMA]\s*$/, "").trim()) : "Apartado";
            aviso = document.createElement("button");
            aviso.type = "button";
            aviso.className = "aviso-nivel-plegado";
            aviso.innerHTML = `${barritas(NIVEL_NUM[s.dataset.nivel])}<span>${titulo}</span><small>nivel ${NOMBRE_PROFUNDIDAD[NIVEL_NUM[s.dataset.nivel]]} · ver</small>`;
            aviso.addEventListener("click", () => { s.dataset.abierta = "1"; aplicarProfundidad(false); });
            s.before(aviso);
        }
        if (aviso) aviso.hidden = !oculta;
    });
    const b = document.getElementById("btn-profundidad");
    if (b) {
        b.innerHTML = barritas(max);
        b.title = `Profundidad: ${NOMBRE_PROFUNDIDAD[max]} (pulsa para cambiar)`;
        b.setAttribute("aria-label", b.title);
    }
    if (avisar) document.dispatchEvent(new CustomEvent("preferencia", { detail: { nombre: "profundidad", valor: max } }));
}
document.addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector("section[data-nivel], .ficha-acorde, .chuleta-acordes")) return;
    const ref = document.getElementById("btn-nivel");
    if (ref && !document.getElementById("btn-profundidad")) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "btn-profundidad";
        b.addEventListener("click", () => {
            guardarPreferencia("profundidad", String(profundidadActual() % 3 + 1));
            document.querySelectorAll("section[data-abierta]").forEach(s => delete s.dataset.abierta);
            aplicarProfundidad();
        });
        ref.after(b);
    }
    aplicarProfundidad();
});

/* ---------- Al recargar, volver al mismo sitio (sin ir bajando) ----------
   El navegador recoloca la página antes de que se pinten los diagramas, el pie, etc.;
   cuando aparecen, la «ancla de desplazamiento» empuja la página un poco hacia abajo
   y, recarga tras recarga, se va acumulando. Así que lo hacemos a mano: se guarda
   dónde estabas al salir y se vuelve ahí cuando la página ya está entera. */
(function () {
    if (!("scrollRestoration" in history)) return;
    history.scrollRestoration = "manual";
    const clave = "teoria-scroll:" + location.pathname;
    window.addEventListener("pagehide", () => {
        try { sessionStorage.setItem(clave, String(Math.round(window.scrollY))); } catch (e) { /* nada */ }
    });
    window.addEventListener("load", () => {
        if (location.hash) return;              // con #ancla manda el ancla
        let y = null;
        try { y = sessionStorage.getItem(clave); } catch (e) { /* nada */ }
        if (y === null) return;
        const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
        if (nav && nav.type !== "reload" && nav.type !== "back_forward") return;   // solo al recargar o volver
        requestAnimationFrame(() => window.scrollTo(0, Number(y)));
    });
})();
