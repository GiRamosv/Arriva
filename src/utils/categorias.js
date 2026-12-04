// Textos de cada página de categoria (vindos do Figma), pelo slug do tema na API.
// Os dados (lojas e produtos) vêm da API; aqui ficam só os textos editoriais.
export const categorias = {
    lanches: {
        titulo: "Lanches", subtitulo: "Bateu a fome? Seu próximo favorito está aqui.",
        bannerTitulo: "Seu intervalo merece um lanche de respeito.", bannerTexto: "Artesanais, caprichados e feitos na hora.",
        filtros: [["Hambúrguer", /burger|hamb|smash/], ["Sanduíches", /sandu|tost|frango no p|queijo quente/], ["Cachorros-quentes", /dog|cachorro/]],
        destaque: (min) => `Combos a partir de ${min}`
    },
    "comidas-saudaveis": {
        titulo: "Comidas saudáveis", subtitulo: "Mais cor, mais frescor e sabor de verdade no seu dia.",
        bannerTitulo: "Seu dia mais leve. Seu prato mais colorido.", bannerTexto: "Ingredientes frescos, escolhas cheias de sabor.",
        filtros: [["Bowls", /bowl/], ["Saladas", /salada/], ["Refeições saudáveis", /prato|refei|equilibr|integral/]],
        destaque: (min) => `Pratos a partir de ${min}`
    },
    "comidas-tematicas": {
        titulo: "Restaurantes temáticos", subtitulo: "Uma viagem de sabores, sem sair de casa.",
        bannerTitulo: "O mundo inteiro à sua mesa.", bannerTexto: "Descubra uma nova cozinha a cada pedido.",
        filtros: [["Japonesa", /nori|sushi|sashimi|japon|temaki/], ["Italiana", /pizza|massa|italian|tavola|lasanha/], ["Mexicana", /taco|mexic|burrito|nacho/], ["Árabe", /falafel|arab|árab|homus|beirut/]],
        destaque: () => "Sabores de quatro cantos do mundo"
    },
    "doces-e-sobremesas": {
        titulo: "Doces e sobremesas", subtitulo: "Um carinho em forma de sobremesa. Você merece.",
        bannerTitulo: "Tem sempre espaço para um doce momento.", bannerTexto: "Da primeira colherada ao último pedacinho.",
        filtros: [["Bolos", /bolo|torta/], ["Brownies", /brownie/], ["Donuts", /donut/], ["Sorvetes", /sorvete|taça|taca|açaí|acai/]],
        destaque: (min) => `Pequenas delícias a partir de ${min}`
    },
    padaria: {
        titulo: "Padaria", subtitulo: "Quentinho, fresquinho e com gostinho de começar bem.",
        bannerTitulo: "Acabou de sair do forno. Vai direto para você.", bannerTexto: "Pães artesanais e aquele café que abraça.",
        filtros: [["Pães", /p[aã]o|croissant|baguete|brioche/], ["Salgados", /salgad|coxinha|pastel|empada|queijo/], ["Cafés", /caf[eé]|cappuccino|expresso|latte/], ["Café da manhã", /manh|combo|caf[eé] da/]],
        destaque: (min) => `Seu café da manhã a partir de ${min}`
    }
};
