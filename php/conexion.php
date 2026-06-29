<?php

$host = "localhost";
$usuario = "root";
$password = "";
$database = "ecommerce_db";

$conn = mysqli_connect($host, $usuario, $password, $database);

if(!$conn){
    die("Error de conexión");
}

?>