/* =====================================================
   mueve-cejillas.js
   «Mueve esas cejillas»: eliges un acorde mayor o menor y
   te dice cómo tocarlo con las dos formas de cejilla de tu
   instrumento, con el diagrama (pulsa y suena) y la cuenta.
   Uso: <div class="mueve-cejillas"></div>
   Requiere motor-acordes.js, diagrama.js, sonido.js y
   acordes-abiertos.js (FORMAS_CEJILLA, conCejilla).
   ===================================================== */

(function () {
    const NOMBRES = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"];

    function instrumentoActual() {
        return typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra";
    }

    function crear(caja) {
        caja.innerHTML = `
            <div class="cambios-fila">
                <span class="cambios-etiqueta">Acorde</span>
                <div class="cambios-elegir mueve-notas" role="group" aria-label="Nota"></div>
            </div>
            <div class="cambios-fila">
                <span class="cambios-etiqueta"></span>
                <div class="cambios-cada mueve-tipo" role="group" aria-label="Mayor o menor">
                    <button type="button" data-tipo="" class="activo">mayor</button>
                    <button type="button" data-tipo="m">menor</button>
                </div>
            </div>
            <div class="mueve-resultado"></div>`;

        const notas = caja.querySelector(".mueve-notas");
        const resultado = caja.querySelector(".mueve-resultado");
        let raiz = 8, tipo = "m";   // empieza con el ejemplo de los apuntes: Sol#m

        NOMBRES.forEach((n, pc) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = n;
            b.dataset.pc = pc;
            b.addEventListener("click", () => { raiz = pc; pintar(); });
            notas.appendChild(b);
        });
        caja.querySelectorAll(".mueve-tipo button").forEach(b => b.addEventListener("click", () => {
            tipo = b.dataset.tipo;
            pintar();
        }));

        function pintar() {
            const instrumento = instrumentoActual();
            notas.querySelectorAll("button").forEach(b => b.classList.toggle("activo", Number(b.dataset.pc) === raiz));
            caja.querySelectorAll(".mueve-tipo button").forEach(b => b.classList.toggle("activo", b.dataset.tipo === tipo));
            const nombre = NOMBRES[raiz] + tipo;
            resultado.replaceChildren();

            (FORMAS_CEJILLA[instrumento] || FORMAS_CEJILLA.guitarra).forEach(f => {
                const n = (raiz - f.raiz + 12) % 12;
                const pos = conCejilla(tipo ? f.menor : f.mayor, n);
                const forma = f.nombre + tipo;
                const tarjeta = document.createElement("figure");
                tarjeta.className = "acorde-abierto mueve-tarjeta";
                const cabecera = document.createElement("p");
                cabecera.className = "mueve-forma";
                cabecera.textContent = f.movil ? `Forma de ${f.nombre} (tónica en la ${f.cuerda}ª)` : `Forma de ${f.en}`;
                tarjeta.appendChild(cabecera);
                const titulo = document.createElement("figcaption");
                titulo.innerHTML = f.movil
                    ? `<b>${nombre}</b> <span class="en">tónica en el traste ${f.traste + n}</span>`
                    : n === 0
                    ? `<b>${nombre}</b> <span class="en">sin cejilla</span>`
                    : `<b>${forma}cej${n}</b> <span class="en">(${f.en}${tipo}cej${n})</span>`;
                tarjeta.appendChild(titulo);

                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "diagrama-sonoro";
                boton.title = "Pulsa para oírlo";
                boton.appendChild(dibujarDiagrama(pos, { instrumento, raiz, tipo, modo: "dedos" }));
                boton.addEventListener("click", () => tocarPosicion(pos, instrumento));
                tarjeta.appendChild(boton);

                const cuenta = document.createElement("p");
                cuenta.className = "mueve-cuenta";
                if (f.movil) {
                    cuenta.textContent = n === 0 ? `Es la forma de ${forma} tal cual.`
                        : `De ${f.nombre} a ${NOMBRES[raiz]}: ${n} semitono${n > 1 ? "s" : ""}. La forma de ${forma}, ${n} traste${n > 1 ? "s" : ""} más arriba.`;
                } else if (n === 0) {
                    cuenta.textContent = `Es el ${forma} de siempre: no necesita cejilla.`;
                } else {
                    const pasos = [];
                    for (let k = 1; k <= n; k++) pasos.push(NOMBRES[(f.raiz + k) % 12]);
                    cuenta.innerHTML = `De ${f.nombre} a ${NOMBRES[raiz]}: ${pasos.join(", ")}. `
                        + `<b>${n} semitono${n > 1 ? "s" : ""}</b>: ${forma} con cejilla en el ${n}.`;
                }
                tarjeta.appendChild(cuenta);
                resultado.appendChild(tarjeta);
            });
        }

        document.addEventListener("preferencia", e => { if (e.detail.nombre === "instrumento") pintar(); });
        pintar();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".mueve-cejillas").forEach(crear);
    });
})();
