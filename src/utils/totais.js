import { aplicarCupom } from "./cupons";

export const SOBRETAXA_EXPRESSA = 3; // Figma: padrão R$ 5,99 / expressa R$ 8,99

// Calcula subtotal, desconto, frete e total de um pedido
export function calcularTotais({ subtotal, loja, codigo, expressa = false }) {
    const cupom = codigo ? aplicarCupom(codigo, subtotal, loja) : null;
    const valido = !!cupom?.ok;
    const taxaBase = (loja?.taxaEntrega ?? 0) + (expressa ? SOBRETAXA_EXPRESSA : 0);
    const frete = valido && cupom.freteGratis ? Math.max(0, taxaBase - (cupom.maximoFrete ?? taxaBase)) : taxaBase;
    const desconto = valido ? cupom.desconto : 0;
    return {
        cupom, cupomValido: valido, desconto, frete, taxaBase,
        total: Math.max(0, subtotal - desconto + frete)
    };
}
