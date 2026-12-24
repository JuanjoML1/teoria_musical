/* =====================================================
   pagina.js
   Comportamiento común de las páginas de contenido
   (guitarra/lo-basico.html y las que vengan):
   - El menú ☰ se rellena solo con los apartados (h2).
   - Los bloques «Para saber más» (details.saber-mas) se
     abren en nivel Aprendiz y se pliegan en nivel Usuario.
   - Botón 🏠 que vuelve a la portada desde una subcarpeta.
   - ?instrumento=ukelele en la dirección elige el instrumento
     (para enlazar la versión de un instrumento concreto).
   Requiere preferencias.js (cargado antes).
   ===================================================== */

// Antes que preferencias.js aplique lo guardado: ?instrumento= manda
(function () {
    const pedido = new URLSearchParams(location.search).get("instrumento");
    if (pedido === "ukelelet" && typeof guardarPreferencia === "function") {     // ukelele con el transpositor encendido
        guardarPreferencia("instrumento", "ukelele");
        guardarPreferencia("transpositor", "si");
    } else if (pedido && typeof guardarPreferencia === "function" && (typeof OPCIONES === "object" ? OPCIONES.instrumento.map(o => o.valor) : ["guitarra", "ukelele", "guitarlele"]).includes(pedido)) {
        guardarPreferencia("instrumento", pedido);
    }
})();

document.addEventListener("DOMContentLoaded", () => {
    /* ---------- Índice de apartados en el menú ☰ ---------- */
    const menu = document.getElementById("secciones-lateral");
    if (menu && !menu.children.length) {
        document.querySelectorAll("section.apartado > h2").forEach(h2 => {
            const id = h2.parentElement.id;
            if (!id) return;
            const a = document.createElement("a");
            a.href = "#" + id;
            a.className = "btn-indice";
            if (h2.parentElement.dataset.solo) a.dataset.solo = h2.parentElement.dataset.solo;   // solo para esos instrumentos
            a.textContent = h2.dataset.corto || h2.textContent.replace(/\s+[BMA](\s+[BMA])*$/, "").trim();
            menu.appendChild(a);
        });
        // Los enlaces se han creado después de barra_lateral.js: que también cierren el menú
        menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
            menu.classList.remove("abierto");
            document.getElementById("btn-menu")?.setAttribute("aria-expanded", "false");
        }));
    }

    /* ---------- Botón a la portada ---------- */
    document.getElementById("btn-portada")?.addEventListener("click", () => {
        location.href = RAIZ_SITIO.endsWith("/") ? RAIZ_SITIO + "index.html" : "../index.html";
    });
});

/* ---------- «Para saber más» según el nivel ---------- */
document.addEventListener("preferencia", e => {
    if (e.detail.nombre !== "nivel") return;
    const abrir = e.detail.valor === "aprendiz";
    document.querySelectorAll("details.saber-mas").forEach(d => { d.open = abrir; });
});
