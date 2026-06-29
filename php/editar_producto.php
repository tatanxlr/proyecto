<?php
include "conexion.php";

$id = $_POST["id"];
$nombre = $_POST["nombre"];
$precio = $_POST["precio"];
$imagen = $_POST["imagen"];

if(!$id || !$nombre || !$precio){
    echo "Faltan datos";
    exit;
}

$sql = "UPDATE producto 
        SET Nombre='$nombre', Precio='$precio', Imagen='$imagen'
        WHERE ID_Producto=$id";

if(mysqli_query($conn, $sql)){
    echo "Producto actualizado correctamente";
} else {
    echo "Error: " . mysqli_error($conn);
}
?>