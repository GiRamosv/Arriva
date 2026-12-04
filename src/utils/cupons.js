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
        descricao: "Em qualquer restaurante participante.",
        tipo: "frete", minimo: 40, validade: "2027-11-30", cor: "#75A989"
    }
};

export const listaCupons = Object.entries(cupons).map(([codigo, c]) => ({ codigo, ...c }));

export const formatarValidade = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");
export const cupomExpirado = (c) => new Date(c.validade + "T23:59:59") < new Date();

// Valida o cupom para um subtotal: { ok, mensagem, desconto, freteGratis }
export function aplicarCupom(codigo, subtotal) {
    const cupom = cupons[String(codigo || "").trim().toUpperCase()];

    if (!cupom) return { ok: false, mensagem: "Cupom inválido." };
    if (cupomExpirado(cupom)) return { ok: false, mensagem: "Este cupom expirou." };

    if (cupom.minimo && subtotal < cupom.minimo) {
        return { ok: false, mensagem: `Pedido mínimo de R$ ${cupom.minimo} para este cupom.` };
    }

    if (cupom.tipo === "percentual") {
        const bruto = +(subtotal * cupom.valor / 100).toFixed(2);
        return { ok: true, mensagem: `${cupom.valor}% de desconto`, desconto: Math.min(bruto, cupom.maximo ?? bruto), freteGratis: false };
    }
    return { ok: true, mensagem: "Entrega grátis", desconto: 0, freteGratis: true };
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
