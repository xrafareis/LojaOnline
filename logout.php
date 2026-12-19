<?php
// Inicia o acesso à sessão atual.
session_start();

// Remove todas as variáveis armazenadas na sessão.
session_unset();

// Encerra a sessão no servidor.
session_destroy();

// Limpa os dados locais do usuário e redireciona para a página inicial.
echo "<script>
    localStorage.removeItem('estacio_usuario');
    window.location.href = 'index.html';
</script>";
exit;
?>
