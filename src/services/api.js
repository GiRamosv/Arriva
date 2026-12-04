// Comunicação com o back-end do Arriva.
// Em desenvolvimento, o Vite redireciona "/api" para http://localhost:3000.
// Em produção, defina VITE_API_URL (ex.: https://minha-api.com).
import { produtosPrototipo, produtosPrototipoPorId } from "../data/produtosPrototipo";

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

function incluirComplementoPrototipo(resposta, complemento) {
    const existentes = new Set((resposta || []).map((produto) => String(produto.id)));
    const nomesExistentes = new Set((resposta || []).map((produto) => `${produto.lojaId}:${String(produto.nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}`));
    return [...(resposta || []), ...complemento.filter((produto) =>
        !existentes.has(String(produto.id)) && !nomesExistentes.has(`${produto.lojaId}:${String(produto.nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}`)
    )];
}

export const api = {
    temas: () => get("/api/temas"),
    lojas: (temaId) => get(`/api/lojas${query({ temaId })}`),
    loja: (id) => get(`/api/lojas/${id}`),
    produtosDaLoja: async (id) => incluirComplementoPrototipo(
        await get(`/api/lojas/${id}/produtos`),
        produtosPrototipo.filter((produto) => String(produto.lojaId) === String(id))
    ),
    produtos: (filtros = {}) => get(`/api/produtos${query(filtros)}`),
    todosProdutos: async () => incluirComplementoPrototipo(await get("/api/produtos"), produtosPrototipo),
    produtosDaCategoria: async (temaId) => incluirComplementoPrototipo(
        await get(`/api/produtos${query({ temaId })}`),
        produtosPrototipo.filter((produto) => String(produto.temaId) === String(temaId))
    ),
    produto: async (id) => {
        try { return await get(`/api/produtos/${id}`); }
        catch (erro) {
            const produtoPrototipo = produtosPrototipoPorId.get(String(id));
            if (produtoPrototipo) return produtoPrototipo;
            throw erro;
        }
    }
};
