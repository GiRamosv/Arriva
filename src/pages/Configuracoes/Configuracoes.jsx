import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { VISOES, visaoAtual, salvarVisao } from "../../utils/visao";

const PADRAO = { status: true, promocoes: true, novidades: false, emailSms: true };
const lerPrefs = () => { try { return { ...PADRAO, ...JSON.parse(localStorage.getItem("arriva-prefs")) }; } catch { return PADRAO; } };

function Interruptor({ ligado, aoAlternar, rotulo }) {
    return (
        <div className={`interruptor ${ligado ? "on" : "off"}`}>
            <span>{ligado ? "✓ Ativado" : "− Desativado"}</span>
            <button role="switch" aria-checked={ligado} aria-label={rotulo} onClick={aoAlternar} />
        </div>
    );
}

export default function Configuracoes() {
    const navigate = useNavigate();
    const { alterarSenha, excluirConta, sair } = useAuth();
    const [visao, setVisao] = useState(visaoAtual);
    const [prefs, setPrefs] = useState(lerPrefs);
    const [senhaAberta, setSenhaAberta] = useState(false);
    const [senhas, setSenhas] = useState({ atual: "", nova: "" });
    const [msg, setMsg] = useState(null);
    const [confirmaExcluir, setConfirmaExcluir] = useState(false);
    const [nota, setNota] = useState("");

    function escolher(v) { setVisao(v); salvarVisao(v.id); }
    function alternar(chave) {
        const novo = { ...prefs, [chave]: !prefs[chave] };
        setPrefs(novo);
        try { localStorage.setItem("arriva-prefs", JSON.stringify(novo)); } catch { /* ignora */ }
    }
    function trocarSenha(e) {
        e.preventDefault();
        const r = alterarSenha(senhas.atual, senhas.nova);
        setMsg(r.ok ? { ok: true, texto: "✓ Senha alterada com sucesso." } : { ok: false, texto: r.mensagem });
        if (r.ok) { setSenhas({ atual: "", nova: "" }); setSenhaAberta(false); }
    }

    return (
        <AppLayout>
            <h1 className="pg-titulo">Configurações</h1>
            <p className="pg-subtitulo">Deixe o Arriva do seu jeito. Suas preferências valem para Cliente e Loja.</p>

            <section className="pg-card">
                <div className="secao-cab" style={{ marginBottom: 6 }}>
                    <h2 style={{ margin: 0 }}>Acessibilidade visual</h2>
                    <span style={{ color: "var(--roxo-principal)" }}>✓ {visao.nome} selecionada</span>
                </div>
                <p className="nota" style={{ margin: 0, fontSize: 14 }}>Escolha o modo de visão. Status, seleções e ações sempre incluem texto e indicadores, além da cor.</p>
                <div className="cartoes-visao" role="radiogroup" aria-label="Modo de visão">
                    {VISOES.map((v) => (
                        <button key={v.id} role="radio" aria-checked={visao.id === v.id} className={`cartao-visao ${visao.id === v.id ? "ativo" : ""}`} onClick={() => escolher(v)}>
                            <small>{visao.id === v.id ? "◉ Selecionado" : "○ Selecionar"}</small>
                            <strong>{v.nome}</strong><span>{v.descricao}</span>
                        </button>
                    ))}
                </div>
                <div className="faixa-status"><span>✓ Pedido confirmado</span><span>◷ Em preparo</span><span>! Atenção necessária</span></div>
                <p className="nota" style={{ margin: 0 }}>A preferência fica salva neste navegador e vale para todo o app.</p>
            </section>

            <div className="grade-2">
                <section className="pg-card">
                    <h2>Notificações</h2>
                    {[["status", "Status do pedido", "Atualizações de preparo e entrega."], ["promocoes", "Promoções e cupons", "Ofertas escolhidas para você."], ["novidades", "Novidades da Arriva", "Novos restaurantes e recursos."], ["emailSms", "E-mail e SMS", "Recibos e resumos dos pedidos."]].map(([k, t, d]) => (
                        <div className="pref-linha" key={k}>
                            <div><strong>{t}</strong><span>{d}</span></div>
                            <Interruptor ligado={prefs[k]} aoAlternar={() => alternar(k)} rotulo={t} />
                        </div>
                    ))}
                </section>

                <section className="pg-card">
                    <h2>Conta e privacidade</h2>
                    <div className="pref-linha"><strong>Idioma</strong><span>Português (Brasil)</span></div>
                    <div className="pref-linha"><strong>Privacidade e segurança</strong><button className="link" onClick={() => setNota("Seus dados ficam apenas neste navegador. Nenhuma permissão extra é solicitada.")}>Gerenciar permissões →</button></div>
                    <div className="pref-linha"><strong>Senha</strong><button className="link" onClick={() => { setSenhaAberta((v) => !v); setMsg(null); }}>Alterar senha →</button></div>
                    {senhaAberta && (
                        <form onSubmit={trocarSenha}>
                            <label className="campo">Senha atual<input type="password" required value={senhas.atual} onChange={(e) => setSenhas({ ...senhas, atual: e.target.value })} /></label>
                            <label className="campo">Nova senha (mín. 8 caracteres)<input type="password" required minLength={8} value={senhas.nova} onChange={(e) => setSenhas({ ...senhas, nova: e.target.value })} /></label>
                            <button className="pg-botao pequeno" style={{ margin: "12px 0" }} type="submit">Salvar nova senha</button>
                        </form>
                    )}
                    <div className="pref-linha"><strong>Central de ajuda</strong><a className="link" style={{ color: "var(--roxo-principal)", fontSize: 13, fontWeight: 500, textDecoration: "none" }} href="mailto:suporte@arriva.app">Falar com o suporte →</a></div>
                    {msg && <p className={`cupom-msg ${msg.ok ? "ok" : "erro"}`}>{msg.texto}</p>}
                    {nota && <p className="nota">{nota}</p>}
                    <div className="cupom-acoes" style={{ marginTop: 16 }}>
                        <button className="pg-botao" onClick={() => { sair(); navigate("/login"); }}>Sair da conta</button>
                        {!confirmaExcluir
                            ? <button className="pg-botao claro perigo" onClick={() => setConfirmaExcluir(true)}>Excluir conta</button>
                            : <button className="pg-botao perigo" style={{ background: "#B3261E", color: "#fff" }} onClick={() => { excluirConta(); navigate("/login"); }}>Confirmar exclusão</button>}
                    </div>
                    {confirmaExcluir && <p className="nota perigo">Isso apaga sua conta deste navegador. Não dá para desfazer.</p>}
                </section>
            </div>
        </AppLayout>
    );
}
