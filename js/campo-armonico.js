/* =====================================================
   campo-armonico.js
   Campo armónico de cualquier escala del diccionario
   (campo-armonico.html). Usa la búsqueda y los selectores
   de diccionario-escalas.js (con MODO_CAMPO = true), que
   llama a pintarCampo() al elegir una escala.
   - Acordes por grados: apilando notas alternas de la escala
     (tríadas, tétradas o con novena).
   - Todos los acordes que caben: los tipos del motor cuyas
     notas son todas de la escala, sobre cada grado.
   ===================================================== */

const CAMPO_BASICOS = ["", "m", "dim", "aug", "sus2", "sus4", "6", "m6", "7", "m7", "maj7", "mmaj7", "m7b5", "dim7",
    "maj7(#5)", "7sus4", "add9", "madd9", "(b5)", "7(b5)"];
let campoApilado = (() => { try { return Number(localStorage.getItem("teoria-campo-notas")) || 3; } catch (e) { return 3; } })();
let campoTodos = false;

// Tipo del motor con exactamente esas clases de nota (semitonos desde la raíz)
const CAMPO_POR_FIRMA = (() => {
    const mapa = new Map();
    Object.entries(TIPOS).forEach(([k, t]) => {
        const firma = [...new Set(t.i.map(x => ((x % 12) + 12) % 12))].sort((a, b) => a - b).join(",");
        if (!mapa.has(firma)) mapa.set(firma, k);        // el primero gana (13 antes que 13(9)...)
    });
    return mapa;
})();
const firmaDe = semis => [...new Set(semis.map(x => ((x % 12) + 12) % 12))].sort((a, b) => a - b).join(",");
const vistaTipo = t => (VISTA_TIPO[t] !== undefined ? VISTA_TIPO[t] : t);

// «b3» → «bIII»; «#4» → «#IV»
function gradoRomanoDe(iv) {
    const m = /^([#b]*)(\d+)$/.exec(iv);
    const n = Number(m[2]);
    return m[1] + (ROMANOS[((n - 1) % 7) + 1] || n);
}

function campoMidis(semisDesdeRaiz, raizPc) {
    let base = 48 + raizPc;
    if (base > 55) base -= 12;
    const r = [];
    semisDesdeRaiz.forEach(s => {
        let m = base + s;
        while (r.length && m <= r[r.length - 1]) m += 12;
        r.push(m);
    });
    return r;
}

function tarjetaAcorde(grado, nombreLat, nombreEn, notasTexto, midis, cifradoDic) {
    const t = document.createElement("div");
    t.className = "ca-acorde";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ca-sonar";
    b.title = "Pulsa para oírlo";
    b.innerHTML = `<span class="ca-grado">${grado}</span><span class="ca-nombre">${nombreLat}</span>` +
        `<span class="ca-en">${nombreEn}</span><span class="ca-notas">${notasTexto}</span>`;
    b.addEventListener("click", () => tocarNotas(midis, 0.04));
    t.appendChild(b);
    if (cifradoDic) {
        const a = document.createElement("a");
        a.className = "ca-dic";
        a.href = "acordes.html#" + encodeURIComponent(cifradoDic);
        a.title = "Ver " + cifradoDic + " en el diccionario de acordes";
        a.textContent = "📕";
        t.appendChild(a);
    }
    return t;
}

function pintarCampo(cont, escala, raiz, raizNombre, notas) {
    const n = escala.semis.length;
    const pcs = escala.semis.map(s => ((s + raiz) % 12 + 12) % 12);
    const enNombre = nom => nom.replace(/^(Do|Re|Mi|Fa|Sol|La|Si)/, x => ({ Do: "C", Re: "D", Mi: "E", Fa: "F", Sol: "G", La: "A", Si: "B" })[x]);

    // Enlaces: a la escala y a la teoría
    const extra = document.createElement("div");
    extra.className = "escala-extra";
    const p = document.createElement("p");
    const a2 = document.createElement("a");
    a2.className = "chip-acorde";
    a2.href = "entiende/basico/campo-armonico.html";
    a2.textContent = "¿Qué es el campo armónico?";
    p.append(a2);
    extra.appendChild(p);
    cont.appendChild(extra);

    // ---------- Por grados ----------
    const g1 = grupoEscala("Acordes por grados",
        n === 7 ? "Apilando terceras: sobre cada nota de la escala, una sí y otra no. Pulsa un acorde para oírlo; 📕 lo abre en el diccionario de acordes."
            : `Esta escala tiene ${n} notas, así que no salen terceras en todos los grados: apilamos notas alternas de la escala (una sí y otra no). Pulsa un acorde para oírlo.`);
    const botones = document.createElement("div");
    botones.className = "botones-mapa";
    const opciones = [[3, "Tríadas"], [4, "Tétradas"], [5, "Con novena"]].filter(([k]) => k <= n);
    if (!opciones.some(o => o[0] === campoApilado)) campoApilado = 3;
    const rejilla = document.createElement("div");
    rejilla.className = "ca-rejilla";
    const resumen = document.createElement("p");
    resumen.className = "ca-resumen";
    const pintarGrados = () => {
        botones.querySelectorAll("button").forEach((b, k) => b.classList.toggle("activo", opciones[k][0] === campoApilado));
        rejilla.replaceChildren();
        const grados = [];
        for (let i = 0; i < n; i++) {
            const idx = Array.from({ length: campoApilado }, (_, k) => (i + 2 * k) % n);
            const semis = idx.map(j => escala.semis[j] - escala.semis[i] + (j < i ? 12 : 0));
            const tipo = CAMPO_POR_FIRMA.get(firmaDe(semis));
            const raizAc = notas[i];
            let nombre, en = "", dic = null, grado;
            if (tipo !== undefined) {
                const suf = vistaTipo(tipo);
                nombre = raizAc + suf; en = enNombre(raizAc) + suf; dic = raizAc + tipo;
                grado = gradoRomanoDe(escala.ivs[i]) + suf;
            } else {
                // ¿Es un acorde conocido con otra nota en el bajo? (Do-Mi-La = Lam/Do)
                const otra = idx.slice(1).map(j => {
                    const t = CAMPO_POR_FIRMA.get(firmaDe(semis.map(x => x - (escala.semis[j] - escala.semis[i] + (j < i ? 12 : 0)))));
                    return t !== undefined ? { j, t } : null;
                }).find(Boolean);
                if (otra) {
                    const suf = vistaTipo(otra.t);
                    nombre = `${notas[otra.j]}${suf}/${raizAc}`;
                    en = `${enNombre(notas[otra.j])}${suf}/${enNombre(raizAc)}`;
                    dic = `${notas[otra.j]}${otra.t}/${raizAc}`;
                    grado = `${gradoRomanoDe(escala.ivs[otra.j])}${suf}/${gradoRomanoDe(escala.ivs[i])}`;
                } else {
                    nombre = raizAc + " (?)";
                    grado = gradoRomanoDe(escala.ivs[i]) + "?";
                }
            }
            grados.push(grado);
            rejilla.appendChild(tarjetaAcorde(grado, nombre, en, idx.map(j => notas[j]).join(" – "), campoMidis(semis, pcs[i]), dic));
        }
        resumen.innerHTML = `<b>${raizNombre} ${escala.nombre.toLowerCase()}</b>: ${grados.join(" – ")}`;
    };
    opciones.forEach(([k, t]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = t;
        b.addEventListener("click", () => {
            campoApilado = k;
            try { localStorage.setItem("teoria-campo-notas", String(k)); } catch (e) { /* sin almacenamiento */ }
            pintarGrados();
        });
        botones.appendChild(b);
    });
    g1.append(botones, rejilla, resumen);
    pintarGrados();
    cont.appendChild(g1);

    // ---------- Todos los acordes que caben ----------
    const g2 = grupoEscala("Todos los acordes que caben",
        "Sobre cada grado, todos los acordes del diccionario cuyas notas son todas de la escala.");
    const bot2 = document.createElement("div");
    bot2.className = "botones-mapa";
    const tabla = document.createElement("div");
    tabla.className = "ca-todos";
    const ops2 = [[false, "Los más usados"], [true, "Todos"]];
    const pintarTodos = () => {
        bot2.querySelectorAll("button").forEach((b, k) => b.classList.toggle("activo", ops2[k][0] === campoTodos));
        tabla.replaceChildren();
        const enEscala = new Set(pcs);
        for (let i = 0; i < n; i++) {
            const fila = document.createElement("div");
            fila.className = "ca-fila";
            fila.innerHTML = `<span class="ca-fila-grado">${gradoRomanoDe(escala.ivs[i])}<small>${notas[i]}</small></span>`;
            const chips = document.createElement("span");
            chips.className = "ca-chips";
            const tipos = Object.entries(TIPOS)
                .filter(([k, t]) => t.i.length >= 3 && (campoTodos || CAMPO_BASICOS.includes(k)))
                .filter(([, t]) => t.i.every(x => enEscala.has(((x + pcs[i]) % 12 + 12) % 12)))
                .sort((x, y) => x[1].i.length - y[1].i.length);
            const vistos = new Set();
            tipos.forEach(([k, t]) => {
                const firma = firmaDe(t.i);
                if (vistos.has(firma)) return;      // 13 y 13(9) suenan igual
                vistos.add(firma);
                const b = document.createElement("button");
                b.type = "button";
                b.className = "chip-acorde";
                b.textContent = notas[i] + vistaTipo(k);
                b.title = t.nombre;
                const orden = [...t.i].sort((x, y) => x - y);
                b.addEventListener("click", () => tocarNotas(campoMidis(orden, pcs[i]), 0.04));
                chips.appendChild(b);
            });
            if (!chips.children.length) chips.innerHTML = '<span class="ca-nada">Ninguno</span>';
            fila.appendChild(chips);
            tabla.appendChild(fila);
        }
    };
    ops2.forEach(([v, t]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = t;
        b.addEventListener("click", () => { campoTodos = v; pintarTodos(); });
        bot2.appendChild(b);
    });
    g2.append(bot2, tabla);
    pintarTodos();
    cont.appendChild(g2);
}
