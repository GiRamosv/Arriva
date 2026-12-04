// Formata valores em reais
export function moeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// A API ainda não possui imagens: usamos uma foto do Figma por tema.
// (arquivos em public/assets/figma/produtos)
const imagensPorTema = {
    1: "/assets/figma/produtos/croissant-de-manteiga.jpg",
    2: "/assets/figma/produtos/hub-classico.jpg",
    3: "/assets/figma/produtos/combinado-nori.jpg",
    4: "/assets/figma/produtos/bolo-trufado-fatia.jpg",
    5: "/assets/figma/produtos/bowl-de-quinoa.jpg",
    padaria: "/assets/figma/produtos/croissant-de-manteiga.jpg",
    lanches: "/assets/figma/produtos/hub-classico.jpg",
    "comidas-tematicas": "/assets/figma/produtos/combinado-nori.jpg",
    "doces-e-sobremesas": "/assets/figma/produtos/bolo-trufado-fatia.jpg",
    "comidas-saudaveis": "/assets/figma/produtos/bowl-de-quinoa.jpg"
};

// Cores das categorias (banners do Figma)
const coresPorTema = {
    1: "#D9A45B", // Padaria
    2: "#E39866", // Lanches
    3: "#75AAC7", // Restaurantes temáticos
    4: "#DA8EB7", // Doces e sobremesas
    5: "#75A989", // Comidas saudáveis
    padaria: "#D9A45B",
    lanches: "#E39866",
    "comidas-tematicas": "#75AAC7",
    "doces-e-sobremesas": "#DA8EB7",
    "comidas-saudaveis": "#75A989"
};

export function assetUrl(caminho) {
    if (!caminho || /^(https?:|data:|blob:|\/\/)/i.test(caminho)) return caminho;
    return `${import.meta.env.BASE_URL}${String(caminho).replace(/^\/+/, "")}`;
}

export const imagemDoTema = (temaId) => assetUrl(imagensPorTema[temaId] || imagensPorTema[2]);
export const corDoTema = (temaId) => coresPorTema[temaId] || "#641A91";
