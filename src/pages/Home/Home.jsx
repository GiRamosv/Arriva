import { useState } from "react";

import {
  Home as HomeIcon,
  Search,
  ClipboardList,
  Heart,
  TicketPercent,
  Settings,
  MapPin,
  ChevronDown,
  Eye,
  Gift,
  Bike,
  Coins,
  ShoppingBag,
  Plus,
  Menu,
  X,
} from "lucide-react";
import { VISOES, visaoAtual, salvarVisao } from "../../utils/visao";

import "./Home.css";

import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAdicionar } from "../../components/useAdicionar";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { moeda, imagemDoTema, corDoTema } from "../../utils/formatar";
import { imagemLoja, imagemProduto, lojaDisponivel, opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export default function Home() {
  // Recupera a função de adicionar produtos ao carrinho
  const { itemCount } = useCart();
  const { adicionar, aviso } = useAdicionar();
  const { usuario } = useAuth();

  // Dados vindos da API do back-end
  const temasReq = useApi(() => api.temas(), []);
  const lojasReq = useApi(() => api.lojas(), []);
  const produtosReq = useApi(() => api.produtos(), []);

  const categorias = temasReq.dados || [];
  const lojas = lojasReq.dados || [];
  const produtos = produtosReq.dados || [];

  const iniciais = usuario?.nome
    ? usuario.nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("")
    : "EU";

  // Busca a loja de um produto (para adicionar ao carrinho com a taxa correta)
  const lojaDe = (produto) => lojas.find((l) => l.id === produto.lojaId);

  // Permite navegar entre as páginas
  const navigate = useNavigate();

  // Controla o menu lateral em telas menores
  const [menuAberto, setMenuAberto] = useState(false);

  // Controla a categoria selecionada
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todas");

  // Controla a pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [visao, setVisao] = useState(visaoAtual);
  const [visaoAberta, setVisaoAberta] = useState(false);

  // Lojas do tema selecionado (a pesquisa vai para a página /pesquisa)
  const lojasFiltradas = lojas.filter(
    (loja) =>
      categoriaSelecionada === "Todas" || loja.temaId === categoriaSelecionada,
  );

  // Produtos em destaque: do tema selecionado (ou os primeiros de cada loja)
  const produtosFiltrados = produtos
    .filter((produto) => {
      const loja = lojaDe(produto);
      return (
        loja &&
        lojaDisponivel(loja) &&
        produto.disponivel &&
        (categoriaSelecionada === "Todas" || loja.temaId === categoriaSelecionada)
      );
    })
    .slice(0, 9);

  // Produto com opções precisa ser escolhido na página da loja
  function aoAdicionar(produto) {
    const loja = lojaDe(produto);

    if (opcoesProduto(produto).length > 0 || adicionaisProduto(produto).length > 0) {
      navigate(`/produto/${produto.id}`);
      return;
    }

    adicionar(produto, { loja });
  }

  return (
    <div className="home-layout">
      {/* MENU LATERAL */}

      <aside className={`home-sidebar ${menuAberto ? "sidebar-open" : ""}`}>
        <button
          className="sidebar-close"
          onClick={() => setMenuAberto(false)}
          aria-label="Fechar menu"
        >
          <X />
        </button>

        <Link to="/home" className="sidebar-logo">
          <img src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`} alt="Logo Arriva" />
        </Link>

        <nav className="sidebar-navigation">
          <NavLink to="/home" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <HomeIcon />
            <span>Início</span>
          </NavLink>

          <Link to="/pesquisa" className="sidebar-link">
            <Search />
            <span>Buscar</span>
          </Link>

          <Link to="/carrinho" className="sidebar-link">
            <ShoppingBag />
            <span>Meu carrinho ({itemCount})</span>
          </Link>

           <Link to="/pedidos" className="sidebar-link">
    <ClipboardList />
    <span>Meus pedidos</span>
</Link>

          <Link to="/favoritos" className="sidebar-link">
            <Heart />
            <span>Favoritos</span>
          </Link>

          <Link to="/cupons" className="sidebar-link">
            <TicketPercent />
            <span>Cupons</span>
          </Link>

          <Link to="/configuracoes" className="sidebar-link">
            <Settings />
            <span>Configurações</span>
          </Link>
        </nav>

        <div className="sidebar-mascot">
          <img
            src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`}
            alt="Mascote camaleão Arriva"
          />

          <p>Quando a fome chama a gente Arriva!</p>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}

      <main className="home-main">
        {/* CABEÇALHO */}

        <header className="home-header">
          {/* Botão para abrir o menu no celular */}
          <button
            className="mobile-menu-button"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
          >
            <Menu />
          </button>

          {/* Barra de pesquisa conectada à página Pesquisa */}
          <form
            className="home-search"
            onSubmit={(event) => {
              event.preventDefault();

              const termo = pesquisa.trim();

              if (!termo) return;

              // Envia o texto digitado para a página Pesquisa
              navigate(`/pesquisa?q=${encodeURIComponent(termo)}`);
            }}
          >
            <Search />

            <input
              type="search"
              placeholder="Busque por comidas, restaurantes ou categorias..."
              value={pesquisa}
              onChange={(event) => setPesquisa(event.target.value)}
            />
          </form>

          {/* Acessibilidade */}
          <div className="home-visao">
          <button className="accessibility-button" onClick={() => setVisaoAberta((aberta) => !aberta)} aria-haspopup="listbox" aria-expanded={visaoAberta}>
            <Eye size={15} />
            <span>{visao.nome}</span>
            <ChevronDown size={14} />
          </button>
          {visaoAberta && (
            <ul className="home-visao-menu" role="listbox" aria-label="Modo de visão">
              {VISOES.map((opcao) => (
                <li key={opcao.id}>
                  <button type="button" role="option" aria-selected={opcao.id === visao.id} title={opcao.descricao} onClick={() => { setVisao(opcao); salvarVisao(opcao.id); setVisaoAberta(false); }}>
                    {opcao.nome}
                  </button>
                </li>
              ))}
            </ul>
          )}
          </div>

          {/* Endereço */}
          <button className="location-button">
            <MapPin size={16} />
            <span>Rua Augusta, 123</span>
            <ChevronDown size={14} />
          </button>

          {/* Perfil */}
          <button className="profile-button" onClick={() => navigate("/perfil")} aria-label="Abrir meu perfil">
            <span>{iniciais}</span>
            <ChevronDown size={14} />
          </button>
        </header>

        {/* BENEFÍCIOS E CUPONS */}

        <section className="benefits-section" id="cupons">
          <div className="section-heading">
            <div>
              <p className="home-eyebrow">VANTAGENS ARRIVA</p>

              <h2>Seus benefícios</h2>

              <p>Aproveite suas vantagens e descubra novas recompensas.</p>
            </div>

            <Link to="/cupons">Ver todos os cupons →</Link>
          </div>

          <div className="benefits-grid">
            {/* Primeira compra */}

            <article className="benefit-card first-purchase">
              <div className="benefit-icon">
                <Gift />
              </div>

              <div className="benefit-info">
                <span>BOAS-VINDAS</span>
                <h3>15% OFF</h3>
                <p>Na sua primeira compra.</p>
              </div>

              <span className="benefit-tag">NOVO</span>
            </article>

            {/* Entrega grátis */}

            <article className="benefit-card free-delivery">
              <div className="benefit-icon">
                <Bike />
              </div>

              <div className="benefit-info">
                <span>SUA PRÓXIMA RECOMPENSA</span>
                <h3>3 de 5 pedidos</h3>
                <p>Complete mais 2 e ganhe entrega grátis.</p>

                <div className="benefit-progress">
                  <div className="benefit-progress-fill" />
                </div>
              </div>
            </article>

            {/* Pontos */}

            <article className="benefit-card reward-points">
              <div className="benefit-icon">
                <Coins />
              </div>

              <div className="benefit-info">
                <span>ARRIVA PONTOS</span>
                <h3>120 pontos</h3>
                <p>Acumule pontos com seus pedidos.</p>
              </div>
            </article>

            {/* Desconto especial */}

            <article className="benefit-card special-discount">
              <div className="benefit-icon">
                <TicketPercent />
              </div>

              <div className="benefit-info">
                <span>CUPOM ESPECIAL</span>
                <h3>R$ 10 OFF</h3>
                <p>Em pedidos acima de R$ 60.</p>
              </div>
            </article>
          </div>
        </section>

        {/* BANNER INSTITUCIONAL */}

        <section className="brand-banner">
          <div className="brand-banner-text">
            <span>SEU PRÓXIMO SABOR FAVORITO</span>

            <h2>
              Quando a fome chama,
              <br />a gente Arriva!
            </h2>

            <p>Conectando você aos sabores que fazem seu dia melhor.</p>
          </div>

          <img
            src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`}
            alt="Arriva - sua próxima experiência favorita"
          />
        </section>

        {/* CATEGORIAS */}

        <section className="categories-section">
          <div className="section-heading">
            <div>
              <h2>Explore as categorias</h2>

              <p>Escolha uma categoria e encontre seu próximo favorito.</p>
            </div>
          </div>

          <div className="categories-grid">
            {temasReq.carregando && <p className="pg-estado">Carregando categorias...</p>}
            {temasReq.erro && (
              <p className="pg-estado erro">
                Não foi possível carregar as categorias. O servidor está ligado? ({temasReq.erro})
              </p>
            )}

            {categorias.map((categoria) => (
              <button
                key={categoria.id}
                className={`category-card ${
                  categoriaSelecionada === categoria.id
                    ? "category-selected"
                    : ""
                }`}
                onClick={() => navigate(`/categoria/${categoria.slug}`)}
                style={{ backgroundColor: corDoTema(categoria.id) }}
              >
                <img src={imagemDoTema(categoria.id)} alt={categoria.nome} />

                <span>{categoria.nome}</span>
              </button>
            ))}
          </div>
        </section>

        {/* RESTAURANTES */}

        <section className="products-section" id="restaurantes">
          <div className="section-heading">
            <div>
              <h2>Restaurantes</h2>

              <p>Escolha uma loja para ver o cardápio completo.</p>
            </div>

            <Link to="/restaurantes" className="products-count">
              Ver todos →
            </Link>
          </div>

          <div className="lojas-grid">
            {lojasFiltradas.map((loja) => (
              <Link to={`/loja/${loja.id}`} className="loja-card" key={loja.id}>
                <img src={imagemLoja(loja)} alt={loja.nome} loading="lazy" />

                <div className="loja-card-info">
                  <h3>{loja.nome}</h3>
                  <p>{loja.descricao}</p>

                  <div className="loja-card-meta">
                    <span>⭐ {loja.avaliacao}</span>
                    <span>{loja.tempoEntrega}</span>
                    <span>
                      {loja.taxaEntrega === 0 ? "Grátis" : moeda(loja.taxaEntrega)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* PRODUTOS */}

        <section className="products-section" id="produtos">
          <div className="section-heading">
            <div>
              <h2>Sabores para todos os momentos</h2>

              <p>
                Uma seleção de pratos, lanches e delícias das nossas categorias.
              </p>
            </div>

            <span className="products-count">
              {produtosFiltrados.length} opções disponíveis
            </span>
          </div>

          {produtosFiltrados.length > 0 ? (
            <div className="products-grid">
              {produtosFiltrados.map((produto) => (
                <article className="product-card" key={produto.id}>
                  <img
                    className="product-image"
                    src={imagemProduto(produto, lojaDe(produto)?.temaId)}
                    alt={produto.nome}
                    loading="lazy"
                  />

                  <div className="product-information">
                    <h3>{produto.nome}</h3>

                    <p className="product-description">
                      {lojaDe(produto)?.nome} · {produto.descricao}
                    </p>

                    <div className="product-bottom">
                      <strong>{moeda(produto.preco)}</strong>

                      <button
                        className="add-product-button"
                        onClick={() => aoAdicionar(produto)}
                        aria-label={`Adicionar ${produto.nome} ao carrinho`}
                      >
                        <Plus />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-products">
              <ShoppingBag />

              <h3>Nenhum produto encontrado.</h3>

              <p>Experimente pesquisar por outro sabor.</p>
            </div>
          )}
        </section>

        {/* RODAPÉ */}

        <footer className="home-footer">
          <p>© 2026 Arriva. Todos os direitos reservados.</p>
          <span>Feito para quem ama comer bem. 💜</span>
        </footer>
      </main>

      {aviso}

      {/* FUNDO DO MENU MOBILE */}

      {menuAberto && (
        <button
          className="sidebar-overlay"
          onClick={() => setMenuAberto(false)}
          aria-label="Fechar menu"
        />
      )}
    </div>
  );
}
