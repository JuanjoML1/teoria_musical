/* =====================================================
   afinador.js
   Afinador con el micrófono del móvil u ordenador.
   - Detecta la nota con el algoritmo YIN.
   - Modo automático (busca la cuerda más cercana) o una
     cuerda concreta.
   - Semáforo como el de los afinadores: rojo (bajo),
     verde (afinado, ±5 cents), rojo (alto).
   El navegador pide permiso para usar el micrófono; solo
   funciona en páginas https (GitHub Pages) o en localhost.
   Afina guitarra, ukelele o guitarlele según el instrumento
   elegido en el menú G/U/L (preferencias.js, si está).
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
        ]
    };
    let CUERDAS = AFINACIONES.guitarra;
    const NOMBRES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
    const NOMBRES_EN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const TOLERANCIA = 5;      // cents para dar la nota por afinada
    const frecuencia = midi => 440 * Math.pow(2, (midi - 69) / 12);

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
            const instrumento = typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
            CUERDAS = AFINACIONES[instrumento] || AFINACIONES.guitarra;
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
            const nombreInst = { guitarra: "guitarra", ukelele: "ukelele", guitarlele: "guitarlele" }[instrumento] || "guitarra";
            caja.dataset.instrumento = nombreInst;
            const afin = $(".afinador-afinacion");
            if (afin) afin.textContent = `Afinando ${nombreInst}: ` + CUERDAS.map(c => c.nota).join(" – ");
        }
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
                const f = yin(buf, ctx.sampleRate);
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
            if (cuerdaFija) {
                objetivo = cuerdaFija;
            } else {
                objetivo = CUERDAS.reduce((a, b) => Math.abs(b.midi - midiReal) < Math.abs(a.midi - midiReal) ? b : a);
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
            notaEnEl.textContent = objetivo.en + (objetivo.n ? ` · ${objetivo.n}ª cuerda` : "");

            const afinada = Math.abs(cents) <= TOLERANCIA;
            caja.classList.toggle("afinada", afinada);
            if (afinada) {
                luces.bien.classList.add("encendida");
                estado.textContent = "¡Afinada!";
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
