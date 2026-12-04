// Formata valores em reais.
export function moeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

const normalizarTema = (temaId) => String(temaId || "").toLowerCase();
const imagemPorTema = {
    padaria: "croissant-de-manteiga.jpg",
    lanches: "hub-classico.jpg",
    "comidas-tematicas": "combinado-nori.jpg",
    "doces-e-sobremesas": "bolo-trufado-fatia.jpg",
    "comidas-saudaveis": "bowl-de-quinoa.jpg"
};

const coresPorTema = {
    padaria: "#D9A45B",
    "comidas-saudaveis": "#75A989",
    "comidas-tematicas": "#559DA5",
    "doces-e-sobremesas": "#D987A9",
    lanches: "#E47C61"
};

const coresAcessiveis = {
    protanopia: { padaria: "#D99B18", "comidas-saudaveis": "#167D9A", "comidas-tematicas": "#315E9B", "doces-e-sobremesas": "#8155A6", lanches: "#B46B12" },
    deuteranopia: { padaria: "#D99B18", "comidas-saudaveis": "#167D9A", "comidas-tematicas": "#315E9B", "doces-e-sobremesas": "#8155A6", lanches: "#B46B12" },
    tritanopia: { padaria: "#D68A26", "comidas-saudaveis": "#27815A", "comidas-tematicas": "#16868A", "doces-e-sobremesas": "#B94D68", lanches: "#A94F35" },
    acromatopsia: { padaria: "#777777", "comidas-saudaveis": "#444444", "comidas-tematicas": "#606060", "doces-e-sobremesas": "#999999", lanches: "#292929" },
    "alto-contraste": { padaria: "#704000", "comidas-saudaveis": "#005A70", "comidas-tematicas": "#003B73", "doces-e-sobremesas": "#7A2D65", lanches: "#A33600" }
};

export const imagemDoTema = (temaId) => {
    const arquivo = imagemPorTema[normalizarTema(temaId)] || imagemPorTema.lanches;
    return `${import.meta.env.BASE_URL}assets/figma/produtos/${arquivo}`;
};

export const corDoTema = (temaId) => {
    const tema = normalizarTema(temaId);
    const visao = document.documentElement.dataset.visao;
    return coresAcessiveis[visao]?.[tema] || coresPorTema[tema] || "#641A91";
};
