import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import { useAdicionar } from "../../components/useAdicionar";
import { useCart } from "../../context/CartContext";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { moeda } from "../../utils/formatar";
import { imagemProduto, categoriaProduto, extrasProduto, lojaDisponivel, opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";

const MAX_ADICIONAIS = 3;
const MAX_OBS = 140;

export default function Produto() {
    const { id } = useParams();
    const produtoReq = useApi(() => api.produto(id), [id]);
    const produto = produtoReq.dados;
    const lojaReq = useApi(() => (produto ? api.loja(produto.lojaId) : Promise.resolve(null)), [produto?.lojaId]);
    const irmaosReq = useApi(() => (produto ? api.produtosDaLoja(produto.lojaId) : Promise.resolve([])), [produto?.lojaId]);

    return (
        <AppLayout trilha={[
            { nome: "Início", to: "/home" },
            { nome: lojaReq.dados?.nome || "Loja", to: produto ? `/loja/${produto.lojaId}` : undefined },
            { nome: produto?.nome || "Produto" }
        ]}>
            {produtoReq.carregando && <p className="pg-estado">Carregando produto...</p>}
            {produtoReq.erro && <p className="pg-estado erro">{produtoReq.erro}</p>}
            {produto && lojaReq.dados && (
                // key: reinicia o formulário ao trocar de produto
                <Detalhe key={produto.id} produto={produto} loja={lojaReq.dados} irmaos={irmaosReq.dados || []} />
            )}
        </AppLayout>
    );
}

function Detalhe({ produto, loja, irmaos }) {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { removeItem } = useCart();
    const { adicionar, aviso } = useAdicionar();
    const extras = extrasProduto(produto);
    const opcoes = opcoesProduto(produto);
    const listaAdicionais = adicionaisProduto(produto);

    // Se veio do carrinho (Editar), preenche com o que o cliente tinha escolhido
    const editando = state?.editar;
    const [opcao, setOpcao] = useState(() =>
        opcoes.find((o) => o.nome === editando?.opcao) || opcoes.find((o) => o.nome === "Ao ponto") || opcoes[0] || null);
    const [adicionais, setAdicionais] = useState(() =>
        editando
            ? listaAdicionais.filter((a) => editando.adicionais?.includes(a.nome))
            : listaAdicionais.filter((a) => a.nome === "Bacon crocante"));
    const [observacao, setObservacao] = useState(editando?.observacao || "");
    const [quantidade, setQuantidade] = useState(editando?.quantidade || 1);

    const precoBase = opcao ? opcao.preco : produto.preco;
    const unitario = precoBase + adicionais.reduce((s, a) => s + a.preco, 0);
    const bloqueado = !produto.disponivel || !lojaDisponivel(loja);
    const precosDiferem = new Set(opcoes.map((o) => o.preco)).size > 1;

    function alternar(a) {
        setAdicionais((atuais) => {
            if (atuais.some((x) => x.nome === a.nome)) return atuais.filter((x) => x.nome !== a.nome);
            return atuais.length >= MAX_ADICIONAIS ? atuais : [...atuais, a];
        });
    }

    function confirmar() {
        // Ao editar, troca a linha antiga pela nova
        if (editando) removeItem(editando.id);
        const ok = adicionar(produto, { loja, opcao, adicionais, quantidade, observacao });
        if (ok) navigate(editando ? "/carrinho" : `/loja/${loja.id}/cardapio`);
    }

    const combinam = irmaos
        .filter((p) => p.id !== produto.id && p.disponivel && categoriaProduto(p) !== categoriaProduto(produto))
        .slice(0, 3);

    return (
        <>
            <div className="produto-grid">
                <div>
                    <img className="produto-foto" src={imagemProduto(produto, loja.temaId)} alt={produto.nome} />
                    <div className="produto-infos">
                        <div className="produto-info"><strong>Serve {extras.porcoes}</strong><span>{extras.porcoes === 1 ? "pessoa" : "pessoas"}</span></div>
                        <div className="produto-info"><strong>{extras.kcal} kcal</strong><span>aproximado</span></div>
                        <div className="produto-info"><strong>{extras.preparo} min</strong><span>de preparo</span></div>
                    </div>
                    <section className="pg-card">
                        <h3 style={{ marginBottom: 8 }}>Informações sobre alergênicos</h3>
                        <p className="nota" style={{ margin: 0, fontSize: 14 }}>{extras.alergenicos}</p>
                    </section>
                </div>

                <div className="produto-painel">
                    <section className="pg-card">
                        <Link className="produto-loja" to={`/loja/${loja.id}`}>{loja.nome} ›</Link>
                        <h1>{produto.nome}</h1>
                        <p className="produto-nota">★ {extras.avaliacao.toFixed(1).replace(".", ",")} · {extras.totalAvaliacoes} avaliações{produto.tipo === "combo" ? " · Combo" : ""}</p>
                        <p className="produto-desc">{produto.descricao}</p>
                        <p className="produto-preco">{moeda(precoBase)}</p>
                    </section>

                    {opcoes.length > 0 && (
                        <section className="grupo-opcoes">
                            <header>{produto.nome === "Hub Clássico" ? "Ponto da carne" : "Escolha uma opção"} <span>Obrigatório · 1 opção</span></header>
                            {opcoes.map((o) => {
                                const marcada = opcao?.nome === o.nome;
                                return (
                                    <div className={`opcao ${marcada ? "marcada" : ""}`} key={o.nome}>
                                        <label>
                                            <input type="radio" name="opcao" checked={marcada} onChange={() => setOpcao(o)} />
                                            {o.nome}
                                        </label>
                                        <span>{marcada && <span className="ok">✓ Selecionado</span>}{precosDiferem && <small>{moeda(o.preco)}</small>}</span>
                                    </div>
                                );
                            })}
                        </section>
                    )}

                    {listaAdicionais.length > 0 && (
                        <section className="grupo-opcoes">
                            <header>Adicionais <span>Opcional · Até {MAX_ADICIONAIS} · {adicionais.length} selecionado{adicionais.length === 1 ? "" : "s"}</span></header>
                            {listaAdicionais.map((a) => {
                                const marcado = adicionais.some((x) => x.nome === a.nome);
                                const cheio = !marcado && adicionais.length >= MAX_ADICIONAIS;
                                return (
                                    <div className={`opcao ${marcado ? "marcada" : ""} ${cheio ? "desabilitada" : ""}`} key={a.nome}>
                                        <label>
                                            <input type="checkbox" checked={marcado} disabled={cheio} onChange={() => alternar(a)} />
                                            {a.nome}
                                        </label>
                                        <span>{marcado && <span className="ok">✓ Selecionado</span>}<small>+ {moeda(a.preco)}</small></span>
                                    </div>
                                );
                            })}
                        </section>
                    )}

                    <section className="campo-obs">
                        <label htmlFor="obs">Alguma observação?</label>
                        <textarea id="obs" rows={2} maxLength={MAX_OBS} placeholder="Ex.: sem cebola, molho à parte..." value={observacao} onChange={(e) => setObservacao(e.target.value)} />
                        <small>{observacao.length}/{MAX_OBS} caracteres</small>
                    </section>

                    <div className="produto-acoes">
                        <div className="quantidade">
                            <button onClick={() => setQuantidade((q) => Math.max(1, q - 1))} aria-label="Diminuir">−</button>
                            <span>{quantidade}</span>
                            <button onClick={() => setQuantidade((q) => q + 1)} aria-label="Aumentar">+</button>
                        </div>
                        <button className="pg-botao" disabled={bloqueado} onClick={confirmar}>
                            {bloqueado ? "Indisponível" : `${editando ? "Atualizar" : "Adicionar"} · ${moeda(unitario * quantidade)}`}
                        </button>
                    </div>
                </div>
            </div>

            {combinam.length > 0 && (
                <section className="combina">
                    <h2 className="pg-h2">Combina com</h2>
                    <div className="combina-grid">
                        {combinam.map((p) => (
                            <div className="combina-item" key={p.id}>
                                <Link to={`/produto/${p.id}`}><img src={imagemProduto(p, loja.temaId)} alt={p.nome} loading="lazy" /></Link>
                                <div><strong>{p.nome}</strong>{moeda(p.opcoes.length ? Math.min(...p.opcoes.map((o) => o.preco)) : p.preco)}</div>
                                <button className="pg-botao redondo" aria-label={`Adicionar ${p.nome}`}
                                    onClick={() => (p.opcoes.length || p.adicionais.length) ? navigate(`/produto/${p.id}`) : adicionar(p, { loja })}>+</button>
                            </div>
                        ))}
                    </div>
                </section>
            )}
            {aviso}
        </>
    );
}
