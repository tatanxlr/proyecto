<?php
session_start();
include "conexion.php";

// Leer el JSON asíncrono del frontend
$json = file_get_contents('php://input');
$datos = json_decode($json, true);

// Validar que los índices existan de forma segura
if (!isset($datos["correo"]) || !isset($datos["password"])) {
    die("ERROR");
}

$correo = trim($datos["correo"]);
$password = trim($datos["password"]);

// 🛡️ SENTENCIA PREPARADA: Elimina por completo el riesgo de inyección SQL
$sql = "SELECT Nombre, Rol FROM Cliente WHERE Correo_Electronico = ? AND Contrasena = ?";
$stmt = mysqli_prepare($conn, $sql);

if ($stmt) {
    // Vincular los datos como cadenas de texto ('ss')
    mysqli_stmt_bind_param($stmt, "ss", $correo, $password);
    mysqli_stmt_execute($stmt);
    $resultado = mysqli_stmt_get_result($stmt);

    if (mysqli_num_rows($resultado) > 0) {
        $usuario = mysqli_fetch_assoc($resultado);

        $_SESSION["usuario"] = $usuario["Nombre"];
        $_SESSION["rol"] = $usuario["Rol"];
        
        // Simulación para las pruebas: guardamos un ID fijo si no existe en BD
        $_SESSION["id"] = 1; 

        echo "OK|" . $usuario["Rol"];
    } else {
        echo "ERROR";
    }
    mysqli_stmt_close($stmt);
} else {
    echo "ERROR_SQL";
}
mysqli_close($conn);
?>
