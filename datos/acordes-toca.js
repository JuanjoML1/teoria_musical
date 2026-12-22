/* =====================================================
   acordes-toca.js
   Los acordes de cada página de «Toca», por instrumento.
   (Los de Acordes abiertos I están en js/acordes-abiertos.js.)
   Formato, como en datos/acordes-guitarra.js:
     trastes / dedos: de la cuerda de arriba (6ª en guitarra y
       guitarlele, 4ª en ukelele) a la 1ª; x = muda, - = sin dedo
     cejilla: "traste: cuerda-cuerda" (p. ej., "1: 6-1")
     foto: archivo de img/fotos/ (sin foto, sale el hueco)
     nota: texto pequeño junto al nombre
   Uso en una página: <div class="juego-acordes" data-juego="cejilla1" data-grupo="mayores"></div>
   ===================================================== */

const JUEGOS_ACORDES = {

    // ---------- Acordes con cejilla I ----------
    cejilla1: {
        guitarra: {
            mayores: [
                { acorde: "F", nota: "Micej1", trastes: "1 3 3 2 1 1", dedos: "1 3 4 2 1 1", cejilla: "1: 6-1", foto: "fa-mayor.jpg" },
                { acorde: "B", nota: "Lacej2", trastes: "x 2 4 4 4 2", dedos: "- 1 2 3 4 1", cejilla: "2: 5-1", foto: "si-mayor.jpg" }
            ],
            menores: [
                { acorde: "Fm", nota: "Mimcej1", trastes: "1 3 3 1 1 1", dedos: "1 3 4 1 1 1", cejilla: "1: 6-1", foto: "fa-menor.jpg" },
                { acorde: "Bm", nota: "Lamcej2", trastes: "x 2 4 4 3 2", dedos: "- 1 3 4 2 1", cejilla: "2: 5-1", foto: "si-menor.jpg" }
            ]
        },
        // Mismas posturas que la guitarra, con las notas que suenan de verdad
        guitarlele: {
            mayores: [
                { acorde: "Bb", nota: "Lacej1", trastes: "1 3 3 2 1 1", dedos: "1 3 4 2 1 1", cejilla: "1: 6-1", foto: "fa-mayor.jpg" },
                { acorde: "E", nota: "Recej2", trastes: "x 2 4 4 4 2", dedos: "- 1 2 3 4 1", cejilla: "2: 5-1", foto: "si-mayor.jpg" }
            ],
            menores: [
                { acorde: "Bbm", nota: "Lamcej1", trastes: "1 3 3 1 1 1", dedos: "1 3 4 1 1 1", cejilla: "1: 6-1", foto: "fa-menor.jpg" },
                { acorde: "Em", nota: "Remcej2", trastes: "x 2 4 4 3 2", dedos: "- 1 3 4 2 1", cejilla: "2: 5-1", foto: "si-menor.jpg" }
            ]
        },
        // Cuerdas: 4ª (Sol) 3ª (Do) 2ª (Mi) 1ª (La). Fotos: pendientes
        ukelele: {
            mayores: [
                { acorde: "Bb", nota: "Lacej1", trastes: "3 2 1 1", dedos: "3 2 1 1", cejilla: "1: 2-1" },
                { acorde: "B", nota: "Lacej2", trastes: "4 3 2 2", dedos: "3 2 1 1", cejilla: "2: 2-1" }
            ],
            menores: [
                { acorde: "Bbm", nota: "Lamcej1", trastes: "3 1 1 1", dedos: "3 1 1 1", cejilla: "1: 3-1" },
                { acorde: "Bm", nota: "Lamcej2", trastes: "4 2 2 2", dedos: "3 1 1 1", cejilla: "2: 3-1" }
            ]
        }
    },

    // ---------- Acordes de dominante I ----------
    dominante1: {
        guitarra: {
            septima: [
                { acorde: "C7", trastes: "x 3 2 3 1 0", dedos: "- 3 2 4 1 -", foto: "do7.jpg" },
                { acorde: "D7", trastes: "x x 0 2 1 2", dedos: "- - - 2 1 3", foto: "re7.jpg" },
                { acorde: "E7", nota: "(1)", trastes: "0 2 0 1 0 0", dedos: "- 2 - 1 - -", foto: "mi7-1.jpg" },
                { acorde: "E7", nota: "(2)", trastes: "0 2 2 1 3 0", dedos: "- 2 3 1 4 -", foto: "mi7-2.jpg" },
                { acorde: "E7", nota: "(3)", trastes: "0 2 0 1 3 0", dedos: "- 2 - 1 4 -", foto: "mi7-3.jpg" },
                { acorde: "F7", nota: "Mi7cej1 *", trastes: "1 3 1 2 1 1", dedos: "1 3 1 2 1 1", cejilla: "1: 6-1", foto: "fa7.jpg" },
                { acorde: "G7", trastes: "3 2 0 0 0 1", dedos: "3 2 - - - 1", foto: "sol7.jpg" },
                { acorde: "A7", nota: "(1)", trastes: "x 0 2 0 2 0", dedos: "- - 1 - 3 -", foto: "la7-1.jpg" },
                { acorde: "A7", nota: "(2)", trastes: "x 0 2 2 2 3", dedos: "- - 1 2 3 4", foto: "la7-2.jpg" },
                { acorde: "A7", nota: "(3)", trastes: "x 0 2 0 2 3", dedos: "- - 1 - 3 4", foto: "la7-3.jpg" },
                { acorde: "B7", nota: "(1) La7cej2 *", trastes: "x 2 4 2 4 2", dedos: "- 1 3 1 4 1", cejilla: "2: 5-1", foto: "si7-1.jpg" },
                { acorde: "B7", nota: "(2)", trastes: "x 2 1 2 0 2", dedos: "- 2 1 3 - 4", foto: "si7-2.jpg" }
            ]
        },
        guitarlele: {
            septima: [
                { acorde: "C7", trastes: "3 2 0 0 0 1", dedos: "3 2 - - - 1", foto: "sol7.jpg" },
                { acorde: "D7", nota: "(1)", trastes: "x 0 2 0 2 0", dedos: "- - 1 - 3 -", foto: "la7-1.jpg" },
                { acorde: "D7", nota: "(2)", trastes: "x 0 2 2 2 3", dedos: "- - 1 2 3 4", foto: "la7-2.jpg" },
                { acorde: "D7", nota: "(3)", trastes: "x 0 2 0 2 3", dedos: "- - 1 - 3 4", foto: "la7-3.jpg" },
                { acorde: "E7", nota: "(1) Re7cej2 *", trastes: "x 2 4 2 4 2", dedos: "- 1 3 1 4 1", cejilla: "2: 5-1", foto: "si7-1.jpg" },
                { acorde: "E7", nota: "(2)", trastes: "x 2 1 2 0 2", dedos: "- 2 1 3 - 4", foto: "si7-2.jpg" },
                { acorde: "F7", trastes: "x 3 2 3 1 0", dedos: "- 3 2 4 1 -", foto: "do7.jpg" },
                { acorde: "G7", trastes: "x x 0 2 1 2", dedos: "- - - 2 1 3", foto: "re7.jpg" },
                { acorde: "A7", nota: "(1)", trastes: "0 2 0 1 0 0", dedos: "- 2 - 1 - -", foto: "mi7-1.jpg" },
                { acorde: "A7", nota: "(2)", trastes: "0 2 2 1 3 0", dedos: "- 2 3 1 4 -", foto: "mi7-2.jpg" },
                { acorde: "A7", nota: "(3)", trastes: "0 2 0 1 3 0", dedos: "- 2 - 1 4 -", foto: "mi7-3.jpg" },
                { acorde: "Bb7", nota: "La7cej1 *", trastes: "1 3 1 2 1 1", dedos: "1 3 1 2 1 1", cejilla: "1: 6-1", foto: "fa7.jpg" }
            ]
        },
        ukelele: {
            septima: [
                { acorde: "C7", trastes: "0 0 0 1", dedos: "- - - 1" },
                { acorde: "D7", nota: "Do7cej2", trastes: "2 2 2 3", dedos: "1 1 1 2", cejilla: "2: 4-1" },
                { acorde: "E7", trastes: "1 2 0 2", dedos: "1 2 - 3" },
                { acorde: "F7", trastes: "2 3 1 3", dedos: "2 3 1 4" },
                { acorde: "G7", trastes: "0 2 1 2", dedos: "- 2 1 3" },
                { acorde: "A7", trastes: "0 1 0 0", dedos: "- 1 - -" },
                { acorde: "B7", nota: "La7cej2 *", trastes: "2 3 2 2", dedos: "1 2 1 1", cejilla: "2: 4-1" }
            ]
        }
    },

    // ---------- Acordes menores de séptima ----------
    menores7: {
        guitarra: {
            menores7: [
                { acorde: "Dm7", trastes: "x x 0 2 1 1", dedos: "- - - 3 1 2", foto: "rem7.jpg" },
                { acorde: "Em7", nota: "(1)", trastes: "0 2 0 0 0 0", dedos: "- 2 - - - -", foto: "mim7-1.jpg" },
                { acorde: "Em7", nota: "(2)", trastes: "0 2 2 0 3 0", dedos: "- 1 2 - 3 -", foto: "mim7-2.jpg" },
                { acorde: "Em7", nota: "(3)", trastes: "0 2 0 0 3 0", dedos: "- 1 - - 3 -", foto: "mim7-3.jpg" },
                { acorde: "Am7", nota: "(1)", trastes: "x 0 2 0 1 0", dedos: "- - 2 - 1 -", foto: "lam7-1.jpg" },
                { acorde: "Am7", nota: "(2)", trastes: "x 0 2 2 1 3", dedos: "- - 2 3 1 4", foto: "lam7-2.jpg" },
                { acorde: "Am7", nota: "(3)", trastes: "x 0 2 0 1 3", dedos: "- - 2 - 1 4", foto: "lam7-3.jpg" }
            ]
        },
        // Mismas posturas que la guitarra, con las notas que suenan de verdad
        guitarlele: {
            menores7: [
                { acorde: "Dm7", nota: "(1)", trastes: "x 0 2 0 1 0", dedos: "- - 2 - 1 -", foto: "lam7-1.jpg" },
                { acorde: "Dm7", nota: "(2)", trastes: "x 0 2 2 1 3", dedos: "- - 2 3 1 4", foto: "lam7-2.jpg" },
                { acorde: "Dm7", nota: "(3)", trastes: "x 0 2 0 1 3", dedos: "- - 2 - 1 4", foto: "lam7-3.jpg" },
                { acorde: "Gm7", trastes: "x x 0 2 1 1", dedos: "- - - 3 1 2", foto: "rem7.jpg" },
                { acorde: "Am7", nota: "(1)", trastes: "0 2 0 0 0 0", dedos: "- 2 - - - -", foto: "mim7-1.jpg" },
                { acorde: "Am7", nota: "(2)", trastes: "0 2 2 0 3 0", dedos: "- 1 2 - 3 -", foto: "mim7-2.jpg" },
                { acorde: "Am7", nota: "(3)", trastes: "0 2 0 0 3 0", dedos: "- 1 - - 3 -", foto: "mim7-3.jpg" }
            ]
        },
        // Cuerdas: 4ª (Sol) 3ª (Do) 2ª (Mi) 1ª (La)
        ukelele: {
            menores7: [
                { acorde: "Dm7", trastes: "2 2 1 3", dedos: "2 3 1 4" },
                { acorde: "Em7", trastes: "0 2 0 2", dedos: "- 1 - 2" },
                { acorde: "Am7", trastes: "0 0 0 0", dedos: "- - - -" }
            ]
        }
    },

    // ---------- Acordes con cejilla II: un mismo acorde de tres formas ----------
    cejilla2: {
        guitarra: {
            ejemplo: [
                { acorde: "C", nota: "abierto", trastes: "x 3 2 0 1 0", dedos: "- 3 2 - 1 -", foto: "do-mayor.jpg" },
                { acorde: "C", nota: "Lacej3", trastes: "x 3 5 5 5 3", dedos: "- 1 2 3 4 1", cejilla: "3: 5-1", foto: "do-mayor-lacej3.jpg" },
                { acorde: "C", nota: "Micej8", trastes: "8 10 10 9 8 8", dedos: "1 3 4 2 1 1", cejilla: "8: 6-1", foto: "do-mayor-micej8.jpg" }
            ]
        },
        guitarlele: {
            ejemplo: [
                { acorde: "F", nota: "abierto", trastes: "x 3 2 0 1 0", dedos: "- 3 2 - 1 -", foto: "do-mayor.jpg" },
                { acorde: "F", nota: "Recej3", trastes: "x 3 5 5 5 3", dedos: "- 1 2 3 4 1", cejilla: "3: 5-1", foto: "do-mayor-lacej3.jpg" },
                { acorde: "F", nota: "Lacej8", trastes: "8 10 10 9 8 8", dedos: "1 3 4 2 1 1", cejilla: "8: 6-1", foto: "do-mayor-micej8.jpg" }
            ]
        },
        ukelele: {
            ejemplo: [
                { acorde: "C", nota: "abierto", trastes: "0 0 0 3", dedos: "- - - 3" },
                { acorde: "C", nota: "Lacej3", trastes: "5 4 3 3", dedos: "3 2 1 1", cejilla: "3: 2-1" },
                { acorde: "C", nota: "Solcej5", trastes: "5 7 8 7", dedos: "1 2 4 3", cejilla: "5: 4-1" }
            ]
        }
    }
};
