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
// --- Productos ---

function cargarProductos() {
    mostrarProductos(productosFiltrados);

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
                      data-id="${producto.ID_Producto}"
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
                        data-imagen="${producto.Imagen}"
                        data-stock="${producto.Stock}"> 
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
              parseInt(button.dataset.id),
        button.dataset.nombre,
              parseFloat(button.dataset.precio)
);

        });

    });

    // ---Eventos botón Editar---
    document.querySelectorAll(".btn-editar").forEach(button => {

        button.addEventListener("click", () => {

            cargarProductoEditar(
                button.dataset.id,
                button.dataset.nombre,
                button.dataset.precio,
                button.dataset.imagen,
                button.dataset.stock
                
            );

        });

    });

}
}
// ---Buscador de productos ---
function filtrarProductos(e) {
    const textoBusqueda = e.target.value.toLowerCase().trim();
    
    // Filtrar el arreglo global basado en el nombre del producto
    productosFiltrados = productos.filter(producto => 
        producto.Nombre.toLowerCase().includes(textoBusqueda)
    );
    
    // Volver a renderizar las tarjetas con los productos que coinciden
    mostrarProductos(productosFiltrados);
}

