/* =====================================================
   metronomo.js
   Metrónomo completo: tempo, compás, acentos por pulso,
   subdivisiones (con swing), polirritmo, compases en
   silencio, silencios al azar, temporizador, destello en
   pantalla completa y ajustes guardados.
   El sonido se programa por adelantado con Web Audio
   (cola de 120 ms), así que no se desfasa aunque el
   navegador vaya cargado.
   Uso: <div class="metronomo"></div>
   Atajos: espacio (marcha/para), ←/→ (±1), ↑/↓ (±5), T (tap).
   ===================================================== */

(function () {
    /* ---------- Datos ---------- */
    const SUBDIVISIONES = [
        { id: "no", nombre: "Solo el pulso", pos: [0] },
        { id: "8", nombre: "Corcheas", pos: [0, 1 / 2], swing: true },
        { id: "3", nombre: "Tresillos", pos: [0, 1 / 3, 2 / 3] },
        { id: "16", nombre: "Semicorcheas", pos: [0, 1 / 4, 2 / 4, 3 / 4], swing: true },
        { id: "5", nombre: "Quintillos", pos: [0, 1 / 5, 2 / 5, 3 / 5, 4 / 5] },
        { id: "6", nombre: "Seisillos", pos: [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6] },
        { id: "32", nombre: "Fusas", pos: [0, 1 / 8, 2 / 8, 3 / 8, 4 / 8, 5 / 8, 6 / 8, 7 / 8] },
        { id: "sw", nombre: "Swing (tresillo sin el centro)", pos: [0, 2 / 3] },
        { id: "c2s", nombre: "Corchea y dos semis", pos: [0, 1 / 2, 3 / 4] },
        { id: "2sc", nombre: "Dos semis y corchea", pos: [0, 1 / 4, 1 / 2] },
        { id: "punt", nombre: "Corchea con puntillo y semi", pos: [0, 3 / 4] },
        { id: "spunt", nombre: "Semi y corchea con puntillo", pos: [0, 1 / 4] },
        { id: "contra", nombre: "Solo a contratiempo", pos: [0, 1 / 2], sinPulso: true }
    ];
    const SUB = Object.fromEntries(SUBDIVISIONES.map(s => [s.id, s]));

    const SONIDOS = [
        { id: "madera", nombre: "Madera" },
        { id: "clasico", nombre: "Pitido" },
        { id: "clave", nombre: "Clave" },
        { id: "cencerro", nombre: "Cencerro" },
        { id: "bateria", nombre: "Batería" }
    ];

    const COMPASES = ["2/4", "3/4", "4/4", "5/4", "6/8", "7/8", "9/8", "12/8", "5/8"];

    const AIRES = [
        [40, "Grave"], [60, "Largo"], [66, "Larghetto"], [76, "Adagio"], [108, "Andante"],
        [120, "Moderato"], [156, "Allegro"], [176, "Vivace"], [200, "Presto"], [Infinity, "Prestissimo"]
    ];
    const aire = bpm => AIRES.find(([max]) => bpm < max)[1];

    const NIVELES = ["silencio", "suave", "normal", "acento"];
    const VOLUMEN_NIVEL = [0, 0.4, 0.75, 1];

    const MIN_BPM = 20, MAX_BPM = 300;
    const VOL_SUB = 0.55;   // la subdivisión, algo más floja que el pulso

    const POR_DEFECTO = {
        bpm: 90, num: 4, den: 4, agrupar: false, acentos: [3, 2, 2, 2],
        sub: "no", swing: 50, sonido: "madera",
        vol: 0.8,
        poli: { activo: false, n: 3, vol: 0.7 },
        silencio: { activo: false, tocar: 4, callar: 4 },
        azar: { activo: false, pct: 25 },
        minutos: 0, destello: false
    };

    /* ---------- Utilidades ---------- */
    const clave = n => (typeof clavePreferencia === "function" ? clavePreferencia(n) : n);
    function leer(n, defecto) {
        try { const v = localStorage.getItem(clave(n)); return v ? JSON.parse(v) : defecto; }
        catch (e) { return defecto; }
    }
    function escribir(n, v) {
        try { localStorage.setItem(clave(n), JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ }
    }
    const copia = o => JSON.parse(JSON.stringify(o));
    const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
    function mezclar(base, extra) {
        const r = copia(base);
        for (const k in extra) {
            if (!(k in r)) continue;
            r[k] = (r[k] && typeof r[k] === "object" && !Array.isArray(r[k])) ? Object.assign(r[k], extra[k]) : extra[k];
        }
        return r;
    }

    // ¿Se puede contar este compás en negras con puntillo? (6/8, 9/8, 12/8...)
    const compuesto = e => (e.den === 8 || e.den === 16) && e.num % 3 === 0 && e.num > 3;
    const numPulsos = e => (e.agrupar && compuesto(e)) ? e.num / 3 : e.num;

    function acentosPorDefecto(e) {
        const n = numPulsos(e);
        if (e.agrupar && compuesto(e)) return Array.from({ length: n }, (_, i) => i ? 2 : 3);
        if (e.den === 8 || e.den === 16) {
            // agrupaciones típicas: de tres en tres; 5 = 3+2; 7 = 2+2+3
            const grupos = { 5: [3, 2], 7: [2, 2, 3], 4: [2, 2], 2: [2], 3: [3], 1: [1] }[n] ||
                Array.from({ length: Math.floor(n / 3) }, () => 3).concat(n % 3 ? [n % 3] : []);
            const a = [];
            grupos.forEach((g, gi) => { for (let i = 0; i < g; i++) a.push(i ? 1 : (gi ? 2 : 3)); });
            return a;
        }
        return Array.from({ length: n }, (_, i) => i ? 2 : 3);
    }

    function unidadPulso(e) {
        if (e.agrupar && compuesto(e)) return e.den === 8 ? "negra con puntillo" : "corchea con puntillo";
        return { 1: "redonda", 2: "blanca", 4: "negra", 8: "corchea", 16: "semicorchea" }[e.den];
    }

    /* ---------- Sonido ---------- */
    let ctx = null, salida = null, ruidoBuf = null;

    function prepararAudio() {
        if (!ctx) {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            if (typeof contextoAudio !== "undefined" && !contextoAudio) contextoAudio = ctx;
            salida = ctx.createGain();
            salida.connect(ctx.destination);
            ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
            const d = ruidoBuf.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === "suspended") ctx.resume();
    }

    function envolvente(t, g, dur) {
        const v = ctx.createGain();
        v.gain.setValueAtTime(0.0001, t);
        v.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + 0.002);
        v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        v.connect(salida);
        return v;
    }
    function tono(t, f, tipo, dur, g, fFinal) {
        const o = ctx.createOscillator();
        o.type = tipo;
        o.frequency.setValueAtTime(f, t);
        if (fFinal) o.frequency.exponentialRampToValueAtTime(fFinal, t + dur);
        o.connect(envolvente(t, g, dur));
        o.start(t);
        o.stop(t + dur + 0.02);
    }
    function ruido(t, dur, g, tipoFiltro, f, q = 1) {
        const s = ctx.createBufferSource();
        s.buffer = ruidoBuf;
        const filtro = ctx.createBiquadFilter();
        filtro.type = tipoFiltro;
        filtro.frequency.value = f;
        filtro.Q.value = q;
        s.connect(filtro);
        filtro.connect(envolvente(t, g, dur));
        s.start(t, Math.random() * 0.5);
        s.stop(t + dur + 0.02);
    }
    function cencerro(t, g, k = 1) {
        const v = envolvente(t, g * 0.6, 0.22);
        const filtro = ctx.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.frequency.value = 900 * k;
        filtro.Q.value = 1.5;
        filtro.connect(v);
        [540, 800].forEach(f => {
            const o = ctx.createOscillator();
            o.type = "square";
            o.frequency.value = f * k;
            o.connect(filtro);
            o.start(t);
            o.stop(t + 0.25);
        });
    }

    // voz: "acento" | "pulso" | "sub" | "poli"
    function sonar(sonido, voz, t, g) {
        if (g <= 0) return;
        const k = { acento: 1.35, pulso: 1, sub: 0.78 }[voz];
        if (voz === "poli") {
            if (sonido === "cencerro") tono(t, 2200, "sine", 0.05, g);
            else cencerro(t, g, 1.2);
            return;
        }
        switch (sonido) {
            case "clasico":
                tono(t, 1320 * k, "triangle", 0.07, g);
                break;
            case "clave":
                tono(t, 2000 * k, "sine", 0.04, g);
                break;
            case "cencerro":
                cencerro(t, g, k);
                break;
            case "bateria":
                if (voz === "acento") {
                    tono(t, 160, "sine", 0.28, g * 1.2, 45);
                    ruido(t, 0.02, g * 0.4, "bandpass", 3000, 1);
                } else if (voz === "pulso") {
                    ruido(t, 0.06, g * 0.9, "bandpass", 1900, 1.2);
                    tono(t, 330, "triangle", 0.04, g * 0.5);
                } else {
                    ruido(t, 0.045, g * 0.6, "highpass", 7000, 0.7);
                }
                break;
            default: // madera
                tono(t, 1150 * k, "sine", 0.06, g);
                ruido(t, 0.015, g * 0.35, "bandpass", 1700 * k, 3);
        }
    }

    /* ---------- Componente ---------- */
    function crear(caja) {
        let e = mezclar(POR_DEFECTO, leer("metronomo-ultimo", {}));
        if (!Array.isArray(e.acentos) || e.acentos.length !== numPulsos(e)) e.acentos = acentosPorDefecto(e);
        if (!SUB[e.sub]) e.sub = "no";

        caja.innerHTML = `
            <div class="met-pantalla">
                <div class="met-pulsos" aria-label="Pulsos del compás (pulsa para cambiar el acento)"></div>
                <div class="met-poli-fila" hidden></div>
                <div class="met-centro">
                    <button type="button" class="met-paso" data-d="-5" aria-label="Bajar 5">−5</button>
                    <button type="button" class="met-paso" data-d="-1" aria-label="Bajar 1">−1</button>
                    <div class="met-tempo">
                        <span class="met-bpm" aria-live="polite"></span>
                        <span class="met-unidad"></span>
                        <span class="met-aire"></span>
                    </div>
                    <button type="button" class="met-paso" data-d="1" aria-label="Subir 1">+1</button>
                    <button type="button" class="met-paso" data-d="5" aria-label="Subir 5">+5</button>
                </div>
                <input type="range" class="met-deslizador" min="${MIN_BPM}" max="${MAX_BPM}" step="1" aria-label="Tempo">
                <div class="met-botones">
                    <button type="button" class="met-tap">Tap</button>
                    <button type="button" class="met-play" aria-label="Empezar">▶</button>
                    <button type="button" class="met-completa" title="Pantalla completa" aria-label="Pantalla completa">⛶</button>
                </div>
                <p class="met-estado"><span class="met-reloj">00:00</span> · compás <span class="met-ncompas">0</span><span class="met-aviso"></span></p>
            </div>

            <div class="met-ajustes">
                <fieldset class="met-grupo">
                    <legend>Compás</legend>
                    <div class="met-fila met-compas">
                        <button type="button" class="met-mini" data-num="-1" aria-label="Quitar un pulso">−</button>
                        <span class="met-num"></span>
                        <button type="button" class="met-mini" data-num="1" aria-label="Añadir un pulso">+</button>
                        <span class="met-barra">/</span>
                        <span class="met-dens"></span>
                    </div>
                    <div class="met-chips met-predefinidos"></div>
                    <div class="met-fila met-agrupar" hidden>
                        <span>Contar en</span>
                        <span class="met-segmentos">
                            <button type="button" data-agrupar="0">corcheas</button>
                            <button type="button" data-agrupar="1">negras con puntillo</button>
                        </span>
                    </div>
                    <p class="met-pista">Pulsa los círculos de arriba para cambiar cada pulso: acento → normal → suave → silencio.</p>
                    <button type="button" class="met-enlace met-reset-acentos">Acentos por defecto</button>
                </fieldset>

                <fieldset class="met-grupo">
                    <legend>Sonido</legend>
                    <div class="met-chips met-sonidos"></div>
                    <label class="met-fila">Volumen
                        <input type="range" min="0" max="1" step="0.05" class="met-vol">
                    </label>
                </fieldset>

                <fieldset class="met-grupo met-ancho">
                    <legend>Subdivisión</legend>
                    <div class="met-subs-opciones"></div>
                    <label class="met-fila met-swing" hidden>Swing
                        <input type="range" min="50" max="75" step="1" class="met-swing-r">
                        <span class="met-swing-v"></span>
                    </label>
                </fieldset>

                <fieldset class="met-grupo">
                    <legend><label><input type="checkbox" class="met-poli-on"> Polirritmo</label></legend>
                    <div class="met-fila">
                        <button type="button" class="met-mini" data-poli="-1" aria-label="Menos">−</button>
                        <span class="met-poli-n"></span>
                        <button type="button" class="met-mini" data-poli="1" aria-label="Más">+</button>
                        <span class="met-poli-texto"></span>
                    </div>
                    <label class="met-fila">Volumen
                        <input type="range" min="0" max="1" step="0.05" class="met-volpoli">
                    </label>
                    <p class="met-pista">Reparte golpes iguales a lo largo del compás, con cencerro.</p>
                </fieldset>

                <fieldset class="met-grupo">
                    <legend>Destello</legend>
                    <label class="met-fila"><input type="checkbox" class="met-destello-on"> Destello en cada pulso</label>
                    <p class="met-pista">Toda la pantalla se ilumina en cada pulso (en rojo, el acento). Para verlo de
                        reojo, o cuando estás tocando tan fuerte que no oyes el clic.</p>
                </fieldset>

                <fieldset class="met-grupo met-ancho">
                    <legend>Mis ajustes</legend>
                    <div class="met-fila">
                        <input type="text" class="met-nombre" placeholder="Nombre (p. ej. «Shuffle 12/8»)" maxlength="40">
                        <button type="button" class="met-guardar">Guardar</button>
                    </div>
                    <ul class="met-memorias"></ul>
                    <div class="met-fila met-archivo">
                        <button type="button" class="met-exportar">⬇ Exportar lista</button>
                        <button type="button" class="met-importar">⬆ Importar lista</button>
                        <input type="file" class="met-fichero" accept=".txt,.json,text/plain" hidden>
                        <span class="met-mensaje" aria-live="polite"></span>
                    </div>
                    <button type="button" class="met-enlace met-reset-todo">Volver a los ajustes iniciales</button>
                </fieldset>

                <fieldset class="met-grupo met-ancho met-practica">
                    <legend>Practica el pulso</legend>
                    <label class="met-fila"><input type="checkbox" class="met-sil-on"> Suenan
                        <input type="number" min="1" max="32" class="met-sil-tocar"> y callan
                        <input type="number" min="1" max="32" class="met-sil-callar"> compases</label>
                    <label class="met-fila"><input type="checkbox" class="met-azar-on"> Silencios al azar
                        <input type="range" min="5" max="75" step="5" class="met-azar-pct">
                        <span class="met-azar-v"></span></label>
                    <label class="met-fila">Parar a los
                        <input type="number" min="0" max="180" class="met-minutos"> minutos <small>(0 = no)</small></label>
                </fieldset>
            </div>
            <div class="met-destello" aria-hidden="true"></div>`;

        const $ = s => caja.querySelector(s);
        const $$ = s => [...caja.querySelectorAll(s)];
        const pantalla = $(".met-pantalla"), destello = $(".met-destello");

        /* ----- Pintar ----- */
        function guardar() { escribir("metronomo-ultimo", e); }

        function pintarTempo() {
            $(".met-bpm").textContent = e.bpm;
            $(".met-aire").textContent = aire(e.bpm);
            $(".met-unidad").textContent = unidadPulso(e) + " = " + e.bpm;
            $(".met-deslizador").value = e.bpm;
        }

        function pintarPulsos() {
            const subs = SUB[e.sub].pos.length;
            $(".met-pulsos").innerHTML = e.acentos.map((a, i) => `
                <button type="button" class="met-pulso" data-i="${i}" data-nivel="${NIVELES[a]}"
                    title="Pulso ${i + 1}: ${NIVELES[a]}">
                    <span class="met-circulo">${i + 1}</span>
                    <span class="met-subpuntos">${subs > 1 ? "<i></i>".repeat(subs) : ""}</span>
                </button>`).join("");
            const poli = $(".met-poli-fila");
            poli.hidden = !e.poli.activo;
            poli.innerHTML = e.poli.activo ? Array.from({ length: e.poli.n }, () => "<i></i>").join("") : "";
        }

        function pintarCompas() {
            $(".met-num").textContent = e.num;
            $(".met-dens").innerHTML = [2, 4, 8, 16].map(d =>
                `<button type="button" class="met-den${d === e.den ? " activo" : ""}" data-den="${d}">${d}</button>`).join("");
            $(".met-predefinidos").innerHTML = COMPASES.map(c =>
                `<button type="button" class="met-chip${c === e.num + "/" + e.den ? " activo" : ""}" data-compas="${c}">${c}</button>`).join("");
            const ag = $(".met-agrupar");
            ag.hidden = !compuesto(e);
            ag.querySelectorAll("button").forEach(b => b.classList.toggle("activo", (b.dataset.agrupar === "1") === !!e.agrupar));
        }

        function pintarSubs() {
            $(".met-subs-opciones").innerHTML = SUBDIVISIONES.map(s => `
                <button type="button" class="met-sub${s.id === e.sub ? " activo" : ""}" data-sub="${s.id}" title="${s.nombre}">
                    <span class="met-dibujo">${s.pos.map((p, i) =>
                        `<i style="left:${(p * 100).toFixed(2)}%" class="${i === 0 ? (s.sinPulso ? "hueco" : "fuerte") : ""}"></i>`).join("")}</span>
                    <span class="met-sub-nombre">${s.nombre}</span>
                </button>`).join("");
            const sw = $(".met-swing");
            sw.hidden = !SUB[e.sub].swing;
            $(".met-swing-r").value = e.swing;
            $(".met-swing-v").textContent = e.swing <= 50 ? "recto" : Math.round(e.swing) === 67 ? "tresillo (67 %)" : e.swing + " %";
        }

        function pintarResto() {
            $(".met-sonidos").innerHTML = SONIDOS.map(s =>
                `<button type="button" class="met-chip${s.id === e.sonido ? " activo" : ""}" data-sonido="${s.id}">${s.nombre}</button>`).join("");
            $(".met-vol").value = e.vol;
            $(".met-poli-on").checked = e.poli.activo;
            $(".met-poli-n").textContent = e.poli.n;
            $(".met-poli-texto").textContent = `contra ${numPulsos(e)}`;
            $(".met-volpoli").value = e.poli.vol;
            $(".met-sil-on").checked = e.silencio.activo;
            $(".met-sil-tocar").value = e.silencio.tocar;
            $(".met-sil-callar").value = e.silencio.callar;
            $(".met-azar-on").checked = e.azar.activo;
            $(".met-azar-pct").value = e.azar.pct;
            $(".met-azar-v").textContent = e.azar.pct + " %";
            $(".met-minutos").value = e.minutos;
            $(".met-destello-on").checked = e.destello;
        }

        function pintarMemorias() {
            const lista = leer("metronomo-memorias", []);
            $(".met-memorias").innerHTML = lista.length ? lista.map((m, i) => `
                <li><button type="button" class="met-cargar" data-i="${i}">${m.nombre.replace(/</g, "&lt;")}</button>
                    <small>${m.estado.bpm} · ${m.estado.num}/${m.estado.den}</small>
                    <button type="button" class="met-borrar" data-i="${i}" aria-label="Borrar ${m.nombre.replace(/"/g, "")}">✕</button></li>`).join("")
                : `<li class="met-vacio">Aún no has guardado nada.</li>`;
        }

        function pintarTodo() {
            pintarTempo(); pintarCompas(); pintarPulsos(); pintarSubs(); pintarResto(); pintarMemorias();
        }

        /* ----- Cambios ----- */
        function ponerTempo(b) {
            e.bpm = limitar(Math.round(b), MIN_BPM, MAX_BPM);
            pintarTempo(); guardar();
        }
        function ponerCompas(num, den, agrupar = e.agrupar) {
            e.num = limitar(num, 1, 16);
            e.den = den;
            e.agrupar = !!agrupar && compuesto(e);
            if (e.agrupar && !["3", "6", "sw"].includes(e.sub)) e.sub = "3";
            e.acentos = acentosPorDefecto(e);
            reiniciarCuenta();
            pintarCompas(); pintarPulsos(); pintarSubs(); pintarResto(); pintarTempo(); guardar();
        }

        caja.addEventListener("click", ev => {
            const b = ev.target.closest("button");
            if (!b || !caja.contains(b)) return;
            const d = b.dataset;
            if (d.d) ponerTempo(e.bpm + Number(d.d));
            else if (b.classList.contains("met-pulso")) {
                const i = Number(d.i);
                e.acentos[i] = (e.acentos[i] + 3) % 4;
                pintarPulsos(); guardar();
            }
            else if (d.num) ponerCompas(e.num + Number(d.num), e.den, false);
            else if (d.den) ponerCompas(e.num, Number(d.den), false);
            else if (d.compas) {
                const [n, dd] = d.compas.split("/").map(Number);
                ponerCompas(n, dd, false);
            }
            else if (d.agrupar) ponerCompas(e.num, e.den, d.agrupar === "1");
            else if (d.sub) { e.sub = d.sub; pintarSubs(); pintarPulsos(); guardar(); }
            else if (d.sonido) {
                e.sonido = d.sonido; pintarResto(); guardar();
                prepararAudio(); sonar(e.sonido, "acento", ctx.currentTime + 0.02, e.vol);
            }
            else if (d.poli) { e.poli.n = limitar(e.poli.n + Number(d.poli), 2, 12); pintarResto(); pintarPulsos(); guardar(); }
            else if (b.classList.contains("met-play")) enMarcha ? parar() : arrancar();
            else if (b.classList.contains("met-tap")) tap();
            else if (b.classList.contains("met-completa")) pantallaCompleta();
            else if (b.classList.contains("met-reset-acentos")) { e.acentos = acentosPorDefecto(e); pintarPulsos(); guardar(); }
            else if (b.classList.contains("met-reset-todo")) {
                e = copia(POR_DEFECTO); reiniciarCuenta(); pintarTodo(); guardar();
            }
            else if (b.classList.contains("met-guardar")) {
                const campo = $(".met-nombre");
                const nombre = campo.value.trim() || `${e.bpm} · ${e.num}/${e.den}`;
                const lista = leer("metronomo-memorias", []).filter(m => m.nombre !== nombre);
                lista.push({ nombre, estado: copia(e) });
                lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
                escribir("metronomo-memorias", lista);
                campo.value = "";
                pintarMemorias();
            }
            else if (b.classList.contains("met-cargar")) {
                const m = leer("metronomo-memorias", [])[Number(d.i)];
                if (!m) return;
                e = mezclar(POR_DEFECTO, m.estado);
                if (e.acentos.length !== numPulsos(e)) e.acentos = acentosPorDefecto(e);
                reiniciarCuenta(); pintarTodo(); guardar();
            }
            else if (b.classList.contains("met-exportar")) exportar();
            else if (b.classList.contains("met-importar")) $(".met-fichero").click();
            else if (b.classList.contains("met-borrar")) {
                const lista = leer("metronomo-memorias", []);
                lista.splice(Number(d.i), 1);
                escribir("metronomo-memorias", lista);
                pintarMemorias();
            }
        });

        caja.addEventListener("input", ev => {
            const t = ev.target, c = t.classList;
            if (c.contains("met-deslizador")) ponerTempo(Number(t.value));
            else if (c.contains("met-swing-r")) { e.swing = Number(t.value); pintarSubs(); }
            else if (c.contains("met-vol")) e.vol = Number(t.value);
            else if (c.contains("met-volpoli")) e.poli.vol = Number(t.value);
            else if (c.contains("met-poli-on")) { e.poli.activo = t.checked; pintarPulsos(); }
            else if (c.contains("met-sil-on")) { e.silencio.activo = t.checked; reiniciarCuenta(); }
            else if (c.contains("met-sil-tocar")) e.silencio.tocar = limitar(Number(t.value) || 1, 1, 32);
            else if (c.contains("met-sil-callar")) e.silencio.callar = limitar(Number(t.value) || 1, 1, 32);
            else if (c.contains("met-azar-on")) e.azar.activo = t.checked;
            else if (c.contains("met-azar-pct")) { e.azar.pct = Number(t.value); $(".met-azar-v").textContent = e.azar.pct + " %"; }
            else if (c.contains("met-minutos")) e.minutos = limitar(Number(t.value) || 0, 0, 180);
            else if (c.contains("met-destello-on")) e.destello = t.checked;
            else return;
            guardar();
        });

        /* ----- Exportar / importar la lista de ajustes (.txt) ----- */
        function avisar(texto) {
            const m = $(".met-mensaje");
            m.textContent = texto;
            clearTimeout(avisar.t);
            avisar.t = setTimeout(() => { m.textContent = ""; }, 5000);
        }

        function exportar() {
            const lista = leer("metronomo-memorias", []);
            if (!lista.length) { avisar("No hay nada guardado que exportar."); return; }
            const texto = "# Metrónomo · Teoría musical\n" +
                "# Lista de ajustes guardados. Para cargarla: Mis ajustes → Importar lista.\n" +
                "[\n" + lista.map(m => JSON.stringify(m)).join(",\n") + "\n]\n";
            const url = URL.createObjectURL(new Blob([texto], { type: "text/plain;charset=utf-8" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = "metronomo-ritmos.txt";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            avisar(`Exportados ${lista.length} ajustes.`);
        }

        function importar(texto) {
            let datos;
            try {
                datos = JSON.parse(texto.split(/\r?\n/).filter(l => !l.trim().startsWith("#")).join("\n"));
            } catch (x) { avisar("Ese archivo no es una lista del metrónomo."); return; }
            if (!Array.isArray(datos)) datos = [datos];
            const buenos = datos.filter(m => m && typeof m.nombre === "string" && m.estado && typeof m.estado === "object"
                && Number.isFinite(m.estado.bpm));
            if (!buenos.length) { avisar("No he encontrado ajustes en ese archivo."); return; }
            const lista = leer("metronomo-memorias", []);
            buenos.forEach(m => {
                const nombre = m.nombre.trim().slice(0, 40) || `${m.estado.bpm} · ${m.estado.num}/${m.estado.den}`;
                const estado = mezclar(POR_DEFECTO, m.estado);
                const i = lista.findIndex(x => x.nombre === nombre);
                if (i >= 0) lista[i] = { nombre, estado }; else lista.push({ nombre, estado });
            });
            lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
            escribir("metronomo-memorias", lista);
            pintarMemorias();
            avisar(`Importados ${buenos.length} ajustes.`);
        }

        $(".met-fichero").addEventListener("change", ev => {
            const f = ev.target.files[0];
            if (!f) return;
            const lector = new FileReader();
            lector.onload = () => importar(String(lector.result));
            lector.readAsText(f, "utf-8");
            ev.target.value = "";
        });

        /* ----- Tap tempo ----- */
        let toques = [];
        function tap() {
            const ahora = performance.now();
            if (toques.length && ahora - toques[toques.length - 1] > 2000) toques = [];
            toques.push(ahora);
            if (toques.length > 8) toques.shift();
            if (toques.length >= 2) {
                const media = (toques[toques.length - 1] - toques[0]) / (toques.length - 1);
                ponerTempo(60000 / media);
            }
            const b = $(".met-tap");
            b.classList.remove("pulsado"); void b.offsetWidth; b.classList.add("pulsado");
        }

        /* ----- Motor ----- */
        let enMarcha = false, temporizador = null, siguiente = 0, pulso = 0, compas = 0, cola = [];
        let segundos = 0, ultimoReloj = 0, bloqueo = null;

        function reiniciarCuenta() { pulso = 0; compas = 0; }

        function posiciones() {
            const s = SUB[e.sub];
            if (!s.swing || e.swing <= 50) return s.pos;
            const f = e.swing / 100;                      // dónde cae la «y»
            if (s.id === "8") return [0, f];
            return [0, f / 2, 0.5, 0.5 + f / 2];          // semicorcheas con swing
        }

        function programarPulso(t) {
            const d = 60 / e.bpm, P = numPulsos(e);
            if (pulso >= P) { pulso = 0; compas++; }
            const s = SUB[e.sub];
            const ciclo = e.silencio.tocar + e.silencio.callar;
            const callando = e.silencio.activo && (compas % ciclo) >= e.silencio.tocar;
            const alAzar = e.azar.activo && !callando && Math.random() * 100 < e.azar.pct;
            const mudo = callando || alAzar;
            const nivel = e.acentos[pulso] ?? 2;

            posiciones().forEach((p, i) => {
                const tt = t + p * d;
                if (!mudo) {
                    if (i === 0) {
                        if (!s.sinPulso) sonar(e.sonido, nivel === 3 ? "acento" : "pulso", tt, e.vol * VOLUMEN_NIVEL[nivel]);
                    } else if (s.sinPulso) {
                        sonar(e.sonido, "pulso", tt, e.vol * Math.max(0.75, VOLUMEN_NIVEL[nivel]));
                    } else {
                        sonar(e.sonido, "sub", tt, e.vol * VOL_SUB);
                    }
                }
                cola.push({ t: tt, pulso, sub: i, compas, callando, alAzar, nivel });
            });

            if (e.poli.activo) {
                const n = e.poli.n;
                for (let k = 0; k < n; k++) {
                    const pos = k * P / n;                // en pulsos desde el principio del compás
                    if (pos >= pulso - 1e-9 && pos < pulso + 1 - 1e-9) {
                        const tt = t + (pos - pulso) * d;
                        if (!mudo) sonar(e.sonido, "poli", tt, e.vol * e.poli.vol);
                        cola.push({ t: tt, poli: k });
                    }
                }
            }
            pulso++;
            return d;
        }

        function programar() {
            while (siguiente < ctx.currentTime + 0.12) siguiente += programarPulso(siguiente);
        }

        function marcar(sel, i) {
            $$(sel).forEach((el, j) => el.classList.toggle("activa", j === i));
        }

        function dibujar() {
            if (!enMarcha) return;
            const ahora = ctx.currentTime;
            let ultimo = null;
            while (cola.length && cola[0].t <= ahora) {
                const ev = cola.shift();
                if ("poli" in ev) { marcar(".met-poli-fila i", ev.poli); continue; }
                ultimo = ev;
            }
            if (ultimo) {
                const pulsos = $$(".met-pulso");
                pulsos.forEach((p, j) => p.classList.toggle("activa", j === ultimo.pulso));
                pulsos.forEach((p, j) => p.querySelectorAll(".met-subpuntos i")
                    .forEach((x, k) => x.classList.toggle("activa", j === ultimo.pulso && k === ultimo.sub)));
                if (ultimo.sub === 0) {
                    if (ultimo.pulso === 0) marcar(".met-poli-fila i", -1);
                    $(".met-ncompas").textContent = ultimo.compas + 1;
                    pantalla.classList.toggle("callando", ultimo.callando);
                    const aviso = ultimo.callando ? " · 🤫 en silencio: ¡sigue tú!" : "";
                    if ($(".met-aviso").textContent !== aviso) $(".met-aviso").textContent = aviso;
                    if (e.destello && !ultimo.callando && !ultimo.alAzar && ultimo.nivel > 0) {
                        destello.className = "met-destello";
                        void destello.offsetWidth;
                        destello.className = "met-destello on" + (ultimo.nivel === 3 ? " fuerte" : "");
                    }
                }
            }
            // reloj
            const t = performance.now();
            segundos += (t - ultimoReloj) / 1000;
            ultimoReloj = t;
            const s = Math.floor(segundos);
            $(".met-reloj").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
            if (e.minutos > 0 && segundos >= e.minutos * 60) { parar(); $(".met-aviso").textContent = " · ⏰ ¡tiempo!"; return; }
            requestAnimationFrame(dibujar);
        }

        async function arrancar() {
            if (typeof sonando !== "undefined" && typeof sonando === "function") { try { sonando(); } catch (x) { } }
            prepararAudio();
            salida.gain.value = 1;
            enMarcha = true;
            reiniciarCuenta();
            cola = [];
            segundos = 0;
            ultimoReloj = performance.now();
            $(".met-aviso").textContent = "";
            siguiente = ctx.currentTime + 0.1;
            temporizador = setInterval(programar, 25);
            programar();
            requestAnimationFrame(dibujar);
            const play = $(".met-play");
            play.textContent = "■";
            play.setAttribute("aria-label", "Parar");
            caja.classList.add("en-marcha");
            try { bloqueo = await navigator.wakeLock?.request("screen"); } catch (x) { bloqueo = null; }
        }

        function parar() {
            enMarcha = false;
            clearInterval(temporizador);
            cola = [];
            if (salida) {   // corta lo que ya estaba programado
                salida.gain.setValueAtTime(0, ctx.currentTime);
                salida.disconnect();
                salida = ctx.createGain();
                salida.connect(ctx.destination);
            }
            $$(".met-pulso, .met-subpuntos i, .met-poli-fila i").forEach(x => x.classList.remove("activa"));
            pantalla.classList.remove("callando");
            const play = $(".met-play");
            play.textContent = "▶";
            play.setAttribute("aria-label", "Empezar");
            caja.classList.remove("en-marcha");
            try { bloqueo?.release(); } catch (x) { }
            bloqueo = null;
        }

        document.addEventListener("visibilitychange", async () => {
            if (enMarcha && document.visibilityState === "visible" && !bloqueo) {
                try { bloqueo = await navigator.wakeLock?.request("screen"); } catch (x) { }
            }
        });

        function pantallaCompleta() {
            if (document.fullscreenElement) document.exitFullscreen?.();
            else (caja.requestFullscreen || caja.webkitRequestFullscreen)?.call(caja);
        }

        /* ----- Teclado ----- */
        document.addEventListener("keydown", ev => {
            const t = ev.target;
            if (t.matches?.("input[type=text], input[type=number], textarea, select") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
            const k = ev.key;
            if (k === " ") { ev.preventDefault(); enMarcha ? parar() : arrancar(); }
            else if (k === "ArrowRight") { ev.preventDefault(); ponerTempo(e.bpm + 1); }
            else if (k === "ArrowLeft") { ev.preventDefault(); ponerTempo(e.bpm - 1); }
            else if (k === "ArrowUp") { ev.preventDefault(); ponerTempo(e.bpm + 5); }
            else if (k === "ArrowDown") { ev.preventDefault(); ponerTempo(e.bpm - 5); }
            else if (k === "t" || k === "T") tap();
        });

        pintarTodo();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".metronomo").forEach(crear);
    });
})();
