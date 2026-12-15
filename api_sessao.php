<?php
// Inicia a sessão e define a resposta da API como JSON.
session_start();
header('Content-Type: application/json; charset=utf-8');

// Retorna os dados do usuário quando ele estiver autenticado.
if (isset($_SESSION['usuario_email']) && isset($_SESSION['usuario_nome'])) {
    echo json_encode([
        'logado' => true,
        'usuario' => [
            'id'    => $_SESSION['usuario_id'] ?? '',
            'nome'  => $_SESSION['usuario_nome'],
            'email' => $_SESSION['usuario_email']
        ]
    ]);
} else {
    // Indica que não há usuário autenticado na sessão.
    echo json_encode(['logado' => false]);
}
?>
