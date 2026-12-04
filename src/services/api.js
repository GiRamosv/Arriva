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

const normalizar = (valor) => String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

function filtrarProdutosPrototipo(filtros = {}) {
    const busca = normalizar(filtros.busca);

    return produtosPrototipo.filter((produto) => {
        if (filtros.lojaId != null && String(produto.lojaId) !== String(filtros.lojaId)) return false;
        if (filtros.temaId != null && String(produto.temaId) !== String(filtros.temaId)) return false;
        if (filtros.categoria && normalizar(produto.categoria) !== normalizar(filtros.categoria)) return false;
        if (busca && !normalizar(`${produto.nome} ${produto.descricao}`).includes(busca)) return false;
        if (String(filtros.destaque) === "true" && !produto.destaque) return false;
        return true;
    });
}

function incluirComplementoPrototipo(resposta, complemento) {
    const existentes = resposta || [];
    const ids = new Set(existentes.map((produto) => String(produto.id)));
    const nomesPorLoja = new Set(existentes.map((produto) => `${produto.lojaId}:${normalizar(produto.nome)}`));

    const novos = complemento.filter((produto) => {
        const nomePorLoja = `${produto.lojaId}:${normalizar(produto.nome)}`;
        return !ids.has(String(produto.id)) && !nomesPorLoja.has(nomePorLoja);
    });

    return [...existentes, ...novos];
}

export const api = {
    temas: () => get("/api/temas"),
    lojas: (temaId) => get(`/api/lojas${query({ temaId })}`),
    loja: (id) => get(`/api/lojas/${id}`),
    produtosDaLoja: async (id) => incluirComplementoPrototipo(
        await get(`/api/lojas/${id}/produtos`),
        produtosPrototipo.filter((produto) => String(produto.lojaId) === String(id))
    ),
    produtos: async (filtros = {}) => incluirComplementoPrototipo(
        await get(`/api/produtos${query(filtros)}`),
        filtrarProdutosPrototipo(filtros)
    ),
    produto: async (id) => {
        try {
            return await get(`/api/produtos/${id}`);
        } catch (erro) {
            const produtoPrototipo = produtosPrototipoPorId.get(String(id));
            if (produtoPrototipo) return produtoPrototipo;
            throw erro;
        }
    }
};
