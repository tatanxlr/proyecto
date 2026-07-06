// --- Función para mostrar mensajes UX ---
function mostrarMensaje(texto, tipo = "info", duracion = 3000) {
    const contenedor = document.getElementById("mensaje-usuario");
    contenedor.textContent = texto;
    contenedor.className = ""; // reset clases
    contenedor.classList.remove("mensaje-oculto");
    contenedor.classList.add(`mensaje-${tipo}`);

    // Quitar mensaje después de duración
    setTimeout(() => {
        contenedor.classList.add("mensaje-oculto");
    }, duracion);
}
function mostrarSeccion(seccion) {
    document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
    document.getElementById(seccion).classList.add("activa");
}
function actualizarNavActivo(seccion) {

    // Ya no se usa porque cambiamos el menú por botones.

}
