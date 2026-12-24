/* =====================================================
   diagrama.js
   Dibuja una posición de acorde como SVG.
   Los colores salen de colores.css / portada.css.
   Requiere motor-acordes.js (nombreIntervalo, INSTRUMENTOS).
   ===================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(nombre, atributos, texto) {
    const nodo = document.createElementNS(SVG_NS, nombre);
    for (const [k, v] of Object.entries(atributos)) nodo.setAttribute(k, v);
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

/* posicion: { trastes, dedos?, cejilla? }
   opciones: { instrumento, raiz (pc), tipo, modo: "dedos" | "intervalos",
               desdeCejuela (empieza siempre en la cejuela si cabe), sinMudas (sin las ×) } */
function dibujarDiagrama(posicion, opciones) {
    const inst = INSTRUMENTOS[opciones.instrumento || "guitarra"];
    const afinacion = inst.afinacion;
    const n = afinacion.length;
    const trastes = posicion.trastes;
    const pisados = trastes.filter(t => t > 0);
    const maxT = pisados.length ? Math.max(...pisados) : 0;
    const minT = pisados.length ? Math.min(...pisados) : 0;

    // Ventana de trastes: desde la cejuela si cabe, si no desde el traste más bajo
    const filas = Math.max(5, maxT - minT + 1);
    // Con cejilla, el diagrama empieza en su traste (como en los apuntes: "2fr")
    const cejillaAlta = posicion.cejilla && posicion.cejilla.traste > 1;
    // Sin cuerdas al aire y a partir del traste 3, tampoco hace falta la cejuela
    const alAire = trastes.some(t => t === 0);
    const inicio = (maxT <= 5 && !cejillaAlta && (alAire || minT <= 2 || opciones.desdeCejuela)) ? 1 : minT;
    const conCejuela = inicio === 1;

    const sep = 24, alto = 26, mx = 22, my = 40;
    const ancho = mx + sep * (n - 1) + 38;   // a la derecha cabe el número de traste
    const total = my + alto * filas + 20;
    const svg = svgEl("svg", { viewBox: `0 0 ${ancho} ${total}`, class: "diagrama", role: "img" });

    // Cejuela o número de traste
    if (conCejuela) {
        svg.appendChild(svgEl("rect", { x: mx - 1, y: my - 5, width: sep * (n - 1) + 2, height: 5, class: "cejuela" }));
    } else {
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my, y2: my, class: "traste" }));
        svg.appendChild(svgEl("text", { x: mx + sep * (n - 1) + 13, y: my + alto / 2 + 4, class: "num-traste" }, inicio + "fr"));
    }
    for (let t = 1; t <= filas; t++) {
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my + t * alto, y2: my + t * alto, class: "traste" }));
    }
    for (let c = 0; c < n; c++) {
        svg.appendChild(svgEl("line", { x1: mx + c * sep, x2: mx + c * sep, y1: my, y2: my + filas * alto, class: "cuerda" }));
    }

    // Cejilla
    const ce = posicion.cejilla;
    const modo = opciones.modo || "dedos";
    if (ce && ce.traste >= inicio && ce.hasta < n) {
        const y = my + (ce.traste - inicio + 0.5) * alto;
        svg.appendChild(svgEl("rect", {
            x: mx + ce.desde * sep - 9, y: y - 9,
            width: (ce.hasta - ce.desde) * sep + 18, height: 18, rx: 9, class: "cejilla"
        }));
    }

    trastes.forEach((t, c) => {
        const x = mx + c * sep;
        if (t === null || t === undefined || t < 0) {
            if (!opciones.sinMudas) svg.appendChild(svgEl("text", { x, y: my - 12, class: "marca" }, "×"));
            return;
        }
        const semitonos = afinacion[c] + t - opciones.raiz;
        const intervalo = opciones.etiquetaIntervalo ? opciones.etiquetaIntervalo(semitonos) : nombreIntervalo(semitonos, opciones.tipo);
        const esRaiz = ((semitonos % 12) + 12) % 12 === 0;

        if (t === 0) {
            svg.appendChild(svgEl("circle", { cx: x, cy: my - 16, r: 6, class: "aire" + (esRaiz ? " raiz" : "") }));
            if (modo === "intervalos") svg.appendChild(svgEl("text", { x, y: my - 26, class: "etiqueta-aire" }, intervalo));
            return;
        }
        const y = my + (t - inicio + 0.5) * alto;
        const dedo = posicion.dedos ? posicion.dedos[c] : 0;
        const bajoCejilla = ce && ce.traste === t && c >= ce.desde && c <= ce.hasta && dedo === 1;
        if (bajoCejilla && modo === "dedos" && !esRaiz) return; // la cejilla ya lo dibuja
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 10, class: "punto" + (esRaiz ? " raiz" : "") }));
        const etiqueta = modo === "intervalos" ? intervalo : (dedo || "");
        const largo = String(etiqueta).length;
        if (etiqueta !== "") svg.appendChild(svgEl("text", { x, y: y + (largo > 2 ? 4 : 5), class: "etiqueta" + (largo > 2 ? " larga" : (largo > 1 ? " media" : "")) }, etiqueta));
    });

    return svg;
}

/* Diagrama de notas sueltas (varias por cuerda), para el bajo: arpegios y líneas.
   notas: [{ c (índice de cuerda, 0 = la más grave), t (traste), dedo? }]
   opciones: { instrumento, raiz, tipo, modo: "dedos" | "intervalos" } */
function dibujarDiagramaNotas(notas, opciones) {
    const inst = INSTRUMENTOS[opciones.instrumento || "bajo"];
    const afinacion = inst.afinacion;
    const n = afinacion.length;
    const pisados = notas.filter(x => x.t > 0).map(x => x.t);
    const maxT = pisados.length ? Math.max(...pisados) : 0;
    const minT = pisados.length ? Math.min(...pisados) : 0;
    const inicio = maxT <= 5 ? 1 : minT;
    const filas = Math.max(5, maxT - inicio + 1);
    const conCejuela = inicio === 1;
    const modo = opciones.modo || "dedos";

    const sep = 24, alto = 26, mx = 22, my = 40;
    const ancho = mx + sep * (n - 1) + 38;
    const total = my + alto * filas + 20;
    const svg = svgEl("svg", { viewBox: `0 0 ${ancho} ${total}`, class: "diagrama", role: "img" });
    if (conCejuela) {
        svg.appendChild(svgEl("rect", { x: mx - 1, y: my - 5, width: sep * (n - 1) + 2, height: 5, class: "cejuela" }));
    } else {
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my, y2: my, class: "traste" }));
        svg.appendChild(svgEl("text", { x: mx + sep * (n - 1) + 13, y: my + alto / 2 + 4, class: "num-traste" }, inicio + "fr"));
    }
    for (let t = 1; t <= filas; t++)
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my + t * alto, y2: my + t * alto, class: "traste" }));
    for (let c = 0; c < n; c++)
        svg.appendChild(svgEl("line", { x1: mx + c * sep, x2: mx + c * sep, y1: my, y2: my + filas * alto, class: "cuerda" }));

    notas.forEach(({ c, t, dedo, gris, extra, suave }) => {
        const x = mx + c * sep;
        // nota cercana que no se toca en esta forma: círculo gris, sin número
        if (gris) {
            if (t > 0) svg.appendChild(svgEl("circle", { cx: x, cy: my + (t - inicio + 0.5) * alto, r: 9, class: "punto gris" }));
            return;
        }
        const semitonos = afinacion[c] + t - opciones.raiz;
        const intervalo = opciones.etiquetaIntervalo ? opciones.etiquetaIntervalo(semitonos) : nombreIntervalo(semitonos, opciones.tipo);
        const esRaiz = ((semitonos % 12) + 12) % 12 === 0;
        // opciones.relativa: semitonos (desde la raíz) de una segunda nota que se marca aparte (la tónica del relativo)
        const esRel = !esRaiz && opciones.relativa !== undefined && ((semitonos % 12) + 12) % 12 === opciones.relativa;
        if (t === 0) {
            svg.appendChild(svgEl("circle", { cx: x, cy: my - 16, r: 6, class: "aire" + (esRaiz ? " raiz" : esRel ? " relativa" : "") + (extra ? " extra" : "") }));
            if (modo === "intervalos") svg.appendChild(svgEl("text", { x, y: my - 26, class: "etiqueta-aire" }, intervalo));
            return;
        }
        const y = my + (t - inicio + 0.5) * alto;
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 10, class: "punto" + (esRaiz ? " raiz" : esRel ? " relativa" : "") + (extra ? " extra" : "") + (suave ? " suave" : "") }));
        const etiqueta = modo === "intervalos" ? intervalo : (dedo || "");
        const largo = String(etiqueta).length;
        if (etiqueta !== "") svg.appendChild(svgEl("text", { x, y: y + (largo > 2 ? 4 : 5), class: "etiqueta" + (largo > 2 ? " larga" : (largo > 1 ? " media" : "")) }, etiqueta));
    });
    return svg;
}
