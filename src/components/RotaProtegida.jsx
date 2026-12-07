import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Só deixa entrar quem fez login. Os demais vão para /login.
export default function RotaProtegida() {
    const { usuario, perfilAtivo } = useAuth();
    const { pathname } = useLocation();
    const rotaLoja = pathname.startsWith("/loja/painel");
    const rotaConta = pathname === "/perfil";
    if (!usuario) return <Navigate to={rotaLoja ? "/login?perfil=loja" : "/login?perfil=cliente"} replace />;
    if (rotaLoja && perfilAtivo !== "loja") return <Navigate to="/home" replace />;
    if (!rotaLoja && !rotaConta && perfilAtivo === "loja") return <Navigate to="/loja/painel" replace />;
    return <Outlet />;
}
