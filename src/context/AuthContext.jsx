import { createContext, useContext, useState } from "react";

// Login e cadastro SIMULADOS (o projeto não usa banco de dados).
// Os usuários ficam no localStorage do navegador.
const AuthContext = createContext(null);

const CHAVE_USUARIOS = "arriva-usuarios";
const CHAVE_SESSAO = "arriva-sessao";
const CHAVE_PERFIL = "arriva-perfil-ativo";

function lerUsuarios() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_USUARIOS)) || [];
    } catch {
        return [];
    }
}

function lerSessao() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_SESSAO));
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(lerSessao);
    const [perfilAtivo, setPerfilAtivoEstado] = useState(() => {
        try { return localStorage.getItem(CHAVE_PERFIL) || "cliente"; } catch { return "cliente"; }
    });

    function definirPerfilAtivo(perfil) {
        const novoPerfil = perfil === "loja" ? "loja" : "cliente";
        try { localStorage.setItem(CHAVE_PERFIL, novoPerfil); } catch { /* armazenamento indisponível */ }
        setPerfilAtivoEstado(novoPerfil);
    }

    function iniciarSessao(dados) {
        // Nunca guarda a senha na sessão
        const { senha, ...publico } = dados; // eslint-disable-line no-unused-vars
        localStorage.setItem(CHAVE_SESSAO, JSON.stringify(publico));
        setUsuario(publico);
        definirPerfilAtivo(dados.tipoConta);
    }

    function cadastrar({ nome, email, telefone, senha, acessibilidade, tipoConta = "cliente", dadosLoja }) {
        const usuarios = lerUsuarios();
        const emailLimpo = email.trim().toLowerCase();

        if (usuarios.some((u) => u.email === emailLimpo)) {
            return { ok: false, mensagem: "Já existe uma conta com esse e-mail." };
        }

        const novo = { id: Date.now(), nome, email: emailLimpo, telefone, senha, acessibilidade, tipoConta, dadosLoja };
        localStorage.setItem(CHAVE_USUARIOS, JSON.stringify([...usuarios, novo]));
        iniciarSessao(novo);
        return { ok: true };
    }

    function entrar(email, senha, perfil = "cliente") {
        const encontrado = lerUsuarios().find(
            (u) => u.email === email.trim().toLowerCase() && u.senha === senha
        );

        if (!encontrado) {
            return { ok: false, mensagem: "E-mail ou senha incorretos." };
        }

        if ((encontrado.tipoConta || "cliente") !== perfil) {
            return { ok: false, mensagem: `Este e-mail está cadastrado como ${encontrado.tipoConta === "loja" ? "loja" : "cliente"}. Use o perfil correspondente.` };
        }

        iniciarSessao(encontrado);
        return { ok: true };
    }

    function alterarSenha(atual, nova) {
        const usuarios = lerUsuarios();
        const i = usuarios.findIndex((u) => u.id === usuario?.id);
        if (i < 0 || usuarios[i].senha !== atual) return { ok: false, mensagem: "A senha atual está incorreta." };
        if (nova.length < 8) return { ok: false, mensagem: "A nova senha precisa ter 8 caracteres ou mais." };
        usuarios[i] = { ...usuarios[i], senha: nova };
        localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuarios));
        return { ok: true };
    }

    function excluirConta() {
        localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(lerUsuarios().filter((u) => u.id !== usuario?.id)));
        sair();
    }

    function sair() {
        localStorage.removeItem(CHAVE_SESSAO);
        setUsuario(null);
    }

    return (
        <AuthContext.Provider value={{ usuario, perfilAtivo, definirPerfilAtivo, cadastrar, entrar, sair, alterarSenha, excluirConta }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) throw new Error("useAuth precisa estar dentro de AuthProvider.");
    return contexto;
}
