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
    5: "/assets/figma/produtos/bowl-de-quinoa.jpg"
};

// Cores das categorias (banners do Figma)
const coresPorTema = {
    1: "#D9A45B", // Padaria
    2: "#E39866", // Lanches
    3: "#75AAC7", // Restaurantes temáticos
    4: "#DA8EB7", // Doces e sobremesas
    5: "#75A989"  // Comidas saudáveis
};

export const imagemDoTema = (temaId) => imagensPorTema[temaId] || imagensPorTema[2];
export const corDoTema = (temaId) => coresPorTema[temaId] || "#641A91";
