
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
    Search,
    MapPin,
    ChevronDown,
    Home,
    Heart,
    Settings,
    TicketPercent,
    ClipboardList,
    Check,
    ArrowRight,
    Star,
    MessageCircle,
    PackageCheck
} from "lucide-react";

import "./Pedidos.css";

// =====================================================
// DADOS DO PEDIDO
// Depois conectaremos esses dados ao pagamento e carrinho.
// =====================================================

const pedidoDemonstracao = {
    numero: "#ARV-20848",
    restaurante: "Smash District",
    imagem: `${import.meta.env.BASE_URL}assets/imagens/smash-district.jpg`,
    horario: "20h10 – 20h20",
    previsao: "Em 25–35 minutos · Entrega padrão",

    endereco: {
        titulo: "Entregar em casa",
        linha1: "Rua Augusta, 123 — Apto 42",
        linha2: "Consolação, São Paulo – SP · 01305-000",
        observacao: "Deixar na portaria. Procurar o Sr. José."
    },

    produtos: [
        {
            id: 1,
            nome: "Smash da casa",
            descricao: "Pão brioche, cheddar e salada",
            quantidade: 2,
            preco: 59.80
        },
        {
            id: 2,
            nome: "Batata rústica",
            descricao: "Porção de 300 g",
            quantidade: 1,
            preco: 16.90
        }
    ],

    taxaEntrega: 0,
    pagamento: "Pix"
};

// Formata os valores em reais
function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// =====================================================
// CABEÇALHO COMPARTILHADO
// =====================================================

function CabecalhoPedidos() {
    const navigate = useNavigate();
    const [termo, setTermo] = useState("");

    function pesquisar(event) {
        event.preventDefault();

        if (!termo.trim()) return;

        navigate(`/pesquisa?q=${encodeURIComponent(termo)}`);
    }

    return (
        <header className="pedido-header">

            <form className="pedido-search" onSubmit={pesquisar}>
                <Search size={18} />

                <input
                    type="search"
                    placeholder="Busque por comidas, restaurantes ou categorias..."
                    value={termo}
                    onChange={(event) => setTermo(event.target.value)}
                />
            </form>

            <button className="pedido-location">
                <MapPin size={17} />
                <span>Rua Augusta, 123</span>
                <ChevronDown size={15} />
            </button>

            <button className="pedido-profile" aria-label="Perfil" onClick={() => navigate("/perfil")}>
                <span>LC</span>
                <ChevronDown size={15} />
            </button>

        </header>
    );
}

// =====================================================
// MENU LATERAL COMPARTILHADO
// =====================================================

function SidebarPedidos() {
    const links = [
        { nome: "Início", caminho: "/home", Icone: Home },
        { nome: "Buscar", caminho: "/pesquisa", Icone: Search },
        { nome: "Meus pedidos", caminho: "/pedidos", Icone: ClipboardList },
        { nome: "Favoritos", caminho: "/favoritos", Icone: Heart },
        { nome: "Cupons", caminho: "/cupons", Icone: TicketPercent },
        { nome: "Configurações", caminho: "/configuracoes", Icone: Settings }
    ];

    return (
        <aside className="pedido-sidebar">

            <Link to="/home" className="pedido-logo">
                <img
                    src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`}
                    alt="Logo Arriva"
                />
            </Link>

            <nav className="pedido-navigation">

                {links.map(({ nome, caminho, Icone }) => (
                    <NavLink
                        key={nome}
                        to={caminho}
                        className={({ isActive }) => `pedido-nav-link ${isActive ? "ativo" : ""}`}
                    >
                        <Icone size={19} strokeWidth={1.8} />
                        <span>{nome}</span>
                    </NavLink>
                ))}

            </nav>

            <div className="pedido-sidebar-mascote">
                <img
                    src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`}
                    alt="Mascote camaleão Arriva"
                />

                <p>
                    Quando a fome chama a
                    <br />
                    gente Arriva!
                </p>
            </div>

        </aside>
    );
}

// =====================================================
// RESUMO DO PEDIDO
// Utilizado nas duas telas.
// =====================================================

function ResumoPedido({ pedido, avaliacao = false }) {

    const subtotal = pedido.produtos.reduce(
        (total, produto) => total + produto.preco,
        0
    );

    const desconto = pedido.desconto || 0;
    const total = subtotal - desconto + pedido.taxaEntrega;

    return (
        <div className="pedido-summary-card">

            <div className="pedido-restaurant">

                <div className="restaurant-photo">
                    <img
                        src={pedido.imagem}
                        alt={pedido.restaurante}
                        onError={(event) => {
                            event.currentTarget.style.display = "none";
                        }}
                    />
                    <span>🍔</span>
                </div>

                <div>
                    <h3>{pedido.restaurante}</h3>
                    <p>Pedido {pedido.numero}</p>
                </div>

            </div>

            <div className="summary-divider" />

            <h3 className="summary-title">
                Resumo do pedido
            </h3>

            <div className="summary-products">

                {pedido.produtos.map((produto) => (
                    <div className="summary-product" key={produto.id}>

                        <div className="summary-product-info">
                            <p>
                                {produto.quantidade}× {produto.nome}
                            </p>

                            <span>{produto.descricao}</span>
                        </div>

                        <strong>
                            {formatarPreco(produto.preco)}
                        </strong>

                    </div>
                ))}

            </div>

            <div className="summary-divider" />

            <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatarPreco(subtotal)}</strong>
            </div>

            {desconto > 0 && (
                <div className="summary-line">
                    <span>Desconto</span>
                    <strong>- {formatarPreco(desconto)}</strong>
                </div>
            )}

            <div className="summary-line">
                <span>Taxa de entrega</span>

                <strong>
                    {pedido.taxaEntrega === 0
                        ? "Grátis"
                        : formatarPreco(pedido.taxaEntrega)}
                </strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
                <strong>
                    {avaliacao ? "Total pago" : "Total do pedido"}
                </strong>

                <strong>{formatarPreco(total)}</strong>
            </div>

            <p className="summary-payment">
                <Check size={13} />
                {pedido.pagamento === "Pix"
                    ? "Pago via Pix (demonstração)"
                    : `Pagamento: ${pedido.pagamento}`}
            </p>

        </div>
    );
}

// =====================================================
// TELA 1 — PEDIDO CONFIRMADO
// =====================================================

export default function Pedidos() {

    const navigate = useNavigate();

    // Recupera o pedido salvo, se existir
    const [pedido] = useState(() => {
        try {
            const salvo = localStorage.getItem("arriva-ultimo-pedido");

            return salvo
                ? { ...pedidoDemonstracao, ...JSON.parse(salvo) }
                : pedidoDemonstracao;
        } catch {
            return pedidoDemonstracao;
        }
    });

    return (
        <div className="pedido-app">

            <SidebarPedidos />

            <main className="pedido-main">

                <CabecalhoPedidos />

                <div className="pedido-content">

                    <div className="pedido-page-heading">
                        <h1>Seu pedido</h1>

                        <div className="pedido-steps">
                            <span> Carrinho <Check size={12} /> </span>
                            <span> Pagamento <Check size={12} /> </span>
                            <span className="step-current">Confirmação</span>
                        </div>
                    </div>

                    <div className="pedido-layout">

                        {/* COLUNA PRINCIPAL */}

                        <div className="pedido-left-column">

                            <section className="confirmation-card">

                                <div className="confirmation-icon">
                                    <Check size={23} strokeWidth={3} />
                                </div>

                                <h2>Pedido confirmado!</h2>

                                <p className="confirmation-description">
                                    O {pedido.restaurante} já recebeu seu
                                    pedido e vai preparar tudo com carinho.
                                </p>

                                {/* PREVISÃO DE ENTREGA */}

                                <div className="delivery-estimate">

                                    <span>PREVISÃO DE ENTREGA</span>

                                    <h3>{pedido.horario}</h3>

                                    <p>{pedido.previsao}</p>

                                </div>

                                {/* ENDEREÇO */}

                                <div className="delivery-address">

                                    <h3>{pedido.endereco.titulo}</h3>

                                    <p>{pedido.endereco.linha1}</p>
                                    <p>{pedido.endereco.linha2}</p>

                                    <span>
                                        {pedido.endereco.observacao}
                                    </span>

                                </div>

                                <button
                                    className="pedido-primary-button"
                                    onClick={() => navigate("/acompanhar")}
                                >
                                    Acompanhar pedido
                                    <ArrowRight size={17} />
                                </button>

                            </section>

                            {/* MENSAGEM INFERIOR */}

                            <section className="relax-card">

                                <h3>Agora é só relaxar.</h3>

                                <p>
                                    Você pode acompanhar o preparo e a entrega
                                    em tempo real.
                                    <br />
                                    Vamos avisar quando seu pedido sair do
                                    restaurante.
                                </p>

                            </section>

                        </div>

                        {/* COLUNA DIREITA */}

                        <aside className="pedido-right-column">

                            <ResumoPedido pedido={pedido} />

                            <section className="help-card">

                                <h3>Precisa de ajuda?</h3>

                                <button
                                    onClick={() =>
                                        window.location.href = "mailto:suporte@arriva.com.br"
                                    }
                                >
                                    Falar com o suporte
                                    <ArrowRight size={15} />
                                </button>

                            </section>

                        </aside>

                    </div>

                </div>

            </main>

        </div>
    );
}

// =====================================================
// TELA 2 — AVALIAR PEDIDO
// =====================================================

export function AvaliacaoPedido() {

    const navigate = useNavigate();

    const [notaGeral, setNotaGeral] = useState(0);
    const [notaComida, setNotaComida] = useState(0);
    const [notaEntrega, setNotaEntrega] = useState(0);
    const [comentario, setComentario] = useState("");
    const [enviado, setEnviado] = useState(false);

    const pedido = pedidoDemonstracao;

    function enviarAvaliacao(event) {
        event.preventDefault();

        if (notaGeral === 0) return;

        const avaliacao = {
            pedido: pedido.numero,
            restaurante: pedido.restaurante,
            notaGeral,
            notaComida,
            notaEntrega,
            comentario,
            data: new Date().toISOString()
        };

        // Salva a avaliação no navegador
        const avaliacoesAnteriores = JSON.parse(
            localStorage.getItem("arriva-avaliacoes") || "[]"
        );

        localStorage.setItem(
            "arriva-avaliacoes",
            JSON.stringify([...avaliacoesAnteriores, avaliacao])
        );

        setEnviado(true);
    }

    // Componente de estrelas reutilizável
    function SeletorEstrelas({ valor, alterar, grande = false }) {
        return (
            <div className={`rating-stars ${grande ? "rating-stars-large" : ""}`}>

                {[1, 2, 3, 4, 5].map((estrela) => (
                    <button
                        type="button"
                        key={estrela}
                        onClick={() => alterar(estrela)}
                        className={valor >= estrela ? "star-selected" : ""}
                        aria-label={`${estrela} estrelas`}
                    >
                        <Star
                            size={grande ? 25 : 21}
                            fill={valor >= estrela ? "currentColor" : "none"}
                        />
                        {grande && <span>{estrela}</span>}
                    </button>
                ))}

            </div>
        );
    }

    return (
        <div className="pedido-app">

            <SidebarPedidos />

            <main className="pedido-main">

                <CabecalhoPedidos />

                <div className="pedido-content">

                    <div className="rating-page-heading">
                        <h1>Avaliar pedido</h1>
                        <p>
                            Sua opinião ajuda a deixar cada entrega melhor.
                        </p>
                    </div>

                    <div className="pedido-layout">

                        <div className="pedido-left-column">

                            <form
                                className="rating-card"
                                onSubmit={enviarAvaliacao}
                            >

                                {enviado ? (

                                    <div className="rating-success">
                                        <div className="confirmation-icon">
                                            <Check size={25} />
                                        </div>

                                        <h2>Obrigado pela avaliação!</h2>

                                        <p>
                                            Sua opinião ajuda o Arriva a
                                            melhorar cada experiência.
                                        </p>

                                        <button
                                            type="button"
                                            className="pedido-primary-button"
                                            onClick={() => navigate("/home")}
                                        >
                                            Voltar para o início
                                            <ArrowRight size={16} />
                                        </button>
                                    </div>

                                ) : (

                                    <>
                                        <h2>Como foi seu pedido?</h2>

                                        <h4>
                                            {pedido.restaurante} · Pedido {pedido.numero}
                                        </h4>

                                        <p className="rating-delivery-date">
                                            Entregue hoje às 20h18
                                        </p>

                                        <div className="general-rating">

                                            <h3>Sua avaliação</h3>

                                            <SeletorEstrelas
                                                valor={notaGeral}
                                                alterar={setNotaGeral}
                                                grande
                                            />

                                            <span>
                                                Escolha de 1 a 5 estrelas
                                            </span>

                                        </div>

                                        <div className="rating-comment">

                                            <label htmlFor="comentario">
                                                Quer contar mais? (opcional)
                                            </label>

                                            <textarea
                                                id="comentario"
                                                maxLength={500}
                                                value={comentario}
                                                onChange={(event) =>
                                                    setComentario(event.target.value)
                                                }
                                                placeholder="O que você achou da comida e da experiência?"
                                            />

                                            <span className="character-count">
                                                {comentario.length}/500 caracteres
                                            </span>

                                        </div>

                                        <div className="optional-rating">

                                            <h3>Avalie também (opcional)</h3>

                                            <div className="optional-rating-row">
                                                <span>Comida</span>

                                                <SeletorEstrelas
                                                    valor={notaComida}
                                                    alterar={setNotaComida}
                                                />
                                            </div>

                                            <div className="optional-rating-row">
                                                <span>Entrega</span>

                                                <SeletorEstrelas
                                                    valor={notaEntrega}
                                                    alterar={setNotaEntrega}
                                                />
                                            </div>

                                        </div>

                                        <button
                                            type="submit"
                                            className="pedido-primary-button"
                                            disabled={notaGeral === 0}
                                        >
                                            Enviar avaliação
                                        </button>

                                        <button
                                            type="button"
                                            className="skip-rating-button"
                                            onClick={() => navigate("/home")}
                                        >
                                            Pular por enquanto
                                        </button>

                                    </>
                                )}

                            </form>

                        </div>

                        <aside className="pedido-right-column">

                            <ResumoPedido
                                pedido={pedido}
                                avaliacao
                            />

                            <section className="rating-info-card">

                                <h3>Cada opinião faz a diferença.</h3>

                                <p>
                                    Seu comentário é opcional. Avalie com
                                    sinceridade para ajudar outros clientes
                                    e o restaurante.
                                </p>

                            </section>

                        </aside>

                    </div>

                </div>

            </main>

        </div>
    );
}
