import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import { useCart } from "../../context/CartContext";
import { cupons, cuponsUsados, cupomExpirado, formatarValidade, listaCupons } from "../../utils/cupons";

export default function Cupons() {
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const [aba, setAba] = useState("Disponíveis");
    const [codigo, setCodigo] = useState("");
    const [msg, setMsg] = useState(null);
    const [copiado, setCopiado] = useState("");
    const usados = cuponsUsados();

    const estado = (c) => (usados.includes(c.codigo) ? "Usados" : cupomExpirado(c) ? "Expirados" : "Disponíveis");
    const visiveis = listaCupons.filter((c) => estado(c) === aba);
    const destaque = cupons.ARRIVA10;

    function usar(cod) {
        try { localStorage.setItem("arriva-cupom", cod); } catch { /* ignora */ }
        navigate(itemCount > 0 ? "/carrinho" : "/restaurantes");
    }

    async function copiar(cod) {
        try { await navigator.clipboard.writeText(cod); } catch { /* sem permissão */ }
        setCopiado(cod);
        setTimeout(() => setCopiado(""), 1500);
    }

    function resgatar(e) {
        e.preventDefault();
        const cod = codigo.trim().toUpperCase();
        const c = cupons[cod];
        // valida só a existência e a validade; o mínimo é checado no carrinho
        if (!c) return setMsg({ ok: false, texto: "Código inválido." });
        if (cupomExpirado(c)) return setMsg({ ok: false, texto: "Este cupom expirou." });
        if (usados.includes(cod)) return setMsg({ ok: false, texto: "Você já usou este cupom." });
        try { localStorage.setItem("arriva-cupom", cod); } catch { /* ignora */ }
        setMsg({ ok: true, texto: `✓ ${cod} resgatado. Ele será aplicado no seu carrinho.` });
        setCodigo("");
    }

    return (
        <AppLayout>
            <h1 className="pg-titulo">Cupons e descontos</h1>
            <p className="pg-subtitulo">Uma economia a mais para deixar seu pedido ainda melhor.</p>

            <section className="cupom-destaque">
                <div>
                    <small>DESTAQUE DA SEMANA</small>
                    <h2>{destaque.titulo} no próximo pedido</h2>
                    <p>Em todos os restaurantes • até R$ {destaque.maximo} de desconto</p>
                    <div className="linha-codigo">
                        <strong>ARRIVA10</strong>
                        <button className="pg-botao claro" onClick={() => copiar("ARRIVA10")}>{copiado === "ARRIVA10" ? "Copiado ✓" : "Copiar código"}</button>
                    </div>
                </div>
                <img src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`} alt="Mascote Arriva" />
            </section>

            <div className="chips" role="tablist">
                {["Disponíveis", "Usados", "Expirados"].map((a) => (
                    <button key={a} role="tab" aria-selected={aba === a} className={`filtro ${aba === a ? "ativo" : ""}`} onClick={() => setAba(a)}>{a}</button>
                ))}
            </div>

            <div className="grade-cupons">
                {visiveis.map((c) => (
                    <article className={`cupom-card ${aba !== "Disponíveis" ? "inativo" : ""}`} key={c.codigo}>
                        <div className="cupom-lado" style={{ background: c.cor }}><strong>{c.destaque}</strong><span>{c.rotulo}</span></div>
                        <div className="cupom-corpo">
                            <h3>{c.titulo}</h3>
                            <p>{c.descricao}</p>
                            <small>{c.minimo ? `Pedido mínimo de R$ ${c.minimo} · ` : ""}Válido até {formatarValidade(c.validade)}</small>
                            <div className="cupom-acoes">
                                <strong>{c.codigo}</strong>
                                <div>
                                    <button className="pg-botao claro pequeno" onClick={() => copiar(c.codigo)}>{copiado === c.codigo ? "Copiado ✓" : "Copiar código"}</button>
                                    {aba === "Disponíveis" && <button className="pg-botao pequeno" onClick={() => usar(c.codigo)}>Aplicar</button>}
                                </div>
                            </div>
                        </div>
                    </article>
                ))}
                {visiveis.length === 0 && <p className="pg-estado" style={{ gridColumn: "1/-1" }}>Nenhum cupom {aba.toLowerCase()}.</p>}

                <section className="resgate">
                    <h3>Tem um código de desconto?</h3>
                    <p>Resgate seu benefício e economize no pedido.</p>
                    <form onSubmit={resgatar}>
                        <input aria-label="Código do cupom" placeholder="Digite o código" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
                        <button className="pg-botao" type="submit">Resgatar</button>
                    </form>
                    {msg && <p className={`cupom-msg ${msg.ok ? "ok" : "erro"}`}>{msg.texto}</p>}
                </section>
            </div>

            <p className="nota">Como usar: escolha um cupom e aplique no carrinho. Um cupom por pedido; os descontos não são cumulativos.</p>
        </AppLayout>
    );
}
