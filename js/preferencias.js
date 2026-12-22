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
        { valor: "laud", letra: "L", titulo: "Instrumento: laúd/bandurria", menu: "L · Laúd/bandurria", afinacion: "Sol# Do# Fa# Si Mi La" }
    ]
};
// Para añadir un instrumento: una línea aquí (con menu y afinacion) y su afinación en INSTRUMENTOS
// (motor-acordes.js). El botón del menú del instrumento se añade solo en las páginas que no lo tengan.

/* Páginas que aún no sirven para algún instrumento. Sus tarjetas y enlaces salen desactivados
   (en gris, sin poder pulsarse) cuando ese instrumento está elegido, y si se llega a la página
   por otro camino sale un aviso arriba. Para activar una página, quita el instrumento de su lista. */
const NO_DISPONIBLE = {
    "instrumento/acordes-con-bajo.html": ["mandolina", "bouzuki"],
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

function preferenciaActual(nombre) {
    const guardado = leerPreferencia(nombre);
    const lista = OPCIONES[nombre];
    return lista.some(o => o.valor === guardado) ? guardado : lista[0].valor;
}

function aplicarPreferencia(nombre, valor) {
    OPCIONES[nombre].forEach(o => document.body.classList.remove(nombre + "-" + o.valor));
    document.body.classList.add(nombre + "-" + valor);

    const btn = document.getElementById("btn-" + nombre);
    if (btn) {
        const op = OPCIONES[nombre].find(o => o.valor === valor);
        btn.textContent = op.letra;
        btn.title = op.titulo + (nombre === "instrumento" ? ". Pulsa para elegir" : "");
        btn.setAttribute("aria-label", btn.title);
    }
    // Opción marcada en el menú de instrumento
    if (nombre === "instrumento") {
        document.querySelectorAll(".opcion-instrumento").forEach(o =>
            o.setAttribute("aria-pressed", o.dataset.instrumento === valor ? "true" : "false"));
    }
    if (nombre === "instrumento") marcarNoDisponibles(valor);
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
        if (!op.menu || menu.querySelector(`[data-instrumento="${op.valor}"]`)) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-indice opcion-instrumento";
        b.dataset.instrumento = op.valor;
        b.innerHTML = `<span>${op.menu}</span><small>${op.afinacion}</small>`;
        b.addEventListener("click", () => document.body.click());   // cierra el menú, como las demás
        menu.appendChild(b);
    });
    aplicarPreferencia("instrumento", preferenciaActual("instrumento"));
    document.querySelectorAll(".opcion-instrumento").forEach(o => o.addEventListener("click", () => {
        guardarPreferencia("instrumento", o.dataset.instrumento);
        aplicarPreferencia("instrumento", o.dataset.instrumento);
    }));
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
