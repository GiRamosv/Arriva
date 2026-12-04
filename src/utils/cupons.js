import { moeda } from "./formatar";

// Cupons simulados (o projeto não usa banco de dados).
// Valores conforme a tela "Cupons e descontos" do Figma.
export const cupons = {
    ARRIVA10: {
        titulo: "10% de desconto", destaque: "10%", rotulo: "de desconto",
        descricao: "No seu próximo pedido · Desconto máximo de R$ 15.",
        tipo: "percentual", valor: 10, maximo: 15, minimo: 30, validade: "2027-11-30", cor: "#5B167F"
    },
    BEMVINDO: {
        titulo: "15% na primeira compra", destaque: "15%", rotulo: "de desconto",
        descricao: "Para quem está começando no Arriva · Desconto máximo de R$ 20.",
        tipo: "percentual", valor: 15, maximo: 20, minimo: 25, validade: "2027-11-30", cor: "#D9A45B"
    },
    FRETEGRATIS: {
        titulo: "Entrega grátis", destaque: "R$ 0", rotulo: "de entrega",
        descricao: "Nos restaurantes participantes · Até R$ 8 de entrega.",
        tipo: "frete", maximoFrete: 8, minimo: 40, validade: "2027-11-30", cor: "#5B167F"
    },
    BURGER15: {
        titulo: "R$ 15 de desconto", destaque: "R$ 15", rotulo: "de desconto",
        descricao: "No Burger Hub, para matar sua fome com economia.",
        tipo: "fixo", valor: 15, minimo: 60, loja: "burger-hub", validade: "2027-11-30", cor: "#D9A45B"
    },
    DOCE10: {
        titulo: "R$ 10 de desconto", destaque: "R$ 10", rotulo: "de desconto",
        descricao: "No Doce Encontro, para adoçar seu dia.",
        tipo: "fixo", valor: 10, minimo: 35, loja: "doce-encontro", validade: "2027-11-30", cor: "#D987A9"
    },
    PADARIA5: {
        titulo: "R$ 5 de desconto", destaque: "R$ 5", rotulo: "de desconto",
        descricao: "Na Padaria Bella, do forno para sua casa.",
        tipo: "fixo", valor: 5, minimo: 20, loja: "padaria-bella", validade: "2027-11-30", cor: "#E9BF70"
    }
};

export const listaCupons = ["ARRIVA10", "FRETEGRATIS", "BURGER15", "DOCE10", "PADARIA5"]
    .map((codigo) => ({ codigo, ...cupons[codigo] }));

export const formatarValidade = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");
export const cupomExpirado = (c) => new Date(c.validade + "T23:59:59") < new Date();

// Valida o cupom para um subtotal: { ok, mensagem, desconto, freteGratis }
export function aplicarCupom(codigo, subtotal, loja) {
    const cupom = cupons[String(codigo || "").trim().toUpperCase()];

    if (!cupom) return { ok: false, mensagem: "Cupom inválido." };
    if (cupomExpirado(cupom)) return { ok: false, mensagem: "Este cupom expirou." };

    if (cupom.minimo && subtotal < cupom.minimo) {
        return { ok: false, mensagem: `Pedido mínimo de R$ ${cupom.minimo} para este cupom.` };
    }

    const nomeLoja = String(loja?.nome || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (cupom.loja && cupom.loja !== nomeLoja) {
        return { ok: false, mensagem: `Este cupom só pode ser usado em ${cupom.loja === "burger-hub" ? "Burger Hub" : cupom.loja === "doce-encontro" ? "Doce Encontro" : "Padaria Bella"}.` };
    }

    if (cupom.tipo === "percentual") {
        const bruto = +(subtotal * cupom.valor / 100).toFixed(2);
        return { ok: true, mensagem: `${cupom.valor}% de desconto`, desconto: Math.min(bruto, cupom.maximo ?? bruto), freteGratis: false };
    }
    if (cupom.tipo === "fixo") {
        return { ok: true, mensagem: `${moeda(cupom.valor)} de desconto`, desconto: Math.min(cupom.valor, subtotal), freteGratis: false };
    }
    return { ok: true, mensagem: "Entrega grátis", desconto: 0, freteGratis: true, maximoFrete: cupom.maximoFrete };
}

// Cupons já usados (registrado ao confirmar o pedido)
const CHAVE_USADOS = "arriva-cupons-usados";
export function cuponsUsados() {
    try { return JSON.parse(localStorage.getItem(CHAVE_USADOS)) || []; } catch { return []; }
}
export function marcarCupomUsado(codigo) {
    if (!codigo) return;
    try { localStorage.setItem(CHAVE_USADOS, JSON.stringify([...new Set([...cuponsUsados(), codigo])])); } catch { /* ignora */ }
}
