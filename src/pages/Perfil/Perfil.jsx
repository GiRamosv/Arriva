
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Home, Search, ClipboardList, Heart, TicketPercent, Settings,
  MapPin, ChevronDown, Eye, ShoppingBag, Pencil, Plus, CreditCard,
  ArrowRight, Menu, X, Check
} from "lucide-react";
import "./Perfil.css";
import { useAuth } from "../../context/AuthContext";

function Sidebar({ menuAberto, fecharMenu }) {
  const links = [
    { to: "/home", label: "Início", Icon: Home },
    { to: "/pesquisa", label: "Buscar", Icon: Search },
    { to: "/pedidos", label: "Meus pedidos", Icon: ClipboardList },
    { to: "/favoritos", label: "Favoritos", Icon: Heart },
    { to: "/cupons", label: "Cupons", Icon: TicketPercent },
    { to: "/configuracoes", label: "Configurações", Icon: Settings },
  ];

  return (
    <>
      <aside className={`perfil-sidebar ${menuAberto ? "perfil-sidebar-open" : ""}`}>
        <button className="perfil-close-menu" onClick={fecharMenu} aria-label="Fechar menu">
          <X size={20} />
        </button>

        <Link to="/home" className="perfil-logo">
          <img src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`} alt="Logo Arriva" />
        </Link>

        <nav className="perfil-navigation" aria-label="Navegação principal">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={fecharMenu}
              className={({ isActive }) => `perfil-nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="perfil-mascote">
          <img src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`} alt="Mascote camaleão Arriva" />
          <p>Quando a fome chama a gente Arriva!</p>
        </div>
      </aside>

      {menuAberto && (
        <button className="perfil-overlay" onClick={fecharMenu} aria-label="Fechar menu" />
      )}
    </>
  );
}

export default function Perfil() {
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);
  const { usuario, perfilAtivo, definirPerfilAtivo } = useAuth();

  function trocarPerfil(perfil) {
    definirPerfilAtivo(perfil);
    navigate(perfil === "loja" ? "/loja/painel" : "/home", { replace: true });
  }

  return (
    <div className="perfil-app">
      <Sidebar menuAberto={menuAberto} fecharMenu={() => setMenuAberto(false)} />

      <main className="perfil-main">
        <header className="perfil-header">
          <button className="perfil-mobile-menu" onClick={() => setMenuAberto(true)} aria-label="Abrir menu">
            <Menu />
          </button>

          <form className="perfil-search" onSubmit={(event) => {
            event.preventDefault();
            const termo = event.currentTarget.elements.busca.value.trim();
            if (termo) navigate(`/pesquisa?q=${encodeURIComponent(termo)}`);
          }}>
            <Search size={17} />
            <input name="busca" type="search" placeholder="Busque por comidas, restaurantes ou categorias..." />
          </form>

          <button className="perfil-location" onClick={() => navigate("/configuracoes")}>
            <MapPin size={16} />
            <span>Rua Augusta, 123</span>
            <ChevronDown size={14} />
          </button>

          <button className="perfil-accessibility" onClick={() => navigate("/configuracoes")}>
            <Eye size={15} />
            <span>Visão normal</span>
          </button>

          <button className="perfil-cart" onClick={() => navigate("/carrinho")} aria-label="Abrir carrinho">
            <ShoppingBag size={17} />
            <span>3</span>
          </button>

          <button className="perfil-avatar-small" onClick={() => navigate("/perfil")} aria-label="Meu perfil">
            LC
          </button>
        </header>

        <section className="perfil-heading">
          <div>
            <h1>Meu perfil</h1>
            <p>Seus dados, seus favoritos e tudo o que facilita seu próximo pedido.</p>
          </div>

          <div className="perfil-account-toggle" aria-label="Tipo de conta">
            <button className={perfilAtivo === "cliente" ? "selected" : ""} onClick={() => trocarPerfil("cliente")}>
              {perfilAtivo === "cliente" && <Check size={13} />} Cliente
            </button>
            <button className={perfilAtivo === "loja" ? "selected" : ""} onClick={() => trocarPerfil("loja")}>
              {perfilAtivo === "loja" && <Check size={13} />} Loja
            </button>
          </div>
        </section>

        <section className="perfil-hero">
          <img
            className="perfil-photo"
            src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=faces"
            alt="Foto de perfil de Mariana Costa"
          />
          <div className="perfil-hero-info">
            <h2>{usuario?.nome || "Sua conta Arriva"}</h2>
            <p>{usuario?.email || "Acesse seus dados e preferências"}{usuario?.telefone ? ` · ${usuario.telefone}` : ""}</p>
            <span>✓ Perfil {perfilAtivo === "loja" ? "Loja" : "Cliente"} · Arriva</span>
          </div>
          <button className="perfil-edit-button" onClick={() => navigate("/configuracoes")}>
            Editar perfil
          </button>
        </section>

        <section className="perfil-stats">
          <Link to="/pedidos" className="perfil-stat-card">
            <strong>24</strong>
            <b>Pedidos realizados</b>
            <span>Veja seu histórico <ArrowRight size={12} /></span>
          </Link>
          <Link to="/favoritos" className="perfil-stat-card">
            <strong>10</strong>
            <b>Favoritos salvos</b>
            <span>Restaurantes e produtos <ArrowRight size={12} /></span>
          </Link>
          <Link to="/cupons" className="perfil-stat-card">
            <strong>6</strong>
            <b>Cupons disponíveis</b>
            <span>Economize no próximo pedido <ArrowRight size={12} /></span>
          </Link>
        </section>

        <section className="perfil-details-grid">
          <article className="perfil-info-card">
            <h3>Informações pessoais</h3>
            <dl>
              <dt>Nome completo</dt><dd>Mariana Costa Albuquerque</dd>
              <dt>Telefone</dt><dd>+55 11 98765-4321</dd>
              <dt>CPF</dt><dd>•••.482.•••-09</dd>
              <dt>Nascimento</dt><dd>14/08/1994</dd>
            </dl>
          </article>

          <article className="perfil-info-card">
            <h3>Endereços salvos</h3>
            <div className="perfil-address">
              <b>⌂ Casa · Padrão</b>
              <p>Rua Augusta, 123 — Apto 42<br />Consolação, São Paulo – SP</p>
            </div>
            <div className="perfil-address">
              <b>Trabalho</b>
              <p>Av. Paulista, 1578 — 12º andar<br />Bela Vista, São Paulo – SP</p>
            </div>
            <button className="perfil-outline-button" onClick={() => navigate("/configuracoes")}>
              <Plus size={14} /> Novo endereço
            </button>
          </article>

          <article className="perfil-info-card">
            <h3>Formas de pagamento</h3>
            <div className="perfil-payment">
              <b>Visa crédito · Principal</b>
              <p>•••• 4821 · Venc. 09/28</p>
            </div>
            <div className="perfil-payment">
              <b>Mastercard débito</b>
              <p>•••• 9930 · Venc. 03/27</p>
            </div>
            <div className="perfil-payment">
              <b>Pix · Pagamento instantâneo</b>
            </div>
            <button className="perfil-outline-button" onClick={() => navigate("/configuracoes")}>
              <CreditCard size={14} /> Gerenciar pagamentos
            </button>
          </article>
        </section>

        <section className="perfil-order-card">
          <div className="perfil-order-image">
            <img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=180&h=180&fit=crop" alt="Hambúrguer do pedido" />
          </div>
          <div className="perfil-order-info">
            <h3>Seu pedido em andamento</h3>
            <b>Burger Hub · R$ 88,43</b>
            <span>✓ Saiu para entrega · Previsão 20:10–20:15</span>
            <p>Hub Clássico, batata rústica e milkshake de baunilha.</p>
          </div>
          <span className="perfil-order-number">#ARV-20847</span>
          <button className="perfil-track-button" onClick={() => navigate("/pedidos")}>
            Acompanhar pedido <ArrowRight size={14} />
          </button>
        </section>
      </main>
    </div>
  );
}
