/* =====================================================
   identificador.js
   Identificador de acordes: pisas notas en el mástil (o
   eliges notas sueltas) y te dice qué acorde es.
   - Mástil de guitarra, ukelele o guitarlele según el menú
     del instrumento, con la 1ª cuerda arriba y la más grave abajo.
   - Pulsa un traste para pisarlo (otra vez para quitarlo);
     a la izquierda del mástil, cuerda al aire o muda.
   - También se puede escribir la posición: "x 3 2 0 1 0".
   - Da los nombres posibles, del más probable al menos, con
     sus grados, lo que falta y un enlace al diccionario.
   Uso: <div class="identificador"></div>
   Requiere motor-acordes.js y sonido.js.
   ===================================================== */

(function () {
    const N_TRASTES = 15;
    const MARCAS = [3, 5, 7, 9, 15];
    const RAROS = new Set(["(lyd)", "(phr)", "(loc)", "(b5)", "(b6)", "m(b6)", "aug(add#9)", "addb9(sus4)",
        "(b6/b9)sus4", "maj7(b6)sus4", "7(b6)sus4", "7(#5)sus4", "(b6)sus2", "b6(sus4)", "(b6/9)sus4",
        "6(sus4)", "(6/9)sus4", "7add6", "13sus4", "add9(sus4)", "maj7sus2", "maj7sus4", "6sus2", "7sus2",
        "aug(add9)", "maj7(#5)", "add9(#11)"]);
    const pc = n => ((n % 12) + 12) % 12;

    /* Posición escrita: "320003", "x32010", "(10)(10)xxxx" o con espacios "x 3 2 0 1 0".
       Sin espacios, cada cifra es una cuerda; los trastes de dos cifras, entre paréntesis. */
    function leerPosicion(texto, nCuerdas) {
        const t = String(texto).trim();
        const partes = /[\s,]/.test(t) ? t.split(/[\s,]+/).filter(Boolean).map(p => p.replace(/[()]/g, ""))
            : (t.match(/\(\d+\)|\d|[x\-]/gi) || []).map(p => p.replace(/[()]/g, ""));
        if (partes.length !== nCuerdas) return null;
        return partes.map(p => /^\d+$/.test(p) ? Math.min(N_TRASTES, Number(p)) : -1);
    }
    const escribirPosicion = trastes => trastes.map(t => t < 0 ? "x" : (t > 9 ? `(${t})` : t)).join("");

    /* ---------- Identificar ----------
       notas: Set de clases de nota (0-11)
       bajo: clase de nota más grave, o null si da igual
       Devuelve [{ raiz, tipo, bajo, faltan, puntos }] ordenado (menos puntos = más probable) */
    function identificar(notas, bajo) {
        const lista = [...notas];
        if (lista.length < 2) return [];
        // tipos sin repetir (13 y 13(9) son el mismo acorde)
        const vistos = new Set(), tipos = [];
        Object.entries(TIPOS).forEach(([t, d], orden) => {
            const k = [...new Set(d.i.map(pc))].sort((a, b) => a - b).join(",");
            if (vistos.has(k)) return;
            vistos.add(k);
            tipos.push({ t, i: [...new Set(d.i.map(pc))], orden });
        });

        const res = [];
        for (const raiz of lista) {
            for (const { t, i, orden } of tipos) {
                const acorde = new Set(i.map(x => pc(raiz + x)));
                // el bajo puede ser una nota que no es del acorde (Do/Re)
                let bajoFuera = false;
                let resto = lista;
                if (bajo !== null && !acorde.has(bajo)) {
                    bajoFuera = true;
                    resto = lista.filter(n => n !== bajo);
                    if (!resto.includes(raiz) || resto.length < 2) continue;
                }
                if (!resto.every(n => acorde.has(n))) continue;
                const tocadas = new Set(resto.map(n => pc(n - raiz)));
                const faltan = i.filter(x => !tocadas.has(x));
                // Do/Re: lo de encima tiene que ser un acorde completo
                if (bajoFuera && (faltan.length || resto.length < 3)) continue;
                const tieneTercera = i.includes(3) || i.includes(4);
                const extendido = i.length >= 5;

                let puntos = i.length * 0.3 + orden * 0.01;
                faltan.forEach(x => {
                    if (x === 7) puntos += 1;
                    else if ((x === 3 || x === 4) && tieneTercera) puntos += 6;
                    else if (extendido && (x === 2 || x === 5)) puntos += 1.5;
                    else puntos += 4;
                });
                if (RAROS.has(t)) puntos += 3;
                if (faltan.length && bajo !== null && bajo !== raiz) puntos += 2;
                if (/[#b(]/.test(t)) puntos += 0.4;
                if (bajo !== null && bajo !== raiz) puntos += bajoFuera ? 5 : (i.length >= 4 ? 1.5 : 2);
                // con dos notas, mejor llamarlo intervalo que acorde de cuatro con dos que faltan
                if (faltan.length >= tocadas.size) continue;
                res.push({ raiz, tipo: t, bajo: bajo !== null && bajo !== raiz ? bajo : null, faltan, puntos, bajoFuera, suenan: tocadas.size });
            }
        }
        res.sort((a, b) => a.puntos - b.puntos);
        // Si alguna lectura está completa (como mucho sin quinta, o sin 9/11 en los acordes grandes),
        // las que se dejan notas importantes por el camino no se enseñan
        const completa = r => !r.faltan.length || (r.faltan.length === 1 && r.faltan[0] === 7) ||
            (TIPOS[r.tipo].i.length >= 5 && r.suenan >= 4 && r.faltan.every(x => x === 7 || x === 2 || x === 5)
                && !r.faltan.includes(TIPOS[r.tipo].i[TIPOS[r.tipo].i.length - 1]));   // la nota que le da nombre, sí
        const buenas = res.some(completa) ? res.filter(completa) : res;
        // y lo que queda muy por detrás del primero, tampoco
        const finales = buenas.filter(r => r.puntos <= buenas[0].puntos + 4.5);
        // con dos notas, primero los nombres a los que no les falta nada (Sol5/Re antes que Resus4 sin quinta)
        if (lista.length === 2) finales.sort((a, b) => (a.faltan.length > 0) - (b.faltan.length > 0));
        return finales;
    }

    const INTERVALOS = ["unísono", "segunda menor", "segunda mayor", "tercera menor", "tercera mayor", "cuarta justa",
        "tritono", "quinta justa", "sexta menor", "sexta mayor", "séptima menor", "séptima mayor"];

    function cifrado(r, notacion) {
        if (r.sufijo !== undefined) return nombreNota(r.raiz, notacion) + r.sufijo;
        return escribirCifrado({ raiz: r.raiz, tipo: r.tipo, bajo: r.bajo }, notacion);
    }

    /* Dos notas: se nombran con ordinales, como en Formación de acordes (E1.1):
       Sol5, Sol(4ª), Sol(3ªM), Sol(3ªm), Sol(6ªM), Sol(6ªm), Solº5, Sol+5...
       a: nota de abajo, b: nota de arriba (clases de nota). Con bajo = null, se elige
       la lectura «natural» (quinta antes que cuarta, tercera antes que sexta...). */
    const DOS_NOTAS = {
        7:  { arriba: false, tipo: "5", sufijo: "5", detalle: "quinta justa: el power chord", grados: "1 · 5", enlace: "5" },
        5:  { arriba: true, tipo: "5", sufijo: "(4ª)", detalle: "cuarta justa: la quinta invertida", grados: "5 · 8", enlace: "5/" },
        4:  { arriba: false, tipo: "3", sufijo: "(3ªM)", detalle: "tercera mayor", grados: "1 · 3", enlace: "3" },
        3:  { arriba: false, tipo: "m3", sufijo: "(3ªm)", detalle: "tercera menor", grados: "1 · b3", enlace: "m3" },
        9:  { arriba: true, tipo: "m3", sufijo: "(6ªM)", detalle: "sexta mayor: la tercera menor invertida", grados: "b3 · 8", enlace: "m3/" },
        8:  { arriba: true, tipo: "3", sufijo: "(6ªm)", detalle: "sexta menor: la tercera mayor invertida", grados: "3 · 8", enlace: "3/" },
        6:  { arriba: false, tipo: "(b5)", sufijo: "º5", detalle: "quinta disminuida (tritono)", grados: "1 · b5" },
        1:  { arriba: false, tipo: "sus2", sufijo: "(2ªm)", detalle: "segunda menor", grados: "1 · b2" },
        2:  { arriba: false, tipo: "sus2", sufijo: "(2ªM)", detalle: "segunda mayor", grados: "1 · 2" },
        10: { arriba: false, tipo: "7sus4", sufijo: "(7ªm)", detalle: "séptima menor", grados: "1 · b7" },
        11: { arriba: false, tipo: "7sus4", sufijo: "(7ªM)", detalle: "séptima mayor", grados: "1 · 7" }
    };
    const PREFERENCIA_DOS = [7, 4, 3, 2, 1, 6, 10, 11, 5, 9, 8];

    function dosNotas(notas, bajo) {
        let [a, b] = [...notas];
        if (bajo !== null) { a = bajo; b = [...notas].find(n => n !== bajo); }
        else if (PREFERENCIA_DOS.indexOf(pc(b - a)) > PREFERENCIA_DOS.indexOf(pc(a - b))) [a, b] = [b, a];
        const d = pc(b - a), info = DOS_NOTAS[d];
        const raiz = info.arriba ? b : a;
        const enlace = info.enlace ? nombreNota(raiz) + info.enlace + (info.enlace.endsWith("/") ? nombreNota(a) : "") : null;
        const lista = [{ raiz, tipo: info.tipo, bajo: null, faltan: [], sufijo: info.sufijo, detalle: info.detalle, grados: info.grados, enlace }];
        if (d === 8) lista.push({ raiz: a, tipo: "aug", bajo: null, faltan: [], sufijo: "+5", detalle: "quinta aumentada", grados: "1 · #5", enlace: null });
        return lista;
    }

    /* ---------- Componente ---------- */
    function crear(caja) {
        const instrumentoActual = () =>
            Object.keys(INSTRUMENTOS).find(i => document.body.classList.contains("instrumento-" + i)) || "guitarra";
        let inst = instrumentoActual();
        let afin = INSTRUMENTOS[inst].afinacion;
        let trastes = afin.map(() => -1);
        let modo = "mastil";              // "mastil" | "notas"
        let sueltas = new Set(), bajoSuelto = null;
        let etiquetas = "notas";          // "notas" | "grados"
        let elegido = 0, resultados = [];

        caja.innerHTML = `
            <div class="id-modos met-segmentos" role="tablist">
                <button type="button" data-modo="mastil" class="activo">En el mástil</button>
                <button type="button" data-modo="notas">Por notas</button>
            </div>
            <div class="id-panel id-panel-mastil">
                <div class="id-mastil-caja"><div class="id-mastil"></div></div>
                <div class="id-controles">
                    <label class="id-escrito">Posición <input type="text" class="id-trastes" spellcheck="false"
                        autocomplete="off" aria-label="Posición en trastes, de la cuerda más grave a la 1ª"></label>
                    <span class="met-segmentos id-etiquetas">
                        <button type="button" data-etiquetas="notas" class="activo">Notas</button>
                        <button type="button" data-etiquetas="grados">Grados</button>
                    </span>
                    <button type="button" class="id-boton id-escuchar" aria-label="Escuchar">▶ Escuchar</button>
                    <button type="button" class="id-boton id-borrar">Borrar</button>
                </div>
                <p class="id-pista">Pulsa en un traste para pisarlo (otra vez para quitarlo). A la izquierda, cada
                    cuerda cambia entre <b>×</b> (no suena) y <b>○</b> (al aire).</p>
            </div>
            <div class="id-panel id-panel-notas" hidden>
                <div class="id-notas"></div>
                <div class="id-fila-bajo">Bajo: <span class="id-bajos"></span></div>
                <div class="id-controles">
                    <button type="button" class="id-boton id-escuchar" aria-label="Escuchar">▶ Escuchar</button>
                    <button type="button" class="id-boton id-borrar">Borrar</button>
                </div>
            </div>
            <div class="id-resultado" aria-live="polite"></div>`;

        const $ = s => caja.querySelector(s);

        /* ----- Lo que suena ahora ----- */
        function sonando() {
            if (modo === "notas") {
                const lista = [...sueltas];
                return { notas: new Set(lista), bajo: bajoSuelto, midi: lista.map(n => (n === bajoSuelto ? 48 : 60) + n).sort((a, b) => a - b) };
            }
            const midi = trastes.map((t, c) => t < 0 ? null : afin[c] + t).filter(m => m !== null);
            if (!midi.length) return { notas: new Set(), bajo: null, midi: [] };
            const grave = Math.min(...midi);
            // En el ukelele la 4ª es aguda: casi todo saldría invertido, así que no se mira el bajo
            const bajo = inst === "ukelele" || inst === "ukelelet" ? null : pc(grave);
            return { notas: new Set(midi.map(pc)), bajo, midi: [...midi].sort((a, b) => a - b) };
        }

        /* ----- Mástil ----- */
        function pintarMastil() {
            const n = afin.length;
            const sepY = 30, w = 50, x0 = 46, y0 = 18;
            const ancho = x0 + w * N_TRASTES + 12, alto = y0 + sepY * (n - 1) + 40;
            const yDe = c => y0 + (n - 1 - c) * sepY;          // 1ª cuerda arriba
            const ref = resultados[elegido];
            let s = `<svg viewBox="0 0 ${ancho} ${alto}" class="id-svg" role="group" aria-label="Mástil">`;
            // marcas de traste
            const medio = y0 + sepY * (n - 1) / 2;
            MARCAS.forEach(f => { s += `<circle cx="${x0 + (f - 0.5) * w}" cy="${medio}" r="5" class="id-incrust"/>`; });
            s += `<circle cx="${x0 + 11.5 * w}" cy="${medio - sepY * 0.9}" r="5" class="id-incrust"/>`;
            s += `<circle cx="${x0 + 11.5 * w}" cy="${medio + sepY * 0.9}" r="5" class="id-incrust"/>`;
            // trastes y cejuela
            s += `<rect x="${x0 - 3}" y="${y0 - 4}" width="6" height="${sepY * (n - 1) + 8}" class="id-cejuela"/>`;
            for (let f = 1; f <= N_TRASTES; f++) {
                s += `<line x1="${x0 + f * w}" x2="${x0 + f * w}" y1="${y0}" y2="${y0 + sepY * (n - 1)}" class="id-traste"/>`;
                s += `<text x="${x0 + (f - 0.5) * w}" y="${alto - 6}" class="id-num">${f}</text>`;
            }
            // cuerdas
            for (let c = 0; c < n; c++) {
                const y = yDe(c);
                s += `<line x1="${x0}" x2="${x0 + N_TRASTES * w}" y1="${y}" y2="${y}" class="id-cuerda" style="stroke-width:${(1 + (n - 1 - c) * 0.35).toFixed(2)}"/>`;
            }
            // zonas para pulsar
            for (let c = 0; c < n; c++) {
                const y = yDe(c);
                s += `<rect x="0" y="${y - sepY / 2}" width="${x0 - 4}" height="${sepY}" class="id-zona" data-c="${c}" data-t="0"/>`;
                for (let f = 1; f <= N_TRASTES; f++)
                    s += `<rect x="${x0 + (f - 1) * w}" y="${y - sepY / 2}" width="${w}" height="${sepY}" class="id-zona" data-c="${c}" data-t="${f}"/>`;
            }
            // lo pisado
            const sinGrave = sonando();
            const masGrave = Math.min(...trastes.map((tt, cc) => tt < 0 ? 999 : afin[cc] + tt));
            for (let c = 0; c < n; c++) {
                const y = yDe(c), t = trastes[c];
                if (t < 0) {
                    s += `<text x="${x0 / 2 - 2}" y="${y + 6}" class="id-muda">×</text>`;
                    continue;
                }
                const m = afin[c] + t;
                const esBajo = sinGrave.bajo !== null && sinGrave.notas.size > 1 && m === masGrave;
                const esRaiz = ref && pc(m) === ref.raiz;
                let texto = etiquetas === "grados" && ref ? nombreIntervalo(m - ref.raiz, ref.tipo) : nombreNota(pc(m));
                if (etiquetas === "grados" && ref?.sufijo && texto === "1" && m !== masGrave) texto = "8";   // Sol(4ª): 5 · 8
                const cx = t === 0 ? x0 / 2 - 2 : x0 + (t - 0.5) * w;
                const clase = "id-punto" + (t === 0 ? " aire" : "") + (esRaiz ? " raiz" : "") + (esBajo ? " bajo" : "");
                s += `<g class="${clase}"><circle cx="${cx}" cy="${y}" r="12"/>` +
                    `<text x="${cx}" y="${y + 4}" class="${texto.length > 2 ? "larga" : ""}">${texto}</text></g>`;
            }
            s += "</svg>";
            $(".id-mastil").innerHTML = s;
        }

        function escribirTrastes() {
            $(".id-trastes").value = escribirPosicion(trastes);
            $(".id-trastes").placeholder = afin.map(() => "x").join("");
        }

        /* ----- Notas sueltas ----- */
        function pintarNotas() {
            $(".id-notas").innerHTML = Array.from({ length: 12 }, (_, i) =>
                `<button type="button" class="met-chip id-nota${sueltas.has(i) ? " activo" : ""}" data-nota="${i}">${nombreNota(i)}</button>`).join("");
            const lista = [...sueltas].sort((a, b) => a - b);
            if (bajoSuelto !== null && !sueltas.has(bajoSuelto)) bajoSuelto = null;
            $(".id-bajos").innerHTML = `<button type="button" class="met-chip${bajoSuelto === null ? " activo" : ""}" data-bajo="-1">da igual</button>` +
                lista.map(i => `<button type="button" class="met-chip${bajoSuelto === i ? " activo" : ""}" data-bajo="${i}">${nombreNota(i)}</button>`).join("");
        }

        /* ----- Resultado ----- */
        function pintarResultado() {
            const { notas, bajo } = sonando();
            const div = $(".id-resultado");
            const nombres = [...notas].map(n => nombreNota(n));
            if (notas.size === 0) {
                div.innerHTML = `<p class="id-vacio">Pisa unas notas y te digo qué acorde es.</p>`;
                return;
            }
            if (notas.size === 1) {
                div.innerHTML = `<p class="id-vacio">Solo suena una nota: <b>${nombres[0]}</b> (${nombreNota([...notas][0], "ingles")}). Para un acorde hacen falta al menos dos.</p>`;
                return;
            }
            let html = "";
            if (notas.size === 2) {
                const [a, b] = bajo !== null ? [bajo, [...notas].find(n => n !== bajo)] : [...notas];
                html += `<p class="id-intervalo">Dos notas: <b>${nombreNota(a)}</b> y <b>${nombreNota(b)}</b>, una
                    <b>${INTERVALOS[pc(b - a)]}</b>${bajo !== null ? " desde el bajo" : ""}.</p>`;
            }
            if (!resultados.length) {
                html += `<p class="id-vacio">Con estas notas (${nombres.join(", ")}) no encuentro un acorde con nombre
                    claro. Prueba a quitar alguna.</p>`;
                div.innerHTML = html;
                return;
            }
            const muestra = resultados.slice(0, 6);
            html += `<ol class="id-lista">` + muestra.map((r, k) => {
                const d = TIPOS[r.tipo];
                const grados = r.grados ? [r.grados] : d.i.filter(x => !r.faltan.includes(x)).map(x => nombreIntervalo(x, r.tipo));
                const faltan = r.faltan.map(x => nombreIntervalo(x, r.tipo));
                const destino = r.enlace === undefined ? cifrado(r, "latino") : r.enlace;
                const enlace = destino ? "../acordes.html#" + encodeURIComponent(destino) : null;
                const extra = r.bajo !== null
                    ? (r.bajoFuera ? `con <b>${nombreNota(r.bajo)}</b> en el bajo (no es nota del acorde)`
                        : `con la <b>${nombreIntervalo(r.bajo - r.raiz, r.tipo)}</b> en el bajo`)
                    : "";
                return `<li class="id-item${k === elegido ? " elegido" : ""}">
                    <button type="button" class="id-elegir" data-k="${k}">
                        <span class="id-nombre">${cifrado(r, "latino")}</span>
                        <span class="id-ingles">${cifrado(r, "ingles")}</span>
                    </button>
                    <span class="id-detalle">${r.detalle || d.nombre}${extra ? ", " + extra : ""}<br>
                        <span class="id-grados">${grados.join(" · ")}</span>${faltan.length ? ` <span class="id-faltan">(sin ${faltan.join(", ")})</span>` : ""}
                    </span>
                    ${enlace ? `<a class="id-dicc" href="${enlace}" title="Verlo en el diccionario">📕</a>` : "<span></span>"}
                </li>`;
            }).join("") + `</ol>`;
            html += `<p class="id-pista">El primero es el más probable. Pulsa otro nombre para ver sus grados en el
                mástil.</p>`;
            div.innerHTML = html;
        }

        function actualizar() {
            const { notas, bajo } = sonando();
            resultados = notas.size === 2
                ? dosNotas(notas, bajo).concat(identificar(notas, bajo).filter(r => !["5", "3", "m3"].includes(r.tipo) && !RAROS.has(r.tipo)))
                : identificar(notas, bajo);
            if (elegido >= Math.min(6, resultados.length)) elegido = 0;
            if (modo === "mastil") { pintarMastil(); escribirTrastes(); }
            else pintarNotas();
            pintarResultado();
        }

        /* ----- Eventos ----- */
        caja.addEventListener("click", ev => {
            const zona = ev.target.closest(".id-zona");
            if (zona) {
                const c = Number(zona.dataset.c), t = Number(zona.dataset.t);
                if (t === 0) trastes[c] = trastes[c] === 0 ? -1 : 0;
                else trastes[c] = trastes[c] === t ? -1 : t;
                elegido = 0;
                actualizar();
                return;
            }
            const b = ev.target.closest("button");
            if (!b) return;
            const d = b.dataset;
            if (d.modo) {
                modo = d.modo;
                caja.querySelectorAll("[data-modo]").forEach(x => x.classList.toggle("activo", x === b));
                $(".id-panel-mastil").hidden = modo !== "mastil";
                $(".id-panel-notas").hidden = modo !== "notas";
                elegido = 0;
                actualizar();
            } else if (d.etiquetas) {
                etiquetas = d.etiquetas;
                caja.querySelectorAll("[data-etiquetas]").forEach(x => x.classList.toggle("activo", x === b));
                pintarMastil();
            } else if (d.nota) {
                const i = Number(d.nota);
                sueltas.has(i) ? sueltas.delete(i) : sueltas.add(i);
                elegido = 0;
                actualizar();
            } else if (d.bajo) {
                bajoSuelto = d.bajo === "-1" ? null : Number(d.bajo);
                elegido = 0;
                actualizar();
            } else if (d.k) {
                elegido = Number(d.k);
                if (modo === "mastil") pintarMastil();
                pintarResultado();
            } else if (b.classList.contains("id-escuchar")) {
                const { midi } = sonando();
                if (midi.length && typeof tocarNotas === "function") tocarNotas(midi);
            } else if (b.classList.contains("id-borrar")) {
                if (modo === "mastil") trastes = afin.map(() => -1);
                else { sueltas.clear(); bajoSuelto = null; }
                elegido = 0;
                actualizar();
            }
        });

        $(".id-trastes").addEventListener("input", ev => {
            const leida = leerPosicion(ev.target.value, afin.length);
            if (!leida) return;
            trastes = leida;
            elegido = 0;
            pintarMastil();
            actualizar();
        });
        $(".id-trastes").addEventListener("change", ev => {
            const leida = leerPosicion(ev.target.value, afin.length);
            if (!leida) { escribirTrastes(); return; }
            trastes = leida;
            elegido = 0;
            actualizar();
        });

        document.addEventListener("preferencia", ev => {
            if (ev.detail?.nombre !== "instrumento") return;
            inst = instrumentoActual();
            afin = INSTRUMENTOS[inst].afinacion;
            trastes = afin.map(() => -1);
            elegido = 0;
            actualizar();
        });

        // ?trastes=x32010 para enlazar una posición
        const pedido = new URLSearchParams(location.search).get("trastes");
        if (pedido) trastes = leerPosicion(pedido, afin.length) || trastes;
        actualizar();
    }

    window.identificarAcorde = identificar;

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".identificador").forEach(crear);
    });
})();
