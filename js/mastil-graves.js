/* =====================================================
   mastil-graves.js
   Las notas de las dos cuerdas graves, trastes 0 a 12,
   según el instrumento elegido:
   - Guitarra: 6ª (Mi) y 5ª (La).
   - Guitarlele: 6ª (La) y 5ª (Re).
   - Ukelele: 3ª (Do), 2ª (Mi) y 1ª (La); la 4ª es un Sol agudo.
   La más grave va abajo, como en los diagramas.
   - Al pulsar un traste: la nota y, en guitarra y guitarlele,
     su acorde con cejilla (6ª en el 3 = Micej3), dibujado.
     Con data-acordes="no", solo la nota (para cuando aún no se
     han visto los acordes con cejilla).
   - Modo práctica: sale un traste y hay que adivinar la nota.
   - Colores: data-verdes / data-naranjas (guitarra),
     data-verdes-guitarlele / data-naranjas-guitarlele y
     data-verdes-ukelele / data-naranjas-ukelele,
     con el formato "6:1,3,5 5:2,3,5" (cuerda:trastes).
   Uso: <div class="mastil-graves" data-verdes="..." data-naranjas="..."></div>
   Requiere sonido.js y, para los diagramas, datos,
   motor-acordes.js y diagrama.js.
   ===================================================== */

(function () {
    // De arriba abajo, con la más grave abajo como en los diagramas.
    // forma: acorde abierto de guitarra cuya tónica está en esa cuerda (para buscarlo en el motor)
    // nombre/nombreEn: cómo se llama esa forma en este instrumento, con las notas de verdad
    // (en el guitarlele, la forma de Mi de la guitarra suena La y la de La suena Re)
    const CUERDAS_DE = {
        guitarra: [
            { n: 5, midi: 45, forma: "A", nombre: "La", nombreEn: "A" },
            { n: 6, midi: 40, forma: "E", nombre: "Mi", nombreEn: "E" }
        ],
        guitarlele: [
            { n: 5, midi: 50, forma: "A", nombre: "Re", nombreEn: "D" },
            { n: 6, midi: 45, forma: "E", nombre: "La", nombreEn: "A" }
        ],
        ukelele: [
            { n: 1, midi: 69 },
            { n: 2, midi: 64 },
            { n: 3, midi: 60 }
        ],
        ukelelet: [  // transpositor: con los nombres de la guitarra (Mi, Si, Sol)
            { n: 1, midi: 64 },
            { n: 2, midi: 59 },
            { n: 3, midi: 55 }
        ],
        mandolina: [ // la 3ª (Re) y la 4ª (Sol)
            { n: 3, midi: 62 },
            { n: 4, midi: 55 }
        ],
        laud: [      // la 5ª (Do#) y la 6ª (Sol#)
            { n: 5, midi: 49 },
            { n: 6, midi: 44 }
        ],
        bouzuki: [   // la 3ª (Re) y la 4ª (Sol)
            { n: 3, midi: 50 },
            { n: 4, midi: 43 }
        ],
        bajo: [      // la 3ª (La) y la 4ª (Mi): las mismas notas que la 5ª y la 6ª de la guitarra
            { n: 3, midi: 33 },
            { n: 4, midi: 28 }
        ]
    };
    let CUERDAS = CUERDAS_DE.guitarra;
    let INSTRUMENTO = "guitarra";
    const TRASTES = 12;
    const NOMBRES = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"];

    function leerColores(texto) {
        const m = {};
        (texto || "").trim().split(/\s+/).filter(Boolean).forEach(parte => {
            const [c, lista] = parte.split(":");
            (lista || "").split(",").forEach(t => { m[c + ":" + t.trim()] = true; });
        });
        return m;
    }

    function crear(caja) {
        INSTRUMENTO = typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
        CUERDAS = CUERDAS_DE[INSTRUMENTO] || CUERDAS_DE.guitarra;
        const esUke = INSTRUMENTO === "ukelele" || INSTRUMENTO === "ukelelet";
        // data-acordes="no": solo notas (sin el acorde con cejilla de cada traste)
        const conAcordes = caja.dataset.acordes !== "no" && !esUke && INSTRUMENTO !== "bajo" && !(INSTRUMENTOS[INSTRUMENTO] && INSTRUMENTOS[INSTRUMENTO].calculado);
        // Colores propios del instrumento (data-verdes-ukelele...) o, si no hay, los generales
        const sufijo = INSTRUMENTO.charAt(0).toUpperCase() + INSTRUMENTO.slice(1);
        const color = nombre => caja.dataset[nombre + sufijo] ?? (INSTRUMENTO === "guitarra" ? caja.dataset[nombre] : "");
        const verdes = leerColores(color("verdes"));
        const naranjas = leerColores(color("naranjas"));
        caja.replaceChildren();
        caja.classList.remove("en-practica");

        const tabla = document.createElement("div");
        tabla.className = "rejilla-mastil";
        tabla.style.gridTemplateColumns = `auto repeat(${TRASTES + 1}, minmax(2.6em, 1fr))`;

        // Cabecera: números de traste
        tabla.appendChild(celda("", "esquina"));
        for (let t = 0; t <= TRASTES; t++) tabla.appendChild(celda(t === 0 ? "aire" : t, "num-traste" + ([3, 5, 7, 9, 12].includes(t) ? " marca" : "")));

        const botones = {};
        CUERDAS.forEach(c => {
            tabla.appendChild(celda(`${c.n}ª`, "nombre-cuerda"));
            for (let t = 0; t <= TRASTES; t++) {
                const pc = (c.midi + t) % 12;
                const b = document.createElement("button");
                b.type = "button";
                const clave = c.n + ":" + t;
                b.className = "nota-mastil" + (verdes[clave] ? " verde" : naranjas[clave] ? " naranja" : "");
                b.textContent = NOMBRES[pc];
                b.dataset.cuerda = c.n;
                b.dataset.traste = t;
                b.addEventListener("click", () => pulsar(c, t, b));
                botones[clave] = b;
                tabla.appendChild(b);
            }
        });

        const marco = document.createElement("div");
        marco.className = "marco-mastil";
        marco.appendChild(tabla);
        caja.appendChild(marco);

        // Leyenda
        const leyenda = document.createElement("p");
        leyenda.className = "leyenda-mastil";
        leyenda.innerHTML = (Object.keys(verdes).length ? `<span class="muestra verde"></span> para empezar ` : "")
            + (Object.keys(naranjas).length ? `<span class="muestra naranja"></span> muy importantes` : "");
        if (Object.keys(verdes).length || Object.keys(naranjas).length) caja.appendChild(leyenda);

        // Panel de información
        const info = document.createElement("div");
        info.className = "info-mastil";
        info.innerHTML = `<p class="pista">Pulsa un traste para oír y ver su nota${conAcordes ? " y su acorde con cejilla" : ""}.</p>`;
        caja.appendChild(info);

        // Práctica
        const practica = document.createElement("div");
        practica.className = "practica-mastil";
        practica.innerHTML = `<button type="button" class="btn-practica">🎯 Practicar</button>
            <span class="marcador"></span>
            <div class="pregunta oculto"><p></p><div class="opciones"></div></div>`;
        caja.appendChild(practica);

        let modoPractica = false, objetivo = null, aciertos = 0, intentos = 0;

        function pulsar(c, t, b) {
            tocarNotas([c.midi + t]);
            if (modoPractica) return;
            caja.querySelectorAll(".nota-mastil.activa").forEach(x => x.classList.remove("activa"));
            b.classList.add("activa");
            mostrarInfo(c, t);
        }

        function mostrarInfo(c, t) {
            const pc = (c.midi + t) % 12;
            const nota = NOMBRES[pc];
            let html = `<p><b>${c.n}ª cuerda, ${t === 0 ? "al aire" : "traste " + t}: ${nota}</b>. `;
            if (!c.forma || !conAcordes) { info.innerHTML = html + "</p>"; return; }
            html += t === 0
                ? `Es el acorde de ${nota} de siempre, sin cejilla.</p>`
                : `Con la forma de ${c.nombre} y la cejilla en el ${t} tienes ${nota}: <b>${c.nombre}cej${t}</b> (${c.nombreEn}cej${t}).</p>`;
            info.innerHTML = html;

            if (typeof posiciones !== "function") return;
            const fila = document.createElement("div");
            fila.className = "diagramas-info";
            [["", "mayor"], ["m", "menor"]].forEach(([tipo, nombre]) => {
                const acorde = { raiz: pc, tipo, bajo: null };
                const buscado = c.forma + tipo + (t ? "cej" + t : "");
                const pos = posiciones(acorde, INSTRUMENTO).find(p =>
                    t === 0 ? p.fijo && p.trastes.join("") === formaAbierta(c.forma, tipo)
                            : p.titulo && p.titulo.en === buscado);
                if (!pos) return;
                const fig = document.createElement("a");
                fig.className = "diagrama-info";
                fig.href = RAIZ_SITIO + "acordes.html#" + encodeURIComponent(escribirCifrado(acorde, "latino"));
                fig.title = "Ver en el diccionario";
                fig.appendChild(dibujarDiagrama(pos, { instrumento: INSTRUMENTO, raiz: pc, tipo, modo: "dedos" }));
                const pie = document.createElement("span");
                pie.innerHTML = `<b>${escribirCifrado(acorde, "latino")}</b> ${nombre}`;
                fig.appendChild(pie);
                fila.appendChild(fig);
            });
            info.appendChild(fila);
        }

        // Formas abiertas de referencia (traste 0)
        function formaAbierta(forma, tipo) {
            return { E: { "": "022100", m: "022000" }, A: { "": "-102220", m: "-102210" } }[forma][tipo];
        }

        // ---------- Práctica ----------
        const btnPractica = practica.querySelector(".btn-practica");
        const pregunta = practica.querySelector(".pregunta");
        const marcador = practica.querySelector(".marcador");

        const opciones = practica.querySelector(".opciones");
        NOMBRES.forEach((n, pc) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = n;
            b.addEventListener("click", () => responder(pc, b));
            opciones.appendChild(b);
        });

        btnPractica.addEventListener("click", () => {
            modoPractica = !modoPractica;
            caja.classList.toggle("en-practica", modoPractica);
            btnPractica.textContent = modoPractica ? "✖ Terminar" : "🎯 Practicar";
            pregunta.classList.toggle("oculto", !modoPractica);
            info.classList.toggle("oculto", modoPractica);
            if (modoPractica) { aciertos = 0; intentos = 0; nuevaPregunta(); }
            else {
                caja.querySelectorAll(".objetivo").forEach(x => x.classList.remove("objetivo"));
                marcador.textContent = "";
            }
        });

        function nuevaPregunta() {
            caja.querySelectorAll(".objetivo").forEach(x => x.classList.remove("objetivo"));
            opciones.querySelectorAll("button").forEach(b => b.classList.remove("bien", "mal"));
            const c = CUERDAS[Math.floor(Math.random() * 2)];
            const t = Math.floor(Math.random() * (TRASTES + 1));
            objetivo = { c, t, pc: (c.midi + t) % 12 };
            botones[c.n + ":" + t].classList.add("objetivo");
            pregunta.querySelector("p").textContent = `¿Qué nota suena en la ${c.n}ª cuerda, ${t === 0 ? "al aire" : "traste " + t}?`;
            marcador.textContent = intentos ? `${aciertos} de ${intentos}` : "";
        }

        function responder(pc, b) {
            if (!objetivo) return;
            intentos++;
            const bien = pc === objetivo.pc;
            if (bien) aciertos++;
            b.classList.add(bien ? "bien" : "mal");
            if (!bien) opciones.children[objetivo.pc].classList.add("bien");
            tocarNotas([objetivo.c.midi + objetivo.t]);
            marcador.textContent = `${aciertos} de ${intentos}`;
            objetivo = null;
            setTimeout(nuevaPregunta, bien ? 700 : 1600);
        }
    }

    function celda(texto, clase) {
        const d = document.createElement("div");
        d.className = clase;
        d.textContent = texto;
        return d;
    }

    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".mastil-graves").forEach(crear));
    document.addEventListener("preferencia", e => {
        if (e.detail.nombre === "instrumento") document.querySelectorAll(".mastil-graves").forEach(crear);
    });
})();
