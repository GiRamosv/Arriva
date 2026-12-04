import { useState } from "react";
import { Link } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import CardLoja from "../../components/CardLoja";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { useFavoritos } from "../../utils/favoritos";
import { corDoTema } from "../../utils/formatar";
import { imagemLoja, tempoMaximo, lojaDisponivel } from "../../utils/enriquecer";

const FILTROS = ["Todos", "Aberto agora", "Entrega grátis", "Até 40 min"];

export default function Restaurantes() {
    const lojasReq = useApi(() => api.lojas(), []);
    const temasReq = useApi(() => api.temas(), []);
    const fav = useFavoritos();

    const [temaId, setTemaId] = useState(null);
    const [filtro, setFiltro] = useState("Todos");

    const temas = temasReq.dados || [];
    const lojas = (lojasReq.dados || []).filter((l) =>
        (!temaId || l.temaId === temaId) &&
        (filtro === "Todos" ||
            (filtro === "Aberto agora" && lojaDisponivel(l)) ||
            (filtro === "Entrega grátis" && l.taxaEntrega === 0) ||
            (filtro === "Até 40 min" && tempoMaximo(l.tempoEntrega) <= 40)));

    const destaque = [...lojas].filter(lojaDisponivel).sort((a, b) => b.avaliacao - a.avaliacao)[0];

    return (
        <AppLayout>
            <h1 className="pg-titulo">Restaurantes</h1>
            <p className="pg-subtitulo">Seus favoritos e novas descobertas, pertinho de você.</p>

            <div className="chips" role="tablist" aria-label="Categorias">
                <button role="tab" aria-selected={!temaId} className={`filtro ${!temaId ? "ativo" : ""}`} onClick={() => setTemaId(null)}>Todos</button>
                {temas.map((t) => (
                    <button key={t.id} role="tab" aria-selected={temaId === t.id} className={`filtro ${temaId === t.id ? "ativo" : ""}`} onClick={() => setTemaId(t.id)}>{t.nome}</button>
                ))}
            </div>
            <div className="chips" role="tablist" aria-label="Filtros">
                {FILTROS.map((f) => (
                    <button key={f} role="tab" aria-selected={filtro === f} className={`filtro ${filtro === f ? "ativo" : ""}`} onClick={() => setFiltro(f)}>{f}</button>
                ))}
            </div>

            {destaque && (
                <section className="banner-categoria" style={{ background: corDoTema(destaque.temaId) }}>
                    <div className="banner-categoria-texto">
                        <small>SELEÇÃO ARRIVA</small>
                        <h2>Seu próximo favorito está aqui.</h2>
                        <p>Conheça o {destaque.nome} e peça do seu jeito.</p>
                        <Link className="pg-botao" to={`/loja/${destaque.id}`}>Ver restaurante →</Link>
                    </div>
                    <img src={imagemLoja(destaque)} alt={destaque.nome} />
                </section>
            )}

            <div className="secao-cab">
                <h2 className="pg-h2">Restaurantes perto de você</h2>
                <span>{lojas.length} {lojas.length === 1 ? "opção" : "opções"} · Rua Augusta, 123</span>
            </div>

            {lojasReq.carregando && <p className="pg-estado">Carregando restaurantes...</p>}
            {lojasReq.erro && <p className="pg-estado erro">{lojasReq.erro}</p>}
            {!lojasReq.carregando && lojas.length === 0 && <p className="pg-estado">Nenhum restaurante com esses filtros.</p>}

            <div className="grade-lojas">
                {lojas.map((l) => (
                    <CardLoja key={l.id} loja={l} tema={temas.find((t) => t.id === l.temaId)}
                        favorita={fav.lojas.includes(l.id)} aoFavoritar={(id) => fav.alternar("lojas", id)} />
                ))}
            </div>
        </AppLayout>
    );
}
