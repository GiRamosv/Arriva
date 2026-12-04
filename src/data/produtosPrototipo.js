// Catálogo transcrito das páginas 7–11 do protótipo Arriva.pdf.
// Completa os itens mostrados nas páginas 7–11, omitidos pela resposta atual
// da API. Itens da API com o mesmo nome e loja sempre prevalecem.
const itens = [
    ["lanches", 2, "Smash da casa", 22.90, "Pão brioche e cheddar", "smash-da-casa", "Lanches"],
    ["lanches", 3, "Frango no pão", 29.90, "Frango grelhado e salada", "frango-no-pao", "Lanches"],
    ["lanches", 4, "Dog completo", 26.90, "Molho da casa e batata palha", "dog-completo", "Lanches"],
    ["lanches", 5, "Queijo quente", 19.90, "Pão artesanal e queijo", "queijo-quente", "Lanches"],

    ["comidas-saudaveis", 11, "Bowl de quinoa", 29.90, "Quinoa, abacate e grão-de-bico", "bowl-de-quinoa", "Pratos"],
    ["comidas-saudaveis", 12, "Bowl da estação", 27.90, "Legumes frescos e molho cítrico", "bowl-da-estacao", "Pratos"],
    ["comidas-saudaveis", 13, "Salada com frango", 24.90, "Folhas crocantes e frango", "salada-com-frango", "Pratos"],
    ["comidas-saudaveis", 14, "Prato equilibrado", 26.90, "Arroz integral, frango e legumes", "prato-equilibrado", "Pratos"],

    ["comidas-tematicas", 16, "Combinado Nori", 59.90, "Sushi e sashimi · 20 peças", "combinado-nori", "Pratos"],
    ["comidas-tematicas", 17, "Pizza margherita", 49.90, "Mussarela, tomate e manjericão", "pizza-margherita", "Pratos"],
    ["comidas-tematicas", 18, "Trio de tacos", 34.90, "Tacos com guacamole", "trio-de-tacos", "Pratos"],
    ["comidas-tematicas", 19, "Prato de falafel", 32.90, "Homus, falafel e pão sírio", "prato-de-falafel", "Pratos"],

    ["doces-e-sobremesas", 21, "Fatia de chocolate", 14.90, "Bolo com ganache cremosa", "fatia-de-chocolate", "Sobremesas"],
    ["doces-e-sobremesas", 22, "Donut de morango", 18.90, "Cobertura de morango", "donut-de-morango", "Sobremesas"],
    ["doces-e-sobremesas", 23, "Taça de sorvete", 12.90, "Baunilha e morango", "taca-de-sorvete", "Sobremesas"],
    ["doces-e-sobremesas", 24, "Brownie da casa", 21.90, "Chocolate intenso e casquinha", "brownie-da-casa", "Sobremesas"],

    ["padaria", 6, "Croissant de manteiga", 8.50, "Folhado e assado na hora", "croissant-de-manteiga", "Padaria"],
    ["padaria", 7, "Pão de fermentação natural", 18.90, "Casca crocante e miolo macio", "pao-de-fermentacao-natural", "Padaria"],
    ["padaria", 8, "Cappuccino e pão de queijo", 14.90, "Uma dupla que combina", "cappuccino-e-pao-de-queijo", "Padaria"],
    ["padaria", 9, "Café da manhã da casa", 29.90, "Pão, café e frutas frescas", "paes-e-croissants", "Padaria"]
];

export const produtosPrototipo = itens.map(([temaId, lojaId, nome, preco, descricao, foto, categoria], ordem) => ({
    id: `figma-${foto}`,
    lojaId,
    temaId,
    nome,
    preco,
    descricao,
    categoria,
    imagem: `/assets/figma/produtos/${foto}.jpg`,
    disponivel: true,
    destaque: true,
    ordemCategoria: ordem % 4 + 1,
    tipo: "produto",
    opcoes: [],
    adicionais: []
}));

export const produtosPrototipoPorId = new Map(produtosPrototipo.map((produto) => [String(produto.id), produto]));
