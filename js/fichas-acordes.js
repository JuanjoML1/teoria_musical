/* =====================================================
   fichas-acordes.js
   «E1 · Formación de acordes»: fichas de cada tipo de acorde,
   selector de nota, filtro de nivel y chuleta.

   En el HTML:
     <div class="selector-raiz"></div>          nota (Do…Si) y alteración (b, natural, #)
     <div class="filtro-nivel"></div>           botones Básico / Medio / Avanzado
                                                (Medio enseña B y M; Avanzado, todo)
     <div class="ficha-acorde" data-id="disminuido"></div>
     <div class="resumen-acordes" data-capitulo="triadas"></div>   tabla resumen
     <div class="chuleta-acordes"></div>        todos los acordes, con buscador
   Las secciones con data-nivel="M" o "A" se ocultan con el filtro.

   Cada ficha: nombre y cifrado, grados, notas bien escritas
   (Re+ = Re, Fa#, La#; Faº = Fa, Lab, Dob), piano, sonido y
   diagrama en el instrumento elegido, con enlace al diccionario.
   Requiere datos/formacion-acordes.js, motor-acordes.js,
   diagrama.js y sonido.js.
   ===================================================== */

(function () {
    // Notas que se pueden elegir: [latino, inglés, índice de letra (Do=0…Si=6), alteración]
    const RAICES = [
        ["Do", "C", 0, 0], ["Do#", "C#", 0, 1], ["Reb", "Db", 1, -1], ["Re", "D", 1, 0], ["Mib", "Eb", 2, -1],
        ["Mi", "E", 2, 0], ["Fa", "F", 3, 0], ["Fa#", "F#", 3, 1], ["Sol", "G", 4, 0], ["Lab", "Ab", 5, -1],
        ["La", "A", 5, 0], ["Sib", "Bb", 6, -1], ["Si", "B", 6, 0]
    ];
    const LETRAS = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
    const LETRAS_EN = ["C", "D", "E", "F", "G", "A", "B"];
    const PC_LETRA = [0, 2, 4, 5, 7, 9, 11];
    const SEMI_GRADO = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };
    const ALTERACION = { 0: "", 1: "#", 2: "##", 11: "b", 10: "bb" };
    const NIVELES = { B: 1, M: 2, A: 3 };

    let raiz = RAICES[0];   // [latino, inglés, índice de letra, alteración]

    function hacerRaiz(letra, alt) {
        const sufijo = alt > 0 ? "#" : (alt < 0 ? "b" : "");
        return [LETRAS[letra] + sufijo, LETRAS_EN[letra] + sufijo, letra, alt];
    }
    let nivelMaximo = 3;
    const RAIZ = (typeof RAIZ_SITIO === "string") ? RAIZ_SITIO : "../../";

    function tipoDe(id) {
        return TIPOS_FORMACION.find(t => t.id === id);
    }

    // Semitonos de un grado sobre la tónica ("b3" → 3, "9" → 14, "bb7" → 9)
    function analizarGrado(grado) {
        const m = grado.match(/^([#b]*)(\d+)$/);
        const alt = [...m[1]].reduce((s, c) => s + (c === "#" ? 1 : -1), 0);
        const n = Number(m[2]);
        const base = ((n - 1) % 7) + 1;
        return { n, base, semis: SEMI_GRADO[base] + alt + (n > 7 ? 12 : 0) };
    }

    function pcRaiz(r) {
        return (PC_LETRA[r[2]] + r[3] + 12) % 12;
    }

    // Nombre correcto de cada nota según su grado (la letra la marca el grado)
    function notaDeGrado(r, grado, ingles) {
        const g = analizarGrado(grado);
        const letra = (r[2] + g.base - 1) % 7;
        const pc = (pcRaiz(r) + g.semis) % 12;
        const dif = (pc - PC_LETRA[letra] + 12) % 12;
        return (ingles ? LETRAS_EN : LETRAS)[letra] + (ALTERACION[dif] ?? "?");
    }

    function cifrado(t, r, k = 0, ingles = false) {
        return (ingles ? r[1] : r[0]) + t.cifrado[k];
    }

    function nombreDiccionario(t, r) {
        return r[0] + t.cifrado[0];
    }

    // Piano de las octavas necesarias, con las notas del acorde encendidas
    function piano(semisAbs, nombres) {
        const ns = "http://www.w3.org/2000/svg";
        const maximo = Math.max(...semisAbs);
        const octavas = Math.max(2, Math.ceil((maximo + 1) / 12));
        const ancho = 20, alto = 74, negras = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${octavas * 7 * ancho + 1} ${alto + 18}`);
        svg.setAttribute("class", "piano-ficha");
        const encendida = new Map(semisAbs.map((s, i) => [s, nombres[i]]));
        const blancas = [], negrasL = [];
        for (let o = 0; o < octavas; o++) {
            [0, 2, 4, 5, 7, 9, 11].forEach((pc, k) => blancas.push({ s: o * 12 + pc, x: (o * 7 + k) * ancho }));
            Object.entries(negras).forEach(([pc, k]) => negrasL.push({ s: o * 12 + Number(pc), x: (o * 7 + k) * ancho + ancho * 0.68 }));
        }
        const tecla = (t, negra) => {
            const r = document.createElementNS(ns, "rect");
            r.setAttribute("x", t.x + 0.5);
            r.setAttribute("y", 0.5);
            r.setAttribute("width", negra ? ancho * 0.64 : ancho);
            r.setAttribute("height", negra ? alto * 0.6 : alto);
            r.setAttribute("rx", 2);
            r.setAttribute("class", (negra ? "negra" : "blanca") + (encendida.has(t.s) ? " encendida" : ""));
            svg.appendChild(r);
            if (encendida.has(t.s)) {
                const tx = document.createElementNS(ns, "text");
                tx.setAttribute("x", t.x + (negra ? ancho * 0.32 : ancho / 2) + 0.5);
                tx.setAttribute("y", alto + 13);
                tx.setAttribute("class", "nombre-tecla");
                tx.textContent = encendida.get(t.s);
                svg.appendChild(tx);
            }
        };
        blancas.forEach(t => tecla(t, false));
        negrasL.forEach(t => tecla(t, true));
        return svg;
    }

    function tocar(t, r) {
        const base = 48 + pcRaiz(r);
        const notas = t.grados.map(g => base + analizarGrado(g).semis);
        notas.forEach((n, i) => setTimeout(() => tocarNotas([n]), i * 280));
        setTimeout(() => tocarNotas(notas, 0.03), notas.length * 280 + 150);
    }

    /* Dos notas en dos cuerdas (seguidas o saltando una): para cada una de las
       dos cuerdas más graves que se pueda, la posición más cómoda.
       pcBajo: nota grave; semis: distancia hasta la aguda */
    function posicionesIntervalo(instrumento, pcBajo, semis) {
        const afin = INSTRUMENTOS[instrumento].afinacion;
        const n = afin.length;
        const resultado = [];
        for (let i = 0; i < n && resultado.length < 2; i++) {
            let mejor = null;
            for (let j = i + 1; j <= Math.min(n - 1, i + 2); j++) {
                for (let a = 0; a <= 12; a++) {
                    if ((afin[i] + a) % 12 !== pcBajo) continue;
                    const b = afin[i] + a + semis - afin[j];
                    if (b < 0 || b > 12 || Math.abs(b - a) > 3) continue;
                    const coste = Math.abs(b - a) + (j - i - 1) * 1.5 + Math.max(a, b) * 0.05;   // saltar cuerda, solo si compensa
                    if (!mejor || coste < mejor.coste) mejor = { i, j, a, b, coste };
                }
            }
            if (!mejor) continue;
            const trastes = afin.map((_, k) => k === mejor.i ? mejor.a : (k === mejor.j ? mejor.b : -1));
            const pisados = [mejor.a, mejor.b].filter(x => x > 0);
            const minimo = pisados.length ? Math.min(...pisados) : 0;
            const dedos = trastes.map(t => t > 0 ? t - minimo + 1 : 0);
            resultado.push({ cuerda: n - mejor.i, pos: { trastes, dedos } });
        }
        return resultado;
    }

    function instrumentoActual() {
        return typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    }

    function pintarFicha(caja) {
        const t = tipoDe(caja.dataset.id);
        if (!t) { caja.textContent = "¿?"; return; }
        const r = raiz;
        const instrumento = instrumentoActual();
        caja.id = caja.id || "ficha-" + t.id;
        const notas = t.grados.map(g => notaDeGrado(r, g));
        const otros = t.cifrado.slice(1).map((_, k) => cifrado(t, r, k + 1)).filter(x => x !== cifrado(t, r));
        const semisAbs = t.grados.map(g => pcRaiz(r) + analizarGrado(g).semis);

        caja.innerHTML = `
            <div class="ficha-cabecera">
                <p class="ficha-nombre">${t.nombre} <span class="nivel ${t.nivel.toLowerCase()}">${t.nivel}</span></p>
                <p class="ficha-cifrado"><b>${cifrado(t, r)}</b> <span class="en">(${cifrado(t, r, 0, true)})</span>${otros.length ? ` · también ${otros.join(", ")}` : ""}</p>
            </div>
            <div class="ficha-cuerpo">
                <div class="ficha-teoria">
                    <p class="ficha-grados">${t.grados.map(g => `<span>${g === "8" ? "1" : g}</span>`).join(" – ")}</p>
                    <p class="ficha-notas">${notas.join(" · ")}</p>
                    <div class="ficha-piano"></div>
                    <button type="button" class="ficha-oir">▶ Oír</button>
                </div>
                <div class="ficha-instrumento"></div>
            </div>`;
        caja.querySelector(".ficha-piano").appendChild(piano(semisAbs, notas));
        caja.querySelector(".ficha-oir").addEventListener("click", () => tocar(t, r));

        // Diagrama en el instrumento elegido
        const lado = caja.querySelector(".ficha-instrumento");
        const acorde = { raiz: pcRaiz(r), tipo: t.tipo, bajo: null, bemol: r[3] < 0 ? true : (r[3] > 0 ? false : null) };
        if (t.intervalo) {   // dos notas: posiciones en dos cuerdas, desde las dos cuerdas más graves
            const formas = posicionesIntervalo(instrumento, (pcRaiz(r) + analizarGrado(t.intervalo.bajo).semis) % 12, t.intervalo.semis);
            if (!formas.length) { lado.innerHTML = `<p class="ficha-sin">No hay una posición cómoda en tu instrumento.</p>`; return; }
            formas.forEach(f => {
                const fig = document.createElement("figure");
                fig.className = "ficha-dos-cuerdas";
                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "diagrama-sonoro";
                boton.title = "Pulsa para oírlo";
                boton.appendChild(dibujarDiagrama(f.pos, { instrumento, raiz: pcRaiz(r), tipo: "", modo: "dedos" }));
                boton.addEventListener("click", () => tocarPosicion(f.pos, instrumento));
                fig.appendChild(boton);
                const pie = document.createElement("figcaption");
                pie.textContent = `desde la ${f.cuerda}ª`;
                fig.appendChild(pie);
                lado.appendChild(fig);
            });
            return;
        }
        if (t.tipo === null) {   // no está en el diccionario
            lado.innerHTML = `<p class="ficha-sin">Este no lo vas a ver en el diccionario: escucha cómo suena en el piano.</p>`;
            return;
        }
        const pos = typeof posiciones === "function" ? posiciones(acorde, instrumento)[0] : null;
        if (pos) {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "diagrama-sonoro";
            boton.title = "Pulsa para oírlo";
            boton.appendChild(dibujarDiagrama(pos, { instrumento, raiz: acorde.raiz, tipo: t.tipo, modo: "intervalos" }));
            boton.addEventListener("click", () => tocarPosicion(pos, instrumento));
            lado.appendChild(boton);
        } else {
            lado.innerHTML = `<p class="ficha-sin">No hay una posición cómoda de este acorde en tu instrumento.</p>`;
        }
        const enlace = document.createElement("a");
        enlace.href = RAIZ + "acordes.html#" + encodeURIComponent(nombreDiccionario(t, r));
        enlace.className = "ficha-diccionario";
        enlace.textContent = pos ? "Todas las posiciones →" : "Buscar en el diccionario →";
        lado.appendChild(enlace);
    }

    // Tabla resumen de un capítulo
    function pintarResumen(caja) {
        const lista = TIPOS_FORMACION.filter(t => t.capitulo === caja.dataset.capitulo);
        caja.innerHTML = `<div class="tabla-desliza"><table class="tabla-resumen">
            <thead><tr><th>Acorde</th><th>Cifrado</th><th>Grados</th><th>En ${raiz[0]}</th><th>Nivel</th></tr></thead>
            <tbody>${lista.map(t => `<tr data-id="${t.id}"><td><a href="#ficha-${t.id}" data-nivel-ficha="${t.nivel}">${t.nombre}</a></td>
                <td>${t.cifrado.map(c => c || "—").join(" / ")}</td><td>${t.grados.map(g => g === "8" ? "1" : g).join(" – ")}</td>
                <td>${t.grados.map(g => notaDeGrado(raiz, g)).join(" · ")}</td>
                <td><span class="nivel ${t.nivel.toLowerCase()}">${t.nivel}</span></td></tr>`).join("")}</tbody>
        </table></div>`;
        // Si la ficha está oculta por el nivel elegido, al pulsar se abre su nivel (para «dar hambre»)
        caja.querySelectorAll("a[data-nivel-ficha]").forEach(a => a.addEventListener("click", () => {
            const n = NIVELES[a.dataset.nivelFicha];
            if (n > nivelMaximo) { nivelMaximo = n; aplicarNivel(); }
        }));
    }

    // Chuleta: todos los acordes del libro, con buscador
    function pintarChuleta(caja) {
        if (!caja.querySelector("input")) {
            caja.innerHTML = `<input type="search" class="buscador-chuleta" placeholder="Buscar: disminuido, maj7, sus4, b9…">
                <div class="tabla-desliza"><table class="tabla-resumen chuleta">
                <thead><tr><th>Acorde</th><th>Cifrado</th><th>Grados</th><th class="col-notas"></th><th>Nivel</th><th title="Capítulo">Cap.</th></tr></thead>
                <tbody></tbody></table></div>`;
            caja.querySelector("input").addEventListener("input", () => filtrarChuleta(caja));
        }
        caja.querySelector(".col-notas").textContent = "En " + raiz[0];
        const tbody = caja.querySelector("tbody");
        tbody.replaceChildren();
        TIPOS_FORMACION.forEach(t => {
            const cap = CAPITULOS_ACORDES.find(c => c.id === t.capitulo);
            const tr = document.createElement("tr");
            tr.dataset.id = t.id;
            tr.dataset.busca = [t.nombre, ...t.cifrado, ...t.grados, cap.titulo, cap.numero].join(" ").toLowerCase();
            const enlace = cap.hecho ? `<a href="${cap.archivo}#ficha-${t.id}" title="${cap.titulo}">${cap.numero}</a>` : `${cap.numero} <small>(pronto)</small>`;
            tr.title = "Pulsa para oírlo";
            tr.innerHTML = `<td>${t.nombre}</td>
                <td>${t.cifrado.map(c => c || "—").join(" / ")}</td><td>${t.grados.map(g => g === "8" ? "1" : g).join(" – ")}</td>
                <td>${t.grados.map(g => notaDeGrado(raiz, g)).join(" · ")}</td>
                <td><span class="nivel ${t.nivel.toLowerCase()}">${t.nivel}</span></td><td>${enlace}</td>`;
            tr.addEventListener("click", e => { if (!e.target.closest("a")) tocar(t, raiz); });
            tbody.appendChild(tr);
        });
        filtrarChuleta(caja);
    }

    function filtrarChuleta(caja) {
        const q = caja.querySelector("input").value.trim().toLowerCase();
        caja.querySelectorAll("tbody tr").forEach(tr => {
            const t = tipoDe(tr.dataset.id);
            const ok = (!q || tr.dataset.busca.includes(q)) && NIVELES[t.nivel] <= nivelMaximo;
            tr.classList.toggle("oculto", !ok);
        });
    }

    // ---------- Explorador de inversiones (Acordes con bajo) ----------
    const BASES_INVERSION = ["mayor", "menor", "7", "maj7", "m7"];
    const NOMBRES_INVERSION = ["Posición fundamental", "Primera inversión", "Segunda inversión", "Tercera inversión"];
    const QUE_HAY_ABAJO = ["la tónica", "la tercera", "la quinta", "la séptima"];

    function pintarInversiones(caja) {
        if (!caja.querySelector(".inv-bases")) {
            caja.innerHTML = `<div class="cambios-fila"><span class="cambios-etiqueta">Acorde</span><div class="cambios-cada inv-bases"></div></div>
                <div class="cambios-fila"><span class="cambios-etiqueta">Bajo</span><div class="cambios-cada inv-estados"></div></div>
                <div class="ficha-acorde inv-resultado"></div>`;
            caja.dataset.base = caja.dataset.base || "mayor";
            caja.dataset.inversion = caja.dataset.inversion || "1";
        }
        const t = tipoDe(caja.dataset.base);
        let inv = Math.min(Number(caja.dataset.inversion), t.grados.length - 1);
        const bases = caja.querySelector(".inv-bases");
        bases.replaceChildren(...BASES_INVERSION.map(id => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = raiz[0] + tipoDe(id).cifrado[0];
            b.classList.toggle("activo", id === caja.dataset.base);
            b.addEventListener("click", () => { caja.dataset.base = id; pintarInversiones(caja); });
            return b;
        }));
        const estados = caja.querySelector(".inv-estados");
        estados.replaceChildren(...t.grados.map((g, k) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = NOMBRES_INVERSION[k].replace("Posición fundamental", "Fundamental");
            b.classList.toggle("activo", k === inv);
            b.addEventListener("click", () => { caja.dataset.inversion = k; pintarInversiones(caja); });
            return b;
        }));

        // Notas: el bajo abajo y el resto por encima
        const notas = t.grados.map(g => notaDeGrado(raiz, g));
        const semis = t.grados.map(g => analizarGrado(g).semis);
        const orden = [...semis.keys()].slice(inv).concat([...semis.keys()].slice(0, inv));
        const pcR = pcRaiz(raiz);
        let previo = -1;
        const semisAbs = orden.map(k => { let v = pcR + semis[k]; while (v <= previo) v += 12; previo = v; return v; });
        const nombresOrden = orden.map(k => notas[k]);
        const bajoNombre = notas[inv];
        const nombre = raiz[0] + t.cifrado[0] + (inv ? "/" + bajoNombre : "");
        const res = caja.querySelector(".inv-resultado");
        res.innerHTML = `<div class="ficha-cabecera"><p class="ficha-nombre">${NOMBRES_INVERSION[inv]}</p>
                <p class="ficha-cifrado"><b>${nombre}</b> <span class="en">— ${QUE_HAY_ABAJO[inv]} en el bajo</span></p></div>
            <div class="ficha-cuerpo"><div class="ficha-teoria">
                <p class="ficha-notas">De grave a agudo: ${nombresOrden.join(" · ")}</p>
                <div class="ficha-piano"></div>
                <button type="button" class="ficha-oir">▶ Oír</button>
            </div><div class="ficha-instrumento"></div></div>`;
        res.querySelector(".ficha-piano").appendChild(piano(semisAbs, nombresOrden));
        res.querySelector(".ficha-oir").addEventListener("click", () => {
            const midis = semisAbs.map(v => 48 + v);
            midis.forEach((n, i) => setTimeout(() => tocarNotas([n]), i * 280));
            setTimeout(() => tocarNotas(midis, 0.03), midis.length * 280 + 150);
        });
        const instrumento = instrumentoActual();
        const bajoPc = (pcR + semis[inv]) % 12;
        const acorde = { raiz: pcR, tipo: t.tipo, bajo: inv ? bajoPc : null, bemol: raiz[3] < 0 ? true : null };
        const pos = posiciones(acorde, instrumento)[0];
        const lado = res.querySelector(".ficha-instrumento");
        if (pos && !pos.faltaBajo) {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "diagrama-sonoro";
            boton.appendChild(dibujarDiagrama(pos, { instrumento, raiz: pcR, tipo: t.tipo, modo: "intervalos" }));
            boton.addEventListener("click", () => tocarPosicion(pos, instrumento));
            lado.appendChild(boton);
        } else {
            lado.innerHTML = `<p class="ficha-sin">No hay una posición cómoda con este bajo en tu instrumento.</p>`;
        }
    }

    // ---------- Secuencia de acordes (escuchar una progresión) ----------
    function pintarSecuencia(caja) {
        const lista = caja.dataset.acordes.trim().split(/\s+/).map(c => leerCifrado(c)).filter(Boolean);
        const instrumento = instrumentoActual();
        caja.replaceChildren();
        const fila = document.createElement("div");
        fila.className = "secuencia-fila";
        const posiciones_ = lista.map(a => posiciones(a, instrumento)[0]);
        lista.forEach((a, k) => {
            const fig = document.createElement("figure");
            fig.className = "secuencia-acorde";
            const pos = posiciones_[k];
            const nombre = document.createElement("figcaption");
            nombre.textContent = escribirCifrado(a, "latino");
            fig.appendChild(nombre);
            if (pos) {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "diagrama-sonoro";
                b.appendChild(dibujarDiagrama(pos, { instrumento, raiz: a.raiz, tipo: a.tipo, modo: "dedos" }));
                b.addEventListener("click", () => tocarPosicion(pos, instrumento));
                fig.appendChild(b);
            }
            fila.appendChild(fig);
        });
        const play = document.createElement("button");
        play.type = "button";
        play.className = "ficha-oir";
        play.textContent = "▶ Oír la secuencia";
        play.addEventListener("click", () => {
            posiciones_.forEach((pos, k) => setTimeout(() => {
                caja.querySelectorAll(".secuencia-acorde").forEach((f, j) => f.classList.toggle("activa", j === k));
                if (pos) tocarPosicion(pos, instrumento);
            }, k * 1300));
            setTimeout(() => caja.querySelectorAll(".secuencia-acorde").forEach(f => f.classList.remove("activa")), posiciones_.length * 1300);
        });
        caja.appendChild(fila);
        caja.appendChild(play);
    }

    function pintarTodo() {
        document.querySelectorAll(".explorador-inversiones").forEach(pintarInversiones);
        document.querySelectorAll(".secuencia-acordes").forEach(pintarSecuencia);
        document.querySelectorAll(".ficha-acorde:not(.inv-resultado)").forEach(pintarFicha);
        document.querySelectorAll(".resumen-acordes").forEach(pintarResumen);
        document.querySelectorAll(".chuleta-acordes").forEach(pintarChuleta);
        document.querySelectorAll(".selector-raiz .raiz-letra").forEach(b => b.classList.toggle("activo", Number(b.dataset.letra) === raiz[2]));
        document.querySelectorAll(".selector-raiz .raiz-alt").forEach(b => b.classList.toggle("activo", Number(b.dataset.alt) === raiz[3]));
    }

    function aplicarNivel() {
        document.querySelectorAll("[data-nivel]").forEach(s =>
            s.classList.toggle("oculto", NIVELES[s.dataset.nivel] > nivelMaximo));
        document.querySelectorAll(".ficha-acorde[data-id]").forEach(f => {
            const t = tipoDe(f.dataset.id);
            if (t) f.classList.toggle("oculto", NIVELES[t.nivel] > nivelMaximo);
        });
        document.querySelectorAll(".chuleta-acordes").forEach(filtrarChuleta);
        document.querySelectorAll(".filtro-nivel button").forEach(b =>
            b.classList.toggle("activo", Number(b.dataset.nivel) === nivelMaximo));
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".selector-raiz").forEach(caja => {
            caja.innerHTML = `<span class="selector-etiqueta">Construye los acordes sobre:</span>
                <span class="grupo-botones raiz-letras"></span><span class="grupo-botones raiz-alts"></span>`;
            LETRAS.forEach((nombre, k) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "raiz-letra";
                b.dataset.letra = k;
                b.textContent = nombre;
                b.addEventListener("click", () => { raiz = hacerRaiz(k, raiz[3]); pintarTodo(); });
                caja.querySelector(".raiz-letras").appendChild(b);
            });
            [[-1, "♭"], [0, "♮"], [1, "♯"]].forEach(([alt, signo]) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "raiz-alt";
                b.dataset.alt = alt;
                b.textContent = signo;
                b.title = ["bemol", "natural", "sostenido"][alt + 1];
                b.addEventListener("click", () => { raiz = hacerRaiz(raiz[2], alt); pintarTodo(); });
                caja.querySelector(".raiz-alts").appendChild(b);
            });
        });
        document.querySelectorAll(".filtro-nivel").forEach(caja => {
            caja.innerHTML = `<span class="selector-etiqueta">Ver:</span>`;
            [[1, "Básico"], [2, "Medio"], [3, "Avanzado"]].forEach(([n, texto]) => {
                const b = document.createElement("button");
                b.type = "button";
                b.dataset.nivel = n;
                b.textContent = texto;
                b.addEventListener("click", () => { nivelMaximo = n; aplicarNivel(); });
                caja.appendChild(b);
            });
        });
        pintarTodo();
        aplicarNivel();
    });
    document.addEventListener("preferencia", e => {
        if (e.detail.nombre !== "instrumento") return;
        document.querySelectorAll(".ficha-acorde:not(.inv-resultado)").forEach(pintarFicha);
        document.querySelectorAll(".explorador-inversiones").forEach(pintarInversiones);
        document.querySelectorAll(".secuencia-acordes").forEach(pintarSecuencia);
    });
})();
