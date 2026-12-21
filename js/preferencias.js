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
   2. NIVEL (botón 🎸/📖) E INSTRUMENTO (menú G/U/L)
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
        { valor: "guitarlele", letra: "L", titulo: "Instrumento: guitarlele" }
    ]
};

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

    // Instrumento: opciones del menú lateral
    aplicarPreferencia("instrumento", preferenciaActual("instrumento"));
    document.querySelectorAll(".opcion-instrumento").forEach(o => o.addEventListener("click", () => {
        guardarPreferencia("instrumento", o.dataset.instrumento);
        aplicarPreferencia("instrumento", o.dataset.instrumento);
    }));
});
