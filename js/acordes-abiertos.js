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

function nombreAbierto(entrada) {
    const acorde = leerCifrado(entrada.acorde);
    return {
        acorde,
        lat: escribirCifrado(acorde, "latino"),
        en: escribirCifrado(acorde, "ingles")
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
    ]
};

// Sube la forma abierta n trastes: lo que estaba al aire lo pisa la cejilla (dedo 1)
function conCejilla(forma, n) {
    const pos = posicionAbierta(forma);
    if (n === 0) return pos;
    const primera = pos.trastes.findIndex(t => t >= 0);
    return {
        trastes: pos.trastes.map(t => t < 0 ? -1 : t + n),
        dedos: pos.trastes.map((t, c) => t < 0 ? 0 : (t === 0 ? 1 : pos.dedos[c] + 1)),
        cejilla: { traste: n, desde: primera, hasta: pos.trastes.length - 1 }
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
    { id: "movidas", nombre: "Cejillas movidas", grupos: ["todos"],
      juego: () => ({ guitarra: { todos: cejillasMovidas("guitarra") }, guitarlele: { todos: cejillasMovidas("guitarlele") }, ukelele: { todos: cejillasMovidas("ukelele") } }) }
];

// Los acordes de los grupos elegidos, sin repetir nombre (se queda la primera posición de cada uno)
function acordesPractica(instrumento, ids = ["abiertos"]) {
    const vistos = new Set();
    const lista = [];
    GRUPOS_PRACTICA.filter(g => ids.includes(g.id)).forEach(g => {
        const juego = g.juego();
        if (!juego) return;
        const deInstrumento = juego[instrumento] || juego.guitarra;
        g.grupos.forEach(nombre => (deInstrumento[nombre] || []).forEach(e => {
            if (vistos.has(e.acorde)) return;
            vistos.add(e.acorde);
            lista.push(e);
        }));
    });
    return lista;
}

// Botones para activar y desactivar grupos (siempre queda al menos uno)
function botonesGruposPractica(contenedor, activos, alCambiar) {
    contenedor.replaceChildren();
    GRUPOS_PRACTICA.filter(g => g.juego()).forEach(g => {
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
        const lista = (juego[instrumento] || juego.guitarra)[grupo] || [];
        const interruptor = document.querySelector(`.ver-intervalos[data-grupo="${grupo}"]`);
        const modo = interruptor && interruptor.checked ? "intervalos" : "dedos";
        const raizFotos = (typeof RAIZ_SITIO === "string" ? RAIZ_SITIO : "../") + "img/fotos/";
        caja.replaceChildren();

        lista.forEach(entrada => {
            const pos = posicionAbierta(entrada);
            const nombre = nombreAbierto(entrada);
            const tarjeta = document.createElement("figure");
            tarjeta.className = "acorde-abierto";

            const titulo = document.createElement("figcaption");
            titulo.innerHTML = `<b>${nombre.lat}</b> <span class="en">(${nombre.en})</span>`
                + (entrada.nota ? `<small>${entrada.nota}</small>` : "");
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

            if (entrada.foto) {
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
    }

    function pintarTodo() {
        document.querySelectorAll(".juego-acordes").forEach(pintar);
    }

    document.addEventListener("DOMContentLoaded", () => {
        pintarTodo();
        document.querySelectorAll(".ver-intervalos").forEach(x => x.addEventListener("change", pintarTodo));
    });
    document.addEventListener("preferencia", e => { if (e.detail.nombre === "instrumento") pintarTodo(); });
})();
