/* =====================================================
   cambios.js
   Ejercicio de cambios de acorde con metrónomo: eliges
   dos o más acordes, el tempo y cada cuántos tiempos se
   cambia, y la página te va marcando cuál toca ahora y
   cuál viene después.
   Los acordes salen de ACORDES_ABIERTOS (acordes-abiertos.js)
   según el instrumento elegido. Con data-avanzado, también los
   de cejilla y séptima (datos/acordes-toca.js), con botones.
   Uso: <div class="cambios-acordes" data-avanzado></div>
   Requiere motor-acordes.js, diagrama.js, sonido.js y
   acordes-abiertos.js.
   ===================================================== */

(function () {
    // Pareja con la que empieza el ejercicio en cada instrumento
    const POR_DEFECTO = { guitarra: ["C", "G"], guitarlele: ["C", "G"], ukelele: ["C", "F"] };
    const TIEMPOS_POR_COMPAS = 4;

    function instrumentoActual() {
        return typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    }


    function clic(cuando, fuerte) {
        const ctx = contextoAudio;
        const osc = ctx.createOscillator();
        const vol = ctx.createGain();
        osc.frequency.value = fuerte ? 1500 : 1000;
        vol.gain.setValueAtTime(0.0001, cuando);
        vol.gain.exponentialRampToValueAtTime(fuerte ? 0.5 : 0.25, cuando + 0.002);
        vol.gain.exponentialRampToValueAtTime(0.0001, cuando + 0.06);
        osc.connect(vol).connect(ctx.destination);
        osc.start(cuando);
        osc.stop(cuando + 0.08);
    }

    function crear(caja) {
        // data-avanzado: botones para elegir qué grupos de acordes salen (abiertos, cejilla, séptimas)
        const avanzado = caja.hasAttribute("data-avanzado");
        const grupos = ["abiertos"];
        const acordesDe = inst => acordesPractica(inst, grupos);
        caja.innerHTML = `
            ${avanzado ? `<div class="cambios-fila">
                <span class="cambios-etiqueta">Acordes de</span>
                <div class="cambios-cada cambios-grupos" role="group" aria-label="Grupos de acordes"></div>
            </div>` : ""}
            <div class="cambios-fila">
                <span class="cambios-etiqueta">Acordes</span>
                <div class="cambios-elegir" role="group" aria-label="Acordes del ejercicio"></div>
            </div>
            <div class="cambios-fila">
                <label class="cambios-etiqueta" for="tempo-cambios">Tempo</label>
                <input type="range" id="tempo-cambios" class="cambios-tempo" min="40" max="160" step="5" value="60">
                <span class="cambios-bpm">60</span>&nbsp;<small>por minuto</small>
            </div>
            <div class="cambios-fila">
                <span class="cambios-etiqueta">Cambia cada</span>
                <div class="cambios-cada" role="group" aria-label="Cada cuántos tiempos se cambia">
                    <button type="button" data-cada="8">2 compases</button>
                    <button type="button" data-cada="4" class="activo">compás</button>
                    <button type="button" data-cada="2">2 tiempos</button>
                </div>
            </div>
            <div class="cambios-fila">
                <label><input type="checkbox" class="cambios-suena" checked> Que suene el acorde al cambiar</label>
            </div>
            <div class="cambios-escenario">
                <div class="cambios-ahora"></div>
                <div class="cambios-lado">
                    <div class="cambios-pulsos">${"<span></span>".repeat(TIEMPOS_POR_COMPAS)}</div>
                    <p class="cambios-siguiente"></p>
                    <button type="button" class="cambios-empezar">▶ Empezar</button>
                </div>
            </div>
            <p class="cambios-aviso oculto">Elige al menos dos acordes.</p>`;

        const elegir = caja.querySelector(".cambios-elegir");
        const tempo = caja.querySelector(".cambios-tempo");
        const bpm = caja.querySelector(".cambios-bpm");
        const suena = caja.querySelector(".cambios-suena");
        const ahora = caja.querySelector(".cambios-ahora");
        const siguiente = caja.querySelector(".cambios-siguiente");
        const pulsos = [...caja.querySelectorAll(".cambios-pulsos span")];
        const empezar = caja.querySelector(".cambios-empezar");
        const aviso = caja.querySelector(".cambios-aviso");

        let instrumento = instrumentoActual();
        let elegidos = [];          // nombres de acorde, en el orden en que se eligieron
        let cada = 4;
        let enMarcha = false, temporizador = null, proximo = 0, pulso = 0;

        function entrada(nombre) {
            return acordesDe(instrumento).find(e => e.acorde === nombre);
        }

        function pintarElegir() {
            instrumento = instrumentoActual();
            const lista = acordesDe(instrumento);
            elegidos = elegidos.filter(n => lista.some(e => e.acorde === n));
            if (elegidos.length < 2) elegidos = (POR_DEFECTO[instrumento] || []).filter(n => lista.some(e => e.acorde === n));
            if (elegidos.length < 2) elegidos = lista.slice(0, 2).map(e => e.acorde);
            elegir.replaceChildren();
            lista.forEach(e => {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = nombreAbierto(e).lat;
                b.classList.toggle("activo", elegidos.includes(e.acorde));
                b.addEventListener("click", () => {
                    elegidos = elegidos.includes(e.acorde)
                        ? elegidos.filter(n => n !== e.acorde)
                        : [...elegidos, e.acorde];
                    b.classList.toggle("activo", elegidos.includes(e.acorde));
                    aviso.classList.toggle("oculto", elegidos.length >= 2);
                    if (!enMarcha) mostrar(0);
                });
                elegir.appendChild(b);
            });
            mostrar(0);
        }

        // Dibuja el acorde número i de la lista elegida, y el que viene después
        function mostrar(i) {
            ahora.replaceChildren();
            if (!elegidos.length) { siguiente.textContent = ""; return; }
            const e = entrada(elegidos[i % elegidos.length]);
            const pos = posicionAbierta(e);
            const n = nombreAbierto(e);
            const titulo = document.createElement("p");
            titulo.className = "cambios-nombre";
            titulo.textContent = n.lat;
            ahora.appendChild(titulo);
            ahora.appendChild(dibujarDiagrama(pos, { instrumento, raiz: n.acorde.raiz, tipo: n.acorde.tipo, modo: "dedos" }));
            const sig = entrada(elegidos[(i + 1) % elegidos.length]);
            siguiente.innerHTML = elegidos.length > 1 ? `Después: <b>${nombreAbierto(sig).lat}</b>` : "";
            return { pos };
        }

        function programar() {
            const ctx = contextoAudio;
            const segundosPorPulso = 60 / Number(tempo.value);
            while (proximo < ctx.currentTime + 0.12) {
                const p = pulso;
                const cuando = proximo;
                clic(cuando, p % TIEMPOS_POR_COMPAS === 0);
                const retraso = Math.max(0, (cuando - ctx.currentTime) * 1000);
                setTimeout(() => {
                    if (!enMarcha) return;
                    pulsos.forEach((x, k) => x.classList.toggle("activo", k === p % TIEMPOS_POR_COMPAS));
                    if (p % cada === 0) {
                        const r = mostrar(Math.floor(p / cada));
                        if (r && suena.checked) tocarPosicion(r.pos, instrumento);
                    }
                }, retraso);
                pulso++;
                proximo += segundosPorPulso;
            }
        }

        function arrancar() {
            if (elegidos.length < 2) { aviso.classList.remove("oculto"); return; }
            contextoAudio = contextoAudio || new (window.AudioContext || window.webkitAudioContext)();
            if (contextoAudio.state === "suspended") contextoAudio.resume();
            enMarcha = true;
            pulso = 0;
            proximo = contextoAudio.currentTime + 0.1;
            temporizador = setInterval(programar, 25);
            programar();
            empezar.textContent = "■ Parar";
            caja.classList.add("en-marcha");
        }

        function parar() {
            enMarcha = false;
            clearInterval(temporizador);
            pulsos.forEach(x => x.classList.remove("activo"));
            empezar.textContent = "▶ Empezar";
            caja.classList.remove("en-marcha");
            mostrar(0);
        }

        if (avanzado) botonesGruposPractica(caja.querySelector(".cambios-grupos"), grupos, () => {
            if (enMarcha) parar();
            pintarElegir();
        });

        empezar.addEventListener("click", () => enMarcha ? parar() : arrancar());
        tempo.addEventListener("input", () => { bpm.textContent = tempo.value; });
        caja.querySelectorAll(".cambios-cada button").forEach(b => b.addEventListener("click", () => {
            caja.querySelectorAll(".cambios-cada button").forEach(x => x.classList.toggle("activo", x === b));
            cada = Number(b.dataset.cada);
        }));
        document.addEventListener("preferencia", e => {
            if (e.detail.nombre !== "instrumento") return;
            if (enMarcha) parar();
            pintarElegir();
        });

        pintarElegir();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".cambios-acordes").forEach(crear);
    });
})();
