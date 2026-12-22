/* =====================================================
   caja-ritmos.js
   Caja de ritmos: una cuadrícula con los elementos de la
   batería (filas) y los pasos del compás (columnas).
   - Compases 2/4, 3/4, 4/4, 5/4, 6/8, 9/8 y 12/8.
   - Subdivisión del compás y, pulso a pulso, tresillos.
   - Cada casilla: golpe, acento o nota fantasma.
   - Patrones geométricos: ritmo euclídeo, cada n pasos y girar,
     con el ritmo dibujado en un círculo (se puede ocultar).
   - Pentagrama con notación de batería (abcjs; se puede ocultar).
   - El código de Ritmos.xlsx (H<8> S2^4^ K1^3^) para copiar y pegar,
     y la lista de mis ritmos (datos/ritmos-bateria.js).
   Uso: <div class="caja-ritmos"></div>
   ===================================================== */

(function () {
    /* ---------- Elementos de la batería ----------
       id: la letra del código · nota y cabeza: dónde y cómo va en el pentagrama
       voz 2: los pies (plicas abajo) · color: el del círculo */
    const FAMILIAS = [
        { id: "platos", nombre: "Platos" }, { id: "cajabombo", nombre: "Caja y bombo" },
        { id: "toms", nombre: "Toms" }, { id: "percusion", nombre: "Percusión" }
    ];
    const ELEMENTOS = [
        { id: "P", nombre: "Crash", familia: "platos", nota: "a", cabeza: "x", gm: "crash-cymbal-1", color: "#c9a000" },
        { id: "Z", nombre: "Splash", familia: "platos", nota: "b", cabeza: "x", gm: "splash-cymbal", color: "#dfb92c" },
        { id: "R", nombre: "Ride", familia: "platos", nota: "f", cabeza: "x", gm: "ride-cymbal-1", color: "#a88400" },
        { id: "H", nombre: "Charles", familia: "platos", nota: "g", cabeza: "x", gm: "closed-hi-hat", color: "#2471a3" },
        { id: "S", nombre: "Caja", familia: "cajabombo", nota: "c", gm: "acoustic-snare", color: "#c0392b" },
        { id: "K", nombre: "Bombo", familia: "cajabombo", nota: "F", voz: 2, gm: "bass-drum-1", color: "#1e8449" },
        { id: "A", nombre: "Tom 1", familia: "toms", nota: "e", gm: "high-tom", color: "#a569bd" },
        { id: "B", nombre: "Tom 2", familia: "toms", nota: "d", gm: "low-mid-tom", color: "#8e44ad" },
        { id: "F", nombre: "Suelo (goliat)", corto: "Suelo", familia: "toms", nota: "A", gm: "low-floor-tom", color: "#6c3483" },
        { id: "T", nombre: "Pandereta", familia: "percusion", nota: "c'", cabeza: "harmonic", gm: "tambourine", color: "#7b7d7d" },
        { id: "C", nombre: "Cencerro", familia: "percusion", nota: "d'", cabeza: "triangle", gm: "cowbell", color: "#5d6d7e" },
        { id: "W", nombre: "Caja china", familia: "percusion", nota: "e'", gm: "hi-wood-block", color: "#9c640c" },
        { id: "M", nombre: "Manos (D / I)", familia: "percusion", manos: true, color: "#99a3a4" }
    ];
    // Formas de tocar propias de un elemento: van en su misma fila.
    // letra: la del código (O charles abierto, L charles con el pie, X aro) · marca: lo que se ve en la casilla
    const EXTRAS = {
        H: [{ v: "o", nombre: "Abierto", letra: "O", nota: "g", cabeza: "x", abierto: true, marca: "○" },
            { v: "p", nombre: "Con el pie", letra: "L", nota: "D", cabeza: "x", voz: 2, gm: "pedal-hi-hat", marca: "pie" }],
        S: [{ v: "r", nombre: "Aro", letra: "X", nota: "B", cabeza: "x", gm: "side-stick", marca: "aro" }]
    };
    const POR_LETRA_EXTRA = {};
    Object.entries(EXTRAS).forEach(([id, l]) => l.forEach(x => { POR_LETRA_EXTRA[x.letra] = { id, v: x.v }; }));
    function extraDe(id, v) { return (EXTRAS[id] || []).find(x => x.v === v); }
    // Qué suena y cómo se escribe un golpe de la fila id con valor v
    function golpeDe(id, v) {
        const x = extraDe(id, v), el = POR_ID[id];
        return x ? { nota: x.nota, voz: x.voz || 1, sonido: x.letra, abierto: !!x.abierto }
            : { nota: el.nota, voz: el.voz || 1, sonido: id, abierto: false };
    }
    function fuerza(v) { return v === ">" ? 1 : v === "m" ? 0.95 : v === "g" ? 0.28 : 0.68; }
    // El rim-shot (parche y aro a la vez) solo existe en la caja y los toms; en lo demás, es un golpe normal
    const CON_RIM = ["S", "A", "B", "F"];
    const POR_ID = Object.fromEntries(ELEMENTOS.map(e => [e.id, e]));

    const COMPASES = {
        "2/4": { pulsos: 2, ternario: false }, "3/4": { pulsos: 3, ternario: false },
        "4/4": { pulsos: 4, ternario: false }, "5/4": { pulsos: 5, ternario: false },
        "6/8": { pulsos: 2, ternario: true }, "9/8": { pulsos: 3, ternario: true },
        "12/8": { pulsos: 4, ternario: true }
    };
    // Subdivisiones del pulso que se pueden elegir
    const SUBDIV_BINARIO = [[1, "Negras"], [2, "Corcheas"], [3, "Tresillos"], [4, "Semicorcheas"], [6, "Seisillos"]];
    const SUBDIV_TERNARIO = [[1, "Negras con puntillo"], [3, "Corcheas"], [6, "Semicorcheas"]];
    // Nombre de cada parte del pulso (para contar y para el código)
    const PARTES = { 1: ["^"], 2: ["^", "+"], 3: ["p", "t", "k"], 4: ["^", "e", "+", "a"], 6: ["^", "", "", "", "", ""] };
    const CUENTA = { 1: [""], 2: ["", "y"], 3: ["", "p", "t"], 4: ["", "e", "y", "a"], 6: ["", "", "", "", "", ""] };

    const VALORES = ["", "x", ">", "g"];         // nada, golpe, acento, fantasma
    const MANOS = ["", "D", "I"];

    const POR_DEFECTO = {
        compas: "4/4", base: 2, pulsos: [2, 2, 2, 2], bpm: 90,
        filas: ["H", "S", "K"],
        celdas: {}, verGeometria: false, verPentagrama: true
    };

    /* ---------- Almacenamiento ---------- */
    function leer(clave, def) { try { const v = JSON.parse(localStorage.getItem(clave)); return v ?? def; } catch (e) { return def; } }
    function escribir(clave, v) { try { localStorage.setItem(clave, JSON.stringify(v)); } catch (e) { /* nada */ } }

    /* ---------- Sonidos (sintetizados) ---------- */
    let ctx = null, ruido = null;
    function audio() {
        if (!ctx) {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
            const d = ruido.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === "suspended") ctx.resume();
        return ctx;
    }
    function env(t, g, dur) {
        const v = ctx.createGain();
        v.gain.setValueAtTime(0.0001, t);
        v.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + 0.003);
        v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        v.connect(ctx.destination);
        return v;
    }
    function tono(t, f, fFin, tipo, dur, g) {
        const o = ctx.createOscillator();
        o.type = tipo;
        o.frequency.setValueAtTime(f, t);
        if (fFin) o.frequency.exponentialRampToValueAtTime(fFin, t + dur * 0.8);
        o.connect(env(t, g, dur));
        o.start(t); o.stop(t + dur + 0.02);
    }
    function ruidoF(t, dur, g, tipo, f, q) {
        const s = ctx.createBufferSource();
        s.buffer = ruido;
        const fl = ctx.createBiquadFilter();
        fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || 1;
        s.connect(fl); fl.connect(env(t, g, dur));
        s.start(t, Math.random()); s.stop(t + dur + 0.02);
    }
    function metal(t, dur, g, base) {
        // varios osciladores cuadrados desafinados, filtrados: suena a plato
        const fl = ctx.createBiquadFilter();
        fl.type = "highpass"; fl.frequency.value = 6000;
        const v = env(t, g, dur);
        fl.connect(v);
        [2, 3, 4.16, 5.43, 6.79, 8.21].forEach(k => {
            const o = ctx.createOscillator();
            o.type = "square"; o.frequency.value = base * k;
            o.connect(fl); o.start(t); o.stop(t + dur + 0.02);
        });
    }
    function sonar(id, t, g) {
        switch (id) {
            case "K": tono(t, 140, 45, "sine", 0.35, g * 1.4); break;
            case "S": tono(t, 190, 160, "triangle", 0.12, g * 0.5); ruidoF(t, 0.18, g * 0.6, "highpass", 1500); break;
            case "X": ruidoF(t, 0.05, g * 0.7, "bandpass", 2200, 4); tono(t, 900, 700, "square", 0.03, g * 0.15); break;
            case "H": metal(t, 0.05, g * 0.35, 40); ruidoF(t, 0.04, g * 0.25, "highpass", 8000); break;
            case "O": metal(t, 0.35, g * 0.3, 40); ruidoF(t, 0.3, g * 0.2, "highpass", 7000); break;
            case "L": metal(t, 0.04, g * 0.25, 40); break;
            case "R": metal(t, 0.6, g * 0.18, 60); tono(t, 520, 0, "sine", 0.5, g * 0.05); break;
            case "P": ruidoF(t, 1.3, g * 0.5, "highpass", 4000); metal(t, 1.0, g * 0.15, 45); break;
            case "Z": ruidoF(t, 0.5, g * 0.45, "highpass", 6000); metal(t, 0.4, g * 0.12, 55); break;
            case "A": tono(t, 260, 200, "sine", 0.3, g); break;
            case "B": tono(t, 200, 150, "sine", 0.32, g); break;
            case "F": tono(t, 120, 85, "sine", 0.45, g * 1.1); break;
            case "T": [0, 0.012, 0.025].forEach(d => ruidoF(t + d, 0.09, g * 0.35, "highpass", 9000)); break;
            case "C": {
                const fl = ctx.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = 800; fl.Q.value = 3;
                fl.connect(env(t, g * 0.6, 0.25));
                [540, 800].forEach(f => { const o = ctx.createOscillator(); o.type = "square"; o.frequency.value = f; o.connect(fl); o.start(t); o.stop(t + 0.27); });
                break;
            }
            case "W": {
                const fl = ctx.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = 1100; fl.Q.value = 6;
                fl.connect(env(t, g * 1.6, 0.07));
                const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(1150, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.05);
                o.connect(fl); o.start(t); o.stop(t + 0.09);
                break;
            }
            case "rim": ruidoF(t, 0.04, g * 0.9, "bandpass", 3200, 3); tono(t, 1700, 1200, "square", 0.025, g * 0.2); break;
            case "clic": tono(t, 1500, 0, "sine", 0.03, g * 0.4); break;
            case "clic1": tono(t, 2000, 0, "sine", 0.04, g * 0.5); break;
        }
    }

    /* ---------- Ritmos geométricos ---------- */
    function bjorklund(k, n) {
        k = Math.max(0, Math.min(k, n));
        const r = [];
        for (let i = 0; i < n; i++) r.push(((i * k) % n) < k ? 1 : 0);
        return r;
    }

    /* ---------- El código de Ritmos.xlsx ---------- */
    // "H<8> S2^4^ K1^3^"  →  { H: [{pulso, parte, sub}], ... , pulsosTres: Set }
    // Detrás de un golpe en el código: > acento, ( fantasma, ! rim-shot (p. ej., S2^>4^ S3e( S4^!)
    const MODIFICADORES = { ">": ">", "(": "g", "!": "m" };
    const SIGNO = { ">": ">", "g": "(", "m": "!" };
    function leerCodigo(texto) {
        const res = { capas: {}, tresillo: new Set(), semis: new Set() };
        texto.trim().split(/\s+/).forEach(tok => {
            const id = tok[0].toUpperCase();
            if (!POR_ID[id] && !POR_LETRA_EXTRA[id]) return;
            const resto = tok.slice(1);
            const golpes = [];
            const lleno = resto.match(/^<(4|8|16|T)>$/i);
            if (lleno) {
                golpes.push({ todo: lleno[1].toUpperCase() });
            } else {
                let pulso = null;
                for (const ch of resto) {
                    if (/\d/.test(ch)) { pulso = Number(ch); continue; }
                    if (pulso === null) continue;
                    const sem = { "^": 0, "e": 1, "+": 2, "a": 3 }[ch];
                    const tre = { "p": 0, "t": 1, "k": 2 }[ch];
                    const mod = MODIFICADORES[ch];
                    if (sem !== undefined) { golpes.push({ pulso, parte: sem, sub: 4 }); if (sem % 2) res.semis.add(pulso); }
                    else if (tre !== undefined) { golpes.push({ pulso, parte: tre, sub: 3 }); res.tresillo.add(pulso); }
                    else if (mod && golpes.length) golpes[golpes.length - 1].v = mod;   // detrás del golpe: > acento, ( fantasma, ! rim-shot
                }
            }
            res.capas[id] = (res.capas[id] || []).concat(golpes);
        });
        return res;
    }

    function crear(caja) {
        let e = Object.assign({}, POR_DEFECTO, leer("caja-ritmos", {}));
        if (!COMPASES[e.compas]) e = Object.assign({}, POR_DEFECTO);
        // Versiones anteriores: charles abierto, charles con el pie y aro tenían fila propia
        Object.entries(POR_LETRA_EXTRA).forEach(([letra, { id, v }]) => {
            const vieja = e.celdas[letra];
            if (vieja && vieja.some(Boolean)) {
                const base = e.celdas[id] || [];
                e.celdas[id] = Array.from({ length: Math.max(base.length, vieja.length) }, (_, i) => vieja[i] ? v : (base[i] || ""));
                if (!e.filas.includes(id)) e.filas.push(id);
            }
            delete e.celdas[letra];
        });
        e.filas = ELEMENTOS.map(x => x.id).filter(id => e.filas.includes(id));

        caja.innerHTML = `
            <div class="cr-controles">
                <button type="button" class="cr-play" aria-label="Tocar">▶</button>
                <label>Tempo <input type="number" class="cr-bpm" min="30" max="300" step="1"> <span class="cr-unidad">ppm</span></label>
                <label>Compás <select class="cr-compas">${Object.keys(COMPASES).map(c => `<option>${c}</option>`).join("")}</select></label>
                <label>Subdivisión <select class="cr-base"></select></label>
                <label class="cr-check"><input type="checkbox" class="cr-clic"> Clic</label>
            </div>
            <div class="cr-pulsos-fila">
                <span class="cr-etiqueta">Tresillos en el pulso:</span>
                <div class="cr-pulsos" role="group" aria-label="Tresillos por pulso"></div>
            </div>
            <div class="cr-instrumentos">
                <div class="cr-elegir" role="group" aria-label="Elementos de la batería"></div>
                <div class="cr-pincel" role="radiogroup" aria-label="Qué pone cada clic"></div>
            </div>
            <div class="tabla-desliza"><div class="cr-rejilla" role="grid"></div></div>
            <p class="cr-leyenda">Pulsa una casilla para poner lo que hayas elegido a la derecha de los instrumentos (golpe, acento,
                fantasma, rim-shot en caja y toms y, en los desplegables, abierto, con el pie o aro); si ya lo tenía, se borra. En «Manos», cada clic va pasando por D (derecha), I (izquierda) y nada.</p>
            <div class="cr-acciones">
                <label>Mis ritmos <select class="cr-ritmos"><option value="">— elige uno —</option></select></label>
                <button type="button" class="cr-limpiar">Borrar todo</button>
            </div>
            <div class="cr-codigo-fila">
                <label>Código <input type="text" class="cr-codigo" spellcheck="false" placeholder="H<8> S2^4^ K1^3^"></label>
                <button type="button" class="cr-cargar">Cargar</button>
                <button type="button" class="cr-copiar">Copiar</button>
            </div>
            <details class="cr-plegable cr-geo">
                <summary>Patrones geométricos</summary>
                <div class="cr-geo-cuerpo">
                    <svg class="cr-circulo" viewBox="-130 -130 260 260" role="img" aria-label="El ritmo en un círculo"></svg>
                    <div class="cr-geo-mandos">
                        <label>Elemento <select class="cr-geo-elem"></select></label>
                        <label>Golpes <input type="number" class="cr-geo-k" min="0" max="48" value="3"></label>
                        <button type="button" class="cr-geo-euclideo">Ritmo euclídeo</button>
                        <label>Cada <input type="number" class="cr-geo-cada" min="1" max="48" value="3"> pasos</label>
                        <button type="button" class="cr-geo-regular">Repartir</button>
                        <div class="cr-geo-girar">Girar: <button type="button" data-g="-1" aria-label="Girar a la izquierda">◀</button>
                            <button type="button" data-g="1" aria-label="Girar a la derecha">▶</button></div>
                        <p class="cr-geo-nota"></p>
                    </div>
                </div>
            </details>
            <details class="cr-plegable cr-penta">
                <summary>Pentagrama</summary>
                <div class="cr-partitura"><div class="cr-svg"></div></div>
                <p class="cr-exportar"><button type="button" class="cr-png">⬇ Exportar como PNG</button></p>
                <p class="cr-penta-nota">Arriba, las manos (plicas hacia arriba); abajo, los pies (bombo y charles con el pie).
                    Las notas fantasma van entre paréntesis.</p>
            </details>`;

        const $ = s => caja.querySelector(s);
        let pincel = "x";        // "x", ">", "g", "m" (rim-shot) o "fila:valor" (p. ej., "H:o", charles abierto)
        const abiertos = new Set();
        function pintarPincel() {
            const cont = $(".cr-pincel");
            if (pincel.includes(":") && !e.filas.includes(pincel.split(":")[0])) pincel = "x";
            const opciones = [["x", "Golpe", ""], [">", "Acento", ""], ["g", "Fantasma", ""]];
            if (e.filas.some(id => CON_RIM.includes(id))) opciones.push(["m", "Rim-shot", ""]);
            e.filas.forEach(id => (EXTRAS[id] || []).forEach(x => opciones.push([`${id}:${x.v}`, x.nombre, id])));
            let destino = cont;
            cont.innerHTML = `<span class="cr-familia-nombre">Cada clic pone</span>`;
            opciones.forEach(([v, nombre, de]) => {
                if (de && !cont.querySelector(`details[data-de="${de}"]`)) {
                    // lo especial de cada elemento, en un desplegable con su nombre
                    destino = document.createElement("details");
                    destino.className = "cr-pincel-extra";
                    destino.dataset.de = de;
                    destino.open = abiertos.has(de) || pincel.startsWith(de + ":");
                    destino.addEventListener("toggle", ev => { ev.target.open ? abiertos.add(de) : abiertos.delete(de); });
                    destino.innerHTML = `<summary style="--color:${POR_ID[de].color}">${POR_ID[de].nombre}</summary>`;
                    cont.appendChild(destino);
                }
                const b = document.createElement("button");
                b.type = "button";
                b.setAttribute("role", "radio");
                const [fila, val] = v.includes(":") ? v.split(":") : ["", v];
                b.innerHTML = `<span class="cr-muestra" data-v="${val}"${fila ? ` style="--color:${POR_ID[fila].color}"` : ""}>${fila ? extraDe(fila, val).marca.slice(0, 1) : ""}</span> ${nombre}`;
                b.classList.toggle("activo", v === pincel);
                b.setAttribute("aria-checked", v === pincel);
                b.addEventListener("click", () => { pincel = v; pintarPincel(); });
                destino.appendChild(b);
            });
        }
        const rejilla = $(".cr-rejilla");

        /* ---------- Estructura del compás ---------- */
        function info() { return COMPASES[e.compas]; }
        function subdivisiones() { return info().ternario ? SUBDIV_TERNARIO : SUBDIV_BINARIO; }
        // pasos: [{pulso, parte, sub, t (posición en pulsos)}]
        function pasos() {
            const r = [];
            e.pulsos.forEach((sub, p) => { for (let k = 0; k < sub; k++) r.push({ pulso: p, parte: k, sub, t: p + k / sub }); });
            return r;
        }
        function celdas(id) {
            const n = pasos().length;
            if (!e.celdas[id] || e.celdas[id].length !== n) e.celdas[id] = Array.from({ length: n }, (_, i) => (e.celdas[id] || [])[i] || "");
            return e.celdas[id];
        }
        // Al cambiar subdivisiones, los golpes se recolocan por su posición en el tiempo
        function reestructurar(nuevos) {
            const antes = pasos();
            const viejas = e.celdas;
            e.pulsos = nuevos;
            const ahora = pasos();
            e.celdas = {};
            Object.keys(viejas).forEach(id => {
                const fila = ahora.map(() => "");
                (viejas[id] || []).forEach((v, i) => {
                    if (!v || !antes[i]) return;
                    const j = ahora.findIndex(p => Math.abs(p.t - antes[i].t) < 1e-6);
                    if (j >= 0) fila[j] = v;
                });
                e.celdas[id] = fila;
            });
        }

        /* ---------- Pintar ---------- */
        function pintarControles() {
            $(".cr-bpm").value = e.bpm;
            $(".cr-compas").value = e.compas;
            $(".cr-unidad").textContent = info().ternario ? "negras con puntillo por minuto" : "ppm";
            const base = $(".cr-base");
            base.innerHTML = subdivisiones().map(([v, n]) => `<option value="${v}">${n}</option>`).join("");
            base.value = e.base;
            const cont = $(".cr-pulsos");
            cont.replaceChildren();
            const fila = $(".cr-pulsos-fila");
            fila.hidden = info().ternario;
            e.pulsos.forEach((sub, p) => {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = p + 1;
                b.classList.toggle("activo", sub === 3 && e.base !== 3);
                b.disabled = e.base === 3;
                b.title = "Este pulso, en tresillos";
                b.addEventListener("click", () => {
                    const nuevos = e.pulsos.slice();
                    nuevos[p] = nuevos[p] === 3 ? e.base : 3;
                    reestructurar(nuevos);
                    todo();
                });
                cont.appendChild(b);
            });
            const elegir = $(".cr-elegir");
            elegir.replaceChildren();
            const columnas = {};
            FAMILIAS.forEach(f => {
                const col = document.createElement("div");
                col.className = "cr-familia";
                col.style.setProperty("--color", ELEMENTOS.find(x => x.familia === f.id).color);
                col.innerHTML = `<span class="cr-familia-nombre">${f.nombre}</span>`;
                elegir.appendChild(col);
                columnas[f.id] = col;
            });
            ELEMENTOS.forEach(el => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "cr-chip";
                b.textContent = el.corto || el.nombre;
                b.title = el.nombre;
                b.style.setProperty("--color", el.color);
                b.classList.toggle("activo", e.filas.includes(el.id));
                b.setAttribute("aria-pressed", e.filas.includes(el.id));
                b.addEventListener("click", () => {
                    if (e.filas.includes(el.id)) e.filas = e.filas.filter(f => f !== el.id);
                    else e.filas = ELEMENTOS.map(x => x.id).filter(id => id === el.id || e.filas.includes(id));
                    todo();
                });
                columnas[el.familia].appendChild(b);
            });
            const geo = $(".cr-geo-elem");
            const antes = geo.value;
            geo.innerHTML = e.filas.filter(id => !POR_ID[id].manos).map(id => `<option value="${id}">${POR_ID[id].nombre}</option>`).join("");
            if (e.filas.includes(antes)) geo.value = antes;
            pintarPincel();
            $(".cr-geo").open = !!e.verGeometria;
            $(".cr-penta").open = e.verPentagrama !== false;
        }

        function pintarRejilla() {
            const ps = pasos();
            rejilla.style.setProperty("--pasos", ps.length);
            rejilla.replaceChildren();
            // cabecera: cómo se cuenta
            const cab = document.createElement("div");
            cab.className = "cr-fila cr-cabecera";
            cab.innerHTML = `<span class="cr-nombre"></span>` + ps.map(p => {
                const c = info().ternario ? (p.sub === 1 ? "" : p.sub === 3 ? ["", "y", "a"][p.parte] : "") : CUENTA[p.sub][p.parte];
                return `<span class="cr-num${p.parte === 0 ? " cr-pulso" : ""}">${p.parte === 0 ? p.pulso + 1 : c}</span>`;
            }).join("");
            rejilla.appendChild(cab);
            e.filas.forEach(id => {
                const el = POR_ID[id];
                const fila = document.createElement("div");
                fila.className = "cr-fila";
                fila.style.setProperty("--color", el.color);
                const nombre = document.createElement("span");
                nombre.className = "cr-nombre";
                nombre.textContent = el.nombre;
                nombre.title = "Pulsa para oírlo";
                nombre.addEventListener("click", () => { audio(); if (!el.manos) sonar(id, ctx.currentTime + 0.01, 0.8); });
                fila.appendChild(nombre);
                const vals = celdas(id);
                ps.forEach((p, i) => {
                    const b = document.createElement("button");
                    b.type = "button";
                    b.className = "cr-celda" + (p.parte === 0 ? " cr-inicio" : "") + (p.pulso % 2 ? " cr-par" : "");
                    b.dataset.v = vals[i];
                    b.dataset.i = i;
                    b.textContent = el.manos ? vals[i] : vals[i] === "m" ? "rs" : (extraDe(id, vals[i]) || {}).marca || "";
                    b.setAttribute("aria-label", `${el.nombre}, pulso ${p.pulso + 1}, parte ${p.parte + 1}`);
                    b.addEventListener("click", () => {
                        if (el.manos) vals[i] = MANOS[(MANOS.indexOf(vals[i]) + 1) % MANOS.length];
                        else {
                            // lo propio de otro elemento (abierto, aro…) aquí es un golpe normal
                            const [fila, val] = pincel.includes(":") ? pincel.split(":") : [id, pincel];
                            const poner = fila !== id || (val === "m" && !CON_RIM.includes(id)) ? "x" : val;
                            vals[i] = vals[i] === poner ? "" : poner;
                        }
                        if (vals[i] && !el.manos) {
                            audio();
                            sonar(golpeDe(id, vals[i]).sonido, ctx.currentTime + 0.01, fuerza(vals[i]));
                            if (vals[i] === "m") sonar("rim", ctx.currentTime + 0.01, 0.9);
                        }
                        cambio();
                    });
                    fila.appendChild(b);
                });
                rejilla.appendChild(fila);
            });
        }

        /* ---------- El círculo ---------- */
        const SVG = "http://www.w3.org/2000/svg";
        function el(tag, at) { const n = document.createElementNS(SVG, tag); Object.entries(at).forEach(([k, v]) => n.setAttribute(k, v)); return n; }
        function pintarCirculo() {
            const svg = $(".cr-circulo");
            svg.replaceChildren();
            const ps = pasos();
            const total = e.pulsos.length;
            const pos = t => { const a = (t / total) * 2 * Math.PI - Math.PI / 2; return [Math.cos(a), Math.sin(a)]; };
            svg.appendChild(el("circle", { cx: 0, cy: 0, r: 110, class: "cr-aro" }));
            const filas = e.filas.filter(id => !POR_ID[id].manos);
            filas.forEach((id, k) => {
                const r = 110 - k * (60 / Math.max(1, filas.length));
                const vals = celdas(id);
                const puntos = ps.map((p, i) => vals[i] ? pos(p.t).map(v => v * r) : null).filter(Boolean);
                if (puntos.length >= 2) svg.appendChild(el("polygon", { points: puntos.map(p => p.join(",")).join(" "), fill: "none", stroke: POR_ID[id].color, "stroke-width": 2.5, "stroke-linejoin": "round", opacity: 0.85 }));
                ps.forEach((p, i) => {
                    const [x, y] = pos(p.t).map(v => v * r);
                    svg.appendChild(el("circle", { cx: x, cy: y, r: vals[i] ? (vals[i] === ">" ? 5.5 : vals[i] === "g" ? 3 : 4.5) : 1.6, fill: vals[i] ? POR_ID[id].color : "currentColor", opacity: vals[i] ? 1 : 0.3 }));
                });
            });
            for (let p = 0; p < total; p++) {
                const [x, y] = pos(p).map(v => v * 124);
                const t = el("text", { x, y: y + 4, "text-anchor": "middle", class: "cr-circ-num" });
                t.textContent = p + 1;
                svg.appendChild(t);
            }
            const aguja = el("line", { x1: 0, y1: 0, x2: 0, y2: -112, class: "cr-aguja" });
            svg.appendChild(aguja);
            // nota: qué ritmo euclídeo es la fila elegida
            const id = $(".cr-geo-elem").value;
            const nota = $(".cr-geo-nota");
            if (id) {
                const v = celdas(id).map(x => x ? 1 : 0);
                const k = v.reduce((a, b) => a + b, 0), n = v.length;
                const eu = bjorklund(k, n);
                const giros = [...Array(n).keys()].filter(r => eu.every((x, i) => x === v[(i + r) % n]));
                nota.textContent = k ? `${POR_ID[id].nombre}: ${k} golpes en ${n} pasos` +
                    (giros.length ? ` · es un ritmo euclídeo E(${k},${n})${giros[0] ? ", girado" : ""}` : "") : "";
            } else nota.textContent = "";
        }

        /* ---------- Pentagrama ---------- */
        const LARGOS = [6, 4, 3, 2, 1];
        const ALTURAS = ["D", "E", "F", "G", "A", "B", "c", "d", "e", "f", "g", "a", "b", "c'", "d'", "e'"];
        // Coloca los paréntesis de las notas fantasma a la altura de su nota
        function colocarParentesis(lienzo) {
            const lineas = [...lienzo.querySelectorAll(".abcjs-staff path")].map(p => p.getBBox().y);
            if (lineas.length < 2) return;
            const arriba = Math.min(...lineas), abajo = Math.max(...lineas);
            const paso = (abajo - arriba) / 8;            // media distancia entre líneas
            lienzo.querySelectorAll("text.abcjs-annotation").forEach(t => {
                const m = t.textContent.match(/^([()])(\u200b+)$/);
                if (!m) return;
                const nota = ALTURAS[m[2].length - 1];
                const y = arriba + (ALTURAS.indexOf("f") - ALTURAS.indexOf(nota)) * paso + paso * 2.1;
                t.setAttribute("y", y);
                t.querySelectorAll("tspan").forEach(s => s.removeAttribute("y"));
            });
        }
        function trocear(n) { const r = []; while (n > 0) { const l = LARGOS.find(x => x <= n); r.push(l); n -= l; } return r; }
        function abc() {
            const ps = pasos();
            const ternario = info().ternario;
            const unidadPulso = ternario ? 6 : 4;          // en semicorcheas (L:1/16)
            const dedos = e.filas.includes("M") ? celdas("M") : null;
            // los golpes de un paso en una voz (1: manos, 2: pies)
            function golpesEn(i, nv) {
                return e.filas.filter(id => !POR_ID[id].manos && celdas(id)[i])
                    .map(id => ({ v: celdas(id)[i], ...golpeDe(id, celdas(id)[i]) })).filter(g => g.voz === nv);
            }
            function golpe(nv, i, conManos) {
                const activos = golpesEn(i, nv);
                if (!activos.length) return null;
                let dec = "";
                if (conManos && dedos && dedos[i]) dec += `"_${dedos[i]}"`;
                if (activos.some(g => g.v === ">")) dec += "!>!";
                if (activos.some(g => g.v === "m")) dec += `"^rs"`;
                // notas fantasma: entre paréntesis (marcados con espacios invisibles para colocarlos luego a su altura)
                [...new Set(activos.filter(g => g.v === "g").map(g => g.nota))].forEach(n => {
                    const marca = "\u200b".repeat(ALTURAS.indexOf(n) + 1);
                    dec += `"<(${marca}"">)${marca}"`;   // sin espacio: si no, se corta la barra de las corcheas
                });
                if (activos.some(g => g.abierto)) dec += "!open!";
                const notas = [...new Set(activos.map(g => g.nota))];
                return dec + (notas.length > 1 ? `[${notas.join("")}]` : notas[0]);
            }
            function voz(nv, conManos) {
                if (!ps.some((_, i) => golpesEn(i, nv).length)) return null;
                return e.pulsos.map((sub, p) => {
                    const idx = ps.map((x, i) => i).filter(i => ps[i].pulso === p);
                    const largo = unidadPulso / sub;
                    const tuplet = !Number.isInteger(largo) || (!ternario && (sub === 3 || sub === 6)) || (ternario && sub === 2);
                    if (tuplet) {
                        const l = ternario ? (sub === 2 ? 3 : 1) : (sub === 3 ? 2 : 1);
                        return `(${sub}` + idx.map(i => (golpe(nv, i, conManos) || "z") + l).join("");
                    }
                    // fuera de los tresillos: cada golpe dura hasta el siguiente (troceado si hace falta)
                    let s = "", i0 = 0;
                    const g = idx.map(i => golpe(nv, i, conManos));
                    const primero = g.findIndex(Boolean);
                    if (primero < 0) return trocear(unidadPulso).map(l => "z" + l).join("");
                    if (primero > 0) s += trocear(primero * largo).map(l => "z" + l).join("");
                    for (let k = primero; k < g.length; k++) {
                        if (!g[k]) continue;
                        let fin = k + 1;
                        while (fin < g.length && !g[fin]) fin++;
                        const partes = trocear((fin - k) * largo);
                        s += g[k] + partes[0] + partes.slice(1).map(l => "z" + l).join("");
                        i0 = fin;
                    }
                    return s;
                }).join(" ");
            }
            const arriba = voz(1, true) || e.pulsos.map(() => trocear(unidadPulso).map(l => "z" + l).join("")).join(" ");
            const abajo = voz(2, false);
            const mapa = ELEMENTOS.concat(...Object.values(EXTRAS)).filter(x => x.nota && !x.abierto)
                .map(x => `%%percmap ${x.nota} ${x.gm} ${x.cabeza || "normal"}`).join("\n");
            return `X:1\nL:1/16\nM:${e.compas}\nQ:${ternario ? "3/8" : "1/4"}=${e.bpm}\nK:C clef=perc stafflines=5\n%%stretchlast 1\n${mapa}\n` +
                arriba + (abajo ? " & " + abajo : "") + " |]";
        }
        function pintarPentagrama() {
            if (!$(".cr-penta").open || typeof ABCJS === "undefined") return;
            const lienzo = $(".cr-svg");
            try {
                ABCJS.renderAbc(lienzo, abc(), {
                    add_classes: true, foregroundColor: "#000", scale: 0.85,
                    paddingtop: 0, paddingbottom: 0, paddingleft: 5, paddingright: 25,
                    staffwidth: 70 + pasos().length * 30
                });
                colocarParentesis(lienzo);
            } catch (err) { lienzo.textContent = "No se ha podido dibujar el pentagrama."; }
        }

        /* ---------- Código ---------- */
        function codigo() {
            const ps = pasos();
            const ternario = info().ternario;
            const partes = [];
            const capas = [];
            e.filas.forEach(id => {
                if (POR_ID[id].manos) return;
                const vals = celdas(id);
                capas.push([id, vals.map(v => ["x", ">", "g", "m"].includes(v)), vals.map(v => SIGNO[v] || "")]);
                (EXTRAS[id] || []).forEach(x => capas.push([x.letra, vals.map(v => v === x.v), vals.map(() => "")]));
            });
            capas.forEach(([id, on, signos]) => {
                if (!on.some(Boolean)) return;
                const lisa = !signos.some(Boolean);       // sin acentos ni nada: se puede abreviar con <8>, <16>…
                const todos = sub => ps.every((p, i) => on[i] === (p.sub === sub ? true : false)) && e.pulsos.every(s => s === sub);
                const enPulso = ps.every((p, i) => on[i] === (p.parte === 0));
                const corcheas = !ternario && e.pulsos.every(s => s === 2 || s === 4) && ps.every((p, i) => on[i] === (p.sub === 2 || p.parte % 2 === 0));
                let txt;
                if (lisa && enPulso && !ternario) txt = "<4>";
                else if (lisa && corcheas) txt = "<8>";
                else if (lisa && !ternario && todos(4)) txt = "<16>";
                else if (lisa && todos(3)) txt = "<T>";
                else {
                    txt = "";
                    e.pulsos.forEach((sub, p) => {
                        const sim = ps.map((x, i) => i).filter(i => ps[i].pulso === p && on[i]).map(i => {
                            const x = ps[i];
                            let c;
                            if (x.parte === 0) c = x.sub === 3 ? "p" : "^";
                            else if (ternario) c = x.sub === 3 ? "ptk"[x.parte] : "?";
                            else if (x.sub === 3) c = "ptk"[x.parte];
                            else if (x.sub === 6) c = "?";       // las semicorcheas de un seisillo no tienen nombre en el código
                            else c = PARTES[x.sub][x.parte];
                            return c + signos[i];
                        });
                        if (sim.length) txt += (p + 1) + sim.join("");
                    });
                }
                partes.push(id + txt);
            });
            return partes.join(" ");
        }
        function cargarCodigo(texto) {
            const c = leerCodigo(texto);
            if (!Object.keys(c.capas).length) return false;
            if (info().ternario) e.compas = "4/4";
            // subdivisión: semicorcheas si hace falta; tresillos donde los haya
            const usaSemis = Object.values(c.capas).some(g => g.some(x => x.todo === "16" || (x.sub === 4 && x.parte % 2)));
            const usaOcho = Object.values(c.capas).some(g => g.some(x => x.todo === "8" || (x.sub === 4 && x.parte === 2)));
            e.base = usaSemis ? 4 : usaOcho ? 2 : (e.base === 3 ? 2 : Math.max(2, e.base));
            if (![2, 4].includes(e.base)) e.base = 2;
            const todoT = Object.values(c.capas).some(g => g.some(x => x.todo === "T"));
            e.pulsos = Array.from({ length: info().pulsos }, (_, p) => (todoT || c.tresillo.has(p + 1)) ? 3 : e.base);
            e.celdas = {};
            const ps = pasos();
            const letras = Object.keys(c.capas).filter(id => POR_ID[id] || POR_LETRA_EXTRA[id])
                .sort((a, b) => (POR_LETRA_EXTRA[a] ? 1 : 0) - (POR_LETRA_EXTRA[b] ? 1 : 0));   // los extras, al final
            const ids = letras.map(l => POR_LETRA_EXTRA[l] ? POR_LETRA_EXTRA[l].id : l);
            e.filas = ELEMENTOS.map(x => x.id).filter(id => ids.includes(id) || (id === "M" && e.filas.includes("M")));
            letras.forEach(letra => {
                const id = POR_LETRA_EXTRA[letra] ? POR_LETRA_EXTRA[letra].id : letra;
                const valor = POR_LETRA_EXTRA[letra] ? POR_LETRA_EXTRA[letra].v : "x";
                const fila = e.celdas[id] || ps.map(() => "");
                c.capas[letra].forEach(g => {
                    ps.forEach((p, i) => {
                        let si = false;
                        if (g.todo === "4") si = p.parte === 0;
                        else if (g.todo === "8") si = p.sub === 3 ? false : Math.abs(p.t * 2 - Math.round(p.t * 2)) < 1e-6;
                        else if (g.todo === "16") si = p.sub !== 3;
                        else if (g.todo === "T") si = p.sub === 3;
                        else si = p.pulso === g.pulso - 1 && Math.abs(p.t - (g.pulso - 1 + g.parte / g.sub)) < 1e-6;
                        if (si) fila[i] = valor !== "x" ? valor : (g.v === "m" && !CON_RIM.includes(id) ? "x" : g.v || "x");
                    });
                });
                e.celdas[id] = fila;
            });
            return true;
        }

        /* ---------- Reproducción ---------- */
        let sonando = false, temporizador = null, siguiente = 0, paso = 0, marcas = [];
        function durPulso() { return 60 / e.bpm; }
        function programar() {
            const ps = pasos();
            while (siguiente < ctx.currentTime + 0.12) {
                const p = ps[paso];
                e.filas.forEach(id => {
                    if (POR_ID[id].manos) return;
                    const v = celdas(id)[paso];
                    if (v) sonar(golpeDe(id, v).sonido, siguiente, fuerza(v));
                    if (v === "m") sonar("rim", siguiente, 0.9);
                });
                if ($(".cr-clic").checked && p.parte === 0) sonar(p.pulso === 0 ? "clic1" : "clic", siguiente, 0.8);
                marcas.push({ t: siguiente, paso, tPulso: p.t });
                siguiente += durPulso() / p.sub;
                paso = (paso + 1) % ps.length;
            }
        }
        let animando = null;
        function animar() {
            const ahora = ctx.currentTime;
            let actual = null;
            while (marcas.length && marcas[0].t <= ahora) actual = marcas.shift();
            if (actual) {
                rejilla.querySelectorAll(".cr-ahora").forEach(x => x.classList.remove("cr-ahora"));
                rejilla.querySelectorAll(`.cr-celda[data-i="${actual.paso}"]`).forEach(x => x.classList.add("cr-ahora"));
                const aguja = $(".cr-aguja");
                if (aguja) aguja.setAttribute("transform", `rotate(${actual.tPulso / e.pulsos.length * 360})`);
            }
            if (sonando) animando = requestAnimationFrame(animar);
        }
        function arrancar() {
            audio();
            sonando = true; paso = 0; marcas = [];
            siguiente = ctx.currentTime + 0.06;
            temporizador = setInterval(programar, 25);
            programar();
            animar();
            $(".cr-play").textContent = "■";
            $(".cr-play").setAttribute("aria-label", "Parar");
        }
        function parar() {
            sonando = false;
            clearInterval(temporizador);
            cancelAnimationFrame(animando);
            rejilla.querySelectorAll(".cr-ahora").forEach(x => x.classList.remove("cr-ahora"));
            $(".cr-play").textContent = "▶";
            $(".cr-play").setAttribute("aria-label", "Tocar");
        }

        /* ---------- Eventos ---------- */
        function cambio() {
            pintarRejilla();
            if ($(".cr-geo").open) pintarCirculo();
            pintarPentagrama();
            $(".cr-codigo").value = codigo();
            escribir("caja-ritmos", e);
        }
        function todo() {
            if (paso >= pasos().length) paso = 0;
            pintarControles();
            cambio();
        }

        $(".cr-play").addEventListener("click", () => sonando ? parar() : arrancar());
        $(".cr-bpm").addEventListener("change", ev => { e.bpm = Math.min(300, Math.max(30, Number(ev.target.value) || 90)); ev.target.value = e.bpm; escribir("caja-ritmos", e); pintarPentagrama(); });
        $(".cr-compas").addEventListener("change", ev => {
            e.compas = ev.target.value;
            const ter = info().ternario;
            if (ter && ![1, 3, 6].includes(e.base)) e.base = 3;
            if (!ter && e.base === 3 && e.pulsos.every(s => s === 3)) e.base = 2;
            const n = info().pulsos;
            reestructurar(Array.from({ length: n }, (_, p) => ter ? e.base : (e.pulsos[p] === 3 && e.base !== 3 ? 3 : e.base)));
            todo();
        });
        $(".cr-base").addEventListener("change", ev => {
            const antes = e.base;
            e.base = Number(ev.target.value);
            // si todo iba en tresillos, se sale de ellos; si no, los pulsos sueltos en tresillo se quedan
            reestructurar(e.pulsos.map(s => (s === 3 && antes !== 3 && !info().ternario && e.base !== 3) ? 3 : e.base));
            todo();
        });
        $(".cr-limpiar").addEventListener("click", () => { e.celdas = {}; cambio(); });
        $(".cr-cargar").addEventListener("click", () => { if (cargarCodigo($(".cr-codigo").value)) todo(); });
        $(".cr-codigo").addEventListener("keydown", ev => { if (ev.key === "Enter" && cargarCodigo(ev.target.value)) todo(); });
        $(".cr-copiar").addEventListener("click", () => {
            const t = $(".cr-codigo").value;
            if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {});
            $(".cr-codigo").select();
        });
        const lista = $(".cr-ritmos");
        if (typeof RITMOS_BATERIA !== "undefined") {
            RITMOS_BATERIA.forEach(([nombre, cod], i) => {
                const o = document.createElement("option");
                o.value = i; o.textContent = `${nombre} · ${cod}`;
                lista.appendChild(o);
            });
        }
        lista.addEventListener("change", () => {
            if (lista.value === "") return;
            if (cargarCodigo(RITMOS_BATERIA[Number(lista.value)][1])) todo();
        });
        $(".cr-geo").addEventListener("toggle", () => { e.verGeometria = $(".cr-geo").open; escribir("caja-ritmos", e); if (e.verGeometria) pintarCirculo(); });
        $(".cr-penta").addEventListener("toggle", () => { e.verPentagrama = $(".cr-penta").open; escribir("caja-ritmos", e); pintarPentagrama(); });
        $(".cr-geo-elem").addEventListener("change", pintarCirculo);
        // El pentagrama como imagen PNG (fondo blanco, al doble de tamaño para que se vea nítido)
        $(".cr-png").addEventListener("click", () => {
            const svg = $(".cr-svg svg");
            if (!svg) return;
            const w = svg.width.baseVal.value, h = svg.height.baseVal.value, k = 2;
            const copia = svg.cloneNode(true);
            copia.removeAttribute("style");
            copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            copia.setAttribute("width", w); copia.setAttribute("height", h);
            const img = new Image();
            img.onload = () => {
                const lienzo = document.createElement("canvas");
                lienzo.width = w * k; lienzo.height = h * k;
                const g = lienzo.getContext("2d");
                g.fillStyle = "#fff"; g.fillRect(0, 0, lienzo.width, lienzo.height);
                g.drawImage(img, 0, 0, lienzo.width, lienzo.height);
                lienzo.toBlob(blob => {
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "ritmo-" + (codigo().replace(/[^A-Za-z0-9]+/g, "_").slice(0, 40) || "bateria") + ".png";
                    document.body.appendChild(a); a.click(); a.remove();
                    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
                }, "image/png");
            };
            img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copia));
        });
        function ponerFila(id, patron) {
            const vals = celdas(id);
            patron.forEach((v, i) => { vals[i] = v ? (vals[i] || "x") : ""; });
            cambio();
        }
        $(".cr-geo-euclideo").addEventListener("click", () => {
            const id = $(".cr-geo-elem").value; if (!id) return;
            ponerFila(id, bjorklund(Number($(".cr-geo-k").value) || 0, pasos().length));
        });
        $(".cr-geo-regular").addEventListener("click", () => {
            const id = $(".cr-geo-elem").value; if (!id) return;
            const m = Math.max(1, Number($(".cr-geo-cada").value) || 1);
            ponerFila(id, pasos().map((_, i) => i % m === 0));
        });
        caja.querySelectorAll(".cr-geo-girar button").forEach(b => b.addEventListener("click", () => {
            const id = $(".cr-geo-elem").value; if (!id) return;
            const vals = celdas(id), n = vals.length, g = Number(b.dataset.g);
            const nuevo = vals.map((_, i) => vals[((i - g) % n + n) % n]);
            nuevo.forEach((v, i) => { vals[i] = v; });
            cambio();
        }));
        document.addEventListener("keydown", ev => {
            if (ev.code === "Space" && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { ev.preventDefault(); sonando ? parar() : arrancar(); }
        });

        // Primera vez: el rock de toda la vida
        if (!Object.values(e.celdas).some(f => f && f.some(Boolean))) cargarCodigo("H<8> S2^4^ K1^3^");
        todo();
    }

    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".caja-ritmos").forEach(crear));
})();
