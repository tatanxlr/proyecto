<?php

session_start();
include "conexion.php";

$json = file_get_contents("php://input");
$datos = json_decode($json, true);

if (!$datos) {
    die("ERROR_DATOS");
}

$carrito = $datos["carrito"];
$total = $datos["total"];

$idCliente = isset($_SESSION["id"]) ? $_SESSION["id"] : 1;

mysqli_begin_transaction($conn);

try {

    $estado = "Pendiente";

    $sqlPedido = "INSERT INTO Pedido
    (ID_Cliente, Fecha_Pedido, Estado_Pedido, Total_Pedido)
    VALUES (?, NOW(), ?, ?)";

    $stmt = mysqli_prepare($conn, $sqlPedido);

    mysqli_stmt_bind_param($stmt, "isd", $idCliente, $estado, $total);

    mysqli_stmt_execute($stmt);

    $idPedido = mysqli_insert_id($conn);

    foreach ($carrito as $item) {

        $idProducto = $item["id"];
        $cantidad = $item["cantidad"];
        $precio = $item["precio"];

        // Consultar stock actual
        $consulta = mysqli_prepare($conn,
            "SELECT Stock FROM Producto WHERE ID_Producto=?");

        mysqli_stmt_bind_param($consulta, "i", $idProducto);
        mysqli_stmt_execute($consulta);

        $resultado = mysqli_stmt_get_result($consulta);
        $producto = mysqli_fetch_assoc($resultado);

        if (!$producto) {
            throw new Exception("Producto inexistente");
        }

        if ($producto["Stock"] < $cantidad) {
            throw new Exception("Stock insuficiente");
        }

        // Guardar detalle
        $detalle = mysqli_prepare($conn,
            "INSERT INTO Detalle_Pedido
            (ID_Pedido, ID_Producto, Cantidad, Precio_Unitario)
            VALUES (?,?,?,?)");

        mysqli_stmt_bind_param(
            $detalle,
            "iiid",
            $idPedido,
            $idProducto,
            $cantidad,
            $precio
        );

        mysqli_stmt_execute($detalle);

        // Descontar stock
        $update = mysqli_prepare($conn,
            "UPDATE Producto
             SET Stock = Stock - ?
             WHERE ID_Producto=?");

        mysqli_stmt_bind_param(
            $update,
            "ii",
            $cantidad,
            $idProducto
        );

        mysqli_stmt_execute($update);
    }

    mysqli_commit($conn);

    echo "Compra guardada en MySQL ✔";

} catch (Exception $e) {

    mysqli_rollback($conn);

    http_response_code(500);

    echo "ERROR: " . $e->getMessage();
}

?>