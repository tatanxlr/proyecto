document.addEventListener("DOMContentLoaded", () => {
    cargarProductos();
});

function cargarProductos(){

    fetch("../php/obtener_productos.php")
    .then(res => res.json())
    .then(data => {

        const tabla = document.getElementById("tabla-productos");

        tabla.innerHTML = "";

        data.forEach(producto => {

            tabla.innerHTML += `
            
            <tr>

                <td>${producto.ID_Producto}</td>

                <td>${producto.Nombre}</td>

                <td>$${producto.Precio}</td>

                <td>${producto.Stock}</td>

                <td>

    <button onclick="editarProducto(
        ${producto.ID_Producto},
        '${producto.Nombre}',
        '${producto.Precio}',
        '${producto.Stock}'
    )">
        Editar
    </button>

    <button onclick="eliminarProducto(${producto.ID_Producto})">
        Eliminar
    </button>

</td>

            </tr>
            `;
        });

    });

}

function agregarProducto(){

    const nombre = document.getElementById("nombre").value;

    const precio = document.getElementById("precio").value;

    const stock = document.getElementById("stock").value;

    const imagen = document.getElementById("imagen").value;

    fetch("../php/agregar_producto.php", {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            nombre,
            precio,
            stock,
            imagen
        })

    })
    .then(res => res.text())
    .then(data => {

        alert(data);

        cargarProductos();

    });

}

function eliminarProducto(id){

    fetch("../php/eliminar_producto.php?id=" + id)
    .then(res => res.text())
    .then(data => {

        alert(data);

        cargarProductos();

    });


}function editarProducto(id, nombre, precio, stock){

    const nuevoNombre = prompt("Nuevo nombre:", nombre);

    const nuevoPrecio = prompt("Nuevo precio:", precio);

    const nuevoStock = prompt("Nuevo stock:", stock);

    fetch("../php/editar_producto.php", {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            id:id,
            nombre:nuevoNombre,
            precio:nuevoPrecio,
            stock:nuevoStock
        })

    })
    .then(res => res.text())
    .then(data => {

        alert(data);

        cargarProductos();

    });

}