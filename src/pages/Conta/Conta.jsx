import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../../components/AppLayout";
import { useAuth } from "../../context/AuthContext";

const PEDIR = [
    ["Início", "Explore restaurantes e categorias perto de você.", "/home", "Ir para o início"],
    ["Buscar", "Encontre um prato, uma loja ou uma categoria.", "/pesquisa", "Buscar agora"],
    ["Meus pedidos", "Acompanhe entregas e peça novamente.", "/pedidos", "Ver pedidos"]
];
const CONTA = [
    ["Favoritos", "Os restaurantes que você adora, sempre por perto.", "/favoritos", "Ver favoritos"],
    ["Cupons", "Economize no próximo pedido.", "/cupons", "Ver cupons"],
    ["Configurações", "Dados pessoais, endereços e preferências.", "/configuracoes", "Abrir configurações"]
];

function Bloco({ titulo, itens }) {
    return (
        <section className="pg-card conta-cartao">
            <h2>{titulo}</h2>
            {itens.map(([nome, desc, to, botao]) => (
                <div className="conta-item" key={nome}>
                    <h3>{nome}</h3><p>{desc}</p>
                    <Link to={to} className="pg-botao claro pequeno">{botao}</Link>
                </div>
            ))}
        </section>
    );
}

export default function Conta() {
    const { usuario, definirPerfilAtivo } = useAuth();
    const navigate = useNavigate();
    function abrirPainelLoja() {
        definirPerfilAtivo("loja");
        navigate("/loja/painel", { replace: true });
    }
    return (
        <AppLayout>
            <div className="cardapio-topo">
                <div>
                    <p className="conta-eyebrow">ARRIVA / CONTA DO CLIENTE</p>
                    <h1 className="pg-titulo">Sua fome tem endereço.</h1>
                    <p className="pg-subtitulo">{usuario?.nome ? `Olá, ${usuario.nome.split(" ")[0]}! ` : ""}Encontre seus favoritos e cuide da sua conta.</p>
                </div>
                <Link to="/perfil" className="pg-botao">Ver meu perfil</Link>
            </div>

            <section className="conta-faixa">
                <strong>Quando a fome chama a gente Arriva!</strong>
                <p>Você está na conta de cliente. Peça, acompanhe e aproveite.</p>
            </section>

            <div className="grade-2" style={{ marginTop: 0 }}>
                <Bloco titulo="Quero pedir" itens={PEDIR} />
                <Bloco titulo="Sua conta" itens={CONTA} />
            </div>

            <section className="conta-loja">
                <h2>Quer gerenciar uma loja?</h2>
                <p>O painel da loja é separado da sua conta de cliente.</p>
                <button className="pg-botao claro" type="button" onClick={abrirPainelLoja}>Ir para o painel da loja</button>
            </section>
        </AppLayout>
    );
}
