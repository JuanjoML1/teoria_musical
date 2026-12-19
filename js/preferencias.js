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
const RAIZ_SITIO = location.pathname.replace(/[^/]*$/, "");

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
   2. BOTONES CÍCLICOS: NIVEL E INSTRUMENTO
   Cada botón recorre sus opciones, pone una clase en <body>
   y avisa con el evento "preferencia" para que otros
   scripts (p. ej. el diagrama de la portada) se actualicen.
   ===================================================== */
const OPCIONES = {
    nivel: [
        { valor: "usuario", letra: "🎸", titulo: "Nivel Usuario: toca" },
        { valor: "aprendiz", letra: "📖", titulo: "Nivel Aprendiz: entiende" }
    ],
    instrumento: [
        { valor: "guitarra", letra: "G", titulo: "Guitarra" },
        { valor: "ukelele", letra: "U", titulo: "Ukelele" },
        { valor: "guitarlele", letra: "L", titulo: "Guitarlele" }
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
        btn.title = op.titulo;
        btn.setAttribute("aria-label", op.titulo);
    }
    document.dispatchEvent(new CustomEvent("preferencia", { detail: { nombre, valor } }));
}

document.addEventListener("DOMContentLoaded", () => {
    Object.keys(OPCIONES).forEach(nombre => {
        aplicarPreferencia(nombre, preferenciaActual(nombre));

        document.getElementById("btn-" + nombre)?.addEventListener("click", () => {
            const lista = OPCIONES[nombre];
            const i = lista.findIndex(o => o.valor === preferenciaActual(nombre));
            const siguiente = lista[(i + 1) % lista.length].valor;
            guardarPreferencia(nombre, siguiente);
            aplicarPreferencia(nombre, siguiente);
        });
    });
});
