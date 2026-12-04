
import { Link, NavLink } from "react-router-dom";
import { Home, Search, ClipboardList, Heart, TicketPercent, Settings, ArrowLeft } from "lucide-react";
import "./AccountPages.css";

const links = [
  ["/home", "Início", Home],
  ["/pesquisa", "Buscar", Search],
  ["/pedidos", "Meus pedidos", ClipboardList],
  ["/favoritos", "Favoritos", Heart],
  ["/cupons", "Cupons", TicketPercent],
  ["/configuracoes", "Configurações", Settings],
];

export function AccountLayout({ title, description, children }) {
  return (
    <div className="account-app">
      <aside className="account-sidebar">
        <Link to="/home" className="account-logo">
          <img src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`} alt="Logo Arriva" />
        </Link>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} className={({isActive}) => `account-nav-link ${isActive ? "active" : ""}`}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="account-mascot">
          <img src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`} alt="Mascote Arriva" />
          <p>Quando a fome chama a gente Arriva!</p>
        </div>
      </aside>
      <main className="account-main">
        <header className="account-topbar">
          <Link to="/home" className="account-back"><ArrowLeft size={16} /> Voltar ao início</Link>
          <Link to="/perfil" className="account-user">LC · Meu perfil</Link>
        </header>
        <h1>{title}</h1>
        <p className="account-description">{description}</p>
        <section className="account-content">{children}</section>
      </main>
    </div>
  );
}

export function Favoritos() {
  return <AccountLayout title="Meus favoritos" description="Encontre rapidamente os restaurantes e produtos que você salvou.">
    <div className="account-empty"><Heart size={32}/><h2>Seus favoritos ficam aqui</h2><p>Explore a página inicial e salve os pratos e restaurantes que mais gostar.</p><Link to="/home">Explorar Arriva</Link></div>
  </AccountLayout>;
}

export function Cupons() {
  return <AccountLayout title="Meus cupons" description="Acompanhe seus descontos disponíveis para os próximos pedidos.">
    <div className="account-coupon"><div><span>CUPOM DE BOAS-VINDAS</span><h2>10% OFF</h2><p>Na sua próxima compra pelo Arriva.</p></div><strong>ARRIVA10</strong></div>
    <div className="account-coupon"><div><span>ENTREGA ESPECIAL</span><h2>Frete grátis</h2><p>Em restaurantes selecionados.</p></div><strong>FRETEGRATIS</strong></div>
  </AccountLayout>;
}

export function Configuracoes() {
  return <AccountLayout title="Configurações" description="Gerencie seus dados e preferências da sua conta Arriva.">
    <div className="account-setting"><div><h2>Dados pessoais</h2><p>Atualize nome, telefone e informações da sua conta.</p></div><Link to="/perfil">Ver perfil</Link></div>
    <div className="account-setting"><div><h2>Endereços</h2><p>Gerencie seus endereços de entrega salvos.</p></div><button>Gerenciar</button></div>
    <div className="account-setting"><div><h2>Pagamentos</h2><p>Consulte e atualize suas formas de pagamento.</p></div><button>Gerenciar</button></div>
    <div className="account-setting"><div><h2>Acessibilidade</h2><p>Preferências de visualização e leitura.</p></div><button>Preferências</button></div>
  </AccountLayout>;
}
