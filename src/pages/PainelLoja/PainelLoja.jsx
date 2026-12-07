import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
    ArrowLeft, BarChart3, ChevronDown, LayoutDashboard,
    Menu, Package, Plus, Power, Search, Store, Tags, UserRound, X,
    ClipboardList, Pencil, Trash2, ImagePlus
} from "lucide-react";
import { api } from "../../services/api";
import { useApi } from "../../utils/useApi";
import { moeda } from "../../utils/formatar";
import { useAuth } from "../../context/AuthContext";
import { CHAVE_DISPONIBILIDADE_LOJAS, imagemLoja, imagemProduto, lojaDisponivel } from "../../utils/enriquecer";
import "./PainelLoja.css";

const STORE_ID = "arriva-loja-id";
const NAV = [
    ["/loja/painel", "Dashboard", LayoutDashboard, true],
    ["/loja/painel/pedidos", "Pedidos", ClipboardList],
    ["/loja/painel/produtos", "Produtos", Package],
    ["/loja/painel/categorias", "Categorias", Tags],
    ["/loja/painel/relatorios", "Relatórios", BarChart3],
    ["/loja/painel/minha-loja", "Minha loja", Store],
    ["/loja/painel/disponibilidade", "Disponibilidade", Power]
];
const CATEGORIAS_BASE = ["Lanches", "Acompanhamentos", "Bebidas", "Sobremesas"];

function lerJson(chave, padrao) {
    try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; }
}
function gravarJson(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch { return false; }
}
function pedidosDaLoja(loja) {
    const pedidos = lerJson("arriva-pedidos", []);
    return (Array.isArray(pedidos) ? pedidos : []).filter((p) =>
        !p.lojaId || !loja?.id || String(p.lojaId) === String(loja.id));
}
function totalPedido(pedido) {
    return (pedido.produtos || []).reduce((s, p) => s + Number(p.preco || 0), 0) - Number(p.desconto || 0) + Number(p.taxaEntrega || 0);
}
function atualizarPedido(numero, alteracoes) {
    const pedidos = lerJson("arriva-pedidos", []);
    gravarJson("arriva-pedidos", pedidos.map((p) => p.numero === numero ? { ...p, ...alteracoes } : p));
}
function urlImagemLocal(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const ratio = Math.min(1, 1000 / Math.max(img.width, img.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(img.width * ratio); canvas.height = Math.round(img.height * ratio);
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.72));
            };
            img.onerror = reject; img.src = reader.result;
        };
        reader.onerror = reject; reader.readAsDataURL(file);
    });
}

function useCatalogoLoja() {
    const { usuario } = useAuth();
    const lojasReq = useApi(() => api.lojas(), []);
    const produtosReq = useApi(() => api.produtos(), []);
    const lojas = lojasReq.dados || [];
    const idSalvo = lerJson(STORE_ID, null) || localStorage.getItem(STORE_ID) || lojas[0]?.id || 1;
    const loja = lojas.find((l) => String(l.id) === String(idSalvo)) || lojas[0] || null;
    const produtosApi = (produtosReq.dados || []).filter((p) => !loja || String(p.lojaId) === String(loja.id));
    const locais = lerJson("arriva-produtos-loja", []);
    const overrides = lerJson("arriva-produtos-edicoes", {});
    const produtos = [
        ...produtosApi.map((p) => ({ ...p, ...(overrides[p.id] || {}) })),
        ...(Array.isArray(locais) ? locais.filter((p) => !loja || String(p.lojaId) === String(loja.id)) : [])
    ];
    const perfis = lerJson("arriva-lojas-perfil", {});
    const perfil = loja ? perfis[String(loja.id)] || {} : {};
    const dadosDaConta = usuario?.tipoConta === "loja" ? usuario.dadosLoja : null;
    const lojaComPerfil = loja ? { ...loja, ...perfil, ...(dadosDaConta || {}) } : null;
    return { lojas, loja: lojaComPerfil, produtos, lojasReq, produtosReq };
}

function PainelLayout({ children }) {
    const navigate = useNavigate();
    const { definirPerfilAtivo } = useAuth();
    const [menuAberto, setMenuAberto] = useState(false);
    const { loja, lojasReq } = useCatalogoLoja();
    const [busca, setBusca] = useState("");
    const nome = loja?.nome || "Sua loja";
    function pesquisar(e) { e.preventDefault(); if (busca.trim()) navigate(`/loja/painel/produtos?busca=${encodeURIComponent(busca.trim())}`); }

    return (
        <div className="painel-shell">
            <aside className={`painel-sidebar ${menuAberto ? "aberto" : ""}`}>
                <button className="painel-fechar" onClick={() => setMenuAberto(false)} aria-label="Fechar menu"><X /></button>
                <Link className="painel-logo" to="/loja/painel"><img src={`${import.meta.env.BASE_URL}assets/logo/logo-arriva.png`} alt="Arriva" /></Link>
                <p className="painel-sobreloja">{nome}<span>ÁREA DA LOJA</span></p>
                <nav>{NAV.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end} onClick={() => setMenuAberto(false)} className={({ isActive }) => `painel-link ${isActive ? "ativo" : ""}`}><Icon size={17} /><span>{label}</span></NavLink>)}</nav>
                <div className="painel-mascote"><img src={`${import.meta.env.BASE_URL}assets/imagens/mascote.png`} alt="Mascote Arriva" /><span>Quando a fome chama a gente Arriva!</span></div>
            </aside>
            <main className="painel-main">
                <header className="painel-header">
                    <button className="painel-menu-mobile" onClick={() => setMenuAberto(true)} aria-label="Abrir menu"><Menu /></button>
                    <form className="painel-search" onSubmit={pesquisar}><Search size={17} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pedidos ou produtos..." /></form>
                    <span className="painel-loja-header"><Store size={16} /> {nome} · Loja</span>
                    <button className="painel-cliente" type="button" onClick={() => { definirPerfilAtivo("cliente"); navigate("/home", { replace: true }); }} aria-label="Voltar para o perfil cliente"><UserRound size={16} /> Cliente <ChevronDown size={14} /></button>
                </header>
                {lojasReq.erro && <p className="painel-aviso">Não foi possível carregar a loja da API: {lojasReq.erro}</p>}
                {children}
            </main>
            {menuAberto && <button className="painel-sombra" aria-label="Fechar menu" onClick={() => setMenuAberto(false)} />}
        </div>
    );
}

function Titulo({ eyebrow = "BURGER HUB / ÁREA DA LOJA", titulo, texto, acao }) {
    return <div className="painel-titulo"><div><small>{eyebrow}</small><h1>{titulo}</h1>{texto && <p>{texto}</p>}</div>{acao}</div>;
}
function Estado({ texto }) { return <div className="painel-vazio"><Package /><p>{texto}</p></div>; }

export function PainelDashboard() {
    const { loja, produtos, produtosReq } = useCatalogoLoja();
    const pedidos = pedidosDaLoja(loja);
    const hoje = new Date().toDateString();
    const deHoje = pedidos.filter((p) => new Date(p.criadoEm).toDateString() === hoje);
    const abertos = pedidos.filter((p) => !["Concluído", "Cancelado"].includes(p.status));
    const concluidos = pedidos.filter((p) => p.status === "Concluído");
    const disponiveis = produtos.filter((p) => p.disponivel !== false).length;
    const semanas = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        const total = pedidos.filter((p) => new Date(p.criadoEm).toDateString() === d.toDateString()).reduce((s, p) => s + totalPedido(p), 0);
        return { label: new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(d).slice(0, 1).toUpperCase(), total };
    });
    const maior = Math.max(1, ...semanas.map((d) => d.total));
    return <PainelLayout><div className="painel-content">
        <Titulo titulo={`Olá, ${loja?.nome || "sua loja"}!`} texto="Sua operação de hoje, em um só lugar." acao={<Link className="pg-botao pequeno" to="/loja/painel/relatorios">Ver relatórios</Link>} />
        <section className="painel-faixa-loja"><img src={imagemLoja(loja)} alt="" /><div><strong>{lojaDisponivel(loja) ? "Loja aberta" : "Loja fechada"}</strong><span>{loja?.horario || "Horário não cadastrado"} · Preparo: {loja?.tempoEntrega || "—"}</span></div><Link className="pg-botao claro pequeno" to="/loja/painel/disponibilidade">Gerenciar disponibilidade</Link></section>
        <section className="painel-metricas">
            <article className="painel-card"><h2>Pedidos hoje</h2><strong>{deHoje.length || "—"}</strong><small>{deHoje.length ? `${abertos.length} em aberto · ${concluidos.length} concluídos` : "Aguardando pedidos registrados pela loja"}</small></article>
            <article className="painel-card"><h2>Vendas hoje</h2><strong>{deHoje.length ? moeda(deHoje.reduce((s, p) => s + totalPedido(p), 0)) : "—"}</strong><small>Valor calculado a partir dos pedidos salvos neste navegador</small></article>
            <article className="painel-card"><h2>Produtos cadastrados</h2><strong>{produtosReq.carregando ? "…" : produtos.length}</strong><small>{disponiveis} disponíveis · {produtos.length - disponiveis} indisponíveis</small></article>
        </section>
        <div className="painel-duas-colunas">
            <section className="painel-card"><div className="painel-card-topo"><div><h2>Vendas da semana</h2><small>Últimos 7 dias</small></div><strong>{moeda(semanas.reduce((s, d) => s + d.total, 0))}</strong></div><div className="painel-grafico">{semanas.map((d, i) => <div className="painel-barra-coluna" key={`${d.label}-${i}`}><div className={`painel-barra ${i === 5 ? "destaque" : ""}`} style={{ height: `${Math.max(3, d.total / maior * 100)}%` }} title={moeda(d.total)} /><small>{d.label}</small></div>)}</div>{pedidos.length === 0 && <p className="painel-nota">O gráfico será preenchido conforme pedidos forem registrados.</p>}</section>
            <section className="painel-card"><h2>Fila de pedidos</h2><div className="painel-fila-linha"><span>Pendentes</span><strong>{pedidos.filter((p) => !p.status || p.status === "Novo").length}</strong></div><div className="painel-fila-linha"><span>Em preparo</span><strong>{pedidos.filter((p) => p.status === "Em preparo").length}</strong></div><div className="painel-fila-linha"><span>Concluídos</span><strong>{concluidos.length}</strong></div><Link to="/loja/painel/pedidos" className="pg-botao pequeno">Gerenciar pedidos</Link></section>
        </div>
        <div className="painel-atalhos">{[["Cardápio", `${produtos.length} produtos disponíveis na API e no navegador.`, "/loja/painel/produtos", "Gerenciar produtos"], ["Minha loja", "Horários, entrega e identidade.", "/loja/painel/minha-loja", "Editar loja"], ["Disponibilidade", "Controle o recebimento de pedidos.", "/loja/painel/disponibilidade", "Abrir disponibilidade"]].map(([t, d, href, label]) => <article className="painel-card" key={t}><h2>{t}</h2><p>{d}</p><Link to={href} className="pg-botao claro pequeno">{label}</Link></article>)}</div>
        <section className="painel-card"><h2>Últimos pedidos</h2>{pedidos.slice(0, 4).map((p) => <Link to="/loja/painel/pedidos" className="painel-pedido-resumo" key={p.numero}><div><strong>{p.numero} · {p.cliente || "Cliente"}</strong><small>{p.status || "Novo"} · {new Date(p.criadoEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</small></div><b>{moeda(totalPedido(p))}</b></Link>)}{pedidos.length === 0 && <Estado texto="Nenhum pedido foi registrado para esta loja neste navegador." />}</section>
    </div></PainelLayout>;
}

const STATUS_PEDIDO = ["Novo", "Em preparo", "Pronto", "Em entrega", "Concluído"];
export function PainelPedidos() {
    const { loja } = useCatalogoLoja();
    const [filtro, setFiltro] = useState("Todos");
    const [selecionado, setSelecionado] = useState(null);
    const [versao, setVersao] = useState(0);
    const pedidos = useMemo(() => pedidosDaLoja(loja), [loja, versao]);
    const visiveis = pedidos.filter((p) => filtro === "Todos" || (p.status || "Novo") === filtro);
    const atual = pedidos.find((p) => p.numero === selecionado) || visiveis[0];
    function mudarStatus(p, status) { atualizarPedido(p.numero, { status }); setVersao((v) => v + 1); }
    return <PainelLayout><div className="painel-content"><Titulo titulo="Pedidos" texto="Acompanhe e atualize os pedidos da sua loja." />
        <div className="painel-filtros">{["Todos", ...STATUS_PEDIDO].map((s) => <button key={s} className={filtro === s ? "selecionado" : ""} onClick={() => setFiltro(s)}>{s}</button>)}</div>
        <div className="painel-pedidos-grid"><section className="painel-card"><h2>Pedidos recebidos <span>{visiveis.length}</span></h2>{visiveis.map((p) => <button className={`painel-pedido-item ${atual?.numero === p.numero ? "ativo" : ""}`} key={p.numero} onClick={() => setSelecionado(p.numero)}><div><strong>{p.numero} · {p.cliente || "Cliente"}</strong><small>{p.status || "Novo"} · {p.horario || ""}</small></div><b>{moeda(totalPedido(p))}</b></button>)}{!visiveis.length && <Estado texto="Os pedidos confirmados no app aparecem nesta fila." />}</section>
            {atual ? <section className="painel-card painel-detalhe-pedido"><div className="painel-card-topo"><div><small>DETALHES DO PEDIDO</small><h2>{atual.numero}</h2></div><strong>{moeda(totalPedido(atual))}</strong></div><p>Cliente: <b>{atual.cliente || "Cliente Arriva"}</b></p><p>Recebido às {atual.horario || new Date(atual.criadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p><div className="painel-lista-itens">{(atual.produtos || []).map((p) => <div key={p.id}><span>{p.quantidade}× {p.nome}<small>{p.descricao}</small></span><strong>{moeda(p.preco)}</strong></div>)}</div><label className="painel-label">Atualizar status<select value={atual.status || "Novo"} onChange={(e) => mudarStatus(atual, e.target.value)}>{STATUS_PEDIDO.map((s) => <option key={s}>{s}</option>)}</select></label><p className="painel-nota">A atualização fica salva neste navegador; o backend atual não possui rotas de pedidos.</p></section> : <section className="painel-card"><Estado texto="Selecione um pedido para ver os detalhes." /></section>}</div>
    </div></PainelLayout>;
}

function produtoDisponivel(produto) {
    const mapa = lerJson("arriva-produtos-disponibilidade", {});
    return mapa[String(produto.id)] ?? produto.disponivel !== false;
}
function gravarDisponibilidadeProduto(produto, disponivel) {
    const mapa = lerJson("arriva-produtos-disponibilidade", {}); mapa[String(produto.id)] = disponivel;
    gravarJson("arriva-produtos-disponibilidade", mapa);
}
export function PainelProdutos() {
    const { loja, produtos, produtosReq } = useCatalogoLoja();
    const [searchParams] = useSearchParams();
    const [busca, setBusca] = useState(searchParams.get("busca") || "");
    const [versao, setVersao] = useState(0);
    const lista = produtos.filter((p) => `${p.nome} ${p.categoria || ""}`.toLowerCase().includes(busca.toLowerCase()));
    const categorias = [...new Set(produtos.map((p) => p.categoria || "Sem categoria"))];
    const indisponiveis = produtos.filter((p) => !produtoDisponivel(p)).length;
    function alternar(p) { gravarDisponibilidadeProduto(p, !produtoDisponivel(p)); setVersao((v) => v + 1); }
    void versao;
    return <PainelLayout><div className="painel-content"><Titulo titulo="Produtos" texto={`Gerencie os itens do cardápio de ${loja?.nome || "sua loja"}.`} acao={<Link to="/loja/painel/produtos/novo" className="pg-botao pequeno"><Plus size={16} /> Novo produto</Link>} />
        <div className="painel-metricas painel-metricas-compactas"><article className="painel-card"><h2>Cadastrados</h2><strong>{produtosReq.carregando ? "…" : produtos.length}</strong></article><article className="painel-card"><h2>Disponíveis</h2><strong>{produtos.length - indisponiveis}</strong></article><article className="painel-card"><h2>Indisponíveis</h2><strong>{indisponiveis}</strong></article></div>
        <section className="painel-card"><div className="painel-lista-topo"><h2>Todos os produtos</h2><label className="painel-inline-search"><Search size={16} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar produto..." /></label></div><div className="painel-produto-lista">{lista.map((p) => <article className="painel-produto-linha" key={p.id}><img src={imagemProduto(p, loja?.temaId)} alt="" /><div className="painel-produto-nome"><strong>{p.nome}</strong><small>{p.categoria || "Sem categoria"} · {moeda(p.preco)}</small></div><span className={`painel-status-pill ${produtoDisponivel(p) ? "verde" : "cinza"}`}>{produtoDisponivel(p) ? "Disponível" : "Indisponível"}</span><Link className="pg-botao claro pequeno" to={`/loja/painel/produtos/${p.id}`}><Pencil size={14} /> Editar</Link><button className="pg-botao claro pequeno" onClick={() => alternar(p)}>{produtoDisponivel(p) ? "Pausar" : "Ativar"}</button></article>)}{!produtosReq.carregando && !lista.length && <Estado texto="Nenhum produto encontrado com este nome." />}</div></section><p className="painel-nota">Produtos novos e alterações feitas neste painel ficam salvos apenas neste navegador. A API não oferece rotas de cadastro ou edição.</p>
    </div></PainelLayout>;
}

export function PainelProdutoForm() {
    const { id } = useParams(); const navigate = useNavigate();
    const { loja, produtos } = useCatalogoLoja();
    const original = id && id !== "novo" ? produtos.find((p) => String(p.id) === id) : null;
    const [nome, setNome] = useState(original?.nome || ""); const [descricao, setDescricao] = useState(original?.descricao || "");
    const [categoria, setCategoria] = useState(original?.categoria || "Lanches"); const [preco, setPreco] = useState(original?.preco ?? "");
    const [imagem, setImagem] = useState(original?.imagem || ""); const [arquivo, setArquivo] = useState(""); const [erro, setErro] = useState(""); const [carregado, setCarregado] = useState(false);
    useEffect(() => {
        if (!original || carregado) return;
        setNome(original.nome || ""); setDescricao(original.descricao || ""); setCategoria(original.categoria || "Lanches"); setPreco(original.preco ?? ""); setImagem(original.imagem || ""); setCarregado(true);
    }, [original, carregado]);
    const categorias = [...new Set([...CATEGORIAS_BASE, ...produtos.map((p) => p.categoria).filter(Boolean)])];
    async function selecionarImagem(e) { const f = e.target.files?.[0]; if (!f) return; try { const data = await urlImagemLocal(f); setImagem(data); setArquivo(f.name); setErro(""); } catch { setErro("Não foi possível abrir essa imagem."); } }
    function salvar(e) {
        e.preventDefault(); setErro("");
        const item = { ...(original || {}), id: original?.id || `local-${Date.now()}`, lojaId: loja?.id || 1, nome: nome.trim(), descricao: descricao.trim(), categoria, preco: Number(preco), imagem, disponivel: original ? produtoDisponivel(original) : true, tipo: "produto", opcoes: original?.opcoes || [], adicionais: original?.adicionais || [] };
        const ok = original?.id && !String(original.id).startsWith("local-")
            ? gravarJson("arriva-produtos-edicoes", { ...lerJson("arriva-produtos-edicoes", {}), [original.id]: item })
            : gravarJson("arriva-produtos-loja", original ? lerJson("arriva-produtos-loja", []).map((p) => p.id === original.id ? item : p) : [...lerJson("arriva-produtos-loja", []), item]);
        if (!ok) { setErro("Não foi possível salvar. Libere espaço no armazenamento do navegador e tente novamente."); return; }
        navigate("/loja/painel/produtos");
    }
    return <PainelLayout><div className="painel-content"><Link className="pg-voltar" to="/loja/painel/produtos"><ArrowLeft size={15} /> Voltar para produtos</Link><Titulo titulo={original ? "Editar produto" : "Novo produto"} texto="Mantenha as informações do cardápio claras e atualizadas." />
        <form className="painel-form-grid" onSubmit={salvar}><section className="painel-card"><h2>Informações do produto</h2><label className="painel-label">Nome do produto<input required maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Hub Especial" /></label><label className="painel-label">Descrição<textarea required maxLength={300} rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descreva os ingredientes e o preparo." /></label><div className="painel-campos-duplos"><label className="painel-label">Preço (R$)<input required type="number" min="0.01" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} /></label><label className="painel-label">Categoria<select value={categoria} onChange={(e) => setCategoria(e.target.value)}>{categorias.map((c) => <option key={c}>{c}</option>)}</select></label></div><label className="painel-label">Disponibilidade<select value={original ? String(produtoDisponivel(original)) : "true"} onChange={(e) => original && gravarDisponibilidadeProduto(original, e.target.value === "true")}><option value="true">Disponível para pedidos</option><option value="false">Pausado</option></select></label></section>
            <section className="painel-card"><h2>Imagem do produto</h2><label className="painel-upload">{imagem ? <img src={imagem.startsWith("data:") ? imagem : imagemProduto({ imagem }, loja?.temaId)} alt="Prévia do produto" /> : <><ImagePlus /><span>Adicionar imagem</span><small>JPG ou PNG · será reduzida para caber no navegador</small></>}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={selecionarImagem} /></label>{arquivo && <p className="painel-nota">{arquivo}</p>}<p className="painel-nota">As imagens desta tela ficam armazenadas somente no navegador.</p></section>
            <section className="painel-card painel-form-largo"><h2>Variações e adicionais</h2><p>As opções de produto configuradas pela API permanecem preservadas ao editar um item existente.</p>{original?.opcoes?.length || original?.adicionais?.length ? <span className="painel-status-pill verde">Configurações da API mantidas</span> : <span className="painel-status-pill cinza">Nenhuma variação cadastrada</span>}</section>
            {erro && <p className="cupom-msg erro painel-form-largo">{erro}</p>}<div className="painel-form-acoes painel-form-largo"><Link className="pg-botao claro" to="/loja/painel/produtos">Cancelar</Link><button className="pg-botao" type="submit">{original ? "Salvar alterações" : "Cadastrar produto"}</button></div>
        </form>
    </div></PainelLayout>;
}

export function PainelCategorias() {
    const { produtos } = useCatalogoLoja(); const [cats, setCats] = useState(() => lerJson("arriva-categorias-loja", CATEGORIAS_BASE)); const [novo, setNovo] = useState(""); const [editando, setEditando] = useState(null); const [erro, setErro] = useState("");
    function salvar(lista) { setCats(lista); gravarJson("arriva-categorias-loja", lista); }
    function adicionar(e) { e.preventDefault(); const nome=novo.trim();if(!nome)return;if(cats.some((c)=>c.toLowerCase()===nome.toLowerCase()))return setErro("Essa categoria já existe.");salvar([...cats,nome]);setNovo("");setErro(""); }
    return <PainelLayout><div className="painel-content"><Titulo titulo="Categorias" texto="Organize o cardápio e ajude clientes a encontrar seus produtos." />
        <div className="painel-categoria-grid"><section className="painel-card"><h2>Organização do cardápio</h2>{cats.map((c,i)=><div className="painel-categoria-linha" key={c}><span className="painel-categoria-num">{i+1}</span>{editando===c?<input autoFocus value={novo} onChange={(e)=>setNovo(e.target.value)} />:<strong>{c}</strong>}<small>{produtos.filter((p)=>p.categoria===c).length} produtos</small><button className="pg-botao claro pequeno" onClick={()=>{if(editando===c){const name=novo.trim();if(name&&name!==c)salvar(cats.map((x)=>x===c?name:x));setEditando(null);setNovo("");}else{setEditando(c);setNovo(c);}}}>{editando===c?"Salvar":"Editar"}</button><button className="painel-icone perigo" aria-label={`Excluir ${c}`} onClick={()=>salvar(cats.filter((x)=>x!==c))}><Trash2 size={15}/></button></div>)}</section>
            <section className="painel-card"><h2>Nova categoria</h2><p>Crie um grupo para novos itens do cardápio.</p><form className="painel-nova-categoria" onSubmit={adicionar}><label className="painel-label">Nome da categoria<input value={novo} onChange={(e)=>setNovo(e.target.value)} placeholder="Ex.: Combos" required /></label><button className="pg-botao" type="submit"><Plus size={15}/> Adicionar</button></form>{erro&&<p className="cupom-msg erro">{erro}</p>}</section>
        </div><p className="painel-nota">A lista de categorias fica no navegador. O backend atual ainda não possui rotas para gerenciá-las.</p>
    </div></PainelLayout>;
}

export function PainelMinhaLoja() {
    const { loja } = useCatalogoLoja(); const navigate=useNavigate(); const [msg,setMsg]=useState(""); const [carregada,setCarregada]=useState(false);
    const [nome,setNome]=useState(loja?.nome||"");const [descricao,setDescricao]=useState(loja?.descricao||"");const [especialidades,setEspecialidades]=useState((loja?.especialidades||[]).join(", "));const [horario,setHorario]=useState(loja?.horario||"");const [tempo,setTempo]=useState(loja?.tempoEntrega||"");const [minimo,setMinimo]=useState(loja?.pedidoMinimo??20);const [imagem,setImagem]=useState(loja?.imagem||"");
    const [endereco,setEndereco]=useState(loja?.endereco||"");const [telefone,setTelefone]=useState(loja?.telefone||"");const [taxa,setTaxa]=useState(loja?.taxaEntrega??"");
    useEffect(()=>{if(!loja||carregada)return;setNome(loja.nome||"");setDescricao(loja.descricao||"");setEspecialidades((loja.especialidades||[]).join(", "));setHorario(loja.horario||"");setTempo(loja.tempoEntrega||"");setMinimo(loja.pedidoMinimo??20);setImagem(loja.imagem||"");setEndereco(loja.endereco||"");setTelefone(loja.telefone||"");setTaxa(loja.taxaEntrega??"");setCarregada(true);},[loja,carregada]);
    async function foto(e){const f=e.target.files?.[0];if(f)setImagem(await urlImagemLocal(f));}
    function salvar(e){e.preventDefault();const perfis=lerJson("arriva-lojas-perfil",{});perfis[String(loja?.id||1)]={nome:nome.trim(),descricao:descricao.trim(),especialidades:especialidades.split(",").map((x)=>x.trim()).filter(Boolean),horario,tempoEntrega:tempo,pedidoMinimo:Number(minimo),imagem,endereco:endereco.trim(),telefone:telefone.trim(),taxaEntrega:Number(taxa)||0};if(gravarJson("arriva-lojas-perfil",perfis)){setMsg("Alterações salvas neste navegador.");setTimeout(()=>navigate("/loja/painel"),1000);}else setMsg("Não foi possível salvar no navegador.");}
    return <PainelLayout><div className="painel-content"><Titulo titulo="Minha loja" texto="Atualize as informações que aparecem para os clientes." />
        <form className="painel-form-grid" onSubmit={salvar}><section className="painel-card"><h2>Identidade da loja</h2><label className="painel-label">Nome da loja<input required value={nome} onChange={(e)=>setNome(e.target.value)} /></label><label className="painel-label">Descrição<textarea rows={4} value={descricao} onChange={(e)=>setDescricao(e.target.value)} /></label><label className="painel-label">Especialidades<input value={especialidades} onChange={(e)=>setEspecialidades(e.target.value)} placeholder="Artesanal, hambúrgueres" /></label><label className="painel-label">Imagem da loja<input type="file" accept="image/*" onChange={foto} /></label></section>
            <section className="painel-card"><h2>Contato e localização</h2><label className="painel-label">Endereço da loja<input value={endereco} onChange={(e)=>setEndereco(e.target.value)} placeholder="Informe o endereço da loja" /></label><label className="painel-label">Telefone<input type="tel" value={telefone} onChange={(e)=>setTelefone(e.target.value)} placeholder="(11) 0000-0000" /></label><label className="painel-label">Taxa de entrega (R$)<input type="number" min="0" step="0.01" value={taxa} onChange={(e)=>setTaxa(e.target.value)} /></label>{imagem&&<img className="painel-preview-loja" src={imagem.startsWith("data:")?imagem:imagemLoja({imagem,temaId:loja?.temaId})} alt="Prévia da loja"/>}</section>
            <section className="painel-card painel-form-largo"><h2>Horários e preparo</h2><div className="painel-campos-duplos"><label className="painel-label">Horário de funcionamento<input value={horario} onChange={(e)=>setHorario(e.target.value)} placeholder="Hoje, 18h–23h" /></label><label className="painel-label">Tempo de entrega/preparo<input value={tempo} onChange={(e)=>setTempo(e.target.value)} placeholder="30–40 min" /></label><label className="painel-label">Pedido mínimo (R$)<input type="number" min="0" step="0.01" value={minimo} onChange={(e)=>setMinimo(e.target.value)} /></label></div></section>
            {msg&&<p className="cupom-msg ok painel-form-largo">{msg}</p>}<div className="painel-form-acoes painel-form-largo"><button type="button" className="pg-botao claro" onClick={()=>navigate(-1)}>Cancelar</button><button className="pg-botao" type="submit">Salvar informações</button></div>
        </form><p className="painel-nota">Esta edição é local. O backend ainda não tem uma rota para atualizar lojas.</p>
    </div></PainelLayout>;
}

export function PainelDisponibilidade() {
    const { loja, produtos }=useCatalogoLoja();const [aberta,setAberta]=useState(()=>lojaDisponivel(loja));const [carregada,setCarregada]=useState(false);const [limite,setLimite]=useState("20");const [pausa,setPausa]=useState("");const [msg,setMsg]=useState("");
    useEffect(()=>{if(!loja||carregada)return;setAberta(lojaDisponivel(loja));const cfg=lerJson("arriva-disponibilidade-config",{})[String(loja.id)]||{};setLimite(cfg.limite||"20");setPausa(cfg.pausa||"");setCarregada(true);},[loja,carregada]);
    function salvar(){const map=lerJson(CHAVE_DISPONIBILIDADE_LOJAS,{});map[String(loja?.id||1)]=aberta;const configs=lerJson("arriva-disponibilidade-config",{});configs[String(loja?.id||1)]={limite,pausa};if(gravarJson(CHAVE_DISPONIBILIDADE_LOJAS,map)&&gravarJson("arriva-disponibilidade-config",configs)){setMsg(aberta?"Sua loja está marcada como aberta neste navegador.":"Sua loja foi pausada neste navegador.");setTimeout(()=>setMsg(""),2400);}}
    return <PainelLayout><div className="painel-content"><Titulo titulo="Disponibilidade" texto="Controle quando a loja aceita novos pedidos." />
        <section className={`painel-aberta ${aberta?"sim":"nao"}`}><div><small>STATUS DA LOJA</small><h2>{aberta?"Sua loja está aberta":"Sua loja está pausada"}</h2><p>{aberta?"Clientes podem encontrar sua loja e fazer pedidos.":"Clientes não podem iniciar novos pedidos enquanto estiver pausada."}</p></div><button className="pg-botao claro" onClick={()=>setAberta((x)=>!x)}>{aberta?"Pausar loja":"Abrir loja"}</button></section>
        <div className="painel-categoria-grid"><section className="painel-card"><h2>Pausar novos pedidos</h2><p>Defina uma pausa para organizar a operação da loja.</p><label className="painel-label">Duração da pausa<select value={pausa} onChange={(e)=>setPausa(e.target.value)}><option value="">Sem pausa programada</option><option>15 minutos</option><option>30 minutos</option><option>1 hora</option><option>Até reabrir manualmente</option></select></label><label className="painel-label">Limite de pedidos simultâneos<input type="number" min="1" value={limite} onChange={(e)=>setLimite(e.target.value)} /></label></section>
            <section className="painel-card"><h2>Produtos indisponíveis</h2>{produtos.filter((p)=>!produtoDisponivel(p)).map((p)=><div className="painel-fila-linha" key={p.id}><span>{p.nome}</span><Link to={`/loja/painel/produtos/${p.id}`} className="pg-botao claro pequeno">Revisar produto</Link></div>)}{produtos.every(produtoDisponivel)&&<p className="painel-nota">Todos os {produtos.length} produtos estão marcados como disponíveis.</p>}</section>
        </div><div className="painel-form-acoes"><button className="pg-botao" onClick={salvar}>Salvar disponibilidade</button>{msg&&<span className="aviso-verde">{msg}</span>}</div><p className="painel-nota">O status fica salvo neste navegador; sem API de disponibilidade, ele não sincroniza com outros dispositivos.</p>
    </div></PainelLayout>;
}

export function PainelRelatorios() {
    const { loja }=useCatalogoLoja();const pedidos=pedidosDaLoja(loja);const hoje=new Date();const semana=pedidos.filter((p)=>Date.now()-new Date(p.criadoEm).getTime()<=7*86400000);const valor=semana.reduce((s,p)=>s+totalPedido(p),0);const porDia=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return {dia:d.toLocaleDateString("pt-BR",{weekday:"short"}).slice(0,1).toUpperCase(),pedidos:semana.filter((p)=>new Date(p.criadoEm).toDateString()===d.toDateString())};});const max=Math.max(1,...porDia.map((x)=>x.pedidos.length));
    return <PainelLayout><div className="painel-content"><Titulo titulo="Relatórios" texto="Acompanhe as vendas e os pedidos registrados pela loja." />
        <div className="painel-filtros"><button className="selecionado">Últimos 7 dias</button><button disabled>Este mês</button><button disabled>Personalizado</button><button className="pg-botao pequeno" onClick={()=>window.print()}>Baixar relatório</button></div>
        <section className="painel-metricas painel-metricas-quatro"><article className="painel-card"><h2>Vendas</h2><strong>{semana.length?moeda(valor):"—"}</strong></article><article className="painel-card"><h2>Pedidos</h2><strong>{semana.length||"—"}</strong></article><article className="painel-card"><h2>Ticket médio</h2><strong>{semana.length?moeda(valor/semana.length):"—"}</strong></article><article className="painel-card"><h2>Cancelamentos</h2><strong>{pedidos.filter((p)=>p.status==="Cancelado").length||"—"}</strong></article></section>
        <section className="painel-card"><div className="painel-card-topo"><div><h2>Pedidos por dia</h2><small>Últimos sete dias</small></div><strong>{semana.length} pedidos</strong></div><div className="painel-grafico">{porDia.map((d,i)=><div className="painel-barra-coluna" key={`${d.dia}-${i}`}><div className={`painel-barra ${i===5?"destaque":""}`} style={{height:`${Math.max(3,d.pedidos.length/max*100)}%`}} title={`${d.pedidos.length} pedidos`}/><small>{d.dia}</small></div>)}</div>{!pedidos.length&&<p className="painel-nota">Os relatórios usam somente pedidos salvos neste navegador. Ainda não há registros.</p>}</section>
        <div className="painel-categoria-grid"><section className="painel-card"><h2>Produtos mais vendidos</h2>{!semana.length?<Estado texto="Sem vendas registradas no período."/>: <div className="painel-ranking">{[...new Set(semana.flatMap((p)=>p.produtos||[]).map((p)=>p.nome))].slice(0,5).map((nome)=>{const quantidade=semana.flatMap((p)=>p.produtos||[]).filter((p)=>p.nome===nome).reduce((s,p)=>s+p.quantidade,0);return <div className="painel-fila-linha" key={nome}><span>{nome}</span><b>{quantidade} un.</b></div>})}</div>}</section><section className="painel-card"><h2>Resumo dos pedidos</h2>{STATUS_PEDIDO.map((s)=><div className="painel-fila-linha" key={s}><span>{s}</span><b>{pedidos.filter((p)=>(p.status||"Novo")===s).length}</b></div>)}</section></div>
    </div></PainelLayout>;
}
