import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { Heart } from "lucide-react";

import AppLayout from "../../components/AppLayout";
import { useAdicionar } from "../../components/useAdicionar";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { moeda } from "../../utils/formatar";
import { imagemLoja, imagemProduto, extrasLoja, lojaDisponivel, opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";

// Página de apresentação da loja: /loja/:id
export default function Loja() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { adicionar, aviso } = useAdicionar();

    const lojaReq = useApi(() => api.loja(id), [id]);
    const produtosReq = useApi(() => api.produtosDaLoja(id), [id]);
    const temasReq = useApi(() => api.temas(), []);

    const [favoritos, setFavoritos] = useState(() => {
        try { return JSON.parse(localStorage.getItem("arriva-favoritos")) || []; } catch { return []; }
    });

    const loja = lojaReq.dados;
    const aberta = lojaDisponivel(loja);
    const tema = (temasReq.dados || []).find((t) => t.id === loja?.temaId);
    const extras = loja ? extrasLoja(loja, tema) : null;
    const destaques = (produtosReq.dados || []).filter((p) => p.disponivel).slice(0, 3);
    const favorita = loja && favoritos.includes(loja.id);

    function alternarFavorito() {
        const novos = favorita ? favoritos.filter((x) => x !== loja.id) : [...favoritos, loja.id];
        setFavoritos(novos);
        try { localStorage.setItem("arriva-favoritos", JSON.stringify(novos)); } catch { /* ignora */ }
    }

    function aoMais(produto) {
        if (opcoesProduto(produto).length > 0 || adicionaisProduto(produto).length > 0) navigate(`/produto/${produto.id}`);
        else adicionar(produto, { loja });
    }

    const trilha = [
        { nome: "Início", to: "/home" },
        { nome: "Restaurantes", to: "/home#restaurantes" },
        { nome: loja?.nome || "Loja" }
    ];

    return (
        <AppLayout trilha={trilha}>
            {lojaReq.carregando && <p className="pg-estado">Carregando loja...</p>}
            {lojaReq.erro && <p className="pg-estado erro">{lojaReq.erro}</p>}

            {loja && (
                <>
                    <section className="loja-hero">
                        <div className="loja-hero-texto">
                            <small>{aberta ? "✓ Aberto agora · Parceiro Arriva" : "Fechado no momento · Parceiro Arriva"}</small>
                            <h1>{loja.nome}</h1>
                            <p>{loja.descricao}</p>
                            <div className="loja-hero-botoes">
                                <Link className="pg-botao claro" to={`/loja/${loja.id}/cardapio`}>Ver cardápio →</Link>
                                <button className="pg-botao claro" onClick={alternarFavorito} aria-pressed={favorita}>
                                    <Heart size={16} fill={favorita ? "currentColor" : "none"} /> {favorita ? "Favoritada" : "Favoritar"}
                                </button>
                            </div>
                        </div>
                        <img src={imagemLoja(loja)} alt={`Foto de ${loja.nome}`} />
                    </section>

                    {!aberta && <p className="loja-fechada">Esta loja está fechada agora. Você pode ver o cardápio, mas não fazer pedidos.</p>}

                    <section className="loja-stats">
                        <div className="loja-stat"><strong>★ {String(loja.avaliacao).replace(".", ",")}</strong><span>{(extras.totalAvaliacoes / 1000).toFixed(1).replace(".", ",")} mil avaliações</span></div>
                        <div className="loja-stat"><strong>{loja.tempoEntrega.replace("-", "–")}</strong><span>Tempo de entrega</span></div>
                        <div className="loja-stat"><strong>{loja.taxaEntrega === 0 ? "Grátis" : moeda(loja.taxaEntrega)}</strong><span>Taxa de entrega</span></div>
                        <div className="loja-stat"><strong>{String(extras.distancia).replace(".", ",")} km</strong><span>Distância de você</span></div>
                    </section>

                    <p className="loja-meta">
                        {extras.especialidades.join(" · ")} &nbsp;|&nbsp; {extras.horario} &nbsp;|&nbsp; Pedido mínimo {moeda(extras.pedidoMinimo)}
                    </p>

                    <div className="secao-topo">
                        <h2 className="pg-h2">Destaques do cardápio</h2>
                        <Link className="pg-botao claro pequeno" to={`/loja/${loja.id}/cardapio`}>Ver cardápio completo →</Link>
                    </div>

                    {produtosReq.carregando && <p className="pg-estado">Carregando cardápio...</p>}

                    <div className="destaques">
                        {destaques.map((p) => (
                            <article className="card-destaque" key={p.id}>
                                <Link to={`/produto/${p.id}`}><img src={imagemProduto(p, loja.temaId)} alt={p.nome} loading="lazy" /></Link>
                                <div className="card-destaque-corpo">
                                    <h3>{p.nome}</h3>
                                    <p>{p.descricao}</p>
                                    <div className="card-rodape">
                                        <strong>{moeda(opcoesProduto(p).length ? Math.min(...opcoesProduto(p).map((o) => o.preco)) : p.preco)}</strong>
                                        <button className="pg-botao redondo" disabled={!aberta} onClick={() => aoMais(p)} aria-label={`Adicionar ${p.nome}`}>+</button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    <section className="avaliacoes">
                        <div className="avaliacoes-topo">
                            <h2>Quem pediu, aprovou</h2>
                            <span>★ {String(loja.avaliacao).replace(".", ",")} de 5 · {(extras.totalAvaliacoes / 1000).toFixed(1).replace(".", ",")} mil avaliações</span>
                        </div>
                        <blockquote><span className="estrelas">★★★★★</span>“{extras.avaliacaoDestaque.texto}”</blockquote>
                        <small>{extras.avaliacaoDestaque.autor} · Pedido verificado</small>
                    </section>
                </>
            )}
            {aviso}
        </AppLayout>
    );
}
