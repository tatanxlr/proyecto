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
    const stock = document.getElementById("modal-stock").value;
    const imagen = document.getElementById("modal-imagen").value;

    fetch("php/editar_producto.php", {

        method:"POST",

        headers:{
            "Content-Type":"application/x-www-form-urlencoded"
        },

        body:
        `id=${id}&nombre=${encodeURIComponent(nombre)}&precio=${precio}&stock=${stock}&imagen=${encodeURIComponent(imagen)}`

    })

    .then(res => res.text())

    .then(data => {

        mostrarMensaje(data,"exito");

        cerrarModal();

        cargarProductosDesdeBD();

    });

}

function cargarProductoEditar(id, nombre, precio, imagen, stock){

    document.getElementById("modal-editar").style.display = "block";

    document.getElementById("modal-id").value = id;
    document.getElementById("modal-nombre").value = nombre;
    document.getElementById("modal-precio").value = precio;
    document.getElementById("modal-imagen").value = imagen;
    document.getElementById("modal-stock").value = stock;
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

function eliminarProducto(id, nombre){

    productoEliminarId = id;

    document.getElementById("modal-eliminar").style.display = "block";
    document.getElementById("producto-a-eliminar").innerText = nombre;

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
