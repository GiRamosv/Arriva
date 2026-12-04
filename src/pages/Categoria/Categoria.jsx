import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import CardLoja from "../../components/CardLoja";
import CardProdutoMini from "../../components/CardProdutoMini";
import { useAdicionar } from "../../components/useAdicionar";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { useFavoritos } from "../../utils/favoritos";
import { categorias } from "../../utils/categorias";
import { corDoTema, moeda } from "../../utils/formatar";
import { imagemLoja, lojaDisponivel, opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";

// Página de uma categoria: /categoria/:slug
export default function Categoria() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { adicionar, aviso } = useAdicionar();
    const fav = useFavoritos();
    const cfg = categorias[slug];

    const temasReq = useApi(() => api.temas(), []);
    const lojasReq = useApi(() => api.lojas(), []);
    const produtosReq = useApi(() => api.produtosDaCategoria(slug), [slug]);
    const [filtro, setFiltro] = useState(0); // 0 = Todos

    const tema = (temasReq.dados || []).find((t) => t.slug === slug);
    const lojasTema = useMemo(() => (lojasReq.dados || []).filter((l) => l.temaId === tema?.id), [lojasReq.dados, tema]);

    const { lojas, produtos } = useMemo(() => {
        const todos = (produtosReq.dados || []).filter((p) => lojasTema.some((l) => l.id === p.lojaId));
        if (filtro === 0 || !cfg) return { lojas: lojasTema, produtos: todos };
        const re = cfg.filtros[filtro - 1][1];
        const casam = todos.filter((p) => re.test(`${p.nome} ${p.descricao}`.toLowerCase()));
        const ids = new Set(casam.map((p) => p.lojaId));
        return { lojas: lojasTema.filter((l) => ids.has(l.id) || re.test(`${l.nome} ${l.descricao}`.toLowerCase())), produtos: casam };
    }, [filtro, lojasTema, produtosReq.dados, cfg]);

    if (!cfg) return <AppLayout><p className="pg-estado erro">Categoria não encontrada.</p></AppLayout>;

    const lojaDe = (p) => lojasTema.find((l) => l.id === p.lojaId);
    const maisPedidos = produtos
        .filter((p) => p.disponivel && lojaDisponivel(lojaDe(p)))
        .sort((a, b) => (a.ordemCategoria ?? 99) - (b.ordemCategoria ?? 99) || (lojaDe(b)?.avaliacao || 0) - (lojaDe(a)?.avaliacao || 0))
        .slice(0, 4);
    const menor = produtos.length ? Math.min(...produtos.map((p) => (opcoesProduto(p).length ? Math.min(...opcoesProduto(p).map((o) => o.preco)) : p.preco))) : 0;
    const destaque = [...lojas].filter(lojaDisponivel).sort((a, b) => b.avaliacao - a.avaliacao)[0];

    function aoAdicionar(p) {
        if (opcoesProduto(p).length || adicionaisProduto(p).length) navigate(`/produto/${p.id}`);
        else adicionar(p, { loja: lojaDe(p) });
    }

    return (
        <AppLayout placeholderBusca={`Buscar em ${cfg.titulo.toLowerCase()}...`}>
            <h1 className="pg-titulo">{cfg.titulo}</h1>
            <p className="pg-subtitulo">{cfg.subtitulo}</p>

            <div className="chips" role="tablist">
                {["Todos", ...cfg.filtros.map((f) => f[0])].map((nome, i) => (
                    <button key={nome} role="tab" aria-selected={filtro === i} className={`filtro ${filtro === i ? "ativo" : ""}`} onClick={() => setFiltro(i)}>{nome}</button>
                ))}
            </div>

            <section className="banner-categoria" style={{ background: corDoTema(tema?.id) }}>
                <div className="banner-categoria-texto">
                    <small>SELEÇÃO ARRIVA</small>
                    <h2>{cfg.bannerTitulo}</h2>
                    <p>{cfg.bannerTexto}</p>
                    <button className="pg-botao" onClick={() => document.getElementById("lojas-categoria")?.scrollIntoView({ behavior: "smooth" })}>Explorar ofertas →</button>
                </div>
                {destaque && <img src={imagemLoja(destaque)} alt={destaque.nome} />}
            </section>

            <div className="secao-cab" id="lojas-categoria">
                <h2 className="pg-h2">Restaurantes para você</h2>
                <span>{lojas.length} {lojas.length === 1 ? "opção" : "opções"} perto de você</span>
            </div>

            {(lojasReq.carregando || temasReq.carregando) && <p className="pg-estado">Carregando...</p>}
            {lojasReq.erro && <p className="pg-estado erro">{lojasReq.erro}</p>}
            {!lojasReq.carregando && lojas.length === 0 && <p className="pg-estado">Nada encontrado neste filtro.</p>}

            <div className="grade-lojas">
                {lojas.map((l) => (
                    <CardLoja key={l.id} loja={l} tema={tema} selo favorita={fav.lojas.includes(l.id)}
                        aoFavoritar={(id) => fav.alternar("lojas", id)}
                        rodape={l.taxaEntrega === 0 ? "✓ Mais pedido na região" : "Entrega acompanhada pelo app"} />
                ))}
            </div>

            {maisPedidos.length > 0 && (
                <>
                    <div className="secao-cab">
                        <h2 className="pg-h2">Mais pedidos da categoria</h2>
                        <span><strong>{cfg.destaque(moeda(menor))}</strong></span>
                    </div>
                    <div className="grade-mini">
                        {maisPedidos.map((p) => (
                            <CardProdutoMini key={p.id} produto={p} temaId={tema?.id} aoAdicionar={aoAdicionar}
                                favorito={fav.produtos.includes(p.id)} aoFavoritar={(id) => fav.alternar("produtos", id)} />
                        ))}
                    </div>
                </>
            )}
            {!produtosReq.carregando && !produtosReq.erro && maisPedidos.length === 0 && (
                <section className="pg-card" aria-live="polite">
                    <h2 className="pg-h2">Mais pedidos da categoria</h2>
                    <p className="nota" style={{ margin: 0 }}>A API ainda não disponibiliza produtos para esta categoria. Os itens aparecerão aqui quando forem cadastrados.</p>
                </section>
            )}
            {aviso}
        </AppLayout>
    );
}
