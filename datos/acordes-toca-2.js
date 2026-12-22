/* =====================================================
   acordes-toca-2.js
   Acordes de la segunda mitad de «Guitarra Rítmica I» (v1.2):
   power chords, sus y add, dominantes suspendidos, abiertos II,
   acordes con bajo, cejillas III y IV y séptima mayor.
   Se añaden a JUEGOS_ACORDES (datos/acordes-toca.js, que va antes).
   Guitarra: las posiciones del Word. Guitarlele: las mismas posturas,
   con sus notas reales. Ukelele: posiciones propias, donde tiene sentido.
   Cada entrada: { acorde, trastes, dedos, nota?, cejilla?, foto?, titulo?, tituloEn? }
   ===================================================== */
Object.assign(JUEGOS_ACORDES, {
 "power1": {
  "guitarra": {
   "quintas": [
    {
     "acorde": "A5",
     "trastes": "5 7 x x x x",
     "dedos": "1 3 - - - -",
     "nota": "(6ª, dos dedos)",
     "foto": "pc-a5.jpg"
    },
    {
     "acorde": "A5",
     "trastes": "5 7 7 x x x",
     "dedos": "1 3 4 - - -",
     "nota": "(6ª, tres dedos)",
     "foto": "pc-a5-2.jpg"
    },
    {
     "acorde": "D5",
     "trastes": "x 5 7 x x x",
     "dedos": "- 1 3 - - -",
     "nota": "(5ª, dos dedos)",
     "foto": "pc-d5.jpg"
    },
    {
     "acorde": "D5",
     "trastes": "x 5 7 7 x x",
     "dedos": "- 1 3 4 - -",
     "nota": "(5ª, tres dedos)",
     "foto": "pc-d5-2.jpg"
    }
   ]
  },
  "guitarlele": {
   "quintas": [
    {
     "acorde": "D5",
     "trastes": "5 7 x x x x",
     "dedos": "1 3 - - - -",
     "nota": "(6ª, dos dedos)",
     "foto": "pc-a5.jpg"
    },
    {
     "acorde": "D5",
     "trastes": "5 7 7 x x x",
     "dedos": "1 3 4 - - -",
     "nota": "(6ª, tres dedos)",
     "foto": "pc-a5-2.jpg"
    },
    {
     "acorde": "G5",
     "trastes": "x 5 7 x x x",
     "dedos": "- 1 3 - - -",
     "nota": "(5ª, dos dedos)",
     "foto": "pc-d5.jpg"
    },
    {
     "acorde": "G5",
     "trastes": "x 5 7 7 x x",
     "dedos": "- 1 3 4 - -",
     "nota": "(5ª, tres dedos)",
     "foto": "pc-d5-2.jpg"
    }
   ]
  },
  "ukelele": {
   "quintas": []
  }
 },
 "sus": {
  "guitarra": {
   "sus2": [
    {
     "acorde": "Csus2",
     "trastes": "x 3 0 0 1 3",
     "dedos": "- 3 - - 1 4",
     "nota": "(1)",
     "foto": "sus-csus2-1.jpg"
    },
    {
     "acorde": "Csus2",
     "trastes": "x 3 0 0 3 3",
     "dedos": "- 1 - - 3 4",
     "nota": "(2)",
     "foto": "sus-csus2-2.jpg"
    },
    {
     "acorde": "Cadd9",
     "trastes": "x 3 2 0 3 0",
     "dedos": "- 1 2 - 3 -",
     "nota": "(1)",
     "foto": "sus-cadd9-1.jpg"
    },
    {
     "acorde": "Cadd9",
     "trastes": "x 3 2 0 3 3",
     "dedos": "- 1 2 - 3 4",
     "nota": "(2)",
     "foto": "sus-cadd9-2.jpg"
    },
    {
     "acorde": "Dsus2",
     "trastes": "x x 0 2 3 0",
     "dedos": "- - - 1 3 -",
     "foto": "sus-dsus2.jpg"
    },
    {
     "acorde": "Dadd9",
     "trastes": "x x 0 2 5 2",
     "dedos": "- - - 1 4 2"
    },
    {
     "acorde": "Esus2",
     "trastes": "0 2 4 4 0 0",
     "dedos": "- 1 3 4 - -",
     "foto": "sus-esus2.jpg"
    },
    {
     "acorde": "Eadd9",
     "trastes": "0 2 4 1 0 0",
     "dedos": "- 2 4 1 - -",
     "foto": "sus-eadd9.jpg"
    },
    {
     "acorde": "Emadd9",
     "trastes": "0 2 4 0 0 0",
     "dedos": "- 1 3 - - -",
     "foto": "sus-emadd9.jpg"
    },
    {
     "acorde": "Fadd9",
     "trastes": "x x 3 2 1 3",
     "dedos": "- - 3 2 1 4",
     "foto": "sus-fadd9.jpg"
    },
    {
     "acorde": "Gsus2",
     "trastes": "3 0 0 0 3 3",
     "dedos": "1 - - - 3 4",
     "nota": "(1)",
     "foto": "sus-gsus2-1.jpg"
    },
    {
     "acorde": "Gsus2",
     "trastes": "3 0 0 2 3 3",
     "dedos": "1 - - 2 3 4",
     "nota": "(2)",
     "foto": "sus-gsus2-2.jpg"
    },
    {
     "acorde": "Gadd9",
     "trastes": "3 0 0 0 0 3",
     "dedos": "1 - - - - 4",
     "nota": "(1)",
     "foto": "sus-gadd9-1.jpg"
    },
    {
     "acorde": "Gadd9",
     "trastes": "3 0 0 2 0 3",
     "dedos": "1 - - 2 - 4",
     "nota": "(2)",
     "foto": "sus-gadd9-2.jpg"
    },
    {
     "acorde": "Asus2",
     "trastes": "x 0 2 2 0 0",
     "dedos": "- - 1 2 - -",
     "foto": "sus-asus2.jpg"
    },
    {
     "acorde": "Aadd9",
     "trastes": "x 0 2 4 2 0",
     "dedos": "- - 1 4 2 -",
     "foto": "sus-aadd9.jpg"
    },
    {
     "acorde": "Amadd9",
     "trastes": "x 0 2 4 1 0",
     "dedos": "- - 1 4 2 -"
    }
   ],
   "sus4": [
    {
     "acorde": "Cadd11",
     "trastes": "x 3 3 0 1 0",
     "dedos": "- 3 4 - 1 -",
     "foto": "sus-cadd11.jpg"
    },
    {
     "acorde": "Csus4",
     "trastes": "x 3 3 0 1 3",
     "dedos": "- 2 3 - 1 4",
     "foto": "sus-csus4.jpg"
    },
    {
     "acorde": "Dsus4",
     "trastes": "x x 0 2 3 3",
     "dedos": "- - - 1 3 4",
     "foto": "sus-dsus4.jpg"
    },
    {
     "acorde": "Esus4",
     "trastes": "0 2 2 2 0 0",
     "dedos": "- 2 3 4 - -",
     "foto": "sus-esus4.jpg"
    },
    {
     "acorde": "Gsus4",
     "trastes": "3 2 0 0 1 3",
     "dedos": "2 3 - - 1 4",
     "nota": "(1)",
     "foto": "sus-gsus4-1.jpg"
    },
    {
     "acorde": "Gsus4",
     "trastes": "3 3 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "nota": "(2)",
     "foto": "sus-gsus4-2.jpg"
    },
    {
     "acorde": "Gsus4",
     "trastes": "3 3 0 0 1 3",
     "dedos": "2 3 - - 1 4",
     "nota": "(3)",
     "foto": "sus-gsus4-3.jpg"
    },
    {
     "acorde": "Asus4",
     "trastes": "x 0 2 2 3 0",
     "dedos": "- - 1 2 3 -",
     "foto": "sus-asus4.jpg"
    }
   ]
  },
  "guitarlele": {
   "sus2": [
    {
     "acorde": "Fsus2",
     "trastes": "x 3 0 0 1 3",
     "dedos": "- 3 - - 1 4",
     "nota": "(1)",
     "foto": "sus-csus2-1.jpg"
    },
    {
     "acorde": "Fsus2",
     "trastes": "x 3 0 0 3 3",
     "dedos": "- 1 - - 3 4",
     "nota": "(2)",
     "foto": "sus-csus2-2.jpg"
    },
    {
     "acorde": "Fadd9",
     "trastes": "x 3 2 0 3 0",
     "dedos": "- 1 2 - 3 -",
     "nota": "(1)",
     "foto": "sus-cadd9-1.jpg"
    },
    {
     "acorde": "Fadd9",
     "trastes": "x 3 2 0 3 3",
     "dedos": "- 1 2 - 3 4",
     "nota": "(2)",
     "foto": "sus-cadd9-2.jpg"
    },
    {
     "acorde": "Gsus2",
     "trastes": "x x 0 2 3 0",
     "dedos": "- - - 1 3 -",
     "foto": "sus-dsus2.jpg"
    },
    {
     "acorde": "Gadd9",
     "trastes": "x x 0 2 5 2",
     "dedos": "- - - 1 4 2"
    },
    {
     "acorde": "Asus2",
     "trastes": "0 2 4 4 0 0",
     "dedos": "- 1 3 4 - -",
     "foto": "sus-esus2.jpg"
    },
    {
     "acorde": "Aadd9",
     "trastes": "0 2 4 1 0 0",
     "dedos": "- 2 4 1 - -",
     "foto": "sus-eadd9.jpg"
    },
    {
     "acorde": "Amadd9",
     "trastes": "0 2 4 0 0 0",
     "dedos": "- 1 3 - - -",
     "foto": "sus-emadd9.jpg"
    },
    {
     "acorde": "Bbadd9",
     "trastes": "x x 3 2 1 3",
     "dedos": "- - 3 2 1 4",
     "foto": "sus-fadd9.jpg"
    },
    {
     "acorde": "Csus2",
     "trastes": "3 0 0 0 3 3",
     "dedos": "1 - - - 3 4",
     "nota": "(1)",
     "foto": "sus-gsus2-1.jpg"
    },
    {
     "acorde": "Csus2",
     "trastes": "3 0 0 2 3 3",
     "dedos": "1 - - 2 3 4",
     "nota": "(2)",
     "foto": "sus-gsus2-2.jpg"
    },
    {
     "acorde": "Cadd9",
     "trastes": "3 0 0 0 0 3",
     "dedos": "1 - - - - 4",
     "nota": "(1)",
     "foto": "sus-gadd9-1.jpg"
    },
    {
     "acorde": "Cadd9",
     "trastes": "3 0 0 2 0 3",
     "dedos": "1 - - 2 - 4",
     "nota": "(2)",
     "foto": "sus-gadd9-2.jpg"
    },
    {
     "acorde": "Dsus2",
     "trastes": "x 0 2 2 0 0",
     "dedos": "- - 1 2 - -",
     "foto": "sus-asus2.jpg"
    },
    {
     "acorde": "Dadd9",
     "trastes": "x 0 2 4 2 0",
     "dedos": "- - 1 4 2 -",
     "foto": "sus-aadd9.jpg"
    },
    {
     "acorde": "Dmadd9",
     "trastes": "x 0 2 4 1 0",
     "dedos": "- - 1 4 2 -"
    }
   ],
   "sus4": [
    {
     "acorde": "Fadd11",
     "trastes": "x 3 3 0 1 0",
     "dedos": "- 3 4 - 1 -",
     "foto": "sus-cadd11.jpg"
    },
    {
     "acorde": "Fsus4",
     "trastes": "x 3 3 0 1 3",
     "dedos": "- 2 3 - 1 4",
     "foto": "sus-csus4.jpg"
    },
    {
     "acorde": "Gsus4",
     "trastes": "x x 0 2 3 3",
     "dedos": "- - - 1 3 4",
     "foto": "sus-dsus4.jpg"
    },
    {
     "acorde": "Asus4",
     "trastes": "0 2 2 2 0 0",
     "dedos": "- 2 3 4 - -",
     "foto": "sus-esus4.jpg"
    },
    {
     "acorde": "Csus4",
     "trastes": "3 2 0 0 1 3",
     "dedos": "2 3 - - 1 4",
     "nota": "(1)",
     "foto": "sus-gsus4-1.jpg"
    },
    {
     "acorde": "Csus4",
     "trastes": "3 3 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "nota": "(2)",
     "foto": "sus-gsus4-2.jpg"
    },
    {
     "acorde": "Csus4",
     "trastes": "3 3 0 0 1 3",
     "dedos": "2 3 - - 1 4",
     "nota": "(3)",
     "foto": "sus-gsus4-3.jpg"
    },
    {
     "acorde": "Dsus4",
     "trastes": "x 0 2 2 3 0",
     "dedos": "- - 1 2 3 -",
     "foto": "sus-asus4.jpg"
    }
   ]
  },
  "ukelele": {
   "sus2": [
    {
     "acorde": "Csus2",
     "trastes": "0 2 3 3",
     "dedos": "- 1 2 3"
    },
    {
     "acorde": "Cadd9",
     "trastes": "0 2 0 3",
     "dedos": "- 1 - 3"
    },
    {
     "acorde": "Dsus2",
     "trastes": "2 2 0 0",
     "dedos": "1 2 - -"
    },
    {
     "acorde": "Esus2",
     "trastes": "4 4 2 2",
     "dedos": "3 4 1 2"
    },
    {
     "acorde": "Emadd9",
     "trastes": "0 4 2 2",
     "dedos": "- 3 1 2"
    },
    {
     "acorde": "Fadd9",
     "trastes": "0 0 1 0",
     "dedos": "- - 1 -"
    },
    {
     "acorde": "Gsus2",
     "trastes": "0 2 3 0",
     "dedos": "- 1 2 -"
    },
    {
     "acorde": "Gadd9",
     "trastes": "2 2 3 2",
     "dedos": "1 1 2 1"
    },
    {
     "acorde": "Asus2",
     "trastes": "2 4 5 2",
     "dedos": "1 3 4 1"
    },
    {
     "acorde": "Aadd9",
     "trastes": "2 1 0 2",
     "dedos": "2 1 - 3"
    },
    {
     "acorde": "Amadd9",
     "trastes": "2 0 0 2",
     "dedos": "1 - - 2"
    }
   ],
   "sus4": [
    {
     "acorde": "Csus4",
     "trastes": "0 0 1 3",
     "dedos": "- - 1 3"
    },
    {
     "acorde": "Dsus4",
     "trastes": "0 2 3 0",
     "dedos": "- 1 2 -"
    },
    {
     "acorde": "Esus4",
     "trastes": "4 4 0 0",
     "dedos": "1 2 - -"
    },
    {
     "acorde": "Gsus4",
     "trastes": "0 2 3 3",
     "dedos": "- 1 2 3"
    },
    {
     "acorde": "Asus4",
     "trastes": "2 2 0 0",
     "dedos": "1 2 - -"
    }
   ]
  }
 },
 "domsus": {
  "guitarra": {
   "7sus4": [
    {
     "acorde": "C7sus4",
     "trastes": "x 3 3 3 1 0",
     "dedos": "- 2 3 4 1 -",
     "foto": "dsus-c7sus4.jpg"
    },
    {
     "acorde": "D7sus4",
     "trastes": "x x 0 2 1 3",
     "dedos": "- - - 2 1 3",
     "foto": "dsus-d7sus4.jpg"
    },
    {
     "acorde": "E7sus4",
     "trastes": "0 2 2 2 3 0",
     "dedos": "- 1 2 3 4 -",
     "nota": "(1)",
     "foto": "dsus-e7sus4-1.jpg"
    },
    {
     "acorde": "E7sus4",
     "trastes": "0 2 0 2 0 0",
     "dedos": "- 2 - 3 - -",
     "nota": "(2)",
     "foto": "dsus-e7sus4-2.jpg"
    },
    {
     "acorde": "E7sus4",
     "trastes": "0 2 0 2 3 0",
     "dedos": "- 1 - 2 3 -",
     "nota": "(3)",
     "foto": "dsus-e7sus4-3.jpg"
    },
    {
     "acorde": "G7sus4",
     "trastes": "3 3 3 0 0 3",
     "dedos": "1 2 3 - - 4",
     "nota": "(1)"
    },
    {
     "acorde": "G7sus4",
     "trastes": "3 3 0 0 0 1",
     "dedos": "3 4 - - - 1",
     "nota": "(2)"
    },
    {
     "acorde": "A7sus4",
     "trastes": "x 0 2 0 3 0",
     "dedos": "- - 1 - 3 -",
     "nota": "(1)",
     "foto": "dsus-a7sus4-1.jpg"
    },
    {
     "acorde": "A7sus4",
     "trastes": "x 0 2 2 3 3",
     "dedos": "- - 1 2 3 4",
     "nota": "(2)",
     "foto": "dsus-a7sus4-2.jpg"
    },
    {
     "acorde": "A7sus4",
     "trastes": "x 0 2 0 3 3",
     "dedos": "- - 1 - 3 4",
     "nota": "(3)",
     "foto": "dsus-a7sus4-3.jpg"
    },
    {
     "acorde": "B7sus4",
     "trastes": "x 2 2 2 0 2",
     "dedos": "- 2 1 3 - 4",
     "foto": "dsus-b7sus4.jpg"
    }
   ],
   "7sus2": [
    {
     "acorde": "C7sus2",
     "trastes": "x 3 0 3 3 3",
     "dedos": "- 1 - 2 3 4"
    },
    {
     "acorde": "D7sus2",
     "trastes": "x x 0 2 1 0",
     "dedos": "- - - 2 1 -"
    },
    {
     "acorde": "E7sus2",
     "trastes": "0 2 4 1 3 0",
     "dedos": "- 2 4 1 3 -",
     "nota": "(1)"
    },
    {
     "acorde": "G7sus2",
     "trastes": "3 0 3 0 3 3",
     "dedos": "1 - 2 - 3 4",
     "nota": "(1)"
    },
    {
     "acorde": "G7sus2",
     "trastes": "3 0 0 0 3 1",
     "dedos": "3 - - - 4 1",
     "nota": "(2)"
    },
    {
     "acorde": "A7sus2",
     "trastes": "0 0 2 0 0 0",
     "dedos": "- - 2 - - -",
     "nota": "(1)"
    },
    {
     "acorde": "A7sus2",
     "trastes": "0 0 2 2 0 3",
     "dedos": "- - 1 2 - 4",
     "nota": "(2)"
    }
   ]
  },
  "guitarlele": {
   "7sus4": [
    {
     "acorde": "F7sus4",
     "trastes": "x 3 3 3 1 0",
     "dedos": "- 2 3 4 1 -",
     "foto": "dsus-c7sus4.jpg"
    },
    {
     "acorde": "G7sus4",
     "trastes": "x x 0 2 1 3",
     "dedos": "- - - 2 1 3",
     "foto": "dsus-d7sus4.jpg"
    },
    {
     "acorde": "A7sus4",
     "trastes": "0 2 2 2 3 0",
     "dedos": "- 1 2 3 4 -",
     "nota": "(1)",
     "foto": "dsus-e7sus4-1.jpg"
    },
    {
     "acorde": "A7sus4",
     "trastes": "0 2 0 2 0 0",
     "dedos": "- 2 - 3 - -",
     "nota": "(2)",
     "foto": "dsus-e7sus4-2.jpg"
    },
    {
     "acorde": "A7sus4",
     "trastes": "0 2 0 2 3 0",
     "dedos": "- 1 - 2 3 -",
     "nota": "(3)",
     "foto": "dsus-e7sus4-3.jpg"
    },
    {
     "acorde": "C7sus4",
     "trastes": "3 3 3 0 0 3",
     "dedos": "1 2 3 - - 4",
     "nota": "(1)"
    },
    {
     "acorde": "C7sus4",
     "trastes": "3 3 0 0 0 1",
     "dedos": "3 4 - - - 1",
     "nota": "(2)"
    },
    {
     "acorde": "D7sus4",
     "trastes": "x 0 2 0 3 0",
     "dedos": "- - 1 - 3 -",
     "nota": "(1)",
     "foto": "dsus-a7sus4-1.jpg"
    },
    {
     "acorde": "D7sus4",
     "trastes": "x 0 2 2 3 3",
     "dedos": "- - 1 2 3 4",
     "nota": "(2)",
     "foto": "dsus-a7sus4-2.jpg"
    },
    {
     "acorde": "D7sus4",
     "trastes": "x 0 2 0 3 3",
     "dedos": "- - 1 - 3 4",
     "nota": "(3)",
     "foto": "dsus-a7sus4-3.jpg"
    },
    {
     "acorde": "E7sus4",
     "trastes": "x 2 2 2 0 2",
     "dedos": "- 2 1 3 - 4",
     "foto": "dsus-b7sus4.jpg"
    }
   ],
   "7sus2": [
    {
     "acorde": "F7sus2",
     "trastes": "x 3 0 3 3 3",
     "dedos": "- 1 - 2 3 4"
    },
    {
     "acorde": "G7sus2",
     "trastes": "x x 0 2 1 0",
     "dedos": "- - - 2 1 -"
    },
    {
     "acorde": "A7sus2",
     "trastes": "0 2 4 1 3 0",
     "dedos": "- 2 4 1 3 -",
     "nota": "(1)"
    },
    {
     "acorde": "C7sus2",
     "trastes": "3 0 3 0 3 3",
     "dedos": "1 - 2 - 3 4",
     "nota": "(1)"
    },
    {
     "acorde": "C7sus2",
     "trastes": "3 0 0 0 3 1",
     "dedos": "3 - - - 4 1",
     "nota": "(2)"
    },
    {
     "acorde": "D7sus2",
     "trastes": "0 0 2 0 0 0",
     "dedos": "- - 2 - - -",
     "nota": "(1)"
    },
    {
     "acorde": "D7sus2",
     "trastes": "0 0 2 2 0 3",
     "dedos": "- - 1 2 - 4",
     "nota": "(2)"
    }
   ]
  },
  "ukelele": {
   "7sus4": [
    {
     "acorde": "C7sus4",
     "trastes": "0 0 1 1",
     "dedos": "- - 1 1"
    },
    {
     "acorde": "D7sus4",
     "trastes": "2 2 3 3",
     "dedos": "1 1 2 2"
    },
    {
     "acorde": "E7sus4",
     "trastes": "2 2 0 2",
     "dedos": "1 2 - 3"
    },
    {
     "acorde": "G7sus4",
     "trastes": "0 2 1 3",
     "dedos": "- 2 1 4"
    },
    {
     "acorde": "A7sus4",
     "trastes": "0 2 0 0",
     "dedos": "- 2 - -"
    },
    {
     "acorde": "B7sus4",
     "trastes": "2 4 2 2",
     "dedos": "1 3 1 1"
    }
   ],
   "7sus2": []
  }
 },
 "abiertos2": {
  "guitarra": {
   "alternativas": [
    {
     "acorde": "C",
     "trastes": "x 3 2 0 1 3",
     "dedos": "- 3 2 - 1 4",
     "foto": "alt-c.jpg"
    },
    {
     "acorde": "C#7",
     "trastes": "x 4 3 4 0 4",
     "dedos": "- 2 1 3 - 4",
     "foto": "alt-cs7.jpg"
    },
    {
     "acorde": "C#m7",
     "trastes": "0 4 2 4 0 4",
     "dedos": "- 2 1 3 - 4",
     "nota": "(1)"
    },
    {
     "acorde": "C#m7",
     "trastes": "x 4 2 4 2 4",
     "dedos": "- 2 1 3 1 4",
     "nota": "(2)",
     "cejilla": "2: 4-2",
     "foto": "alt-csm7-1.jpg"
    },
    {
     "acorde": "Dsus4",
     "trastes": "x 5 4 0 3 5",
     "dedos": "- 3 2 - 1 4",
     "foto": "alt-dsus4.jpg"
    },
    {
     "acorde": "Em",
     "trastes": "0 2 2 0 0 3",
     "dedos": "- 1 2 - - 4",
     "foto": "alt-em.jpg"
    },
    {
     "acorde": "Em7",
     "trastes": "0 2 2 0 3 3",
     "dedos": "- 1 2 - 3 4",
     "foto": "alt-em7.jpg"
    },
    {
     "acorde": "G7",
     "trastes": "3 2 3 0 0 3",
     "dedos": "2 1 3 - - 4",
     "nota": "(1)",
     "foto": "alt-g7-1.jpg"
    },
    {
     "acorde": "G7",
     "trastes": "3 2 3 0 0 1",
     "dedos": "3 2 4 - - 1",
     "nota": "(2)",
     "foto": "alt-g7-2.jpg"
    },
    {
     "acorde": "Gm",
     "trastes": "3 1 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "foto": "alt-gm.jpg"
    },
    {
     "acorde": "A",
     "trastes": "x 0 2 2 2 0",
     "dedos": "- - 1 1 1 -",
     "cejilla": "2: 4-2",
     "foto": "alt-a.jpg"
    },
    {
     "acorde": "B",
     "trastes": "x 2 4 4 4 2",
     "dedos": "- 1 3 3 3 1",
     "cejilla": "2: 5-1",
     "foto": "alt-b.jpg"
    }
   ]
  },
  "guitarlele": {
   "alternativas": [
    {
     "acorde": "F",
     "trastes": "x 3 2 0 1 3",
     "dedos": "- 3 2 - 1 4",
     "foto": "alt-c.jpg"
    },
    {
     "acorde": "F#7",
     "trastes": "x 4 3 4 0 4",
     "dedos": "- 2 1 3 - 4",
     "foto": "alt-cs7.jpg"
    },
    {
     "acorde": "F#m7",
     "trastes": "0 4 2 4 0 4",
     "dedos": "- 2 1 3 - 4",
     "nota": "(1)"
    },
    {
     "acorde": "F#m7",
     "trastes": "x 4 2 4 2 4",
     "dedos": "- 2 1 3 1 4",
     "nota": "(2)",
     "cejilla": "2: 4-2",
     "foto": "alt-csm7-1.jpg"
    },
    {
     "acorde": "Gsus4",
     "trastes": "x 5 4 0 3 5",
     "dedos": "- 3 2 - 1 4",
     "foto": "alt-dsus4.jpg"
    },
    {
     "acorde": "Am",
     "trastes": "0 2 2 0 0 3",
     "dedos": "- 1 2 - - 4",
     "foto": "alt-em.jpg"
    },
    {
     "acorde": "Am7",
     "trastes": "0 2 2 0 3 3",
     "dedos": "- 1 2 - 3 4",
     "foto": "alt-em7.jpg"
    },
    {
     "acorde": "C7",
     "trastes": "3 2 3 0 0 3",
     "dedos": "2 1 3 - - 4",
     "nota": "(1)",
     "foto": "alt-g7-1.jpg"
    },
    {
     "acorde": "C7",
     "trastes": "3 2 3 0 0 1",
     "dedos": "3 2 4 - - 1",
     "nota": "(2)",
     "foto": "alt-g7-2.jpg"
    },
    {
     "acorde": "Cm",
     "trastes": "3 1 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "foto": "alt-gm.jpg"
    },
    {
     "acorde": "D",
     "trastes": "x 0 2 2 2 0",
     "dedos": "- - 1 1 1 -",
     "cejilla": "2: 4-2",
     "foto": "alt-a.jpg"
    },
    {
     "acorde": "E",
     "trastes": "x 2 4 4 4 2",
     "dedos": "- 1 3 3 3 1",
     "cejilla": "2: 5-1",
     "foto": "alt-b.jpg"
    }
   ]
  },
  "ukelele": {
   "alternativas": []
  }
 },
 "bajo": {
  "guitarra": {
   "inv2": [
    {
     "acorde": "C/G",
     "trastes": "3 3 2 0 1 0",
     "dedos": "3 4 2 - 1 -",
     "foto": "inv-c-g.jpg"
    },
    {
     "acorde": "Dsus4/A",
     "trastes": "5 5 4 0 3 x",
     "dedos": "3 4 2 - 1 -",
     "foto": "inv-dsus4-a.jpg"
    }
   ],
   "inv1": [
    {
     "acorde": "D/F#",
     "trastes": "2 0 0 2 3 x",
     "dedos": "1 - - 2 3 -",
     "nota": "(1)",
     "foto": "inv-d-fs-1.jpg"
    },
    {
     "acorde": "D/F#",
     "trastes": "x x 4 2 3 2",
     "dedos": "- - 4 1 3 2",
     "nota": "(2)",
     "foto": "inv-d-fs-2.jpg"
    },
    {
     "acorde": "Dsus4/F#",
     "trastes": "2 0 0 0 3 3",
     "dedos": "1 - - - 3 4",
     "foto": "inv-dsus4-fs.jpg"
    },
    {
     "acorde": "E/G#",
     "trastes": "4 2 2 1 0 0",
     "dedos": "4 2 3 1 - -",
     "foto": "inv-e-gs.jpg"
    },
    {
     "acorde": "G/B",
     "trastes": "x 2 0 0 3 3",
     "dedos": "- 1 - - 3 4",
     "foto": "inv-g-b.jpg"
    },
    {
     "acorde": "A/C#",
     "trastes": "x 4 2 2 2 0",
     "dedos": "- 3 1 1 1 -",
     "cejilla": "2: 4-2",
     "foto": "inv-a-cs.jpg"
    },
    {
     "acorde": "Dm/F",
     "trastes": "1 0 0 2 3 x",
     "dedos": "1 - - 2 3 -",
     "foto": "inv-dm-f.jpg"
    },
    {
     "acorde": "Em/G",
     "trastes": "3 2 2 0 0 0",
     "dedos": "4 2 3 - - -",
     "foto": "inv-em-g.jpg"
    },
    {
     "acorde": "Gm/Bb",
     "trastes": "x 1 0 0 3 3",
     "dedos": "- 1 - - 3 4",
     "foto": "inv-gm-bb.jpg"
    },
    {
     "acorde": "Am/C",
     "trastes": "x 3 2 2 1 0",
     "dedos": "- 4 2 3 1 -",
     "foto": "inv-am-c.jpg"
    }
   ],
   "inv3": [
    {
     "acorde": "C/B",
     "trastes": "x 2 2 0 1 0",
     "dedos": "- 2 3 - 1 -",
     "nota": "(Domaj7/Si)",
     "foto": "inv-c-b.jpg"
    },
    {
     "acorde": "C/Bb",
     "trastes": "x 1 2 0 1 0",
     "dedos": "- 2 3 - 1 -",
     "nota": "(Do7/Sib)",
     "foto": "inv-c-bb.jpg"
    },
    {
     "acorde": "D/C#",
     "trastes": "x 4 0 2 3 2",
     "dedos": "- 4 - 1 3 2",
     "nota": "(Remaj7/Do#)",
     "foto": "inv-d-cs.jpg"
    },
    {
     "acorde": "D/C",
     "trastes": "x 3 0 2 3 2",
     "dedos": "- 3 - 1 4 2",
     "nota": "(Re7/Do)",
     "foto": "inv-d-c.jpg"
    },
    {
     "acorde": "G/F#",
     "trastes": "2 2 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "nota": "(Solmaj7/Fa#)",
     "foto": "inv-g-fs.jpg"
    },
    {
     "acorde": "G/F",
     "trastes": "1 2 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "nota": "(Sol7/Fa)",
     "foto": "inv-g-f.jpg"
    },
    {
     "acorde": "A/G#",
     "trastes": "4 0 2 2 2 0",
     "dedos": "3 - 1 1 1 -",
     "nota": "(Lamaj7/Sol#)",
     "cejilla": "2: 4-2",
     "foto": "inv-a-gs.jpg"
    },
    {
     "acorde": "A/G",
     "trastes": "3 0 2 2 2 0",
     "dedos": "3 - 1 1 1 -",
     "nota": "(La7/Sol)",
     "cejilla": "2: 4-2",
     "foto": "inv-a-g.jpg"
    },
    {
     "acorde": "Dm/C",
     "trastes": "x 3 0 2 3 1",
     "dedos": "- 3 - 2 4 1",
     "nota": "(Rem7/Do)",
     "foto": "inv-dm-c.jpg"
    },
    {
     "acorde": "Am/G",
     "trastes": "3 0 2 2 1 0",
     "dedos": "4 - 2 3 1 -",
     "nota": "(Lam7/Sol)",
     "foto": "inv-am-g.jpg"
    }
   ],
   "alterado": [
    {
     "acorde": "D/B",
     "trastes": "x 2 0 2 3 2",
     "dedos": "- 1 - 2 4 3",
     "nota": "(Sim7)",
     "foto": "inv-d-b.jpg"
    },
    {
     "acorde": "Dm/B",
     "trastes": "x 2 0 2 3 1",
     "dedos": "- 2 - 3 4 1",
     "nota": "(Siø)",
     "foto": "inv-dm-b.jpg"
    }
   ]
  },
  "guitarlele": {
   "inv2": [
    {
     "acorde": "F/C",
     "trastes": "3 3 2 0 1 0",
     "dedos": "3 4 2 - 1 -",
     "foto": "inv-c-g.jpg"
    },
    {
     "acorde": "Gsus4/D",
     "trastes": "5 5 4 0 3 x",
     "dedos": "3 4 2 - 1 -",
     "foto": "inv-dsus4-a.jpg"
    }
   ],
   "inv1": [
    {
     "acorde": "G/B",
     "trastes": "2 0 0 2 3 x",
     "dedos": "1 - - 2 3 -",
     "nota": "(1)",
     "foto": "inv-d-fs-1.jpg"
    },
    {
     "acorde": "G/B",
     "trastes": "x x 4 2 3 2",
     "dedos": "- - 4 1 3 2",
     "nota": "(2)",
     "foto": "inv-d-fs-2.jpg"
    },
    {
     "acorde": "Gsus4/B",
     "trastes": "2 0 0 0 3 3",
     "dedos": "1 - - - 3 4",
     "foto": "inv-dsus4-fs.jpg"
    },
    {
     "acorde": "A/C#",
     "trastes": "4 2 2 1 0 0",
     "dedos": "4 2 3 1 - -",
     "foto": "inv-e-gs.jpg"
    },
    {
     "acorde": "C/E",
     "trastes": "x 2 0 0 3 3",
     "dedos": "- 1 - - 3 4",
     "foto": "inv-g-b.jpg"
    },
    {
     "acorde": "D/F#",
     "trastes": "x 4 2 2 2 0",
     "dedos": "- 3 1 1 1 -",
     "cejilla": "2: 4-2",
     "foto": "inv-a-cs.jpg"
    },
    {
     "acorde": "Gm/Bb",
     "trastes": "1 0 0 2 3 x",
     "dedos": "1 - - 2 3 -",
     "foto": "inv-dm-f.jpg"
    },
    {
     "acorde": "Am/C",
     "trastes": "3 2 2 0 0 0",
     "dedos": "4 2 3 - - -",
     "foto": "inv-em-g.jpg"
    },
    {
     "acorde": "Cm/Eb",
     "trastes": "x 1 0 0 3 3",
     "dedos": "- 1 - - 3 4",
     "foto": "inv-gm-bb.jpg"
    },
    {
     "acorde": "Dm/F",
     "trastes": "x 3 2 2 1 0",
     "dedos": "- 4 2 3 1 -",
     "foto": "inv-am-c.jpg"
    }
   ],
   "inv3": [
    {
     "acorde": "F/E",
     "trastes": "x 2 2 0 1 0",
     "dedos": "- 2 3 - 1 -",
     "nota": "(Famaj7/Mi)",
     "foto": "inv-c-b.jpg"
    },
    {
     "acorde": "F/Eb",
     "trastes": "x 1 2 0 1 0",
     "dedos": "- 2 3 - 1 -",
     "nota": "(Fa7/Mib)",
     "foto": "inv-c-bb.jpg"
    },
    {
     "acorde": "G/F#",
     "trastes": "x 4 0 2 3 2",
     "dedos": "- 4 - 1 3 2",
     "nota": "(Solmaj7/Fa#)",
     "foto": "inv-d-cs.jpg"
    },
    {
     "acorde": "G/F",
     "trastes": "x 3 0 2 3 2",
     "dedos": "- 3 - 1 4 2",
     "nota": "(Sol7/Fa)",
     "foto": "inv-d-c.jpg"
    },
    {
     "acorde": "C/B",
     "trastes": "2 2 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "nota": "(Domaj7/Si)",
     "foto": "inv-g-fs.jpg"
    },
    {
     "acorde": "C/Bb",
     "trastes": "1 2 0 0 3 3",
     "dedos": "1 2 - - 3 4",
     "nota": "(Do7/Sib)",
     "foto": "inv-g-f.jpg"
    },
    {
     "acorde": "D/C#",
     "trastes": "4 0 2 2 2 0",
     "dedos": "3 - 1 1 1 -",
     "nota": "(Remaj7/Do#)",
     "cejilla": "2: 4-2",
     "foto": "inv-a-gs.jpg"
    },
    {
     "acorde": "D/C",
     "trastes": "3 0 2 2 2 0",
     "dedos": "3 - 1 1 1 -",
     "nota": "(Re7/Do)",
     "cejilla": "2: 4-2",
     "foto": "inv-a-g.jpg"
    },
    {
     "acorde": "Gm/F",
     "trastes": "x 3 0 2 3 1",
     "dedos": "- 3 - 2 4 1",
     "nota": "(Solm7/Fa)",
     "foto": "inv-dm-c.jpg"
    },
    {
     "acorde": "Dm/C",
     "trastes": "3 0 2 2 1 0",
     "dedos": "4 - 2 3 1 -",
     "nota": "(Rem7/Do)",
     "foto": "inv-am-g.jpg"
    }
   ],
   "alterado": [
    {
     "acorde": "G/E",
     "trastes": "x 2 0 2 3 2",
     "dedos": "- 1 - 2 4 3",
     "nota": "(Mim7)",
     "foto": "inv-d-b.jpg"
    },
    {
     "acorde": "Gm/E",
     "trastes": "x 2 0 2 3 1",
     "dedos": "- 2 - 3 4 1",
     "nota": "(Miø)",
     "foto": "inv-dm-b.jpg"
    }
   ]
  },
  "ukelele": {
   "inv2": [],
   "inv1": [],
   "inv3": [],
   "alterado": []
  }
 },
 "power2": {
  "guitarra": {
   "intervalos": [
    {
     "acorde": "A3",
     "trastes": "5 4 x x x x",
     "dedos": "3 2 - - - -",
     "foto": "pc2-terceramayoren6.jpg",
     "titulo": "La(3ªM)",
     "tituloEn": "A(3ªM)",
     "nota": "(6ª)"
    },
    {
     "acorde": "Am3",
     "trastes": "5 3 x x x x",
     "dedos": "3 1 - - - -",
     "foto": "pc2-terceramenoren6.jpg",
     "titulo": "La(3ªm)",
     "tituloEn": "A(3ªm)",
     "nota": "(6ª)"
    },
    {
     "acorde": "D3",
     "trastes": "x 5 4 x x x",
     "dedos": "- 3 2 - - -",
     "foto": "pc2-terceramayoren5.jpg",
     "titulo": "Re(3ªM)",
     "tituloEn": "D(3ªM)",
     "nota": "(5ª)"
    },
    {
     "acorde": "Dm3",
     "trastes": "x 5 3 x x x",
     "dedos": "- 3 1 - - -",
     "foto": "pc2-terceramenoren5.jpg",
     "titulo": "Re(3ªm)",
     "tituloEn": "D(3ªm)",
     "nota": "(5ª)"
    },
    {
     "acorde": "D5/A",
     "trastes": "5 5 x x x x",
     "dedos": "2 3 - - - -",
     "foto": "pc2-cuartaen6.jpg",
     "titulo": "Re(4ª)",
     "tituloEn": "D(4ª)",
     "nota": "(6ª)"
    },
    {
     "acorde": "G5/D",
     "trastes": "x 5 5 x x x",
     "dedos": "- 2 3 - - -",
     "foto": "pc2-cuartaen5.jpg",
     "titulo": "Sol(4ª)",
     "tituloEn": "G(4ª)",
     "nota": "(5ª)"
    }
   ]
  },
  "guitarlele": {
   "intervalos": [
    {
     "acorde": "D3",
     "trastes": "5 4 x x x x",
     "dedos": "3 2 - - - -",
     "foto": "pc2-terceramayoren6.jpg",
     "titulo": "Re(3ªM)",
     "tituloEn": "D(3ªM)",
     "nota": "(6ª)"
    },
    {
     "acorde": "Dm3",
     "trastes": "5 3 x x x x",
     "dedos": "3 1 - - - -",
     "foto": "pc2-terceramenoren6.jpg",
     "titulo": "Re(3ªm)",
     "tituloEn": "D(3ªm)",
     "nota": "(6ª)"
    },
    {
     "acorde": "G3",
     "trastes": "x 5 4 x x x",
     "dedos": "- 3 2 - - -",
     "foto": "pc2-terceramayoren5.jpg",
     "titulo": "Sol(3ªM)",
     "tituloEn": "G(3ªM)",
     "nota": "(5ª)"
    },
    {
     "acorde": "Gm3",
     "trastes": "x 5 3 x x x",
     "dedos": "- 3 1 - - -",
     "foto": "pc2-terceramenoren5.jpg",
     "titulo": "Sol(3ªm)",
     "tituloEn": "G(3ªm)",
     "nota": "(5ª)"
    },
    {
     "acorde": "G5/D",
     "trastes": "5 5 x x x x",
     "dedos": "2 3 - - - -",
     "foto": "pc2-cuartaen6.jpg",
     "titulo": "Sol(4ª)",
     "tituloEn": "G(4ª)",
     "nota": "(6ª)"
    },
    {
     "acorde": "C5/G",
     "trastes": "x 5 5 x x x",
     "dedos": "- 2 3 - - -",
     "foto": "pc2-cuartaen5.jpg",
     "titulo": "Do(4ª)",
     "tituloEn": "C(4ª)",
     "nota": "(5ª)"
    }
   ]
  },
  "ukelele": {
   "intervalos": []
  }
 },
 "cejilla3": {
  "guitarra": {
   "re": [
    {
     "acorde": "Eb",
     "trastes": "x 1 1 3 4 3",
     "dedos": "- 1 1 2 4 3",
     "nota": "(Recej1)",
     "cejilla": "1: 5-4",
     "foto": "cej3-eb.jpg"
    },
    {
     "acorde": "F/A",
     "trastes": "5 3 3 5 6 x",
     "dedos": "2 1 1 3 4 -",
     "nota": "(Re/Fa#cej3)",
     "cejilla": "3: 5-4",
     "foto": "cej3-f-a.jpg"
    },
    {
     "acorde": "Fm/Ab",
     "trastes": "4 3 3 5 6 x",
     "dedos": "2 1 1 3 4 -",
     "nota": "(Rem/Facej3)",
     "cejilla": "3: 5-4",
     "foto": "cej3-fm-ab.jpg"
    },
    {
     "acorde": "G7",
     "trastes": "x 5 5 7 6 7",
     "dedos": "- 1 1 3 2 4",
     "nota": "(Re7cej5)",
     "cejilla": "5: 5-4",
     "foto": "cej3-g7.jpg"
    }
   ]
  },
  "guitarlele": {
   "re": [
    {
     "acorde": "Ab",
     "trastes": "x 1 1 3 4 3",
     "dedos": "- 1 1 2 4 3",
     "nota": "(Solcej1)",
     "cejilla": "1: 5-4",
     "foto": "cej3-eb.jpg"
    },
    {
     "acorde": "Bb/D",
     "trastes": "5 3 3 5 6 x",
     "dedos": "2 1 1 3 4 -",
     "nota": "(Sol/Sicej3)",
     "cejilla": "3: 5-4",
     "foto": "cej3-f-a.jpg"
    },
    {
     "acorde": "Bbm/Db",
     "trastes": "4 3 3 5 6 x",
     "dedos": "2 1 1 3 4 -",
     "nota": "(Solm/Sibcej3)",
     "cejilla": "3: 5-4",
     "foto": "cej3-fm-ab.jpg"
    },
    {
     "acorde": "C7",
     "trastes": "x 5 5 7 6 7",
     "dedos": "- 1 1 3 2 4",
     "nota": "(Sol7cej5)",
     "cejilla": "5: 5-4",
     "foto": "cej3-g7.jpg"
    }
   ]
  },
  "ukelele": {
   "re": []
  }
 },
 "cejilla4": {
  "guitarra": {
   "solydo": [
    {
     "acorde": "A",
     "trastes": "x x 2 2 2 5",
     "dedos": "- - 1 1 1 3",
     "nota": "(1) Solcej2",
     "cejilla": "2: 4-2",
     "foto": "cej4-a-1.jpg"
    },
    {
     "acorde": "A",
     "trastes": "5 4 2 2 2 x",
     "dedos": "4 3 1 1 1 -",
     "nota": "(2) Solcej2",
     "cejilla": "2: 4-2",
     "foto": "cej4-a-2.jpg"
    },
    {
     "acorde": "A6",
     "trastes": "5 4 4 2 2 x",
     "dedos": "4 2 3 1 1 -",
     "nota": "(Fa#m/La) Solcej2",
     "cejilla": "2: 3-2",
     "foto": "cej4-a6.jpg"
    },
    {
     "acorde": "D",
     "trastes": "x 5 4 2 3 2",
     "dedos": "- 4 3 1 2 1",
     "nota": "Docej2",
     "cejilla": "2: 3-1",
     "foto": "cej4-d.jpg"
    },
    {
     "acorde": "D/A",
     "trastes": "x 0 4 2 3 5",
     "dedos": "- - 3 1 2 4",
     "nota": "Docej2",
     "foto": "cej4-d-a.jpg"
    },
    {
     "acorde": "Dadd9",
     "trastes": "x 5 4 2 5 2",
     "dedos": "- 3 2 1 4 1",
     "nota": "Docej2",
     "cejilla": "2: 3-1",
     "foto": "cej4-dadd9.jpg"
    }
   ]
  },
  "guitarlele": {
   "solydo": [
    {
     "acorde": "D",
     "trastes": "x x 2 2 2 5",
     "dedos": "- - 1 1 1 3",
     "nota": "(1) Docej2",
     "cejilla": "2: 4-2",
     "foto": "cej4-a-1.jpg"
    },
    {
     "acorde": "D",
     "trastes": "5 4 2 2 2 x",
     "dedos": "4 3 1 1 1 -",
     "nota": "(2) Docej2",
     "cejilla": "2: 4-2",
     "foto": "cej4-a-2.jpg"
    },
    {
     "acorde": "D6",
     "trastes": "5 4 4 2 2 x",
     "dedos": "4 2 3 1 1 -",
     "nota": "(Sim/Re) Docej2",
     "cejilla": "2: 3-2",
     "foto": "cej4-a6.jpg"
    },
    {
     "acorde": "G",
     "trastes": "x 5 4 2 3 2",
     "dedos": "- 4 3 1 2 1",
     "nota": "Facej2",
     "cejilla": "2: 3-1",
     "foto": "cej4-d.jpg"
    },
    {
     "acorde": "G/D",
     "trastes": "x 0 4 2 3 5",
     "dedos": "- - 3 1 2 4",
     "nota": "Facej2",
     "foto": "cej4-d-a.jpg"
    },
    {
     "acorde": "Gadd9",
     "trastes": "x 5 4 2 5 2",
     "dedos": "- 3 2 1 4 1",
     "nota": "Facej2",
     "cejilla": "2: 3-1",
     "foto": "cej4-dadd9.jpg"
    }
   ]
  },
  "ukelele": {
   "solydo": []
  }
 },
 "maj7": {
  "guitarra": {
   "maj7": [
    {
     "acorde": "Cmaj7",
     "trastes": "x 3 2 0 0 0",
     "dedos": "- 3 2 - - -",
     "foto": "maj7-cmaj7.jpg"
    },
    {
     "acorde": "Dmaj7",
     "trastes": "x x 0 2 2 2",
     "dedos": "- - - 1 2 3",
     "foto": "maj7-dmaj7.jpg"
    },
    {
     "acorde": "Emaj7",
     "trastes": "0 2 1 1 0 0",
     "dedos": "- 3 1 2 - -",
     "foto": "maj7-emaj7.jpg"
    },
    {
     "acorde": "Gmaj7",
     "trastes": "3 2 0 0 0 2",
     "dedos": "1 2 - - 3 -",
     "foto": "maj7-gmaj7.jpg"
    },
    {
     "acorde": "Amaj7",
     "trastes": "x 0 2 1 2 0",
     "dedos": "- - 2 1 3 -",
     "foto": "maj7-amaj7.jpg"
    }
   ],
   "mmaj7": [
    {
     "acorde": "Dmmaj7",
     "trastes": "x x 0 2 2 1",
     "dedos": "- - - 2 3 1",
     "foto": "maj7-dmmaj7.jpg"
    },
    {
     "acorde": "Emmaj7",
     "trastes": "0 2 1 0 0 0",
     "dedos": "- 2 1 - - -",
     "foto": "maj7-emmaj7.jpg"
    },
    {
     "acorde": "Ammaj7",
     "trastes": "x 0 2 1 1 0",
     "dedos": "- - 3 1 2 -",
     "foto": "maj7-ammaj7.jpg"
    }
   ]
  },
  "guitarlele": {
   "maj7": [
    {
     "acorde": "Fmaj7",
     "trastes": "x 3 2 0 0 0",
     "dedos": "- 3 2 - - -",
     "foto": "maj7-cmaj7.jpg"
    },
    {
     "acorde": "Gmaj7",
     "trastes": "x x 0 2 2 2",
     "dedos": "- - - 1 2 3",
     "foto": "maj7-dmaj7.jpg"
    },
    {
     "acorde": "Amaj7",
     "trastes": "0 2 1 1 0 0",
     "dedos": "- 3 1 2 - -",
     "foto": "maj7-emaj7.jpg"
    },
    {
     "acorde": "Cmaj7",
     "trastes": "3 2 0 0 0 2",
     "dedos": "1 2 - - 3 -",
     "foto": "maj7-gmaj7.jpg"
    },
    {
     "acorde": "Dmaj7",
     "trastes": "x 0 2 1 2 0",
     "dedos": "- - 2 1 3 -",
     "foto": "maj7-amaj7.jpg"
    }
   ],
   "mmaj7": [
    {
     "acorde": "Gmmaj7",
     "trastes": "x x 0 2 2 1",
     "dedos": "- - - 2 3 1",
     "foto": "maj7-dmmaj7.jpg"
    },
    {
     "acorde": "Ammaj7",
     "trastes": "0 2 1 0 0 0",
     "dedos": "- 2 1 - - -",
     "foto": "maj7-emmaj7.jpg"
    },
    {
     "acorde": "Dmmaj7",
     "trastes": "x 0 2 1 1 0",
     "dedos": "- - 3 1 2 -",
     "foto": "maj7-ammaj7.jpg"
    }
   ]
  },
  "ukelele": {
   "maj7": [
    {
     "acorde": "Cmaj7",
     "trastes": "0 0 0 2",
     "dedos": "- - - 2"
    },
    {
     "acorde": "Dmaj7",
     "trastes": "2 2 2 4",
     "dedos": "1 1 1 3"
    },
    {
     "acorde": "Emaj7",
     "trastes": "1 3 0 2",
     "dedos": "1 3 - 2"
    },
    {
     "acorde": "Gmaj7",
     "trastes": "0 2 2 2",
     "dedos": "- 1 2 3"
    },
    {
     "acorde": "Amaj7",
     "trastes": "1 1 0 0",
     "dedos": "1 2 - -"
    }
   ],
   "mmaj7": [
    {
     "acorde": "Dmmaj7",
     "trastes": "2 2 1 4",
     "dedos": "2 3 1 4"
    },
    {
     "acorde": "Emmaj7",
     "trastes": "0 3 0 2",
     "dedos": "- 2 - 1"
    },
    {
     "acorde": "Ammaj7",
     "trastes": "1 0 0 0",
     "dedos": "1 - - -"
    }
   ]
  }
 }
});
