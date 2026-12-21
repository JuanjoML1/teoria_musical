/* =====================================================
   entiende.js
   Índice de la teoría (entiende/index.html):
   - Un botón por tema (cada section.tema-teoria), creado solo
     a partir de su h2 (o de su data-corto), más «Todo».
   - Buscador que filtra las tarjetas de los temas visibles.
   - El tema elegido queda en la dirección (#ritmo), para
     poder enlazarlo.
   ===================================================== */

(function () {
    function normalizar(texto) {
        return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    document.addEventListener("DOMContentLoaded", () => {
        const temas = [...document.querySelectorAll(".tema-teoria")];
        const filtros = document.querySelector(".filtros-teoria");
        const buscador = document.getElementById("buscador-teoria");
        const sinResultados = document.getElementById("sin-resultados");
        let elegido = null;   // id del tema, o null para «Todo»

        function boton(texto, id) {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = texto;
            b.dataset.tema = id || "";
            b.addEventListener("click", () => {
                elegido = id || null;
                history.replaceState(null, "", id ? "#" + id : location.pathname + location.search);
                aplicar();
            });
            filtros.appendChild(b);
        }

        boton("Todo", null);
        temas.forEach(t => {
            const h2 = t.querySelector("h2");
            boton(h2.dataset.corto || h2.textContent.trim(), t.id);
        });

        function aplicar() {
            const q = normalizar(buscador.value.trim());
            let alguna = false;
            filtros.querySelectorAll("button").forEach(b =>
                b.classList.toggle("activo", (b.dataset.tema || null) === elegido));
            temas.forEach(t => {
                const enTema = !elegido || t.id === elegido;
                let visibles = 0;
                t.querySelectorAll(".tarjeta").forEach(c => {
                    const ok = !q || normalizar(c.textContent + " " + (c.dataset.clave || "")).includes(q);
                    c.classList.toggle("oculto", !ok);
                    if (ok) visibles++;
                });
                const ver = enTema && visibles > 0;
                t.classList.toggle("oculto", !ver);
                alguna ||= ver;
            });
            sinResultados.classList.toggle("oculto", alguna);
        }

        buscador.addEventListener("input", aplicar);
        const pedido = location.hash.slice(1);
        if (temas.some(t => t.id === pedido)) elegido = pedido;
        aplicar();
    });
})();
