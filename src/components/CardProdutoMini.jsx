import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { moeda } from "../utils/formatar";
import { imagemProduto, opcoesProduto } from "../utils/enriquecer";

// Cartão compacto de produto (Categorias e Favoritos).
export default function CardProdutoMini({ produto, temaId, aoAdicionar, favorito, aoFavoritar, bloqueado }) {
    const opcoes = opcoesProduto(produto);
    const preco = opcoes.length ? Math.min(...opcoes.map((o) => o.preco)) : produto.preco;

    return (
        <article className={`card-mini ${bloqueado ? "item-indisponivel" : ""}`}>
            <Link to={`/produto/${produto.id}`}><img src={imagemProduto(produto, temaId)} alt={produto.nome} loading="lazy" /></Link>
            <div className="card-mini-info">
                <div className="card-loja-titulo">
                    <Link to={`/produto/${produto.id}`}><h3>{produto.nome}</h3></Link>
                    {aoFavoritar && (
                        <button className={`coracao ${favorito ? "ativo" : ""}`} onClick={() => aoFavoritar(produto.id)}
                            aria-pressed={favorito} aria-label={favorito ? `Remover ${produto.nome} dos favoritos` : `Favoritar ${produto.nome}`}>
                            <Heart size={16} fill={favorito ? "currentColor" : "none"} />
                        </button>
                    )}
                </div>
                <p>{produto.descricao}</p>
                <div className="card-rodape">
                    <strong>{opcoes.length ? "a partir de " : ""}{moeda(preco)}</strong>
                    <button className="pg-botao redondo" disabled={bloqueado} onClick={() => aoAdicionar(produto)} aria-label={`Adicionar ${produto.nome}`}>+</button>
                </div>
            </div>
        </article>
    );
}
