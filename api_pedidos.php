// Inicia a sessão e informa que a resposta será em JSON.
session_start();
header('Content-Type: application/json; charset=utf-8');

// Garante que o arquivo de pedidos exista.
$arquivo = __DIR__ . '/pedidos.csv';
if (!file_exists($arquivo)) {
    file_put_contents($arquivo, "ID_Pedido,Usuario_Email,Usuario_Nome,Data,Itens,Total,Status\n");
}

// Define a ação solicitada pela requisição.
$acao = $_GET['acao'] ?? ($_POST['acao'] ?? 'listar');

// Processa o salvamento de um novo pedido.
if ($acao === 'salvar' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    // Decodifica os dados enviados no corpo da requisição.
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        echo json_encode(['sucesso' => false, 'mensagem' => 'Dados inválidos.']);
        exit;
    }

    // Extrai usuário, itens e total do pedido.
    $email = strtolower(trim($input['email'] ?? ($_SESSION['usuario_email'] ?? '')));
    $nome  = trim($input['nome'] ?? ($_SESSION['usuario_nome'] ?? ''));
    $itens = $input['itens'] ?? [];
    $total = (float)($input['total'] ?? 0);

    // Valida se há usuário identificado e produtos no carrinho.
    if ($email === '' || empty($itens)) {
        echo json_encode(['sucesso' => false, 'mensagem' => 'Usuário não logado ou carrinho vazio.']);
        exit;
    }