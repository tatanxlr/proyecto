let productos = [];
let carrito = [];
let historial = [];
let productosFiltrados = [];
let productoEliminarId = null;
let esAdmin = false;
document.addEventListener("DOMContentLoaded", () => {
    verificarSesion();
    cargarCarrito();
    cargarHistorial();
    configurarNavegacion();
    
    document.getElementById("btn-finalizar").addEventListener("click", finalizarCompra);
    document.getElementById("buscador").addEventListener("input", filtrarProductos);
    const btnLogout = document.getElementById("btn-logout");

    if (btnLogout) {
    btnLogout.addEventListener("click", logout);
    }

    // ❌ NO cargar productos aquí
    cargarProductosDesdeBD();
});

// --- Historial ---

// --- Navegación ---

function configurarNavegacion() {
console.log("Configurando navegación");
    const btnCarrito = document.getElementById("btn-carrito");
    const btnUsuario = document.getElementById("btn-usuario");
    const panelCarrito = document.getElementById("carrito");
    const cerrarCarrito = document.getElementById("cerrar-carrito");
    const btnSeguir = document.getElementById("btn-seguir");
    const overlay = document.getElementById("overlay");

    // Abrir carrito
    if (btnCarrito) {
        btnCarrito.addEventListener("click", () => {

            panelCarrito.classList.add("abierto");
            overlay.classList.add("activo");

        });
    }

    // Cerrar carrito con la X
    if (cerrarCarrito) {
        cerrarCarrito.addEventListener("click", () => {

            panelCarrito.classList.remove("abierto");
            overlay.classList.remove("activo");

        });
    }

    // Seguir comprando
    if (btnSeguir) {
        btnSeguir.addEventListener("click", () => {

            panelCarrito.classList.remove("abierto");
            overlay.classList.remove("activo");

        });
    }

    // Cerrar haciendo clic fuera
    if (overlay) {
        overlay.addEventListener("click", () => {

            panelCarrito.classList.remove("abierto");
            overlay.classList.remove("activo");

        });
    }

    // Botón usuario
if (btnUsuario) {

    btnUsuario.addEventListener("click", () => {

        const loginBox = document.getElementById("login-box");
        const usuarioBox = document.getElementById("usuario-logueado");

        if (usuarioBox.style.display === "flex") {

            mostrarMensaje("Ya tienes una sesión iniciada", "info");
            return;

        }

        loginBox.style.display =
            loginBox.style.display === "block"
            ? "none"
            : "block";

    });

}
}
