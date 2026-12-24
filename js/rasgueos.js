/* =====================================================
   rasgueos.js
   Dibuja un patrón de rasgueo (flechas sobre los tiempos
   1 & 2 & 3 & 4 &) y lo hace sonar con un acorde, a tempo.
   Uso:
     <div class="rasgueo" data-patron="D·D·D·D·"></div>
   data-patron: un compás, de 8 en 8 (cada tiempo y su «y»).
   Si hay más de 8, son varios compases.
   data-compas="3": compás de 3/4 (de 6 en 6); por defecto, 4/4.
   data-compas="6/8": de 6 en 6 corcheas, contadas 1 2 3 4 5 6 (fuertes
   el 1 y el 4); el tempo es de negras con puntillo (el 1 y el 4).
     D  abajo, todas las cuerdas      U  arriba
     G  abajo, solo las graves        M  abajo, las de en medio
     A  abajo, solo las agudas
     x  abajo sin tocar (la mano pasa por encima)
     o  arriba sin tocar
     ·  nada (la mano no se mueve)
     C  golpe apagado (abajo, con la palma o soltando la izquierda: «chas»)
     B  bajo: solo la nota más grave del acorde
     b  bajo alterno: la cuerda siguiente a la del bajo
     >  delante de un golpe, acentuado (más fuerte): ">D"
   Opcional:
     data-repetir="2"   cuántas veces se dibuja el patrón (por defecto,
                        hasta completar 2 compases)
     data-cambio        cambia de acorde en cada compás (dos acordes)
     data-tempo="70"    tempo inicial (negras por minuto)
     data-semis         semicorcheas: cuatro golpes por tiempo (1 e y a),
                        16 por compás de 4/4
     data-anticipa      con data-cambio, el acorde nuevo entra en el último
                        golpe del compás anterior (anticipación)
     data-editable      pulsando una flecha se cambia el golpe
     data-avanzado      botones para elegir los grupos de acordes
                        (abiertos, con cejilla, séptimas); los elegidos
                        se guardan en data-grupos
   crearRasgueo(caja) lo vuelve a construir (p. ej., tras cambiar
   data-patron); patronRasgueo(caja) devuelve el patrón actual.
   Requiere sonido.js, motor-acordes.js y acordes-abiertos.js.
   ===================================================== */

(function () {
    const POR_DEFECTO = { guitarra: ["E", "A"], guitarlele: ["A", "D"], ukelele: ["C", "F"], ukelelet: ["G", "C"] };
    let sonando = null;   // el reproductor que está sonando (solo uno a la vez)

    function instrumentoActual() {
        return typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    }


    // Flecha en SVG. parte: "todo" | "graves" | "medias" | "agudas"
    function flecha(token) {
        const golpe = token.slice(-1);
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 40 36");
        svg.setAttribute("class", "flecha");
        if (golpe === "·") return svg;
        if (golpe === "B" || golpe === "b") {
            // bajo: una nota sola (un círculo, como una cabeza de nota)
            const c = document.createElementNS(ns, "circle");
            c.setAttribute("cx", 20); c.setAttribute("cy", 18); c.setAttribute("r", 12);
            c.setAttribute("class", golpe === "B" ? "golpe bajo" : "bajo-alterno");
            svg.appendChild(c);
            const t = document.createElementNS(ns, "text");
            t.setAttribute("x", 20); t.setAttribute("y", 23);
            t.setAttribute("class", "letra-bajo");
            t.textContent = "B";
            svg.appendChild(t);
            return svg;
        }
        if (golpe === "C") {
            // golpe apagado: flecha hacia abajo con una cruz
            const tri = document.createElementNS(ns, "polygon");
            tri.setAttribute("points", "3,3 37,3 20,33");
            tri.setAttribute("class", "golpe apagado");
            svg.appendChild(tri);
            const cruz = document.createElementNS(ns, "path");
            cruz.setAttribute("d", "M12,6 L28,22 M28,6 L12,22");
            cruz.setAttribute("class", "cruz");
            svg.appendChild(cruz);
            return svg;
        }
        const arriba = golpe === "U" || golpe === "o";
        const fantasma = golpe === "x" || golpe === "o";
        const tri = document.createElementNS(ns, "polygon");
        tri.setAttribute("points", arriba ? "20,3 37,33 3,33" : "3,3 37,3 20,33");
        tri.setAttribute("class", fantasma ? "fantasma" : "golpe");
        // Graves, medias y agudas: solo se ve un tercio de la flecha (como en los apuntes)
        const tercio = { G: 0, M: 1, A: 2 }[golpe];
        if (tercio !== undefined) {
            const id = "clip-" + Math.random().toString(36).slice(2);
            const defs = document.createElementNS(ns, "defs");
            const clip = document.createElementNS(ns, "clipPath");
            clip.setAttribute("id", id);
            const r = document.createElementNS(ns, "rect");
            r.setAttribute("x", 0); r.setAttribute("width", 40);
            r.setAttribute("y", 3 + tercio * 10); r.setAttribute("height", 10);
            clip.appendChild(r); defs.appendChild(clip); svg.appendChild(defs);
            const sombra = tri.cloneNode();
            sombra.setAttribute("class", "resto");
            svg.appendChild(sombra);
            tri.setAttribute("clip-path", `url(#${id})`);
        }
        svg.appendChild(tri);
        return svg;
    }

    // Qué notas suenan en cada golpe
    function notasGolpe(golpe, entrada, instrumento) {
        if (instrumento === "bajo") {           // el bajo toca su nota del bajo en cada golpe
            const p = posicionBajo(entrada);
            return p.trastes.map((t, c) => t < 0 ? null : INSTRUMENTOS.bajo.afinacion[c] + t).filter(n => n !== null);
        }
        const pos = posicionPara(entrada, instrumento);
        const afin = INSTRUMENTOS[instrumento].afinacion;
        let notas = pos.trastes.map((t, c) => t < 0 ? null : afin[c] + t).filter(n => n !== null);
        if (golpe === "B" || golpe === "b") {
            const orden = [...notas].sort((a, b) => a - b);
            if (golpe === "B") return [orden[0]];
            // bajo alterno: la siguiente nota por encima del bajo (la cuerda de al lado)
            return [orden.find(n => n % 12 !== orden[0] % 12) ?? orden[0]];
        }
        const n = notas.length;
        const tercio = Math.max(2, Math.ceil(n / 2));
        if (golpe === "G") notas = notas.slice(0, tercio);
        if (golpe === "A") notas = notas.slice(n - tercio);
        if (golpe === "M") notas = notas.slice(Math.max(0, Math.floor(n / 2) - 1), Math.floor(n / 2) + 1);
        if (golpe === "U") notas = notas.slice(Math.floor(n / 3)).reverse();   // hacia arriba: de agudo a grave
        return notas;
    }

    // Golpe apagado: un «chas» de cuerdas tapadas (ruido corto y un golpe sordo)
    let ruidoApagado = null;
    function apagado(volumen) {
        const ctx = contextoAudio;
        if (!ruidoApagado) {
            ruidoApagado = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
            const d = ruidoApagado.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        const t = ctx.currentTime + 0.005;
        const src = ctx.createBufferSource();
        src.buffer = ruidoApagado;
        const filtro = ctx.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.frequency.value = 1800;
        filtro.Q.value = 0.7;
        const vol = ctx.createGain();
        vol.gain.setValueAtTime(0.0001, t);
        vol.gain.exponentialRampToValueAtTime(0.5 * volumen, t + 0.004);
        vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        src.connect(filtro).connect(vol).connect(ctx.destination);
        src.start(t);
        const osc = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.06);
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.exponentialRampToValueAtTime(0.35 * volumen, t + 0.003);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(g2).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.09);
    }

    function clic(cuando, fuerte) {
        const ctx = contextoAudio;
        const osc = ctx.createOscillator();
        const vol = ctx.createGain();
        osc.frequency.value = fuerte ? 1500 : 1000;
        vol.gain.setValueAtTime(0.0001, cuando);
        vol.gain.exponentialRampToValueAtTime(fuerte ? 0.3 : 0.15, cuando + 0.002);
        vol.gain.exponentialRampToValueAtTime(0.0001, cuando + 0.05);
        osc.connect(vol).connect(ctx.destination);
        osc.start(cuando);
        osc.stop(cuando + 0.07);
    }

    function crear(caja) {
        // Cada golpe es una letra, con un «>» delante si va acentuado
        const patronBase = caja.dataset.patron.replace(/\s/g, "").match(/>?[DUGMAxoCBb·]/g) || [];
        const compuesto = caja.dataset.compas === "6/8";       // 6/8: dos pulsos de tres corcheas
        const semis = !compuesto && caja.hasAttribute("data-semis");   // cuatro golpes por tiempo
        const tiempos = compuesto ? 2 : (Number(caja.dataset.compas) || 4);
        const porPulso = compuesto ? 3 : (semis ? 4 : 2);
        const porCompas = tiempos * porPulso;                   // golpes por compás
        const NUMEROS = Array.from({ length: porCompas }, (_, k) => compuesto ? String(k + 1)
            : semis ? (k % 4 ? ["", "e", "y", "a"][k % 4] : String(k / 4 + 1))
            : (k % 2 ? "&" : String(k / 2 + 1)));
        const esFuerte = k => k % porPulso === 0;               // dónde va el pulso
        const compasesBase = Math.ceil(patronBase.length / porCompas);
        const repetir = Number(caja.dataset.repetir) || Math.max(1, Math.ceil(2 / compasesBase));
        const patron = Array.from({ length: repetir }, () => patronBase).flat();
        const hayAcentos = patron.some(g => g.length > 1);
        const anticipa = caja.hasAttribute("data-anticipa");
        const cambio = caja.hasAttribute("data-cambio");
        const editable = caja.hasAttribute("data-editable");
        const avanzado = caja.hasAttribute("data-avanzado");
        const grupos = (caja.dataset.grupos || "abiertos").split(",");
        const acordesDe = inst => acordesPractica(inst, grupos);
        if (sonando && caja._parar === sonando) sonando();
        const version = caja._version = (caja._version || 0) + 1;
        caja._patron = patron;

        caja.innerHTML = `
            <div class="rasgueo-controles">
                <button type="button" class="rasgueo-play" aria-label="Tocar">▶</button>
                <label>Acorde${cambio ? "s" : ""} <select class="rasgueo-acorde"></select>${cambio ? ` <select class="rasgueo-acorde"></select>` : ""}</label>
                <label class="rasgueo-tempo-caja"><input type="range" class="rasgueo-tempo" min="40" max="140" step="5"
                    value="${caja.dataset.tempo || 70}"> <span class="rasgueo-bpm">${caja.dataset.tempo || 70}</span></label>
                <label><input type="checkbox" class="rasgueo-metronomo" checked> metrónomo</label>
            </div>
            ${avanzado ? `<div class="rasgueo-grupos"><span>Acordes de</span>
                <div class="cambios-cada" role="group" aria-label="Grupos de acordes"></div></div>` : ""}
            <div class="rasgueo-rejilla"></div>`;

        const rejilla = caja.querySelector(".rasgueo-rejilla");
        const play = caja.querySelector(".rasgueo-play");
        const selects = [...caja.querySelectorAll(".rasgueo-acorde")];
        const tempo = caja.querySelector(".rasgueo-tempo");
        const bpm = caja.querySelector(".rasgueo-bpm");
        const metronomo = caja.querySelector(".rasgueo-metronomo");

        // Un bloque por compás; con data-cambio, cada bloque lleva el nombre de su acorde
        const celdas = [];
        const etiquetas = [];
        let bloque = null;
        for (let i = 0; i < patron.length; i++) {
            if (i % porCompas === 0) {
                const compas = i / porCompas;
                bloque = document.createElement("div");
                bloque.className = "rasgueo-compas" + (cambio ? (compas % 2 ? " acorde-2" : " acorde-1") : "");
                bloque.style.gridTemplateColumns = `repeat(${porCompas}, 1fr)`;
                if (cambio) {
                    const etiqueta = document.createElement("p");
                    etiqueta.className = "rasgueo-etiqueta";
                    bloque.appendChild(etiqueta);
                    etiquetas.push(etiqueta);
                }
                rejilla.appendChild(bloque);
            }
            const celda = document.createElement("div");
            celda.className = "rasgueo-celda" + (esFuerte(i % porCompas) ? "" : " y") +
                (semis && i % 4 === 2 ? " medio" : "") + (semis ? " semi" : "") +
                (cambio && anticipa && i % porCompas === porCompas - 1 ? " anticipada" : "");   // ya es del acorde siguiente
            if (hayAcentos) {
                const ac = document.createElement("b");
                ac.className = "acento";
                ac.textContent = patron[i].length > 1 ? ">" : "";
                celda.appendChild(ac);
            }
            celda.appendChild(flecha(patron[i]));
            if (editable) {
                celda.classList.add("editable");
                celda.title = "Pulsa para cambiar el golpe";
                celda.addEventListener("click", () => {
                    // Tiempos: abajo, sin tocar, graves, medias, agudas, nada. «Y»: arriba, sin tocar, nada
                    const ciclo = i % 2 ? "Uo·" : "DxGMA·";
                    const k = ciclo.indexOf(patron[i]);
                    const nuevo = ciclo[(k + 1) % ciclo.length];
                    // Si el patrón está repetido, el cambio vale para todas sus repeticiones
                    for (let j = i % patronBase.length; j < patron.length; j += patronBase.length) {
                        patron[j] = nuevo;
                        celdas[j].replaceChild(flecha(nuevo), celdas[j].querySelector(".flecha"));
                    }
                });
            }
            const num = document.createElement("span");
            num.textContent = NUMEROS[i % porCompas];
            celda.appendChild(num);
            bloque.appendChild(celda);
            celdas.push(celda);
        }

        let instrumento;
        function rellenar() {
            instrumento = instrumentoActual();
            const lista = acordesDe(instrumento);
            const porGrupo = typeof acordesPorGrupo === "function" ? acordesPorGrupo(instrumento, grupos) : [{ lista }];
            const def = POR_DEFECTO[instrumento] || [];
            selects.forEach((s, k) => {
                const antes = s.value;
                // con varios grupos activos, las opciones van agrupadas (Abiertos, Con cejilla…)
                s.replaceChildren(...(porGrupo.length > 1
                    ? porGrupo.map(g => {
                        const og = document.createElement("optgroup");
                        og.label = g.nombre;
                        og.append(...g.lista.map(e => new Option(nombreAbierto(e).lat, e.acorde)));
                        return og;
                    })
                    : lista.map(e => new Option(nombreAbierto(e).lat, e.acorde))));
                const valido = v => v && lista.some(e => e.acorde === v);
                s.value = valido(antes) ? antes : (valido(def[k]) ? def[k] : lista[k % lista.length].acorde);
            });
            nombrar();
        }

        // Pone el nombre de cada acorde encima de sus compases
        function nombrar() {
            etiquetas.forEach((e, compas) => {
                const s = selects[compas % 2];
                e.textContent = s.options[s.selectedIndex].text;
            });
        }
        selects.forEach(s => s.addEventListener("change", nombrar));

        let enMarcha = false, temporizador = null, proximo = 0, paso = 0;

        function programar() {
            const ctx = contextoAudio;
            const porCorchea = (compuesto ? 20 : (semis ? 15 : 30)) / Number(tempo.value);   // 6/8: el pulso dura tres corcheas
            while (proximo < ctx.currentTime + 0.12) {
                const p = paso % patron.length;
                const cuando = proximo;
                if (metronomo.checked && esFuerte(p % porCompas)) clic(cuando, p % porCompas === 0);
                const token = patron[p], golpe = token.slice(-1);
                const volumen = token.length > 1 ? 1.35 : (hayAcentos ? 0.75 : 1);
                // con anticipación, el último golpe del compás ya es del acorde siguiente
                const compas = Math.floor(paso / porCompas) + (anticipa && paso % porCompas === porCompas - 1 ? 1 : 0);
                const entrada = acordesDe(instrumento).find(e => e.acorde === selects[cambio ? compas % 2 : 0].value);
                const retraso = Math.max(0, (cuando - ctx.currentTime) * 1000);
                setTimeout(() => {
                    if (!enMarcha) return;
                    celdas.forEach((c, k) => c.classList.toggle("activa", k === p));
                    if ("DUGMA".includes(golpe)) tocarNotas(notasGolpe(golpe, entrada, instrumento), golpe === "D" || golpe === "U" ? (semis ? 0.008 : 0.012) : 0.02, volumen);
                    else if (golpe === "B" || golpe === "b") tocarNotas(notasGolpe(golpe, entrada, instrumento), 0, volumen * 1.3);
                    else if (golpe === "C") apagado(volumen);
                }, retraso);
                paso++;
                proximo += porCorchea;
            }
        }

        function parar() {
            enMarcha = false;
            clearInterval(temporizador);
            celdas.forEach(c => c.classList.remove("activa"));
            play.textContent = "▶";
            play.setAttribute("aria-label", "Tocar");
            if (sonando === parar) sonando = null;
        }
        caja._parar = parar;

        function arrancar() {
            if (sonando) sonando();
            contextoAudio = contextoAudio || new (window.AudioContext || window.webkitAudioContext)();
            if (contextoAudio.state === "suspended") contextoAudio.resume();
            enMarcha = true;
            paso = 0;
            proximo = contextoAudio.currentTime + 0.1;
            temporizador = setInterval(programar, 25);
            programar();
            play.textContent = "■";
            play.setAttribute("aria-label", "Parar");
            sonando = parar;
        }

        if (avanzado) botonesGruposPractica(caja.querySelector(".rasgueo-grupos .cambios-cada"), grupos, () => {
            caja.dataset.grupos = grupos.join(",");
            rellenar();
        });

        play.addEventListener("click", () => enMarcha ? parar() : arrancar());
        tempo.addEventListener("input", () => { bpm.textContent = tempo.value; });
        document.addEventListener("preferencia", e => {
            if (e.detail.nombre !== "instrumento" || caja._version !== version) return;
            if (enMarcha) parar();
            rellenar();
        });
        rellenar();
    }

    window.crearRasgueo = crear;
    window.patronRasgueo = caja => (caja._patron || []).join("");

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".rasgueo").forEach(crear);
    });
})();
