import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import {
  Home,
  Search,
  ClipboardList,
  Heart,
  TicketPercent,
  Settings,
  MapPin,
  ChevronDown,
  Eye,
  Menu,
  X,
  Clock,
  Plus,
  Star,
  SlidersHorizontal,
  Bike,
  Utensils,
  Store,
  Tag,
  Trash2,
} from "lucide-react";

import "./pesquisa.css";

import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { useAdicionar } from "../../components/useAdicionar";
import { useAuth } from "../../context/AuthContext";
import { moeda } from "../../utils/formatar";
import { imagemLoja, imagemProduto, opcoesProduto, adicionaisProduto } from "../../utils/enriquecer";

// "25-40 min" -> 40 (usa o maior valor do intervalo)
function tempoMaximo(texto) {
  const numeros = String(texto).match(/\d+/g);
  return numeros ? Math.max(...numeros.map(Number)) : Infinity;
}

// Remove acentos e deixa minúsculo para comparar textos
const normalizar = (t) =>
  String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// =========================================
// BUSCAS RECENTES
// =========================================

const buscasIniciais = ["Pizza", "Hambúrguer", "Comida japonesa", "Açaí"];

// =========================================
// FILTROS
// =========================================

const filtros = [
  "Todos",
  "Pratos",
  "Restaurantes",
  "Categorias",
  "Entrega grátis",
  "Até 40 min",
];

// =========================================
// COMPONENTE PRINCIPAL
// =========================================


export default function Pesquisa() {

    const navigate = useNavigate();

    // Recupera os parâmetros enviados pela Home
    const [searchParams, setSearchParams] = useSearchParams();

    // Recupera o termo enviado pela URL
    const termoInicial = searchParams.get("q") || "";

    // Controla o menu lateral no celular
    const [menuAberto, setMenuAberto] = useState(false);

    // Controla o texto da pesquisa
    const [pesquisa, setPesquisa] = useState(termoInicial);

    // Controla o filtro selecionado
    const [filtroAtivo, setFiltroAtivo] = useState("Todos");

    // Controla as buscas recentes
    const [buscasRecentes, setBuscasRecentes] = useState(buscasIniciais);

    // Controla os produtos adicionados
    const [adicionados, setAdicionados] = useState([]);

    // Restaurantes favoritos (ids), guardados no navegador
    const [favoritos, setFavoritos] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("arriva-favoritos")) || [];
        } catch {
            return [];
        }
    });

    const { adicionar, aviso } = useAdicionar();
    const { usuario } = useAuth();

    // Dados da API
  const produtosReq = useApi(() => api.todosProdutos(), []);
    const lojasReq = useApi(() => api.lojas(), []);
    const temasReq = useApi(() => api.temas(), []);

    const produtos = produtosReq.dados || [];
    const lojas = lojasReq.dados || [];
    const temas = temasReq.dados || [];

    const lojaDe = (produto) => lojas.find((l) => l.id === produto.lojaId);
    const temaDe = (loja) => temas.find((t) => t.id === loja?.temaId);

    const iniciais = usuario?.nome
      ? usuario.nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("")
      : "EU";

    // Mantém o campo sincronizado quando a URL (?q=) muda
    useEffect(() => {
      setPesquisa(searchParams.get("q") || "");
    }, [searchParams]);

    function alternarFavorito(id) {
      setFavoritos((atuais) => {
        const novos = atuais.includes(id)
          ? atuais.filter((x) => x !== id)
          : [...atuais, id];
        localStorage.setItem("arriva-favoritos", JSON.stringify(novos));
        return novos;
      });
    }

  function registrarBusca() {
    const termo = pesquisa.trim();

    if (!termo) return;

    // Atualiza o endereço da página com o termo pesquisado
    setSearchParams({ q: termo });

    // Atualiza o histórico de buscas
    setBuscasRecentes((anteriores) =>
      [
        termo,
        ...anteriores.filter(
          (busca) => busca.toLowerCase() !== termo.toLowerCase(),
        ),
      ].slice(0, 4),
    );
  }
  // Filtra os produtos conforme o texto e os filtros
  const termo = normalizar(pesquisa);

  const produtosFiltrados = produtos.filter((produto) => {
    const loja = lojaDe(produto);
    const tema = temaDe(loja);

    const correspondePesquisa =
      !termo ||
      normalizar(produto.nome).includes(termo) ||
      normalizar(produto.descricao).includes(termo) ||
      normalizar(loja?.nome || "").includes(termo) ||
      normalizar(tema?.nome || "").includes(termo);

    const correspondeFiltro =
      filtroAtivo === "Todos" ||
      filtroAtivo === "Pratos" ||
      filtroAtivo === "Restaurantes" ||
      (filtroAtivo === "Entrega grátis" && loja?.taxaEntrega === 0) ||
      (filtroAtivo === "Até 40 min" && tempoMaximo(loja?.tempoEntrega) <= 40) ||
      (filtroAtivo === "Categorias" && normalizar(tema?.nome || "").includes(termo));

    return produto.disponivel && correspondePesquisa && correspondeFiltro;
  });

  // Restaurantes que combinam com a busca (nome, descrição ou categoria)
  const lojasRelacionadas = lojas
    .filter((loja) => {
      if (!termo) return true;
      return (
        normalizar(loja.nome).includes(termo) ||
        normalizar(loja.descricao).includes(termo) ||
        normalizar(temaDe(loja)?.nome || "").includes(termo)
      );
    })
    .filter((loja) => filtroAtivo !== "Entrega grátis" || loja.taxaEntrega === 0)
    .filter((loja) => filtroAtivo !== "Até 40 min" || tempoMaximo(loja.tempoEntrega) <= 40)
    .slice(0, 3);

  const totalResultados = filtroAtivo === "Pratos"
    ? produtosFiltrados.length
    : filtroAtivo === "Restaurantes"
      ? lojasRelacionadas.length
      : produtosFiltrados.length + lojasRelacionadas.length;

  // Adiciona um produto à lista demonstrativa
  function adicionarProduto(produto) {
    const loja = lojaDe(produto);

    // Produto com opções/adicionais é escolhido na página da loja
    if (opcoesProduto(produto).length > 0 || adicionaisProduto(produto).length > 0) {
      navigate(`/produto/${produto.id}`);
      return;
    }

    if (adicionar(produto, { loja })) {
      setAdicionados((anteriores) => [...anteriores, produto.id]);
    }
  }

  return (
    <div className="pesquisa-layout">
      {/* =====================================
                MENU LATERAL
            ===================================== */}

      <aside
        className={`pesquisa-sidebar ${menuAberto ? "pesquisa-sidebar-open" : ""}`}
      >
       <button
    className="pesquisa-sidebar-close"
    onClick={() => setMenuAberto(false)}
    aria-label="Fechar menu"
>
          <X />
        </button>

        {/* Logo */}
        <Link to="/home" className="pesquisa-sidebar-logo">
          <img src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`} alt="Logo Arriva" />
        </Link>

        {/* Navegação */}
        <nav className="pesquisa-navigation">
          <NavLink to="/home" className="pesquisa-nav-link">
            <Home />
            <span>Início</span>
          </NavLink>

          <NavLink to="/pesquisa" className="pesquisa-nav-link">
            <Search />
            <span>Buscar</span>
          </NavLink>

          <Link to="/pedidos" className="pesquisa-nav-link">
            <ClipboardList />
            <span>Meus pedidos</span>
          </Link>

          <Link to="/favoritos" className="pesquisa-nav-link">
            <Heart />
            <span>Favoritos</span>
          </Link>

          <Link to="/cupons" className="pesquisa-nav-link">
            <TicketPercent />
            <span>Cupons</span>
          </Link>

          <Link to="/configuracoes" className="pesquisa-nav-link">
            <Settings />
            <span>Configurações</span>
          </Link>
        </nav>

        {/* Mascote */}
        <div className="pesquisa-sidebar-mascot">
          <img src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`} alt="Mascote Arriva" />

          <p>Quando a fome chama a gente Arriva!</p>
        </div>
      </aside>

      {/* Fundo escuro do menu mobile */}
      {menuAberto && (
        <button
          className="pesquisa-overlay"
          onClick={() => setMenuAberto(false)}
          aria-label="Fechar menu"
        />
      )}

      {/* =====================================
                CONTEÚDO PRINCIPAL
            ===================================== */}

      <main className="pesquisa-main">
        {/* CABEÇALHO */}

        <header className="pesquisa-header">
          <button
            className="pesquisa-mobile-menu"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
          >
            <Menu />
          </button>

          {/* Campo de pesquisa */}
          <form
            className="pesquisa-search"
            onSubmit={(event) => {
              event.preventDefault();
              registrarBusca();
            }}
          >
            <Search />

            <input
              type="search"
              placeholder="Busque por pratos ou restaurantes..."
              value={pesquisa}
              onChange={(event) => setPesquisa(event.target.value)}
            />
          </form>

          {/* Acessibilidade */}
          <button className="pesquisa-accessibility">
            <Eye size={15} />
            <span>Visão normal</span>
          </button>

          {/* Endereço */}
          <button className="pesquisa-location">
            <MapPin size={16} />
            <span>Rua Augusta, 123</span>
            <ChevronDown size={14} />
          </button>

          {/* Perfil */}
          <button className="pesquisa-profile" onClick={() => navigate("/perfil")}>
            <span>{iniciais}</span>
            <ChevronDown size={14} />
          </button>
        </header>

        {/* =====================================
                    INTRODUÇÃO DA PESQUISA
                ===================================== */}

        <section className="pesquisa-intro">
          <div>
            <h1>O que você procura?</h1>

            <p>Busque por pratos, restaurantes ou categorias perto de você.</p>
          </div>
        </section>

        {/* =====================================
                    BUSCAS RECENTES
                ===================================== */}

        <section className="recent-searches">
          <div className="pesquisa-section-title">
            <h2>Buscas recentes</h2>

            <button
              onClick={() => setBuscasRecentes([])}
              className="clear-searches"
            >
              Limpar
            </button>
          </div>

          <div className="recent-search-list">
            {buscasRecentes.map((busca, index) => (
              <button
                key={`${busca}-${index}`}
                className="recent-search-item"
                onClick={() => {
                  setPesquisa(busca);
                  setFiltroAtivo("Todos");
                  setSearchParams({ q: busca });
                }}
              >
                <Clock size={12} />
                <span>{busca}</span>
                <X size={11} />
              </button>
            ))}

            {buscasRecentes.length === 0 && (
              <p className="no-recent-searches">Nenhuma busca recente.</p>
            )}
          </div>
        </section>

        {/* =====================================
                    FILTROS
                ===================================== */}

        <section className="pesquisa-filters">
          <div className="filter-heading">
            <SlidersHorizontal size={15} />
            <span>Filtros</span>
          </div>

          <div className="filter-list">
            {filtros.map((filtro) => (
              <button
                key={filtro}
                className={`filter-button ${
                  filtroAtivo === filtro ? "filter-active" : ""
                }`}
                onClick={() => setFiltroAtivo(filtro)}
              >
                {filtro === "Entrega grátis" && <Bike size={12} />}
                {filtro === "Categorias" && <Tag size={12} />}

                {filtro}
              </button>
            ))}
          </div>
        </section>

        {/* =====================================
                    RESULTADOS
                ===================================== */}

        <section className="pesquisa-results">
          <div className="results-heading">
            <div>
              <h2>Resultados para "{pesquisa || "Todos os produtos"}"</h2>

              <p>{produtosReq.carregando ? "Carregando..." : `${totalResultados} opções encontradas`}</p>
            </div>
          </div>

          <div className="results-content">
            {/* LISTA DE PRATOS */}

            {filtroAtivo !== "Restaurantes" && <div className="results-products">
              <h3>
                <Utensils size={15} />
                Pratos
              </h3>

              {produtosFiltrados.length > 0 ? (
                produtosFiltrados.map((produto) => (
                  <article className="search-product-card" key={produto.id}>
                    <img
                      src={imagemProduto(produto, lojaDe(produto)?.temaId)}
                      alt={produto.nome}
                      className="search-product-image"
                    />

                    <div className="search-product-info">
                      <h4>{produto.nome}</h4>

                      <p>{produto.descricao}</p>

                      <span className="search-product-category">
                        {lojaDe(produto)?.nome} · {temaDe(lojaDe(produto))?.nome}
                      </span>

                      <strong>
                        {opcoesProduto(produto).length > 0 ? "a partir de " : ""}
                        {moeda(
                          opcoesProduto(produto).length > 0
                            ? Math.min(...opcoesProduto(produto).map((o) => o.preco))
                            : produto.preco,
                        )}
                      </strong>
                    </div>

                    <button
                      className={`search-add-button ${
                        adicionados.includes(produto.id) ? "search-added" : ""
                      }`}
                      onClick={() => adicionarProduto(produto)}
                      aria-label={`Adicionar ${produto.nome}`}
                      disabled={adicionados.includes(produto.id)}
                    >
                      {adicionados.includes(produto.id) ? (
                        "✓"
                      ) : (
                        <Plus size={17} />
                      )}
                    </button>
                  </article>
                ))
              ) : (
                <div className="pesquisa-empty">
                  <Search size={30} />

                  <h3>Nenhum resultado encontrado</h3>

                  <p>Tente pesquisar por outro prato ou restaurante.</p>
                </div>
              )}
            </div>}

            {/* RESTAURANTES RELACIONADOS */}

            {filtroAtivo !== "Pratos" && <aside className="related-results">
              <h3>
                <Store size={15} />
                Restaurantes
              </h3>

              {lojasRelacionadas.length === 0 && !lojasReq.carregando && (
                <p className="no-recent-searches">Nenhum restaurante encontrado.</p>
              )}

              {lojasRelacionadas.map((loja) => (
                <article className="restaurant-card" key={loja.id}>
                  <div className="restaurant-image-container">
                    <img
                      src={imagemLoja(loja)}
                      alt={`Ambiente do restaurante ${loja.nome}`}
                    />

                    <span className="restaurant-rating">
                      <Star size={11} fill="currentColor" />
                      {loja.avaliacao}
                    </span>
                  </div>

                  <div className="restaurant-information">
                    <div className="restaurant-title-row">
                      <div>
                        <h4>{loja.nome}</h4>
                        <span>{temaDe(loja)?.nome}</span>
                      </div>

                      <button
                        className={`restaurant-favorite ${
                          favoritos.includes(loja.id) ? "favorite-active" : ""
                        }`}
                        onClick={() => alternarFavorito(loja.id)}
                        aria-label="Favoritar restaurante"
                      >
                        <Heart
                          size={17}
                          fill={favoritos.includes(loja.id) ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <p>
                      {loja.tempoEntrega} ·{" "}
                      {loja.taxaEntrega === 0
                        ? "Entrega grátis"
                        : `${moeda(loja.taxaEntrega)} de entrega`}
                    </p>

                    <Link to={`/loja/${loja.id}`} className="restaurant-link">
                      Ver restaurante →
                    </Link>
                  </div>
                </article>
              ))}

              {/* Categorias relacionadas */}

              <div className="related-categories">
                <h3>Categorias relacionadas</h3>

                {temas.map((tema) => (
                  <button
                    key={tema.id}
                    onClick={() => {
                      setPesquisa(tema.nome);
                      setFiltroAtivo("Todos");
                      setSearchParams({ q: tema.nome });
                    }}
                  >
                    <Tag size={12} />
                    {tema.nome}
                  </button>
                ))}
              </div>
            </aside>}
          </div>
        </section>

        {/* RODAPÉ */}

        <footer className="pesquisa-footer">
          <span>© 2026 Arriva. Todos os direitos reservados.</span>
          <span>Feito para quem ama comer bem. 💜</span>
        </footer>
      </main>

      {aviso}
    </div>
  );
}
