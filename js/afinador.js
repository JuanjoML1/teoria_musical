/* =====================================================
   afinador.js
   Afinador con el micrófono del móvil u ordenador.
   - Detecta la nota con el algoritmo YIN.
   - Modo por cuerdas: automático (busca la cuerda más cercana)
     o una cuerda concreta, con la afinación estándar o toda
     ella más grave (medio tono, un tono, tono y medio).
   - Modo cromático: dice qué nota suena (con su octava), sin
     cuerdas, para cualquier afinación.
   - La de referencia ajustable (440 Hz por defecto).
   - Semáforo como el de los afinadores: rojo (bajo),
     verde (afinado, ±5 cents), rojo (alto).
   El navegador pide permiso para usar el micrófono; solo
   funciona en páginas https (GitHub Pages) o en localhost.
   Afina guitarra, ukelele o guitarlele según el instrumento
   elegido en el menú del instrumento (preferencias.js, si está).
   Uso: <div class="afinador"></div>
   ===================================================== */

(function () {
    // Cuerdas de cada instrumento, de la más grave (n mayor) a la 1ª
    const AFINACIONES = {
        guitarra: [
            { n: 6, nota: "Mi", en: "E", midi: 40 }, { n: 5, nota: "La", en: "A", midi: 45 },
            { n: 4, nota: "Re", en: "D", midi: 50 }, { n: 3, nota: "Sol", en: "G", midi: 55 },
            { n: 2, nota: "Si", en: "B", midi: 59 }, { n: 1, nota: "Mi", en: "E", midi: 64 }
        ],
        ukelele: [   // Sol agudo (reentrante)
            { n: 4, nota: "Sol", en: "G", midi: 67 }, { n: 3, nota: "Do", en: "C", midi: 60 },
            { n: 2, nota: "Mi", en: "E", midi: 64 }, { n: 1, nota: "La", en: "A", midi: 69 }
        ],
        guitarlele: [
            { n: 6, nota: "La", en: "A", midi: 45 }, { n: 5, nota: "Re", en: "D", midi: 50 },
            { n: 4, nota: "Sol", en: "G", midi: 55 }, { n: 3, nota: "Do", en: "C", midi: 60 },
            { n: 2, nota: "Mi", en: "E", midi: 64 }, { n: 1, nota: "La", en: "A", midi: 69 }
        ],
        mandolina: [ // por quintas, como el violín
            { n: 4, nota: "Sol", en: "G", midi: 55 }, { n: 3, nota: "Re", en: "D", midi: 62 },
            { n: 2, nota: "La", en: "A", midi: 69 }, { n: 1, nota: "Mi", en: "E", midi: 76 }
        ],
        laud: [      // por cuartas (la bandurria, una octava más aguda: también la reconoce)
            { n: 6, nota: "Sol#", en: "G#", midi: 44 }, { n: 5, nota: "Do#", en: "C#", midi: 49 },
            { n: 4, nota: "Fa#", en: "F#", midi: 54 }, { n: 3, nota: "Si", en: "B", midi: 59 },
            { n: 2, nota: "Mi", en: "E", midi: 64 }, { n: 1, nota: "La", en: "A", midi: 69 }
        ],
        bouzuki: [   // irlandés, GDAD
            { n: 4, nota: "Sol", en: "G", midi: 43 }, { n: 3, nota: "Re", en: "D", midi: 50 },
            { n: 2, nota: "La", en: "A", midi: 57 }, { n: 1, nota: "Re", en: "D", midi: 62 }
        ],
        bajo: [      // una octava por debajo de las cuatro graves de la guitarra
            { n: 4, nota: "Mi", en: "E", midi: 28 }, { n: 3, nota: "La", en: "A", midi: 33 },
            { n: 2, nota: "Re", en: "D", midi: 38 }, { n: 1, nota: "Sol", en: "G", midi: 43 }
        ]
    };
    let CUERDAS = AFINACIONES.guitarra;
    // Preferencias del afinador (modo, afinación más grave, La de referencia), guardadas en el navegador
    const CLAVE = "teoria-afinador";
    const op = Object.assign({ modo: "cuerdas", desplazamiento: 0, la: 440 }, (() => {
        try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; }
    })());
    const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(op)); } catch (e) { /* sin almacenamiento */ } };
    const DESPLAZAMIENTOS = [[0, "Estándar"], [-1, "½ tono más grave"], [-2, "1 tono más grave"], [-3, "1½ tono más grave"]];
    const NOMBRES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
    const NOMBRES_EN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const TOLERANCIA = 5;      // cents para dar la nota por afinada
    const frecuencia = midi => op.la * Math.pow(2, (midi - 69) / 12);
    const octava = midi => Math.floor(midi / 12) - 1;   // Do central (midi 60) = Do4

    /* ---------- Detección de la frecuencia (YIN) ---------- */
    function yin(buf, sr, fMin = 60, fMax = 1200, umbral = 0.15) {
        const tauMin = Math.floor(sr / fMax), tauMax = Math.min(Math.floor(sr / fMin), buf.length >> 1);
        // nivel mínimo: si casi no suena nada, no se calcula
        let rms = 0;
        for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
        if (Math.sqrt(rms / buf.length) < 0.01) return null;

        const W = buf.length - tauMax;
        const d = new Float32Array(tauMax + 1);
        for (let tau = 1; tau <= tauMax; tau++) {
            let s = 0;
            for (let i = 0; i < W; i++) {
                const x = buf[i] - buf[i + tau];
                s += x * x;
            }
            d[tau] = s;
        }
        // diferencia normalizada acumulada
        const dn = new Float32Array(tauMax + 1);
        dn[0] = 1;
        let acum = 0;
        for (let tau = 1; tau <= tauMax; tau++) {
            acum += d[tau];
            dn[tau] = acum ? d[tau] * tau / acum : 1;
        }
        let tau = -1;
        for (let t = tauMin; t <= tauMax; t++) {
            if (dn[t] < umbral) {
                while (t + 1 <= tauMax && dn[t + 1] < dn[t]) t++;
                tau = t;
                break;
            }
        }
        if (tau < 0) return null;
        // interpolación parabólica para afinar el periodo
        const a = dn[tau - 1] ?? dn[tau], b = dn[tau], c = dn[tau + 1] ?? dn[tau];
        const den = a + c - 2 * b;
        const ajuste = den ? (a - c) / (2 * den) : 0;
        return sr / (tau + ajuste);
    }

    function crear(caja) {
        caja.innerHTML = `
            <div class="afinador-modos">
                <div class="botones-modo" role="group" aria-label="Modo">
                    <button type="button" data-modo="cuerdas">Por cuerdas</button>
                    <button type="button" data-modo="cromatico">Cromático</button>
                </div>
                <label class="afinador-desplazamiento">Afinación
                    <select>${DESPLAZAMIENTOS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>
                </label>
                <label class="afinador-la">La =
                    <input type="number" min="415" max="466" step="1" inputmode="numeric"> Hz
                </label>
            </div>
            <p class="afinador-afinacion"></p>
            <div class="afinador-pantalla">
                <div class="afinador-nota"><span class="nota">–</span><span class="nota-en"></span></div>
                <div class="afinador-medidor">
                    <div class="escala"><span>−50</span><span>0</span><span>+50</span></div>
                    <div class="barra"><div class="zona-verde"></div><div class="aguja"></div></div>
                </div>
                <div class="semaforo">
                    <span class="luz bajo" title="Bajo">▲</span>
                    <span class="luz bien" title="Afinada">●</span>
                    <span class="luz alto" title="Alto">▼</span>
                </div>
                <p class="afinador-estado">Pulsa «Empezar» y deja que el navegador use el micrófono.</p>
            </div>
            <div class="afinador-controles">
                <button type="button" class="btn-afinador">🎤 Empezar</button>
                <div class="selector-cuerda" role="group" aria-label="Cuerda"></div>
            </div>`;

        const $ = s => caja.querySelector(s);
        const notaEl = $(".nota"), notaEnEl = $(".nota-en"), aguja = $(".aguja"), estado = $(".afinador-estado");
        const luces = { bajo: $(".luz.bajo"), bien: $(".luz.bien"), alto: $(".luz.alto") };
        let cuerdaFija = null;
        let ctx = null, analizador = null, flujo = null, buf = null, activo = false, ultimo = 0;
        const historial = [];

        // Botones de cuerda: se rehacen al cambiar de instrumento
        function pintarCuerdas() {
            // se afina el instrumento de verdad (con el transpositor encendido, el ukelele sigue siendo Sol Do Mi La)
            const instrumento = typeof instrumentoReal === "function" ? instrumentoReal() : typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
            const d = Number(op.desplazamiento) || 0;
            CUERDAS = (AFINACIONES[instrumento] || AFINACIONES.guitarra).map(c =>
                ({ ...c, midi: c.midi + d, nota: NOMBRES[(c.midi + d) % 12], en: NOMBRES_EN[(c.midi + d) % 12] }));
            cuerdaFija = null;
            historial.length = 0;
            const sel = $(".selector-cuerda");
            sel.innerHTML = `<button type="button" data-cuerda="auto" aria-pressed="true">Auto</button>` +
                CUERDAS.map(c => `<button type="button" data-cuerda="${c.n}" aria-pressed="false">${c.n}ª ${c.nota}</button>`).join("");
            sel.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
                cuerdaFija = b.dataset.cuerda === "auto" ? null : CUERDAS.find(c => String(c.n) === b.dataset.cuerda);
                sel.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
                historial.length = 0;
            }));
            const nombreInst = { guitarra: "guitarra", ukelele: "ukelele", guitarlele: "guitalele", bajo: "bajo", mandolina: "mando/bouzuki", bouzuki: "bouzuki irlandés", laud: "laúd/bandurria" }[instrumento] || "guitarra";
            caja.dataset.instrumento = nombreInst;
            const afin = $(".afinador-afinacion");
            if (afin) afin.textContent = op.modo === "cromatico"
                ? "Modo cromático: toca cualquier nota y te digo cuál es. Afina como quieras."
                : `Afinando ${nombreInst}: ` + CUERDAS.map(c => c.nota).join(" – ") +
                  (op.desplazamiento ? ` (${DESPLAZAMIENTOS.find(x => x[0] === Number(op.desplazamiento))[1]})` : "");
            // Controles según el modo
            caja.classList.toggle("modo-cromatico", op.modo === "cromatico");
            caja.querySelectorAll("[data-modo]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modo === op.modo ? "true" : "false"));
            $(".afinador-desplazamiento select").value = String(op.desplazamiento);
            $(".afinador-la input").value = op.la;
        }
        caja.querySelectorAll("[data-modo]").forEach(b => b.addEventListener("click", () => {
            op.modo = b.dataset.modo; guardar(); pintarCuerdas(); mostrar(null);
        }));
        $(".afinador-desplazamiento select").addEventListener("change", e => {
            op.desplazamiento = Number(e.target.value); guardar(); pintarCuerdas();
        });
        $(".afinador-la input").addEventListener("change", e => {
            const v = Math.round(Number(e.target.value));
            op.la = v >= 415 && v <= 466 ? v : 440;
            e.target.value = op.la; guardar();
        });
        pintarCuerdas();
        document.addEventListener("preferencia", e => { if (e.detail.nombre === "instrumento") pintarCuerdas(); });

        $(".btn-afinador").addEventListener("click", () => activo ? parar() : empezar());

        async function empezar() {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                estado.textContent = "Este navegador no deja usar el micrófono aquí. Abre la página publicada (https).";
                return;
            }
            try {
                flujo = await navigator.mediaDevices.getUserMedia({
                    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
                });
            } catch (e) {
                estado.textContent = "No hay permiso para usar el micrófono.";
                return;
            }
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            const fuente = ctx.createMediaStreamSource(flujo);
            analizador = ctx.createAnalyser();
            analizador.fftSize = 4096;
            fuente.connect(analizador);
            buf = new Float32Array(analizador.fftSize);
            activo = true;
            caja.classList.add("escuchando");
            $(".btn-afinador").textContent = "⏹ Parar";
            estado.textContent = "Toca una cuerda al aire…";
            requestAnimationFrame(bucle);
        }

        function parar() {
            activo = false;
            caja.classList.remove("escuchando");
            if (flujo) flujo.getTracks().forEach(t => t.stop());
            if (ctx) ctx.close();
            ctx = null;
            $(".btn-afinador").textContent = "🎤 Empezar";
            estado.textContent = "Afinador parado.";
            mostrar(null);
        }

        function bucle(t) {
            if (!activo) return;
            if (t - ultimo > 60) {          // unas 15 medidas por segundo
                ultimo = t;
                analizador.getFloatTimeDomainData(buf);
                // límite inferior: por debajo de la cuerda más grave (el Mi del bajo está a 41 Hz)
                const grave = op.modo === "cromatico" ? 28 : Math.min(...CUERDAS.map(c => c.midi)) - (caja.dataset.instrumento === "mando/bouzuki" ? 12 : 0);
                const f = yin(buf, ctx.sampleRate, Math.min(60, frecuencia(grave) * 0.75));
                if (f) {
                    historial.push(f);
                    if (historial.length > 5) historial.shift();
                    const ordenadas = historial.slice().sort((a, b) => a - b);
                    mostrar(ordenadas[ordenadas.length >> 1]);
                } else if (historial.length) {
                    historial.shift();
                    if (!historial.length) mostrar(null);
                }
            }
            requestAnimationFrame(bucle);
        }

        function mostrar(f) {
            Object.values(luces).forEach(l => l.classList.remove("encendida"));
            if (!f) {
                notaEl.textContent = "–";
                notaEnEl.textContent = "";
                aguja.style.left = "50%";
                caja.classList.remove("afinada");
                return;
            }
            const midiReal = 69 + 12 * Math.log2(f / 440);
            let objetivo;
            if (op.modo === "cromatico") {
                const m = Math.round(midiReal);
                objetivo = { midi: m, nota: NOMBRES[m % 12] + octava(m), en: NOMBRES_EN[m % 12] + octava(m), n: null, hz: true };
            } else if (cuerdaFija) {
                objetivo = cuerdaFija;
            } else {
                // mandolina/bouzuki y bandurria/laúd: las mismas notas en dos octavas
                // mando/bouzuki (el bouzuki, una octava más grave) y laúd (la bandurria, una más aguda)
                const octava = { "mando/bouzuki": -12, "laúd/bandurria": 12 }[caja.dataset.instrumento] || 0;
                const candidatas = octava ? [...CUERDAS, ...CUERDAS.map(c => ({ ...c, midi: c.midi + octava }))] : CUERDAS;
                objetivo = candidatas.reduce((a, b) => Math.abs(b.midi - midiReal) < Math.abs(a.midi - midiReal) ? b : a);
                // lejos de cualquier cuerda: se enseña la nota cromática
                if (Math.abs(objetivo.midi - midiReal) > 1.5) {
                    const m = Math.round(midiReal);
                    objetivo = { midi: m, nota: NOMBRES[m % 12], en: NOMBRES_EN[m % 12], n: null };
                }
            }
            const cents = 1200 * Math.log2(f / frecuencia(objetivo.midi));
            const limitado = Math.max(-50, Math.min(50, cents));
            aguja.style.left = (50 + limitado) + "%";
            notaEl.textContent = objetivo.nota;
            notaEnEl.textContent = objetivo.en + (objetivo.n ? ` · ${objetivo.n}ª cuerda` : "") + (objetivo.hz ? ` · ${f.toFixed(1)} Hz` : "");

            const afinada = Math.abs(cents) <= TOLERANCIA;
            caja.classList.toggle("afinada", afinada);
            if (afinada) {
                luces.bien.classList.add("encendida");
                estado.textContent = op.modo === "cromatico" ? `¡Justo! (${cents >= 0 ? "+" : ""}${Math.round(cents)} cents)` : "¡Afinada!";
            } else if (cents < 0) {
                luces.bajo.classList.add("encendida");
                estado.textContent = `Baja (${Math.round(cents)} cents): aprieta la clavija, poco a poco.`;
            } else {
                luces.alto.classList.add("encendida");
                estado.textContent = `Alta (+${Math.round(cents)} cents): afloja de más y vuelve a subir.`;
            }
            caja.dataset.frecuencia = f.toFixed(2);   // útil para comprobarlo
        }
    }

    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".afinador").forEach(crear));
})();
