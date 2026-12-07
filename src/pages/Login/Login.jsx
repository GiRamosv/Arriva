
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

import AuthSidebar from "../../components/Authsidebar";
import "./Login.css";

export default function Login() {

    // Controla a visualização da senha
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const perfilLoja = new URLSearchParams(location.search).get("perfil") === "loja";
    const { entrar } = useAuth();
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");

    // Valida o login (simulado) e entra no app
    function enviar(event) {
        event.preventDefault();
        const resultado = entrar(email, senha, perfilLoja ? "loja" : "cliente");

        if (!resultado.ok) {
            setErro(resultado.mensagem);
            return;
        }

        navigate(perfilLoja ? "/loja/painel" : "/home", { replace: true });
    }

    return (
        <div className="auth-layout">

            {/* Menu lateral compartilhado */}
            <AuthSidebar />

            {/* Área principal */}
            <main className="auth-main">

                {/* Links superiores */}
                <div className="auth-topbar">

                    <Link to="/acesso">
                        ← Voltar ao início
                    </Link>

                    <a href="mailto:suporte@arriva.com">
                        Precisa de ajuda?
                    </a>

                </div>

                {/* Formulário */}
                <section className="auth-content">

                    <p className="auth-eyebrow">
                        {perfilLoja ? "Acesso da sua loja" : "Sua conta Arriva"}
                    </p>

                    <h1>
                        {perfilLoja ? "Que bom ter sua loja de volta!" : "Que bom ter você de volta!"}
                    </h1>

                    <p className="auth-description">
                        {perfilLoja ? "Entre para acompanhar seus pedidos, produtos e o movimento da loja." : "Entre para pedir seus favoritos e descobrir novos sabores."}
                    </p>

                    <form
                        className="auth-form"
                        onSubmit={enviar}
                    >

                        {/* E-mail */}
                        <div className="auth-field">

                            <label htmlFor="email">
                                E-mail
                            </label>

                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="seuemail@exemplo.com"
                                required
                            />

                        </div>

                        {/* Senha */}
                        <div className="auth-field">

                            <label htmlFor="senha">
                                Senha
                            </label>

                            <div className="login-password">

                                <input
                                    type={mostrarSenha ? "text" : "password"}
                                    id="senha"
                                    value={senha}
                                    onChange={(event) => setSenha(event.target.value)}
                                    placeholder="Digite sua senha"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setMostrarSenha(!mostrarSenha)}
                                    aria-label="Mostrar ou ocultar senha"
                                >
                                    {mostrarSenha ? <EyeOff /> : <Eye />}
                                </button>

                            </div>

                        </div>

                        {/* Opções da conta */}
                        <div className="login-options">

                            <label className="remember-option">
                                <input type="checkbox" />
                                <span>Manter conectado</span>
                            </label>

                            <Link to="/recuperar-senha" className="auth-link">
                                Esqueci minha senha
                            </Link>

                        </div>

                        {erro && (
                            <p role="alert" style={{ color: "#B3261E", fontSize: 13, margin: 0 }}>
                                {erro}
                            </p>
                        )}

                        {/* Entrar */}
                        <button
                            type="submit"
                            className="auth-primary-button"
                        >
                            Entrar
                        </button>

                    </form>

                    {/* Separador */}
                    <div className="login-divider">
                        <span></span>
                        <p>ou entre com outra conta</p>
                        <span></span>
                    </div>

                    {/* Acessos alternativos */}
                    <div className="social-buttons">

                        <button type="button">
                            Continuar com Google
                        </button>

                        <button type="button">
                            Continuar com Apple
                        </button>

                    </div>

                    {/* Cadastro */}
                    <div className="login-register">

                        <p>Ainda não tem uma conta?</p>

                        <Link to={`/cadastro${perfilLoja ? "?perfil=loja" : ""}`} className="auth-link">
                            Cadastre-se
                        </Link>

                    </div>

                </section>

                {/* Rodapé */}
                <footer className="auth-footer">

                    <a href="#privacidade" onClick={(event) => event.preventDefault()}>Privacidade</a>
                    <a href="#termos" onClick={(event) => event.preventDefault()}>Termos de uso</a>

                </footer>

            </main>

        </div>
    );
}
