/* =====================================================
   sigue-tocando.js
   Índice de Toca (instrumento/index.html):
   - Las tarjetas van en el orden de la ruta, y cada una
     lleva su número de paso (se pone solo).
   - Los botones de tema filtran por data-tema de cada
     tarjeta («La ruta» las enseña todas).
   - Buscador que filtra por el texto y por data-clave.
   - El tema elegido queda en la dirección (#ritmos), para
     poder enlazarlo.
   ===================================================== */

(function () {
    const normalizar = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    document.addEventListener("DOMContentLoaded", () => {
        const tarjetas = [...document.querySelectorAll(".ruta-toca .tarjeta")];
        const botones = [...document.querySelectorAll(".filtros-teoria button")];
        const buscador = document.getElementById("buscador-teoria");
        const sinResultados = document.getElementById("sin-resultados");
        let elegido = "";

        // Número de paso de cada tarjeta
        tarjetas.forEach((t, i) => {
            const paso = document.createElement("span");
            paso.className = "paso";
            paso.textContent = i + 1;
            paso.title = "Paso " + (i + 1) + " de la ruta";
            t.prepend(paso);
        });

        function aplicar() {
            const q = normalizar(buscador.value.trim());
            let alguna = false;
            botones.forEach(b => b.classList.toggle("activo", b.dataset.tema === elegido));
            tarjetas.forEach(t => {
                const enTema = !elegido || (t.dataset.tema || "").split(/\s+/).includes(elegido);
                const ok = enTema && (!q || normalizar(t.textContent + " " + (t.dataset.clave || "")).includes(q));
                t.classList.toggle("oculto", !ok);
                alguna ||= ok;
            });
            sinResultados.classList.toggle("oculto", alguna);
        }

        botones.forEach(b => b.addEventListener("click", () => {
            elegido = b.dataset.tema;
            history.replaceState(null, "", elegido ? "#" + elegido : location.pathname + location.search);
            aplicar();
        }));
        buscador.addEventListener("input", aplicar);
        const pedido = location.hash.slice(1);
        if (botones.some(b => b.dataset.tema === pedido)) elegido = pedido;
        aplicar();
    });
})();
