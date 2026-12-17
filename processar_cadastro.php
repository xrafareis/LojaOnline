<?php
// Inicia a sessão para autenticar o usuário após o cadastro.
session_start();

// Aceita o processamento somente por requisições POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: cadastro.html');
    exit;
}

// Normaliza os dados enviados pelo formulário.
$nome            = trim($_POST['nome'] ?? '');
$email           = strtolower(trim($_POST['email'] ?? ''));
$cpf             = trim($_POST['cpf'] ?? '');
$data_nascimento = trim($_POST['data_nascimento'] ?? '');
$genero          = trim($_POST['genero'] ?? '');
$senha           = trim($_POST['senha'] ?? '');

// Impede o cadastro quando faltam campos obrigatórios.
if ($nome === '' || $email === '' || $senha === '') {
    echo "<script>alert('Preencha todos os campos obrigatórios!'); window.location.href='cadastro.html';</script>";
    exit;
}

// Define o arquivo de usuários e garante sua estrutura inicial.
$arquivo = __DIR__ . '/usuarios.csv';

// Garante que o arquivo exista com cabeçalho
if (!file_exists($arquivo)) {
    file_put_contents($arquivo, "ID,Nome,Email,CPF,Data_Nascimento,Genero,Senha\n");
}

// Prepara o próximo ID e verifica se o e-mail já existe.
$proximoId = 1;
$emailExiste = false;

// Percorre os usuários cadastrados no CSV.
if (($handle = fopen($arquivo, 'r')) !== false) {
    $cabecalho = fgetcsv($handle, 1000, ",");
    while (($dados = fgetcsv($handle, 1000, ",")) !== false) {
        if (count($dados) < 3) continue;
        $idAtual = (int)$dados[0];
        if ($idAtual >= $proximoId) {
            $proximoId = $idAtual + 1;
        }
        if (strtolower(trim($dados[2])) === $email) {
            $emailExiste = true;
        }
    }
    fclose($handle);
}

// Bloqueia o cadastro de um e-mail já utilizado.
if ($emailExiste) {
    echo "<script>alert('Este e-mail já está cadastrado! Faça login.'); window.location.href='login.html';</script>";
    exit;
}

// Grava o novo usuário no arquivo CSV.
if (($handle = fopen($arquivo, 'a')) !== false) {
    fputcsv($handle, [$proximoId, $nome, $email, $cpf, $data_nascimento, $genero, $senha]);
    fclose($handle);
}

// Inicia a sessão do usuário recém-cadastrado.
$_SESSION['usuario_id']    = $proximoId;
$_SESSION['usuario_nome']  = $nome;
$_SESSION['usuario_email'] = $email;

// Prepara os dados seguros para a confirmação em JavaScript.
$nomeJs  = json_encode($nome);
$emailJs = json_encode($email);

// Salva o usuário no navegador, confirma o cadastro e redireciona.
echo "<script>
    localStorage.setItem('estacio_usuario', JSON.stringify({ id: {$proximoId}, nome: {$nomeJs}, email: {$emailJs} }));
    alert('Cadastro realizado com sucesso! Bem-vindo(a), ' + {$nomeJs} + '!');
    window.location.href = 'index.html';
</script>";
exit;
?>
