import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Search } from "lucide-react";

import AppLayout from "../../components/AppLayout";
import { useAdicionar } from "../../components/useAdicionar";
import { useCart } from "../../context/CartContext";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { moeda } from "../../utils/formatar";
import { imagemProduto, agruparCardapio, extrasLoja, lojaDisponivel, opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";

import "./Cardapio.css";

// Cardápio completo: /loja/:id/cardapio
export default function Cardapio() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { adicionar, aviso } = useAdicionar();
    const { cartItems, loja: lojaCarrinho, subtotal, itemCount } = useCart();

    const [filtro, setFiltro] = useState("Destaques");
    const [busca, setBusca] = useState("");

    const lojaReq = useApi(() => api.loja(id), [id]);
    const produtosReq = useApi(() => api.produtosDaLoja(id), [id]);
    const temasReq = useApi(() => api.temas(), []);

    const loja = lojaReq.dados;
    const aberta = lojaDisponivel(loja);
    const tema = (temasReq.dados || []).find((t) => t.id === loja?.temaId);
    const extras = loja ? extrasLoja(loja, tema) : null;
    const principal = tema?.nome || "Lanches";

    const grupos = useMemo(() => {
        const termo = busca.trim().toLowerCase();
        const lista = (produtosReq.dados || []).filter(
            (p) => !termo || p.nome.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo)
        );
        return agruparCardapio(lista, principal);
    }, [produtosReq.dados, busca, principal]);

    const filtros = ["Destaques", ...(agruparCardapio(produtosReq.dados || [], principal).map((g) => g.nome))];
    const visiveis = filtro === "Destaques" ? grupos : grupos.filter((g) => g.nome === filtro);
    const total = (produtosReq.dados || []).length;
    const carrinhoDaLoja = lojaCarrinho?.id === loja?.id ? cartItems : [];

    function aoMais(event, produto) {
        event.stopPropagation();
        if (opcoesProduto(produto).length > 0 || adicionaisProduto(produto).length > 0) navigate(`/produto/${produto.id}`);
        else adicionar(produto, { loja });
    }

    const trilha = [
        { nome: "Restaurantes", to: "/home#restaurantes" },
        { nome: loja?.nome || "Loja", to: `/loja/${id}` },
        { nome: "Cardápio" }
    ];

    return (
        <AppLayout trilha={trilha}>
            {lojaReq.carregando && <p className="pg-estado">Carregando...</p>}
            {lojaReq.erro && <p className="pg-estado erro">{lojaReq.erro}</p>}

            {loja && (
                <>
                    <div className="cardapio-topo">
                        <div>
                            <h1 className="pg-titulo">Cardápio · {loja.nome}</h1>
                            <p className="pg-subtitulo" style={{ marginBottom: 0 }}>
                                {aberta ? "✓ Aberto" : "Fechado"} · ★ {String(loja.avaliacao).replace(".", ",")} · Entrega em {loja.tempoEntrega.replace("-", "–")} · Taxa {moeda(loja.taxaEntrega)} · Mínimo {moeda(extras.pedidoMinimo)}
                            </p>
                        </div>
                        <Link className="pg-botao claro" to={`/loja/${loja.id}`}>Ver restaurante</Link>
                    </div>

                    <div className="filtros" role="tablist">
                        {filtros.map((f) => (
                            <button key={f} role="tab" aria-selected={filtro === f} className={`filtro ${filtro === f ? "ativo" : ""}`} onClick={() => setFiltro(f)}>{f}</button>
                        ))}
                    </div>

                    <div className="pg-colunas">
                        <div>
                            <label className="cardapio-busca">
                                <Search size={18} />
                                <input placeholder="Buscar no cardápio..." value={busca} onChange={(e) => setBusca(e.target.value)} />
                            </label>

                            {produtosReq.carregando && <p className="pg-estado">Carregando cardápio...</p>}
                            {produtosReq.erro && <p className="pg-estado erro">{produtosReq.erro}</p>}
                            {!produtosReq.carregando && visiveis.length === 0 && <p className="pg-estado">Nenhum item encontrado.</p>}

                            {visiveis.map((grupo, i) => (
                                <section className="cardapio-grupo" key={grupo.nome}>
                                    <h2 className="pg-h2">{grupo.nome}{i === 0 && grupo.nome === principal ? " · Os mais pedidos" : ""}</h2>
                                    {grupo.itens.map((p) => {
                                        const bloqueado = !p.disponivel || !aberta;
                                        const opcoes = opcoesProduto(p);
                                        const preco = opcoes.length ? Math.min(...opcoes.map((o) => o.preco)) : p.preco;
                                        return (
                                            <article key={p.id} className={`item-cardapio ${bloqueado ? "item-indisponivel" : ""}`} onClick={() => navigate(`/produto/${p.id}`)}>
                                                <img src={imagemProduto(p, loja.temaId)} alt={p.nome} loading="lazy" />
                                                <div className="item-cardapio-info">
                                                    <h3>{p.nome}</h3>
                                                    <p>{p.descricao}</p>
                                                    <strong>{opcoes.length ? "a partir de " : ""}{moeda(preco)}</strong>
                                                </div>
                                                <button className="pg-botao redondo" disabled={bloqueado} onClick={(e) => aoMais(e, p)} aria-label={`Adicionar ${p.nome}`}>+</button>
                                            </article>
                                        );
                                    })}
                                </section>
                            ))}
                        </div>

                        <aside className="lateral-sticky">
                            <section className="pg-card">
                                <h2>Seu pedido · {carrinhoDaLoja.length ? `${itemCount} ${itemCount === 1 ? "item" : "itens"}` : "vazio"}</h2>
                                {carrinhoDaLoja.map((item) => (
                                    <div key={item.id}>
                                        <div className="pedido-linha"><span>{item.quantidade}× {item.nome}</span><span>{moeda(item.preco * item.quantidade)}</span></div>
                                        <small>{[item.opcao, ...item.adicionais].filter(Boolean).join(" · ") || item.descricao}</small>
                                    </div>
                                ))}
                                {carrinhoDaLoja.length === 0 && <p className="nota" style={{ marginTop: 0 }}>Adicione itens com o botão +.</p>}
                                <div className="linha-total"><span>Subtotal</span><strong style={{ fontSize: 17 }}>{moeda(carrinhoDaLoja.length ? subtotal : 0)}</strong></div>
                                <Link to="/carrinho" className="pg-botao largo">Ver carrinho →</Link>
                                <p className="nota">Taxa e descontos calculados no carrinho.</p>
                            </section>

                            <section className="cupom-banner">
                                <small>Cupom disponível</small>
                                <h3>10% OFF no {loja.nome}</h3>
                                <p>Use ARRIVA10 no carrinho.</p>
                            </section>
                        </aside>
                    </div>
                </>
            )}
            {aviso}
        </AppLayout>
    );
}
