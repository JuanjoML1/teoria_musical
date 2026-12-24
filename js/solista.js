/* =====================================================
   solista.js
   Instrumento solista I (instrumento/solista-*.html): las
   posiciones de la escala mayor y de la pentatónica en
   cualquier instrumento, calculadas con el motor de los
   arpegios (calcularForma: un dedo por traste, la mano
   quieta).
   - Una posición empieza, en la cuerda más grave, en un
     grado de la escala, pisado con el índice. La que empieza
     en la tónica es la «jónica»; en el 2º grado, la «dórica»…
   - La tónica mayor va en rojo; la del relativo menor, con
     aro rojo (el amarillo y el azul de los apuntes).

   <div class="sol-posiciones" data-escala="mayor|penta"
        data-tonica="Sol" data-solo-una="0"></div>
       data-solo-una: el índice de una posición (sin elegir).
       data-sin-selector: tónica fija.
   <div class="sol-mastil" data-escala="mayor|penta" data-tonica="Sol"></div>
       Todo el mástil, con las tónicas marcadas.
   <div class="sol-cuenta"></div>
       La cuenta PA + M − 1 para cambiar de modo.
   Requiere motor-acordes.js, diagrama.js, sonido.js y arpegios.js.
   ===================================================== */

(function () {
    const NOMBRES_TONICA = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Lab", "La", "Sib", "Si"];
    const LETRAS = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
    const PC_LETRA = [0, 2, 4, 5, 7, 9, 11];
    const ESCALAS = {
        mayor: {
            semis: [0, 2, 4, 5, 7, 9, 11], grados: ["1", "2", "3", "4", "5", "6", "7"],
            posiciones: ["Jónica", "Dórica", "Frigia", "Lidia", "Mixolidia", "Eólica", "Locria"]
        },
        penta: {
            semis: [0, 2, 4, 7, 9], grados: ["1", "2", "3", "5", "6"],
            posiciones: ["Pentatónica mayor", "Egipcia (dórica)", "Blues menor (frigia)", "Escocesa (lidia y mixolidia)", "Pentatónica menor (eólica)"]
        }
    };
    const pc = m => ((m % 12) + 12) % 12;

    // Las posiciones de mis apuntes (guitarra), nota a nota: «cuerda:traste», con el traste
    // contado desde la primera nota de la 6ª cuerda (0). «g»: nota de la escala cerca de la
    // posición, que no se toca en ella (va en gris y sin número).
    const FORMAS_GUITARRA = {
        mayor: [
            "6:0 6:2 6:4 5:0 5:2 5:4 4:1 4:2 4:4 3:1 3:2 3:4g 2:0 2:2 2:4 1:0 1:2 1:4",
            "6:0 6:2 6:3 5:0 5:2 5:4g 4:-1 4:0 4:2 4:4g 3:-1 3:0 3:2 3:4g 2:0 2:2 2:3 1:0 1:2 1:3",
            "6:0 6:1 6:3 5:0 5:2 5:3 4:0 4:2 4:3 3:0 3:2 2:0 2:1 2:3 1:0 1:1 1:3",
            "6:0 6:2 6:4 5:1 5:2 5:4 4:1 4:2 4:4 3:1 3:3 3:4g 2:0 2:2 2:4 1:0 1:2 1:4",
            "6:0 6:2 6:4 5:0 5:2 5:4 4:0 4:2 4:4 3:1 3:2 3:4g 2:0 2:2 2:3 1:0 1:2 1:4",
            "6:0 6:2 6:3 5:0 5:2 5:3 4:0 4:2 4:4g 3:-1 3:0 3:2 2:0 2:1 2:3 1:0 1:2 1:3",
            "6:0 6:1 6:3 5:0 5:1 5:3 4:0 4:2 4:3 3:0 3:2 3:3 2:-1g 2:1 2:3 1:0 1:1 1:3"
        ],
        penta: [
            "6:0 6:2 5:-1 5:2 4:-1 4:2 3:-1 3:1 2:0 2:2 1:0 1:2",
            "6:0 6:2 5:0 5:2 4:0 4:2 3:-1 3:2 2:0 2:3 1:0 1:2",
            "6:0 6:3 5:0 5:3 4:0 4:2 3:0 3:2 2:1 2:3 1:0 1:3",
            "6:0 6:2 5:0 5:2 4:-1 4:2 3:-1 3:2 2:0 2:2 1:0 1:2",
            "6:0 6:3 5:0 5:2 4:0 4:2 3:0 3:2 2:0 2:3 1:0 1:3"
        ]
    };
    // Dedos de mis apuntes, cuerda a cuerda de la 6ª a la 1ª (de grave a agudo en cada cuerda).
    // Donde no hay nada, se calculan (un dedo por traste).
    const DEDOS_GUITARRA = {
        mayor: ["124 124 124 12 124 124", "134 12 124 124 134 134", null, null, null, null, null],
        penta: ["24 14 14 13 13 13", "13 13 13 14 14 13", "14 14 13 13 24 14", "13 13 14 14 13 13", null]
    };
    // Instrumentos con las mismas distancias entre cuerdas que la guitarra (o un trozo):
    // qué cuerdas de la guitarra tienen y qué nota tiene su «6ª» (aunque no la tengan)
    const COMO_GUITARRA = {
        guitarra: { cuerdas: [6, 5, 4, 3, 2, 1], sexta: 4, numero: s => s },
        guitarlele: { cuerdas: [6, 5, 4, 3, 2, 1], sexta: 9, numero: s => s },
        ukelelet: { cuerdas: [4, 3, 2, 1], sexta: 4, numero: s => s },
        bajo: { cuerdas: [6, 5, 4, 3], sexta: 4, numero: s => s - 2 }
    };
    const instrumento = () => (typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra");
    const modoEtiquetas = () => (typeof preferenciaActual === "function" && preferenciaActual("nivel") === "aprendiz" ? "intervalos" : "dedos");

    // Nombre de cada nota de la escala, bien escrito desde la tónica
    function deletreo(tonica, escala) {
        const l0 = LETRAS.findIndex(l => NOMBRES_TONICA[tonica].startsWith(l));
        const nombres = {};
        escala.semis.forEach((s, k) => {
            const g = Number(escala.grados[k]);
            const l = (l0 + g - 1) % 7;
            let a = pc(tonica + s - PC_LETRA[l]);
            if (a > 6) a -= 12;
            nombres[pc(tonica + s)] = LETRAS[l] + (a > 0 ? "#".repeat(a) : "b".repeat(-a));
        });
        return nombres;
    }

    // Una posición de mis apuntes, colocada en el instrumento
    function formaApuntes(texto, inicio, inst, dedos) {
        const conf = COMO_GUITARRA[inst];
        const afin = INSTRUMENTOS[inst].afinacion;
        const n = afin.length;
        const lista = texto.split(" ").map(x => {
            const m = /^(\d):(-?\d+)(g?)$/.exec(x);
            return { s: Number(m[1]), rel: Number(m[2]), gris: m[3] === "g" };
        }).filter(x => conf.cuerdas.includes(x.s));
        let f0 = pc(inicio - conf.sexta);
        if (f0 + Math.min(...lista.map(x => x.rel)) < 1) f0 += 12;
        const notas = lista.map(x => {
            const c = n - conf.numero(x.s);
            const t = f0 + x.rel;
            return { c, t, s: x.s, midi: afin[c] + t, gris: x.gris };
        });
        const tocadas = notas.filter(x => !x.gris);
        ponerDedosArpegio(tocadas, Math.min(...tocadas.map(x => x.t)), 1);
        if (dedos) {
            const porCuerda = dedos.split(" ");      // [6ª, 5ª, …, 1ª]
            [6, 5, 4, 3, 2, 1].forEach((cuerda, i) => {
                const enCuerda = tocadas.filter(x => x.s === cuerda).sort((a, b) => a.t - b.t);
                const d = porCuerda[i] || "";
                if (d.length === enCuerda.length) enCuerda.forEach((x, j) => { x.dedo = d[j]; });
            });
        }
        return notas;
    }

    // Notas de la escala dentro de los trastes de la posición que repiten una que ya se toca en
    // otra cuerda: van en gris y sin número, como en los apuntes
    function anadirGrises(notas, pcs, afin, desde, hasta) {
        const sonando = new Set(notas.map(x => x.midi));
        const ocupadas = new Set(notas.map(x => x.c + ":" + x.t));
        const grises = [];
        afin.forEach((m, c) => {
            for (let t = Math.max(1, desde); t <= hasta; t++) {
                const midi = m + t;
                if (pcs.has(pc(midi)) && sonando.has(midi) && !ocupadas.has(c + ":" + t)) grises.push({ c, t, midi, gris: true });
            }
        });
        return notas.concat(grises);
    }

    // Las posiciones de una escala en un instrumento
    function posiciones(tonica, escala, inst) {
        const afin = INSTRUMENTOS[inst].afinacion;
        const grave = cuerdasPorAltura(afin)[0];
        const pcsEscala = new Set(escala.semis.map(x => pc(tonica + x)));
        const cual = escala === ESCALAS.mayor ? "mayor" : "penta";
        const formas = FORMAS_GUITARRA[cual];
        return escala.semis.map((s, k) => {
            const inicio = pc(tonica + s);
            let notas;
            if (COMO_GUITARRA[inst]) {
                notas = formaApuntes(formas[k], inicio, inst, DEDOS_GUITARRA[cual][k]);
            } else {
                // (si empieza en la cuerda al aire, se toca una octava más arriba, para que las posiciones vayan «en fila»)
                notas = calcularForma(escala.semis.map(x => x - s), inicio, afin, grave, 1);
            }
            const pisados = notas.filter(x => x.t > 0 && !x.gris).map(x => x.t);
            const desde = pisados.length ? Math.min(...pisados) : 0;
            const hasta = pisados.length ? Math.max(...pisados) : 0;
            if (!COMO_GUITARRA[inst]) notas = anadirGrises(notas, pcsEscala, afin, desde, hasta);
            return { k, nombre: escala.posiciones[k], notas, desde, hasta };
        });
    }

    function etiquetador(tonica, escala, extras = []) {
        return semis => {
            const e = extras.find(x => pc(x.s) === pc(semis));
            if (e) return e.g;
            const k = escala.semis.indexOf(pc(semis)); return k >= 0 ? escala.grados[k] : "";
        };
    }

    // Añade a una posición las notas «extra» (las blue notes, la nota de paso…) que caen en sus
    // trastes o justo al lado, y quita las que no se tocan. Cada extra, una vez por altura.
    function conExtras(p, tonica, afin, extras, quitar) {
        const fuera = new Set(quitar.map(q => pc(tonica + q)));
        let notas = p.notas.filter(x => !fuera.has(pc(x.midi)));
        const ocupadas = new Set(notas.map(x => x.c + ":" + x.t));
        const candidatas = [];
        extras.forEach(e => {
            const objetivo = pc(tonica + e.s);
            afin.forEach((m, c) => {
                for (let t = Math.max(0, p.desde - 1); t <= p.hasta + 1; t++) {
                    if (pc(m + t) !== objetivo || ocupadas.has(c + ":" + t)) continue;
                    const fueraCaja = t < p.desde ? p.desde - t : t > p.hasta ? t - p.hasta : 0;
                    candidatas.push({ c, t, midi: m + t, extra: true, fueraCaja,
                        dedo: String(Math.min(4, Math.max(1, t - p.desde + 1))) });
                }
            });
        });
        // Si la misma altura cae en dos sitios, la de dentro de la posición (o la de traste más bajo)
        // va normal y la otra, más clarita, como alternativa (como en los apuntes)
        candidatas.sort((a, b) => a.fueraCaja - b.fueraCaja || a.t - b.t);
        const vistas = new Set();
        candidatas.forEach(x => { if (vistas.has(x.midi)) x.suave = true; else vistas.add(x.midi); });
        return notas.concat(candidatas);
    }

    function selectorTonica(inicial, alCambiar, conModo) {
        const caja = document.createElement("div");
        caja.className = "selector-raiz sol-selector";
        caja.innerHTML = `<span class="selector-etiqueta">Tónica:</span><span class="grupo-botones"></span>`;
        const g = caja.querySelector(".grupo-botones");
        NOMBRES_TONICA.forEach((t, p) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = t;
            b.dataset.pc = p;
            b.addEventListener("click", () => alCambiar(p));
            g.appendChild(b);
        });
        caja.marcar = p => g.querySelectorAll("button").forEach(b => b.classList.toggle("activo", Number(b.dataset.pc) === p));
        caja.marcar(inicial);
        return caja;
    }

    // ---------- Tarjetas de posiciones ----------
    function pintarPosiciones(caja) {
        const escala = ESCALAS[caja.dataset.escala || "mayor"];
        let tonica = NOMBRES_TONICA.indexOf(caja.dataset.tonica || "Sol");
        const una = caja.dataset.soloUna !== undefined ? Number(caja.dataset.soloUna) : null;
        // data-extra="3:#2 6:#4": notas que se añaden (semitonos desde la tónica mayor y su nombre);
        // data-quitar="2": notas de la escala que no se tocan; data-frase="0 3 4 7": botón con la frase
        const extras = (caja.dataset.extra || "").trim().split(/\s+/).filter(Boolean)
            .map(x => { const [s, g] = x.split(":"); return { s: Number(s), g: g || "" }; });
        const sinRelativa = caja.hasAttribute("data-sin-relativa");
        const quitar = (caja.dataset.quitar || "").trim().split(/\s+/).filter(Boolean).map(Number);
        const rejilla = document.createElement("div");
        rejilla.className = "sol-rejilla";
        const pie = document.createElement("p");
        pie.className = "sol-pie";
        let selector = null;
        if (!caja.hasAttribute("data-sin-selector")) {
            selector = selectorTonica(tonica, p => { tonica = p; pintar(); });
            caja.appendChild(selector);
        }
        caja.append(rejilla, pie);
        if (caja.dataset.frase) {
            const frase = caja.dataset.frase.trim().split(/\s+/).map(Number);
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-escuchar sol-frase";
            b.textContent = "▶ " + (caja.dataset.fraseTexto || "Escuchar la frase");
            b.addEventListener("click", () => { const base = 52 + pc(tonica - 4); tocarNotas(frase.map(x => base + x), 0.32); });
            caja.insertBefore(b, pie);
        }
        function pintar() {
            if (selector) selector.marcar(tonica);
            const inst = instrumento();
            const nombres = deletreo(tonica, escala);
            const rel = pc(tonica + 9);
            rejilla.replaceChildren();
            const afin = INSTRUMENTOS[inst].afinacion;
            posiciones(tonica, escala, inst).filter(p => una === null || p.k === una).forEach(p => {
                if (extras.length || quitar.length) p.notas = conExtras(p, tonica, afin, extras, quitar);
                const f = document.createElement("figure");
                f.className = "tarjeta-acorde sol-posicion";
                const cab = document.createElement("figcaption");
                const titulo = una === null ? `${p.k + 1} · ${p.nombre}` : `${nombres[tonica]} ${escala === ESCALAS.mayor ? "mayor" : "pentatónica"}`;
                cab.innerHTML = `<span class="sol-nombre">${titulo}</span>` +
                    `<span class="sol-trastes">${p.desde ? (p.desde === p.hasta ? "traste " + p.desde : `trastes ${p.desde}–${p.hasta}`) : "al aire"}</span>`;
                f.appendChild(cab);
                const svg = dibujarDiagramaNotas(p.notas, { instrumento: inst, raiz: tonica, relativa: sinRelativa ? undefined : 9, modo: modoEtiquetas(),
                    etiquetaIntervalo: etiquetador(tonica, escala, extras) });
                f.appendChild(svg);
                const b = document.createElement("button");
                b.type = "button";
                b.className = "btn-escuchar pequeno";
                b.textContent = "▶";
                b.title = "Escuchar la posición";
                b.addEventListener("click", () => tocarNotas(p.notas.filter(x => !x.gris).map(x => x.midi).sort((x, y) => x - y), 0.2));
                f.appendChild(b);
                rejilla.appendChild(f);
            });
            pie.innerHTML = `<span class="sol-ley raiz"></span> ${nombres[tonica]} (${escala === ESCALAS.mayor ? "tónica de" : "tónica de la pentatónica de"} ${nombres[tonica]} mayor) ` +
                (sinRelativa ? "" : `<span class="sol-ley relativa"></span> ${nombres[rel]} (de ${nombres[rel]} menor, su relativo)`) +
                (extras.length ? ` <span class="sol-ley extra"></span> ${caja.dataset.extraTexto || "notas añadidas"}` : "");
        }
        pintar();
        document.addEventListener("preferencia", e => { if (e.detail.nombre === "instrumento" || e.detail.nombre === "nivel") pintar(); });
    }

    // ---------- Todo el mástil ----------
    function pintarMastil(caja) {
        const escala = ESCALAS[caja.dataset.escala || "mayor"];
        let tonica = NOMBRES_TONICA.indexOf(caja.dataset.tonica || "Sol");
        const selector = selectorTonica(tonica, p => { tonica = p; pintar(); });
        const dibujo = document.createElement("div");
        dibujo.className = "caja-mapa-arpegio";
        caja.append(selector, dibujo);
        function pintar() {
            selector.marcar(tonica);
            const nombres = deletreo(tonica, escala);
            const datos = { raiz: tonica, intervalos: escala.semis, relativa: 9,
                etiquetaIntervalo: etiquetador(tonica, escala), etiquetaNota: p => nombres[p] || "" };
            dibujo.replaceChildren(mapaMastil(datos, instrumento(), { todas: true, modo: modoEtiquetas() === "intervalos" ? "intervalos" : "notas" }));
        }
        pintar();
        document.addEventListener("preferencia", e => { if (e.detail.nombre === "instrumento" || e.detail.nombre === "nivel") pintar(); });
    }

    // ---------- PA + M − 1 ----------
    function pintarCuenta(caja) {
        const nombres = ESCALAS.mayor.posiciones;
        const modos = ["jónico", "dórico", "frigio", "lidio", "mixolidio", "eólico", "locrio"];
        caja.innerHTML = `<label>Estoy tocando en la posición <select class="sol-pa">${nombres.map((n, k) => `<option value="${k + 1}">${k + 1} · ${n.toLowerCase()}</option>`).join("")}</select></label>
            <label>y quiero el modo <select class="sol-m">${modos.map((n, k) => `<option value="${k + 1}">${k + 1} · ${n}</option>`).join("")}</select></label>
            <p class="sol-resultado" aria-live="polite"></p>`;
        const pa = caja.querySelector(".sol-pa"), m = caja.querySelector(".sol-m"), r = caja.querySelector(".sol-resultado");
        pa.value = "7"; m.value = "6";
        const calcular = () => {
            const a = Number(pa.value), b = Number(m.value);
            let pn = a + b - 1;
            const pasa = pn > 7;
            if (pasa) pn -= 7;
            r.innerHTML = `${a} + ${b} − 1 = ${a + b - 1}${pasa ? ` → ${a + b - 1} − 7 = ${pn}` : ""}: toca en la posición <b>${pn} · ${nombres[pn - 1].toLowerCase()}</b>.`;
        };
        pa.addEventListener("change", calcular);
        m.addEventListener("change", calcular);
        calcular();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".sol-posiciones").forEach(pintarPosiciones);
        document.querySelectorAll(".sol-mastil").forEach(pintarMastil);
        document.querySelectorAll(".sol-cuenta").forEach(pintarCuenta);
    });
})();
