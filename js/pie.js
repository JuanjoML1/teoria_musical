/* =====================================================
   pie.js
   El pie de página de todo el portal, en un solo sitio:
   se pinta en el <footer> de cada página (si no hay, lo crea).
   Para cambiar el pie, cambia solo este archivo.
   ===================================================== */

(function () {
    const CORREO = "juanjose.moreno.labella@gmail.com";
    const ANIO = 2026;

    const PIE = `
        <p class="pie-erratas">¿Has encontrado una errata, algo incorrecto o se te ocurre cómo mejorarlo? ¡Dilo!
            Escríbeme a <a href="mailto:${CORREO}">${CORREO}</a>.</p>
        <p class="pie-autoria">© ${ANIO} Juanjo Moreno ·
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" rel="license">CC BY-NC-SA 4.0</a>:
            puedes copiarlo y adaptarlo citando la fuente, sin uso comercial y compartiéndolo igual.</p>`;

    function pintar() {
        let pie = document.querySelector("body > footer");
        if (!pie) {
            pie = document.createElement("footer");
            const primerScript = document.querySelector("body > script");
            document.body.insertBefore(pie, primerScript || null);
        }
        pie.innerHTML = PIE;
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pintar);
    else pintar();
})();
