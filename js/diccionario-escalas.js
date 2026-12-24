/* =====================================================
   diccionario-escalas.js
   Diccionario de escalas (escalas.html): las escalas de
   datos/escalas.js en cualquier tónica, con sus notas, sus
   modos, los acordes que encajan, el mapa del mástil y formas
   para tocarlas (con el motor de los arpegios).
   Requiere motor-acordes.js, diagrama.js, sonido.js,
   arpegios.js y datos/escalas.js.
   ===================================================== */

/* -----------------------------------------------------
   Datos
   ----------------------------------------------------- */
const GRADO_SEMITONOS = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12, 9: 14, 11: 17, 13: 21 };
const LETRAS_E = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
const PC_LETRA_E = [0, 2, 4, 5, 7, 9, 11];
const normal = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
const slug = t => normal(t).replace(/[^a-z0-9#]+/g, "-").replace(/#/g, "s").replace(/^-|-$/g, "");

function semitonosDe(iv) {
    const m = /^([#b]*)(\d+)$/.exec(iv.trim());
    if (!m) return null;
    return GRADO_SEMITONOS[Number(m[2])] + (m[1].match(/#/g) || []).length - (m[1].match(/b/g) || []).length;
}

const LISTA_ESCALAS = ESCALAS.map(e => {
    const ivs = e.intervalos.trim().split(/\s+/);
    return {
        ...e, ivs, semis: ivs.map(semitonosDe), id: slug(e.nombre),
        busqueda: [e.nombre, e.ingles, ...(e.otros || "").split(",")].map(x => normal(x || "")).filter(Boolean)
    };
});
// ids únicos (por si dos escalas se llaman igual en grupos distintos)
{
    const vistos = {};
    LISTA_ESCALAS.forEach(e => { if (vistos[e.id]) e.id += "-" + slug(e.grupo); vistos[e.id] = true; });
}
const POR_NOMBRE = Object.fromEntries(LISTA_ESCALAS.map(e => [e.nombre, e]));

/* Niveles: básico, medio (los siete complejos con todos sus modos) y completo */
const NIVELES_ESCALAS = [["basico", "Básicas"], ["medio", "Complejos"], ["completo", "Todas"]];
const BASICAS = ["Mayor", "Pentatónica mayor", "Menor armónica", "Menor melódica"];
const FAMILIAS_BASICAS = ["Mayor", "Pentatónica mayor"];
const COMPLEJOS = ["Mayor", "Pentatónica mayor", "Menor armónica", "Menor melódica", "Mixta", "Napolitana menor", "Napolitana mayor"];
function nivelDeEscala(e) {
    if (BASICAS.includes(e.nombre) || FAMILIAS_BASICAS.includes(e.de)) return 0;
    if (COMPLEJOS.includes(e.nombre) || COMPLEJOS.includes(e.de)) return 1;
    return 2;
}
let nivelEscalas = (() => { try { return localStorage.getItem("teoria-escalas-nivel") || "basico"; } catch (e) { return "basico"; } })();
const nivelNum = () => NIVELES_ESCALAS.findIndex(n => n[0] === nivelEscalas);
const enNivel = e => nivelDeEscala(e) <= nivelNum();
const POR_ID = Object.fromEntries(LISTA_ESCALAS.map(e => [e.id, e]));

// Escribe una nota con la letra que le toca por su grado (la b3 de Re es Fa, la #4 de Do es Fa#)
function deletrearGrado(raizNombre, raizPc, iv) {
    const sem = semitonosDe(iv);
    const grado = Number(iv.replace(/[#b]/g, ""));
    const letraRaiz = LETRAS_E.findIndex(l => raizNombre.startsWith(l));
    const pc = ((raizPc + sem) % 12 + 12) % 12;
    if (letraRaiz < 0) return nombreNota(pc);
    const letra = (letraRaiz + ((grado - 1) % 7)) % 7;
    let dif = ((pc - PC_LETRA_E[letra]) % 12 + 12) % 12;
    if (dif > 6) dif -= 12;
    if (Math.abs(dif) > 2) return nombreNota(pc);
    return LETRAS_E[letra] + (dif > 0 ? "#".repeat(dif) : "b".repeat(-dif));
}

const pcMod = x => ((x % 12) + 12) % 12;
const tonicaNombre = (pc, bemol) => nombreNota(pc, "latino", bemol ?? PREFIERE_BEMOL[pc]);

// La escala madre y su tónica (Re dórica = modo 2 de Do mayor)
function madreDe(escala, raiz) {
    const madre = escala.modo && escala.de ? POR_NOMBRE[escala.de] : null;
    if (!madre || !madre.semis[escala.modo - 1] && escala.modo !== 1) return null;
    return { escala: madre, raiz: pcMod(raiz - madre.semis[escala.modo - 1]) };
}

// Los modos de una familia, con la tónica que comparte las mismas notas
function familiaDe(escala, raiz) {
    const m = madreDe(escala, raiz);
    const madre = m ? m.escala : escala;
    const raizMadre = m ? m.raiz : raiz;
    const hijos = LISTA_ESCALAS.filter(e => e.de === madre.nombre && e.modo);
    if (!hijos.length) return [];
    return [{ escala: madre, modo: 1, raiz: raizMadre },
        ...hijos.sort((a, b) => a.modo - b.modo).map(h => ({ escala: h, modo: h.modo, raiz: pcMod(raizMadre + (madre.semis[h.modo - 1] || 0)) }))];
}

/* -----------------------------------------------------
   Controles
   ----------------------------------------------------- */
let escalaActual = LISTA_ESCALAS[0];
let raizActual = 0;
let bemolActual = null;
let notasSonido = [];

function crearControles() {
    const raices = document.getElementById("selector-raiz");
    for (let pc = 0; pc < 12; pc++) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.pc = pc;
        const lat = nombreNota(pc, "latino", false), latB = nombreNota(pc, "latino", true);
        b.innerHTML = lat === latB ? lat : `${lat}<span class="alt">${latB}</span>`;
        b.addEventListener("click", () => mostrar(escalaActual, pc, null));
        raices.appendChild(b);
    }
    const sel = document.getElementById("selector-tipo");
    sel.addEventListener("change", () => mostrar(POR_ID[sel.value], raizActual, bemolActual));
    // «Avanzado»: qué escalas salen en el desplegable
    const fila = document.querySelector(".fila-tipo");
    const avanzado = document.createElement("button");
    avanzado.type = "button";
    avanzado.className = "btn-avanzado";
    avanzado.textContent = "Avanzado";
    avanzado.setAttribute("aria-expanded", "false");
    const niveles = document.createElement("div");
    niveles.className = "niveles-escalas botones-mapa";
    niveles.hidden = true;
    niveles.innerHTML = "<span>Escalas:</span>";
    NIVELES_ESCALAS.forEach(([v, t]) => {
        const b = document.createElement("button");
        b.type = "button"; b.dataset.nivel = v; b.textContent = t;
        b.title = { basico: "Mayor y sus modos, pentatónica mayor y sus modos, menor armónica y menor melódica",
            medio: "Los siete complejos: mayor, pentatónica mayor, menor armónica, menor melódica, mixta y las dos napolitanas, con todos sus modos",
            completo: "Las más de 400 escalas" }[v];
        b.addEventListener("click", () => {
            nivelEscalas = v;
            try { localStorage.setItem("teoria-escalas-nivel", v); } catch (e) { /* sin almacenamiento */ }
            rellenarSelector(); mostrar(escalaActual, raizActual, bemolActual, { desdeBuscador: true });
        });
        niveles.appendChild(b);
    });
    avanzado.addEventListener("click", () => {
        niveles.hidden = !niveles.hidden;
        avanzado.setAttribute("aria-expanded", String(!niveles.hidden));
    });
    fila.appendChild(avanzado);
    fila.insertAdjacentElement("afterend", niveles);
    rellenarSelector();
    const buscador = document.getElementById("buscador");
    buscador.addEventListener("input", () => buscar(buscador.value));
}

function rellenarSelector() {
    const sel = document.getElementById("selector-tipo");
    sel.replaceChildren();
    const lista = LISTA_ESCALAS.filter(e => enNivel(e) || e === escalaActual);
    [...new Set(lista.map(e => e.grupo))].forEach(g => {
        const og = document.createElement("optgroup");
        og.label = g;
        lista.filter(e => e.grupo === g).forEach(e => {
            const o = document.createElement("option");
            o.value = e.id;
            o.textContent = e.nombre + (e.ingles && normal(e.ingles) !== normal(e.nombre) ? ` · ${e.ingles}` : "");
            og.appendChild(o);
        });
        sel.appendChild(og);
    });
    sel.value = escalaActual.id;
    document.querySelectorAll(".niveles-escalas button").forEach(b => b.classList.toggle("activo", b.dataset.nivel === nivelEscalas));
    document.querySelector(".btn-avanzado")?.classList.toggle("activo", nivelEscalas !== "basico");
}

// «Re dórica», «D dorian», «kafi», «menor armónica»...
function buscar(texto) {
    const t = texto.trim();
    const otras = document.getElementById("otras-escalas");
    otras.replaceChildren();
    if (!t) return;
    let raiz = null, bemol = null, resto = t;
    const m = /^(Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b♯♭]?)(?:\s+|$)(.*)$/i.exec(t);
    if (m && (m[3] || !/^[a-g]$/i.test(t))) {
        const p = leerNota(m[1], m[2]);
        if (p !== null && p !== undefined) { raiz = p; bemol = /b|♭/.test(m[2]) ? true : (/#|♯/.test(m[2]) ? false : null); resto = m[3]; }
    }
    const q = normal(resto);
    if (!q) { if (raiz !== null) mostrar(escalaActual, raiz, bemol, { desdeBuscador: true }); return; }
    const puntua = e => e.busqueda.some(x => x === q) ? 3 : e.busqueda.some(x => x.startsWith(q)) ? 2 : e.busqueda.some(x => x.includes(q)) ? 1 : 0;
    const encontradas = LISTA_ESCALAS.map(e => [puntua(e) + (enNivel(e) ? 0.5 : 0), e]).filter(x => x[0] >= 1).sort((a, b) => b[0] - a[0]);
    if (!encontradas.length) { mensajeEscalas("No encuentro esa escala. Prueba con «Re dórica», «menor armónica», «blues», «dorian» o «kafi»."); return; }
    mostrar(encontradas[0][1], raiz ?? raizActual, raiz !== null ? bemol : bemolActual, { desdeBuscador: true });
    encontradas.slice(1, 9).forEach(([, e]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip-escala";
        b.textContent = e.nombre;
        b.title = e.grupo;
        b.addEventListener("click", () => mostrar(e, raizActual, bemolActual));
        otras.appendChild(b);
    });
    if (otras.children.length) otras.insertAdjacentHTML("afterbegin", "<span>También: </span>");
}

function mensajeEscalas(t) { document.getElementById("mensaje").textContent = t || ""; }

/* -----------------------------------------------------
   Mostrar una escala
   ----------------------------------------------------- */
function enlaceEscala(escala, raiz, texto) {
    const a = document.createElement("a");
    a.href = "#" + encodeURIComponent(tonicaNombre(raiz) + "-" + escala.id);
    a.textContent = texto;
    a.addEventListener("click", ev => { ev.preventDefault(); mostrar(escala, raiz, null); });
    return a;
}

// Acordes del Excel (escritos sobre Do) pasados a la tónica
function acordeEnTonica(texto, raiz) {
    const m = /^([A-G])([#b]?)(.*)$/.exec(texto);
    if (!m) return { texto, cifrado: null };
    const pc = pcMod(leerNota(m[1], m[2]) + raiz);
    const lat = nombreNota(pc, "latino"), en = nombreNota(pc, "ingles");
    // Notación del Excel → la del diccionario: m7/9 = m9, comas = barras, 7sus = 7sus4, aug7(x) = 7(#5/x)
    const sufijo = m[3].replace(/^M$/, "").replace(/^m7\/9$/, "m9").replace(/^7\/9$/, "9").replace(/,/g, "/")
        .replace(/^7sus\(/, "7sus4(").replace(/^º/, "dim").replace(/^aug7\(/, "7(#5/");
    const acorde = leerCifrado(en + sufijo);
    const vale = acorde && TIPOS[acorde.tipo] && (acorde.bajo === null || acorde.bajo === undefined);
    return { texto: lat + m[3], cifrado: vale ? escribirCifrado(acorde, "latino") : null };
}

function mostrar(escala, raiz, bemol, { desdeBuscador = false } = {}) {
    escalaActual = escala; raizActual = raiz; bemolActual = bemol;
    mensajeEscalas("");
    if (!desdeBuscador) document.getElementById("otras-escalas").replaceChildren();
    const instrumento = preferenciaActual("instrumento");
    const nivel = preferenciaActual("nivel");
    const modo = nivel === "aprendiz" ? "intervalos" : "dedos";
    const raizNombre = tonicaNombre(raiz, bemol);
    const titulo = `${raizNombre} ${escala.nombre.charAt(0).toLowerCase() + escala.nombre.slice(1)}`;

    document.querySelectorAll("#selector-raiz button").forEach(b => b.classList.toggle("activo", Number(b.dataset.pc) === raiz));
    const sel = document.getElementById("selector-tipo");
    sel.value = escala.id;
    if (sel.value !== escala.id) rellenarSelector();
    if (!enNivel(escala)) mensajeEscalas(`Esta escala es del nivel «${NIVELES_ESCALAS[nivelDeEscala(escala)][1]}» (botón Avanzado).`);
    if (!desdeBuscador) document.getElementById("buscador").value = titulo;
    history.replaceState(null, "", "#" + encodeURIComponent(raizNombre + "-" + escala.id));
    const campo = typeof MODO_CAMPO !== "undefined" && MODO_CAMPO;
    document.title = titulo + (campo ? " · Campos armónicos" : " · Diccionario de escalas");
    // Enlace a la misma escala en el otro diccionario (escalas ⇄ campos armónicos)
    const otro = document.getElementById("ir-otro-diccionario");
    if (otro) {
        otro.href = (campo ? "escalas.html#" : "campo-armonico.html#") + encodeURIComponent(raizNombre + "-" + escala.id);
        otro.textContent = campo ? "📘 Escala" : "📙 Campo armónico";
        otro.title = campo ? `${titulo} en el diccionario de escalas` : `Campo armónico de ${titulo}`;
    }

    // Resumen
    const notas = escala.ivs.map(iv => deletrearGrado(raizNombre, raiz, iv));
    document.getElementById("resumen").classList.remove("oculto");
    document.getElementById("resumen-nombre").innerHTML = `${titulo}` +
        (escala.ingles ? ` <span class="cifra-en">${nombreNota(raiz, "ingles", bemol ?? PREFIERE_BEMOL[raiz])} ${escala.ingles}</span>` : "");
    const desc = document.getElementById("resumen-descripcion");
    desc.replaceChildren(document.createTextNode(`${escala.grupo} · ${escala.ivs.length} notas`));
    const madre = madreDe(escala, raiz);
    if (madre) {
        desc.append(` · modo ${escala.modo} de `, enlaceEscala(madre.escala, madre.raiz, `${tonicaNombre(madre.raiz)} ${madre.escala.nombre.toLowerCase()}`));
    }
    if (escala.nota) desc.append(` · ${escala.nota}`);
    document.getElementById("resumen-formula").innerHTML = escala.ivs.map((iv, k) =>
        `<span class="nota-formula${k === 0 ? " raiz" : ""}"><b>${iv}</b>${notas[k]}</span>`).join("");
    const pasos = escala.semis.map((s, k) => (k + 1 < escala.semis.length ? escala.semis[k + 1] : 12) - s);
    document.getElementById("resumen-pasos").textContent = "Distancias en semitonos: " + pasos.join(" ");

    // Sonido: subir y bajar una octava, desde una tónica cómoda
    const base = 48 + raiz + (raiz > 7 ? -12 : 0) + (instrumento === "bajo" ? -12 : 0) + (instrumento === "ukelele" ? 12 : instrumento === "ukelelet" ? 7 : 0);
    const subida = [...escala.semis.map(s => base + s), base + 12];
    notasSonido = [...subida, ...subida.slice(0, -1).reverse()];

    const cont = document.getElementById("resultados");
    cont.replaceChildren();

    // Página del campo armónico: misma búsqueda, otro contenido (campo-armonico.js)
    if (campo) { pintarCampo(cont, escala, raiz, raizNombre, notas, base); return; }

    // Acordes que encajan y otros nombres
    const extra = document.createElement("div");
    extra.className = "escala-extra";
    if (escala.acordes) {
        const p = document.createElement("p");
        p.innerHTML = "<b>Acordes que encajan:</b> ";
        escala.acordes.split(/\s+/).forEach(a => {
            const { texto, cifrado } = acordeEnTonica(a, raiz);
            const el = document.createElement(cifrado ? "a" : "span");
            el.className = "chip-acorde";
            el.textContent = texto;
            if (cifrado) { el.href = "acordes.html#" + encodeURIComponent(cifrado); el.title = "Ver " + cifrado + " en el diccionario de acordes"; }
            p.appendChild(el);
        });
        extra.appendChild(p);
    }
    if (escala.otros) {
        const d = document.createElement("details");
        d.className = "otros-nombres";
        d.innerHTML = `<summary>Otros nombres</summary><p>${escala.otros}</p>`;
        extra.appendChild(d);
    }
    if (extra.children.length) cont.appendChild(extra);

    // Modos de la familia (las mismas notas, empezando en otra)
    const familia = familiaDe(escala, raiz).filter(f => enNivel(f.escala) || f.escala === escala);
    if (familia.length > 1) {
        const g = grupoEscala("Modos de la familia",
            `Las mismas notas, empezando en cada una: son los modos de ${tonicaNombre(familia[0].raiz)} ${familia[0].escala.nombre.toLowerCase()}.`);
        const fila = document.createElement("div");
        fila.className = "familia-modos";
        familia.forEach(f => {
            const a = enlaceEscala(f.escala, f.raiz, "");
            a.className = "chip-modo" + (f.escala === escala ? " actual" : "");
            a.innerHTML = `<small>${ROMANOS[f.modo] || f.modo}</small> ${tonicaNombre(f.raiz)} ${f.escala.nombre.toLowerCase()}`;
            fila.appendChild(a);
        });
        g.appendChild(fila);
        cont.appendChild(g);
    }

    // Comparar con otra escala (misma tónica)
    cont.appendChild(seccionComparar(escala, raiz, raizNombre, notas, instrumento, modo));

    // El mástil y las formas (motor de los arpegios)
    const comoAcorde = {
        raiz, intervalos: escala.semis, bemol,
        etiquetaIntervalo: s => { const k = escala.semis.findIndex(x => pcMod(x) === pcMod(s)); return k >= 0 ? escala.ivs[k] : ""; },
        etiquetaNota: pc => { const k = escala.semis.findIndex(x => pcMod(x + raiz) === pc); return k >= 0 ? notas[k] : nombreNota(pc); }
    };
    const g1 = grupoEscala("La escala en el mástil", "Hasta el traste 12. Pulsa una nota para oírla.");
    const botones = document.createElement("div");
    botones.className = "botones-mapa";
    const caja = document.createElement("div");
    caja.className = "caja-mapa-arpegio";
    let todas = true;
    const opciones = [[true, "Todas las notas"], [false, "Solo la tónica"]];
    const pintarMapa = () => {
        caja.replaceChildren(mapaMastil(comoAcorde, instrumento, { todas, modo }));
        botones.querySelectorAll("button").forEach((b, k) => b.classList.toggle("activo", opciones[k][0] === todas));
    };
    opciones.forEach(([v, t]) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = t;
        b.addEventListener("click", () => { todas = v; pintarMapa(); });
        botones.appendChild(b);
    });
    g1.append(botones, caja);
    pintarMapa();
    cont.appendChild(g1);

    // Formas de 3 notas por cuerda (2 en las pentatónicas)
    const tres = seccionNotasPorCuerda(escala, raiz, instrumento, modo, comoAcorde.etiquetaIntervalo);
    if (tres) cont.appendChild(tres);

    const formas = formasArpegio(comoAcorde, instrumento);
    const porCuerda = new Map();
    formas.forEach(f => { if (!porCuerda.has(f.cuerda)) porCuerda.set(f.cuerda, []); porCuerda.get(f.cuerda).push(f); });
    // Posición fija: la mano se queda en un sitio; dentro, un desplegable por cuerda de la tónica
    const fija = grupoEscala("Posición fija", INSTRUMENTOS[instrumento].caja
        ? `La mano se queda en un sitio y se toca toda la escala sin desplazarse: una caja de ${INSTRUMENTOS[instrumento].caja} trastes ` +
          "desde la tónica y, en cada cuerda, los dedos 1, 2, 3 y 4 en orden (un dedo cada dos trastes, como en el violín)."
        : "La mano se queda en un sitio, un dedo por traste, y se toca toda la escala sin desplazarse. " +
          "Por la cuerda de la tónica y por el dedo que la pisa.");
    if (porCuerda.size) cont.appendChild(fija);
    porCuerda.forEach((lista, cuerda) => {
        const g = document.createElement("details");
        g.className = "subgrupo-inversion";
        g.open = true;
        g.innerHTML = `<summary><h4>Tónica en la ${cuerda}ª cuerda</h4></summary>`;
        const rej = document.createElement("div");
        rej.className = "rejilla-acordes";
        lista.forEach(f => {
            const tarjeta = document.createElement("figure");
            tarjeta.className = "tarjeta-acorde";
            tarjeta.appendChild(dibujarDiagramaNotas(f.notas, { instrumento, raiz, modo, etiquetaIntervalo: comoAcorde.etiquetaIntervalo }));
            const pie = document.createElement("figcaption");
            pie.innerHTML = `<span class="etiqueta-pos"><span class="linea1">${f.caja ? `Caja de ${INSTRUMENTOS[instrumento].caja} trastes` : `Dedo ${f.dedo}${f.alAire ? " · al aire" : ""}`}</span>` +
                `<span class="linea2">${f.traste === 0 ? "tónica al aire" : f.traste !== null ? "tónica en el traste " + f.traste : ""}</span></span>`;
            const btn = document.createElement("button");
            btn.className = "btn-escuchar pequeno";
            btn.textContent = "▶";
            btn.title = "Escuchar";
            btn.addEventListener("click", () => tocarNotas(f.notas.map(x => x.midi), 0.22));
            pie.appendChild(btn);
            tarjeta.appendChild(pie);
            rej.appendChild(tarjeta);
        });
        g.appendChild(rej);
        fija.appendChild(g);
    });
}

/* -----------------------------------------------------
   Formas de 3 notas por cuerda (2 si la escala tiene 5 notas)
   Una por cada nota de la escala en la cuerda más grave.
   ----------------------------------------------------- */
function dedosTresNotas(frets) {
    // 3 notas: 1 en la primera; 4 en la última si abarca 4 o 5 trastes; la del medio, al lado de su vecina
    if (frets.length === 1) return ["1"];
    if (frets.length === 2) return ["1", frets[1] - frets[0] >= 3 ? "4" : String(frets[1] - frets[0] + 1)];
    const [a, b, c] = frets;
    const ultimo = c - a >= 3 ? 4 : 3;
    const medio = b - a === 1 ? 2 : (c - b === 1 ? ultimo - 1 : 2);
    return ["1", String(medio), String(ultimo)];
}

function seccionNotasPorCuerda(escala, raiz, instrumento, modo, etiquetaIntervalo) {
    // el ukelele es reentrante; en mando/bouzuki la caja de 7 trastes ya va a 4 notas por cuerda
    if (instrumento === "ukelele" || instrumento === "ukelelet" || INSTRUMENTOS[instrumento].caja || escala.semis.length < 5) return null;
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const porCuerda = escala.semis.length === 5 ? 2 : 3;
    const g = grupoEscala(`${porCuerda} notas por cuerda`,
        `Cada forma empieza en una nota de la escala en la ${afin.length}ª cuerda y sube tocando ${porCuerda} notas en cada cuerda. ` +
        "Sirven para tocar rápido y para recorrer el mástil en diagonal.");
    const rej = document.createElement("div");
    rej.className = "rejilla-acordes";
    escala.semis.forEach((s, k) => {
        let f = pcMod(raiz + s - afin[0]);
        if (f === 0) f = 12;
        const inicio = afin[0] + f;
        // las notas de la escala desde ahí hacia arriba
        const alturas = [];
        for (let o = 0; alturas.length < porCuerda * afin.length; o++)
            escala.semis.forEach(x => { const m = inicio - s + x + 12 * o; if (m >= inicio && !alturas.includes(m)) alturas.push(m); });
        alturas.sort((a, b) => a - b);
        const notas = [];
        for (let c = 0; c < afin.length; c++) {
            const grupo = alturas.slice(c * porCuerda, (c + 1) * porCuerda);
            const trastes = grupo.map(m => m - afin[c]);
            if (trastes.some(t => t < 0)) return;
            const dedos = dedosTresNotas(trastes);
            grupo.forEach((m, j) => notas.push({ c, t: trastes[j], midi: m, dedo: dedos[j] }));
        }
        const tarjeta = document.createElement("figure");
        tarjeta.className = "tarjeta-acorde";
        tarjeta.appendChild(dibujarDiagramaNotas(notas, { instrumento, raiz, modo, etiquetaIntervalo }));
        const pie = document.createElement("figcaption");
        pie.innerHTML = `<span class="etiqueta-pos"><span class="linea1">Forma ${k + 1}</span>` +
            `<span class="linea2">empieza en la ${escala.ivs[k]}, traste ${f}</span></span>`;
        const btn = document.createElement("button");
        btn.className = "btn-escuchar pequeno";
        btn.textContent = "▶";
        btn.title = "Escuchar";
        btn.addEventListener("click", () => tocarNotas(notas.map(x => x.midi), 0.16));
        pie.appendChild(btn);
        tarjeta.appendChild(pie);
        rej.appendChild(tarjeta);
    });
    g.appendChild(rej);
    return g;
}

/* -----------------------------------------------------
   Comparar dos escalas con la misma tónica
   ----------------------------------------------------- */
let escalaComparada = null, comparadaPara = null;   // la elección vale mientras no cambies de escala

function comparadaPorDefecto(escala) {
    const pref = { "Mayor": "Lidia", "Eólica": "Dórica", "Dórica": "Eólica", "Menor armónica": "Eólica", "Menor melódica": "Dórica",
        "Mixolidia": "Mayor", "Lidia": "Mayor", "Frigia": "Eólica", "Locria": "Frigia", "Pentatónica menor": "Blues", "Pentatónica mayor": "Mayor" };
    return POR_NOMBRE[pref[escala.nombre]] || (escala.nombre === "Mayor" ? POR_NOMBRE["Eólica"] : POR_NOMBRE["Mayor"]);
}

function seccionComparar(escala, raiz, raizNombre, notas, instrumento, modo) {
    if (comparadaPara !== escala || !escalaComparada || escalaComparada === escala) escalaComparada = comparadaPorDefecto(escala);
    comparadaPara = escala;
    const otra = escalaComparada;
    const g = grupoEscala("Comparar con otra escala", "Con la misma tónica: qué notas comparten y cuáles cambian.");
    g.open = false;
    const fila = document.createElement("div");
    fila.className = "fila-comparar";
    const sel = document.createElement("select");
    sel.setAttribute("aria-label", "Escala con la que comparar");
    const lista = LISTA_ESCALAS.filter(e => (enNivel(e) || e === otra) && e !== escala);
    [...new Set(lista.map(e => e.grupo))].forEach(gr => {
        const og = document.createElement("optgroup");
        og.label = gr;
        lista.filter(e => e.grupo === gr).forEach(e => { const o = document.createElement("option"); o.value = e.id; o.textContent = e.nombre; og.appendChild(o); });
        sel.appendChild(og);
    });
    sel.value = otra.id;
    sel.addEventListener("change", () => { escalaComparada = POR_ID[sel.value]; const nueva = seccionComparar(escala, raiz, raizNombre, notas, instrumento, modo); nueva.open = true; g.replaceWith(nueva); });
    fila.append(`${raizNombre} ${escala.nombre.toLowerCase()} frente a ${raizNombre} `, sel);
    g.appendChild(fila);

    const pcA = new Set(escala.semis.map(pcMod)), pcB = new Set(otra.semis.map(pcMod));
    const notasB = otra.ivs.map(iv => deletrearGrado(raizNombre, raiz, iv));
    const fila2 = (esc, nts, propio, ajeno) => esc.ivs.map((iv, k) =>
        `<span class="nota-formula${pcMod(esc.semis[k]) === 0 ? " raiz" : ""}${ajeno.has(pcMod(esc.semis[k])) ? "" : " " + propio}"><b>${iv}</b>${nts[k]}</span>`).join("");
    const tabla = document.createElement("div");
    tabla.className = "comparar-formulas";
    tabla.innerHTML = `<p><span class="etq">${escala.nombre}</span> ${fila2(escala, notas, "solo-a", pcB)}</p>` +
        `<p><span class="etq">${otra.nombre}</span> ${fila2(otra, notasB, "solo-b", pcA)}</p>` +
        `<p class="leyenda-comparar"><span class="muestra comun"></span> en las dos <span class="muestra solo-a"></span> solo en ${escala.nombre.toLowerCase()} <span class="muestra solo-b"></span> solo en ${otra.nombre.toLowerCase()}</p>`;
    g.appendChild(tabla);

    const caja = document.createElement("div");
    caja.className = "caja-mapa-arpegio";
    caja.appendChild(mapaComparado(escala, otra, raiz, notas, notasB, instrumento, modo));
    g.appendChild(caja);
    return g;
}

function mapaComparado(a, b, raiz, notasA, notasB, instrumento, modo) {
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const n = afin.length;
    const col = 40, c0 = 54, fila = 30, my = 30;
    const svg = svgEl("svg", { viewBox: `0 0 ${c0 + col * 12 + 24} ${my + fila * (n - 1) + 34}`, class: "mapa-arpegio mapa-comparado", role: "img" });
    for (let t = 0; t <= 12; t++) {
        const x = c0 + col * t;
        svg.appendChild(svgEl("line", { x1: x, x2: x, y1: my, y2: my + fila * (n - 1), class: t === 0 ? "cejuela-h" : "traste" }));
        if (t > 0) svg.appendChild(svgEl("text", { x: x - col / 2, y: my + fila * (n - 1) + 24, class: "num-traste" + ([3, 5, 7, 9, 12].includes(t) ? " marca" : "") }, t));
    }
    for (let k = 0; k < n; k++) {
        const y = my + fila * k;
        svg.appendChild(svgEl("line", { x1: c0, x2: c0 + col * 12, y1: y, y2: y, class: "cuerda" }));
        svg.appendChild(svgEl("text", { x: 2, y: y + 5, class: "nombre-cuerda" }, (k + 1) + "ª"));
    }
    const etiqueta = (esc, nts, pc) => { const k = esc.semis.findIndex(x => pcMod(x + raiz) === pc); return modo === "intervalos" ? esc.ivs[k] : nts[k]; };
    for (let c = 0; c < n; c++) {
        const y = my + fila * (n - 1 - c);
        for (let t = 0; t <= 12; t++) {
            const m = afin[c] + t, pc = pcMod(m), rel = pcMod(pc - raiz);
            const enA = a.semis.some(x => pcMod(x) === rel), enB = b.semis.some(x => pcMod(x) === rel);
            if (!enA && !enB) continue;
            const clase = enA && enB ? "comun" : enA ? "solo-a" : "solo-b";
            const x = t === 0 ? c0 - 16 : c0 + col * (t - 0.5);
            const g = svgEl("g", { class: "nota-mapa " + clase });
            g.appendChild(svgEl("circle", { cx: x, cy: y, r: t === 0 ? 11 : 13, class: "punto" + (rel === 0 ? " tonica-anillo" : "") }));
            const txt = enA ? etiqueta(a, notasA, pc) : etiqueta(b, notasB, pc);
            g.appendChild(svgEl("text", { x, y: y + 4, class: "etiqueta" + (txt.length > 2 ? " larga" : txt.length > 1 ? " media" : "") }, txt));
            g.addEventListener("click", () => tocarNotas([m]));
            svg.appendChild(g);
        }
    }
    return svg;
}

const ROMANOS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function grupoEscala(titulo, explica) {
    const det = document.createElement("details");
    det.className = "grupo-posiciones";
    det.open = true;
    det.innerHTML = `<summary><h3>${titulo}</h3></summary>` + (explica ? `<p class="explica">${explica}</p>` : "");
    return det;
}

/* -----------------------------------------------------
   Arranque
   ----------------------------------------------------- */
function leerHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = /^(.+?)-(.+)$/.exec(h);
    if (!m || !POR_ID[m[2]]) return null;
    const n = /^(Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b]?)$/i.exec(m[1]);
    if (!n) return null;
    return { escala: POR_ID[m[2]], raiz: leerNota(n[1], n[2]), bemol: n[2] === "b" ? true : n[2] === "#" ? false : null };
}

document.addEventListener("DOMContentLoaded", () => {
    crearControles();
    document.getElementById("btn-escuchar").addEventListener("click", () => tocarNotas(notasSonido, 0.25));
    const inicial = leerHash();
    if (inicial) mostrar(inicial.escala, inicial.raiz, inicial.bemol);
    else mostrar(LISTA_ESCALAS[0], 0, null);
    escalasIniciado = true;
});

// Hasta que no se ha leído la dirección (#Re-dorica…), no se repinta: si no, el primer aviso
// de preferencias pintaría Do mayor y borraría la escala pedida.
let escalasIniciado = false;
document.addEventListener("preferencia", e => {
    if (!escalasIniciado || e.detail.nombre === "profundidad") return;
    mostrar(escalaActual, raizActual, bemolActual, { desdeBuscador: true });
});
window.addEventListener("hashchange", () => { const h = leerHash(); if (h) mostrar(h.escala, h.raiz, h.bemol); });
