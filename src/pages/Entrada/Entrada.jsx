import { Link } from "react-router-dom";
import { ArrowRight, Store, UserRound } from "lucide-react";
import "./Entrada.css";

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

export default function Entrada() {
  return (
    <main className="entrada-splash">
      <div className="entrada-orbita entrada-orbita-a" aria-hidden="true" />
      <div className="entrada-orbita entrada-orbita-b" aria-hidden="true" />
      <div className="entrada-marca" aria-label="Arriva">
        <span className="entrada-wordmark">ARRIVA</span>
        <span className="entrada-slogan">Quando a fome chama, a gente Arriva!</span>
      </div>
      <img className="entrada-mascote" src={asset("assets/imagens/mascote.png")} alt="Mascote do Arriva" />
      <p>Seu próximo sabor favorito começa aqui.</p>
      <Link className="entrada-avancar" to="/acesso">Vamos começar <ArrowRight size={18} /></Link>
    </main>
  );
}

export function EscolhaPerfil() {
  return (
    <main className="escolha-perfil">
      <Link className="escolha-voltar" to="/">Voltar</Link>
      <img src={asset("assets/logo/logo-arriva.png")} alt="Arriva" />
      <p className="escolha-eyebrow">BEM-VINDO AO ARRIVA</p>
      <h1>Como você quer chegar?</h1>
      <p className="escolha-descricao">Escolha seu perfil para continuar.</p>
      <div className="escolha-opcoes">
        <Link to="/login?perfil=cliente" className="escolha-card escolha-cliente">
          <span className="escolha-icone"><UserRound /></span>
          <span><strong>Sou cliente</strong><small>Quero descobrir sabores e fazer pedidos.</small></span>
          <ArrowRight className="escolha-seta" />
        </Link>
        <Link to="/login?perfil=loja" className="escolha-card escolha-loja">
          <span className="escolha-icone"><Store /></span>
          <span><strong>Sou uma loja</strong><small>Quero gerenciar minha loja e meus pedidos.</small></span>
          <ArrowRight className="escolha-seta" />
        </Link>
      </div>
      <p className="escolha-cadastro">Ainda não tem conta? <Link to="/cadastro?perfil=cliente">Cadastre-se como cliente</Link> ou <Link to="/cadastro?perfil=loja">cadastre sua loja</Link></p>
    </main>
  );
}
