import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Só deixa entrar quem fez login. Os demais vão para /login.
export default function RotaProtegida() {
    const { usuario } = useAuth();
    return usuario ? <Outlet /> : <Navigate to="/login" replace />;
}
