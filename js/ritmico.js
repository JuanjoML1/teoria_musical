/* =====================================================
   ritmico.js
   «Instrumento rítmico II»: el sistema CAGED, familias de
   acordes (jazz, dominantes, disminuidos…) e inversiones.

   En el HTML:
     <div class="rt-selector" data-raiz="Do"></div>     nota para todos los cuadros de la página
     <div class="rt-caged" data-tipo=""></div>          las cinco formas CAGED del acorde (tipo "" o "m")
     <div class="rt-familia" data-tipos="m7 m9" data-max="3"></div>
                                                        posturas de cada tipo (del motor de acordes)
     <div class="rt-inversiones" data-tipo="m" data-notas="3"></div>
                                                        inversiones, por juegos de cuerdas
   Requiere motor-acordes.js, diagrama.js, sonido.js y arpegios.js.
   ===================================================== */

(function () {
    const NOMBRES = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Lab", "La", "Sib", "Si"];
    const pc = m => ((m % 12) + 12) % 12;
    const instrumento = () => (typeof preferenciaActual === "function" ? preferenciaActual("instrumento") : "guitarra");
    let raiz = 0;
    const repintar = [];

    // ---------- Selector de nota, común a toda la página ----------
    function pintarSelector(caja) {
        raiz = Math.max(0, NOMBRES.indexOf(caja.dataset.raiz || "Do"));
        caja.classList.add("selector-raiz");
        caja.innerHTML = `<span class="selector-etiqueta">Tónica (la «X»):</span><span class="grupo-botones"></span>`;
        const g = caja.querySelector(".grupo-botones");
        NOMBRES.forEach((n, p) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = n;
            b.dataset.pc = p;
            b.addEventListener("click", () => { raiz = p; marcar(); repintar.forEach(f => f()); });
            g.appendChild(b);
        });
        const marcar = () => g.querySelectorAll("button").forEach(b => b.classList.toggle("activo", Number(b.dataset.pc) === raiz));
        marcar();
    }

    // Tarjeta de una postura: diagrama, nombre, sonido y enlace al diccionario
    function tarjeta(pos, acorde, inst, titulo, detalle) {
        const f = document.createElement("figure");
        f.className = "tarjeta-acorde rt-tarjeta";
        const cifrado = escribirCifrado(acorde);
        f.innerHTML = `<figcaption><span class="rt-nombre">${titulo || cifrado}</span>` +
            (detalle ? `<span class="rt-detalle">${detalle}</span>` : "") + `</figcaption>`;
        f.appendChild(dibujarDiagrama(pos, { instrumento: inst, raiz: acorde.raiz, tipo: acorde.tipo, modo: "dedos" }));
        const pie = document.createElement("div");
        pie.className = "rt-pie";
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-escuchar pequeno";
        b.textContent = "▶";
        b.title = "Escuchar";
        b.addEventListener("click", () => tocarNotas(notasDe(pos.trastes, INSTRUMENTOS[inst].afinacion).filter(x => x !== null)));
        const a = document.createElement("a");
        a.href = "../acordes.html#" + encodeURIComponent(cifrado);
        a.title = "Ver en el diccionario de acordes";
        a.textContent = "📘";
        pie.append(b, a);
        f.appendChild(pie);
        return f;
    }

    // ---------- CAGED ----------
    // Los cinco acordes abiertos de la guitarra (de la 6ª a la 1ª) y su nota
    const FORMAS_CAGED = {
        "": { C: [-1, 3, 2, 0, 1, 0], A: [-1, 0, 2, 2, 2, 0], G: [3, 2, 0, 0, 0, 3], E: [0, 2, 2, 1, 0, 0], D: [-1, -1, 0, 2, 3, 2] },
        m: { C: [-1, 3, 1, 0, 1, -1], A: [-1, 0, 2, 2, 1, 0], G: [3, 1, 0, 0, 3, 3], E: [0, 2, 2, 0, 0, 0], D: [-1, -1, 0, 2, 3, 1] }
    };
    const NOTA_LETRA = { C: 0, D: 2, E: 4, G: 7, A: 9 };

    const CON_CAGED = ["guitarra", "guitarlele", "ukelele", "ukelelet"];

    function formasCaged(tipo, raizInst, inst) {
        if (!CON_CAGED.includes(inst)) return [];
        const conf = INSTRUMENTOS[inst];
        const desde = conf.desdeGuitarra || 0;
        const raizG = pc(raizInst - desde);              // el acorde «de guitarra» que se toca
        return Object.entries(FORMAS_CAGED[tipo]).map(([letra, trastesG]) => {
            const k = pc(raizG - NOTA_LETRA[letra]);
            let trastes = trastesG.map(t => t < 0 ? -1 : t + k);
            if (conf.cuerdas) trastes = conf.cuerdas.map(c => trastes[c]);
            if (trastes.some(t => t > 15) || (conf.cuerdas && trastes.some(t => t < 0))) return null;
            const { dedos, cejilla, imposible } = asignarDedos(trastes);
            const formaInst = pc(NOTA_LETRA[letra] + desde);   // cómo se llama esa forma en este instrumento
            const nombreForma = nombreNota(formaInst, "latino") + (tipo === "m" ? "m" : "");
            return {
                k, letra, nombreForma,
                pos: { trastes, dedos: imposible ? trastes.map(() => 0) : dedos, cejilla: imposible ? undefined : cejilla },
                titulo: k ? nombreConCejilla(formaInst, tipo, k).lat : nombreForma
            };
        }).filter(Boolean).sort((a, b) => a.k - b.k);
    }

    function pintarCaged(caja) {
        const tipo = caja.dataset.tipo || "";
        const rejilla = document.createElement("div");
        rejilla.className = "rt-rejilla";
        const mapa = document.createElement("div");
        mapa.className = "caja-mapa-arpegio";
        caja.append(rejilla, mapa);
        function pintar() {
            const inst = instrumento();
            const acorde = { raiz, tipo, bajo: null };
            rejilla.replaceChildren();
            formasCaged(tipo, raiz, inst).forEach(f =>
                rejilla.appendChild(tarjeta(f.pos, acorde, inst, f.titulo, "forma de " + f.nombreForma)));
            if (!CON_CAGED.includes(inst)) {
                rejilla.innerHTML = `<p class="nota">El sistema CAGED sale de cómo está afinada la guitarra (por cuartas, con una tercera
                    entre la 3ª y la 2ª cuerda). En ${INSTRUMENTOS[inst].nombre.toLowerCase()} no funciona igual: busca las posturas en el
                    <a href="../acordes.html">diccionario de acordes</a>.</p>`;
                mapa.replaceChildren();
                return;
            }
            if (!caja.hasAttribute("data-sin-mapa")) {
                mapa.replaceChildren(mapaMastil({ raiz, intervalos: TIPOS[tipo].i }, inst, { todas: true, modo: "intervalos" }));
            }
        }
        pintar();
        repintar.push(pintar);
    }

    // ---------- Familias de acordes ----------
    function posturas(acorde, inst, max) {
        let lista = posiciones(acorde, inst);
        const buenas = lista.filter(p => !["triada", "inversion"].includes(p.grupo));
        if (buenas.length) lista = buenas;
        return lista.slice(0, max);
    }

    function textoTitulo(t) {
        if (!t) return "";
        return typeof t === "string" ? t : (t.prefijo || "") + t.lat;
    }

    function pintarFamilia(caja) {
        const tipos = caja.dataset.tipos.trim().split(/\s+/).map(t => t === "M" ? "" : t);
        const max = Number(caja.dataset.max || 2);
        const rejilla = document.createElement("div");
        rejilla.className = "rt-rejilla";
        caja.appendChild(rejilla);
        function pintar() {
            const inst = instrumento();
            rejilla.replaceChildren();
            tipos.forEach(tipo => {
                if (!TIPOS[tipo]) { console.warn("Tipo desconocido:", tipo); return; }
                const acorde = { raiz, tipo, bajo: null };
                const lista = posturas(acorde, inst, max);
                if (!lista.length) {
                    const f = document.createElement("figure");
                    f.className = "tarjeta-acorde rt-tarjeta rt-vacia";
                    f.innerHTML = `<figcaption><span class="rt-nombre">${escribirCifrado(acorde)}</span></figcaption><p>No cabe en este instrumento.</p>`;
                    rejilla.appendChild(f);
                    return;
                }
                lista.forEach(p => {
                    const detalle = [textoTitulo(p.titulo), p.detalle].filter(Boolean).join(" · ");
                    rejilla.appendChild(tarjeta(p, acorde, inst, escribirCifrado(acorde), detalle));
                });
            });
        }
        pintar();
        repintar.push(pintar);
    }

    // ---------- Inversiones ----------
    const ESTADOS = ["Fundamental", "1ª inversión", "2ª inversión", "3ª inversión"];

    // Inversiones en cualquier instrumento: en cada grupo de n cuerdas seguidas, todas las maneras de
    // tocar las n notas del acorde (una por cuerda) con la mano en 4 trastes, hasta el traste 12
    function inversionesCerradas(acorde, inst) {
        const afin = INSTRUMENTOS[inst].afinacion;
        const iv = TIPOS[acorde.tipo].i;
        const n = iv.length, total = afin.length;
        const pcs = new Set(iv.map(i => pc(acorde.raiz + i)));
        const res = [];
        for (let desde = 0; desde + n <= total; desde++) {
            const cuerdas = [...Array(n).keys()].map(k => desde + k);
            const elegir = (k, actual) => {
                if (k === n) {
                    const pis = actual.filter(t => t > 0);
                    if (pis.length && Math.max(...pis) - Math.min(...pis) > 3) return;
                    const ns = actual.map((t, j) => pc(afin[cuerdas[j]] + t));
                    if (new Set(ns).size !== n || !ns.every(x => pcs.has(x))) return;
                    const trastes = afin.map(() => -1);
                    cuerdas.forEach((c, j) => { trastes[c] = actual[j]; });
                    const { dedos, cejilla, imposible } = asignarDedos(trastes);
                    if (imposible) return;
                    res.push({ trastes, dedos, cejilla, estado: estadoInversion(trastes, afin, acorde.raiz, acorde.tipo) });
                    return;
                }
                for (let t = 0; t <= 12; t++) {
                    if (pcs.has(pc(afin[cuerdas[k]] + t))) elegir(k + 1, actual.concat(t));
                }
            };
            elegir(0, []);
        }
        return res;
    }

    function pintarInversiones(caja) {
        const tipo = caja.dataset.tipo === "M" ? "" : (caja.dataset.tipo || "");
        const cont = document.createElement("div");
        cont.className = "rt-inversiones-tabla";
        caja.appendChild(cont);
        function pintar() {
            const inst = instrumento();
            const acorde = { raiz, tipo, bajo: null };
            const n = TIPOS[tipo].i.length;
            const afin = INSTRUMENTOS[inst].afinacion;
            const lista = (["guitarra", "guitarlele"].includes(inst) ? posiciones(acorde, inst) : inversionesCerradas(acorde, inst)).filter(p =>
                p.trastes.filter(t => t >= 0).length === n &&
                new Set(notasDe(p.trastes, afin).filter(x => x !== null).map(pc)).size === n);
            // Por juegos de cuerdas, de las graves a las agudas
            const juegos = new Map();
            lista.forEach(p => {
                const j = juegoDeCuerdas(p.trastes);
                if (!juegos.has(j)) juegos.set(j, []);
                juegos.get(j).push(p);
            });
            cont.replaceChildren();
            if (!juegos.size) { cont.innerHTML = `<p class="nota">En este instrumento no salen inversiones de ${escribirCifrado(acorde)} en ${n} cuerdas.</p>`; return; }
            [...juegos.entries()].sort((a, b) => b[0].localeCompare(a[0], "es", { numeric: true })).forEach(([j, ps]) => {
                const fila = document.createElement("div");
                fila.className = "rt-fila-inversion";
                fila.innerHTML = `<h4>Cuerdas ${j}</h4>`;
                const rejilla = document.createElement("div");
                rejilla.className = "rt-rejilla";
                ps.sort((a, b) => (a.estado ?? 9) - (b.estado ?? 9) || minTraste(a.trastes) - minTraste(b.trastes));
                const vistos = new Set();
                ps.forEach(p => {
                    const clave = p.estado + ":" + minTraste(p.trastes);
                    if (vistos.has(clave)) return;
                    vistos.add(clave);
                    rejilla.appendChild(tarjeta(p, acorde, inst, ESTADOS[p.estado] ?? "", textoTitulo(p.titulo)));
                });
                fila.appendChild(rejilla);
                cont.appendChild(fila);
            });
        }
        pintar();
        repintar.push(pintar);
    }

    function iniciar() {
        document.querySelectorAll(".rt-selector").forEach(pintarSelector);
        document.querySelectorAll(".rt-caged").forEach(pintarCaged);
        document.querySelectorAll(".rt-familia").forEach(pintarFamilia);
        document.querySelectorAll(".rt-inversiones").forEach(pintarInversiones);
        document.addEventListener("preferencia", e => {
            if (e.detail.nombre === "instrumento") repintar.forEach(f => f());
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
    else iniciar();
})();
