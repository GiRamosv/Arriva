import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import { opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";
import { useAdicionar } from "../../components/useAdicionar";
import { useCart } from "../../context/CartContext";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { moeda } from "../../utils/formatar";
import { imagemProduto, extrasLoja } from "../../utils/enriquecer";
import { calcularTotais } from "../../utils/totais";
import { lerEndereco, salvarEndereco } from "../../utils/endereco";

import "./Carrinho.css";

export default function Carrinho() {
    const navigate = useNavigate();
    const { cartItems, loja, subtotal, itemCount, updateQuantity, removeItem } = useCart();
    const { adicionar, aviso } = useAdicionar();

    const [codigo, setCodigo] = useState(() => localStorage.getItem("arriva-cupom") || "");
    const [aplicado, setAplicado] = useState(() => localStorage.getItem("arriva-cupom") || "");
    const [endereco, setEndereco] = useState(lerEndereco);
    const [editandoEnd, setEditandoEnd] = useState(false);

    const sugestoesReq = useApi(() => (loja?.id ? api.produtosDaLoja(loja.id) : Promise.resolve([])), [loja?.id]);

    const t = calcularTotais({ subtotal, loja, codigo: aplicado });
    const extras = loja ? extrasLoja(loja) : null;
    const sugestoes = (sugestoesReq.dados || [])
        .filter((p) => p.disponivel && !cartItems.some((i) => i.produtoId === p.id))
        .slice(0, 2);

    function aplicar(event) {
        event.preventDefault();
        const texto = codigo.trim().toUpperCase();
        setAplicado(texto);
        if (calcularTotais({ subtotal, loja, codigo: texto }).cupomValido) localStorage.setItem("arriva-cupom", texto);
        else localStorage.removeItem("arriva-cupom");
    }

    function salvarEnd(event) {
        event.preventDefault();
        salvarEndereco(endereco);
        setEditandoEnd(false);
    }

    if (cartItems.length === 0) {
        return (
            <AppLayout trilha={[{ nome: "Início", to: "/home" }, { nome: "Carrinho" }]}>
                <div className="carrinho-vazio">
                    <h2>Seu carrinho está vazio</h2>
                    <p>Explore os restaurantes e adicione seus favoritos.</p>
                    <Link to="/home" className="pg-botao">Ver restaurantes</Link>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout trilha={[{ nome: "Início", to: "/home" }, { nome: "Carrinho" }]}>
            <div className="carrinho-topo">
                <div>
                    <h1 className="pg-titulo">Seu carrinho</h1>
                    <p className="pg-subtitulo">{itemCount} {itemCount === 1 ? "item" : "itens"} do {loja?.nome} · Confira tudo antes de continuar.</p>
                </div>
                <span className="passos"><b>1 Carrinho</b> → 2 Pagamento → 3 Confirmação</span>
            </div>

            <div className="pg-colunas">
                <div className="pg-pilha">
                    <section className="pg-card">
                        <div className="loja-cab">
                            <div>
                                <h2 style={{ marginBottom: 0 }}>{loja?.nome}</h2>
                                {loja?.avaliacao && (
                                    <p>★ {String(loja.avaliacao).replace(".", ",")} · Entrega em {loja.tempoEntrega?.replace("-", "–")} · A {String(extras.distancia).replace(".", ",")} km</p>
                                )}
                            </div>
                            <Link to={`/loja/${loja?.id}/cardapio`} className="pg-botao claro pequeno">Ver cardápio</Link>
                        </div>

                        {cartItems.map((item) => (
                            <div className="carrinho-item" key={item.id}>
                                <img src={imagemProduto({ nome: item.nome }, loja?.temaId)} alt={item.nome} />
                                <div className="carrinho-item-info">
                                    <h3>{item.nome}</h3>
                                    <p>{[item.opcao, ...item.adicionais, item.observacao && `“${item.observacao}”`].filter(Boolean).join(" · ") || item.descricao}</p>
                                    <div className="acoes-item">
                                        <button onClick={() => navigate(`/produto/${item.produtoId}`, { state: { editar: item } })}>Editar</button>
                                        <span>·</span>
                                        <button onClick={() => removeItem(item.id)}>Remover</button>
                                    </div>
                                </div>
                                <div className="quantidade">
                                    <button onClick={() => updateQuantity(item.id, item.quantidade - 1)} aria-label="Diminuir">−</button>
                                    <span>{item.quantidade}</span>
                                    <button onClick={() => updateQuantity(item.id, item.quantidade + 1)} aria-label="Aumentar">+</button>
                                </div>
                                <span className="carrinho-item-preco">{moeda(item.preco * item.quantidade)}</span>
                            </div>
                        ))}

                        <Link to={`/loja/${loja?.id}/cardapio`} className="pg-botao claro largo" style={{ marginTop: 6 }}>+ Adicionar mais itens</Link>
                    </section>

                    <section className="pg-card">
                        <div className="endereco-linha">
                            <div>
                                <h2 style={{ marginBottom: 0 }}>Entregar em · {endereco.titulo}</h2>
                                {!editandoEnd && <p>{endereco.rua}<br />{endereco.bairro}</p>}
                            </div>
                            <button className="pg-botao claro pequeno" onClick={() => setEditandoEnd((v) => !v)}>{editandoEnd ? "Cancelar" : "Alterar"}</button>
                        </div>
                        {editandoEnd && (
                            <form onSubmit={salvarEnd}>
                                <label className="campo">Rua e número<input required value={endereco.rua} onChange={(e) => setEndereco({ ...endereco, rua: e.target.value })} /></label>
                                <label className="campo">Bairro, cidade e estado<input required value={endereco.bairro} onChange={(e) => setEndereco({ ...endereco, bairro: e.target.value })} /></label>
                                <button className="pg-botao pequeno" style={{ marginTop: 14 }} type="submit">Salvar endereço</button>
                            </form>
                        )}
                    </section>

                    {sugestoes.length > 0 && (
                        <section>
                            <h2 className="pg-h2">Peça também</h2>
                            <div className="combina-grid" style={{ gridTemplateColumns: "repeat(2,1fr)" }}>
                                {sugestoes.map((p) => (
                                    <div className="combina-item" key={p.id}>
                                        <img src={imagemProduto(p, loja?.temaId)} alt={p.nome} loading="lazy" />
                                        <div><strong>{p.nome}</strong>{moeda(opcoesProduto(p).length ? Math.min(...opcoesProduto(p).map((o) => o.preco)) : p.preco)}</div>
                                        <button className="pg-botao redondo" aria-label={`Adicionar ${p.nome}`}
                                            onClick={() => (opcoesProduto(p).length || adicionaisProduto(p).length) ? navigate(`/produto/${p.id}`) : adicionar(p, { loja })}>+</button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                <aside className="lateral-sticky">
                    <section className="pg-card">
                        <h2>Resumo do pedido</h2>
                        <p className="rotulo-cupom">Cupom de desconto</p>
                        <form className="cupom-form" onSubmit={aplicar}>
                            <input aria-label="Código do cupom" placeholder="Ex.: ARRIVA10" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
                            <button className="pg-botao pequeno" type="submit">Aplicar</button>
                        </form>
                        {aplicado && (
                            <p className={`cupom-msg ${t.cupomValido ? "ok" : "erro"}`}>
                                {t.cupomValido ? `✓ Cupom aplicado · ${t.cupom.mensagem.toLowerCase()}` : t.cupom?.mensagem}
                            </p>
                        )}

                        <div className="linha"><span>Subtotal</span><span>{moeda(subtotal)}</span></div>
                        <div className="linha"><span>Taxa de entrega</span><span>{t.frete === 0 ? "Grátis" : moeda(t.frete)}</span></div>
                        {t.desconto > 0 && <div className="linha desconto"><span>Desconto · {aplicado}</span><span>− {moeda(t.desconto)}</span></div>}
                        <div className="linha-total"><span>Total</span><strong>{moeda(t.total)}</strong></div>

                        <button className="pg-botao largo" disabled={loja?.disponivel === false || subtotal < (extras?.pedidoMinimo ?? 0)} onClick={() => navigate("/checkout")}>
                            Ir para o pagamento →
                        </button>
                        {subtotal < (extras?.pedidoMinimo ?? 0) && <p className="nota">Pedido mínimo de {moeda(extras.pedidoMinimo)}. Faltam {moeda(extras.pedidoMinimo - subtotal)}.</p>}
                        <p className="nota">▯ Entrega estimada em {loja?.tempoEntrega?.replace("-", "–")}</p>
                        {t.desconto > 0 && <p className="aviso-verde">✓ Você está economizando {moeda(t.desconto)} neste pedido.</p>}
                    </section>
                </aside>
            </div>
            {aviso}
        </AppLayout>
    );
}
