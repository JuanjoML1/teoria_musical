/* =====================================================
   diccionario.js
   Página del diccionario de acordes (acordes.html).
   Requiere preferencias.js, datos, motor-acordes.js,
   diagrama.js y sonido.js.
   ===================================================== */

const GRUPOS_TIPO = [
    ["Básicos", ["", "m", "7", "m7", "maj7", "sus2", "sus4", "add9", "5", "6", "m6", "dim", "aug"]],
    ["Tríadas avanzadas", ["(lyd)", "(phr)", "(loc)", "(b5)"]],
    ["Séptimas", ["mmaj7", "m7b5", "dim7", "7sus4", "7sus2", "maj7(#5)"]],
    ["Extendidos", ["madd9", "add11", "6add9", "9", "m9", "maj9", "mmaj9", "11", "13", "13(9)", "maj13",
        "add9(#11)", "maj7(#11)", "7add6", "13sus4", "13sus4(9)"]],
    ["Suspendidos", ["maj7sus2", "6sus2", "(b6)sus2", "maj7sus4", "6(sus4)", "b6(sus4)", "add9(sus4)",
        "addb9(sus4)", "(6/9)sus4", "(b6/9)sus4", "(b6/b9)sus4", "maj7(b6)sus4", "7(b6)sus4", "7(#5)sus4"]],
    ["Alterados", ["7(b5)", "7(#5)", "7(b9)", "7(#9)", "7(#5/b9)", "7(#5/#9)", "7(b5/b9)", "7(b5/#9)",
        "9(b5)", "7(b9/13)", "7(#5/9)", "7(#11)", "aug(add9)", "aug(add#9)"]]
];

// En el diccionario de arpegios, los tipos van por familias, como en «El universo de los arpegios»
const GRUPOS_TIPO_ARPEGIOS = [
    ["Mayores", ["", "6", "maj7", "6add9", "add9", "maj9", "maj7(b5)", "maj9(#11)", "maj9(#11/13)"]],
    ["Aumentados", ["aug", "aug(addb9)", "aug(add9)", "maj7(#5)"]],
    ["Menores", ["m", "m6", "m7", "mmaj7", "m(b6)", "madd9", "m9", "m11", "m11(b13)", "m13"]],
    ["Disminuidos", ["dim", "m7b5", "dim7"]],
    ["Dominantes sin alterar", ["7", "9", "11", "7(b5)", "9(11/13)", "9(#11/13)"]],
    ["Dominantes alterados", ["7(#5)", "7(b9)", "7(#5/b9)", "9(#11)", "7(#5/9)", "7(b9/13)"]],
    ["Suspendidos", ["sus2", "sus4", "7sus4"]],
    ["Tríadas avanzadas", ["(lyd)", "(phr)", "(loc)", "(b5)"]]
];

const TITULO_GRUPO = {
    principal: ["Posiciones de siempre", "Las de los apuntes de Rítmica I: abiertas, con cejilla y con bajo."],
    cejilla: ["Con cejilla", "Acordes abiertos subidos con cejilla: Mimcej2 (Emcej2) es la forma de Mim con la cejilla en el traste 2."],
    movil: ["Formas móviles", "Se mueven por el mástil: la misma forma vale para cualquier tónica."],
    triada: ["Tríadas", "El acorde en solo tres cuerdas: en estado fundamental y en sus inversiones, por juegos de cuerdas."],
    inversion: ["Inversiones", "El acorde completo en cuatro cuerdas, con otra nota en el bajo."],
    instrumento: ["Posiciones", "Las más cómodas cerca de la cejuela, calculadas para tu instrumento."],
    bajo: ["Acordes en el bajo", "La nota más grave es siempre la del bajo del acorde."],
    calculada: ["Otras posiciones", "Más formas de tocar este acorde."]
};

/* -----------------------------------------------------
   Enlaces con acorde e instrumento (desde los cancioneros):
     acordes.html#Am&instrumento=ukelele&transpositor=si
   El acorde va primero; lo demás, opcional, se guarda como
   preferencia (se lee antes de que preferencias.js la aplique).
   ----------------------------------------------------- */
function leerHash() {
    const [acorde, ...resto] = decodeURIComponent(location.hash.slice(1)).split("&");
    const params = {};
    resto.forEach(p => { const [k, v] = p.split("="); if (k) params[k] = v || ""; });
    return { acorde, params };
}

function preferenciasDelHash() {
    const { params } = leerHash();
    if (params.instrumento) guardarPreferencia("instrumento", params.instrumento);
    if (params.transpositor) guardarPreferencia("transpositor", params.transpositor === "si" ? "si" : "no");
    return !!(params.instrumento || params.transpositor);
}
preferenciasDelHash();

let acordeActual = null;
// La misma página sirve de diccionario de arpegios (arpegios.html, con body[data-diccionario="arpegios"])
const MODO_ARPEGIOS = document.body && document.body.dataset.diccionario === "arpegios";
const NOMBRE_DICCIONARIO = MODO_ARPEGIOS ? "Diccionario de arpegios" : "Diccionario de acordes";
let listaActual = [];

/* -----------------------------------------------------
   Controles: tónicas y tipos
   ----------------------------------------------------- */
function crearControles() {
    const raices = document.getElementById("selector-raiz");
    for (let pc = 0; pc < 12; pc++) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.pc = pc;
        const lat = nombreNota(pc, "latino", false), latB = nombreNota(pc, "latino", true);
        b.innerHTML = lat === latB ? lat : `${lat}<span class="alt">${latB}</span>`;
        b.title = nombreNota(pc, "ingles", false) + (lat === latB ? "" : " / " + nombreNota(pc, "ingles", true));
        b.addEventListener("click", () => {
            const tipo = acordeActual ? acordeActual.tipo : "";
            mostrar({ raiz: pc, tipo, bajo: null, bemol: PREFIERE_BEMOL[pc] });
        });
        raices.appendChild(b);
    }

    const sel = document.getElementById("selector-tipo");
    (MODO_ARPEGIOS ? GRUPOS_TIPO_ARPEGIOS : GRUPOS_TIPO).forEach(([titulo, tipos]) => {
        const g = document.createElement("optgroup");
        g.label = titulo;
        tipos.filter(t => TIPOS[t]).forEach(t => {
            const o = document.createElement("option");
            o.value = t;
            o.textContent = (t === "" ? "mayor" : t) + (t !== "" ? " · " + TIPOS[t].nombre : "");
            g.appendChild(o);
        });
        sel.appendChild(g);
    });
    sel.addEventListener("change", () => {
        const raiz = acordeActual ? acordeActual.raiz : 0;
        mostrar({ raiz, tipo: sel.value, bajo: null, bemol: acordeActual ? acordeActual.bemol : null });
    });

    const buscador = document.getElementById("buscador");
    buscador.addEventListener("input", () => {
        const a = leerCifrado(buscador.value);
        if (a) mostrar(a, { desdeBuscador: true });
        else if (buscador.value.trim()) mensaje("No reconozco ese acorde. Prueba con Lam7, Re/Fa#, Sol#m7b5, Cmaj9...");
    });
}

function mensaje(texto) {
    document.getElementById("mensaje").textContent = texto || "";
}

/* Escribe cada nota del acorde con la letra que le toca por su intervalo:
   la quinta disminuida de Sol es Reb (no Do#) y la tercera de Re#m es Fa#. */
const LETRAS = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
const PC_LETRA = [0, 2, 4, 5, 7, 9, 11];
function deletrear(raizNombre, raizPc, semitonos, intervalo) {
    const letraRaiz = LETRAS.findIndex(l => raizNombre.startsWith(l));
    const grado = Number((intervalo.match(/\d+/) || ["1"])[0]);
    if (letraRaiz < 0 || !grado) return nombreNota(raizPc + semitonos);
    const letra = (letraRaiz + ((grado - 1) % 7)) % 7;
    const pc = ((raizPc + semitonos) % 12 + 12) % 12;
    let dif = ((pc - PC_LETRA[letra]) % 12 + 12) % 12;
    if (dif > 6) dif -= 12;
    if (Math.abs(dif) > 2) return nombreNota(pc);
    return LETRAS[letra] + (dif > 0 ? "#".repeat(dif) : "b".repeat(-dif));
}

/* -----------------------------------------------------
   Mostrar un acorde
   ----------------------------------------------------- */
function mostrar(acorde, { desdeBuscador = false } = {}) {
    acordeActual = acorde;
    mensaje("");
    const instrumento = preferenciaActual("instrumento");
    const nivel = preferenciaActual("nivel");
    const modo = nivel === "aprendiz" ? "intervalos" : "dedos";

    // Controles en sintonía
    document.querySelectorAll("#selector-raiz button").forEach(b =>
        b.classList.toggle("activo", Number(b.dataset.pc) === acorde.raiz));
    document.getElementById("selector-tipo").value = acorde.tipo;

    const latino = escribirCifrado(acorde, "latino");
    const ingles = escribirCifrado(acorde, "ingles");
    if (!desdeBuscador) document.getElementById("buscador").value = latino;
    history.replaceState(null, "", "#" + encodeURIComponent(latino));
    // Enlace al mismo acorde en el otro diccionario (acordes ⇄ arpegios)
    const otro = document.getElementById("ir-otro-diccionario");
    if (otro) {
        otro.href = (MODO_ARPEGIOS ? "acordes.html#" : "arpegios.html#") + encodeURIComponent(latino);
        otro.textContent = MODO_ARPEGIOS ? "📕 Acorde" : "📗 Arpegio";
        otro.title = MODO_ARPEGIOS ? `Posiciones del acorde ${latino}` : `Arpegio de ${latino}`;
    }
    document.title = latino + " · " + NOMBRE_DICCIONARIO;

    // Resumen
    const t = TIPOS[acorde.tipo];
    const raizNombre = nombreNota(acorde.raiz, "latino", acorde.bemol ?? null);
    const notas = t.i.map(i => deletrear(raizNombre, acorde.raiz, i, nombreIntervalo(i, acorde.tipo)));
    document.getElementById("resumen").classList.remove("oculto");
    document.getElementById("resumen-nombre").innerHTML =
        `${latino} <span class="cifra-en">${ingles}</span>`;
    const bajo = acorde.bajo !== null && acorde.bajo !== undefined ? ` con ${nombreNota(acorde.bajo)} en el bajo` : "";
    document.getElementById("resumen-descripcion").textContent =
        `${nombreNota(acorde.raiz, "latino", acorde.bemol ?? null)} ${t.nombre}${bajo} · ${INSTRUMENTOS[instrumento].nombre}`;
    document.getElementById("resumen-formula").innerHTML = t.i.map((i, k) =>
        `<span class="nota-formula${i === 0 ? " raiz" : ""}"><b>${nombreIntervalo(i, acorde.tipo)}</b>${notas[k]}</span>`).join("");

    // Posiciones (el bajo no toca acordes)
    if (MODO_ARPEGIOS) {
        listaActual = [];
        pintarArpegios(acorde, document.getElementById("resultados"), instrumento, nivel);
        return;
    }
    listaActual = posiciones(acorde, instrumento);
    const cont = document.getElementById("resultados");
    cont.replaceChildren();
    if (!listaActual.length) {
        mensaje(instrumento === "ukelele" || instrumento === "ukelelet"
            ? "En cuatro cuerdas no caben todas las notas esenciales de este acorde. Prueba en guitarra o guitalele."
            : "No hay posiciones para este acorde en este instrumento (todavía).");
        return;
    }
    if (listaActual[0].faltaBajo) mensaje(`No tengo posiciones con ${nombreNota(acorde.bajo)} en el bajo: te enseño ${escribirCifrado({ ...acorde, bajo: null })}.`);

    const grupos = {};
    listaActual.forEach(p => (grupos[p.grupo || "movil"] ||= []).push(p));
    ["instrumento", "principal", "cejilla", "movil", "triada", "inversion", "bajo", "calculada"].forEach(g => {
        if (!grupos[g]) return;
        const det = document.createElement("details");
        det.className = "grupo-posiciones";
        det.open = g === "principal" || g === "bajo" || g === "instrumento" || g === "cejilla" || g === "movil" || nivel === "aprendiz" || !grupos.principal && !grupos.movil;
        det.innerHTML = `<summary><h3>${TITULO_GRUPO[g][0]} <span class="cuenta">${grupos[g].length}</span></h3></summary>` +
            `<p class="explica">${TITULO_GRUPO[g][1]}</p>`;
        if (g === "inversion" || g === "triada") {
            pintarInversiones(det, grupos[g], acorde, instrumento, modo);
        } else {
            const rej = document.createElement("div");
            rej.className = "rejilla-acordes";
            grupos[g].forEach(p => rej.appendChild(tarjetaPosicion(p, acorde, instrumento, modo)));
            det.appendChild(rej);
        }
        cont.appendChild(det);
    });
}

// Inversiones: un bloque por estado (fundamental, 1ª, 2ª, 3ª) y, dentro,
// ordenadas por juego de cuerdas, de las graves a las agudas
const NOMBRE_ESTADO = ["Estado fundamental", "1ª inversión", "2ª inversión", "3ª inversión"];
const BAJO_ESTADO = ["la tónica en el bajo", "la tercera en el bajo", "la quinta en el bajo", "la séptima en el bajo"];

function pintarInversiones(contenedor, lista, acorde, instrumento, modo) {
    const simetrico = acorde.tipo === "aug" || acorde.tipo === "dim7";
    const porEstado = {};
    lista.forEach(p => {
        const e = simetrico ? "sim" : (p.estado ?? "otra");
        (porEstado[e] ||= []).push(p);
    });
    const orden = simetrico ? ["sim"] : [0, 1, 2, 3, "otra"];
    if (simetrico) {
        const aviso = document.createElement("p");
        aviso.className = "explica";
        aviso.textContent = "Es un acorde simétrico: cada inversión es el mismo acorde con otra tónica, así que se ordenan solo por cuerdas.";
        contenedor.appendChild(aviso);
    }
    orden.forEach(e => {
        const items = porEstado[e];
        if (!items) return;
        items.sort((a, b) => cuerdaGrave(a.trastes) - cuerdaGrave(b.trastes) || minTraste(a.trastes) - minTraste(b.trastes));
        const sub = document.createElement("details");
        sub.className = "subgrupo-inversion";
        sub.open = true;
        const titulo = e === "sim" ? "Todas las posiciones" : (e === "otra" ? "Otras" : NOMBRE_ESTADO[e]);
        const expl = typeof e === "number" ? ` <span class="explica-corta">${BAJO_ESTADO[e]}</span>` : "";
        sub.innerHTML = `<summary><h4>${titulo} <span class="cuenta">${items.length}</span>${expl}</h4></summary>`;
        const rej = document.createElement("div");
        rej.className = "rejilla-acordes";
        items.forEach(p => rej.appendChild(tarjetaPosicion(p, acorde, instrumento, modo)));
        sub.appendChild(rej);
        contenedor.appendChild(sub);
    });
}

// Índice de la cuerda más grave que suena (0 = 6ª)
function cuerdaGrave(trastes) {
    return trastes.findIndex(t => t >= 0);
}

// { lat, en, prefijo? } -> "forma de <b>Sol</b> <span>G</span>"; texto suelto tal cual
function textoDoble(t) {
    if (!t) return "";
    if (typeof t === "string") return t;
    const iguales = t.lat === t.en;
    return (t.prefijo || "") + `<b>${t.lat}</b>` + (iguales ? "" : ` <span class="cifra-en">${t.en}</span>`);
}

function tarjetaPosicion(p, acorde, instrumento, modo) {
    const tarjeta = document.createElement("figure");
    tarjeta.className = "tarjeta-acorde";
    tarjeta.appendChild(dibujarDiagrama(p, { instrumento, raiz: acorde.raiz, tipo: acorde.tipo, modo }));

    const pie = document.createElement("figcaption");
    let linea1 = textoDoble(p.titulo);
    let linea2 = p.detalle || "";
    if (p.formaGuitarra) {
        const fg = "forma de " + textoDoble(p.formaGuitarra) + " de guitarra";
        if (linea1) linea2 = [linea2, fg].filter(Boolean).join(" · "); else linea1 = fg;
    }
    pie.innerHTML = `<span class="etiqueta-pos"><span class="linea1">${linea1 || "&nbsp;"}</span>` +
        (linea2 ? `<span class="linea2">${linea2}</span>` : "") + `</span>`;
    if (p.dedosAprox && modo === "dedos") pie.innerHTML += ` <span class="aprox" title="Digitación aproximada: no viene en los apuntes">≈</span>`;
    if (p.revisar) pie.innerHTML += ` <span class="aviso" title="No cuadra con la teoría: ${p.revisar}">⚠ revisar</span>`;

    const btn = document.createElement("button");
    btn.className = "btn-escuchar pequeno";
    btn.textContent = "▶";
    btn.title = "Escuchar";
    btn.setAttribute("aria-label", "Escuchar esta posición");
    btn.addEventListener("click", () => tocarPosicion(p, instrumento));
    pie.appendChild(btn);
    tarjeta.appendChild(pie);
    return tarjeta;
}

/* -----------------------------------------------------
   Arranque
   ----------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    crearControles();
    document.getElementById("btn-escuchar").addEventListener("click", () => {
        if (MODO_ARPEGIOS) tocarArpegioActual();
        else if (listaActual[0]) tocarPosicion(listaActual[0], preferenciaActual("instrumento"));
    });
    const inicial = leerCifrado(leerHash().acorde) || leerCifrado("Do");
    mostrar(inicial);
});

// Cambio de instrumento o nivel: redibujar
document.addEventListener("preferencia", () => {
    if (acordeActual) mostrar(acordeActual, { desdeBuscador: true });
});

window.addEventListener("hashchange", () => {
    if (preferenciasDelHash()) aplicarPreferencia("instrumento", instrumentoReal());
    const a = leerCifrado(leerHash().acorde);
    if (a) mostrar(a);
});
