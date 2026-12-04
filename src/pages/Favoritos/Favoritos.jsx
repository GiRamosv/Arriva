import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AppLayout from "../../components/AppLayout";
import CardLoja from "../../components/CardLoja";
import CardProdutoMini from "../../components/CardProdutoMini";
import { useAdicionar } from "../../components/useAdicionar";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { useFavoritos } from "../../utils/favoritos";
import { opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";

export default function Favoritos() {
    const navigate = useNavigate();
    const { adicionar, aviso } = useAdicionar();
    const fav = useFavoritos();
    const [aba, setAba] = useState("Todos");

    const lojasReq = useApi(() => api.lojas(), []);
    const temasReq = useApi(() => api.temas(), []);
    const produtosReq = useApi(() => api.todosProdutos(), []);

    const lojas = (lojasReq.dados || []).filter((l) => fav.lojas.includes(l.id));
    const produtos = (produtosReq.dados || []).filter((p) => fav.produtos.includes(p.id));
    const temaDe = (l) => (temasReq.dados || []).find((t) => t.id === l?.temaId);
    const lojaDe = (p) => (lojasReq.dados || []).find((l) => l.id === p.lojaId);
    const carregando = lojasReq.carregando || produtosReq.carregando;

    function aoAdicionar(p) {
        if (opcoesProduto(p).length || adicionaisProduto(p).length) navigate(`/produto/${p.id}`);
        else adicionar(p, { loja: lojaDe(p) });
    }

    return (
        <AppLayout>
            <h1 className="pg-titulo">Favoritos</h1>
            <p className="pg-subtitulo">Seus sabores preferidos, sempre por perto.</p>
            <p className="resumo-fav">♥ {fav.lojas.length} {fav.lojas.length === 1 ? "restaurante" : "restaurantes"} e {fav.produtos.length} {fav.produtos.length === 1 ? "produto salvo" : "produtos salvos"}</p>

            <div className="chips" role="tablist">
                {["Todos", "Restaurantes", "Produtos"].map((a) => (
                    <button key={a} role="tab" aria-selected={aba === a} className={`filtro ${aba === a ? "ativo" : ""}`} onClick={() => setAba(a)}>{a}</button>
                ))}
            </div>

            {carregando && <p className="pg-estado">Carregando favoritos...</p>}

            {!carregando && fav.lojas.length + fav.produtos.length === 0 && (
                <div className="carrinho-vazio">
                    <h2>Você ainda não salvou nada</h2>
                    <p>Toque no coração de um restaurante ou produto para encontrá-lo aqui.</p>
                    <Link to="/restaurantes" className="pg-botao">Ver restaurantes</Link>
                </div>
            )}

            {aba !== "Produtos" && lojas.length > 0 && (
                <>
                    <h2 className="pg-h2">Restaurantes salvos</h2>
                    <div className="grade-lojas">
                        {lojas.map((l) => (
                            <div key={l.id}>
                                <CardLoja loja={l} tema={temaDe(l)} favorita aoFavoritar={(id) => fav.alternar("lojas", id)} />
                                <span className="salvo">♥ Salvo nos favoritos</span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {aba !== "Restaurantes" && produtos.length > 0 && (
                <>
                    <h2 className="pg-h2">Produtos salvos</h2>
                    <div className="grade-prod">
                        {produtos.map((p) => (
                            <CardProdutoMini key={p.id} produto={p} temaId={lojaDe(p)?.temaId} aoAdicionar={aoAdicionar}
                                favorito aoFavoritar={(id) => fav.alternar("produtos", id)} bloqueado={!p.disponivel} />
                        ))}
                    </div>
                </>
            )}
            {aviso}
        </AppLayout>
    );
}
