// =====================================================
// portada.js
// Buscador que filtra las tarjetas de la portada. Si lo que
// se escribe es un acorde, Enter lleva al diccionario.
// Requiere datos/acordes-guitarra.js y motor-acordes.js.
// =====================================================

/* =====================================================
   BUSCADOR DE LA PORTADA
   ===================================================== */
function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

document.addEventListener("DOMContentLoaded", () => {
    const buscador = document.getElementById("buscador");
    if (!buscador) return;

    buscador.addEventListener("input", () => {
        const q = normalizar(buscador.value.trim());
        document.querySelectorAll(".bloque").forEach(bloque => {
            let alguna = false;
            bloque.querySelectorAll(".tarjeta").forEach(t => {
                const ok = !q || normalizar(t.textContent + " " + (t.dataset.clave || "")).includes(q);
                t.classList.toggle("oculto", !ok);
                alguna ||= ok;
            });
            bloque.classList.toggle("oculto", !alguna);
        });
        document.getElementById("sin-resultados")
            .classList.toggle("oculto", !!document.querySelector(".bloque:not(.oculto)"));
    });

    // Enter con un acorde escrito: ir al diccionario
    buscador.addEventListener("keydown", e => {
        if (e.key === "Enter" && leerCifrado(buscador.value)) {
            location.href = "acordes.html#" + encodeURIComponent(buscador.value.trim());
        }
    });
});
