/* =====================================================
   acordes-toca-cuerdas.js
   Los acordes de «Toca» para mando/bouzuki, bouzuki irlandés y laúd.
   Se añaden a JUEGOS_ACORDES (van después de acordes-toca.js y acordes-toca-2.js).
   Mismo formato: trastes y dedos de la cuerda más grave a la 1ª
   (x = muda, - = sin dedo); cejilla: "traste: cuerda-cuerda".
   Son propuestas: cámbialas a mano cuando quieras.
   ===================================================== */
// (si la página no carga el juego, no se hace nada)
function ponerCuerdas(juego, instrumento, grupos) {
    if (typeof JUEGOS_ACORDES === "object" && JUEGOS_ACORDES[juego]) JUEGOS_ACORDES[juego][instrumento] = grupos;
}

// ---------- dominante1 ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("dominante1", "mandolina", {
    "septima": [
        {acorde: "C7", trastes: "3 2 3 0", dedos: "2 1 3 -"},
        {acorde: "D7", trastes: "2 0 3 2", dedos: "1 - 3 2"},
        {acorde: "E7", trastes: "1 0 2 0", dedos: "1 - 2 -"},
        {acorde: "F7", trastes: "2 1 0 1", dedos: "3 1 - 2"},
        {acorde: "G7", trastes: "0 0 2 1", dedos: "- - 2 1"},
        {acorde: "A7", trastes: "2 2 4 3", dedos: "1 1 3 2", cejilla: "2: 4-3"},
        {acorde: "B7", trastes: "2 1 2 2", dedos: "2 1 3 4"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("dominante1", "bouzuki", {
    "septima": [
        {acorde: "C7", trastes: "3 2 3 2", dedos: "2 1 3 1", cejilla: "2: 3-1"},
        {acorde: "D7", trastes: "2 0 3 4", dedos: "1 - 2 3"},
        {acorde: "E7", trastes: "1 0 2 2", dedos: "1 - 2 3"},
        {acorde: "F7", trastes: "2 1 0 3", dedos: "2 1 - 3"},
        {acorde: "G7", trastes: "0 0 2 3", dedos: "- - 1 2"},
        {acorde: "A7", trastes: "2 2 4 5", dedos: "1 1 3 4", cejilla: "2: 4-3"},
        {acorde: "B7", trastes: "2 1 2 1", dedos: "2 1 3 1", cejilla: "1: 3-1"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("dominante1", "laud", {
    "septima": [
        {acorde: "C7", trastes: "4 3 1 1 0 1", dedos: "4 3 1 1 - 2", cejilla: "1: 4-3"},
        {acorde: "D7", trastes: "x 1 0 1 2 0", dedos: "- 1 - 2 3 -"},
        {acorde: "E7", trastes: "x 3 2 3 0 2", dedos: "- 3 1 4 - 2"},
        {acorde: "F7", trastes: "x 4 3 4 5 3", dedos: "- 2 1 3 4 1", cejilla: "3: 4-1"},
        {acorde: "G7", trastes: "x x 1 0 1 2", dedos: "- - 1 - 2 3"},
        {acorde: "A7", trastes: "1 0 1 2 0 0", dedos: "1 - 2 3 - -"},
        {acorde: "B7", trastes: "3 2 0 0 2 0", dedos: "3 1 - - 2 -"}
    ]
});

// ---------- menores7 ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("menores7", "mandolina", {
    "menores7": [
        {acorde: "Dm7", trastes: "2 0 3 1", dedos: "2 - 3 1"},
        {acorde: "Em7", trastes: "0 0 2 0", dedos: "- - 1 -"},
        {acorde: "Am7", trastes: "2 2 3 3", dedos: "1 1 2 3", cejilla: "2: 4-3"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("menores7", "bouzuki", {
    "menores7": [
        {acorde: "Dm7", trastes: "2 0 3 3", dedos: "1 - 2 3"},
        {acorde: "Em7", trastes: "0 0 2 2", dedos: "- - 1 2"},
        {acorde: "Am7", trastes: "2 2 3 5", dedos: "1 1 2 4", cejilla: "2: 4-3"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("menores7", "laud", {
    "menores7": [
        {acorde: "Dm7", trastes: "x 1 3 1 1 0", dedos: "- 1 3 1 1 -", cejilla: "1: 5-2"},
        {acorde: "Em7", trastes: "x 3 1 3 0 2", dedos: "- 3 1 4 - 2"},
        {acorde: "Am7", trastes: "1 3 1 1 0 0", dedos: "1 3 1 1 - -", cejilla: "1: 6-3"}
    ]
});

// ---------- maj7 ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("maj7", "mandolina", {
    "maj7": [
        {acorde: "Cmaj7", trastes: "5 2 2 0", dedos: "4 1 1 -", cejilla: "2: 3-2"},
        {acorde: "Dmaj7", trastes: "2 0 4 2", dedos: "1 - 4 2"},
        {acorde: "Emaj7", trastes: "1 1 2 0", dedos: "1 1 2 -", cejilla: "1: 4-3"},
        {acorde: "Gmaj7", trastes: "0 0 2 2", dedos: "- - 1 2"},
        {acorde: "Amaj7", trastes: "2 2 4 4", dedos: "1 1 3 2", cejilla: "2: 4-3"}
    ],
    "mmaj7": [
        {acorde: "Dmmaj7", trastes: "2 0 4 1", dedos: "2 - 4 1"},
        {acorde: "Emmaj7", trastes: "0 1 2 0", dedos: "- 1 2 -"},
        {acorde: "Ammaj7", trastes: "2 2 3 4", dedos: "1 1 2 3", cejilla: "2: 4-3"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("maj7", "bouzuki", {
    "maj7": [
        {acorde: "Cmaj7", trastes: "5 2 2 2", dedos: "4 1 1 1", cejilla: "2: 3-1"},
        {acorde: "Dmaj7", trastes: "2 0 4 4", dedos: "1 - 3 2"},
        {acorde: "Emaj7", trastes: "1 1 2 2", dedos: "1 1 2 3", cejilla: "1: 4-3"},
        {acorde: "Gmaj7", trastes: "0 0 2 4", dedos: "- - 1 3"},
        {acorde: "Amaj7", trastes: "6 6 0 6", dedos: "1 2 - 3"}
    ],
    "mmaj7": [
        {acorde: "Dmmaj7", trastes: "2 0 4 3", dedos: "1 - 3 2"},
        {acorde: "Emmaj7", trastes: "0 1 2 2", dedos: "- 1 2 3"},
        {acorde: "Ammaj7", trastes: "5 6 0 6", dedos: "1 2 - 3"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("maj7", "laud", {
    "maj7": [
        {acorde: "Cmaj7", trastes: "4 3 1 0 0 2", dedos: "4 3 1 - - 2"},
        {acorde: "Dmaj7", trastes: "x 1 0 2 2 0", dedos: "- 1 - 2 3 -"},
        {acorde: "Emaj7", trastes: "x 3 2 4 0 2", dedos: "- 3 1 4 - 2"},
        {acorde: "Gmaj7", trastes: "x x 1 0 2 2", dedos: "- - 1 - 2 3"},
        {acorde: "Amaj7", trastes: "1 0 2 2 0 0", dedos: "1 - 2 3 - -"}
    ],
    "mmaj7": [
        {acorde: "Dmmaj7", trastes: "x 1 3 2 1 0", dedos: "- 1 3 2 1 -", cejilla: "1: 5-2"},
        {acorde: "Emmaj7", trastes: "x 3 1 4 0 2", dedos: "- 3 1 4 - 2"},
        {acorde: "Ammaj7", trastes: "1 3 2 1 0 0", dedos: "1 3 2 1 - -", cejilla: "1: 6-3"}
    ]
});

// ---------- domsus ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("domsus", "mandolina", {
    "7sus4": [
        {acorde: "C7sus4", trastes: "3 3 3 3", dedos: "1 2 3 4"},
        {acorde: "D7sus4", trastes: "0 0 3 3", dedos: "- - 1 2"},
        {acorde: "E7sus4", trastes: "2 0 0 0", dedos: "1 - - -"},
        {acorde: "G7sus4", trastes: "0 0 3 1", dedos: "- - 3 1"},
        {acorde: "A7sus4", trastes: "0 0 0 0", dedos: "- - - -"},
        {acorde: "B7sus4", trastes: "4 4 0 0", dedos: "1 2 - -"}
    ],
    "7sus2": [
        {acorde: "C7sus2", trastes: "3 0 3 3", dedos: "1 - 2 3"},
        {acorde: "D7sus2", trastes: "2 0 3 0", dedos: "1 - 2 -"},
        {acorde: "E7sus2", trastes: "4 4 5 0", dedos: "1 1 2 -", cejilla: "4: 4-3"},
        {acorde: "G7sus2", trastes: "0 0 0 1", dedos: "- - - 1"},
        {acorde: "A7sus2", trastes: "2 2 2 3", dedos: "1 1 1 2", cejilla: "2: 4-2"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("domsus", "bouzuki", {
    "7sus4": [
        {acorde: "C7sus4", trastes: "3 3 3 5", dedos: "1 1 1 3", cejilla: "3: 4-2"},
        {acorde: "D7sus4", trastes: "0 0 3 0", dedos: "- - 1 -"},
        {acorde: "E7sus4", trastes: "2 0 0 2", dedos: "1 - - 2"},
        {acorde: "G7sus4", trastes: "0 0 3 3", dedos: "- - 1 2"},
        {acorde: "A7sus4", trastes: "0 0 0 0", dedos: "- - - -"},
        {acorde: "B7sus4", trastes: "2 2 2 4", dedos: "1 1 1 3", cejilla: "2: 4-2"}
    ],
    "7sus2": [
        {acorde: "C7sus2", trastes: "3 0 3 0", dedos: "1 - 2 -"},
        {acorde: "D7sus2", trastes: "2 2 3 0", dedos: "1 1 2 -", cejilla: "2: 4-3"},
        {acorde: "E7sus2", trastes: "4 2 5 4", dedos: "2 1 4 3"},
        {acorde: "G7sus2", trastes: "0 0 0 3", dedos: "- - - 1"},
        {acorde: "A7sus2", trastes: "2 2 2 5", dedos: "1 1 1 4", cejilla: "2: 4-2"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("domsus", "laud", {
    "7sus4": [
        {acorde: "C7sus4", trastes: "4 4 1 1 1 1", dedos: "4 2 1 1 1 1", cejilla: "1: 4-1"},
        {acorde: "D7sus4", trastes: "x 1 1 1 3 0", dedos: "- 1 1 1 3 -", cejilla: "1: 5-3"},
        {acorde: "E7sus4", trastes: "x 3 3 3 0 0", dedos: "- 1 2 3 - -"},
        {acorde: "G7sus4", trastes: "x x 1 1 1 3", dedos: "- - 1 1 1 3", cejilla: "1: 4-2"},
        {acorde: "A7sus4", trastes: "1 1 1 3 0 0", dedos: "1 1 1 3 - -", cejilla: "1: 6-4"},
        {acorde: "B7sus4", trastes: "3 3 0 0 0 0", dedos: "1 2 - - - -"}
    ],
    "7sus2": [
        {acorde: "C7sus2", trastes: "4 1 1 1 3 1", dedos: "4 1 1 1 3 1", cejilla: "1: 5-1"},
        {acorde: "D7sus2", trastes: "x 1 3 1 0 0", dedos: "- 1 3 1 - -", cejilla: "1: 5-3"},
        {acorde: "E7sus2", trastes: "x 3 0 3 0 2", dedos: "- 2 - 3 - 1"},
        {acorde: "G7sus2", trastes: "x x 1 3 1 0", dedos: "- - 1 3 1 -", cejilla: "1: 4-2"},
        {acorde: "A7sus2", trastes: "1 3 1 0 0 0", dedos: "1 3 1 - - -", cejilla: "1: 6-4"}
    ]
});

// ---------- sus ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("sus", "mandolina", {
    "sus2": [
        {acorde: "Csus2", trastes: "0 0 3 3", dedos: "- - 1 2"},
        {acorde: "Cadd9", trastes: "0 0 3 0", dedos: "- - 1 -"},
        {acorde: "Dsus2", trastes: "2 0 0 0", dedos: "1 - - -"},
        {acorde: "Dadd9", trastes: "2 4 5 0", dedos: "1 3 4 -"},
        {acorde: "Esus2", trastes: "4 4 2 0", dedos: "3 2 1 -"},
        {acorde: "Eadd9", trastes: "1 4 2 0", dedos: "1 4 2 -"},
        {acorde: "Emadd9", trastes: "0 4 2 0", dedos: "- 3 1 -"},
        {acorde: "Fadd9", trastes: "0 3 0 1", dedos: "- 3 - 1"},
        {acorde: "Gsus2", trastes: "0 0 0 3", dedos: "- - - 1"},
        {acorde: "Gadd9", trastes: "0 0 2 5", dedos: "- - 1 4"},
        {acorde: "Asus2", trastes: "2 2 2 0", dedos: "1 2 3 -"},
        {acorde: "Aadd9", trastes: "4 7 4 0", dedos: "1 4 1 -", cejilla: "4: 4-2"},
        {acorde: "Amadd9", trastes: "4 2 3 5", dedos: "3 1 2 4"}
    ],
    "sus4": [
        {acorde: "Cadd11", trastes: "0 3 3 0", dedos: "- 1 2 -"},
        {acorde: "Csus4", trastes: "0 3 3 3", dedos: "- 1 2 3"},
        {acorde: "Dsus4", trastes: "0 0 0 3", dedos: "- - - 1"},
        {acorde: "Esus4", trastes: "2 2 0 0", dedos: "1 2 - -"},
        {acorde: "Gsus4", trastes: "0 0 3 3", dedos: "- - 1 2"},
        {acorde: "Asus4", trastes: "2 0 0 0", dedos: "1 - - -"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("sus", "bouzuki", {
    "sus2": [
        {acorde: "Csus2", trastes: "0 0 3 0", dedos: "- - 1 -"},
        {acorde: "Cadd9", trastes: "0 2 3 0", dedos: "- 1 2 -"},
        {acorde: "Dsus2", trastes: "2 2 0 0", dedos: "1 2 - -"},
        {acorde: "Dadd9", trastes: "2 2 5 4", dedos: "1 1 4 3", cejilla: "2: 4-3"},
        {acorde: "Esus2", trastes: "4 4 2 2", dedos: "3 2 1 1", cejilla: "2: 2-1"},
        {acorde: "Eadd9", trastes: "1 4 2 2", dedos: "1 4 2 2"},
        {acorde: "Emadd9", trastes: "0 4 2 2", dedos: "- 3 1 1", cejilla: "2: 2-1"},
        {acorde: "Fadd9", trastes: "0 3 0 3", dedos: "- 1 - 2"},
        {acorde: "Gsus2", trastes: "0 0 0 0", dedos: "- - - -"},
        {acorde: "Gadd9", trastes: "2 5 2 0", dedos: "1 4 1 -", cejilla: "2: 4-2"},
        {acorde: "Asus2", trastes: "2 2 2 2", dedos: "1 2 3 4"}
    ],
    "sus4": [
        {acorde: "Cadd11", trastes: "0 2 3 3", dedos: "- 1 2 3"},
        {acorde: "Csus4", trastes: "0 3 3 3", dedos: "- 1 2 3"},
        {acorde: "Dsus4", trastes: "0 0 0 0", dedos: "- - - -"},
        {acorde: "Esus4", trastes: "2 2 0 2", dedos: "1 2 - 3"},
        {acorde: "Gsus4", trastes: "0 0 3 0", dedos: "- - 1 -"},
        {acorde: "Asus4", trastes: "2 0 0 0", dedos: "1 - - -"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("sus", "laud", {
    "sus2": [
        {acorde: "Csus2", trastes: "4 1 1 1 3 3", dedos: "4 1 1 1 3 3", cejilla: "1: 5-3"},
        {acorde: "Cadd9", trastes: "4 1 1 1 0 3", dedos: "4 1 1 1 - 3", cejilla: "1: 5-3"},
        {acorde: "Dsus2", trastes: "x 1 3 3 0 0", dedos: "- 1 3 2 - -"},
        {acorde: "Dadd9", trastes: "x 1 0 3 0 0", dedos: "- 1 - 3 - -"},
        {acorde: "Esus2", trastes: "x 3 0 0 0 2", dedos: "- 2 - - - 1"},
        {acorde: "Eadd9", trastes: "x 3 2 0 2 2", dedos: "- 3 1 - 2 2"},
        {acorde: "Emadd9", trastes: "x 3 0 0 3 2", dedos: "- 2 - - 3 1"},
        {acorde: "Fadd9", trastes: "x 4 1 1 1 0", dedos: "- 4 1 1 1 -", cejilla: "1: 4-2"},
        {acorde: "Gsus2", trastes: "x x 1 3 3 0", dedos: "- - 1 3 2 -"},
        {acorde: "Gadd9", trastes: "x x 1 0 3 0", dedos: "- - 1 - 3 -"},
        {acorde: "Asus2", trastes: "x x 3 0 0 0", dedos: "- - 1 - - -"},
        {acorde: "Aadd9", trastes: "x x 3 2 0 2", dedos: "- - 3 1 - 2"},
        {acorde: "Amadd9", trastes: "x x 3 1 0 2", dedos: "- - 3 1 - 2"}
    ],
    "sus4": [
        {acorde: "Cadd11", trastes: "4 4 1 1 0 3", dedos: "4 4 1 1 - 3", cejilla: "1: 4-3"},
        {acorde: "Csus4", trastes: "4 4 1 1 1 3", dedos: "4 4 1 1 1 3", cejilla: "1: 4-2"},
        {acorde: "Dsus4", trastes: "x 1 1 3 3 0", dedos: "- 1 1 3 2 -", cejilla: "1: 5-4"},
        {acorde: "Esus4", trastes: "x 3 3 0 0 0", dedos: "- 1 2 - - -"},
        {acorde: "Gsus4", trastes: "x x 1 1 3 3", dedos: "- - 1 1 3 2", cejilla: "1: 4-3"},
        {acorde: "Asus4", trastes: "x x 3 3 0 0", dedos: "- - 1 2 - -"}
    ]
});

// ---------- power1 ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("power1", "mandolina", {
    "quintas": [
        {acorde: "C5", trastes: "5 5 x x", dedos: "1 1 - -", nota: "(4ª, un dedo)"},
        {acorde: "C5", trastes: "5 5 3 x", dedos: "3 3 1 -", nota: "(4ª, con la octava)"},
        {acorde: "G5", trastes: "x 5 5 x", dedos: "- 1 1 -", nota: "(3ª, un dedo)"},
        {acorde: "G5", trastes: "x 5 5 3", dedos: "- 3 3 1", nota: "(3ª, con la octava)"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("power1", "bouzuki", {
    "quintas": [
        {acorde: "C5", trastes: "5 5 x x", dedos: "1 1 - -", nota: "(4ª, un dedo)"},
        {acorde: "C5", trastes: "5 5 3 x", dedos: "3 3 1 -", nota: "(4ª, con la octava)"},
        {acorde: "G5", trastes: "x 5 5 x", dedos: "- 1 1 -", nota: "(3ª, un dedo)"},
        {acorde: "G5", trastes: "x 5 5 5", dedos: "- 1 1 1", nota: "(3ª, con la octava)"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("power1", "laud", {
    "quintas": [
        {acorde: "C#5", trastes: "5 7 x x x x", dedos: "1 3 - - - -", nota: "(6ª, dos dedos)"},
        {acorde: "C#5", trastes: "5 7 7 x x x", dedos: "1 3 4 - - -", nota: "(6ª, tres dedos)"},
        {acorde: "F#5", trastes: "x 5 7 x x x", dedos: "- 1 3 - - -", nota: "(5ª, dos dedos)"},
        {acorde: "F#5", trastes: "x 5 7 7 x x", dedos: "- 1 3 4 - -", nota: "(5ª, tres dedos)"}
    ]
});

// ---------- power2 ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("power2", "mandolina", {
    "intervalos": [
        {acorde: "C3", trastes: "5 2 x x", dedos: "4 1 - -", nota: "(4ª)", titulo: "Do(3ªM)", tituloEn: "C(3ªM)"},
        {acorde: "Cm3", trastes: "5 1 x x", dedos: "4 1 - -", nota: "(4ª)", titulo: "Do(3ªm)", tituloEn: "C(3ªm)"},
        {acorde: "G3", trastes: "x 5 2 x", dedos: "- 4 1 -", nota: "(3ª)", titulo: "Sol(3ªM)", tituloEn: "G(3ªM)"},
        {acorde: "Gm3", trastes: "x 5 1 x", dedos: "- 4 1 -", nota: "(3ª)", titulo: "Sol(3ªm)", tituloEn: "G(3ªm)"},
        {acorde: "F5/C", trastes: "5 3 x x", dedos: "3 1 - -", nota: "(4ª)", titulo: "Fa(4ª)", tituloEn: "F(4ª)"},
        {acorde: "C5/G", trastes: "x 5 3 x", dedos: "- 3 1 -", nota: "(3ª)", titulo: "Do(4ª)", tituloEn: "C(4ª)"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("power2", "laud", {
    "intervalos": [
        {acorde: "C#3", trastes: "5 4 x x x x", dedos: "3 2 - - - -", nota: "(6ª)", titulo: "Do#(3ªM)", tituloEn: "C#(3ªM)"},
        {acorde: "C#m3", trastes: "5 3 x x x x", dedos: "3 1 - - - -", nota: "(6ª)", titulo: "Do#(3ªm)", tituloEn: "C#(3ªm)"},
        {acorde: "F#3", trastes: "x 5 4 x x x", dedos: "- 3 2 - - -", nota: "(5ª)", titulo: "Fa#(3ªM)", tituloEn: "F#(3ªM)"},
        {acorde: "F#m3", trastes: "x 5 3 x x x", dedos: "- 3 1 - - -", nota: "(5ª)", titulo: "Fa#(3ªm)", tituloEn: "F#(3ªm)"},
        {acorde: "F#5/C#", trastes: "5 5 x x x x", dedos: "2 3 - - - -", nota: "(6ª)", titulo: "Fa#(4ª)", tituloEn: "F#(4ª)"},
        {acorde: "B5/F#", trastes: "x 5 5 x x x", dedos: "- 2 3 - - -", nota: "(5ª)", titulo: "Si(4ª)", tituloEn: "B(4ª)"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("power2", "bouzuki", {
    "intervalos": [
        {acorde: "C3", trastes: "5 2 x x", dedos: "4 1 - -", nota: "(4ª)", titulo: "Do(3ªM)", tituloEn: "C(3ªM)"},
        {acorde: "Cm3", trastes: "5 1 x x", dedos: "4 1 - -", nota: "(4ª)", titulo: "Do(3ªm)", tituloEn: "C(3ªm)"},
        {acorde: "G3", trastes: "x 5 2 x", dedos: "- 4 1 -", nota: "(3ª)", titulo: "Sol(3ªM)", tituloEn: "G(3ªM)"},
        {acorde: "Gm3", trastes: "x 5 1 x", dedos: "- 4 1 -", nota: "(3ª)", titulo: "Sol(3ªm)", tituloEn: "G(3ªm)"},
        {acorde: "F5/C", trastes: "5 3 x x", dedos: "3 1 - -", nota: "(4ª)", titulo: "Fa(4ª)", tituloEn: "F(4ª)"},
        {acorde: "C5/G", trastes: "x 5 3 x", dedos: "- 3 1 -", nota: "(3ª)", titulo: "Do(4ª)", tituloEn: "C(4ª)"}
    ]
});

// ---------- abiertos2 ----------
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("abiertos2", "mandolina", {
    "alternativas": [
        {acorde: "C", trastes: "5 5 3 0", dedos: "3 2 1 -", nota: "con el bajo en Do"},
        {acorde: "F", trastes: "2 3 3 1", dedos: "2 3 4 1"},
        {acorde: "Gm", trastes: "0 0 1 3", dedos: "- - 1 3"},
        {acorde: "A", trastes: "2 2 4 5", dedos: "1 1 3 4", nota: "con la tónica arriba", cejilla: "2: 4-3"},
        {acorde: "B", trastes: "4 1 2 2", dedos: "4 1 2 2"},
        {acorde: "Bm", trastes: "4 0 2 2", dedos: "3 - 1 1", cejilla: "2: 2-1"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("abiertos2", "bouzuki", {
    "alternativas": [
        {acorde: "C", trastes: "5 5 3 2", dedos: "4 3 2 1", nota: "con el bajo en Do"},
        {acorde: "F", trastes: "2 3 3 3", dedos: "1 2 3 4"},
        {acorde: "Gm", trastes: "0 0 1 0", dedos: "- - 1 -"},
        {acorde: "B", trastes: "4 1 2 4", dedos: "4 1 2 3"},
        {acorde: "Bm", trastes: "4 0 2 4", dedos: "3 - 1 2"}
    ]
});
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("abiertos2", "laud", {
    "alternativas": [
        {acorde: "C", trastes: "4 3 1 1 0 3", dedos: "4 2 1 1 - 3", nota: "con el bajo en Do", cejilla: "1: 4-3"},
        {acorde: "Dm", trastes: "x 1 3 3 1 0", dedos: "- 1 3 2 1 -", nota: "con el bajo en Re", cejilla: "1: 5-2"},
        {acorde: "F", trastes: "x 4 3 1 1 0", dedos: "- 4 3 1 1 -", cejilla: "1: 3-2"},
        {acorde: "G", trastes: "x x 1 3 3 2", dedos: "- - 1 3 4 2", nota: "con todas sus notas"},
        {acorde: "Gm", trastes: "x x 1 3 3 1", dedos: "- - 1 3 2 1", cejilla: "1: 4-1"},
        {acorde: "A", trastes: "1 0 3 2 0 0", dedos: "1 - 3 2 - -", nota: "con la 6ª"},
        {acorde: "B", trastes: "3 2 0 0 2 2", dedos: "3 1 - - 2 2"}
    ]
});

// ---------- cejilla1 ----------
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("cejilla1", "laud", {
    "mayores": [
        {acorde: "F", trastes: "x 4 6 6 5 x", dedos: "- 1 3 4 2 -", nota: "forma de Re"},
        {acorde: "B", trastes: "x x 5 7 7 6", dedos: "- - 1 3 4 2", nota: "forma de Sol"}
    ],
    "menores": [
        {acorde: "Fm", trastes: "x 4 6 6 4 x", dedos: "- 1 3 4 1 -", nota: "forma de Rem", cejilla: "4: 5-2"},
        {acorde: "Bm", trastes: "x x 5 7 7 5", dedos: "- - 1 3 4 1", nota: "forma de Solm", cejilla: "5: 4-1"}
    ]
});
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("cejilla1", "mandolina", {
    "mayores": [
        {acorde: "F", trastes: "5 3 3 5", dedos: "2 1 1 3", nota: "Recej3", cejilla: "3: 3-2"},
        {acorde: "B", trastes: "4 4 6 7", dedos: "1 1 2 3", nota: "Solcej4", cejilla: "4: 4-3"}
    ],
    "menores": [
        {acorde: "Fm", trastes: "5 3 3 4", dedos: "3 1 1 2", nota: "Remcej3", cejilla: "3: 3-2"},
        {acorde: "Bm", trastes: "4 4 5 7", dedos: "1 1 2 4", nota: "Solmcej4", cejilla: "4: 4-3"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("cejilla1", "bouzuki", {
    "mayores": [
        {acorde: "F", trastes: "5 3 3 7", dedos: "2 1 1 4", nota: "Recej3", cejilla: "3: 3-2"},
        {acorde: "B", trastes: "4 4 6 4", dedos: "1 1 2 1", nota: "Solcej4", cejilla: "4: 4-1"}
    ],
    "menores": [
        {acorde: "Fm", trastes: "5 3 3 6", dedos: "2 1 1 3", nota: "Remcej3", cejilla: "3: 3-2"},
        {acorde: "Bm", trastes: "4 4 5 4", dedos: "1 1 2 1", nota: "Solmcej4", cejilla: "4: 4-1"}
    ]
});

// ---------- cejilla2 ----------
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("cejilla2", "laud", {
    "ejemplo": [
        {acorde: "A", trastes: "x x 3 2 0 0", dedos: "- - 2 1 - -", nota: "abierto"},
        {acorde: "A", trastes: "x x 3 5 5 4", dedos: "- - 1 3 4 2", nota: "forma de Sol"},
        {acorde: "A", trastes: "x 8 10 10 9 x", dedos: "- 1 3 4 2 -", nota: "forma de Re"}
    ]
});
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("cejilla2", "mandolina", {
    "ejemplo": [
        {acorde: "A", trastes: "2 2 4 0", dedos: "1 2 4 -", nota: "abierto"},
        {acorde: "A", trastes: "2 2 4 5", dedos: "1 1 2 3", nota: "Solcej2", cejilla: "2: 4-3"},
        {acorde: "A", trastes: "9 7 7 9", dedos: "2 1 1 3", nota: "Recej7", cejilla: "7: 3-2"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("cejilla2", "bouzuki", {
    "ejemplo": [
        {acorde: "A", trastes: "2 2 4 2", dedos: "1 1 3 1", nota: "abierto (o Solcej2)", cejilla: "2: 4-1"},
        {acorde: "A", trastes: "9 7 7 11", dedos: "2 1 1 4", nota: "Recej7", cejilla: "7: 3-2"}
    ]
});

// ---------- cejilla3 ----------
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("cejilla3", "laud", {
    "re": [
        {acorde: "Bb", trastes: "x x 4 3 1 1", dedos: "- - 3 2 1 1", nota: "Lacej1", cejilla: "1: 2-1"},
        {acorde: "B", trastes: "x x 5 4 2 2", dedos: "- - 3 2 1 1", nota: "Lacej2", cejilla: "2: 2-1"},
        {acorde: "Bbm", trastes: "x x 4 2 1 1", dedos: "- - 4 2 1 1", nota: "Lamcej1", cejilla: "1: 2-1"},
        {acorde: "Bm", trastes: "x x 5 3 2 2", dedos: "- - 4 2 1 1", nota: "Lamcej2", cejilla: "2: 2-1"}
    ]
});
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("cejilla3", "mandolina", {
    "re": [
        {acorde: "B", trastes: "4 4 6 2", dedos: "2 2 4 1", nota: "Lacej2"},
        {acorde: "C", trastes: "5 5 7 3", dedos: "2 2 4 1", nota: "Lacej3"},
        {acorde: "Bm", trastes: "4 4 5 2", dedos: "2 2 3 1", nota: "Lamcej2"},
        {acorde: "Cm", trastes: "5 5 6 3", dedos: "2 2 3 1", nota: "Lamcej3"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("cejilla3", "bouzuki", {
    "re": [
        {acorde: "D", trastes: "2 4 5 4", dedos: "1 2 4 3", nota: "Docej2"},
        {acorde: "E", trastes: "4 6 7 6", dedos: "1 2 4 3", nota: "Docej4"}
    ]
});

// ---------- cejilla4 ----------
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("cejilla4", "laud", {
    "solydo": [
        {acorde: "F", trastes: "x 4 3 1 1 3", dedos: "- 4 2 1 1 3", nota: "Micej1", cejilla: "1: 3-2"},
        {acorde: "F#", trastes: "x 5 4 2 2 4", dedos: "- 4 2 1 1 3", cejilla: "2: 3-2 # Micej2"},
        {acorde: "Fm", trastes: "x 4 2 1 1 3", dedos: "- 4 2 1 1 3", nota: "Mimcej1", cejilla: "1: 3-2"},
        {acorde: "F#m", trastes: "x 5 3 2 2 4", dedos: "- 4 2 1 1 3", cejilla: "2: 3-2 # Mimcej2"}
    ]
});
// Mando/bouzuki (Sol Re La Mi)
ponerCuerdas("cejilla4", "mandolina", {
    "solydo": [
        {acorde: "F", trastes: "2 3 3 1", dedos: "2 3 4 1", nota: "Micej1"},
        {acorde: "F#", trastes: "3 4 4 2", dedos: "2 3 4 1", nota: "Micej2"},
        {acorde: "Fm", trastes: "1 3 3 1", dedos: "1 2 3 1", nota: "Mimcej1", cejilla: "1: 4-1"},
        {acorde: "F#m", trastes: "2 4 4 2", dedos: "1 2 3 1", cejilla: "2: 4-1 # Mimcej2"}
    ]
});
// Bouzuki irlandés (Sol Re La Re)
ponerCuerdas("cejilla4", "bouzuki", {
    "solydo": [
        {acorde: "F", trastes: "2 3 3 3", dedos: "1 3 3 3", nota: "forma de Mi", cejilla: "3: 3-1"},
        {acorde: "F#", trastes: "3 4 4 4", dedos: "1 3 3 3", cejilla: "4: 3-1 # forma de Mi"},
        {acorde: "Fm", trastes: "1 3 3 3", dedos: "1 2 3 4", nota: "forma de Mim"},
        {acorde: "F#m", trastes: "2 4 4 4", dedos: "1 2 3 4", nota: "forma de Mim"}
    ]
});

// ---------- bajo ----------
// Laúd (Sol# Do# Fa# Si Mi La)
ponerCuerdas("bajo", "laud", {
    "inv2": [
        {acorde: "C/G", trastes: "x x 1 1 0 3", dedos: "- - 1 1 - 3", cejilla: "1: 4-3"},
        {acorde: "Dsus4/A", trastes: "x x 3 3 3 0", dedos: "- - 1 2 3 -"}
    ],
    "inv1": [
        {acorde: "D/F#", trastes: "x x 0 3 2 0", dedos: "- - - 2 1 -"},
        {acorde: "Dsus4/F#", trastes: "x x 0 3 3 0", dedos: "- - - 1 2 -"},
        {acorde: "E/G#", trastes: "0 3 2 0 0 2", dedos: "- 3 1 - - 2"},
        {acorde: "G/B", trastes: "x x 5 0 3 5", dedos: "- - 3 - 1 2"},
        {acorde: "A/C#", trastes: "x 0 3 2 0 0", dedos: "- - 2 1 - -"},
        {acorde: "Dm/F", trastes: "x 4 3 3 1 0", dedos: "- 4 3 3 1 -"},
        {acorde: "Em/G", trastes: "x x 1 0 0 2", dedos: "- - 1 - - 2"},
        {acorde: "Gm/Bb", trastes: "x x 4 3 3 5", dedos: "- - 2 1 1 3", cejilla: "3: 3-2"},
        {acorde: "Am/C", trastes: "4 3 3 1 0 0", dedos: "4 3 3 1 - -"}
    ],
    "inv3": [
        {acorde: "C/B", trastes: "3 3 1 0 0 3", dedos: "3 2 1 - - 4", nota: "Domaj7/Si"},
        {acorde: "C/Bb", trastes: "2 3 1 1 0 1", dedos: "3 4 1 1 - 2", nota: "Do7/Sib", cejilla: "1: 4-3"},
        {acorde: "D/C#", trastes: "x 0 0 3 2 0", dedos: "- - - 2 1 -", nota: "Remaj7/Do"},
        {acorde: "D/C", trastes: "4 5 0 3 5 0", dedos: "2 3 - 1 4 -", nota: "Re7/Do"},
        {acorde: "G/F#", trastes: "x x 0 0 3 2", dedos: "- - - - 2 1", nota: "Solmaj7/Fa"},
        {acorde: "G/F", trastes: "x 4 5 0 3 5", dedos: "- 2 3 - 1 4", nota: "Sol7/Fa"},
        {acorde: "A/G#", trastes: "0 0 2 2 0 0", dedos: "- - 1 2 - -", nota: "Lamaj7/Sol"},
        {acorde: "A/G", trastes: "x x 1 2 0 0", dedos: "- - 1 2 - -", nota: "La7/Sol"},
        {acorde: "Dm/C", trastes: "4 1 3 1 1 0", dedos: "4 1 3 1 1 -", nota: "Rem7/Do", cejilla: "1: 5-2"},
        {acorde: "Am/G", trastes: "x x 1 1 0 0", dedos: "- - 1 2 - -", nota: "Lam7/Sol"}
    ],
    "alterado": [
        {acorde: "D/B", trastes: "3 1 0 0 2 0", dedos: "3 1 - - 2 -", nota: "Sim7"},
        {acorde: "Dm/B", trastes: "3 1 3 0 1 0", dedos: "4 1 3 - 2 -", nota: "Siø"}
    ]
});
