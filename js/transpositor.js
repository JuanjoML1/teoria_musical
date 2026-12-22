/* =====================================================
   transpositor.js
   La guitarra con cejilla como instrumento transpositor:
   cada postura de guitarra con su nombre «de guitarra» y
   lo que suena de verdad con la cejilla puesta.
   Uso: <div class="transpositor" data-cejilla="2"></div>
     data-cejilla   traste de la cejilla al empezar (0 por defecto)
     data-fija      sin control: la cejilla no se mueve (el guitarlele es data-cejilla="5" data-fija)
     data-tocas / data-suena   textos de las dos filas
   Requiere motor-acordes.js, diagrama.js, sonido.js y acordes-abiertos.js.
   ===================================================== */

(function () {
    const POSTURAS = ["C", "D", "E", "G", "A", "Dm", "Em", "Am"];

    function crear(caja) {
        let cejilla = Number(caja.dataset.cejilla) || 0;
        const fija = caja.hasAttribute("data-fija");
        const tocas = caja.dataset.tocas || "Tocas (postura de guitarra)";
        const suena = caja.dataset.suena || "Suena";
        const entradas = POSTURAS.map(c => {
            const todas = [...ACORDES_ABIERTOS.guitarra.mayores, ...ACORDES_ABIERTOS.guitarra.menores];
            return todas.find(e => e.acorde === c);
        }).filter(Boolean);

        caja.innerHTML = `
            ${fija ? "" : `<label class="tr-control">Cejilla en el traste
                <input type="range" min="0" max="9" value="${cejilla}" class="tr-cejilla">
                <b class="tr-valor"></b></label>`}
            <div class="tr-rejilla"></div>
            <p class="tr-pista">Pulsa cualquier acorde para oír cómo suena con la cejilla puesta.</p>`;

        function pintar() {
            if (!fija) caja.querySelector(".tr-valor").textContent = cejilla ? cejilla : "sin cejilla";
            const rejilla = caja.querySelector(".tr-rejilla");
            rejilla.replaceChildren();
            const cabeza = document.createElement("div");
            cabeza.className = "tr-etiquetas";
            cabeza.innerHTML = `<span></span><span>${tocas}</span><span>${suena}</span>`;
            rejilla.appendChild(cabeza);
            entradas.forEach(e => {
                const n = nombreAbierto(e);
                const real = { raiz: (n.acorde.raiz + cejilla) % 12, tipo: n.acorde.tipo, bajo: null };
                const pos = posicionAbierta(e);
                const b = document.createElement("button");
                b.type = "button";
                b.className = "tr-acorde" + (cejilla ? " movido" : "");
                b.title = "Pulsa para oírlo";
                const fig = dibujarDiagrama(pos, { instrumento: "guitarra", raiz: n.acorde.raiz, tipo: n.acorde.tipo, modo: "dedos" });
                b.appendChild(fig);
                const tx = document.createElement("span");
                tx.className = "tr-nombres";
                tx.innerHTML = `<span class="tr-tocas">${n.lat}</span><span class="tr-flecha">→</span>` +
                    `<span class="tr-suena">${escribirCifrado(real, "latino")}</span>`;
                b.appendChild(tx);
                b.addEventListener("click", () => tocarPosicion(
                    { trastes: pos.trastes.map(t => (t === null || t < 0) ? t : t + cejilla) }, "guitarra"));
                rejilla.appendChild(b);
            });
        }

        if (!fija) caja.querySelector(".tr-cejilla").addEventListener("input", ev => {
            cejilla = Number(ev.target.value);
            pintar();
        });
        pintar();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".transpositor").forEach(crear);
    });
})();
