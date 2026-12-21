/* =====================================================
   formacion-acordes.js
   Los tipos de acorde de «E1 · Formación de acordes», en el
   orden del libro. De aquí salen las fichas de cada capítulo
   y la chuleta de la página de entrada.
     id:       identificador de la ficha (para enlazarla: #ficha-dim)
     tipo:     el tipo en el motor (js/motor-acordes.js), para el
               diagrama y el diccionario (null: no está en el diccionario)
     nombre:   cómo se llama
     cifrado:  cómo se escribe (el primero es el principal)
     grados:   las notas del acorde, por grados (1, b3, #5, bb7, 9...),
               de grave a agudo (8 = la tónica una octava más arriba)
     intervalo: solo en los de dos notas: se dibujan como dos cuerdas,
               { bajo: grado de la nota grave, semis: distancia hasta la aguda }
     nivel:    B, M o A
     capitulo: página en la que está su ficha
   ===================================================== */

const CAPITULOS_ACORDES = [
    { id: "dos-notas", archivo: "dos-notas.html", hecho: true, numero: "E1.1", titulo: "Acordes de dos notas", desc: "Quintas (power chords), cuartas, terceras y sextas." },
    { id: "triadas", archivo: "triadas.html", hecho: true, numero: "E1.2", titulo: "Tríadas", desc: "Mayor y menor, aumentada y disminuida, suspendidas y las tríadas de los modos." },
    { id: "tetradas", archivo: "tetradas.html", hecho: true, numero: "E1.3", titulo: "Tétradas", desc: "Acordes de séptima (mayor y menor), disminuidos, séptima con quinta bemol y sextas." },
    { id: "bajo", archivo: "bajo.html", hecho: true, numero: "E1.4", titulo: "Acordes con bajo", desc: "Inversiones y acordes con el bajo en una nota extraña." },
    { id: "tensiones", archivo: "tensiones.html", hecho: true, numero: "E1.5", titulo: "Tensiones", desc: "Novenas, oncenas y trecenas: naturales, alteradas y añadidas." }
];

const TIPOS_FORMACION = [
    // ---------- Acordes de dos notas ----------
    { id: "quinta", tipo: "5", nombre: "Quinta (power chord)", cifrado: ["5"], grados: ["1", "5"], nivel: "B", capitulo: "dos-notas" },
    { id: "quinta-dim", tipo: null, nombre: "Quinta disminuida", cifrado: ["º5"], grados: ["1", "b5"], nivel: "B", capitulo: "dos-notas", intervalo: { bajo: "1", semis: 6 } },
    { id: "quinta-aum", tipo: null, nombre: "Quinta aumentada", cifrado: ["+5"], grados: ["1", "#5"], nivel: "B", capitulo: "dos-notas", intervalo: { bajo: "1", semis: 8 } },
    { id: "cuarta", tipo: null, nombre: "Cuarta (quinta invertida)", cifrado: ["(4ª)"], grados: ["5", "8"], nivel: "M", capitulo: "dos-notas", intervalo: { bajo: "5", semis: 5 } },
    { id: "tercera", tipo: null, nombre: "Tercera mayor", cifrado: ["(3ªM)", "3"], grados: ["1", "3"], nivel: "A", capitulo: "dos-notas", intervalo: { bajo: "1", semis: 4 } },
    { id: "tercera-m", tipo: null, nombre: "Tercera menor", cifrado: ["(3ªm)", "m3"], grados: ["1", "b3"], nivel: "A", capitulo: "dos-notas", intervalo: { bajo: "1", semis: 3 } },
    { id: "sexta-mayor", tipo: null, nombre: "Sexta mayor (tercera menor invertida)", cifrado: ["(6ªM)"], grados: ["b3", "8"], nivel: "A", capitulo: "dos-notas", intervalo: { bajo: "b3", semis: 9 } },
    { id: "sexta-menor", tipo: null, nombre: "Sexta menor (tercera mayor invertida)", cifrado: ["(6ªm)"], grados: ["3", "8"], nivel: "A", capitulo: "dos-notas", intervalo: { bajo: "3", semis: 8 } },

    // ---------- Tríadas ----------
    { id: "mayor", tipo: "", nombre: "Mayor", cifrado: ["", "M"], grados: ["1", "3", "5"], nivel: "B", capitulo: "triadas" },
    { id: "menor", tipo: "m", nombre: "Menor", cifrado: ["m"], grados: ["1", "b3", "5"], nivel: "B", capitulo: "triadas" },
    { id: "aumentado", tipo: "aug", nombre: "Aumentada", cifrado: ["+", "aug"], grados: ["1", "3", "#5"], nivel: "A", capitulo: "triadas" },
    { id: "disminuido", tipo: "dim", nombre: "Disminuida", cifrado: ["º", "dim"], grados: ["1", "b3", "b5"], nivel: "A", capitulo: "triadas" },
    { id: "sus2", tipo: "sus2", nombre: "Suspendida de segunda", cifrado: ["sus2"], grados: ["1", "2", "5"], nivel: "M", capitulo: "triadas" },
    { id: "sus4", tipo: "sus4", nombre: "Suspendida de cuarta", cifrado: ["sus4", "sus"], grados: ["1", "4", "5"], nivel: "M", capitulo: "triadas" },
    { id: "lidia", tipo: "(lyd)", nombre: "Lidia", cifrado: ["(lyd)"], grados: ["1", "#4", "5"], nivel: "A", capitulo: "triadas" },
    { id: "frigia", tipo: "(phr)", nombre: "Frigia", cifrado: ["(phr)"], grados: ["1", "b2", "5"], nivel: "A", capitulo: "triadas" },
    { id: "locria", tipo: "(loc)", nombre: "Locria", cifrado: ["(loc)"], grados: ["1", "b2", "b5"], nivel: "A", capitulo: "triadas" },
    { id: "mayor-b5", tipo: "(b5)", nombre: "Mayor con quinta bemol", cifrado: ["(b5)"], grados: ["1", "3", "b5"], nivel: "A", capitulo: "triadas" },

    // ---------- Tétradas ----------
    { id: "maj7", tipo: "maj7", nombre: "Mayor con séptima mayor", cifrado: ["maj7"], grados: ["1", "3", "5", "7"], nivel: "M", capitulo: "tetradas" },
    { id: "7", tipo: "7", nombre: "Séptima (dominante)", cifrado: ["7"], grados: ["1", "3", "5", "b7"], nivel: "B", capitulo: "tetradas" },
    { id: "mmaj7", tipo: "mmaj7", nombre: "Menor con séptima mayor", cifrado: ["mmaj7"], grados: ["1", "b3", "5", "7"], nivel: "M", capitulo: "tetradas" },
    { id: "m7", tipo: "m7", nombre: "Menor séptima", cifrado: ["m7"], grados: ["1", "b3", "5", "b7"], nivel: "B", capitulo: "tetradas" },
    { id: "aug7", tipo: "7(#5)", nombre: "Aumentada con séptima", cifrado: ["aug7"], grados: ["1", "3", "#5", "b7"], nivel: "A", capitulo: "tetradas" },
    { id: "augmaj7", tipo: "maj7(#5)", nombre: "Aumentada con séptima mayor", cifrado: ["augmaj7"], grados: ["1", "3", "#5", "7"], nivel: "A", capitulo: "tetradas" },
    { id: "dim7", tipo: "dim7", nombre: "Disminuida séptima", cifrado: ["º7", "dim7"], grados: ["1", "b3", "b5", "bb7"], nivel: "M", capitulo: "tetradas" },
    { id: "m7b5", tipo: "m7b5", nombre: "Semidisminuida", cifrado: ["ø", "m7b5"], grados: ["1", "b3", "b5", "b7"], nivel: "M", capitulo: "tetradas" },
    { id: "7sus4", tipo: "7sus4", nombre: "Séptima con cuarta suspendida", cifrado: ["7sus4"], grados: ["1", "4", "5", "b7"], nivel: "M", capitulo: "tetradas" },
    { id: "7b5", tipo: "7(b5)", nombre: "Séptima con quinta bemol", cifrado: ["7b5"], grados: ["1", "3", "b5", "b7"], nivel: "A", capitulo: "tetradas" },
    { id: "6", tipo: "6", nombre: "Sexta", cifrado: ["6"], grados: ["1", "3", "5", "6"], nivel: "A", capitulo: "tetradas" },
    { id: "m6", tipo: "m6", nombre: "Menor sexta", cifrado: ["m6"], grados: ["1", "b3", "5", "6"], nivel: "A", capitulo: "tetradas" },
    { id: "b6", tipo: "(b6)", nombre: "Mayor con sexta menor", cifrado: ["(b6)"], grados: ["1", "3", "5", "b6"], nivel: "A", capitulo: "tetradas" },
    { id: "mb6", tipo: "m(b6)", nombre: "Menor con sexta menor", cifrado: ["m(b6)"], grados: ["1", "b3", "5", "b6"], nivel: "A", capitulo: "tetradas" },

    // ---------- Tensiones ----------
    { id: "add9", tipo: "add9", nombre: "Con novena añadida", cifrado: ["add9"], grados: ["1", "3", "5", "9"], nivel: "M", capitulo: "tensiones" },
    { id: "add11", tipo: "add11", nombre: "Con oncena añadida", cifrado: ["add11"], grados: ["1", "3", "5", "11"], nivel: "M", capitulo: "tensiones" },
    { id: "9", tipo: "9", nombre: "Novena (dominante)", cifrado: ["9", "7(9)"], grados: ["1", "3", "5", "b7", "9"], nivel: "A", capitulo: "tensiones" },
    { id: "11", tipo: "11", nombre: "Oncena (dominante)", cifrado: ["11"], grados: ["1", "3", "5", "b7", "9", "11"], nivel: "A", capitulo: "tensiones" },
    { id: "13", tipo: "13", nombre: "Trecena (dominante)", cifrado: ["13"], grados: ["1", "3", "5", "b7", "9", "13"], nivel: "A", capitulo: "tensiones" },
    { id: "7b9", tipo: "7(b9)", nombre: "Séptima con novena bemol", cifrado: ["7(b9)"], grados: ["1", "3", "5", "b7", "b9"], nivel: "A", capitulo: "tensiones" },
    { id: "7s9", tipo: "7(#9)", nombre: "Séptima con novena aumentada", cifrado: ["7(#9)"], grados: ["1", "3", "5", "b7", "#9"], nivel: "A", capitulo: "tensiones" },
    { id: "7b9-13", tipo: "7(b9/13)", nombre: "Séptima con novena bemol y trecena", cifrado: ["7(b9/13)"], grados: ["1", "3", "5", "b7", "b9", "13"], nivel: "A", capitulo: "tensiones" },
    { id: "maj9", tipo: "maj9", nombre: "Novena mayor", cifrado: ["maj9"], grados: ["1", "3", "5", "7", "9"], nivel: "A", capitulo: "tensiones" },
    { id: "m9", tipo: "m9", nombre: "Menor novena", cifrado: ["m9"], grados: ["1", "b3", "5", "b7", "9"], nivel: "A", capitulo: "tensiones" },
    { id: "m11", tipo: "m11", nombre: "Menor oncena", cifrado: ["m11"], grados: ["1", "b3", "5", "b7", "9", "11"], nivel: "A", capitulo: "tensiones" }
];
