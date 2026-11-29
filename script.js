// Array que armazenará os produtos carregados
let produtos = [];

// Chave do carrinho no localStorage
const CART_KEY = 'estacio_carrinho';
const USER_KEY = 'estacio_usuario';

// ================= GERENCIAMENTO DE SESSÃO / USUÁRIO =================
// Recupera os dados do usuário armazenados no navegador.
function getUsuarioLogado() {
    try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

// Atualiza os links da área da conta e a quantidade no carrinho.
function atualizarHeaderUsuario() {
    const contaDiv = document.querySelector('.conta');
    if (!contaDiv) return;

    const usuario = getUsuarioLogado();
    const carrinho = getCarrinho();
    const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
    const badgeCarrinho = totalItens > 0 ? ` (${totalItens})` : '';

    if (usuario && usuario.nome) {
        const primeiroNome = usuario.nome.split(' ')[0];
        contaDiv.innerHTML = `
            <div class="usuario-dropdown" id="usuarioDropdown">
                <span class="usuario-btn" onclick="toggleUsuarioMenu()">👤 Olá, ${escapeHtml(primeiroNome)} ▾</span>
                <div class="usuario-menu">
                    <a href="meus_pedidos.html">📦 Meus Pedidos</a>
                    <a href="logout.php" onclick="fazerLogout(event)">🚪 Sair</a>
                </div>
            </div>
            <a href="carrinho.html" class="carrinho">🛒 Carrinho${badgeCarrinho}</a>
        `;
    } else {
        contaDiv.innerHTML = `
            <strong><a href="login.html" class="conta2">Entre</a> ou <a href="cadastro.html" class="conta2">Cadastre-se</a></strong>
            <a href="carrinho.html" class="carrinho">🛒 Carrinho${badgeCarrinho}</a>
        `;
    }
}

// Abre ou fecha o menu suspenso do usuário.
function toggleUsuarioMenu() {
    const el = document.getElementById('usuarioDropdown');
    if (el) el.classList.toggle('ativo');
}

// Remove os dados locais do usuário antes de acessar o logout PHP.
function fazerLogout(e) {
    localStorage.removeItem(USER_KEY);
    // Deixa seguir para logout.php para limpar a sessão PHP também
}

// Converte texto para conteúdo seguro exibido no HTML.
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Sincroniza sessão PHP caso esteja rodando no Apache/XAMPP
function sincronizarSessaoPHP() {
    fetch('api_sessao.php')
        .then(res => res.ok ? res.json() : null)
        .then(data => {
            if (data && data.logado && data.usuario) {
                localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));
                atualizarHeaderUsuario();
            }
        })
        .catch(() => {
            // Caso abra sem PHP (apenas HTML local), mantém o localStorage normalmente
        });
}

// ================= GERENCIAMENTO DO CARRINHO =================
// Recupera os itens do carrinho salvo no navegador.
function getCarrinho() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

// Salva o carrinho e atualiza o cabeçalho da página.
function salvarCarrinho(carrinho) {
    localStorage.setItem(CART_KEY, JSON.stringify(carrinho));
    atualizarHeaderUsuario();
}

// Busca um produto e adiciona uma quantidade ao carrinho.
function adicionarAoCarrinhoPorId(id, quantidade = 1) {
    const qtd = parseInt(quantidade, 10) || 1;
    const prod = produtos.find(p => String(p.id) === String(id));
    if (!prod) {
        alert('Produto não encontrado.');
        return;
    }

    const carrinho = getCarrinho();
    const existente = carrinho.find(item => String(item.id) === String(id));

    if (existente) {
        existente.quantidade += qtd;
    } else {
        carrinho.push({
            id: prod.id,
            nome: prod.nome,
            preco: parseFloat(prod.preco),
            imagem: prod.imagem || 'default.png',
            categoria: prod.categoria || '',
            quantidade: qtd
        });
    }

    salvarCarrinho(carrinho);
    alert(`"${prod.nome}" (${qtd}x) foi adicionado ao carrinho!`);
}

// Função usada na página produto.php onde os dados já estão na tela
// Adiciona ao carrinho os dados fornecidos pela página do produto.
function adicionarProdutoPagina(id, nome, preco, imagem, categoria, redirecionarParaCarrinho = false) {
    const qtdInput = document.getElementById('quantidade');
    const qtd = qtdInput ? (parseInt(qtdInput.value, 10) || 1) : 1;

    const carrinho = getCarrinho();
    const existente = carrinho.find(item => String(item.id) === String(id));

    if (existente) {
        existente.quantidade += qtd;
    } else {
        carrinho.push({
            id: String(id),
            nome: nome,
            preco: parseFloat(preco),
            imagem: imagem,
            categoria: categoria,
            quantidade: qtd
        });
    }

    salvarCarrinho(carrinho);

    if (redirecionarParaCarrinho) {
        window.location.href = 'carrinho.html';
    } else {
        alert(`"${nome}" (${qtd}x) foi adicionado ao carrinho!`);
    }
}

// Incrementa ou reduz a quantidade de um item do carrinho.
function alterarQuantidadeCarrinho(id, delta) {
    const carrinho = getCarrinho();
    const index = carrinho.findIndex(item => String(item.id) === String(id));
    if (index === -1) return;

    carrinho[index].quantidade += delta;
    if (carrinho[index].quantidade <= 0) {
        carrinho.splice(index, 1);
    }

    salvarCarrinho(carrinho);
    renderizarCarrinho();
}

// Remove completamente um produto do carrinho.
function removerDoCarrinho(id) {
    const carrinho = getCarrinho().filter(item => String(item.id) !== String(id));
    salvarCarrinho(carrinho);
    renderizarCarrinho();
}

// Monta a tabela e o resumo visual do carrinho.
function renderizarCarrinho() {
    const container = document.getElementById('cartItems');
    const resumoDiv = document.getElementById('cartSummary');
    if (!container) return;

    const carrinho = getCarrinho();

    if (carrinho.length === 0) {
        container.innerHTML = `
            <p style="padding: 20px; text-align: center; color: #444;">
                Seu carrinho está vazio no momento.
            </p>
        `;
        if (resumoDiv) {
            resumoDiv.innerHTML = `
                <a href="index.html" class="btn-secundario">← Continuar Comprando</a>
            `;
        }
        return;
    }

    let totalGeral = 0;
    let linhasHtml = '';

    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        totalGeral += subtotal;
        const imgSrc = item.imagem.startsWith('Imagens/') ? item.imagem : `Imagens/${item.imagem}`;

        linhasHtml += `
            <tr>
                <td><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.nome)}" onerror="this.src='Imagens/default.png'"></td>
                <td><strong>${escapeHtml(item.nome)}</strong><br><small style="color:#666;">${escapeHtml(item.categoria)}</small></td>
                <td>R$ ${item.preco.toFixed(2).replace('.', ',')}</td>
                <td>
                    <div class="qtd-controle">
                        <button type="button" onclick="alterarQuantidadeCarrinho('${escapeHtml(String(item.id))}', -1)">-</button>
                        <span><strong>${item.quantidade}</strong></span>
                        <button type="button" onclick="alterarQuantidadeCarrinho('${escapeHtml(String(item.id))}', 1)">+</button>
                    </div>
                </td>
                <td><strong>R$ ${subtotal.toFixed(2).replace('.', ',')}</strong></td>
                <td>
                    <button type="button" class="btn-remover" onclick="removerDoCarrinho('${escapeHtml(String(item.id))}')">Remover</button>
                </td>
            </tr>
        `;
    });

    container.innerHTML = `
        <table class="tabela-carrinho">
            <thead>
                <tr>
                    <th>Produto</th>
                    <th>Descrição</th>
                    <th>Preço Unit.</th>
                    <th>Quantidade</th>
                    <th>Subtotal</th>
                    <th>Ação</th>
                </tr>
            </thead>
            <tbody>
                ${linhasHtml}
            </tbody>
        </table>
    `;

    if (resumoDiv) {
        resumoDiv.innerHTML = `
            <a href="index.html" class="btn-secundario">← Continuar Comprando</a>
            <div>
                <span style="font-size: 16px; color: #333; margin-right: 10px;">Total do Pedido:</span>
                <span class="total-valor">R$ ${totalGeral.toFixed(2).replace('.', ',')}</span>
            </div>
            <button type="button" class="btn-finalizar" onclick="finalizarCompra()">Finalizar Compra</button>
        `;
    }
}
