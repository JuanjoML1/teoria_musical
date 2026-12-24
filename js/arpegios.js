/* =====================================================
   arpegios.js
   Diccionario de arpegios (arpegios.html), para cualquier
   instrumento: las notas del acorde en el mástil y formas
   móviles para tocarlas de una en una, de grave a agudo.
   Requiere motor-acordes.js, diagrama.js y sonido.js.
   ===================================================== */

const pcDe = m => ((m % 12) + 12) % 12;
let arpegioActual = [];   // lo que toca el ▶ grande

const esTension = (i, tipo) => /^[b#]?(9|11|13)$/.test(nombreIntervalo(i, tipo));

/* -----------------------------------------------------
   Formas «por dedos» (como en «El universo de los arpegios»):
   la mano se pone un dedo por traste y la forma se nombra por el
   dedo que pisa la tónica en la cuerda más grave (Dedo 1, 2, 4).
   Con la tónica en la 4ª o la 3ª cuerda se usa el 3 en vez del 4,
   y en los disminuidos los dedos 1, 3 y 4.
   ----------------------------------------------------- */
const TRASTE_REFERENCIA = 5;   // en datos/arpegios-guitarra.js, la tónica está en el traste 5
const DISMINUIDOS = ["dim", "m7b5", "dim7"];

function dedosDeFamilia(tipo, cuerdaTonica, nCuerdas) {
    if (DISMINUIDOS.includes(tipo)) return [1, 3, 4];
    return nCuerdas === 6 && cuerdaTonica <= 4 ? [1, 2, 3] : [1, 2, 4];
}

// Cuerdas ordenadas de grave a agudo (en el ukelele la 4ª es aguda)
function cuerdasPorAltura(afin) {
    return afin.map((m, c) => c).sort((a, b) => afin[a] - afin[b]);
}

// Calcula la forma: tónica en la cuerda c pisada con el dedo d, con la tónica en el traste f
// (si no se da, el más bajo posible). Cada nota del acorde, una vez, dentro de la caja de la mano
// (un traste por dedo y, si hace falta, estirando un traste por cada lado).
// Con alAire, la caja puede bajar hasta la cejuela y usar cuerdas al aire (traste 0).
function calcularForma(tipo, raiz, afin, c, d, f = null, alAire = false) {
    const orden = cuerdasPorAltura(afin);
    const cuerdas = orden.slice(orden.indexOf(c));
    if (f === null) { f = pcDe(raiz - afin[c]); if (f - (d - 1) < 1) f += 12; }
    // Con cuerdas al aire, la mano va en la primera posición: un dedo por traste desde el traste 1
    const base = alAire ? 1 : f - (d - 1);
    const raizMidi = afin[c] + f;
    const pcs = new Set((Array.isArray(tipo) ? tipo : TIPOS[tipo].i).map(i => pcDe(raiz + i)));
    const porNota = new Map();
    cuerdas.forEach(cu => {
        for (let t = Math.max(alAire ? 0 : 1, base - 1); t <= base + 4; t++) {
            const m = afin[cu] + t;
            if (m < raizMidi || !pcs.has(pcDe(m))) continue;
            const estira = (t < base && t > 0) || t > base + 3;
            const actual = porNota.get(m);
            // mejor dentro de la caja que estirando; a igualdad, en la cuerda más grave
            // y, si se pueden usar cuerdas al aire, mejor al aire
            if (!actual || (actual.estira && !estira) || (alAire && t === 0 && actual.t !== 0)) porNota.set(m, { c: cu, t, midi: m, estira });
        }
    });
    const notas = [...porNota.values()].sort((a, b) => a.midi - b.midi);
    notas.forEach(x => delete x.estira);
    // Al aire, el índice va en el traste más bajo que se pisa; si no, la tónica lleva el dedo de la forma
    const pisados = notas.filter(x => x.t > 0).map(x => x.t);
    if (alAire) { if (pisados.length) ponerDedosArpegio(notas, Math.min(...pisados), 1); }
    else ponerDedosArpegio(notas, f, d);
    return notas;
}

// Dedos: si la forma cabe en cuatro trastes, un dedo por traste desde la tónica (ancla).
// Si no, la tónica conserva su dedo y la mano se coloca en los cuatro trastes más altos.
function ponerDedosArpegio(notas, ancla, dedoAncla) {
    const pisadas = notas.filter(x => x.t > 0);
    const cabe = pisadas.every(x => { const k = x.t - ancla + dedoAncla; return k >= 1 && k <= 4; });
    const dedo = new Map([[ancla, dedoAncla]]);
    if (cabe) {
        pisadas.forEach(x => dedo.set(x.t, x.t - ancla + dedoAncla));
    } else if (porOrden(pisadas, ancla, dedoAncla, dedo)) {
        // Abarca más de cuatro trastes pero solo usa cuatro (o menos): un dedo por traste usado
    } else {
        // Usa cinco trastes o más. La mano va a los cuatro trastes más altos:
        // - si la tónica queda por debajo, el índice hace la tónica y se desplaza (Mi7(b9), 4ª, Dedo 1:
        //   trastes 2-3-4-5-6 → 1 1 2 3 4);
        // - si la tónica cae dentro, lo de debajo se cuenta desde la tónica y lo de arriba sigue
        //   en orden hasta el meñique.
        const trastes = [...new Set(pisadas.map(x => x.t))];
        const inicioMano = Math.max(...trastes) - 3;
        const abajo = trastes.filter(t => t < ancla);
        const arriba = trastes.filter(t => t > ancla).sort((a, b) => a - b);
        abajo.forEach(t => dedo.set(t, Math.max(1, t - ancla + dedoAncla)));
        if (ancla < inicioMano) {
            arriba.forEach(t => dedo.set(t, Math.max(1, t - inicioMano + 1)));
        } else {
            let previo = dedoAncla;
            arriba.forEach(t => { previo = Math.min(4, Math.max(t - inicioMano + 1, previo + 1)); dedo.set(t, previo); });
        }
    }
    notas.forEach(x => { x.dedo = x.t === 0 ? "" : String(dedo.get(x.t)); });
    return notas;
}

// Si se usan cuatro trastes distintos o menos, cada uno con su dedo, en orden (el más alto con
// el meñique), siempre que la tónica conserve el dedo de la forma. P. ej., trastes 1-2-4-5 → 1-2-3-4.
function porOrden(pisadas, ancla, dedoAncla, dedo) {
    const trastes = [...new Set(pisadas.map(x => x.t))].sort((a, b) => a - b);
    if (trastes.length > 4) return false;
    const dedos = trastes.map((t, i) => i + 1);
    dedos[dedos.length - 1] = 4;
    const k = trastes.indexOf(ancla);
    if (k >= 0 && dedos[k] !== dedoAncla) return false;
    trastes.forEach((t, i) => dedo.set(t, dedos[i]));
    return true;
}

// Lee una forma de datos/arpegios-guitarra.js: "5 8 | 7 | 6 7 | - | ..." (de la 6ª a la 1ª)
function leerForma(entrada) {
    const trastes = entrada.trastes.split("|").map(x => x.trim());
    const dedos = (entrada.dedos || "").split("|").map(x => x.trim());
    const notas = [];
    trastes.forEach((grupo, k) => {
        if (!grupo || grupo === "-") return;
        const ds = (dedos[k] || "").split(/\s+/);
        grupo.split(/\s+/).forEach((t, j) => notas.push({ c: k, t: Number(t), dedo: ds[j] && ds[j] !== "-" ? ds[j] : "" }));
    });
    return notas;
}

/* Mando/bouzuki: como en mis apuntes, una caja de 7 trastes desde la tónica (con la tónica en la
   4ª o en la 3ª cuerda) y, en cada cuerda, los dedos 1-2-3-4 en orden (un dedo cada dos trastes,
   como en el violín). */
function formasCaja(acorde, instrumento) {
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const ancho = INSTRUMENTOS[instrumento].caja;
    const n = afin.length;
    const pcs = new Set((acorde.intervalos || TIPOS[acorde.tipo].i).map(i => pcDe(acorde.raiz + i)));
    const res = [];
    [0, 1].forEach(c => {
        const f = pcDe(acorde.raiz - afin[c]);
        const raizMidi = afin[c] + f;
        const notas = [];
        for (let cu = c; cu < n; cu++) {
            const enCuerda = [];
            for (let t = f; t <= f + ancho - 1; t++) {
                const m = afin[cu] + t;
                if (m >= raizMidi && pcs.has(pcDe(m))) enCuerda.push({ c: cu, t, midi: m });
            }
            // si la nota ya está en la cuerda anterior (más grave) dentro de la caja, no se repite
            enCuerda.filter(x => !notas.some(y => y.midi === x.midi)).forEach((x, k, lista) => {
                const pisadas = lista.filter(y => y.t > 0);
                x.dedo = x.t === 0 ? "" : String(pisadas.length === 4 ? pisadas.indexOf(x) + 1
                    : Math.min(4, 1 + Math.round((x.t - Math.max(f, 1)) / 2)));
                notas.push(x);
            });
        }
        if (notas.length) res.push({ cuerda: n - c, c, dedo: null, caja: true, notas: notas.sort((a, b) => a.midi - b.midi), traste: f, aviso: null });
    });
    return res;
}

// Formas de un arpegio en un instrumento: [{ cuerda, dedo, notas, aviso? }]
function formasArpegio(acorde, instrumento) {
    if (INSTRUMENTOS[instrumento].caja) return formasCaja(acorde, instrumento);
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const n = afin.length;
    const resultado = [];
    const conDatos = (instrumento === "guitarra" || instrumento === "guitarlele") && typeof ARPEGIOS_GUITARRA !== "undefined";
    // acorde.intervalos (lista de semitonos) sirve para escalas: sin datos, todo calculado
    const forma = acorde.intervalos || acorde.tipo;
    const datos = conDatos && !acorde.intervalos ? ARPEGIOS_GUITARRA.filter(e => normalizarTipo(e.tipo) === acorde.tipo) : [];
    const orden = cuerdasPorAltura(afin);
    const raices = orden.slice(0, Math.max(1, orden.length - 2));   // la tónica, en todas menos las dos más agudas
    raices.forEach(c => {
        const numero = n - c;   // 6ª, 5ª...
        const propias = datos.filter(e => e.tonica === numero);
        const familias = propias.length ? propias.map(e => e.dedo) : dedosDeFamilia(acorde.tipo, numero, n);
        const vistas = new Set();   // dos dedos pueden dar las mismas notas: solo una vez
        familias.forEach(d => {
            const entrada = propias.find(e => e.dedo === d);
            let notas;
            if (entrada) {
                notas = leerForma(entrada);
                // Mover la forma (escrita con la tónica en el traste 5) a la tónica elegida
                let delta = pcDe(acorde.raiz - afin[c]) - TRASTE_REFERENCIA;
                const minimo = Math.min(...notas.map(x => x.t));
                if (minimo + delta < 1) delta += 12;
                notas.forEach(x => { x.t += delta; x.midi = afin[x.c] + x.t; });
                notas.sort((a, b) => a.midi - b.midi);
            } else {
                notas = calcularForma(forma, acorde.raiz, afin, c, d);
            }
            if (!notas.length) return;
            const pcs = new Set((acorde.intervalos || TIPOS[acorde.tipo].i).map(i => pcDe(acorde.raiz + i)));
            const anadir = (lista, alAire) => {
                const clave = lista.map(x => x.c + ":" + x.t).sort().join(",");
                if (vistas.has(clave)) return;
                vistas.add(clave);
                const fuera = lista.filter(x => !pcs.has(pcDe(x.midi)));
                const tonica = lista.find(x => x.c === c && pcDe(x.midi) === acorde.raiz);
                // al aire, la forma se llama por el dedo que de verdad pisa la tónica; si la tónica
                // es una cuerda al aire, por el dedo que pisa la siguiente nota de esa cuerda
                let dedo = d;
                if (alAire && tonica) {
                    const siguiente = lista.find(x => x.c === c && x.t > 0);
                    const primeraPisada = lista.find(x => x.t > 0);   // si en esa cuerda no hay más, la primera nota pisada
                    dedo = tonica.dedo ? Number(tonica.dedo) : siguiente ? Number(siguiente.dedo) : primeraPisada ? Number(primeraPisada.dedo) : d;
                }
                resultado.push({ cuerda: numero, c, dedo, notas: lista, traste: tonica ? tonica.t : null, alAire,
                    aviso: fuera.length ? "tiene notas que no son del acorde" : null });
            };
            // Si la forma no cabe por debajo del traste 1, primero la versión con cuerdas al aire
            // (y luego la de una octava más arriba, que mantiene la digitación)
            const f0 = pcDe(acorde.raiz - afin[c]);
            const necesitaAire = f0 - (d - 1) < 1;
            if (necesitaAire && (f0 > 0 || d === familias[0])) {
                const aire = calcularForma(forma, acorde.raiz, afin, c, f0 === 0 ? 1 : d, f0, true);
                if (aire.length) anadir(aire, f0 === 0 ? "tonica" : "cuerdas");
            }
            anadir(notas, null);
        });
    });
    return resultado;
}

/* -----------------------------------------------------
   Mapa del mástil: las notas del acorde hasta el traste 12
   ----------------------------------------------------- */
function mapaMastil(acorde, instrumento, { todas, modo }) {
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const n = afin.length;
    const pcsAcorde = (acorde.intervalos || TIPOS[acorde.tipo].i).map(i => pcDe(acorde.raiz + i));
    const col = 40, c0 = 54, fila = 30, my = 30;
    const ancho = c0 + col * 12 + 24, alto = my + fila * (n - 1) + 34;
    const svg = svgEl("svg", { viewBox: `0 0 ${ancho} ${alto}`, class: "mapa-arpegio", role: "img",
        "aria-label": "Notas del acorde en el mástil" });
    for (let t = 0; t <= 12; t++) {
        const x = c0 + col * t;
        svg.appendChild(svgEl("line", { x1: x, x2: x, y1: my, y2: my + fila * (n - 1), class: t === 0 ? "cejuela-h" : "traste" }));
        if (t > 0) svg.appendChild(svgEl("text", { x: x - col / 2, y: my + fila * (n - 1) + 24,
            class: "num-traste" + ([3, 5, 7, 9, 12].includes(t) ? " marca" : "") }, t));
    }
    // Cuerdas: la 1ª arriba, como en la tablatura
    for (let k = 0; k < n; k++) {
        const y = my + fila * k;
        svg.appendChild(svgEl("line", { x1: c0, x2: c0 + col * 12, y1: y, y2: y, class: "cuerda" }));
        svg.appendChild(svgEl("text", { x: 2, y: y + 5, class: "nombre-cuerda" }, (k + 1) + "ª"));
    }
    for (let c = 0; c < n; c++) {
        const y = my + fila * (n - 1 - c);
        for (let t = 0; t <= 12; t++) {
            const m = afin[c] + t, pc = pcDe(m);
            const esRaiz = pc === acorde.raiz;
            const esRel = !esRaiz && acorde.relativa !== undefined && pc === pcDe(acorde.raiz + acorde.relativa);
            if (!(esRaiz || (todas && pcsAcorde.includes(pc)))) continue;
            const x = t === 0 ? c0 - 16 : c0 + col * (t - 0.5);
            const g = svgEl("g", { class: "nota-mapa", tabindex: 0, role: "button" });
            const etiqueta = modo === "intervalos"
                ? (acorde.etiquetaIntervalo ? acorde.etiquetaIntervalo(pc - acorde.raiz) : nombreIntervalo(pc - acorde.raiz, acorde.tipo))
                : acorde.etiquetaNota ? acorde.etiquetaNota(pc) : (typeof deletrear === "function"
                    ? deletrear(nombreNota(acorde.raiz, "latino", acorde.bemol ?? null), acorde.raiz, pc - acorde.raiz, nombreIntervalo(pc - acorde.raiz, acorde.tipo))
                    : nombreNota(pc, "latino", acorde.bemol ?? null));
            g.appendChild(svgEl("circle", { cx: x, cy: y, r: t === 0 ? 11 : 13, class: "punto" + (esRaiz ? " raiz" : esRel ? " relativa" : "") }));
            const largo = etiqueta.length;
            g.appendChild(svgEl("text", { x, y: y + 4, class: "etiqueta" + (largo > 2 ? " larga" : (largo > 1 ? " media" : "")) }, etiqueta));
            g.appendChild(svgEl("title", {}, `${n - c}ª cuerda, ${t ? "traste " + t : "al aire"}`));
            const tocar = () => tocarNotas([m]);
            g.addEventListener("click", tocar);
            g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } });
            svg.appendChild(g);
        }
    }
    return svg;
}

/* -----------------------------------------------------
   Pintar
   ----------------------------------------------------- */
function tocarArpegio(midis) {
    tocarNotas(midis, 0.3);
}
function tocarArpegioActual() {
    if (arpegioActual.length) tocarArpegio(arpegioActual);
}

function grupoArpegio(titulo, explica) {
    const det = document.createElement("details");
    det.className = "grupo-posiciones";
    det.open = true;
    det.innerHTML = `<summary><h3>${titulo}</h3></summary>` + (explica ? `<p class="explica">${explica}</p>` : "");
    return det;
}

function pintarArpegios(acorde, cont, instrumento, nivel) {
    const modo = nivel === "aprendiz" ? "intervalos" : "dedos";
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const n = afin.length;
    cont.replaceChildren();
    if (acorde.bajo !== null && acorde.bajo !== undefined) {
        const p = document.createElement("p");
        p.className = "explica";
        p.textContent = `Un arpegio es el del acorde, sin bajo: aquí tienes el de ${escribirCifrado({ ...acorde, bajo: null })}.`;
        cont.appendChild(p);
    }

    // 1. El mástil
    const g1 = grupoArpegio("El acorde en el mástil",
        "Hasta el traste 12 (a partir de ahí se repite todo una octava más aguda). Pulsa una nota para oírla.");
    const botones = document.createElement("div");
    botones.className = "botones-mapa";
    const caja = document.createElement("div");
    caja.className = "caja-mapa-arpegio";
    let todas = true;
    const opciones = [[true, "Todas las notas del acorde"], [false, "Solo la tónica"]];
    const pintarMapa = () => {
        caja.replaceChildren(mapaMastil(acorde, instrumento, { todas, modo }));
        botones.querySelectorAll("button").forEach((b, k) => b.classList.toggle("activo", opciones[k][0] === todas));
    };
    opciones.forEach(([valor, texto]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = texto;
        b.addEventListener("click", () => { todas = valor; pintarMapa(); });
        botones.appendChild(b);
    });
    g1.append(botones, caja);
    pintarMapa();
    cont.appendChild(g1);

    // 2. Formas, por cuerda de la tónica y, dentro, por dedo
    arpegioActual = [];
    const formas = formasArpegio(acorde, instrumento);
    const porCuerda = new Map();
    formas.forEach(f => { if (!porCuerda.has(f.cuerda)) porCuerda.set(f.cuerda, []); porCuerda.get(f.cuerda).push(f); });
    porCuerda.forEach((lista, cuerda) => {
        const g = grupoArpegio(`Tónica en la ${cuerda}ª cuerda`, "");
        const rej = document.createElement("div");
        rej.className = "rejilla-acordes";
        lista.forEach(f => {
            if (!arpegioActual.length) arpegioActual = f.notas.map(x => x.midi);
            const tarjeta = document.createElement("figure");
            tarjeta.className = "tarjeta-acorde";
            tarjeta.appendChild(dibujarDiagramaNotas(f.notas, { instrumento, raiz: acorde.raiz, tipo: acorde.tipo, modo }));
            const pie = document.createElement("figcaption");
            const titulo = f.caja ? `Caja de ${INSTRUMENTOS[instrumento].caja} trastes` : `Dedo ${f.dedo}` + (f.alAire ? " · al aire" : "");
            pie.innerHTML = `<span class="etiqueta-pos"><span class="linea1">${titulo}</span>` +
                `<span class="linea2">${f.traste === 0 ? "tónica al aire" : f.traste !== null ? "tónica en el traste " + f.traste : ""}</span></span>`;
            if (f.aviso) pie.innerHTML += ` <span class="aviso" title="No cuadra con la teoría: ${f.aviso}">⚠ revisar</span>`;
            const btn = document.createElement("button");
            btn.className = "btn-escuchar pequeno";
            btn.textContent = "▶";
            btn.title = "Escuchar";
            btn.setAttribute("aria-label", "Escuchar este arpegio");
            btn.addEventListener("click", () => tocarArpegio(f.notas.map(x => x.midi)));
            pie.appendChild(btn);
            tarjeta.appendChild(pie);
            rej.appendChild(tarjeta);
        });
        g.appendChild(rej);
        cont.appendChild(g);
    });
}
