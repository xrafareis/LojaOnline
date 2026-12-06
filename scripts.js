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

// ================= FINALIZAÇÃO DE COMPRA (EXIGE LOGIN) =================
// Valida o login, calcula o total e envia o pedido ao servidor.
function finalizarCompra() {
    const carrinho = getCarrinho();
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }

    const usuario = getUsuarioLogado();
    if (!usuario || !usuario.email) {
        alert('Você precisa entrar na sua conta ou se cadastrar para finalizar a compra!');
        window.location.href = 'login.html';
        return;
    }

    const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);

    // Envia para o servidor PHP salvar em pedidos.csv
    fetch('api_pedidos.php?acao=salvar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: usuario.email,
            nome: usuario.nome,
            itens: carrinho,
            total: total
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data && data.sucesso) {
            localStorage.removeItem(CART_KEY);
            atualizarHeaderUsuario();
            alert(`Compra finalizada com sucesso! Pedido #${data.pedido.id} registrado.`);
            window.location.href = 'meus_pedidos.html';
        } else {
            alert(data.mensagem || 'Não foi possível registrar o pedido.');
        }
    })
    .catch(err => {
        console.error('Erro ao salvar pedido:', err);
        alert('Erro de comunicação com o servidor. Certifique-se de estar rodando o projeto pelo Apache (XAMPP).');
    });
}

// ================= PÁGINA MEUS PEDIDOS =================
// Busca e exibe os pedidos associados ao usuário logado.
function carregarMeusPedidos() {
    const container = document.getElementById('listaPedidosContainer');
    if (!container) return;

    const usuario = getUsuarioLogado();
    if (!usuario || !usuario.email) {
        container.innerHTML = `
            <div class="alerta-msg alerta-erro">
                Você precisa estar logado para visualizar seus pedidos.
            </div>
            <a href="login.html" class="btn-finalizar" style="text-decoration:none; display:inline-block;">Ir para o Login</a>
        `;
        return;
    }

    fetch(`api_pedidos.php?acao=listar&email=${encodeURIComponent(usuario.email)}`)
        .then(res => res.json())
        .then(data => {
            if (!data || !data.sucesso || !data.pedidos || data.pedidos.length === 0) {
                container.innerHTML = `
                    <p style="padding: 20px; text-align: center; color: #444;">
                        Você ainda não realizou nenhum pedido com a conta <strong>${escapeHtml(usuario.email)}</strong>.
                    </p>
                    <div style="text-align: center;">
                        <a href="index.html" class="btn-finalizar" style="text-decoration:none; display:inline-block;">Explorar Produtos</a>
                    </div>
                `;
                return;
            }

            let html = '';
            data.pedidos.forEach(ped => {
                const itensLista = ped.itens.split(' | ').map(i => `<li>${escapeHtml(i)}</li>`).join('');
                html += `
                    <div class="card-pedido">
                        <div class="card-pedido-topo">
                            <div>
                                <strong>Pedido #${escapeHtml(String(ped.id))}</strong>
                                <span style="color:#666; font-size:13px; margin-left:10px;">Data: ${escapeHtml(ped.data)}</span>
                            </div>
                            <span class="status-pedido">${escapeHtml(ped.status)}</span>
                        </div>
                        <ul style="margin-left: 20px; margin-bottom: 12px; color: #333; line-height: 1.6;">
                            ${itensLista}
                        </ul>
                        <div style="text-align: right; font-size: 16px;">
                            <strong>Total Pago: <span style="color:#ff0000;">R$ ${parseFloat(ped.total).toFixed(2).replace('.', ',')}</span></strong>
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;
        })
        .catch(() => {
            container.innerHTML = `
                <div class="alerta-msg alerta-erro">
                    Não foi possível carregar os pedidos. Verifique se o servidor PHP (XAMPP) está ativo.
                </div>
            `;
        });
}

// ================= CARREGAMENTO DE PRODUTOS E FILTROS =================
// Inicializa os elementos da página após o carregamento do HTML.
window.addEventListener('DOMContentLoaded', () => {
    atualizarHeaderUsuario();
    sincronizarSessaoPHP();

    // Se estiver na página do carrinho, renderiza os itens
    if (document.getElementById('cartItems')) {
        renderizarCarrinho();
    }

    // Se estiver na página de pedidos, carrega os pedidos
    if (document.getElementById('listaPedidosContainer')) {
        carregarMeusPedidos();
    }

    // Carrega produtos para a vitrine (index.html) ou para busca
    fetch('importar_csv.php')
        .then(res => {
            if (!res.ok) throw new Error('Resposta não OK');
            return res.json();
        })
        .then(data => {
            if (!Array.isArray(data) || data.length === 0) throw new Error('JSON vazio ou inválido');
            setProdutosFromData(data);
        })
        .catch(err => {
            console.warn('Falha ao carregar JSON via PHP, tentando CSV client-side:', err);
            fetch('produtos.csv')
                .then(r => {
                    if (!r.ok) throw new Error('Não foi possível carregar produtos.csv');
                    return r.text();
                })
                .then(text => {
                    const parsed = parseCSV(text);
                    setProdutosFromData(parsed);
                })
                .catch(err2 => {
                    console.error('Erro ao carregar produtos via CSV:', err2);
                });
        });

    // Configura cliques no menu superior de departamentos
    const menuLinks = document.querySelectorAll('.menu a');
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const categoriaSelecionada = link.getAttribute('data-categoria') || '';
            const container = document.getElementById('productList');

            // Se não estiver na index.html (onde existe #productList), redireciona para index.html com o parâmetro
            if (!container) {
                if (categoriaSelecionada === '') {
                    window.location.href = 'index.html';
                } else {
                    window.location.href = `index.html?categoria=${encodeURIComponent(categoriaSelecionada)}`;
                }
                return;
            }

            if (categoriaSelecionada === '') {
                renderProducts(produtos);
            } else {
                const filtrados = produtos.filter(p =>
                    p.categoria.trim().toLowerCase() === categoriaSelecionada.trim().toLowerCase()
                );
                renderProducts(filtrados);
            }
        });
    });

    // Permite buscar apertando Enter no campo de busca
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchProducts();
            }
        });
    }
});

// Normaliza os dados recebidos e aplica filtros da URL.
function setProdutosFromData(data) {
    produtos = data.map(p => ({
        id: (p.id || '').toString().trim(),
        nome: (p.nome || '').toString().trim(),
        descricao: (p.descricao || '').toString().trim(),
        preco: parseFloat((p.preco || 0).toString().replace(',', '.')) || 0,
        imagem: (p.imagem || '').toString().trim(),
        categoria: (p.categoria || '').toString().trim()
    }));

    // Verifica se há filtro de categoria ou busca vindo pela URL (ex: index.html?categoria=Mouse)
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('categoria');
    const buscaParam = params.get('busca');

    if (catParam) {
        const filtrados = produtos.filter(p =>
            p.categoria.trim().toLowerCase() === catParam.trim().toLowerCase()
        );
        renderProducts(filtrados);
    } else if (buscaParam) {
        const termo = buscaParam.toLowerCase();
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = buscaParam;
        const resultados = produtos.filter(p =>
            p.nome.toLowerCase().includes(termo) ||
            p.descricao.toLowerCase().includes(termo)
        );
        renderProducts(resultados);
    } else {
        renderProducts(produtos);
    }
}

// Divide o conteúdo CSV em linhas e registros.
function parseCSV(text) {
    const lines = text.replace(/\r/g, '').split('\n').filter(Boolean);
    if (lines.length <= 1) return [];
    const header = parseCSVLine(lines[0]);
    const rows = lines.slice(1).map(l => parseCSVLine(l));
    const result = [];
    rows.forEach((cols, index) => {
        if (cols.length < header.length) return;
        const obj = {};
        for (let i = 0; i < header.length; i++) {
            const key = header[i].toLowerCase().replace(/[^a-z0-9]+/g, '_');
            obj[key] = cols[i];
        }
        result.push({
            id: obj['id'] || (index + 1),
            nome: obj['nome'] || obj['name'] || '',
            descricao: obj['descrição'] || obj['descricao'] || obj['description'] || '',
            preco: obj['preco'] || obj['price'] || 0,
            imagem: obj['imagem'] || obj['image'] || '',
            categoria: obj['categoria'] || obj['category'] || ''
        });
    });
    return result;
}

// Interpreta uma linha CSV, inclusive valores entre aspas.
function parseCSVLine(line) {
    const result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i+1] === '"') { cur += '"'; i++; } else { inQuotes = !inQuotes; }
            continue;
        }
        if (ch === ',' && !inQuotes) { result.push(cur); cur = ''; continue; }
        cur += ch;
    }
    result.push(cur);
    return result.map(s => s.trim());
}

// Filtra produtos pelo texto digitado na busca.
function searchProducts() {
    const input = document.getElementById("searchInput");
    if (!input) return;
    const termo = input.value.trim();
    const container = document.getElementById("productList");

    if (!container) {
        window.location.href = `index.html?busca=${encodeURIComponent(termo)}`;
        return;
    }

    const termoLower = termo.toLowerCase();
    const resultados = produtos.filter(p =>
        p.nome.toLowerCase().includes(termoLower) ||
        p.descricao.toLowerCase().includes(termoLower)
    );
    renderProducts(resultados);
}

// Cria os cartões visuais da lista de produtos.
function renderProducts(lista) {
    const container = document.getElementById("productList");
    if (!container) return;

    container.innerHTML = "";

    if (lista.length === 0) {
        container.innerHTML = "<p style='padding:20px; color:#444;'>Nenhum produto encontrado.</p>";
        return;
    }

    lista.forEach(p => {
        const imagemNome = (p.imagem || '').replace(/\s+/g, ' ').trim();
        const imagemPath = imagemNome ? `Imagens/${imagemNome}` : 'Imagens/default.png';

        const card = document.createElement('div');
        card.className = 'produto';

        const linkDetalhes = document.createElement('a');
        linkDetalhes.href = `produto.php?id=${p.id}`;
        linkDetalhes.style.textDecoration = 'none';
        linkDetalhes.style.color = 'inherit';

        const img = document.createElement('img');
        img.src = imagemPath;
        img.alt = p.nome;
        img.onerror = function() { this.src = 'Imagens/default.png'; };
        linkDetalhes.appendChild(img);

        const h3 = document.createElement('h3');
        h3.textContent = p.nome;
        linkDetalhes.appendChild(h3);

        card.appendChild(linkDetalhes);

        const descr = document.createElement('p');
        descr.textContent = p.descricao;

        const precoP = document.createElement('p');
        precoP.className = 'preco';
        precoP.textContent = `R$ ${parseFloat(p.preco).toFixed(2).replace('.', ',')}`;

        const catP = document.createElement('p');
        catP.textContent = `Categoria: ${p.categoria}`;

        const btn = document.createElement('button');
        btn.className = 'botao-comprar';
        btn.textContent = 'Adicionar ao Carrinho';
        btn.onclick = () => adicionarAoCarrinhoPorId(p.id, 1);

        card.appendChild(descr);
        card.appendChild(precoP);
        card.appendChild(catP);
        card.appendChild(btn);

        container.appendChild(card);
    });
}
