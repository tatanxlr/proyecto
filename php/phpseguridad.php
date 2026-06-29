<?php

session_start();

function soloAdmin(){

    if(!isset($_SESSION["rol"]) || $_SESSION["rol"] !== "admin"){
        echo "NO AUTORIZADO";
        exit;
    }

}

?>