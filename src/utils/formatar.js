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
    4: "/assets/figma/produtos/bolos-e-confeitaria.jpg",
    5: "/assets/figma/produtos/bowl-de-quinoa.jpg",
    padaria: "/assets/figma/produtos/croissant-de-manteiga.jpg",
    lanches: "/assets/figma/produtos/hub-classico.jpg",
    "comidas-tematicas": "/assets/figma/produtos/combinado-nori.jpg",
    "doces-e-sobremesas": "/assets/figma/produtos/bolos-e-confeitaria.jpg",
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
const coresAcessiveisPorVisao = {
    protanopia: { padaria: "#D09A37", lanches: "#CA7043", "comidas-tematicas": "#397C9E", "doces-e-sobremesas": "#A66D28", "comidas-saudaveis": "#2D7282" },
    deuteranopia: { padaria: "#D09A37", lanches: "#CA7043", "comidas-tematicas": "#397C9E", "doces-e-sobremesas": "#A66D28", "comidas-saudaveis": "#2D7282" },
    tritanopia: { padaria: "#CE8B32", lanches: "#C76555", "comidas-tematicas": "#4A8064", "doces-e-sobremesas": "#B45E69", "comidas-saudaveis": "#36745C" },
    acromatopsia: { padaria: "#E1E1E1", lanches: "#C9C9C9", "comidas-tematicas": "#B0B0B0", "doces-e-sobremesas": "#D6D6D6", "comidas-saudaveis": "#A3A3A3" },
    "alto-contraste": { padaria: "#F2C14E", lanches: "#D97A32", "comidas-tematicas": "#2D78A5", "doces-e-sobremesas": "#A45622", "comidas-saudaveis": "#28795D" }
};

export function corDoTema(temaId) {
    const tema = String(temaId || "").toLowerCase();
    const visao = typeof document === "undefined" ? "normal" : document.documentElement.dataset.visao;
    return coresAcessiveisPorVisao[visao]?.[tema] || coresPorTema[temaId] || "#641A91";
}
