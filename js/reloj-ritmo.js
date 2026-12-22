/* =====================================================
   reloj-ritmo.js
   El ritmo dibujado como un reloj (La geometría del ritmo).
   Cada compás es una vuelta; cada paso, un punto; los
   golpes, puntos encendidos unidos en un polígono. Mientras
   suena, una aguja gira. Debajo, la misma información en
   una fila de casillas.

   Uso: <div class="reloj-ritmo" ...></div>
     data-pasos="16"             pasos por vuelta
     data-golpes="x..x..x."      golpes de la primera capa (x = golpe)
     data-capas='[{"golpes":"x...","sonido":"bombo","nombre":"Bombo"}, ...]'
                                 varias capas (anillos), en lugar de data-golpes
     data-sonido="clave"         sonido de la primera capa
     data-presets="tresillo,clave-son"   botones con ritmos de la tabla RITMOS
     data-editable               pinchar en los puntos pone y quita golpes
     data-euclideo               controles de golpes y pasos (ritmos euclídeos)
     data-girar                  botones para girar el polígono
     data-poli="3,4"             polirritmo: dos polígonos regulares (con controles)
     data-tempo="90"             pulsos por minuto
   Sonidos: clave, bombo, caja, charles, cencerro, palmas
   ===================================================== */

(function () {
    /* ---------- Ritmos con nombre ---------- */
    const RITMOS = {
        "negras": { nombre: "Cuatro negras", pasos: 16, golpes: "x...x...x...x..." },
        "backbeat": { nombre: "El 2 y el 4", pasos: 16, golpes: "....x.......x..." },
        "corcheas": { nombre: "Corcheas", pasos: 16, golpes: "x.x.x.x.x.x.x.x." },
        "tresillo": { nombre: "Tresillo (3+3+2)", pasos: 8, golpes: "x..x..x." },
        "cinquillo": { nombre: "Cinquillo", pasos: 8, golpes: "x.xx.xx." },
        "clave-son": { nombre: "Clave son 3-2", pasos: 16, golpes: "x..x..x...x.x..." },
        "clave-son-23": { nombre: "Clave son 2-3", pasos: 16, golpes: "..x.x...x..x..x." },
        "clave-rumba": { nombre: "Clave rumba 3-2", pasos: 16, golpes: "x..x...x..x.x..." },
        "bossa": { nombre: "Bossa nova", pasos: 16, golpes: "x..x..x...x..x.." },
        "bembe": { nombre: "Bembé (12/8)", pasos: 12, golpes: "x.x.xx.x.x.x" },
        "swing": { nombre: "Swing", pasos: 12, golpes: "x.xx.xx.xx.x" },
        "tresillos": { nombre: "Tresillos", pasos: 12, golpes: "xxxxxxxxxxxx" },
        "rock": {
            nombre: "Rock", pasos: 16, capas: [
                { nombre: "Charles", sonido: "charles", golpes: "x.x.x.x.x.x.x.x." },
                { nombre: "Caja", sonido: "caja", golpes: "....x.......x..." },
                { nombre: "Bombo", sonido: "bombo", golpes: "x.......x.x....." }]
        },
        "disco": {
            nombre: "Disco", pasos: 16, capas: [
                { nombre: "Charles", sonido: "charles", golpes: "..x...x...x...x." },
                { nombre: "Caja", sonido: "caja", golpes: "....x.......x..." },
                { nombre: "Bombo", sonido: "bombo", golpes: "x...x...x...x..." }]
        },
        "dembow": {
            nombre: "Dembow (reguetón)", pasos: 16, capas: [
                { nombre: "Charles", sonido: "charles", golpes: "x.x.x.x.x.x.x.x." },
                { nombre: "Caja", sonido: "caja", golpes: "...x..x....x..x." },
                { nombre: "Bombo", sonido: "bombo", golpes: "x...x...x...x..." }]
        }
    };

    // Ritmos euclídeos conocidos (golpes, pasos): nombre
    const EUCLIDEOS = {
        "2,4": "el 1 y el 3", "4,16": "cuatro negras", "3,8": "el tresillo", "5,8": "el cinquillo cubano",
        "7,12": "el bembé africano", "5,16": "la bossa nova", "7,16": "un patrón de samba"
    };

    const COLORES = ["var(--estribillo)", "var(--acorde-gr)", "var(--puente)", "var(--acorde-ag)"];
    const SONIDO_CAPA = ["clave", "cencerro", "palmas", "bombo"];

    const mcd = (a, b) => b ? mcd(b, a % b) : a;
    const mcm = (a, b) => a * b / mcd(a, b);

    // Reparte k golpes en n pasos lo más igualados posible (empieza en golpe)
    function euclideo(k, n) {
        return Array.from({ length: n }, (_, i) => k > 0 && (i * k) % n < k);
    }
    const leer = cadena => [...cadena].map(c => c === "x" || c === "X");
    const escribir = golpes => golpes.map(g => g ? "x" : ".").join("");

    // Distancias entre golpes: «3+3+2»
    function grupos(golpes) {
        const pos = golpes.map((g, i) => g ? i : -1).filter(i => i >= 0);
        if (pos.length < 2) return pos.length ? String(golpes.length) : "";
        return pos.map((p, i) => ((pos[(i + 1) % pos.length] - p + golpes.length - 1) % golpes.length) + 1).join("+");
    }

    // ¿Es un giro de un ritmo con nombre?
    function reconocer(golpes) {
        const n = golpes.length, txt = escribir(golpes);
        const lista = Object.values(RITMOS).filter(r => r.golpes && r.pasos === n);
        const exacto = lista.find(r => r.golpes === txt);       // primero, tal cual
        if (exacto) return exacto.nombre;
        for (const r of lista)
            for (let g = 1; g < n; g++)
                if (r.golpes.slice(g) + r.golpes.slice(0, g) === txt) return r.nombre + " (girado)";
        return "";
    }

    /* ---------- Sonido (Web Audio, programado por adelantado) ---------- */
    let ctx = null, ruido = null;
    function audio() {
        if (!ctx) {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
            const d = ruido.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === "suspended") ctx.resume();
        return ctx;
    }
    function env(t, g, dur, destino) {
        const v = ctx.createGain();
        v.gain.setValueAtTime(0.0001, t);
        v.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + 0.002);
        v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        v.connect(destino);
        return v;
    }
    function tono(t, f, tipo, dur, g, destino, fFin) {
        const o = ctx.createOscillator();
        o.type = tipo;
        o.frequency.setValueAtTime(f, t);
        if (fFin) o.frequency.exponentialRampToValueAtTime(fFin, t + dur);
        o.connect(env(t, g, dur, destino));
        o.start(t); o.stop(t + dur + 0.02);
    }
    function ruidoF(t, dur, g, tipo, f, q, destino) {
        const s = ctx.createBufferSource();
        s.buffer = ruido;
        const fl = ctx.createBiquadFilter();
        fl.type = tipo; fl.frequency.value = f; fl.Q.value = q;
        s.connect(fl); fl.connect(env(t, g, dur, destino));
        s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    }
    function sonar(sonido, t, g, destino) {
        switch (sonido) {
            case "bombo": tono(t, 150, "sine", 0.3, g * 1.3, destino, 45); break;
            case "caja": ruidoF(t, 0.13, g * 0.8, "bandpass", 1800, 0.8, destino); tono(t, 220, "triangle", 0.08, g * 0.5, destino); break;
            case "charles": ruidoF(t, 0.04, g * 0.45, "highpass", 7500, 0.7, destino); break;
            case "palmas": [0, 0.012, 0.024].forEach(d => ruidoF(t + d, 0.05, g * 0.5, "bandpass", 1300, 1.2, destino)); break;
            case "cencerro": {
                const v = env(t, g * 0.5, 0.2, destino);
                const fl = ctx.createBiquadFilter();
                fl.type = "bandpass"; fl.frequency.value = 900; fl.Q.value = 1.5; fl.connect(v);
                [540, 800].forEach(f => { const o = ctx.createOscillator(); o.type = "square"; o.frequency.value = f; o.connect(fl); o.start(t); o.stop(t + 0.22); });
                break;
            }
            case "pulso": tono(t, 1000, "sine", 0.03, g * 0.25, destino); break;
            default: tono(t, 2400, "sine", 0.05, g, destino); ruidoF(t, 0.012, g * 0.3, "bandpass", 3000, 3, destino); // clave
        }
    }

    const relojes = [];   // para que solo suene uno a la vez

    /* ---------- Componente ---------- */
    function crear(caja) {
        const ds = caja.dataset;
        let n = Number(ds.pasos) || 16;
        let capas = [];
        let poli = ds.poli ? ds.poli.split(",").map(Number) : null;
        let euK = 3;

        function cargarCapas(def, pasos) {
            n = pasos;
            capas = def.map((c, i) => ({
                nombre: c.nombre || "", sonido: c.sonido || SONIDO_CAPA[i] || "clave",
                golpes: leer(c.golpes.padEnd(n, ".").slice(0, n))
            }));
        }
        function cargarRitmo(id) {
            const r = RITMOS[id];
            if (!r) return;
            if (r.capas) cargarCapas(r.capas, r.pasos);
            else cargarCapas([{ golpes: r.golpes, sonido: ds.sonido || "clave" }], r.pasos);
            euK = capas[0].golpes.filter(Boolean).length;
        }
        function cargarPoli() {
            const [a, b] = poli;
            n = mcm(a, b);
            capas = [
                { nombre: a + " golpes", sonido: "clave", golpes: euclideo(a, n) },
                { nombre: b + " golpes", sonido: "cencerro", golpes: euclideo(b, n) }];
        }

        if (poli) cargarPoli();
        else if (ds.capas) { const def = JSON.parse(ds.capas); cargarCapas(def, n); }
        else if (ds.golpes) cargarCapas([{ golpes: ds.golpes, sonido: ds.sonido || "clave" }], ds.golpes.length);
        else if (ds.presets) cargarRitmo(ds.presets.split(",")[0].trim());
        else if (ds.euclideo !== undefined) { n = Number(ds.pasos) || 8; capas = [{ nombre: "", sonido: ds.sonido || "clave", golpes: euclideo(euK, n) }]; }
        else cargarCapas([{ golpes: "x...x...x...x..." }], 16);
        if (ds.euclideo !== undefined) euK = capas[0].golpes.filter(Boolean).length;

        const editable = ds.editable !== undefined;
        const presets = ds.presets ? ds.presets.split(",").map(s => s.trim()).filter(id => RITMOS[id]) : [];

        caja.innerHTML = `
            <div class="rr-cuerpo">
                <div class="rr-dibujo"></div>
                <div class="rr-lado">
                    ${presets.length ? `<div class="rr-presets">${presets.map(id =>
                        `<button type="button" class="met-chip" data-ritmo="${id}">${RITMOS[id].nombre}</button>`).join("")}</div>` : ""}
                    ${ds.euclideo !== undefined ? `
                        <label class="rr-fila">Golpes <input type="range" class="rr-k" min="0" max="16"> <b class="rr-kv"></b></label>
                        <label class="rr-fila">Pasos <input type="range" class="rr-n" min="2" max="24"> <b class="rr-nv"></b></label>` : ""}
                    ${poli ? `
                        <div class="rr-fila">
                            <select class="rr-pa" aria-label="Primer polígono">${[2, 3, 4, 5, 6, 7].map(v => `<option${v === poli[0] ? " selected" : ""}>${v}</option>`).join("")}</select>
                            contra
                            <select class="rr-pb" aria-label="Segundo polígono">${[2, 3, 4, 5, 6, 7].map(v => `<option${v === poli[1] ? " selected" : ""}>${v}</option>`).join("")}</select>
                        </div>` : ""}
                    ${ds.girar !== undefined ? `
                        <div class="rr-fila">Girar
                            <button type="button" class="rr-boton" data-girar="-1" aria-label="Girar hacia atrás">⟲</button>
                            <button type="button" class="rr-boton" data-girar="1" aria-label="Girar hacia delante">⟳</button>
                        </div>` : ""}
                    <p class="rr-info"></p>
                    <div class="rr-fila rr-mandos">
                        <button type="button" class="rr-play" aria-label="Empezar">▶</button>
                        <input type="range" class="rr-tempo" min="40" max="180" value="${Number(ds.tempo) || 90}" aria-label="Tempo">
                        <span class="rr-tempo-v"></span>
                    </div>
                    <label class="rr-fila rr-pequeno"><input type="checkbox" class="rr-pulso" checked> Marcar el pulso</label>
                </div>
            </div>
            <div class="rr-filas"></div>`;

        const $ = s => caja.querySelector(s);

        // Pasos por pulso: el compás se reparte en 4 pulsos si se puede (16 → 4, 12 → 3, 8 → 2);
        // si no, en 3 (6 → 2, 9 → 3); si no, cada paso es medio pulso
        function porPulso() {
            if (poli) return 1;
            if (n % 4 === 0) return n / 4;
            if (n % 3 === 0) return n / 3;
            return 1;
        }

        /* ----- Dibujo ----- */
        const R = 120, C = 150;
        const radio = i => R - i * 24;
        const punto = (paso, r) => {
            const a = (paso / n) * 2 * Math.PI - Math.PI / 2;
            return [C + r * Math.cos(a), C + r * Math.sin(a)];
        };

        function pintar() {
            const pp = porPulso();
            let s = `<svg viewBox="0 0 300 300" class="rr-svg" role="img" aria-label="Reloj del ritmo">`;
            s += `<circle cx="${C}" cy="${C}" r="${R}" class="rr-circulo"/>`;
            // marcas de pulso
            for (let i = 0; i < n; i++) {
                if (pp > 1 && i % pp === 0) {
                    const [x1, y1] = punto(i, R + 8), [x2, y2] = punto(i, R + 16);
                    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="rr-marca"/>`;
                }
            }
            capas.forEach((c, ci) => {
                const r = radio(ci);
                if (ci) s += `<circle cx="${C}" cy="${C}" r="${r}" class="rr-circulo fino"/>`;
                const pos = c.golpes.map((g, i) => g ? i : -1).filter(i => i >= 0);
                if (pos.length >= 2) s += `<polygon points="${pos.map(p => punto(p, r).join(",")).join(" ")}" class="rr-poligono" style="stroke:${COLORES[ci]};fill:${COLORES[ci]}"/>`;
                c.golpes.forEach((g, i) => {
                    const [x, y] = punto(i, r);
                    s += `<circle cx="${x}" cy="${y}" r="${g ? 8 : 4.5}" class="rr-punto${g ? " on" : ""}" data-c="${ci}" data-i="${i}" style="${g ? `fill:${COLORES[ci]}` : ""}"/>`;
                    if (editable) s += `<circle cx="${x}" cy="${y}" r="11" class="rr-toque" data-c="${ci}" data-i="${i}"/>`;
                });
            });
            s += `<line x1="${C}" y1="${C}" x2="${C}" y2="${C - R}" class="rr-aguja" style="opacity:0"/>`;
            s += `</svg>`;
            $(".rr-dibujo").innerHTML = s;

            // filas de casillas
            $(".rr-filas").innerHTML = capas.map((c, ci) => `
                <div class="rr-fila-casillas">
                    ${capas.length > 1 ? `<span class="rr-nombre" style="color:${COLORES[ci]}">${c.nombre}</span>` : ""}
                    <div class="rr-casillas" style="grid-template-columns:repeat(${n},1fr)">
                        ${c.golpes.map((g, i) => `<span class="rr-casilla${g ? " on" : ""}${pp > 1 && i % pp === 0 && i ? " pulso" : ""}"
                            data-c="${ci}" data-i="${i}" style="${g ? `background:${COLORES[ci]}` : ""}"></span>`).join("")}
                    </div>
                </div>`).join("");
            if (editable) caja.classList.add("rr-editable");

            // información
            const g0 = capas[0].golpes;
            let info = "";
            if (!poli && capas.length > 1) {
                info = capas.map((c, ci) => `<span style="color:${COLORES[ci]}"><b>${c.nombre}</b></span>: ` +
                    `${c.golpes.filter(Boolean).length} golpes` + (reconocer(c.golpes) ? ` (${reconocer(c.golpes).toLowerCase()})` : "")).join("<br>");
            }
            else if (poli) info = `${poli[0]} contra ${poli[1]}: el ciclo tiene ${n} pasos. Coinciden en el 1${coinciden() > 1 ? ` y en ${coinciden() - 1} sitio(s) más` : ""}.`;
            else {
                const k = g0.filter(Boolean).length;
                const nombre = reconocer(g0);
                const eu = ds.euclideo !== undefined && EUCLIDEOS[k + "," + n];
                info = `<b>${k}</b> golpes en <b>${n}</b> pasos` + (k >= 2 ? ` · distancias <b>${grupos(g0)}</b>` : "") +
                    (nombre ? `<br>Es: <b>${nombre}</b>` : eu ? `<br>Es: <b>${eu}</b>` : "");
            }
            $(".rr-info").innerHTML = info;
            if (ds.euclideo !== undefined) {
                $(".rr-k").max = n; $(".rr-k").value = euK; $(".rr-kv").textContent = euK;
                $(".rr-n").value = n; $(".rr-nv").textContent = n;
            }
            caja.querySelectorAll("[data-ritmo]").forEach(b => {
                const r = RITMOS[b.dataset.ritmo];
                const igual = r.capas ? r.capas.every((c, i) => capas[i] && escribir(capas[i].golpes) === c.golpes)
                    : capas.length === 1 && escribir(capas[0].golpes) === r.golpes;
                b.classList.toggle("activo", igual);
            });
            $(".rr-tempo-v").textContent = $(".rr-tempo").value;
        }
        function coinciden() {
            return capas[0].golpes.filter((g, i) => g && capas[1].golpes[i]).length;
        }

        /* ----- Eventos ----- */
        caja.addEventListener("click", ev => {
            const t = ev.target.closest(".rr-toque, .rr-casilla");
            if (t && editable) {
                const c = Number(t.dataset.c), i = Number(t.dataset.i);
                capas[c].golpes[i] = !capas[c].golpes[i];
                if (ds.euclideo !== undefined) euK = capas[0].golpes.filter(Boolean).length;
                pintar();
                return;
            }
            const b = ev.target.closest("button");
            if (!b) return;
            if (b.dataset.ritmo) { cargarRitmo(b.dataset.ritmo); reiniciar(); pintar(); }
            else if (b.dataset.girar) {
                const d = Number(b.dataset.girar);
                capas.forEach(c => { c.golpes = d > 0 ? [c.golpes[n - 1], ...c.golpes.slice(0, n - 1)] : [...c.golpes.slice(1), c.golpes[0]]; });
                pintar();
            }
            else if (b.classList.contains("rr-play")) enMarcha ? parar() : arrancar();
        });
        caja.addEventListener("input", ev => {
            const t = ev.target;
            if (t.classList.contains("rr-k") || t.classList.contains("rr-n")) {
                const nuevoN = Number($(".rr-n").value);
                euK = Math.min(Number($(".rr-k").value), nuevoN);
                n = nuevoN;
                capas[0].golpes = euclideo(euK, n);
                reiniciar(); pintar();
            } else if (t.classList.contains("rr-pa") || t.classList.contains("rr-pb")) {
                poli = [Number($(".rr-pa").value), Number($(".rr-pb").value)];
                cargarPoli(); reiniciar(); pintar();
            } else if (t.classList.contains("rr-tempo")) $(".rr-tempo-v").textContent = t.value;
        });

        /* ----- Motor ----- */
        let enMarcha = false, temporizador = null, siguiente = 0, paso = 0, cola = [], salida = null, ultimo = null;
        function reiniciar() { paso = 0; }
        function durPaso() {
            const bpm = Number($(".rr-tempo").value);
            const pp = porPulso();
            if (poli) return (60 / bpm) * 4 / n;          // polirritmo: la vuelta dura un compás de 4
            return pp > 1 ? 60 / bpm / pp : 60 / bpm / 2;
        }
        function programar() {
            while (siguiente < ctx.currentTime + 0.12) {
                if (paso >= n) paso = 0;
                const d = durPaso(), pp = porPulso();
                capas.forEach((c, ci) => { if (c.golpes[paso]) sonar(c.sonido, siguiente, 0.8, salida); });
                if ($(".rr-pulso").checked && pp > 1 && paso % pp === 0) sonar("pulso", siguiente, paso === 0 ? 1.4 : 1, salida);
                if ($(".rr-pulso").checked && poli && paso === 0) sonar("pulso", siguiente, 1.4, salida);
                cola.push({ t: siguiente, paso, d });
                paso++;
                siguiente += d;
            }
        }
        function animar() {
            if (!enMarcha) return;
            const ahora = ctx.currentTime;
            while (cola.length && cola[0].t <= ahora) {
                ultimo = cola.shift();
                caja.querySelectorAll(".rr-punto.suena, .rr-casilla.suena").forEach(e => e.classList.remove("suena"));
                caja.querySelectorAll(`.rr-punto[data-i="${ultimo.paso}"].on, .rr-casilla[data-i="${ultimo.paso}"]`).forEach(e => e.classList.add("suena"));
            }
            if (ultimo) {
                const frac = Math.min(1, (ahora - ultimo.t) / ultimo.d);
                const ang = ((ultimo.paso + frac) / n) * 360;
                const aguja = caja.querySelector(".rr-aguja");
                aguja.style.opacity = 1;
                aguja.setAttribute("transform", `rotate(${ang} ${C} ${C})`);
            }
            requestAnimationFrame(animar);
        }
        function arrancar() {
            relojes.forEach(r => r !== api && r.parar());
            audio();
            salida = ctx.createGain(); salida.connect(ctx.destination);
            enMarcha = true; reiniciar(); cola = []; ultimo = null;
            siguiente = ctx.currentTime + 0.08;
            temporizador = setInterval(programar, 25);
            programar();
            requestAnimationFrame(animar);
            $(".rr-play").textContent = "■";
            $(".rr-play").setAttribute("aria-label", "Parar");
        }
        function parar() {
            if (!enMarcha) return;
            enMarcha = false;
            clearInterval(temporizador);
            if (salida) { salida.gain.setValueAtTime(0, ctx.currentTime); salida.disconnect(); }
            cola = [];
            caja.querySelectorAll(".suena").forEach(e => e.classList.remove("suena"));
            const aguja = caja.querySelector(".rr-aguja");
            if (aguja) aguja.style.opacity = 0;
            $(".rr-play").textContent = "▶";
            $(".rr-play").setAttribute("aria-label", "Empezar");
        }
        const api = { parar };
        relojes.push(api);
        pintar();
    }

    window.ritmoEuclideo = euclideo;

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".reloj-ritmo").forEach(crear);
    });
})();
