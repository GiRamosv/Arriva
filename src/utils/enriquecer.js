// Completa os dados da API com o que o design (Figma) mostra.
// Quando o back-end passar a enviar esses campos, eles têm prioridade
// (ver docs/CONTRATO-API.md). Até lá, usamos estes valores de apoio.
import { imagemDoTema } from "./formatar";

const sem = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function caminhoAsset(caminho) {
    if (!caminho || /^(https?:|data:|blob:)/i.test(caminho)) return caminho;
    const relativo = String(caminho).replace(/^\/+/, "");
    return `${import.meta.env.BASE_URL}${relativo}`;
}

export const slug = (t) => sem(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function lojaDisponivel(loja) {
    if (!loja) return false;
    try {
        const sobrescritas = JSON.parse(localStorage.getItem("arriva-disponibilidade-lojas") || "{}");
        const override = sobrescritas[String(loja.id)];
        if (typeof override === "boolean") return override;
    } catch { /* mantém o status que veio da API */ }
    return loja.disponivel ?? loja.aberta ?? true;
}

// ---------- Imagens (fotos do Figma em /public/assets/figma) ----------
const FOTOS_PRODUTO = new Set([
    "bacon-supremo","batata-rustica","bolo-trufado-fatia","bowl-da-estacao","bowl-de-quinoa",
    "brownie-da-casa","cappuccino-e-pao-de-queijo","combinado-nori","crispy-chicken",
    "croissant-de-manteiga","dog-completo","donut-de-morango","fatia-de-chocolate","frango-no-pao",
    "hub-classico","milkshake-de-baunilha","pao-de-fermentacao-natural","pizza-margherita",
    "prato-de-falafel","prato-equilibrado","queijo-quente","salada-com-frango","smash-da-casa",
    "taca-de-sorvete","trio-de-tacos"
]);
const FOTOS_LOJA = new Set(["burger-hub","doce-encontro","jukebox-cafe","padaria-bella","verde-vida"]);

// As escolhas deste item aparecem no protótipo, mas a API atual não as envia.
// Mantemos o complemento somente para o item identificado pelo nome no Figma.
const OPCOES_FIGMA = {
    "hub-classico": [
        { nome: "Mal passado", preco: 32.90 },
        { nome: "Ao ponto", preco: 32.90 },
        { nome: "Bem passado", preco: 32.90 }
    ]
};
const ADICIONAIS_FIGMA = {
    "hub-classico": [
        { nome: "Bacon crocante", preco: 5 },
        { nome: "Queijo cheddar extra", preco: 4 },
        { nome: "Cebola caramelizada", preco: 3.5 },
        { nome: "Ovo frito", preco: 3 }
    ]
};

export function opcoesProduto(produto) {
    if (produto?.opcoes?.length) return produto.opcoes;
    return OPCOES_FIGMA[slug(produto?.nome)] || [];
}

export function adicionaisProduto(produto) {
    if (produto?.adicionais?.length) return produto.adicionais;
    return ADICIONAIS_FIGMA[slug(produto?.nome)] || [];
}

export function imagemProduto(produto, temaId) {
    if (produto?.imagem) return caminhoAsset(produto.imagem);
    const s = slug(produto?.nome);
    return FOTOS_PRODUTO.has(s) ? caminhoAsset(`/assets/figma/produtos/${s}.jpg`) : imagemDoTema(temaId);
}

export function imagemLoja(loja) {
    if (loja?.imagem) return caminhoAsset(loja.imagem);
    const s = slug(loja?.nome);
    return FOTOS_LOJA.has(s) ? caminhoAsset(`/assets/figma/lojas/${s}.jpg`) : imagemDoTema(loja?.temaId);
}

// ---------- Categoria do produto dentro do cardápio ----------
const REGRAS = [
    ["Bebidas", /milkshake|suco|refrigerante|agua|cha |cafe|cappuccino|latte|limonada|smoothie|vitamina|bebida|cerveja|expresso/],
    ["Sobremesas", /bolo|brownie|sorvete|pudim|donut|doce|torta|mousse|petit|cookie|sobremesa|acai|churros/],
    ["Acompanhamentos", /batata|onion|anel|salada|arroz|farofa|molho|nuggets|pao de alho|acompanh/]
];

export function categoriaProduto(produto, nomeLoja = "Lanches") {
    if (produto.categoria) return produto.categoria;
    const t = sem(produto.nome) + " ";
    for (const [nome, re] of REGRAS) if (re.test(t)) return nome;
    return produto.tipo === "combo" ? "Combos" : nomeLoja;
}

const ORDEM = ["Combos", "Acompanhamentos", "Bebidas", "Sobremesas"];

// Agrupa produtos: categoria principal primeiro, depois as demais
export function agruparCardapio(produtos, nomePrincipal = "Lanches") {
    const grupos = {};
    produtos.forEach((p) => {
        const c = categoriaProduto(p, nomePrincipal);
        (grupos[c] = grupos[c] || []).push(p);
    });
    const nomes = Object.keys(grupos).sort((a, b) => {
        if (a === nomePrincipal) return -1;
        if (b === nomePrincipal) return 1;
        const ia = ORDEM.indexOf(a), ib = ORDEM.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return nomes.map((nome) => ({ nome, itens: grupos[nome] }));
}

// ---------- Dados da loja que o design mostra ----------
export function extrasLoja(loja, tema) {
    const id = Number(loja?.id) || 1;
    return {
        distancia: loja?.distanciaKm ?? +(0.8 + ((id * 37) % 28) / 10).toFixed(1),
        totalAvaliacoes: loja?.totalAvaliacoes ?? 800 + ((id * 313) % 2400),
        pedidoMinimo: loja?.pedidoMinimo ?? 20,
        horario: loja?.horario ?? "Hoje, 18h–23h",
        especialidades: loja?.especialidades ?? [tema?.nome, "Artesanal", "Entrega Arriva"].filter(Boolean),
        avaliacaoDestaque: loja?.avaliacaoDestaque ?? {
            autor: "Ana P.",
            texto: "Tudo no ponto certo e entrega dentro do prazo. Pedi de novo!"
        }
    };
}

export function extrasProduto(produto) {
    const id = Number(produto?.id) || 1;
    return {
        porcoes: produto?.serve ?? 1,
        kcal: produto?.kcal ?? 420 + ((id * 53) % 420),
        preparo: produto?.tempoPreparo ?? 10 + (id % 4) * 5,
        alergenicos: produto?.alergenicos ?? "Pode conter glúten, leite e ovos. Para restrições alimentares, consulte o restaurante antes de pedir.",
        avaliacao: produto?.avaliacao ?? 4.6 + (id % 4) / 10,
        totalAvaliacoes: produto?.totalAvaliacoes ?? 120 + ((id * 97) % 700)
    };
}

// "25-40 min" -> 40 (usa o maior valor do intervalo)
export function tempoMaximo(texto) {
    const numeros = String(texto).match(/\d+/g);
    return numeros ? Math.max(...numeros.map(Number)) : Infinity;
}
