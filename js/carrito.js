function mostrarCarrito() {
    const lista = document.getElementById("lista-carrito");
    const total = document.getElementById("total");

    lista.innerHTML = "";
    let suma = 0;

    carrito.forEach((item, index) => {
        const li = document.createElement("li");

        li.classList.add("item-carrito");

li.innerHTML = `
    <div class="carrito-info">

        <h4>${item.nombre}</h4>

        <p>
            Precio:
            <strong>
                $${item.precio.toLocaleString("es-CO")}
            </strong>
        </p>

        <div class="cantidad">

            <span>Cantidad:</span>

            <input
                type="number"
                min="1"
                value="${item.cantidad}"
                data-index="${index}"
                class="cantidad-input">

        </div>

        <p class="subtotal">

            Subtotal:
            <strong>

                $${(item.precio * item.cantidad).toLocaleString("es-CO")}

            </strong>

        </p>

    </div>

    <button
        data-index="${index}"
        class="btn-eliminar">

        🗑 Eliminar

    </button>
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


function agregarAlCarrito(id, nombre, precio) {

    const producto = productos.find(p => p.ID_Producto == id);

    if (producto && producto.Stock <= 0) {
        mostrarMensaje("Este producto está agotado", "error");
        return;
    }

    const index = carrito.findIndex(item => item.id == id);

    if (index !== -1) {

        carrito[index].cantidad++;

    } else {

        carrito.push({
            id: id,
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

        lista.innerHTML = `
            <div class="historial-vacio">
                🧾
                <h3>No hay compras realizadas</h3>
                <p>Cuando finalices una compra aparecerá aquí.</p>
            </div>
        `;

        return;
    }

    historial.forEach((compra, index) => {

        const card = document.createElement("div");

        card.classList.add("card-historial");

        card.innerHTML = `

            <h3>🧾 Compra #${index + 1}</h3>

            <p>
                <strong>📅 Fecha:</strong><br>
                ${compra.fecha}
            </p>

            <hr>

            <p><strong>Productos</strong></p>

            <ul>

                ${compra.items.map(item => `
                    <li>
                        ${item.nombre}
                        <strong>x${item.cantidad}</strong>
                    </li>
                `).join("")}

            </ul>

            <hr>

            <p class="total-compra">

                💰 Total:
                <strong>

                    $${compra.total.toLocaleString("es-CO")}

                </strong>

            </p>

        `;

        lista.appendChild(card);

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