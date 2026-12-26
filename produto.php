<?php
// Obtém o identificador do produto pela URL.
$produto_id = isset($_GET['id']) ? trim($_GET['id']) : null;
$produto_encontrado = null;

// Procura o produto no arquivo CSV.
if ($produto_id !== null && file_exists('produtos.csv')) {
    if (($handle = fopen('produtos.csv', 'r')) !== FALSE) {
        fgetcsv($handle, 1000, ",");
        
        while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
            if (count($data) < 6) continue;
            
            // Extrai os dados da linha encontrada.
            $id         = trim($data[0]);
            $nome       = $data[1];
            $descricao  = $data[2];
            $preco      = $data[3];
            $imagemNome = $data[4];
            $categoria  = $data[5];

            if ($id == $produto_id) {
                // Localiza o nome real da imagem na pasta.
                $imagensDir = __DIR__ . DIRECTORY_SEPARATOR . 'Imagens';
                if (is_dir($imagensDir)) {
                    $files = scandir($imagensDir);
                    $found = null;
                    // Normaliza nomes para comparação entre arquivos.
                    $normalize = function($s) {
                        $s = mb_strtolower(trim($s));
                        $s = iconv('UTF-8', 'ASCII//TRANSLIT', $s);
                        $s = preg_replace('/[^a-z0-9\.]/', '', $s);
                        return $s;
                    };
                    $target = $normalize($imagemNome);
                    foreach ($files as $f) {
                        if (in_array($f, array('.', '..'))) continue;
                        if ($normalize($f) === $target) { $found = $f; break; }
                    }
                    if ($found) $imagemNome = $found;
                }

                // Monta os dados completos do produto.
                $produto_encontrado = [
                    "id"         => $id,
                    "nome"       => $nome,
                    "descricao"  => $descricao,
                    "preco"      => $preco,
                    "imagemNome" => $imagemNome,
                    "imagem"     => 'Imagens/' . $imagemNome,
                    "categoria"  => $categoria
                ];
                break;
            }
        }
        fclose($handle);
    }
}

// Exibe erro e encerra quando o produto não existe.
if (!$produto_encontrado) {
    echo "<h2 style='text-align:center; margin-top:50px;'>Produto não encontrado!</h2><br><p style='text-align:center;'><a href='index.html'>Voltar para a loja</a></p>";
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<!-- Configurações da página e folha de estilos -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?php echo htmlspecialchars($produto_encontrado['nome']); ?> - ESTÁCIO GAMER</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<!-- Cabeçalho com logo, busca e acesso à conta -->
<header class="topo">
  <a href="index.html" class="logo"><img src="img/logo.jpg" alt="ESTÁCIO GAMER" width="200" height="100"></a>
<!-- Campo de pesquisa de produtos -->
<div class="caixa-busca">
  <input type='text' id='searchInput' class="busca" placeholder='Estou procurando por...'>
  <button class="botao-buscar" onclick='searchProducts()'>Buscar</button>
</div>
<!-- Links de login, cadastro e carrinho -->
<div class="conta">
  <strong><a href="login.html" class="conta2">Entre</a> ou <a href="cadastro.html" class="conta2">Cadastre-se</a></strong>
  <a href="carrinho.html" class="carrinho">🛒 Carrinho</a>
</div>
</header>
<!-- Navegação principal por categorias -->
<nav class="menu">
  <div class="menu-item">
    <a href="#" data-categoria="">☰ TODOS OS DEPARTAMENTOS ▾</a>
<!-- Submenu com os departamentos disponíveis -->
    <div class="submenu">
      <a href="#" data-categoria="Controles">Controles</a>
      <a href="#" data-categoria="Headset">Fones</a>
      <a href="#" data-categoria="CPU">Gabinetes</a>
      <a href="#" data-categoria="Monitor">Monitor</a>
      <a href="#" data-categoria="Mouse">Mouse</a>
      <a href="#" data-categoria="Mousepad">Mousepad</a>
      <a href="#" data-categoria="Processador">Processador</a>
      <a href="#" data-categoria="Suporte">Suporte</a>
      <a href="#" data-categoria="Teclado">Teclado</a>
      <a href="#" data-categoria="Webcam">Webcam</a>
    </div>
  </div>
<!-- Menu com as categorias disponíveis -->
  <a href="#" data-categoria="Processador">PROCESSADOR</a>
  <a href="#" data-categoria="Monitor">MONITOR</a>
  <a href="#" data-categoria="Mouse">MOUSE</a>
  <a href="#" data-categoria="Teclado">TECLADO</a>
  <a href="#" data-categoria="Headset">FONES</a>
</nav>
<!-- Layout principal com foto e dados do produto -->
<main class="conteudo-principal">
<table class="tabela-produto-layout">
    <tr>
<!-- Exibe a imagem do produto -->
      <td class="coluna-foto">
        <img src="<?php echo htmlspecialchars($produto_encontrado['imagem']); ?>" alt="<?php echo htmlspecialchars($produto_encontrado['nome']); ?>">
      </td>

<!-- Exibe nome, categoria, preço e opções de compra -->
        <td class="coluna-info">
        <h1><?php echo htmlspecialchars($produto_encontrado['nome']); ?></h1>
        <p class="codigo-produto">Categoria: <?php echo htmlspecialchars($produto_encontrado['categoria']); ?></p>
        
        <div class="preco-container">
          <span class="preco-atual">Por: R$ <?php echo number_format((float)$produto_encontrado['preco'], 2, ',', '.'); ?></span>
          <span class="pagamento-avista">À vista no PIX com 10% de desconto</span>
        </div>

<!-- Permite escolher a quantidade da compra -->
        <div class="opcoes-compra">
          <label for="quantidade" style="color: #444; font-weight: bold;">Qtd:</label>
          <input type="number" id="quantidade" name="quantidade" value="1" min="1" max="10">
        </div>

<!-- Adiciona o produto ao carrinho ao comprar -->
        <div class="botoes-acao">
          <button type="button" class="btn-comprar" onclick='adicionarProdutoPagina(<?php echo json_encode($produto_encontrado["id"]); ?>, <?php echo json_encode($produto_encontrado["nome"]); ?>, <?php echo (float)$produto_encontrado["preco"]; ?>, <?php echo json_encode($produto_encontrado["imagemNome"]); ?>, <?php echo json_encode($produto_encontrado["categoria"]); ?>, true)'>COMPRAR AGORA</button>
        </div>
      </td>
    </tr>
  </table>

<!-- Apresenta a descrição técnica do produto -->
  <section class="produto-descricao-tecnica">
    <h2>Descrição do Produto</h2>
    <p><?php echo nl2br(htmlspecialchars($produto_encontrado['descricao'])); ?></p>
  </section>
</main>
<!-- Rodapé da página -->
<footer>
<div class="footer-container">
<!-- Identidade visual no rodapé -->
<div class="footer-col">
  <img src="img/logo2.jpg" alt="Logo da Loja" class="logo">
</div>
<!-- Links da central de ajuda -->
<div class="footer-col">
  <h4>Central de Ajuda</h4>
    <ul>
      <li><a href="contato.html">Fale Conosco</a></li>
      <li><a href="rastreio.html"">Rastrear Pedido</a></li>
      <li><a href="trocas_devolucoes.html">Trocas e Devoluções</a></li>
      <li><a href="faq.html">Perguntas Frequentes (FAQ)</a></li>
    </ul>
</div>
<!-- Redes sociais da loja -->
<div class="footer-col">
  <h4>Siga-nos</h4>
    <br><br>
  <a href="#"><img src="img/tiktok.svg" alt="TikTok"></a>
  <a href="#"><img src="img/facebook.png" alt="Facebook"></a>
  <a href="#"><img src="img/youtube.png" alt="YouTube"></a>
  <a href="#"><img src="img/instagram.png" alt="Instagram"></a>
</div>
<!-- Formas de pagamento aceitas -->
<div class="footer-col">
  <h4>Formas de Pagamento</h4>
    <p>Aceitamos as principais formas de pagamento:</p>
    <br><img src="img/pagamentos.png" alt="Formas de Pagamento" width="300">
</div>
</div>
<!-- Direitos autorais -->
<div class="footer-bottom">
  <p>&copy; 2026 Estácio Gamer - Todos os direitos reservados.</p>
</div>
</footer>
<!-- Carrega os scripts gerais da página -->
<script src='scripts.js'></script>
</body>
</html>
