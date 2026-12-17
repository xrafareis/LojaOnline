<?php
// Verifica se os dados foram enviados pelo formulário.
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Captura e protege os campos recebidos contra HTML.
    $nome = htmlspecialchars($_POST["nome"]);
    $email = htmlspecialchars($_POST["email"]);
    $assunto = htmlspecialchars($_POST["assunto"]);
    $mensagem = htmlspecialchars($_POST["mensagem"]);

    // Exibe os dados da mensagem enviada.
    echo "<h2>Mensagem Recebida</h2>";
    echo "<p><strong>Nome:</strong> $nome</p>";
    echo "<p><strong>Email:</strong> $email</p>";
    echo "<p><strong>Assunto:</strong> $assunto</p>";
    echo "<p><strong>Mensagem:</strong> $mensagem</p>";
} else {
    // Informa que o formulário não foi enviado por POST.
    echo "<p>Por favor, envie o formulário.</p>";
}

// Informa o redirecionamento e volta automaticamente para a página inicial.
echo "Você será redirecionado de volta para a página inicial em 30 segundos.";
echo "<meta http-equiv='refresh' content='30;url=index.html'>";
// Oferece um link manual caso o redirecionamento automático falhe.
echo "<p>Se você não for redirecionado automaticamente, <a href='index.html'>clique aqui</a>.</p>";