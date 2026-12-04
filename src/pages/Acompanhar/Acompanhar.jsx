import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import { moeda } from "../../utils/formatar";

// Acompanhamento SIMULADO: o progresso avança com o tempo para demonstração.
// Para ajustar a velocidade, altere SEGUNDOS_POR_ETAPA.
const SEGUNDOS_POR_ETAPA = 20;
const ETAPAS = [
    { nome: "Pedido confirmado", minutos: 0 },
    { nome: "Preparando", minutos: 3 },
    { nome: "Retirado", minutos: 20 },
    { nome: "Entregue", minutos: 30 }
];
const TEXTOS = [
    { selo: "PEDIDO RECEBIDO", titulo: "Recebemos seu pedido!", texto: "O restaurante já foi avisado e vai começar o preparo.", falta: 30 },
    { selo: "EM PREPARO", titulo: "Seu pedido está sendo preparado", texto: "Estamos caprichando para ele sair quentinho.", falta: 25 },
    { selo: "SAIU PARA ENTREGA", titulo: "Seu pedido está chegando!", texto: "Carlos já retirou seu pedido e está a caminho de você.", falta: 12 },
    { selo: "ENTREGUE", titulo: "Pedido entregue. Bom apetite!", texto: "Esperamos que tenha gostado. Que tal avaliar?", falta: 0 }
];

const hora = (data, min) => new Date(data.getTime() + min * 60000).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h");

function lerPedido() {
    try { return JSON.parse(localStorage.getItem("arriva-ultimo-pedido")); } catch { return null; }
}

export default function Acompanhar() {
    const [pedido] = useState(lerPedido);
    const [agora, setAgora] = useState(Date.now());

    useEffect(() => {
        const t = setInterval(() => setAgora(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);

    if (!pedido) {
        return (
            <AppLayout>
                <div className="carrinho-vazio">
                    <h2>Nenhum pedido para acompanhar</h2>
                    <p>Faça um pedido e acompanhe tudo por aqui.</p>
                    <Link to="/restaurantes" className="pg-botao">Ver restaurantes</Link>
                </div>
            </AppLayout>
        );
    }

    const inicio = new Date(pedido.criadoEm);
    const decorrido = (agora - inicio.getTime()) / 1000;
    const etapa = Math.min(3, Math.floor(decorrido / SEGUNDOS_POR_ETAPA));
    const t = TEXTOS[etapa];
    const subtotal = pedido.produtos.reduce((s, p) => s + p.preco, 0);
    const itens = pedido.produtos.reduce((s, p) => s + p.quantidade, 0);
    const total = subtotal - (pedido.desconto || 0) + pedido.taxaEntrega;
    const km = (1.8 * (3 - etapa) / 3).toFixed(1).replace(".", ",");
    const progresso = [0.05, 0.15, 0.6, 1][etapa];
    // ponto do entregador ao longo da rota
    const rota = [[60, 250], [140, 200], [230, 170], [320, 110], [420, 90], [500, 60]];
    const pos = rota[Math.min(rota.length - 1, Math.round(progresso * (rota.length - 1)))];

    return (
        <AppLayout>
            <h1 className="pg-titulo">Acompanhe seu pedido</h1>
            <p className="pg-subtitulo">Pedido {pedido.numero} · {pedido.restaurante}</p>

            <section className="rastreio" aria-live="polite">
                <div className="rastreio-topo">
                    <div>
                        <small>{t.selo}</small>
                        <h2>{t.titulo}</h2>
                        <p>{t.texto}</p>
                    </div>
                    {etapa < 3 && (
                        <div className="chega"><span>Chega em</span><strong>{t.falta} min</strong><span><small>{hora(inicio, 28)} – {hora(inicio, 33)}</small></span></div>
                    )}
                </div>
                <div className="etapas">
                    {ETAPAS.map((e, i) => (
                        <div key={e.nome} className={`etapa ${i < etapa ? "feita" : i === etapa ? "atual" : ""}`}>
                            <i>{i < etapa ? "✓" : i + 1}</i>
                            <div><b>{e.nome}</b><span>{i === 3 ? `Previsão: ${hora(inicio, 30)}` : `${hora(inicio, e.minutos)}${i === etapa && i === 2 ? " • A caminho" : ""}`}</span></div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="pg-colunas">
                <div className="pg-pilha">
                    <section className="pg-card">
                        <div className="secao-cab"><h2 style={{ margin: 0 }}>Acompanhe a rota</h2><span style={{ color: "var(--roxo-principal)" }}>● Atualizado agora</span></div>
                        <svg className="mapa" viewBox="0 0 560 320" role="img" aria-label="Mapa ilustrativo da rota do entregador">
                            <rect width="560" height="320" fill="#E9E0F4" />
                            <g stroke="#fff" strokeWidth="14" strokeLinecap="round" fill="none">
                                <path d="M0 60 H560 M0 160 H560 M0 255 H560 M90 0 V320 M230 0 V320 M390 0 V320 M500 0 V320" />
                            </g>
                            <rect x="105" y="75" width="110" height="70" rx="10" fill="#CFE5D2" /><rect x="405" y="175" width="80" height="65" rx="10" fill="#CFE5D2" />
                            <path d="M60 250 L140 200 L230 170 L320 110 L420 90 L500 60" stroke="#5B167F" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round" fill="none" />
                            <circle cx="500" cy="60" r="11" fill="#280A46" /><text x="500" y="38" textAnchor="middle" fontSize="12" fill="#280A46">Você</text>
                            <circle cx="60" cy="250" r="11" fill="#E39866" /><text x="60" y="283" textAnchor="middle" fontSize="12" fill="#280A46">{pedido.restaurante}</text>
                            <circle cx={pos[0]} cy={pos[1]} r="13" fill="#5B167F" stroke="#fff" strokeWidth="3" />
                        </svg>
                        <p className="nota">{etapa < 3 ? `Carlos está a ${km} km de você • entrega ${pedido.previsao.includes("expressa") ? "expressa" : "padrão"}` : "Entrega concluída."} <em>(rota ilustrativa)</em></p>
                    </section>

                    <section className="pg-card">
                        <h2>{pedido.endereco.titulo}</h2>
                        <p style={{ margin: 0, fontSize: 14 }}><strong>{pedido.endereco.linha1}</strong><br />{pedido.endereco.linha2}</p>
                        {pedido.endereco.observacao && <p className="nota">Instruções: {pedido.endereco.observacao}</p>}
                    </section>
                </div>

                <aside className="lateral-sticky">
                    <section className="pg-card">
                        <h2>Seu entregador</h2>
                        <div className="entregador">
                            <div className="foto">CM</div>
                            <div><strong>Carlos M.</strong><span>★ 4,9 · 1.240 entregas</span><span>Honda CG · BRA-2E19</span></div>
                        </div>
                        <a className="pg-botao claro largo" href="mailto:suporte@arriva.app?subject=Pedido%20" onClick={(e) => e.currentTarget.href = `mailto:suporte@arriva.app?subject=Pedido ${pedido.numero}`}>Falar com o suporte</a>
                    </section>

                    <section className="pg-card">
                        <h2>{pedido.restaurante}</h2>
                        <p className="nota" style={{ marginTop: 0 }}>Pedido {pedido.numero} · {itens} {itens === 1 ? "item" : "itens"}</p>
                        {pedido.produtos.map((p) => (
                            <div className="resumo-item" key={p.id}><span>{p.quantidade}× {p.nome}</span><span>{moeda(p.preco)}</span></div>
                        ))}
                        <div style={{ height: 12 }} />
                        <div className="linha"><span>Subtotal</span><span>{moeda(subtotal)}</span></div>
                        <div className="linha"><span>Taxa de entrega</span><span>{pedido.taxaEntrega === 0 ? "Grátis" : moeda(pedido.taxaEntrega)}</span></div>
                        {pedido.desconto > 0 && <div className="linha desconto"><span>Desconto</span><span>− {moeda(pedido.desconto)}</span></div>}
                        <div className="linha-total"><span>Total</span><strong style={{ fontSize: 24 }}>{moeda(total)}</strong></div>
                        <p className="aviso-verde" style={{ margin: 0 }}>✓ {pedido.pagamento}</p>
                    </section>

                    <section className="ajuda">
                        <h3>Precisa de ajuda?</h3>
                        <p>Estou aqui para ajudar com seu pedido.</p>
                        <Link to="/pedidos" className="pg-botao claro largo">Ver meus pedidos</Link>
                    </section>
                </aside>
            </div>
        </AppLayout>
    );
}
