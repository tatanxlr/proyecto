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

// Cargar productos desde MySQL
function cargarProductosDesdeBD() {
    fetch("php/obtener_productos.php")
        .then(response => response.json())
        .then(data => {
            productos = data;
            productosFiltrados = [...productos];
            cargarProductos();
        })
        .catch(error => {
            console.error("Error al cargar productos:", error);
        });
}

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

// --- Productos ---

function cargarProductos() {
    mostrarProductos(productosFiltrados);
}

function mostrarProductos(lista) {

    const contenedor = document.getElementById("contenedor-productos");
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron productos.</p>";
        return;
    }

    lista.forEach(producto => {

        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `

            <img src="${producto.Imagen}" alt="${producto.Nombre}">

            <div class="card-info">

                <div class="info-producto">
                <h3>${producto.Nombre}</h3>

                <p class="precio">
                 $${Number(producto.Precio).toLocaleString("es-CO")}
                </p>

                </div>

                <p class="stock ${
                  producto.Stock == 0
                 ? "agotado"
                 : producto.Stock <= 3
                 ? "poco-stock"
                 : "stock-disponible"
                 }">
                 ${
                     producto.Stock == 0
                      ? "❌ Agotado"
                      : producto.Stock <= 3
                      ? "⚠ Solo quedan " + producto.Stock + " unidades"
                      : "✔ Disponible (" + producto.Stock + " unidades)"
}
                 </p>

                 <button
                  class="btn-agregar"
                  data-nombre="${producto.Nombre}"
                  data-precio="${producto.Precio}"
                  ${producto.Stock == 0 ? "disabled" : ""}>
                  ${producto.Stock == 0 ? "Agotado" : "🛒 Agregar al carrito"}
                </button>

                ${esAdmin ? `

                <div class="acciones-admin">

                    <button
                        class="btn-editar"
                        data-id="${producto.ID_Producto}"
                        data-nombre="${producto.Nombre}"
                        data-precio="${producto.Precio}"
                        data-imagen="${producto.Imagen}">
                        ✏ Editar
                    </button>

                    <button
                        class="btn-eliminar"
                        onclick="eliminarProducto(${producto.ID_Producto}, '${producto.Nombre}')">
                        🗑 Eliminar
                    </button>

                </div>

                ` : ""}

            </div>

        `;

        contenedor.appendChild(card);

    });

    // Eventos botón Agregar
    document.querySelectorAll(".btn-agregar").forEach(button => {

        button.addEventListener("click", () => {

            agregarAlCarrito(
                button.dataset.nombre,
                parseFloat(button.dataset.precio)
            );

        });

    });

    // Eventos botón Editar
    document.querySelectorAll(".btn-editar").forEach(button => {

        button.addEventListener("click", () => {

            cargarProductoEditar(
                button.dataset.id,
                button.dataset.nombre,
                button.dataset.precio,
                button.dataset.imagen
            );

        });

    });

}

// 2. MEJORA: Control total de cambios en el carrito (Sincronizado con LocalStorage)
function mostrarCarrito() {
    const lista = document.getElementById("lista-carrito");
    const total = document.getElementById("total");

    lista.innerHTML = "";
    let suma = 0;

    carrito.forEach((item, index) => {
        const li = document.createElement("li");

        li.innerHTML = `
            ${item.nombre} - $${item.precio.toFixed(2)} x 
            <input type="number" min="1" value="${item.cantidad}" data-index="${index}" class="cantidad-input" />
            = $${(item.precio * item.cantidad).toFixed(2)}
            <button data-index="${index}" class="btn-eliminar">Eliminar</button>
        `;

        lista.appendChild(li);
        suma += item.precio * item.cantidad;
    });

    total.textContent = "$" + suma.toFixed(2);

    // Evento para escuchar cambios en los inputs de cantidad
    document.querySelectorAll(".cantidad-input").forEach(input => {
        input.addEventListener("change", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            let val = parseInt(e.target.value);
            
            if (isNaN(val) || val < 1) {
                mostrarMensaje("Cantidad inválida. Se ajustó a 1.", "error");
                val = 1;
                e.target.value = val;
            }
            
            // Modificar la cantidad en memoria
            carrito[idx].cantidad = val;
            
            // Guardar en LocalStorage y refrescar para mantener los datos sincronizados
            guardarCarrito();
            mostrarCarrito();
            mostrarMensaje(`Cantidad actualizada para "${carrito[idx].nombre}".`, "info");
        });
    });

    // Evento para eliminar productos individuales
    document.querySelectorAll(".btn-eliminar").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            eliminarDelCarrito(idx);
            mostrarMensaje("Producto eliminado del carrito.", "info");
        });
    });
}

function agregarAlCarrito(nombre, precio) {

    const producto = productos.find(p => p.Nombre === nombre);

    if (producto && producto.Stock <= 0) {

        mostrarMensaje("Este producto está agotado", "error");

        return;

    }

    // Validar que el nombre exista y que el precio sea un número válido mayor a 0
    if (!nombre || isNaN(precio) || precio <= 0) {

        mostrarMensaje("Producto inválido o sin precio asignado", "error");

        return;

    }

    const index = carrito.findIndex(item => item.nombre === nombre);

    if (index !== -1) {
        carrito[index].cantidad += 1;
    } else {
        carrito.push({
            nombre: nombre,
            precio: precio,
            cantidad: 1
        });
    }

    guardarCarrito();
    mostrarCarrito();
    actualizarContadorCarrito();
    mostrarMensaje(`Se agregó "${nombre}" al carrito`, "exito");
}   
function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarrito();
    mostrarCarrito();
    actualizarContadorCarrito();
}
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

function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function cargarCarrito() {
    const carritoGuardado = localStorage.getItem("carrito");
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    } else {
        carrito = [];
    }
    mostrarCarrito();
    actualizarContadorCarrito();
}

// --- Historial ---

function finalizarCompra() {
    if (carrito.length === 0) {
        mostrarMensaje("El carrito está vacío. Agrega productos antes de comprar.", "error");
        return;
    }

    let total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    fetch("php/guardar_pedido.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            carrito: carrito,
            total: total
        })
    })
    .then(res => res.text())
    .then(resp => {
        console.log(resp);

        mostrarMensaje("Compra guardada en MySQL ✔", "exito");

        // 🔥 mantener tu historial local (opcional)
        historial.push({
            fecha: new Date().toLocaleString(),
            items: [...carrito],
            total: total
        });

        guardarHistorial();

        carrito = [];
        guardarCarrito();
        mostrarCarrito();
        actualizarContadorCarrito();
        mostrarHistorial();
    })
    .catch(err => {
        console.error(err);
        mostrarMensaje("Error al guardar en MySQL", "error");
    });
}

function mostrarHistorial() {
    const lista = document.getElementById("lista-historial");
    lista.innerHTML = "";

    if (historial.length === 0) {
        lista.innerHTML = "<p>No hay compras realizadas.</p>";
        return;
    }

    historial.forEach((compra, index) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>Compra #${index + 1} - ${compra.fecha}</strong><br>
            Total: $${compra.total.toFixed(2)}<br>
            Productos: ${compra.items.map(i => `${i.nombre} (x${i.cantidad})`).join(", ")}`;
        lista.appendChild(li);
    });
}

function guardarHistorial() {
    localStorage.setItem("historial", JSON.stringify(historial));
}

function cargarHistorial() {
    const historialGuardado = localStorage.getItem("historial");
    if (historialGuardado) {
        historial = JSON.parse(historialGuardado);
    } else {
        historial = [];
    }
    mostrarHistorial();
}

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

        console.log("CLICK");

        const loginBox = document.getElementById("login-box");

        console.log("Display:", loginBox.style.display);

        console.log("Usuario:", document.getElementById("usuario-logueado").style.display);

       if (document.getElementById("usuario-logueado").style.display === "flex") {
    console.log("YA LOGUEADO");
    mostrarMensaje("Ya tienes una sesión iniciada", "info");
    return;
}

        if (loginBox.style.display === "block") {
            loginBox.style.display = "none";
        } else {
            loginBox.style.display = "block";
        }

      });
}
}
function mostrarSeccion(seccion) {
    document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
    document.getElementById(seccion).classList.add("activa");
}

function actualizarNavActivo(seccion) {

    // Ya no se usa porque cambiamos el menú por botones.

}

// --- Buscador ---

function filtrarProductos(e) {
    const textoBusqueda = e.target.value.toLowerCase().trim();
    
    // Filtrar el arreglo global basado en el nombre del producto
    productosFiltrados = productos.filter(producto => 
        producto.Nombre.toLowerCase().includes(textoBusqueda)
    );
    
    // Volver a renderizar las tarjetas con los productos que coinciden
    mostrarProductos(productosFiltrados);
}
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

function agregarProducto(){

    const nombre = document.getElementById("nombre-producto").value;
    const precio = document.getElementById("precio-producto").value;
    const imagen = document.getElementById("imagen-producto").value;

    if(!nombre || !precio){
        mostrarMensaje("Completa todos los campos", "error");
        return;
    }

    fetch("php/agregar_producto.php", {

        method: "POST",
        headers:{
            "Content-Type":"application/x-www-form-urlencoded"
        },
        body: `nombre=${nombre}&precio=${precio}&imagen=${imagen}`
    })

    .then(res => res.text())
    .then(data => {

        console.log("RESPUESTA:", data);

        mostrarMensaje(data, "exito");

        // 🔥 refrescar productos
        cargarProductosDesdeBD();

        // limpiar inputs
        document.getElementById("nombre-producto").value = "";
        document.getElementById("precio-producto").value = "";
        document.getElementById("imagen-producto").value = "";
    });
}

function guardarEdicion(){

    const id = document.getElementById("modal-id").value;
    const nombre = document.getElementById("modal-nombre").value;
    const precio = document.getElementById("modal-precio").value;
    const imagen = document.getElementById("modal-imagen").value;

    fetch("php/editar_producto.php", {
        method: "POST",
        headers:{
            "Content-Type":"application/x-www-form-urlencoded"
        },
        body:`id=${id}&nombre=${nombre}&precio=${precio}&imagen=${imagen}`
    })
    .then(res => res.text())
    .then(data => {

        mostrarMensaje(data, "info");

        cerrarModal();
        cargarProductosDesdeBD();
    });
}

function eliminarProducto(id, nombre){

    productoEliminarId = id;

    document.getElementById("modal-eliminar").style.display = "block";
    document.getElementById("producto-a-eliminar").innerText = nombre;

}

function cargarProductoEditar(id, nombre, precio, imagen){

    document.getElementById("modal-editar").style.display = "block";

    document.getElementById("modal-id").value = id;
    document.getElementById("modal-nombre").value = nombre;
    document.getElementById("modal-precio").value = precio;
    document.getElementById("modal-imagen").value = imagen;
}
function cerrarModal(){
    document.getElementById("modal-editar").style.display = "none";
}

window.onclick = function(event) {
    const modal = document.getElementById("modal-editar");

    if (event.target === modal) {
        modal.style.display = "none";
    }
}

function cerrarModalEliminar(){
    document.getElementById("modal-eliminar").style.display = "none";
    productoEliminarId = null;
}
function confirmarEliminar(){

    if(!productoEliminarId) return;

    fetch("php/eliminar_producto.php", {
        method: "POST",
        headers:{
            "Content-Type":"application/x-www-form-urlencoded"
        },
        body:`id=${productoEliminarId}`
    })
    .then(res => res.text())
    .then(data => {

        mostrarMensaje("Producto eliminado ✔", "error");

        cerrarModalEliminar();
        cargarProductosDesdeBD();
    });
}

function actualizarContadorCarrito(){

    const contador = document.getElementById("contador-carrito");

    const cantidad = carrito.reduce((total,item)=> total + item.cantidad,0);

    contador.textContent = cantidad;

    if(cantidad > 0){

        contador.style.display = "flex";

    }else{

        contador.style.display = "none";

    }

}