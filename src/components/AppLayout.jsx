import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    Home as HomeIcon, Search, ClipboardList, Heart, TicketPercent,
    Settings, ShoppingBag, Eye, Menu, X
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { VISOES, visaoAtual, salvarVisao } from "../utils/visao";

import "../pages/Home/Home.css"; // menu lateral e estrutura base
import "./AppLayout.css";

// Menu lateral + cabeçalho do Figma, compartilhados pelas páginas internas.
// `trilha` = migalhas de pão, ex.: ["Início", "Restaurantes", "Burger Hub"]
export default function AppLayout({ children, trilha, placeholderBusca }) {
    const { itemCount } = useCart();
    const { usuario } = useAuth();
    const navigate = useNavigate();

    const [menuAberto, setMenuAberto] = useState(false);
    const [visaoAberta, setVisaoAberta] = useState(false);
    const [visao, setVisao] = useState(visaoAtual);

    const iniciais = usuario?.nome
        ? usuario.nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("")
        : "EU";

    const classeLink = ({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`;

    function pesquisar(event) {
        event.preventDefault();
        const termo = new FormData(event.currentTarget).get("q")?.toString().trim();
        if (termo) navigate(`/pesquisa?q=${encodeURIComponent(termo)}`);
    }

    function escolherVisao(v) {
        setVisao(v);
        salvarVisao(v.id);
        setVisaoAberta(false);
    }

    return (
        <div className="home-layout">
            <aside className={`home-sidebar ${menuAberto ? "sidebar-open" : ""}`}>
                <button className="sidebar-close" onClick={() => setMenuAberto(false)} aria-label="Fechar menu"><X /></button>

                <Link to="/home" className="sidebar-logo">
                    <img src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`} alt="Logo Arriva" />
                </Link>

                <nav className="sidebar-navigation" onClick={() => setMenuAberto(false)}>
                    <NavLink to="/home" className={classeLink}><HomeIcon /><span>Início</span></NavLink>
                    <NavLink to="/pesquisa" className={classeLink}><Search /><span>Buscar</span></NavLink>
                    <NavLink to="/pedidos" className={classeLink}><ClipboardList /><span>Meus pedidos</span></NavLink>
                    <NavLink to="/favoritos" className={classeLink}><Heart /><span>Favoritos</span></NavLink>
                    <NavLink to="/cupons" className={classeLink}><TicketPercent /><span>Cupons</span></NavLink>
                    <NavLink to="/configuracoes" className={classeLink}><Settings /><span>Configurações</span></NavLink>
                </nav>

                <div className="sidebar-mascot">
                    <img src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`} alt="Mascote camaleão Arriva" />
                    <p>Quando a fome chama a gente Arriva!</p>
                </div>
            </aside>

            <main className="home-main app-main">
                <header className="app-header">
                    <button className="mobile-menu-button" onClick={() => setMenuAberto(true)} aria-label="Abrir menu"><Menu /></button>

                    <form className="app-busca" onSubmit={pesquisar}>
                        <Search size={18} />
                        <input name="q" type="search" placeholder={placeholderBusca || "Busque por comidas, restaurantes ou categorias..."} />
                    </form>

                    <span className="app-endereco">Rua Augusta, 123</span>

                    <div className="app-visao">
                        <button type="button" className="app-chip" onClick={() => setVisaoAberta((v) => !v)} aria-haspopup="listbox" aria-expanded={visaoAberta}>
                            <Eye size={15} /> {visao.nome}
                        </button>
                        {visaoAberta && (
                            <ul className="app-visao-menu" role="listbox">
                                {VISOES.map((v) => (
                                    <li key={v.id}><button role="option" aria-selected={v.id === visao.id} onClick={() => escolherVisao(v)}>{v.nome}</button></li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <Link to="/carrinho" className="app-chip app-sacola" aria-label={`Abrir carrinho, ${itemCount} itens`}>
                        <ShoppingBag size={16} /> <strong>{itemCount}</strong>
                    </Link>

                    <button className="app-avatar" onClick={() => navigate("/conta")} aria-label="Abrir minha conta">{iniciais}</button>
                </header>

                {trilha && (
                    <nav className="app-trilha" aria-label="Você está em">
                        {trilha.map((item, i) => (
                            <span key={i}>
                                {item.to ? <Link to={item.to}>{item.nome}</Link> : item.nome}
                                {i < trilha.length - 1 && <em> › </em>}
                            </span>
                        ))}
                    </nav>
                )}

                {children}
            </main>

            {menuAberto && <button className="sidebar-overlay" onClick={() => setMenuAberto(false)} aria-label="Fechar menu" />}
        </div>
    );
}
