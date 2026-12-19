// =====================================================
// portada.js
// 1. Los cuatro acordes del pop, dibujados con el motor:
//    cambian con el instrumento (G/U/L) y el nivel (🎸/📖).
// 2. Buscador que filtra las tarjetas de la portada.
// Requiere preferencias.js, datos/acordes-guitarra.js,
// motor-acordes.js y diagrama.js.
// =====================================================

/* =====================================================
   1. PROGRESIÓN DE EJEMPLO
   ===================================================== */
function pintarProgresion() {
    const caja = document.getElementById("progresion-pop");
    if (!caja) return;
    const instrumento = preferenciaActual("instrumento");
    const nivel = preferenciaActual("nivel");

    caja.replaceChildren();
    for (const cifrado of ["C", "Am", "F", "G"]) {
        const acorde = leerCifrado(cifrado);
        const pos = posiciones(acorde, instrumento)[0];
        if (!pos) continue;

        const fig = document.createElement("a");
        fig.className = "acorde";
        fig.href = "acordes.html#" + encodeURIComponent(cifrado);
        fig.title = "Ver todas las posiciones";
        fig.appendChild(dibujarDiagrama(pos, {
            instrumento, raiz: acorde.raiz, tipo: acorde.tipo,
            modo: nivel === "aprendiz" ? "intervalos" : "dedos"
        }));
        const pie = document.createElement("span");
        pie.className = "pie-acorde";
        pie.innerHTML = `<strong>${escribirCifrado(acorde, "latino")}</strong> <span class="cifra-en">${escribirCifrado(acorde, "ingles")}</span>` +
            (pos.formaGuitarra ? `<br><small>forma de ${pos.formaGuitarra.lat} (${pos.formaGuitarra.en})</small>` : "");
        fig.appendChild(pie);
        caja.appendChild(fig);
    }

    const textos = {
        guitarra: "en guitarra",
        ukelele: "en ukelele",
        guitarlele: "en guitarlele: las formas de la guitarra suenan una cuarta más agudas"
    };
    document.getElementById("progresion-instrumento").textContent = textos[instrumento];
    document.getElementById("progresion-modo").textContent =
        nivel === "aprendiz" ? "Ves los intervalos de cada nota (1, 3, 5)." : "Ves qué dedo pisa cada nota.";
}

document.addEventListener("preferencia", pintarProgresion);

/* =====================================================
   2. BUSCADOR DE LA PORTADA
   ===================================================== */
function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

document.addEventListener("DOMContentLoaded", () => {
    const buscador = document.getElementById("buscador");
    if (!buscador) return;

    buscador.addEventListener("input", () => {
        const q = normalizar(buscador.value.trim());
        document.querySelectorAll(".bloque").forEach(bloque => {
            let alguna = false;
            bloque.querySelectorAll(".tarjeta").forEach(t => {
                const ok = !q || normalizar(t.textContent + " " + (t.dataset.clave || "")).includes(q);
                t.classList.toggle("oculto", !ok);
                alguna ||= ok;
            });
            bloque.classList.toggle("oculto", !alguna);
        });
        document.getElementById("sin-resultados")
            .classList.toggle("oculto", !!document.querySelector(".bloque:not(.oculto)"));
    });

    // Enter con un acorde escrito: ir al diccionario
    buscador.addEventListener("keydown", e => {
        if (e.key === "Enter" && leerCifrado(buscador.value)) {
            location.href = "acordes.html#" + encodeURIComponent(buscador.value.trim());
        }
    });
});
