// Endereço de entrega salvo no navegador (sem banco de dados)
const CHAVE = "arriva-endereco";
const PADRAO = { titulo: "Casa", rua: "Rua Augusta, 123 — Apto 42", bairro: "Consolação, São Paulo – SP" };

export function lerEndereco() {
    try { return { ...PADRAO, ...(JSON.parse(localStorage.getItem(CHAVE)) || {}) }; }
    catch { return PADRAO; }
}
export function salvarEndereco(e) {
    try { localStorage.setItem(CHAVE, JSON.stringify(e)); } catch { /* ignora */ }
}
