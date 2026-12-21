/* =====================================================
   piano.js
   Una octava de piano (Do a Do) con los tonos (T) y
   semitonos (ST) entre las notas naturales. Con la casilla
   «alteraciones» se ven también Do#/Reb, Re#/Mib...
   Cada tecla suena al pulsarla.
   Uso: <div class="piano" data-octava="4"></div>
   Requiere sonido.js.
   ===================================================== */

(function () {
    const NS = "http://www.w3.org/2000/svg";
    const BLANCAS = [["Do", 0], ["Re", 2], ["Mi", 4], ["Fa", 5], ["Sol", 7], ["La", 9], ["Si", 11], ["Do", 12]];
    const NEGRAS = [["Do#", "Reb", 1, 0], ["Re#", "Mib", 3, 1], ["Fa#", "Solb", 6, 3], ["Sol#", "Lab", 8, 4], ["La#", "Sib", 10, 5]];

    function el(n, a, t) {
        const e = document.createElementNS(NS, n);
        for (const k in a) e.setAttribute(k, a[k]);
        if (t !== undefined) e.textContent = t;
        return e;
    }

    function crearPiano(caja) {
        const base = 12 * (Number(caja.dataset.octava || 4) + 1);   // Do4 = 60
        const ancho = 60, alto = 190, arriba = 54;
        const W = ancho * BLANCAS.length;
        const svg = el("svg", { viewBox: `0 0 ${W} ${arriba + alto + 6}`, class: "piano-svg", role: "img",
            "aria-label": "Octava de piano con tonos y semitonos" });

        // Arcos T / ST entre notas naturales
        for (let i = 0; i < BLANCAS.length - 1; i++) {
            const d = BLANCAS[i + 1][1] - BLANCAS[i][1];
            const x1 = i * ancho + ancho / 2, x2 = (i + 1) * ancho + ancho / 2;
            const st = d === 1;
            svg.appendChild(el("path", {
                d: `M ${x1 + 6} ${arriba - 8} Q ${(x1 + x2) / 2} ${arriba - 40} ${x2 - 6} ${arriba - 8}`,
                class: "arco" + (st ? " semitono" : "")
            }));
            svg.appendChild(el("text", { x: (x1 + x2) / 2, y: arriba - 28, class: "arco-texto" + (st ? " semitono" : "") }, st ? "ST" : "T"));
        }

        const tecla = (rect, midi, etiquetas, clase) => {
            const g = el("g", { class: "tecla " + clase, tabindex: 0, role: "button", "aria-label": etiquetas.join(" / ") });
            g.appendChild(el("rect", rect));
            const cx = Number(rect.x) + Number(rect.width) / 2;
            etiquetas.forEach((t, k) => {
                g.appendChild(el("text", {
                    x: cx,
                    y: clase === "blanca" ? arriba + alto - 16 : arriba + 70 + k * 18,
                    class: "nombre" + (clase === "negra" ? " alteracion" : "")
                }, t));
            });
            const tocar = () => {
                tocarNotas([base + midi]);
                g.classList.add("pulsada");
                setTimeout(() => g.classList.remove("pulsada"), 250);
            };
            g.addEventListener("click", tocar);
            g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } });
            return g;
        };

        BLANCAS.forEach(([n, m], i) => svg.appendChild(
            tecla({ x: i * ancho, y: arriba, width: ancho, height: alto, rx: 4 }, m, [n], "blanca")));
        NEGRAS.forEach(([s, b, m, i]) => svg.appendChild(
            tecla({ x: (i + 1) * ancho - 19, y: arriba, width: 38, height: alto * 0.6, rx: 3 }, m, [s, b], "negra")));

        caja.appendChild(svg);

        // Casilla para ver las alteraciones
        const label = document.createElement("label");
        label.className = "control-piano";
        label.innerHTML = `<input type="checkbox"> Ver las alteraciones (#, b)`;
        label.querySelector("input").addEventListener("change", e => caja.classList.toggle("con-alteraciones", e.target.checked));
        caja.appendChild(label);
    }

    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".piano").forEach(crearPiano));
})();
