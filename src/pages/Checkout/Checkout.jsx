import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { moeda } from "../../utils/formatar";
import { imagemLoja } from "../../utils/enriquecer";
import { calcularTotais } from "../../utils/totais";
import { marcarCupomUsado } from "../../utils/cupons";
import { lerEndereco, salvarEndereco } from "../../utils/endereco";

const FORMAS = [
    { id: "Pix", nome: "Pix", detalhe: "Aprovação na hora" },
    { id: "Crédito", nome: "Crédito", detalhe: "Visa •••• 4821" },
    { id: "Débito", nome: "Débito", detalhe: "Mastercard •••• 9930" },
    { id: "Dinheiro", nome: "Dinheiro", detalhe: "Pagar na entrega" }
];

// Etapa 2: pagamento. Pedido salvo no navegador (sem banco de dados).
export default function Checkout() {
    const navigate = useNavigate();
    const { usuario } = useAuth();
    const { cartItems, loja, subtotal, clearCart } = useCart();

    const [endereco, setEndereco] = useState(lerEndereco);
    const [editandoEnd, setEditandoEnd] = useState(false);
    const [expressa, setExpressa] = useState(false);
    const [instrucoes, setInstrucoes] = useState("Deixar na portaria");
    const [observacao, setObservacao] = useState("");
    const [pagamento, setPagamento] = useState("Pix");
    const [troco, setTroco] = useState("");

    // Evita que o carrinho vazio (após confirmar) redirecione de volta
    const finalizado = useRef(false);
    if (finalizado.current) return null;
    if (cartItems.length === 0) return <Navigate to="/carrinho" replace />;

    const codigo = localStorage.getItem("arriva-cupom");
    const t = calcularTotais({ subtotal, loja, codigo, expressa });
    const tempoPadrao = loja?.tempoEntrega?.replace("-", "–") || "30–40 min";
    const tempoExpressa = "20–25 min";

    function confirmar() {
        salvarEndereco(endereco);
        const agora = new Date();
        const forma = FORMAS.find((f) => f.id === pagamento);

        const pedido = {
            numero: `#ARV-${String(agora.getTime()).slice(-5)}`,
            criadoEm: agora.toISOString(),
            cliente: usuario?.nome || "Cliente",
            lojaId: loja?.id,
            restaurante: loja?.nome || "Arriva",
            imagem: imagemLoja(loja),
            horario: agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            previsao: `Em ${expressa ? tempoExpressa : tempoPadrao} · Entrega ${expressa ? "expressa" : "padrão"}`,
            endereco: {
                titulo: `Entregar em ${endereco.titulo.toLowerCase()}`,
                linha1: endereco.rua,
                linha2: endereco.bairro,
                observacao: [instrucoes, observacao].filter(Boolean).join(" · ")
            },
            // Pedidos.jsx espera o preço da LINHA (unitário × quantidade)
            produtos: cartItems.map((i) => ({
                id: i.id, nome: i.nome,
                descricao: [i.opcao, ...i.adicionais, i.observacao].filter(Boolean).join(" · ") || i.descricao,
                quantidade: i.quantidade, preco: i.preco * i.quantidade
            })),
            desconto: t.desconto,
            taxaEntrega: t.frete,
            pagamento: pagamento === "Dinheiro" && troco ? `Dinheiro (troco para ${moeda(troco)})` : `${forma.nome} · ${forma.detalhe}`
        };

        try {
            localStorage.setItem("arriva-ultimo-pedido", JSON.stringify(pedido));
            const historico = JSON.parse(localStorage.getItem("arriva-pedidos") || "[]");
            localStorage.setItem("arriva-pedidos", JSON.stringify([pedido, ...historico]));
        } catch { /* armazenamento indisponível: segue */ }

        if (t.cupomValido) marcarCupomUsado(codigo);
        localStorage.removeItem("arriva-cupom");
        finalizado.current = true;
        clearCart();
        navigate("/pedidos");
    }

    return (
        <AppLayout trilha={[{ nome: "Carrinho", to: "/carrinho" }, { nome: "2. Pagamento" }, { nome: "3. Acompanhamento" }]}>
            <h1 className="pg-titulo">Finalizar pedido</h1>
            <p className="pg-subtitulo">Confirme o endereço, a entrega e a forma de pagamento.</p>

            <div className="pg-colunas">
                <div className="pg-pilha">
                    <section className="pg-card">
                        <div className="endereco-linha">
                            <div>
                                <h2 style={{ marginBottom: 0 }}>Entregar em {endereco.titulo.toLowerCase()}</h2>
                                {!editandoEnd && <p><strong style={{ color: "var(--texto)" }}>{endereco.rua}</strong><br />{endereco.bairro}</p>}
                            </div>
                            <button className="pg-botao claro pequeno" onClick={() => { if (editandoEnd) salvarEndereco(endereco); setEditandoEnd((v) => !v); }}>
                                {editandoEnd ? "Salvar" : "Alterar endereço"}
                            </button>
                        </div>
                        {editandoEnd && (
                            <>
                                <label className="campo">Rua e número<input value={endereco.rua} onChange={(e) => setEndereco({ ...endereco, rua: e.target.value })} /></label>
                                <label className="campo">Bairro, cidade e estado<input value={endereco.bairro} onChange={(e) => setEndereco({ ...endereco, bairro: e.target.value })} /></label>
                            </>
                        )}

                        <div className="entrega-opcoes" role="radiogroup" aria-label="Tipo de entrega">
                            <button type="button" role="radio" aria-checked={!expressa} className={`escolha ${!expressa ? "ativa" : ""}`} onClick={() => setExpressa(false)}>
                                <strong>Padrão {!expressa && <em>Selecionada</em>}</strong>
                                <span>{tempoPadrao} · {moeda(loja?.taxaEntrega ?? 0)}</span>
                            </button>
                            <button type="button" role="radio" aria-checked={expressa} className={`escolha ${expressa ? "ativa" : ""}`} onClick={() => setExpressa(true)}>
                                <strong>Expressa {expressa && <em>Selecionada</em>}</strong>
                                <span>{tempoExpressa} · {moeda((loja?.taxaEntrega ?? 0) + 3)}</span>
                            </button>
                        </div>
                    </section>

                    <section className="pg-card">
                        <h2>Instruções de entrega</h2>
                        <div className="entrega-opcoes">
                            {["Deixar na portaria", "Entregar em mãos"].map((op) => (
                                <button type="button" key={op} className={`escolha ${instrucoes === op ? "ativa" : ""}`} onClick={() => setInstrucoes(op)}>
                                    <strong>{instrucoes === op ? "✓ " : ""}{op}</strong>
                                </button>
                            ))}
                        </div>
                        <label className="campo">Recado para o entregador (opcional)
                            <textarea rows={2} maxLength={140} placeholder="Ex.: Portaria 24h, pode deixar com o porteiro." value={observacao} onChange={(e) => setObservacao(e.target.value)} />
                        </label>
                    </section>

                    <section className="pg-card">
                        <h2>Como você quer pagar?</h2>
                        <div className="pagamentos" role="radiogroup">
                            {FORMAS.map((f) => (
                                <div key={f.id} className={`escolha ${pagamento === f.id ? "ativa" : ""}`}>
                                    <label>
                                        <input type="radio" name="pagamento" checked={pagamento === f.id} onChange={() => setPagamento(f.id)} />
                                        <div><strong style={{ marginBottom: 0 }}>{f.nome}{pagamento === f.id && <em style={{ marginLeft: 10 }}>Selecionado</em>}</strong></div>
                                    </label>
                                    <span>{f.detalhe}</span>
                                </div>
                            ))}
                        </div>
                        {pagamento === "Dinheiro" && (
                            <label className="campo">Troco para quanto? (opcional)
                                <input type="number" min={t.total} step="0.01" value={troco} onChange={(e) => setTroco(e.target.value)} />
                            </label>
                        )}
                        <p className="nota">Pagamento simulado: nenhuma cobrança real é feita.</p>
                    </section>
                </div>

                <aside className="lateral-sticky">
                    <section className="pg-card">
                        <h2>Seu pedido · {loja?.nome}</h2>
                        {cartItems.map((i) => (
                            <div key={i.id}>
                                <div className="resumo-item"><span>{i.quantidade}× {i.nome}</span><span>{moeda(i.preco * i.quantidade)}</span></div>
                                <small>{[i.opcao, ...i.adicionais].filter(Boolean).join(" + ") || i.descricao}</small>
                            </div>
                        ))}
                        <div className="linha"><span>Subtotal</span><span>{moeda(subtotal)}</span></div>
                        <div className="linha"><span>Taxa de entrega</span><span>{t.frete === 0 ? "Grátis" : moeda(t.frete)}</span></div>
                        {t.desconto > 0 && <div className="linha desconto"><span>Cupom {codigo}</span><span>− {moeda(t.desconto)}</span></div>}
                        {t.cupomValido && <p className="aviso-verde" style={{ margin: "0 0 4px" }}>✓ {codigo} aplicado · {t.cupom.mensagem.toLowerCase()}</p>}
                        <div className="linha-total"><span>Total</span><strong>{moeda(t.total)}</strong></div>
                        <button className="pg-botao largo" onClick={confirmar}>Fazer pedido · {moeda(t.total)}</button>
                        <p className="nota">Ao confirmar, você concorda com os termos do Arriva.</p>
                    </section>

                    <section className="protegido">
                        <strong>✓ Seu pagamento está protegido</strong>
                        <span>Confira o endereço e os itens antes de concluir.</span>
                    </section>
                    <Link to="/carrinho" className="pg-voltar" style={{ margin: 0 }}>← Voltar ao carrinho</Link>
                </aside>
            </div>
        </AppLayout>
    );
}
