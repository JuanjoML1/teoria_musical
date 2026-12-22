/* =====================================================
   encuentra-nota.js
   Practica: «Encuentra la nota». Te pide una nota y la
   buscas en el mástil del instrumento elegido.
   Requiere preferencias.js, motor-acordes.js, diagrama.js
   (svgEl) y sonido.js.
   ===================================================== */

(function () {
    const caja = document.querySelector(".encuentra-nota");
    if (!caja) return;

    const NATURALES = [0, 2, 4, 5, 7, 9, 11];
    const CLAVE = "teoria-encuentra-nota";
    const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
    const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(op)); } catch (e) { /* sin almacenamiento */ } };

    const op = Object.assign({ modo: "una", hasta: 5, alteraciones: false, notacion: "latino", sonido: true, apagadas: {} }, leer());
    let objetivo = null, anterior = null, encontrados = new Set(), fallosNota = 0, esperando = false;
    const marcador = { aciertos: 0, fallos: 0, racha: 0, mejor: 0 };

    const instrumento = () => preferenciaActual("instrumento");
    const afinacion = () => INSTRUMENTOS[instrumento()].afinacion;
    const pc = m => ((m % 12) + 12) % 12;
    // Cuerdas activas (por índice, 0 = la más grave del dibujo); se guardan por instrumento
    const activa = c => !(op.apagadas[instrumento()] || []).includes(c);

    function nombre(p) {
        const sost = nombreNota(p, op.notacion, false), bem = nombreNota(p, op.notacion, true);
        return sost === bem ? sost : `${sost} / ${bem}`;
    }

    /* ---------- Interfaz ---------- */
    caja.innerHTML = `
        <div class="en-cabecera">
            <p class="en-objetivo"><span>Busca</span> <b class="en-nota">…</b> <span class="en-quedan"></span></p>
            <p class="en-marcador" aria-live="polite"></p>
        </div>
        <div class="caja-mapa-arpegio"><div class="en-mastil"></div></div>
        <div class="en-acciones">
            <button type="button" class="en-pasar">Pasar</button>
            <button type="button" class="en-reiniciar">Reiniciar marcador</button>
        </div>
        <div class="en-opciones">
            <div class="en-fila"><span>Encontrarla</span><div class="botones-mapa" data-op="modo"></div></div>
            <div class="en-fila"><span>Trastes</span><div class="botones-mapa" data-op="hasta"></div></div>
            <div class="en-fila"><span>Notas</span><div class="botones-mapa" data-op="alteraciones"></div></div>
            <div class="en-fila"><span>Nombres</span><div class="botones-mapa" data-op="notacion"></div></div>
            <div class="en-fila"><span>Sonido</span><div class="botones-mapa" data-op="sonido"></div></div>
            <div class="en-fila"><span>Cuerdas</span><div class="botones-mapa en-cuerdas"></div></div>
        </div>`;
    const $ = s => caja.querySelector(s);

    const OPCIONES = {
        modo: [["una", "Una vez"], ["todas", "Todas"]],
        hasta: [[5, "Hasta el 5"], [7, "Hasta el 7"], [12, "Hasta el 12"]],
        alteraciones: [[false, "Naturales"], [true, "Todas"]],
        notacion: [["latino", "Do Re Mi"], ["ingles", "C D E"]],
        sonido: [[true, "Sí"], [false, "No"]]
    };
    Object.entries(OPCIONES).forEach(([clave, lista]) => {
        const grupo = caja.querySelector(`[data-op="${clave}"]`);
        lista.forEach(([valor, texto]) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = texto;
            b.addEventListener("click", () => {
                op[clave] = valor;
                guardar();
                pintarOpciones();
                if (clave === "notacion" || clave === "sonido") pintarObjetivo(); else nuevaNota();
            });
            grupo.appendChild(b);
        });
    });

    function pintarOpciones() {
        Object.entries(OPCIONES).forEach(([clave, lista]) => {
            caja.querySelectorAll(`[data-op="${clave}"] button`).forEach((b, k) => b.classList.toggle("activo", lista[k][0] === op[clave]));
        });
        // Cuerdas del instrumento: de la más grave del dibujo (abajo) a la 1ª
        const afin = afinacion(), n = afin.length;
        const cont = $(".en-cuerdas");
        cont.replaceChildren();
        for (let c = n - 1; c >= 0; c--) {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = `${n - c}ª ${nombreNota(pc(afin[c]), op.notacion)}`;
            b.classList.toggle("activo", activa(c));
            b.addEventListener("click", () => {
                const lista = new Set(op.apagadas[instrumento()] || []);
                if (lista.has(c)) lista.delete(c);
                else if (n - lista.size > 1) lista.add(c);   // al menos una cuerda
                op.apagadas[instrumento()] = [...lista];
                guardar();
                pintarOpciones();
                nuevaNota();
            });
            cont.appendChild(b);
        }
    }

    /* ---------- Mástil ---------- */
    const col = 38, c0 = 52, fila = 28, my = 22;
    let svg = null;

    function sitios(p) {
        const afin = afinacion(), res = [];
        afin.forEach((m, c) => {
            if (!activa(c)) return;
            for (let t = 0; t <= op.hasta; t++) if (pc(m + t) === p) res.push({ c, t, midi: m + t });
        });
        return res;
    }

    function xDe(t) { return t === 0 ? c0 - 16 : c0 + col * (t - 0.5); }
    function yDe(c) { return my + fila * (afinacion().length - 1 - c); }

    function pintarMastil() {
        const afin = afinacion(), n = afin.length;
        const ancho = c0 + col * op.hasta + 20, alto = my + fila * (n - 1) + 32;
        svg = svgEl("svg", { viewBox: `0 0 ${ancho} ${alto}`, class: "mapa-arpegio en-svg", role: "img", "aria-label": "Mástil" });
        // A su tamaño natural (sin estirarse a todo el ancho), y en el móvil cabe o se desliza
        svg.style.width = Math.round(ancho * 1.25) + "px";
        svg.style.maxWidth = "100%";
        svg.style.minWidth = op.hasta > 7 ? "460px" : "0";
        for (let t = 0; t <= op.hasta; t++) {
            const x = c0 + col * t;
            svg.appendChild(svgEl("line", { x1: x, x2: x, y1: my, y2: my + fila * (n - 1), class: t === 0 ? "cejuela-h" : "traste" }));
            if (t > 0) svg.appendChild(svgEl("text", {
                x: x - col / 2, y: my + fila * (n - 1) + 24,
                class: "num-traste" + ([3, 5, 7, 9, 12].includes(t) ? " marca" : "")
            }, t));
        }
        for (let c = 0; c < n; c++) {
            const y = yDe(c);
            svg.appendChild(svgEl("line", { x1: c0, x2: c0 + col * op.hasta, y1: y, y2: y, class: "cuerda" + (activa(c) ? "" : " apagada") }));
            svg.appendChild(svgEl("text", { x: 2, y: y + 5, class: "nombre-cuerda" + (activa(c) ? "" : " apagada") }, (n - c) + "ª"));
            if (!activa(c)) continue;
            for (let t = 0; t <= op.hasta; t++) {
                const x0 = t === 0 ? c0 - 32 : c0 + col * (t - 1);
                const r = svgEl("rect", { x: x0, y: y - fila / 2, width: t === 0 ? 32 : col, height: fila, class: "en-casilla" });
                r.addEventListener("click", () => pulsar(c, t));
                svg.appendChild(r);
            }
        }
        $(".en-mastil").replaceChildren(svg);
    }

    function punto(c, t, clase, texto) {
        const g = svgEl("g", { class: "en-punto " + clase });
        g.appendChild(svgEl("circle", { cx: xDe(t), cy: yDe(c), r: t === 0 ? 11 : 12 }));
        const largo = texto.length;
        g.appendChild(svgEl("text", { x: xDe(t), y: yDe(c) + 4, class: "etiqueta" + (largo > 2 ? " larga" : (largo > 1 ? " media" : "")) }, texto));
        svg.appendChild(g);
        return g;
    }

    /* ---------- Juego ---------- */
    function pintarObjetivo() {
        $(".en-nota").textContent = objetivo === null ? "…" : nombre(objetivo);
        const total = objetivo === null ? 0 : sitios(objetivo).length;
        $(".en-quedan").textContent = op.modo === "todas" && objetivo !== null
            ? `· te ${total - encontrados.size === 1 ? "queda" : "quedan"} ${total - encontrados.size}` : "";
        $(".en-marcador").innerHTML = `Aciertos <b>${marcador.aciertos}</b> · Fallos <b>${marcador.fallos}</b> · ` +
            `Racha <b>${marcador.racha}</b> · Mejor racha <b>${marcador.mejor}</b>`;
    }

    function nuevaNota() {
        pintarMastil();
        const afin = afinacion();
        const posibles = new Set();
        afin.forEach((m, c) => { if (activa(c)) for (let t = 0; t <= op.hasta; t++) posibles.add(pc(m + t)); });
        let pool = [...posibles].filter(p => op.alteraciones || NATURALES.includes(p));
        if (pool.length > 1) pool = pool.filter(p => p !== anterior);
        objetivo = pool[Math.floor(Math.random() * pool.length)];
        anterior = objetivo;
        encontrados = new Set();
        fallosNota = 0;
        esperando = false;
        pintarObjetivo();
    }

    function sonar(m) { if (op.sonido) tocarNotas([m]); }

    function pulsar(c, t) {
        if (esperando || objetivo === null) return;
        const m = afinacion()[c] + t, clave = c + "-" + t;
        if (encontrados.has(clave)) return;
        sonar(m);
        if (pc(m) === objetivo) {
            encontrados.add(clave);
            punto(c, t, "acierto", nombreNota(pc(m), op.notacion, false));
            const total = sitios(objetivo).length;
            if (op.modo === "una" || encontrados.size >= total) terminar(true);
            else pintarObjetivo();
        } else {
            marcador.fallos++;
            fallosNota++;
            marcador.racha = 0;
            const g = punto(c, t, "fallo", nombreNota(pc(m), op.notacion, false));
            setTimeout(() => g.remove(), 900);
            pintarObjetivo();
        }
    }

    function terminar(acierto) {
        esperando = true;
        if (acierto) {
            marcador.aciertos++;
            if (fallosNota === 0) { marcador.racha++; marcador.mejor = Math.max(marcador.mejor, marcador.racha); }
        }
        pintarObjetivo();
        // En «Una vez», enseña también los otros sitios donde estaba
        sitios(objetivo).forEach(s => { if (!encontrados.has(s.c + "-" + s.t)) punto(s.c, s.t, "pista", nombreNota(objetivo, op.notacion, false)); });
        setTimeout(nuevaNota, acierto ? 1100 : 1800);
    }

    $(".en-pasar").addEventListener("click", () => {
        if (esperando) return;
        marcador.racha = 0;
        terminar(false);
    });
    $(".en-reiniciar").addEventListener("click", () => {
        Object.assign(marcador, { aciertos: 0, fallos: 0, racha: 0, mejor: 0 });
        pintarObjetivo();
    });

    document.addEventListener("preferencia", e => {
        if (e.detail.nombre === "instrumento") { pintarOpciones(); nuevaNota(); }
    });

    pintarOpciones();
    nuevaNota();
})();
