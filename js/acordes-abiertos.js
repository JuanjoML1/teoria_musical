/* =====================================================
   acordes-abiertos.js
   Los primeros acordes abiertos de cada instrumento, con
   su diagrama (pulsa y suena), su foto y una nota.
   - Los acordes de cada instrumento están en ACORDES_ABIERTOS
     y se pueden cambiar a mano: trastes y dedos como en
     datos/acordes-guitarra.js, de la cuerda más grave (o la
     de arriba, en el ukelele) a la 1ª.
   - foto: archivo de img/fotos/ (sin foto, sale el hueco).
   - Uso: <div class="juego-acordes" data-grupo="mayores"></div>
     Con data-juego="cejilla1" (u otro), los acordes salen de
     JUEGOS_ACORDES (datos/acordes-toca.js) en vez de aquí.
     Con un <input class="ver-intervalos" data-grupo="...">,
     los diagramas de ese grupo enseñan 1, 3, 5 en vez de dedos.
   Lo usa también cambios.js (ejercicio de cambios de acorde).
   Requiere motor-acordes.js, diagrama.js y sonido.js.
   ===================================================== */

const ACORDES_ABIERTOS = {
    guitarra: {
        mayores: [
            { acorde: "C", trastes: "x 3 2 0 1 0", dedos: "- 3 2 - 1 -", foto: "do-mayor.jpg" },
            { acorde: "D", trastes: "x x 0 2 3 2", dedos: "- - - 1 3 2", foto: "re-mayor.jpg" },
            { acorde: "E", trastes: "0 2 2 1 0 0", dedos: "- 2 3 1 - -", foto: "mi-mayor.jpg" },
            { acorde: "G", nota: "un dedo", trastes: "3 2 0 0 0 3", dedos: "2 1 - - - 3", foto: "sol-mayor-un-dedo.jpg" },
            { acorde: "G", nota: "dos dedos", trastes: "3 2 0 0 3 3", dedos: "2 1 - - 3 4", foto: "sol-mayor-dos-dedos.jpg" },
            { acorde: "A", trastes: "x 0 2 2 2 0", dedos: "- - 1 2 3 -", foto: "la-mayor.jpg" }
        ],
        menores: [
            { acorde: "Dm", trastes: "x x 0 2 3 1", dedos: "- - - 2 3 1", foto: "re-menor.jpg" },
            { acorde: "Em", trastes: "0 2 2 0 0 0", dedos: "- 2 3 - - -", foto: "mi-menor.jpg" },
            { acorde: "Am", trastes: "x 0 2 2 1 0", dedos: "- - 2 3 1 -", foto: "la-menor.jpg" }
        ]
    },
    // Mismas posturas que la guitarra, con las notas que suenan de verdad
    guitarlele: {
        mayores: [
            { acorde: "C", nota: "un dedo", trastes: "3 2 0 0 0 3", dedos: "2 1 - - - 3", foto: "sol-mayor-un-dedo.jpg" },
            { acorde: "C", nota: "dos dedos", trastes: "3 2 0 0 3 3", dedos: "2 1 - - 3 4", foto: "sol-mayor-dos-dedos.jpg" },
            { acorde: "D", trastes: "x 0 2 2 2 0", dedos: "- - 1 2 3 -", foto: "la-mayor.jpg" },
            { acorde: "F", trastes: "x 3 2 0 1 0", dedos: "- 3 2 - 1 -", foto: "do-mayor.jpg" },
            { acorde: "G", trastes: "x x 0 2 3 2", dedos: "- - - 1 3 2", foto: "re-mayor.jpg" },
            { acorde: "A", trastes: "0 2 2 1 0 0", dedos: "- 2 3 1 - -", foto: "mi-mayor.jpg" }
        ],
        menores: [
            { acorde: "Dm", trastes: "x 0 2 2 1 0", dedos: "- - 2 3 1 -", foto: "la-menor.jpg" },
            { acorde: "Gm", trastes: "x x 0 2 3 1", dedos: "- - - 2 3 1", foto: "re-menor.jpg" },
            { acorde: "Am", trastes: "0 2 2 0 0 0", dedos: "- 2 3 - - -", foto: "mi-menor.jpg" }
        ]
    },
    // Cuerdas: 4ª (Sol) 3ª (Do) 2ª (Mi) 1ª (La). Fotos: pendientes
    ukelele: {
        mayores: [
            { acorde: "C", trastes: "0 0 0 3", dedos: "- - - 3" },
            { acorde: "D", trastes: "2 2 2 0", dedos: "1 2 3 -" },
            { acorde: "F", trastes: "2 0 1 0", dedos: "2 - 1 -" },
            { acorde: "G", trastes: "0 2 3 2", dedos: "- 1 3 2" },
            { acorde: "A", trastes: "2 1 0 0", dedos: "2 1 - -" }
        ],
        menores: [
            { acorde: "Dm", trastes: "2 2 1 0", dedos: "2 3 1 -" },
            { acorde: "Em", trastes: "0 4 3 2", dedos: "- 3 2 1" },
            { acorde: "Am", trastes: "2 0 0 0", dedos: "2 - - -" }
        ]
    },
    // Cuerdas: 4ª (Sol) 3ª (Re) 2ª (La) 1ª (Mi). Fotos: pendientes
    mandolina: {
        mayores: [
            { acorde: "C", trastes: "0 2 3 0", dedos: "- 1 2 -" },
            { acorde: "D", trastes: "2 0 0 2", dedos: "1 - - 2" },
            { acorde: "E", trastes: "1 2 2 0", dedos: "1 2 3 -" },
            { acorde: "G", trastes: "0 0 2 3", dedos: "- - 1 2" },
            { acorde: "A", trastes: "2 2 4 0", dedos: "1 2 4 -" }
        ],
        menores: [
            { acorde: "Dm", trastes: "2 0 0 1", dedos: "2 - - 1" },
            { acorde: "Em", trastes: "0 2 2 0", dedos: "- 1 2 -" },
            { acorde: "Am", trastes: "2 2 3 0", dedos: "1 2 3 -" }
        ]
    },
    // Los mismos que el mando/bouzuki, con la 1ª (Re) dos trastes más arriba
    bouzuki: {
        mayores: [
            { acorde: "C", trastes: "0 2 3 2", dedos: "- 1 3 2" },
            { acorde: "D", trastes: "2 0 0 4", dedos: "1 - - 3" },
            { acorde: "E", trastes: "1 2 2 2", dedos: "1 3 3 3", cejilla: "2: 3-1" },
            { acorde: "G", trastes: "0 0 2 0", dedos: "- - 1 -" },
            { acorde: "A", trastes: "2 2 4 2", dedos: "1 1 3 1", cejilla: "2: 4-1" }
        ],
        menores: [
            { acorde: "Dm", trastes: "2 0 0 3", dedos: "1 - - 2" },
            { acorde: "Em", trastes: "0 2 2 2", dedos: "- 1 2 3" },
            { acorde: "Am", trastes: "2 2 3 2", dedos: "1 1 2 1", cejilla: "2: 4-1" }
        ]
    },
    // Cuerdas: 6ª (Sol#) 5ª (Do#) 4ª (Fa#) 3ª (Si) 2ª (Mi) 1ª (La). Fotos: pendientes
    laud: {
        mayores: [
            { acorde: "C", trastes: "x 3 1 1 0 3", dedos: "- 3 1 1 - 4", cejilla: "1: 4-3" },
            { acorde: "D", trastes: "x 1 0 3 2 0", dedos: "- 1 - 3 2 -" },
            { acorde: "E", trastes: "x 3 2 0 0 2", dedos: "- 3 1 - - 2" },
            { acorde: "G", trastes: "x x 1 0 3 2", dedos: "- - 1 - 3 2" },
            { acorde: "A", trastes: "x x 3 2 0 0", dedos: "- - 2 1 - -" }
        ],
        menores: [
            { acorde: "Dm", trastes: "x x 3 3 1 0", dedos: "- - 2 3 1 -" },
            { acorde: "Em", trastes: "x 3 1 0 0 2", dedos: "- 3 1 - - 2" },
            { acorde: "Am", trastes: "x x 3 1 0 0", dedos: "- - 3 1 - -" }
        ]
    }
};

/* Convierte una entrada de ACORDES_ABIERTOS en lo que necesitan
   dibujarDiagrama y tocarPosicion */
function posicionAbierta(entrada) {
    if (entrada.posicion) return entrada.posicion;   // ya calculada (p. ej., las cejillas movidas)
    const lista = texto => texto.trim().split(/\s+/);
    const trastes = lista(entrada.trastes).map(t => t === "x" ? -1 : Number(t));
    const pos = {
        trastes,
        dedos: lista(entrada.dedos).map(d => d === "-" ? 0 : Number(d))
    };
    // Cejilla "traste: cuerda-cuerda" (p. ej., "2: 5-1") → índices de cuerda, de grave a aguda
    if (entrada.cejilla) {
        const m = entrada.cejilla.match(/(\d+)\s*:\s*(\d+)\s*-\s*(\d+)/);
        const n = trastes.length;
        if (m) pos.cejilla = { traste: Number(m[1]), desde: n - Number(m[2]), hasta: n - Number(m[3]) };
    }
    return pos;
}

/* ---------- Bajo ----------
   El bajo no toca acordes: de cada acorde toca su nota del bajo (la tónica, o la que va
   tras la barra en Re/Fa#). Aquí se busca dónde está, lo más grave posible y en los
   primeros trastes (0-4): Mi a Sol# en la 4ª, La a Do# en la 3ª, Re y Re# en la 2ª. */
const ES_BAJO = inst => inst === "bajo";
// Mandolina, bouzuki…: los acordes de las listas de guitarra (por nombre), con la posición que calcula el motor
const ES_CALCULADO = inst => !!(INSTRUMENTOS[inst] && INSTRUMENTOS[inst].calculado);
function posicionCalculada(entrada, instrumento) {
    const n = INSTRUMENTOS[instrumento].afinacion.length;
    return posiciones(leerCifrado(entrada.acorde), instrumento)[0] || { trastes: new Array(n).fill(-1), dedos: new Array(n).fill(0) };
}
function notaDelBajo(entrada) {
    const a = leerCifrado(entrada.acorde);
    return a.bajo !== null && a.bajo !== undefined ? a.bajo : a.raiz;
}
// Nombre de la nota del bajo, escrita como en el cifrado (Mi/Sol# → Sol#, no Lab)
function nombreNotaDelBajo(entrada) {
    const a = leerCifrado(entrada.acorde);
    return a.bajo !== null && a.bajo !== undefined ? nombreNota(a.bajo, "latino", a.bajoBemol ?? null) : nombreNota(a.raiz, "latino", a.bemol ?? null);
}
function posicionBajo(entrada) {
    const pc = notaDelBajo(entrada);
    const afin = INSTRUMENTOS.bajo.afinacion;
    let mejor = null;
    afin.forEach((m, c) => {
        const f = ((pc - m) % 12 + 12) % 12;
        if (f <= 4 && (mejor === null || m + f < afin[mejor.c] + mejor.f)) mejor = { c, f };
    });
    return { trastes: afin.map((_, c) => c === mejor.c ? mejor.f : -1), dedos: afin.map((_, c) => c === mejor.c && mejor.f ? String(Math.min(mejor.f, 4)) : "-"), cuerda: 4 - mejor.c, traste: mejor.f };
}
// Posición de una entrada para el instrumento elegido (en el bajo, su nota del bajo)
// Ukelele transpositor: la posición de guitarra, con sus cuatro cuerdas agudas (si ahí está el acorde entero)
function posicionUkeleleT(entrada) {
    const g = posicionAbierta(entrada);
    const t = g.trastes.slice(2);
    if (t.every(x => x >= 0)) {
        const a = leerCifrado(entrada.acorde);
        const notas = new Set(notasDe(t, INSTRUMENTOS.ukelelet.afinacion).map(n => n % 12));
        const permitidas = new Set([...TIPOS[a.tipo].i.map(i => (a.raiz + i) % 12), ...(a.bajo != null ? [a.bajo] : [])]);
        const esenciales = notasEsenciales(a.tipo).map(i => (a.raiz + i) % 12);
        if ([...notas].every(n => permitidas.has(n)) && esenciales.every(n => notas.has(n))) {
            const d = asignarDedos(t);
            return { trastes: t, dedos: d.dedos, cejilla: d.cejilla };
        }
    }
    return posiciones(leerCifrado(entrada.acorde), "ukelelet")[0] || { trastes: [-1, -1, -1, -1], dedos: [0, 0, 0, 0] };
}
function posicionPara(entrada, instrumento) {
    if (instrumento === "ukelelet") return posicionUkeleleT(entrada);
    // si la entrada ya es del instrumento (sus propias listas), se usa tal cual
    if (ES_CALCULADO(instrumento) && entrada.trastes &&
        entrada.trastes.trim().split(/\s+/).length === INSTRUMENTOS[instrumento].afinacion.length) return posicionAbierta(entrada);
    return ES_BAJO(instrumento) ? posicionBajo(entrada) : ES_CALCULADO(instrumento) ? posicionCalculada(entrada, instrumento) : posicionAbierta(entrada);
}
// Las listas de acordes del bajo son las de la guitarra (los nombres), con su nota del bajo
// (mandolina, bouzuki, laúd: sus listas si las tienen; si no, las de guitarra con posiciones calculadas)
// (ukelele transpositor: los acordes de guitarra, con sus cuatro cuerdas agudas)
const listasDe = (juego, instrumento) => juego[ES_BAJO(instrumento) || instrumento === "ukelelet" || (ES_CALCULADO(instrumento) && !juego[instrumento]) ? "guitarra" : instrumento];

function nombreAbierto(entrada) {
    const acorde = leerCifrado(entrada.acorde);
    return {
        acorde,
        // titulo/tituloEn: nombre propio (p. ej., «La(3ªM)» en los power chords de dos notas)
        lat: entrada.titulo || escribirCifrado(acorde, "latino"),
        en: entrada.tituloEn || escribirCifrado(acorde, "ingles")
    };
}

/* -----------------------------------------------------
   Formas de cejilla (Acordes con cejilla II, «Mueve esas cejillas»)
   ----------------------------------------------------- */
// Las dos formas «móviles» de cada instrumento: el acorde abierto que se sube con la cejilla
const FORMAS_CEJILLA = {
    guitarra: [
        { nombre: "Mi", en: "E", raiz: 4,
          mayor: { trastes: "0 2 2 1 0 0", dedos: "- 2 3 1 - -" },
          menor: { trastes: "0 2 2 0 0 0", dedos: "- 2 3 - - -" } },
        { nombre: "La", en: "A", raiz: 9,
          mayor: { trastes: "x 0 2 2 2 0", dedos: "- - 1 2 3 -" },
          menor: { trastes: "x 0 2 2 1 0", dedos: "- - 2 3 1 -" } }
    ],
    guitarlele: [
        { nombre: "La", en: "A", raiz: 9,
          mayor: { trastes: "0 2 2 1 0 0", dedos: "- 2 3 1 - -" },
          menor: { trastes: "0 2 2 0 0 0", dedos: "- 2 3 - - -" } },
        { nombre: "Re", en: "D", raiz: 2,
          mayor: { trastes: "x 0 2 2 2 0", dedos: "- - 1 2 3 -" },
          menor: { trastes: "x 0 2 2 1 0", dedos: "- - 2 3 1 -" } }
    ],
    ukelele: [
        { nombre: "La", en: "A", raiz: 9,
          mayor: { trastes: "2 1 0 0", dedos: "2 1 - -" },
          menor: { trastes: "2 0 0 0", dedos: "2 - - -" } },
        { nombre: "Sol", en: "G", raiz: 7,
          mayor: { trastes: "0 2 3 2", dedos: "- 1 3 2" },
          menor: { trastes: "0 2 3 1", dedos: "- 2 3 1" } }
    ],
    // Mando/bouzuki: Re (tónica en la 3ª) y Sol (tónica en la 4ª), con cejilla donde estaban las cuerdas al aire
    mandolina: [
        { nombre: "Re", en: "D", raiz: 2,
          mayor: { trastes: "2 0 0 2", dedos: "1 - - 2" },
          menor: { trastes: "2 0 0 1", dedos: "2 - - 1" } },
        { nombre: "Sol", en: "G", raiz: 7,
          mayor: { trastes: "0 0 2 3", dedos: "- - 1 2" },
          menor: { trastes: "0 0 1 3", dedos: "- - 1 3" } }
    ],
    bouzuki: [
        { nombre: "Re", en: "D", raiz: 2,
          mayor: { trastes: "2 0 0 4", dedos: "1 - - 3" },
          menor: { trastes: "2 0 0 3", dedos: "1 - - 2" } },
        { nombre: "Sol", en: "G", raiz: 7,
          mayor: { trastes: "0 0 2 0", dedos: "- - 1 -" },
          menor: { trastes: "0 0 1 0", dedos: "- - 1 -" } }
    ],
    // Laúd: formas móviles sin cuerdas al aire (como un Lam y un Mim de guitarra): se suben sin cejilla.
    // movil: true → al subir n trastes no se añade cejilla. cuerda / traste: dónde está la tónica en la forma base.
    laud: [
        { nombre: "Re", en: "D", raiz: 2, movil: true, cuerda: 5, traste: 1,
          mayor: { trastes: "x 1 3 3 2 x", dedos: "- 1 3 4 2 -" },
          menor: { trastes: "x 1 3 3 1 x", dedos: "- 1 3 4 1 -", cejilla: "1: 5-2" } },
        { nombre: "Sol", en: "G", raiz: 7, movil: true, cuerda: 4, traste: 1,
          mayor: { trastes: "x x 1 3 3 2", dedos: "- - 1 3 4 2" },
          menor: { trastes: "x x 1 3 3 1", dedos: "- - 1 3 4 1", cejilla: "1: 4-1" } }
    ]
};

// Sube la forma abierta n trastes: lo que estaba al aire lo pisa la cejilla (dedo 1)
// Ukelele transpositor: las formas de la guitarra, con sus cuatro cuerdas agudas
FORMAS_CEJILLA.ukelelet = FORMAS_CEJILLA.guitarra.map(f => {
    const cuatro = x => ({ trastes: x.trastes.split(" ").slice(2).join(" "), dedos: x.dedos.split(" ").slice(2).join(" ") });
    return { ...f, mayor: cuatro(f.mayor), menor: cuatro(f.menor) };
});

// La cejilla va de la primera a la última cuerda que estaba al aire (si solo había una, hasta la 1ª).
// Las formas sin cuerdas al aire (las móviles del laúd) solo se suben: mismos dedos, sin cejilla nueva.
function conCejilla(forma, n) {
    const pos = posicionAbierta(forma);
    if (n === 0) return pos;
    const trastes = pos.trastes.map(t => t < 0 ? -1 : t + n);
    const alAire = pos.trastes.map((t, c) => t === 0 ? c : -1).filter(c => c >= 0);
    if (!alAire.length) {
        const res = { trastes, dedos: pos.dedos.slice() };
        if (pos.cejilla) res.cejilla = { ...pos.cejilla, traste: pos.cejilla.traste + n };
        return res;
    }
    const desde = alAire[0], hasta = alAire.length > 1 ? alAire[alAire.length - 1] : pos.trastes.length - 1;
    return {
        trastes,
        dedos: pos.trastes.map((t, c) => t < 0 ? 0 : (t === 0 ? 1 : pos.dedos[c] + 1)),
        cejilla: { traste: n, desde, hasta }
    };
}


// Los acordes mayores y menores que NO tienen versión abierta, tocados con cejilla:
// para cada uno, la forma con la cejilla más baja
const NOTAS_EN = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
function cejillasMovidas(instrumento) {
    const formas = FORMAS_CEJILLA[instrumento] || FORMAS_CEJILLA.guitarra;
    const abiertos = ACORDES_ABIERTOS[instrumento] || ACORDES_ABIERTOS.guitarra;
    const yaAbiertos = new Set([...abiertos.mayores, ...abiertos.menores].map(e => {
        const a = leerCifrado(e.acorde);
        return a.raiz + a.tipo;
    }));
    const lista = [];
    ["", "m"].forEach(tipo => NOTAS_EN.forEach((nota, pc) => {
        if (yaAbiertos.has(pc + tipo)) return;
        const opciones = formas
            .map(f => ({ f, n: (pc - f.raiz + 12) % 12 }))
            .filter(o => o.n > 0)
            .sort((x, y) => x.n - y.n);
        const { f, n } = opciones[0];
        lista.push({ acorde: nota + tipo, nota: `${f.nombre}${tipo}cej${n}`, posicion: conCejilla(tipo ? f.menor : f.mayor, n) });
    }));
    return lista;
}

/* -----------------------------------------------------
   Grupos de acordes para las herramientas de Practica
   (cambios.js y rasgueos.js): abiertos, con cejilla y de séptima.
   ----------------------------------------------------- */
const GRUPOS_PRACTICA = [
    { id: "abiertos", nombre: "Abiertos", juego: () => ACORDES_ABIERTOS, grupos: ["mayores", "menores"] },
    { id: "cejilla", nombre: "Con cejilla", juego: () => typeof JUEGOS_ACORDES !== "undefined" && JUEGOS_ACORDES.cejilla1, grupos: ["mayores", "menores"] },
    { id: "septima", nombre: "Séptimas", juego: () => typeof JUEGOS_ACORDES !== "undefined" && JUEGOS_ACORDES.dominante1, grupos: ["septima"] },
    { id: "menores7", nombre: "Menores de 7ª", juego: () => typeof JUEGOS_ACORDES !== "undefined" && JUEGOS_ACORDES.menores7, grupos: ["menores7"] },
    { id: "movidas", nombre: "Cejillas movidas", grupos: ["todos"],
      juego: () => ({ guitarra: { todos: cejillasMovidas("guitarra") }, guitarlele: { todos: cejillasMovidas("guitarlele") }, ukelele: { todos: cejillasMovidas("ukelele") } }) },
    // Segunda mitad de Guitarra Rítmica I (datos/acordes-toca-2.js)
    { id: "power", nombre: "Power chords", grupos: ["todos"], juego: () => juntarJuegos([["power1", "quintas"], ["power2", "intervalos"]]) },
    { id: "sus", nombre: "Sus y add", grupos: ["sus2", "sus4", "7sus4", "7sus2"], juego: () => juntarJuegos([["sus", "sus2"], ["sus", "sus4"], ["domsus", "7sus4"], ["domsus", "7sus2"]], true) },
    { id: "bajo", nombre: "Con bajo", grupos: ["todos"], juego: () => juntarJuegos([["bajo", "inv1"], ["bajo", "inv2"], ["bajo", "inv3"], ["bajo", "alterado"]]) },
    { id: "maj7", nombre: "Séptima mayor", grupos: ["maj7", "mmaj7"], juego: () => typeof JUEGOS_ACORDES !== "undefined" && JUEGOS_ACORDES.maj7 }
];

// Junta varios grupos de JUEGOS_ACORDES en uno: [[juego, grupo], ...]
// (separados = true: conserva cada grupo con su nombre)
function juntarJuegos(pares, separados = false) {
    if (typeof JUEGOS_ACORDES === "undefined" || !pares.every(([j]) => JUEGOS_ACORDES[j])) return null;
    const res = {};
    ["guitarra", "guitarlele", "ukelele"].forEach(inst => {
        res[inst] = {};
        pares.forEach(([j, g]) => {
            const lista = (JUEGOS_ACORDES[j][inst] || {})[g] || [];
            const clave = separados ? g : "todos";
            res[inst][clave] = (res[inst][clave] || []).concat(lista);
        });
    });
    return res;
}

// Los acordes de los grupos elegidos, separados por grupo y sin repetir nombre entre grupos
// (se queda la primera posición de cada uno): [{ id, nombre, lista }]
function acordesPorGrupo(instrumento, ids = ["abiertos"]) {
    const vistos = new Set();
    return GRUPOS_PRACTICA.filter(g => ids.includes(g.id)).map(g => {
        const juego = g.juego();
        const lista = [];
        if (juego) {
            const deInstrumento = listasDe(juego, instrumento) || {};
            g.grupos.forEach(nombre => (deInstrumento[nombre] || []).forEach(e => {
                if (vistos.has(e.acorde)) return;
                vistos.add(e.acorde);
                lista.push(e);
            }));
        }
        return { id: g.id, nombre: g.nombre, lista };
    }).filter(g => g.lista.length);
}

// Los mismos, en una sola lista
function acordesPractica(instrumento, ids = ["abiertos"]) {
    return acordesPorGrupo(instrumento, ids).flatMap(g => g.lista);
}

// ¿Tiene este grupo acordes para el instrumento?
function grupoConAcordes(g, instrumento) {
    const juego = g.juego();
    const listas = juego && listasDe(juego, instrumento);
    if (!listas) return false;
    return g.grupos.some(n => (listas[n] || []).length);
}

// Botones para activar y desactivar grupos (siempre queda al menos uno).
// Solo salen los grupos que tienen acordes para el instrumento elegido, y se rehacen al cambiarlo.
function botonesGruposPractica(contenedor, activos, alCambiar) {
    const inst = typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    const disponibles = GRUPOS_PRACTICA.filter(g => grupoConAcordes(g, inst));
    const validos = activos.filter(id => disponibles.some(g => g.id === id));
    if (validos.length !== activos.length) activos.splice(0, activos.length, ...(validos.length ? validos : ["abiertos"]));
    if (!contenedor.dataset.escucha) {
        contenedor.dataset.escucha = "1";
        document.addEventListener("preferencia", e => {
            if (e.detail.nombre !== "instrumento") return;
            const antes = activos.join();
            botonesGruposPractica(contenedor, activos, alCambiar);
            if (activos.join() !== antes) alCambiar(activos);
        });
    }
    contenedor.replaceChildren();
    disponibles.forEach(g => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = g.nombre;
        b.setAttribute("aria-pressed", activos.includes(g.id));
        b.classList.toggle("activo", activos.includes(g.id));
        b.addEventListener("click", () => {
            const nuevos = activos.includes(g.id) ? activos.filter(x => x !== g.id) : [...activos, g.id];
            if (!nuevos.length) return;
            activos.splice(0, activos.length, ...GRUPOS_PRACTICA.map(x => x.id).filter(x => nuevos.includes(x)));
            botonesGruposPractica(contenedor, activos, alCambiar);
            alCambiar(activos);
        });
        contenedor.appendChild(b);
    });
}

(function () {
    function instrumentoActual() {
        return typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    }

    function pintar(caja) {
        const instrumento = instrumentoActual();
        const grupo = caja.dataset.grupo;
        const juego = caja.dataset.juego && typeof JUEGOS_ACORDES === "object"
            ? JUEGOS_ACORDES[caja.dataset.juego] : ACORDES_ABIERTOS;
        const lista = (listasDe(juego, instrumento) || juego.guitarra)[grupo] || [];
        if (ES_BAJO(instrumento)) { pintarBajo(caja, lista); return; }
        const interruptor = document.querySelector(`.ver-intervalos[data-grupo="${grupo}"]`);
        const modo = interruptor && interruptor.checked ? "intervalos" : "dedos";
        const raizFotos = (typeof RAIZ_SITIO === "string" ? RAIZ_SITIO : "../") + "img/fotos/";
        caja.replaceChildren();
        const calculado = ES_CALCULADO(instrumento) && !juego[instrumento];
        const vistos = new Set();

        lista.forEach(entrada => {
            const pos = posicionPara(entrada, instrumento);
            const nombre = nombreAbierto(entrada);
            if (calculado) {                       // una sola vez cada acorde (en guitarra hay versiones)
                if (vistos.has(nombre.lat)) return;
                vistos.add(nombre.lat);
            }
            if (instrumento === "ukelelet") {       // versiones de guitarra que en 4 cuerdas quedan iguales: una vez
                const k = nombre.lat + ":" + pos.trastes.join(",");
                if (vistos.has(k)) return;
                vistos.add(k);
            }
            const tarjeta = document.createElement("figure");
            tarjeta.className = "acorde-abierto";

            const titulo = document.createElement("figcaption");
            const enDiccionario = (typeof RAIZ_SITIO === "string" ? RAIZ_SITIO : "../") + "acordes.html#" +
                encodeURIComponent(escribirCifrado(nombre.acorde, "latino"));
            titulo.innerHTML = `<b>${nombre.lat}</b> <span class="en">(${nombre.en})</span>`
                + (entrada.nota ? `<small>${entrada.nota}</small>` : "")
                + `<a class="ir-diccionario" href="${enDiccionario}" title="Más posiciones en el diccionario" aria-label="Ver ${nombre.lat} en el diccionario">📕</a>`;
            tarjeta.appendChild(titulo);

            const cuerpo = document.createElement("div");
            cuerpo.className = "cuerpo-acorde";

            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "diagrama-sonoro";
            boton.title = "Pulsa para oírlo";
            boton.setAttribute("aria-label", `Oír ${nombre.lat}`);
            boton.appendChild(dibujarDiagrama(pos, {
                instrumento, raiz: nombre.acorde.raiz, tipo: nombre.acorde.tipo, modo
            }));
            boton.addEventListener("click", () => tocarPosicion(pos, instrumento));
            cuerpo.appendChild(boton);

            if (calculado) {
                // sin fotos: las de las listas son de guitarra
            } else if (entrada.foto && instrumento !== "ukelelet") {
                // (el ukelele transpositor usa las listas de guitarra, pero no sus fotos)
                const img = document.createElement("img");
                img.src = raizFotos + entrada.foto;
                img.alt = `Foto de una mano tocando ${nombre.lat}`;
                img.width = 480;
                img.height = 360;
                img.loading = "lazy";
                cuerpo.appendChild(img);
            } else {
                const hueco = document.createElement("div");
                hueco.className = "foto-pendiente";
                hueco.innerHTML = "📷<br>Foto pendiente";
                cuerpo.appendChild(hueco);
            }
            tarjeta.appendChild(cuerpo);
            caja.appendChild(tarjeta);
        });
        if (calculado && (!caja.previousElementSibling || !caja.previousElementSibling.classList.contains("aviso-bajo"))) {
            const aviso = document.createElement("p");
            aviso.className = "aviso-bajo";
            aviso.innerHTML = `<b>${INSTRUMENTOS[instrumento].nombre}:</b> estas posiciones las calcula el motor para tu instrumento. ` +
                "Las explicaciones de la página (cuerdas, cejillas…) están pensadas para la guitarra.";
            caja.before(aviso);
        }
    }

    // En el bajo: cada acorde con su nota del bajo (dónde está y cómo suena)
    function pintarBajo(caja, lista) {
        caja.replaceChildren();
        const vistos = new Set();
        lista.forEach(entrada => {
            const nombre = nombreAbierto(entrada);
            if (vistos.has(nombre.lat)) return;          // una sola vez cada acorde
            vistos.add(nombre.lat);
            const pos = posicionBajo(entrada);
            const nota = nombreNotaDelBajo(entrada);
            const tarjeta = document.createElement("figure");
            tarjeta.className = "acorde-abierto acorde-bajo";
            tarjeta.innerHTML = `<figcaption><b>${nombre.lat}</b> <span class="en">(${nombre.en})</span></figcaption>`;
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "diagrama-sonoro";
            boton.title = "Pulsa para oírlo";
            boton.setAttribute("aria-label", `Oír ${nota} en el bajo`);
            boton.appendChild(dibujarDiagrama(pos, { instrumento: "bajo", raiz: notaDelBajo(entrada), tipo: "", modo: "dedos", desdeCejuela: true, sinMudas: true }));
            boton.addEventListener("click", () => tocarPosicion(pos, "bajo"));
            const texto = document.createElement("p");
            texto.className = "nota-bajo";
            texto.innerHTML = `Nota del bajo: <b>${nota}</b><br><small>${pos.cuerda}ª cuerda, ${pos.traste ? "traste " + pos.traste : "al aire"}</small>`;
            const cuerpo = document.createElement("div");
            cuerpo.className = "cuerpo-acorde";
            cuerpo.append(boton, texto);
            tarjeta.appendChild(cuerpo);
            caja.appendChild(tarjeta);
        });
        if (!caja.previousElementSibling || !caja.previousElementSibling.classList.contains("aviso-bajo")) {
            const aviso = document.createElement("p");
            aviso.className = "aviso-bajo";
            aviso.innerHTML = "🎸 <b>Modo bajo:</b> el bajo no toca acordes, sino su nota del bajo. Aquí tienes dónde está la de cada uno (la tónica, o la que va tras la barra).";
            caja.before(aviso);
        }
    }
    document.addEventListener("preferencia", e => {
        if (e.detail.nombre === "instrumento") document.querySelectorAll(".aviso-bajo:not(.aviso-pagina)").forEach(x => x.remove());   // se vuelve a poner al repintar
    });

    /* Progresión que suena: <div class="progresion" data-guitarra="C Am Dm G"
       data-guitarlele="F Dm Gm C" data-ukelele="C Am Dm G"></div>
       Busca cada acorde en los abiertos y en los grupos de práctica (primera posición). */
    function buscarAcorde(instrumento, cifrado) {
        const fuentes = [ACORDES_ABIERTOS];
        if (typeof JUEGOS_ACORDES === "object") fuentes.push(...Object.values(JUEGOS_ACORDES));
        for (const f of fuentes) {
            const grupos = listasDe(f, instrumento) || {};
            for (const lista of Object.values(grupos)) {
                const e = lista.find(x => x.acorde === cifrado);
                if (e) return e;
            }
        }
        return null;
    }

    function pintarProgresion(caja) {
        const instrumento = instrumentoActual();
        const cifrados = (caja.dataset[instrumento] || caja.dataset.guitarra || "").split(/\s+/).filter(Boolean);
        const entradas = cifrados.map(c => buscarAcorde(instrumento, c)).filter(Boolean);
        caja.replaceChildren();
        const play = document.createElement("button");
        play.type = "button";
        play.className = "progresion-play";
        play.textContent = "▶";
        play.setAttribute("aria-label", "Escuchar la progresión");
        caja.appendChild(play);
        const fila = document.createElement("div");
        fila.className = "progresion-acordes";
        const tarjetas = entradas.map(e => {
            const pos = posicionPara(e, instrumento);
            const nombre = nombreAbierto(e);
            const t = document.createElement("button");
            t.type = "button";
            t.className = "progresion-acorde";
            t.innerHTML = `<b>${nombre.lat}</b>`;
            t.appendChild(dibujarDiagrama(pos, { instrumento, raiz: ES_BAJO(instrumento) ? notaDelBajo(e) : nombre.acorde.raiz, tipo: ES_BAJO(instrumento) ? "" : nombre.acorde.tipo, modo: "dedos", desdeCejuela: ES_BAJO(instrumento), sinMudas: ES_BAJO(instrumento) }));
            t.addEventListener("click", () => tocarPosicion(pos, instrumento));
            fila.appendChild(t);
            return { t, pos };
        });
        caja.appendChild(fila);
        let temporizadores = [];
        play.addEventListener("click", () => {
            temporizadores.forEach(clearTimeout);
            temporizadores = [];
            const golpe = 650;   // dos golpes por acorde
            tarjetas.forEach(({ t, pos }, i) => {
                [0, 1].forEach(k => temporizadores.push(setTimeout(() => {
                    tarjetas.forEach(x => x.t.classList.toggle("sonando", x.t === t));
                    tocarPosicion(pos, instrumento);
                }, (i * 2 + k) * golpe)));
            });
            temporizadores.push(setTimeout(() => tarjetas.forEach(x => x.t.classList.remove("sonando")), tarjetas.length * 2 * golpe + 300));
        });
    }

    function pintarTodo() {
        document.querySelectorAll(".juego-acordes").forEach(pintar);
        document.querySelectorAll(".progresion").forEach(pintarProgresion);
    }

    document.addEventListener("DOMContentLoaded", () => {
        pintarTodo();
        document.querySelectorAll(".ver-intervalos").forEach(x => x.addEventListener("change", pintarTodo));
    });
    document.addEventListener("preferencia", e => { if (e.detail.nombre === "instrumento") pintarTodo(); });
})();
