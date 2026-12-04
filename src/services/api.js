// Comunicação com o back-end do Arriva.
// Em desenvolvimento, o Vite redireciona "/api" para http://localhost:3000.
// Em produção, defina VITE_API_URL (ex.: https://minha-api.com).
const BASE = import.meta.env.VITE_API_URL || "";

async function get(caminho) {
    const resposta = await fetch(`${BASE}${caminho}`);

    if (!resposta.ok) {
        let mensagem = "Erro ao comunicar com o servidor.";
        try {
            mensagem = (await resposta.json()).mensagem || mensagem;
        } catch {
            /* resposta sem JSON */
        }
        throw new Error(mensagem);
    }

    return resposta.json();
}

function query(parametros) {
    const p = new URLSearchParams();
    Object.entries(parametros).forEach(([chave, valor]) => {
        if (valor !== undefined && valor !== null && valor !== "") {
            p.set(chave, valor);
        }
    });
    const texto = p.toString();
    return texto ? `?${texto}` : "";
}

export const api = {
    temas: () => get("/api/temas"),
    lojas: (temaId) => get(`/api/lojas${query({ temaId })}`),
    loja: (id) => get(`/api/lojas/${id}`),
    produtosDaLoja: (id) => get(`/api/lojas/${id}/produtos`),
    produtos: (filtros = {}) => get(`/api/produtos${query(filtros)}`),
    produto: (id) => get(`/api/produtos/${id}`)
};
