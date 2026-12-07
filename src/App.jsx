import { HashRouter, Routes, Route, Navigate } from "react-router-dom";

// Contextos
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import RotaProtegida from "./components/RotaProtegida";

// Páginas de autenticação
import Login from "./pages/Login/Login";
import Cadastro from "./pages/Cadastro/Cadastro";
import Entrada, { EscolhaPerfil } from "./pages/Entrada/Entrada";
import RecuperarSenha from "./pages/RecuperarSenha/RecuperarSenha";

// Páginas principais
import Home from "./pages/Home/Home";
import Pesquisa from "./pages/pesquisa/pesquisa";
import Loja from "./pages/Loja/Loja";
import Cardapio from "./pages/Cardapio/Cardapio";
import Produto from "./pages/Produto/Produto";
import Carrinho from "./pages/Carrinho/Carrinho";
import Checkout from "./pages/Checkout/Checkout";
import Pedidos, { AvaliacaoPedido } from "./pages/Pedidos/Pedidos";

import Perfil from "./pages/Perfil/Perfil";
import Restaurantes from "./pages/Restaurantes/Restaurantes";
import Categoria from "./pages/Categoria/Categoria";
import Favoritos from "./pages/Favoritos/Favoritos";
import Cupons from "./pages/Cupons/Cupons";
import Acompanhar from "./pages/Acompanhar/Acompanhar";
import Configuracoes from "./pages/Configuracoes/Configuracoes";
import Conta from "./pages/Conta/Conta";

import {
  PainelDashboard,
  PainelPedidos,
  PainelProdutos,
  PainelProdutoForm,
  PainelCategorias,
  PainelMinhaLoja,
  PainelDisponibilidade,
  PainelRelatorios,
} from "./pages/PainelLoja/PainelLoja";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <HashRouter>
          <Routes>
            {/* Página inicial: Login */}
            <Route path="/" element={<Entrada />} />
            <Route path="/acesso" element={<EscolhaPerfil />} />

            {/* Páginas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/recuperar-senha" element={<RecuperarSenha />} />

            {/* Páginas que exigem login */}
            <Route element={<RotaProtegida />}>
              <Route path="/home" element={<Home />} />
              <Route path="/pesquisa" element={<Pesquisa />} />
              <Route path="/restaurantes" element={<Restaurantes />} />
              <Route path="/categoria/:slug" element={<Categoria />} />
              <Route path="/acompanhar" element={<Acompanhar />} />
              <Route path="/conta" element={<Conta />} />
              <Route path="/loja/:id" element={<Loja />} />
              <Route path="/loja/:id/cardapio" element={<Cardapio />} />
              <Route path="/produto/:id" element={<Produto />} />
              <Route path="/carrinho" element={<Carrinho />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/pedidos" element={<Pedidos />} />
              <Route path="/avaliar-pedido" element={<AvaliacaoPedido />} />

              <Route path="/perfil" element={<Perfil />} />
              <Route path="/favoritos" element={<Favoritos />} />
              <Route path="/cupons" element={<Cupons />} />
              <Route path="/configuracoes" element={<Configuracoes />} />

              {/* Painel da loja */}
              <Route path="/loja/painel" element={<PainelDashboard />} />
              <Route path="/loja/painel/pedidos" element={<PainelPedidos />} />
              <Route
                path="/loja/painel/produtos"
                element={<PainelProdutos />}
              />
              <Route
                path="/loja/painel/produtos/novo"
                element={<PainelProdutoForm />}
              />
              <Route
                path="/loja/painel/produtos/:id"
                element={<PainelProdutoForm />}
              />
              <Route
                path="/loja/painel/categorias"
                element={<PainelCategorias />}
              />
              <Route
                path="/loja/painel/minha-loja"
                element={<PainelMinhaLoja />}
              />
              <Route
                path="/loja/painel/disponibilidade"
                element={<PainelDisponibilidade />}
              />
              <Route
                path="/loja/painel/relatorios"
                element={<PainelRelatorios />}
              />
            </Route>

            {/* Rotas desconhecidas voltam para o Login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </HashRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
