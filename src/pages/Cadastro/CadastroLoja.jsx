import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./CadastroLoja.css";

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

function formatarCnpj(valor) {
  const digitos = valor.replace(/\D/g, "").slice(0, 14);
  return digitos
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export default function CadastroLoja() {
  const navigate = useNavigate();
  const { cadastrar } = useAuth();
  const [dados, setDados] = useState({
    razaoSocial: "",
    nome: "",
    cnpj: "",
    categoria: "",
    responsavel: "",
    email: "",
    telefone: "",
    senha: "",
    confirmarSenha: "",
  });
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [erro, setErro] = useState("");

  function atualizar(event) {
    const { name, value } = event.currentTarget;
    setDados((atual) => ({
      ...atual,
      [name]: name === "cnpj" ? formatarCnpj(value) : value,
    }));
  }

  function enviar(event) {
    event.preventDefault();
    if (dados.senha !== dados.confirmarSenha) {
      setErro("As senhas não coincidem. Confira e tente novamente.");
      return;
    }

    const resultado = cadastrar({
      nome: dados.responsavel,
      email: dados.email,
      telefone: dados.telefone,
      senha: dados.senha,
      tipoConta: "loja",
      dadosLoja: { nome: dados.nome, categoria: dados.categoria },
    });

    if (!resultado.ok) {
      setErro(resultado.mensagem);
      return;
    }

    navigate("/loja/painel", { replace: true });
  }

  return (
    <main className="cadastro-loja-layout">
      <aside className="cadastro-loja-aside">
        <Link to="/acesso" className="cadastro-loja-logo" aria-label="Arriva — voltar à escolha de perfil">
          <img src={asset("assets/logo/logo-arriva.png")} alt="Arriva" />
        </Link>
        <div className="cadastro-loja-aside-copy">
          <h1>Sua loja no Arriva</h1>
          <p>Mais clientes, mais pedidos e tudo da sua loja em um só lugar.</p>
        </div>
        <div className="cadastro-loja-mascote">
          <img src={asset("assets/imagens/mascote.png")} alt="Mascote Arriva" />
          <span>Quando a fome chama, a gente Arriva!</span>
        </div>
      </aside>

      <section className="cadastro-loja-main">
        <header className="cadastro-loja-topbar">
          <Link to="/acesso"><ArrowLeft size={15} /> Voltar ao início</Link>
          <span>Protótipo visual</span>
        </header>

        <div className="cadastro-loja-card">
          <h2>Cadastre sua loja</h2>
          <p className="cadastro-loja-intro">Preencha os dados do negócio e crie seu acesso de lojista.</p>

          <form onSubmit={enviar}>
            <fieldset className="cadastro-loja-grupo">
              <legend>Dados da loja</legend>
              <div className="cadastro-loja-campos">
                <label className="cadastro-loja-campo">
                  <span>Razão social</span>
                  <input name="razaoSocial" value={dados.razaoSocial} onChange={atualizar} placeholder="Como consta no CNPJ" autoComplete="organization" required />
                </label>
                <label className="cadastro-loja-campo">
                  <span>Nome</span>
                  <input name="nome" value={dados.nome} onChange={atualizar} placeholder="Nome exibido no app" autoComplete="organization" required />
                </label>
                <label className="cadastro-loja-campo">
                  <span>CNPJ</span>
                  <input name="cnpj" value={dados.cnpj} onChange={atualizar} placeholder="00.000.000/0000-00" inputMode="numeric" autoComplete="off" required />
                </label>
                <label className="cadastro-loja-campo">
                  <span>Categoria</span>
                  <select name="categoria" value={dados.categoria} onChange={atualizar} required>
                    <option value="" disabled>Selecione uma categoria</option>
                    <option value="Padaria">Padaria</option>
                    <option value="Lanches">Lanches</option>
                    <option value="Comidas temáticas">Restaurantes temáticos</option>
                    <option value="Doces e sobremesas">Doces e sobremesas</option>
                    <option value="Comidas saudáveis">Comidas saudáveis</option>
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset className="cadastro-loja-grupo">
              <legend>Contato do responsável</legend>
              <div className="cadastro-loja-campos">
                <label className="cadastro-loja-campo cadastro-loja-campo-largo">
                  <span>Nome completo</span>
                  <input name="responsavel" value={dados.responsavel} onChange={atualizar} placeholder="Nome de quem administra a loja" autoComplete="name" required />
                </label>
                <label className="cadastro-loja-campo">
                  <span>E-mail comercial</span>
                  <input type="email" name="email" value={dados.email} onChange={atualizar} placeholder="contato@exemplo.com.br" autoComplete="email" required />
                </label>
                <label className="cadastro-loja-campo">
                  <span>Telefone com DDD</span>
                  <input type="tel" name="telefone" value={dados.telefone} onChange={atualizar} placeholder="(11) 99999-9999" autoComplete="tel" required />
                </label>
              </div>
            </fieldset>

            <fieldset className="cadastro-loja-grupo">
              <legend>Segurança da conta</legend>
              <div className="cadastro-loja-campos">
                <label className="cadastro-loja-campo">
                  <span>Senha</span>
                  <span className="cadastro-loja-senha">
                    <input type={mostrarSenha ? "text" : "password"} name="senha" value={dados.senha} onChange={atualizar} placeholder="Crie uma senha" minLength={8} autoComplete="new-password" required />
                    <button type="button" onClick={() => setMostrarSenha((valor) => !valor)} aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}>{mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  </span>
                </label>
                <label className="cadastro-loja-campo">
                  <span>Confirmar senha</span>
                  <span className="cadastro-loja-senha">
                    <input type={mostrarConfirmacao ? "text" : "password"} name="confirmarSenha" value={dados.confirmarSenha} onChange={atualizar} placeholder="Digite a senha novamente" minLength={8} autoComplete="new-password" required />
                    <button type="button" onClick={() => setMostrarConfirmacao((valor) => !valor)} aria-label={mostrarConfirmacao ? "Ocultar confirmação" : "Mostrar confirmação"}>{mostrarConfirmacao ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  </span>
                </label>
              </div>
              <p className="cadastro-loja-dica">Use pelo menos 8 caracteres, com letras e números.</p>
            </fieldset>

            {erro && <p className="cadastro-loja-erro" role="alert">{erro}</p>}
            <button className="cadastro-loja-submit" type="submit">Cadastrar minha loja <ArrowRight size={17} /></button>
            <p className="cadastro-loja-nota">Esta demonstração guarda o acesso localmente neste navegador.</p>
          </form>
        </div>
      </section>
    </main>
  );
}
