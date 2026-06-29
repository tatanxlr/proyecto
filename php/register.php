<?php
include "conexion.php";

$nombre = $_POST["nombre"];
$correo = $_POST["correo"];
$password = password_hash($_POST["password"], PASSWORD_DEFAULT);

mysqli_query($conn, "INSERT INTO Usuario (Nombre, Correo, Password)
VALUES ('$nombre', '$correo', '$password')");

echo "OK";
?>