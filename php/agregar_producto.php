<?php
include "conexion.php";

$nombre = $_POST["nombre"];
$precio = $_POST["precio"];
$imagen = $_POST["imagen"];

$id_categoria = 1;
$id_proveedor = 1;

$sql = "INSERT INTO Producto
(Nombre, Precio, Imagen, ID_Categoria, ID_Proveedor)
VALUES
('$nombre', '$precio', '$imagen', '$id_categoria', '$id_proveedor')";

if(mysqli_query($conn, $sql)){
    echo "OK";
}else{
    echo "Error: " . mysqli_error($conn);
}
?>