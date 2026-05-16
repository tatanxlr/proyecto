document.addEventListener("DOMContentLoaded", () => {
    cargarCarrito();
    cargarHistorial();
    cargarProductos();
    configurarNavegacion();

    document.getElementById("btn-finalizar").addEventListener("click", finalizarCompra);
    document.getElementById("buscador").addEventListener("input", filtrarProductos);
});

// Productos estáticos (puedes agregar más aquí)
let productos = [
    {
        Nombre: "Camiseta Azul",
        Precio: 20.000,
        Imagen: "images/azul.jpg"
    },
    {
        Nombre: "Pantalón Negro",
        Precio: 75.000,
        Imagen: "images/pantanegro.jpg"
    },
    {
        Nombre: "Zapatos Deportivos",
        Precio: 150.00,
        Imagen: "images/deportivos.jpg"
    },
];

let carrito = [];
let historial = [];
let productosFiltrados = [...productos];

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
            <h3>${producto.Nombre}</h3>
            <p>$${producto.Precio.toFixed(2)}</p>
            <button class="btn-agregar" data-nombre="${producto.Nombre}" data-precio="${producto.Precio}">
                Agregar al carrito
            </button>
        `;

        contenedor.appendChild(card);
    });

    // Eventos para agregar al carrito
    document.querySelectorAll(".btn-agregar").forEach(button => {
        button.addEventListener("click", () => {
            const nombre = button.getAttribute("data-nombre");
            const precio = parseFloat(button.getAttribute("data-precio"));
            agregarAlCarrito(nombre, precio);
        });
    });
}

// --- Carrito ---

function agregarAlCarrito(nombre, precio) {
    if (!nombre || typeof precio !== "number" || precio <= 0) {
        mostrarMensaje("Producto inválido, no se pudo agregar.", "error");
        return;
    }
    const index = carrito.findIndex(item => item.nombre === nombre);
    if (index !== -1) {
        carrito[index].cantidad += 1;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }
    guardarCarrito();
    mostrarCarrito();
    mostrarMensaje(`Se agregó "${nombre}" al carrito.`, "exito");
}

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

    document.querySelectorAll(".cantidad-input").forEach(input => {
        input.addEventListener("change", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            let val = parseInt(e.target.value);
            if (isNaN(val) || val < 1) {
                mostrarMensaje("Cantidad inválida. Se ajustó a 1.", "error");
                val = 1;
                e.target.value = val;
            }
            carrito[idx].cantidad = val;
            guardarCarrito();
            mostrarCarrito();
            mostrarMensaje(`Cantidad actualizada para "${carrito[idx].nombre}".`, "info");
        });
    });

    document.querySelectorAll(".btn-eliminar").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            eliminarDelCarrito(idx);
            mostrarMensaje("Producto eliminado del carrito.", "info");
        });
    });
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarrito();
    mostrarCarrito();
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
}

// --- Historial ---

function finalizarCompra() {
    if (carrito.length === 0) {
        mostrarMensaje("El carrito está vacío. Agrega productos antes de comprar.", "error");
        return;
    }
    mostrarMensaje("Compra realizada con éxito", "exito");

    historial.push({
        fecha: new Date().toLocaleString(),
        items: [...carrito],
        total: carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0)
    });
    guardarHistorial();

    carrito = [];
    guardarCarrito();
    mostrarCarrito();
    mostrarHistorial();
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
    document.querySelectorAll("header nav a").forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const seccion = link.getAttribute("href").substring(1);
            mostrarSeccion(seccion);
            actualizarNavActivo(seccion);
        });
    });
}

function mostrarSeccion(seccion) {
    document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
    document.getElementById(seccion).classList.add("activa");
}

function actualizarNavActivo(seccion) {
    document.querySelectorAll("header nav a").forEach(link => {
        link.classList.toggle("active", link.getAttribute("href").substring(1) === seccion);
    });
}

// --- Buscador ---

function filtrarProductos(e) {
    const texto = e.target.value.toLowerCase();
    productosFiltrados = productos.filter(p => p.Nombre.toLowerCase().includes(texto));
    mostrarProductos(productosFiltrados);
}
