<?php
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

    // Descobre próximo ID de pedido
    $proximoId = 1001;
    if (($handle = fopen($arquivo, 'r')) !== false) {
        fgetcsv($handle, 2000, ",");
        while (($dados = fgetcsv($handle, 2000, ",")) !== false) {
            if (count($dados) < 1) continue;
            $idAtual = (int)$dados[0];
            if ($idAtual >= $proximoId) {
                $proximoId = $idAtual + 1;
            }
        }
        fclose($handle);
    }

    // Monta uma descrição resumida dos itens.
    $resumoItens = [];
    foreach ($itens as $item) {
        $qtd = (int)($item['quantidade'] ?? 1);
        $nomeProd = trim($item['nome'] ?? 'Produto');
        $precoProd = number_format((float)($item['preco'] ?? 0), 2, ',', '.');
        $resumoItens[] = "{$qtd}x {$nomeProd} (R$ {$precoProd})";
    }
    $textoItens = implode(' | ', $resumoItens);

    // Define data, hora e situação inicial do pedido.
    $dataHora = date('d/m/Y H:i');
    $status = 'Pedido Confirmado';

    // Registra o pedido no arquivo CSV.
    if (($handle = fopen($arquivo, 'a')) !== false) {
        fputcsv($handle, [$proximoId, $email, $nome, $dataHora, $textoItens, number_format($total, 2, '.', ''), $status]);
        fclose($handle);
    }

    // Retorna os dados do pedido criado.
    echo json_encode([
        'sucesso' => true,
        'pedido' => [
            'id' => $proximoId,
            'email' => $email,
            'nome' => $nome,
            'data' => $dataHora,
            'itens' => $textoItens,
            'total' => $total,
            'status' => $status
        ]
    ]);
    exit;
}

// Identifica o usuário cujos pedidos serão listados.
$emailFiltro = strtolower(trim($_GET['email'] ?? ($_SESSION['usuario_email'] ?? '')));
$pedidos = [];

// Busca no CSV os pedidos associados ao usuário.
if ($emailFiltro !== '' && ($handle = fopen($arquivo, 'r')) !== false) {
    fgetcsv($handle, 2000, ",");
    while (($dados = fgetcsv($handle, 2000, ",")) !== false) {
        if (count($dados) < 7) continue;
        if (strtolower(trim($dados[1])) === $emailFiltro) {
            $pedidos[] = [
                'id'     => trim($dados[0]),
                'email'  => trim($dados[1]),
                'nome'   => trim($dados[2]),
                'data'   => trim($dados[3]),
                'itens'  => trim($dados[4]),
                'total'  => (float)$dados[5],
                'status' => trim($dados[6])
            ];
        }
    }
    fclose($handle);
}

// Devolve a lista dos pedidos, começando pelo mais recente.
echo json_encode(['sucesso' => true, 'pedidos' => array_reverse($pedidos)]);
?>
