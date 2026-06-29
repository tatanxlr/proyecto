<?php
include "conexion.php";

// eliminar protección por ahora

$id = $_POST["id"];

$sql = "DELETE FROM producto WHERE ID_Producto = $id";

if(mysqli_query($conn, $sql)){
    echo "Producto eliminado correctamente";
} else {
    echo "Error: " . mysqli_error($conn);
}
?>