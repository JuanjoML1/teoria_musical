/* =====================================================
   sonido.js
   Suena un acorde rasgueado con una cuerda pulsada
   sintética (algoritmo de Karplus-Strong). Sin muestras.
   ===================================================== */

let contextoAudio = null;

function cuerdaPulsada(ctx, frecuencia, duracion = 2.2, brillo = 0.996) {
    const sr = ctx.sampleRate;
    const largo = Math.floor(sr * duracion);
    const buffer = ctx.createBuffer(1, largo, sr);
    const datos = buffer.getChannelData(0);
    const periodo = Math.max(2, Math.round(sr / frecuencia));
    const ruido = new Float32Array(periodo).map(() => Math.random() * 2 - 1);
    for (let i = 0; i < largo; i++) {
        const k = i % periodo;
        const siguiente = ruido[(k + 1) % periodo];
        const v = ruido[k];
        datos[i] = v;
        ruido[k] = brillo * 0.5 * (v + siguiente);
    }
    return buffer;
}

// notasMidi: lista de números MIDI, de grave a agudo; volumen: 1 normal (más para un acento)
function tocarNotas(notasMidi, separacion = 0.035, volumen = 1) {
    try {
        contextoAudio = contextoAudio || new (window.AudioContext || window.webkitAudioContext)();
        if (contextoAudio.state === "suspended") contextoAudio.resume();
        const ahora = contextoAudio.currentTime + 0.02;
        const salida = contextoAudio.createGain();
        salida.gain.value = volumen * 0.9 / Math.sqrt(Math.max(1, notasMidi.length));
        salida.connect(contextoAudio.destination);
        notasMidi.forEach((m, i) => {
            const f = 440 * Math.pow(2, (m - 69) / 12);
            const src = contextoAudio.createBufferSource();
            src.buffer = cuerdaPulsada(contextoAudio, f);
            src.connect(salida);
            src.start(ahora + i * separacion);
        });
    } catch (e) {
        /* Sin Web Audio: no suena */
    }
}

function tocarPosicion(posicion, instrumento) {
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const notas = posicion.trastes
        .map((t, c) => (t === null || t === undefined || t < 0) ? null : afin[c] + t)
        .filter(n => n !== null);
    tocarNotas(notas);
}
