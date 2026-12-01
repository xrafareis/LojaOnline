<?php
// Inicializa um array vazio para armazenar os produtos lidos do CSV
$produtos = [];

$csvFile = "produtos.csv";

if (file_exists($csvFile)) {
    // Lê o conteúdo e remove o BOM do UTF-8 se existir
    $conteudo = file_get_contents($csvFile);
    $conteudo = preg_replace('/^\xEF\xBB\xBF/', '', $conteudo);
    $linhas = explode("\n", str_replace("\r", "", $conteudo));
    
    // Pula o cabeçalho (linha 0) e percorre as demais
    for ($i = 1; $i < count($linhas); $i++) {
        $linha = trim($linhas[$i]);
        if (empty($linha)) continue;
        
        // Faz o parse correto considerando vírgulas e aspas
        $data = str_getcsv($linha);
        
        if (count($data) < 6) continue;
        
        $id         = trim($data[0]);
        $nome       = trim($data[1]);
        $descricao  = trim($data[2]);
        $preco      = trim($data[3]);
        $imagemNome = trim($data[4]);
        $categoria  = trim($data[5]);

        // Tratamento da pasta de imagens
        $imagensDir = __DIR__ . DIRECTORY_SEPARATOR . 'Imagens';
        if (is_dir($imagensDir)) {
            $files = scandir($imagensDir);
            $found = null;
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

        $produtos[] = [
            "id"        => $id,
            "nome"      => $nome,
            "descricao" => $descricao,
            "preco"     => $preco,
            "imagem"    => $imagemNome,
            "categoria" => $categoria
        ];
    }
}

// Define o header para JSON com charset e retorna
header('Content-Type: application/json; charset=utf-8');
echo json_encode($produtos);
?>