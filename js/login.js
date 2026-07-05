// --- FUNCIÓN DE LOGIN OPTIMIZADA ---
function login() {
    const correo = document.getElementById("correo").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!correo || !password) {
        mostrarMensaje("Por favor, llene todos los campos", "error");
        return;
    }

    // Enviamos JSON nativo en lugar de cadenas unidas por '&'
    fetch("php/login.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            correo: correo,
            password: password
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Error en la respuesta del servidor");
        return res.text();
    })
    .then(data => {
        const partes = data.trim().split("|");

        if (partes[0] === "OK") {
            const rol = partes[1];
            esAdmin = (rol === "admin");
            document.getElementById("login-box").style.display = "none";

            const usuario = document.getElementById("usuario-logueado");
            usuario.style.display = "block";

            document.getElementById("texto-bienvenida").textContent = `Bienvenido (${rol})`;

        if (rol === "admin") {
            document.getElementById("crud-admin").style.display = "block";
        } else {
            document.getElementById("crud-admin").style.display = "none";
        }
            cargarProductos();
            
            mostrarMensaje("Inicio de sesión exitoso", "exito");
        } else {
            mostrarMensaje("Credenciales inválidas", "error");
        }
    })
    .catch(err => {
        console.error("Fallo en la autenticación:", err);
        mostrarMensaje("No se pudo conectar con el servidor", "error");
    });
}

// --- FUNCIÓN PARA VERIFICAR SESIÓN ---
function verificarSesion(){

    fetch("php/verificar_sesion.php")
    .then(res => res.text())
    .then(data => {

        if(data !== "NO"){

            document.getElementById("login-box").style.display = "none";

            const usuario = document.getElementById("usuario-logueado");
            usuario.style.display = "flex";

            document.getElementById("texto-bienvenida").textContent =
            "Bienvenido " + data + " ✔";
            esAdmin = (data === "admin");

            if (esAdmin) {
            document.getElementById("crud-admin").style.display = "block";
            }

            cargarProductos();

        }

    });

}


function logout(){

    fetch("php/logout.php")
    .then(res => res.text())
    .then(data => {
        document.getElementById("usuario-logueado").style.display = "none";
        document.getElementById("login-box").style.display = "none";
        esAdmin = false;
        location.reload();

    });

}