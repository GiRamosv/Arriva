import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { moeda } from "../utils/formatar";
import { imagemLoja, extrasLoja, lojaDisponivel } from "../utils/enriquecer";

// Cartão de restaurante (Restaurantes, Categorias e Favoritos).
export default function CardLoja({ loja, tema, selo, favorita, aoFavoritar, rodape }) {
    const extras = extrasLoja(loja, tema);
    const km = String(extras.distancia).replace(".", ",");
    const aberta = lojaDisponivel(loja);

    return (
        <article className="card-loja">
            <Link to={`/loja/${loja.id}`} className="card-loja-foto">
                <img src={imagemLoja(loja)} alt={`Foto de ${loja.nome}`} loading="lazy" />
                {selo && <span className="card-loja-selo">★ {String(loja.avaliacao).replace(".", ",")}</span>}
            </Link>
            <div className="card-loja-corpo">
                <div className="card-loja-titulo">
                    <Link to={`/loja/${loja.id}`}><h3>{loja.nome}</h3></Link>
                    {aoFavoritar && (
                        <button className={`coracao ${favorita ? "ativo" : ""}`} onClick={() => aoFavoritar(loja.id)}
                            aria-pressed={favorita} aria-label={favorita ? `Remover ${loja.nome} dos favoritos` : `Favoritar ${loja.nome}`}>
                            <Heart size={18} fill={favorita ? "currentColor" : "none"} />
                        </button>
                    )}
                </div>
                <p className="card-loja-tipo">{tema?.nome}</p>
                <p className="card-loja-linha"><strong>{!selo && `★ ${String(loja.avaliacao).replace(".", ",")} · `}{loja.tempoEntrega.replace("-", "–")} · {loja.taxaEntrega === 0 ? "Entrega grátis" : moeda(loja.taxaEntrega)}</strong></p>
                <p className="card-loja-status">{rodape || `${aberta ? "✓ Aberto" : "Fechado"} · A ${km} km de você`}</p>
            </div>
        </article>
    );
}
