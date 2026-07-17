import pg from 'pg';
import promptSync from 'prompt-sync';

const { Client } = pg;
const prompt = promptSync();

function criarCliente() {
    return new Client({
        host:     'localhost',
        port:     5432,
        user:     'postgres',
        password: 'root',
        database: 'controle_de_estoque'
    });
}



//Função pra mostras os produtos da tabela 
async function listarProdutos() {

    const client = criarCliente();
    
    try {

        
        await client.connect()
        const resultado = await client.query(
            'SELECT * FROM produtos ORDER BY categoria, nome'
        );

        console.log('\n╔════════════════════════════════════════════════════╗');
        console.log('║        LISTAGEM DOS PRODUTOS DO ESTOQUE            ║');
        console.log('╚════════════════════════════════════════════════════╝\n');

        if (resultado.rows.length === 0) {
            console.log('Não há nenhum produto cadastrato no estoque.');
        } else {
            resultado.rows.forEach(item => {
                console.log(`[${item.id}] ${item.nome}`);
                console.log(`    Categoria: ${item.categoria} | Preço: R$ ${item.preco_uni} | Estoque: ${item.estoque}`);
                console.log('    ─────────────────────────────────────────');
            });
            console.log(`\nTotal de itens: ${resultado.rows.length}`);
        }

    } catch (erro) {

        console.log('❌ Erro ao listar itens:', erro.message);

    } finally {

        await client.end();

    }
}



//Função pra inserir produtos na tabela

async function cadastrarProduto() {

    const client = criarCliente();
    try {

        
        await client.connect()
        console.log('\n CADASTRAR NOVO PRODUTO\n');

        const nome      = prompt('Nome do item: ');
        const categoria      = prompt('Categoria: ');
        const preco_uni     = prompt('Preço: ');
        const estoque   = prompt('Estoque inicial: ');

        
        if (!nome || !categoria || !preco_uni) {
            console.log('❌ Nome, categoria e preço unitário são obrigatórios.');
            return;
        }

        const resultado = await client.query(
            `INSERT INTO produtos (nome, categoria, preco_uni, estoque)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [nome, categoria, preco_uni, estoque]
        );

        console.log('\n✅ Item cadastrado com sucesso!');

    } catch (erro) {

        console.log('❌ Erro ao cadastrar item:', erro.message);

    } finally {

        await client.end();

    }
}



//Função para deletar produto

async function removerProduto() {

    const client = criarCliente();
    try {

        
        await client.connect()
        const lista = await client.query(
            'SELECT id, nome, categoria FROM produtos ORDER BY nome'
        );

        console.log('\n🗑️  REMOVER ITEM\n');
        lista.rows.forEach(item => {
            console.log(`[${item.id}] ${item.nome} (${item.categoria})`);
        });

        console.log('');
        const id = prompt('ID do item a remover: ');

        // Busca o item antes de deletar para mostrar ao usuário
        const busca = await client.query(
            'SELECT nome FROM produtos WHERE id = $1',
            [id]
        );

        if (busca.rows.length === 0) {
            console.log('❌ Item não encontrado.');
            return;
        }

        const confirmacao = prompt(
            `⚠️  Remover "${busca.rows[0].nome}"? Isso não pode ser desfeito. (s/n): `
        );

        if (confirmacao.toLowerCase() !== 's') {
            console.log('Operação cancelada.');
            return;
        }

        await client.query('DELETE FROM produtos WHERE id = $1', [id]);

        console.log(`\n✅ "${busca.rows[0].nome}" removido da loja.`);

    } catch (erro) {

        console.log('❌ Erro ao remover item:', erro.message);

    } finally {

        await client.end();

    }
}

//função para dar update

async function atualizarEstoque() {

    const client = criarCliente();
    try {

        
        await client.connect()
        // Mostra os itens antes de perguntar qual atualizar
        const lista = await client.query(
            'SELECT id, nome, estoque FROM produtos ORDER BY nome'
        );

        console.log('\nATUALIZAR ESTOQUE\n');
        lista.rows.forEach(item => {
            console.log(`[${item.id}] ${item.nome} — Estoque atual: ${item.estoque}`);
        });

        console.log('');
        const id          = prompt('ID do item: ');
        const novoEstoque = prompt('Novo estoque: ');

        const resultado = await client.query(
            `UPDATE produtos
             SET estoque = $1
             WHERE id = $2
             RETURNING nome, estoque`,
            [novoEstoque, id]
        );

        if (resultado.rows.length === 0) {
            console.log('❌ Produto não encontrado. Verifique o ID.');
        } else {
            console.log(`\n✅ Estoque atualizado!`);
            console.log(`   ${resultado.rows[0].nome}: ${resultado.rows[0].estoque} unidades`);
        }

    } catch (erro) {

        console.log('❌ Erro ao atualizar estoque:', erro.message);

    } finally {

        await client.end();

    }
}

//Finalmente o menu pra chamar as funções e altos pode crêr lendários.

async function menu() {

    let rodando = true;

    while (rodando) {

        console.log('\n╔════════════════════════════════════════╗');
        console.log('║        Gerenciamento do Estoque        ║');
        console.log('╠════════════════════════════════════════╣');
        console.log('║  1 - Listar produtos do estoque        ║');
        console.log('║  2 - Cadastrar novo produto            ║');
        console.log('║  3 - Atualizar estoque                 ║');
        console.log('║  4 - Remover produto do estoque        ║');
        console.log('║  0 - Fechar o gerenciador              ║');
        console.log('╚════════════════════════════════════════╝');

        const opcao = prompt('\nEscolha uma opção: ');

        switch (opcao) {
            case '1': await listarProdutos();      break;
            case '2': await cadastrarProduto();    break;
            case '3': await atualizarEstoque();    break;
            case '4': await removerProduto();      break;
            case '0':
                rodando = false;
                console.log('\nPrograma Encerrado \n');
                break;
            default:
                console.log('❌ Opção inválida. Tente novamente.');
        }
    }
}

menu();
