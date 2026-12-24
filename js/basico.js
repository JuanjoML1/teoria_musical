/* =====================================================
   basico.js
   Piezas interactivas de «Entiende 1 · Lo básico».
   Todo suena con tocarNotas() de sonido.js.

   <button class="bb-suena" data-notas="60 64" data-sep="0.4">▶</button>
       Botón que toca esas notas MIDI (sep: segundos entre
       notas; 0 = a la vez).
   <div class="bb-intervalo"></div>
       Calculadora: eliges dos notas y te dice el intervalo.
   <div class="bb-escala" data-tipo="mayor" data-raiz="Do"></div>
       Una escala con sus notas, tonos y semitonos y grados.
       data-tipo: mayor, menor, armonica, melodica,
       penta-mayor, penta-menor o «elige» (con selector).
       data-fija: sin selector de nota.
   <div class="bb-tabla-mayores"></div>
       Las quince escalas mayores, ordenadas por alteraciones.
   <div class="bb-campo" data-escala="mayor"></div>
       Campo armónico (tríadas o tétradas), cada acorde suena.
       data-escala: mayor, menor, armonica, melodica o «elige».
   <div class="bb-circulo" data-anillos="3"></div>
       Círculo de quintas: pulsa una tonalidad.
       data-anillos: 1 (mayores), 2 (+ relativos) o 3 (+ disminuidos).
       data-tonalidad: la tonalidad marcada al principio (0 = Do).
   <div class="filtro-nivel"></div>
       Botones Básico / Medio / Avanzado (secciones data-nivel).
   ===================================================== */

(function () {
    const LETRAS = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
    const LETRAS_EN = ["C", "D", "E", "F", "G", "A", "B"];
    const PC = [0, 2, 4, 5, 7, 9, 11];
    const RAIZ = (typeof RAIZ_SITIO === "string") ? RAIZ_SITIO : "../../";

    // ---------- Notas: { l: letra 0-6, a: alteración -2..2 } ----------
    const alt = a => a > 0 ? "#".repeat(a) : "b".repeat(-a);
    const nombre = n => LETRAS[n.l] + alt(n.a);
    const nombreEn = n => LETRAS_EN[n.l] + alt(n.a);
    const pc = n => ((PC[n.l] + n.a) % 12 + 12) % 12;
    function leer(texto) {
        const m = /^(Do|Re|Mi|Fa|Sol|La|Si)(#{0,2}|b{0,2})$/.exec(texto);
        if (!m) return { l: 0, a: 0 };
        return { l: LETRAS.indexOf(m[1]), a: m[2].startsWith("#") ? m[2].length : -m[2].length };
    }
    const n = t => leer(t);

    // grado tipo "b3", "#4", "7" → { g: 3, s: semitonos }
    const SEMIS_MAYOR = [0, 2, 4, 5, 7, 9, 11];
    function grado(texto) {
        const m = /^([b#]*)(\d+)$/.exec(texto);
        const g = Number(m[2]);
        const d = [...m[1]].reduce((s, c) => s + (c === "#" ? 1 : -1), 0);
        return { g, s: SEMIS_MAYOR[(g - 1) % 7] + 12 * Math.floor((g - 1) / 7) + d };
    }
    // la nota que está en ese grado desde la raíz (bien escrita)
    function notaEnGrado(raiz, gr) {
        const { g, s } = grado(gr);
        const l = (raiz.l + g - 1) % 7;
        let a = ((pc(raiz) + s - PC[l]) % 12 + 12) % 12;
        if (a > 6) a -= 12;
        return { l, a };
    }

    const ESCALAS = {
        "mayor": { nombre: "Mayor", formula: "1 2 3 4 5 6 7", id: "mayor" },
        "menor": { nombre: "Menor natural", formula: "1 2 b3 4 5 b6 b7", id: "eolica" },
        "armonica": { nombre: "Menor armónica", formula: "1 2 b3 4 5 b6 7", id: "menor-armonica" },
        "melodica": { nombre: "Menor melódica", formula: "1 2 b3 4 5 6 7", id: "menor-melodica" },
        "penta-mayor": { nombre: "Pentatónica mayor", formula: "1 2 3 5 6", id: "pentatonica-mayor" },
        "penta-menor": { nombre: "Pentatónica menor", formula: "1 b3 4 5 b7", id: "pentatonica-menor" }
    };
    const formula = tipo => ESCALAS[tipo].formula.split(" ");
    const notasEscala = (raiz, tipo) => formula(tipo).map(g => notaEnGrado(raiz, g));

    // MIDI ascendente desde Do4 (60) o la nota que toque
    function midisSubiendo(notas, base = 60) {
        const r = [];
        let ult = -1;
        notas.forEach((x, i) => {
            let m = base - 12 + pc(x);
            while (m < base - 2 && i === 0) m += 12;
            if (i === 0) { while (m > base + 9) m -= 12; }
            while (m <= ult) m += 12;
            r.push(m);
            ult = m;
        });
        return r;
    }

    // ---------- Intervalos ----------
    const NOMBRE_DIST = ["", "primera", "segunda", "tercera", "cuarta", "quinta", "sexta", "séptima", "octava"];
    const ABREV = ["", "1ª", "2ª", "3ª", "4ª", "5ª", "6ª", "7ª", "8ª"];
    const JUSTOS = [1, 4, 5, 8];
    function intervalo(a, b, octava = false) {
        let dist = ((b.l - a.l) % 7 + 7) % 7 + 1;
        let semis = ((pc(b) - pc(a)) % 12 + 12) % 12;
        if (dist === 1 && octava) { dist = 8; semis += 12; }
        // una 7ª «aumentada» o una 2ª «disminuida» que dan la vuelta
        if (dist === 1 && semis > 6) semis -= 12;
        if (dist === 8 && semis < 6) semis += 12;
        if (dist === 7 && semis < 3) semis += 12;
        if (dist === 2 && semis > 9) semis -= 12;
        const base = dist === 8 ? 12 : SEMIS_MAYOR[dist - 1];
        const d = semis - base;
        let especie;
        if (JUSTOS.includes(dist)) especie = { "-2": "doble disminuida", "-1": "disminuida", "0": "justa", "1": "aumentada", "2": "doble aumentada" }[d];
        else especie = { "-3": "doble disminuida", "-2": "disminuida", "-1": "menor", "0": "mayor", "1": "aumentada", "2": "doble aumentada" }[d];
        return { dist, semis, especie: especie || "rarísima", texto: `${ABREV[dist]} ${especie || "rarísima"}`, largo: `${NOMBRE_DIST[dist]} ${especie || "rarísima"}` };
    }

    // ---------- Acordes ----------
    const TIPOS_ACORDE = [
        // [semitonos sobre la raíz, sufijo, sufijo del grado, para el diccionario]
        ["4 7", "", "", ""], ["3 7", "m", "m", "m"], ["3 6", "º", "º", "dim"], ["4 8", "+", "+", "aug"],
        ["4 7 11", "maj7", "maj7", "maj7"], ["3 7 10", "m7", "m7", "m7"], ["4 7 10", "7", "7", "7"],
        ["3 6 10", "m7b5", "m7b5", "m7b5"], ["3 6 9", "º7", "º7", "dim7"], ["3 7 11", "m(maj7)", "m(maj7)", "mmaj7"],
        ["4 8 11", "+maj7", "+maj7", "augmaj7"], ["2 7", "sus2", "sus2", "sus2"], ["5 7", "sus4", "sus4", "sus4"]
    ];
    function tipoAcorde(notas) {
        const r = pc(notas[0]);
        const clave = notas.slice(1).map(x => ((pc(x) - r) % 12 + 12) % 12).join(" ");
        return TIPOS_ACORDE.find(t => t[0] === clave) || ["", "?", "?", ""];
    }
    const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII"];
    function gradoRomano(raizEscala, nota, idx) {
        // alteración respecto a la escala mayor de la tónica
        const esperado = notaEnGrado(raizEscala, String(idx + 1));
        const d = nota.a - esperado.a;
        return alt(d) + ROMANOS[idx];
    }

    // ---------- Utilidades de interfaz ----------
    function el(tag, clase, html) {
        const e = document.createElement(tag);
        if (clase) e.className = clase;
        if (html !== undefined) e.innerHTML = html;
        return e;
    }
    function boton(texto, fn, clase = "bb-boton") {
        const b = el("button", clase, texto);
        b.type = "button";
        b.addEventListener("click", fn);
        return b;
    }
    function toca(midis, sep = 0) { if (typeof tocarNotas === "function") tocarNotas(midis, sep); }

    // Selector de nota (letra + ♭♮♯), con el estilo de la Formación de acordes
    function selectorNota(etiqueta, inicial, alCambiar, conDobles = false) {
        const caja = el("div", "selector-raiz bb-selector");
        let nota = { ...inicial };
        caja.appendChild(el("span", "selector-etiqueta", etiqueta));
        const letras = el("span", "grupo-botones raiz-letras");
        const alts = el("span", "grupo-botones raiz-alts");
        LETRAS.forEach((t, k) => {
            const b = boton(t, () => { nota.l = k; pintar(); alCambiar(nota); }, "raiz-letra");
            b.dataset.letra = k;
            letras.appendChild(b);
        });
        const lista = conDobles ? [[-2, "𝄫"], [-1, "♭"], [0, "♮"], [1, "♯"], [2, "𝄪"]] : [[-1, "♭"], [0, "♮"], [1, "♯"]];
        lista.forEach(([a, s]) => {
            const b = boton(s, () => { nota.a = a; pintar(); alCambiar(nota); }, "raiz-alt");
            b.dataset.alt = a;
            b.title = { "-2": "doble bemol", "-1": "bemol", "0": "natural", "1": "sostenido", "2": "doble sostenido" }[a];
            alts.appendChild(b);
        });
        caja.append(letras, alts);
        function pintar() {
            letras.querySelectorAll("button").forEach(b => b.classList.toggle("activo", Number(b.dataset.letra) === nota.l));
            alts.querySelectorAll("button").forEach(b => b.classList.toggle("activo", Number(b.dataset.alt) === nota.a));
        }
        pintar();
        caja.valor = () => nota;
        return caja;
    }

    // ---------- Botones que suenan ----------
    function prepararBotones(raizDom = document) {
        raizDom.querySelectorAll(".bb-suena:not([data-listo])").forEach(b => {
            b.dataset.listo = "1";
            if (!b.title) b.title = "Pulsa para oírlo";
            b.addEventListener("click", () => toca(b.dataset.notas.trim().split(/\s+/).map(Number), Number(b.dataset.sep || 0)));
        });
    }

    // ---------- Calculadora de intervalos ----------
    function calculadoraIntervalo(caja) {
        let a = { l: 0, a: 0 }, b = { l: 2, a: 0 };
        const res = el("p", "bb-resultado");
        const detalle = el("p", "bb-detalle");
        const s1 = selectorNota("Nota de abajo:", a, v => { a = { ...v }; pintar(); }, true);
        const s2 = selectorNota("Nota de arriba:", b, v => { b = { ...v }; pintar(); }, true);
        const botones = el("div", "bb-botones");
        botones.append(boton("▶ Seguidas", () => { const m = midis(); toca(m, 0.6); }),
            boton("▶ A la vez", () => toca(midis(), 0)));
        caja.append(s1, s2, res, detalle, botones);
        function midis() {
            const ma = 60 + PC[a.l] + a.a;
            let mb = 60 + PC[b.l] + b.a;
            const iv = intervalo(a, b);
            mb = ma + iv.semis + (iv.semis < 0 ? 12 : 0);
            return [ma, mb];
        }
        function pintar() {
            const iv = intervalo(a, b, a.l === b.l && pc(a) === pc(b) ? false : false);
            const cuenta = [];
            for (let k = 0; k < iv.dist; k++) cuenta.push(LETRAS[(a.l + k) % 7]);
            res.innerHTML = `De <b>${nombre(a)}</b> a <b>${nombre(b)}</b>: <b>${iv.largo}</b> (${iv.semis} semitono${iv.semis === 1 ? "" : "s"})`;
            detalle.innerHTML = `Distancia: ${cuenta.join(" – ")} son ${iv.dist} nota${iv.dist === 1 ? "" : "s"} → ${NOMBRE_DIST[iv.dist]}.` +
                (iv.semis === 6 ? " ¡Es un <b>tritono</b>!" : "");
        }
        pintar();
    }

    // ---------- Escalas ----------
    function marcaPaso(s) { return s === 1 ? "S" : s === 2 ? "T" : s === 3 ? "H" : s + "st"; }

    function escalaViva(caja) {
        const elige = caja.dataset.tipo === "elige";
        let tipo = elige ? "mayor" : caja.dataset.tipo;
        let raiz = leer(caja.dataset.raiz || (tipo.includes("men") ? "La" : "Do"));
        const cuerpo = el("div", "bb-escala-cuerpo");
        if (!caja.hasAttribute("data-fija")) caja.appendChild(selectorNota("Tónica:", raiz, v => { raiz = { ...v }; pintar(); }));
        if (elige) {
            const sel = el("div", "selector-raiz bb-selector");
            sel.appendChild(el("span", "selector-etiqueta", "Escala:"));
            const g = el("span", "grupo-botones");
            Object.entries(ESCALAS).forEach(([k, e]) => {
                const b = boton(e.nombre, () => { tipo = k; pintar(); }, "raiz-letra");
                b.dataset.tipo = k;
                g.appendChild(b);
            });
            sel.appendChild(g);
            caja.appendChild(sel);
        }
        caja.appendChild(cuerpo);
        function pintar() {
            caja.querySelectorAll("[data-tipo]").forEach(b => b.classList.toggle("activo", b.dataset.tipo === tipo));
            const grados = formula(tipo);
            const notas = grados.map(g => notaEnGrado(raiz, g));
            const conOctava = [...notas, notas[0]];
            const m = midisSubiendo(conOctava);
            const fila = el("div", "bb-escala-fila");
            conOctava.forEach((x, i) => {
                if (i > 0) {
                    const paso = m[i] - m[i - 1];
                    fila.appendChild(el("span", "bb-paso" + (paso === 1 ? " semitono" : paso === 3 ? " hueco" : ""), marcaPaso(paso)));
                }
                const g = i < grados.length ? grados[i] : "8";
                const nota = el("button", "bb-nota" + (x.a !== 0 ? " alterada" : ""),
                    `<span class="bb-nombre">${nombre(x)}</span><span class="bb-grado">${g}</span>`);
                nota.type = "button";
                nota.title = "Pulsa para oírla";
                nota.addEventListener("click", () => toca([m[i]]));
                fila.appendChild(nota);
            });
            const pasos = m.slice(1).map((v, i) => marcaPaso(v - m[i])).join(" – ");
            const raro = notas.some(x => Math.abs(x.a) > 1);
            cuerpo.innerHTML = "";
            cuerpo.appendChild(fila);
            const pie = el("p", "bb-pie-escala",
                `<b>${nombre(raiz)} ${ESCALAS[tipo].nombre.toLowerCase()}</b>` +
                ` · Estructura tonal: ${pasos} · Fórmula relativa: ${grados.join(" – ")}` +
                (raro ? `<br><span class="bb-aviso">Fíjate: salen notas con doble alteración. Por eso esta escala casi no se usa: se escribe con su enarmónica.</span>` : ""));
            cuerpo.appendChild(pie);
            const bot = el("div", "bb-botones");
            bot.appendChild(boton("▶ Escúchala", () => toca(m, 0.28)));
            const a = el("a", "", "Ver en el diccionario de escalas");
            a.removeAttribute("class");
            a.href = RAIZ + "escalas.html#" + encodeURIComponent(nombre(raiz) + "-" + ESCALAS[tipo].id);
            bot.appendChild(a);
            cuerpo.appendChild(bot);
        }
        pintar();
    }

    // ---------- Las quince escalas mayores ----------
    const TONALIDADES = [
        ["Dob", -7], ["Solb", -6], ["Reb", -5], ["Lab", -4], ["Mib", -3], ["Sib", -2], ["Fa", -1],
        ["Do", 0], ["Sol", 1], ["Re", 2], ["La", 3], ["Mi", 4], ["Si", 5], ["Fa#", 6], ["Do#", 7]];
    function tablaMayores(caja) {
        const filas = TONALIDADES.map(([t, k]) => {
            const notas = notasEscala(leer(t), "mayor");
            const celdas = notas.map(x => `<td class="${x.a ? "alterada" : ""}">${nombre(x)}</td>`).join("");
            const cuantas = k === 0 ? "—" : `${Math.abs(k)} ${k > 0 ? "♯" : "♭"}`;
            return `<tr${k === 0 ? ' class="destacada"' : ""}><th>${t} mayor</th>${celdas}<td class="bb-cuantas">${cuantas}</td></tr>`;
        }).join("");
        caja.innerHTML = `<div class="tabla-desliza"><table class="bb-tabla-escalas">
            <thead><tr><th>Escala</th><th>I</th><th>II</th><th>III</th><th>IV</th><th>V</th><th>VI</th><th>VII</th><th>Alt.</th></tr></thead>
            <tbody>${filas}</tbody></table></div>`;
    }

    // ---------- Campo armónico ----------
    function campoArmonico(caja) {
        const elige = caja.dataset.escala === "elige";
        let tipo = elige ? "mayor" : caja.dataset.escala;
        let raiz = leer(caja.dataset.raiz || (tipo === "mayor" ? "Do" : "La"));
        let tetradas = caja.dataset.tetradas === "si";
        if (!caja.hasAttribute("data-fija")) caja.appendChild(selectorNota("Tónica:", raiz, v => { raiz = { ...v }; pintar(); }));
        const opciones = el("div", "selector-raiz bb-selector");
        if (elige) {
            opciones.appendChild(el("span", "selector-etiqueta", "Escala:"));
            const g = el("span", "grupo-botones");
            ["mayor", "menor", "armonica", "melodica"].forEach(k => {
                const b = boton(ESCALAS[k].nombre, () => { tipo = k; pintar(); }, "raiz-letra");
                b.dataset.esc = k;
                g.appendChild(b);
            });
            opciones.appendChild(g);
        }
        const g2 = el("span", "grupo-botones bb-tipo-acordes");
        [["no", "Tríadas"], ["si", "Tétradas"]].forEach(([v, t]) => {
            const b = boton(t, () => { tetradas = v === "si"; pintar(); }, "raiz-letra");
            b.dataset.tet = v;
            g2.appendChild(b);
        });
        opciones.appendChild(g2);
        caja.appendChild(opciones);
        const rejilla = el("div", "bb-campo-rejilla");
        caja.appendChild(rejilla);
        const pie = el("p", "bb-pie-escala");
        caja.appendChild(pie);
        function pintar() {
            caja.querySelectorAll("[data-esc]").forEach(b => b.classList.toggle("activo", b.dataset.esc === tipo));
            caja.querySelectorAll("[data-tet]").forEach(b => b.classList.toggle("activo", (b.dataset.tet === "si") === tetradas));
            const notas = notasEscala(raiz, tipo);
            rejilla.innerHTML = "";
            const grados = [];
            notas.forEach((x, i) => {
                const acorde = [0, 2, 4, 6].slice(0, tetradas ? 4 : 3).map(k => notas[(i + k) % 7]);
                const t = tipoAcorde(acorde);
                const nom = nombre(x) + t[1];
                const gr = gradoRomano(raiz, x, i) + t[2];
                grados.push(gr);
                const m = midisSubiendo(acorde, 52);
                const tarjeta = el("button", "bb-acorde",
                    `<span class="bb-grado-acorde">${gr}</span><span class="bb-nombre-acorde">${nom}</span>` +
                    `<span class="bb-en">${nombreEn(x)}${t[1].replace("º", "°")}</span>` +
                    `<span class="bb-notas-acorde">${acorde.map(nombre).join(" – ")}</span>`);
                tarjeta.type = "button";
                tarjeta.title = "Pulsa para oírlo";
                tarjeta.addEventListener("click", () => toca(m, 0.04));
                rejilla.appendChild(tarjeta);
            });
            pie.innerHTML = `<b>${nombre(raiz)} ${ESCALAS[tipo].nombre.toLowerCase()}</b>: ${grados.join(" – ")}`;
        }
        pintar();
    }

    // ---------- Círculo de quintas ----------
    // Posición k (0 = arriba, Do; sentido horario = quintas)
    const MAYORES = ["Do", "Sol", "Re", "La", "Mi", "Si", "Fa#|Solb", "Do#|Reb", "Lab", "Mib", "Sib", "Fa"];
    const MAYORES_EN = ["C", "G", "D", "A", "E", "B", "F#|Gb", "C#|Db", "Ab", "Eb", "Bb", "F"];
    const MENORES = ["Lam", "Mim", "Sim", "Fa#m", "Do#m", "Sol#m", "Re#m|Mibm", "La#m|Sibm", "Fam", "Dom", "Solm", "Rem"];
    const MENORES_EN = ["Am", "Em", "Bm", "F#m", "C#m", "G#m", "D#m|Ebm", "A#m|Bbm", "Fm", "Cm", "Gm", "Dm"];
    const DISM = ["Siº", "Fa#º", "Do#º", "Sol#º", "Re#º", "La#º", "Faº", "Doº", "Solº", "Reº", "Laº", "Miº"];
    const DISM_EN = ["B°", "F#°", "C#°", "G#°", "D#°", "A#°", "F°", "C°", "G°", "D°", "A°", "E°"];
    // Tonalidad mayor escrita «de verdad» en cada posición (para sacar sus notas)
    const ESCRITA = ["Do", "Sol", "Re", "La", "Mi", "Si", "Fa#", "Reb", "Lab", "Mib", "Sib", "Fa"];
    const ESCRITA_ALT = { 6: "Solb", 7: "Do#" };

    function circulo(caja) {
        const anillos = Number(caja.dataset.anillos || 3);
        let sel = caja.hasAttribute("data-tonalidad") ? Number(caja.dataset.tonalidad) : 0;
        let ingles = false;
        let alterna = false;          // Fa# o Solb, Reb o Do#
        let modo = 0;                 // 0: se pulsó la mayor; 1: la menor
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "-210 -210 420 420");
        svg.setAttribute("class", "bb-circulo-svg");
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", "Círculo de quintas");
        const controles = el("div", "selector-raiz bb-selector bb-circulo-controles");
        const gCif = el("span", "grupo-botones");
        [["no", "Do Re Mi"], ["si", "C D E"]].forEach(([v, t]) => {
            const b = boton(t, () => { ingles = v === "si"; pintar(); }, "raiz-letra");
            b.dataset.cif = v;
            gCif.appendChild(b);
        });
        controles.append(el("span", "selector-etiqueta", "Cifrado:"), gCif);
        const info = el("div", "bb-circulo-info");
        caja.append(controles, svg, info);

        const RADIOS = [[200, 148], [148, 104], [104, 66]].slice(0, anillos);
        const sect = (r1, r2, k) => {
            const a1 = (k * 30 - 15 - 90) * Math.PI / 180, a2 = (k * 30 + 15 - 90) * Math.PI / 180;
            const p = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
            return `M ${p(r1, a1)} A ${r1} ${r1} 0 0 1 ${p(r1, a2)} L ${p(r2, a2)} A ${r2} ${r2} 0 0 0 ${p(r2, a1)} Z`;
        };
        const texto = (r, k, t, clase) => {
            const a = (k * 30 - 90) * Math.PI / 180;
            const x = r * Math.cos(a), y = r * Math.sin(a);
            const partes = t.split("|");
            const g = document.createElementNS(NS, "text");
            g.setAttribute("class", clase);
            g.setAttribute("x", x.toFixed(1));
            g.setAttribute("y", (y - (partes.length - 1) * 7).toFixed(1));
            partes.forEach((p, i) => {
                const s = document.createElementNS(NS, "tspan");
                s.setAttribute("x", x.toFixed(1));
                if (i) s.setAttribute("dy", "1.1em");
                s.textContent = p;
                g.appendChild(s);
            });
            return g;
        };
        // Función de cada casilla respecto a la tonalidad marcada
        function funcion(anillo, k) {
            const d = ((k - sel) % 12 + 12) % 12;
            if (anillo === 0) return d === 0 ? "tonica" : d === 11 ? "subdominante" : d === 1 ? "dominante" : "";
            if (anillo === 1) return d === 0 || d === 1 ? "tonica" : d === 11 ? "subdominante" : "";
            if (anillo === 2) return d === 0 ? "dominante" : "";
            return "";
        }
        function pintar() {
            controles.querySelectorAll("[data-cif]").forEach(b => b.classList.toggle("activo", (b.dataset.cif === "si") === ingles));
            svg.innerHTML = "";
            const listas = [ingles ? MAYORES_EN : MAYORES, ingles ? MENORES_EN : MENORES, ingles ? DISM_EN : DISM];
            RADIOS.forEach(([r1, r2], anillo) => {
                for (let k = 0; k < 12; k++) {
                    const f = funcion(anillo, k);
                    const p = document.createElementNS(NS, "path");
                    p.setAttribute("d", sect(r1, r2, k));
                    p.setAttribute("class", "bb-sector anillo-" + anillo + (f ? " " + f : ""));
                    p.dataset.k = k;
                    const nombreT = listas[anillo][k].replace("|", "/");
                    const t = document.createElementNS(NS, "title");
                    t.textContent = anillo === 2 ? nombreT : `Tonalidad de ${nombreT}${anillo === 0 ? " mayor" : ""}`;
                    p.appendChild(t);
                    if (anillo < 2) p.addEventListener("click", () => {
                        if (sel === k) alterna = !alterna; else alterna = false;
                        sel = k;
                        modo = anillo;
                        pintar();
                        tocarTonica(anillo, k);
                    });
                    svg.appendChild(p);
                    svg.appendChild(texto((r1 + r2) / 2, k, listas[anillo][k], "bb-texto anillo-" + anillo + (f ? " " + f : "")));
                }
            });
            pintarInfo();
        }
        function escritaDe(k) { return alterna && ESCRITA_ALT[k] ? ESCRITA_ALT[k] : ESCRITA[k]; }
        function tocarTonica(anillo, k) {
            const t = leer(escritaDe(k));
            const raizAcorde = anillo === 0 ? t : notaEnGrado(t, "6");
            const tipo = anillo === 0 ? "mayor" : "menor";
            const acorde = [notaEnGrado(raizAcorde, "1"), notaEnGrado(raizAcorde, tipo === "mayor" ? "3" : "b3"), notaEnGrado(raizAcorde, "5")];
            toca(midisSubiendo(acorde, 55), 0.04);
        }
        function pintarInfo() {
            const t = leer(escritaDe(sel));
            const notas = notasEscala(t, "mayor");
            const rel = notaEnGrado(t, "6");
            const N = ingles ? nombreEn : nombre;
            const alteradas = notas.filter(x => x.a !== 0);
            // en el orden del círculo
            const ordenS = ["Fa", "Do", "Sol", "Re", "La", "Mi", "Si"], ordenB = [...ordenS].reverse();
            const orden = alteradas.length && alteradas[0].a > 0 ? ordenS : ordenB;
            alteradas.sort((x, y) => orden.indexOf(LETRAS[x.l]) - orden.indexOf(LETRAS[y.l]));
            const orden7 = modo ? [5, 6, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];
            const acordes = orden7.map(i => {
                const tt = tipoAcorde([0, 2, 4].map(j => notas[(i + j) % 7]));
                return N(notas[i]) + (ingles ? tt[1].replace("º", "°") : tt[1]);
            });
            const enarm = ESCRITA_ALT[sel] ? ` <button type="button" class="bb-boton bb-enarmonica">Ver como ${ESCRITA_ALT[sel] === escritaDe(sel) ? ESCRITA[sel] : ESCRITA_ALT[sel]}</button>` : "";
            const titulo = modo ? `<b>${N(rel)} menor</b> · relativa mayor: <b>${N(t)} mayor</b>` : `<b>${N(t)} mayor</b> · relativa menor: <b>${N(rel)} menor</b>`;
            info.innerHTML = `<p class="bb-circulo-titulo">${titulo}${enarm}</p>
                <p>Notas: ${orden7.map(i => N(notas[i])).join(" – ")}</p>
                <p>Alteraciones: ${alteradas.length ? alteradas.length + " (" + alteradas.map(N).join(", ") + ")" : "ninguna"}</p>
                <p>Acordes: ${acordes.join(" – ")}</p>
                <p class="bb-leyenda"><span class="bb-ley tonica"></span> tónica <span class="bb-ley subdominante"></span> subdominante <span class="bb-ley dominante"></span> dominante</p>`;
            const be = info.querySelector(".bb-enarmonica");
            if (be) be.addEventListener("click", () => { alterna = !alterna; pintarInfo(); });
        }
        pintar();
    }

    // ---------- Filtro de nivel ----------
    function filtroNivel() {
        const NIV = { B: 1, M: 2, A: 3 };
        let max = 3;
        const aplicar = () => {
            document.querySelectorAll("[data-nivel]").forEach(s => s.classList.toggle("oculto", NIV[s.dataset.nivel] > max));
            document.querySelectorAll(".filtro-nivel button").forEach(b => b.classList.toggle("activo", Number(b.dataset.nivel) === max));
        };
        document.querySelectorAll(".filtro-nivel").forEach(caja => {
            caja.innerHTML = `<span class="selector-etiqueta">Ver:</span>`;
            [[1, "Básico"], [2, "Medio"], [3, "Avanzado"]].forEach(([k, t]) => {
                const b = boton(t, () => { max = k; aplicar(); }, "");
                b.dataset.nivel = k;
                caja.appendChild(b);
            });
        });
        aplicar();
    }

    // para las pruebas
    window.BASICO = { leer, nombre, intervalo, notasEscala, tipoAcorde, notaEnGrado };

    document.addEventListener("DOMContentLoaded", () => {
        prepararBotones();
        document.querySelectorAll(".bb-intervalo").forEach(calculadoraIntervalo);
        document.querySelectorAll(".bb-escala").forEach(escalaViva);
        document.querySelectorAll(".bb-tabla-mayores").forEach(tablaMayores);
        document.querySelectorAll(".bb-campo").forEach(campoArmonico);
        document.querySelectorAll(".bb-circulo").forEach(circulo);
    });
})();
