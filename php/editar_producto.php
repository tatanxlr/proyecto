<?php

include "conexion.php";

$id = $_POST["id"];
$nombre = $_POST["nombre"];
$precio = $_POST["precio"];
$stock = $_POST["stock"];
$imagen = $_POST["imagen"];

if(!$id || !$nombre || !$precio || $stock === ""){
    echo "Faltan datos";
    exit;
}

$sql = "UPDATE Producto
SET
    Nombre='$nombre',
    Precio='$precio',
    Stock='$stock',
    Imagen='$imagen'
WHERE ID_Producto=$id";

if(mysqli_query($conn, $sql)){
    echo "Producto actualizado correctamente";
}else{
    echo "Error: " . mysqli_error($conn);
}

?>