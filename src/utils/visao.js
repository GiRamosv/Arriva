// Preferências de acessibilidade visual do Arriva.
// Os modos usam paletas alternativas; não são simuladores clínicos de daltonismo.
export const VISOES = [
    { id: "normal", nome: "Visão padrão", descricao: "Paleta original do Arriva." },
    { id: "protanopia", nome: "Protanopia", descricao: "Paleta azul e âmbar, evitando depender de vermelho e verde." },
    { id: "deuteranopia", nome: "Deuteranopia", descricao: "Paleta azul e âmbar, evitando depender de vermelho e verde." },
    { id: "tritanopia", nome: "Tritanopia", descricao: "Paleta com contrastes reforçados para azul e amarelo." },
    { id: "acromatopsia", nome: "Acromatopsia", descricao: "Escala de cinza com contraste reforçado." },
    { id: "alto-contraste", nome: "Alto contraste", descricao: "Contraste reforçado para quem não sabe identificar o tipo." }
];

export function visaoAtual() {
    let salvo = "normal";
    try { salvo = localStorage.getItem("arriva-visao-id") || "normal"; } catch { /* armazenamento indisponível */ }
    return VISOES.find((v) => v.id === salvo) || VISOES[0];
}

export function aplicarVisao(id) {
    const modo = VISOES.some((v) => v.id === id) ? id : "normal";
    document.documentElement.dataset.visao = modo;
}

export function salvarVisao(id) {
    const modo = VISOES.some((v) => v.id === id) ? id : "normal";
    try { localStorage.setItem("arriva-visao-id", modo); } catch { /* armazenamento indisponível */ }
    aplicarVisao(modo);
}

export function modoParaCadastro(daltonico, tipo) {
    if (daltonico !== "sim") return "normal";
    return tipo === "nao-sei" ? "alto-contraste" : tipo;
}
