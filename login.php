<?php
// Inicia a sessão para armazenar os dados do usuário autenticado.
session_start();

// Permite o login somente por requisições POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: login.html');
    exit;
}

// Obtém e normaliza os dados enviados pelo formulário.
$usuarioInput = strtolower(trim($_POST['usuario'] ?? ''));
$senhaInput   = trim($_POST['senha'] ?? '');

// Define o caminho do cadastro e prepara a variável de autenticação.
$arquivo = __DIR__ . '/usuarios.csv';
$usuarioEncontrado = null;

// Abre o CSV e procura por um usuário compatível.
if (file_exists($arquivo) && ($handle = fopen($arquivo, 'r')) !== false) {
    fgetcsv($handle, 1000, ","); // pula cabeçalho
    while (($dados = fgetcsv($handle, 1000, ",")) !== false) {
        if (count($dados) < 7) continue;
        // Extrai os campos relevantes de cada registro.
        $id    = trim($dados[0]);
        $nome  = trim($dados[1]);
        $email = strtolower(trim($dados[2]));
        $cpf   = trim($dados[3]);
        $senha = trim($dados[6]);

        // Permite entrar com E-mail, Nome ou CPF (ou 'admin')
        $matchUsuario = (
            $email === $usuarioInput ||
            strtolower($nome) === $usuarioInput ||
            $cpf === $usuarioInput ||
            ($usuarioInput === 'admin' && $email === 'admin@estaciogamer.com')
        );

        // Confirma a combinação de usuário e senha.
        if ($matchUsuario && $senha === $senhaInput) {
            $usuarioEncontrado = [
                'id'    => $id,
                'nome'  => $nome,
                'email' => $email
            ];
            break;
        }
    }
    fclose($handle);
}

// Se encontrou o usuário, salva os dados da sessão e redireciona.
if ($usuarioEncontrado) {
    $_SESSION['usuario_id']    = $usuarioEncontrado['id'];
    $_SESSION['usuario_nome']  = $usuarioEncontrado['nome'];
    $_SESSION['usuario_email'] = $usuarioEncontrado['email'];

    // Guarda o usuário no navegador e volta para a página inicial.
    $userJson = json_encode($usuarioEncontrado);
    echo "<script>
        localStorage.setItem('estacio_usuario', JSON.stringify({$userJson}));
        window.location.href = 'index.html';
    </script>";
    exit;
} else {
    // Informa falha de autenticação e retorna ao formulário.
    echo "<script>
        alert('Usuário ou senha incorretos! Verifique seus dados ou cadastre-se.');
        window.location.href = 'login.html';
    </script>";
    exit;
}
?>
