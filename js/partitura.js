/* =====================================================
   partitura.js
   Partitura y tablatura a la vez, dibujadas con abcjs
   (js/vendor/abcjs-basic-min.js, licencia MIT), a partir
   de música escrita en formato ABC dentro de la página:
     <div class="partitura"><pre class="abc">X:1 ...</pre></div>
   Con data-tab="no" solo se dibuja el pentagrama. La
   tablatura es la del instrumento elegido (menú del instrumento):
   - Guitarra y guitarlele: escritas como la guitarra.
   - Ukelele: abcjs no admite el Sol agudo, así que se dibuja
     con el Sol grave; en las cuerdas Do, Mi y La los trastes
     son los mismos (ojo si la melodía usa la 4ª cuerda).
   El botón ▶ lo hace sonar con el sonido de cuerda del
   portal (sonido.js), sin descargar nada más.
   ===================================================== */

(function () {
    const TABLATURAS = {
        guitarra:   { instrument: "guitar", label: "Guitarra", tuning: ["E,", "A,", "D", "G", "B", "e"] },
        guitarlele: { instrument: "guitar", label: "Guitalele", tuning: ["A,", "D", "G", "c", "e", "a"] },
        ukelele:    { instrument: "violin", label: "Ukelele", tuning: ["G,", "C", "E", "A"] },
        ukelelet:   { instrument: "violin", label: "Ukelele (transpositor)", tuning: ["D,", "G,", "B,", "E"] },   // con los nombres de la guitarra
        mandolina:  { instrument: "mandolin", label: "Mandolina", tuning: ["G,", "D", "A", "e"] },
        bouzuki:    { instrument: "violin", label: "Bouzuki", tuning: ["G,", "D", "A", "d"] },  // una octava por encima, como se escribe
        laud:       { instrument: "guitar", label: "Laúd/bandurria", tuning: ["^G,", "^C", "^F", "B", "e", "a"] }       // como la bandurria (el laúd suena una octava más grave)
    };

    function crear(caja) {
        const fuente = caja.querySelector("pre.abc");
        if (!fuente || typeof ABCJS === "undefined") return;
        caja.abc = fuente.textContent.trim();
        fuente.remove();

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-escuchar";
        btn.title = "Escuchar";
        btn.setAttribute("aria-label", "Escuchar");
        btn.textContent = "▶";
        btn.addEventListener("click", () => sonar(caja.obra, caja.querySelector(".lienzo-partitura")));
        caja.appendChild(btn);

        const lienzo = document.createElement("div");
        lienzo.className = "lienzo-partitura";
        caja.appendChild(lienzo);
        dibujar(caja);
    }

    function dibujar(caja) {
        const lienzo = caja.querySelector(".lienzo-partitura");
        if (!lienzo) return;
        const instrumento = typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
        const opciones = { responsive: "resize", add_classes: true, paddingtop: 0, paddingbottom: 0 };
        // en el bajo no hay tablatura (las melodías quedan demasiado agudas para él)
        if (caja.dataset.tab !== "no" && instrumento !== "bajo") opciones.tablature = [TABLATURAS[instrumento] || TABLATURAS.guitarra];
        lienzo.replaceChildren();
        caja.obra = ABCJS.renderAbc(lienzo, caja.abc, opciones)[0];
    }

    // Recorre las notas de la obra y las toca con tocarNotas()
    function sonar(obra, lienzo) {
        const audio = obra.setUpAudio();
        const qpm = audio.tempo || 100;
        const segPorRedonda = 4 * 60 / qpm;
        const notas = [];
        audio.tracks.forEach(pista => pista.forEach(ev => {
            if (ev.cmd === "note") notas.push({ t: ev.start * segPorRedonda, midi: ev.pitch });
        }));
        notas.sort((a, b) => a.t - b.t);
        // Cada nota aparece dos veces (pentagrama y tablatura) con las mismas
        // clases de línea, compás y número: se agrupan para resaltarlas juntas
        const todas = [...lienzo.querySelectorAll(".abcjs-note")];
        const clave = f => ["l", "mm", "n"].map(k => (f.getAttribute("class").match(new RegExp("abcjs-" + k + "(\\d+)")) || [])[1]).join("-");
        const grupos = [];
        const indice = {};
        todas.forEach(f => {
            const k = clave(f);
            if (!(k in indice)) { indice[k] = grupos.length; grupos.push([]); }
            grupos[indice[k]].push(f);
        });
        const limpiar = () => todas.forEach(f => f.classList.remove("sonando"));
        notas.forEach((n, i) => setTimeout(() => {
            tocarNotas([n.midi]);
            limpiar();
            (grupos[i] || []).forEach(f => f.classList.add("sonando"));
        }, n.t * 1000));
        const fin = notas.length ? notas[notas.length - 1].t * 1000 + 800 : 0;
        setTimeout(limpiar, fin);
    }

    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".partitura").forEach(crear));
    document.addEventListener("preferencia", e => {
        if (e.detail.nombre === "instrumento") document.querySelectorAll(".partitura").forEach(dibujar);
    });
})();
