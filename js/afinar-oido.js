/* =====================================================
   afinar-oido.js
   Ayuda para afinar de oído, según el instrumento elegido:
   - Botones que hacen sonar cada cuerda al aire.
   - Un mástil (trastes 0 a 7) con las parejas que tienen que
     sonar igual: la cuerda pisada en un traste y otra al aire.
     · Guitarra y guitarlele: traste 5, salvo la 3ª (traste 4).
     · Ukelele: 3ª en el 4 = 2ª; 2ª en el 5 = 1ª; 4ª en el 2 = 1ª.
   Cada pareja se puede escuchar.
   Uso: <div class="afinar-oido"></div>
   Requiere sonido.js y preferencias.js (si no, guitarra).
   ===================================================== */

(function () {
    const NS = "http://www.w3.org/2000/svg";

    // Cuerdas de la 1ª a la última; "parejas": [cuerda pisada, traste, cuerda al aire]
    const INSTRUMENTOS = {
        guitarra: {
            cuerdas: { 1: ["Mi", "E", 64], 2: ["Si", "B", 59], 3: ["Sol", "G", 55], 4: ["Re", "D", 50], 5: ["La", "A", 45], 6: ["Mi", "E", 40] },
            parejas: [[6, 5, 5], [5, 5, 4], [4, 5, 3], [3, 4, 2], [2, 5, 1]]
        },
        guitarlele: {
            cuerdas: { 1: ["La", "A", 69], 2: ["Mi", "E", 64], 3: ["Do", "C", 60], 4: ["Sol", "G", 55], 5: ["Re", "D", 50], 6: ["La", "A", 45] },
            parejas: [[6, 5, 5], [5, 5, 4], [4, 5, 3], [3, 4, 2], [2, 5, 1]]
        },
        ukelele: {
            cuerdas: { 1: ["La", "A", 69], 2: ["Mi", "E", 64], 3: ["Do", "C", 60], 4: ["Sol", "G", 67] },
            parejas: [[3, 4, 2], [2, 5, 1], [4, 2, 1]]
        },
        mandolina: { // por quintas: todas en el traste 7
            cuerdas: { 1: ["Mi", "E", 76], 2: ["La", "A", 69], 3: ["Re", "D", 62], 4: ["Sol", "G", 55] },
            parejas: [[4, 7, 3], [3, 7, 2], [2, 7, 1]]
        },
        laud: {      // por cuartas: todas en el traste 5
            cuerdas: { 1: ["La", "A", 69], 2: ["Mi", "E", 64], 3: ["Si", "B", 59], 4: ["Fa#", "F#", 54], 5: ["Do#", "C#", 49], 6: ["Sol#", "G#", 44] },
            parejas: [[6, 5, 5], [5, 5, 4], [4, 5, 3], [3, 5, 2], [2, 5, 1]]
        },
        bouzuki: {   // Sol-Re y Re-La son quintas (traste 7); La-Re es una cuarta (traste 5)
            cuerdas: { 1: ["Re", "D", 62], 2: ["La", "A", 57], 3: ["Re", "D", 50], 4: ["Sol", "G", 43] },
            parejas: [[4, 7, 3], [3, 7, 2], [2, 5, 1]]
        },
        bajo: {      // en el bajo, todas en el traste 5
            cuerdas: { 1: ["Sol", "G", 43], 2: ["Re", "D", 38], 3: ["La", "A", 33], 4: ["Mi", "E", 28] },
            parejas: [[4, 5, 3], [3, 5, 2], [2, 5, 1]]
        }
    };

    function el(n, a, t) {
        const e = document.createElementNS(NS, n);
        for (const k in a) e.setAttribute(k, a[k]);
        if (t !== undefined) e.textContent = t;
        return e;
    }

    function instrumentoActual() {
        // se afina el instrumento de verdad, aunque esté encendido el transpositor
        return typeof instrumentoReal === "function" ? instrumentoReal() : typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    }

    function pintar(caja) {
        const inst = INSTRUMENTOS[instrumentoActual()] || INSTRUMENTOS.guitarra;
        const numeros = Object.keys(inst.cuerdas).map(Number).sort((a, b) => b - a);   // de la más grave en número a la 1ª
        caja.replaceChildren();

        // 1. Cuerdas al aire
        const fila = document.createElement("div");
        fila.className = "botones-cuerdas";
        numeros.forEach(n => {
            const [nota, en, midi] = inst.cuerdas[n];
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-cuerda";
            b.innerHTML = `<small>${n}ª</small><b>${nota}</b><small>${en}</small>`;
            b.title = `Escuchar la ${n}ª cuerda al aire (${nota})`;
            b.addEventListener("click", () => tocarNotas([midi]));
            fila.appendChild(b);
        });
        caja.appendChild(fila);

        // 2. Mástil (la 1ª cuerda arriba, como en las tablaturas)
        const nC = numeros.length;
        const trastes = 5, sepT = 70, sepC = 26, mx = 70, my = 20;
        const W = mx + sepT * trastes + 20, H = my * 2 + sepC * (nC - 1);
        const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "mastil-oido", role: "img",
            "aria-label": "Mástil con las parejas de notas para afinar de oído" });
        svg.appendChild(el("rect", { x: mx - 5, y: my, width: 5, height: sepC * (nC - 1), class: "cejuela" }));
        for (let t = 1; t <= trastes; t++) {
            svg.appendChild(el("line", { x1: mx + t * sepT, x2: mx + t * sepT, y1: my, y2: my + sepC * (nC - 1), class: "traste" }));
            svg.appendChild(el("text", { x: mx + (t - 0.5) * sepT, y: H - 2, class: "num" }, t));
        }
        const yDe = n => my + (n - 1) * sepC;
        numeros.forEach(n => {
            svg.appendChild(el("line", { x1: mx, x2: mx + sepT * trastes, y1: yDe(n), y2: yDe(n), class: "cuerda", "stroke-width": 0.8 + n * 0.3 }));
            svg.appendChild(el("text", { x: mx - 14, y: yDe(n) + 4, class: "nombre-cuerda" }, `${n}ª ${inst.cuerdas[n][0]}`));
        });
        caja.appendChild(svg);

        // 3. Parejas
        const parejas = document.createElement("div");
        parejas.className = "parejas";
        inst.parejas.forEach(([pisada, traste, aire]) => {
            const [, , midiP] = inst.cuerdas[pisada];
            const [notaA, , midiA] = inst.cuerdas[aire];
            const excepcion = traste !== 5;
            const x = mx + (traste - 0.5) * sepT, y = yDe(pisada);
            const g = el("g", { class: "punto-oido" + (excepcion ? " excepcion" : "") });
            g.appendChild(el("circle", { cx: x, cy: y, r: 10 }));
            g.appendChild(el("text", { x, y: y + 4 }, notaA));
            svg.appendChild(g);

            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-pareja" + (excepcion ? " excepcion" : "");
            b.innerHTML = `${pisada}ª en el <b>${traste}</b> = ${aire}ª al aire <span>(${notaA})</span>`;
            b.title = "Escuchar las dos notas, una detrás de otra";
            b.addEventListener("click", () => {
                tocarNotas([midiP + traste]);
                setTimeout(() => tocarNotas([midiA]), 900);
                g.classList.add("activo");
                setTimeout(() => g.classList.remove("activo"), 1800);
            });
            parejas.appendChild(b);
        });
        caja.appendChild(parejas);
    }

    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".afinar-oido").forEach(pintar));
    document.addEventListener("preferencia", e => {
        if (e.detail.nombre === "instrumento") document.querySelectorAll(".afinar-oido").forEach(pintar);
    });
})();
