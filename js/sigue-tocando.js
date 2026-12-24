/* =====================================================
   sigue-tocando.js
   Índice de Toca (instrumento/index.html). Los botones de
   bloque y el buscador los pone entiende.js (igual que en
   Toda la teoría); aquí solo se numeran los pasos: cada
   bloque (Rítmico I, Solista I…) empieza en 1.
   ===================================================== */

(function () {
    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".ruta-toca").forEach(seccion => {
            const h2 = seccion.querySelector("h2");
            const bloque = h2 ? (h2.dataset.corto || "") : "";
            seccion.querySelectorAll(".tarjeta").forEach((t, i) => {
                const paso = document.createElement("span");
                paso.className = "paso";
                paso.textContent = i + 1;
                paso.title = `Paso ${i + 1}${bloque ? " de " + bloque : ""}`;
                t.prepend(paso);
            });
        });
    });
})();
