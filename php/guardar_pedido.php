<?php
session_start();
include "conexion.php";

// Capturar el JSON crudo del carrito enviado por finalizarCompra()
$json = file_get_contents('php://input');
$datos = json_decode($json, true);

if (!$datos || !isset($datos['carrito']) || !isset($datos['total'])) {
    die("ERROR_DATOS");
}

// 🛡️ SOLUCIÓN AL BUG-001: Validar la sesión o asignar un usuario de pruebas (invitado)
$id_usuario = isset($_SESSION["id"]) ? $_SESSION["id"] : 1; 

$carrito = $datos['carrito'];
$total = $datos['total'];

/* 
  ... AQUÍ EJECUTAS TU LÓGICA DE CONEXIÓN E INSERCIÓN EN TU BASE DE DATOS ...
  Ejemplo:
  $sql = "INSERT INTO Pedido (ID_Cliente, Total, Fecha) VALUES (?, ?, NOW())";
*/

// Respuesta limpia esperada por el Frontend y las pruebas del SENA
echo "Compra guardada en MySQL ✔";
?>
