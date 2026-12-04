const express = require("express");
const cors = require("cors");
const { temas, lojas, produtos } = require("./src/dados");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ nome: "Arriva API", status: "online", versao: "1.0.0" });
});

app.get("/api/temas", (_req, res) => {
  res.json(temas);
});

app.get("/api/lojas", (req, res) => {
  let resultado = lojas;
  const { temaId, busca } = req.query;

  if (temaId) {
    resultado = resultado.filter((loja) =>
      String(loja.temaId) === String(temaId)
    );
  }
  if (busca) {
    const termo = String(busca).toLocaleLowerCase("pt-BR");
    resultado = resultado.filter((loja) =>
      `${loja.nome} ${loja.descricao || ""}`.toLocaleLowerCase("pt-BR").includes(termo)
    );
  }
  res.json(resultado);
});

app.get("/api/lojas/:id", (req, res) => {
  const loja = lojas.find((item) => String(item.id) === String(req.params.id));
  if (!loja) return res.status(404).json({ mensagem: "Loja não encontrada." });
  res.json(loja);
});

app.get("/api/lojas/:id/produtos", (req, res) => {
  const loja = lojas.find((item) => String(item.id) === String(req.params.id));
  if (!loja) return res.status(404).json({ mensagem: "Loja não encontrada." });
  res.json(produtos.filter((produto) => String(produto.lojaId) === String(loja.id)));
});

app.get("/api/produtos", (req, res) => {
  let resultado = produtos;
  const { lojaId, temaId, categoria, busca, destaque } = req.query;

  if (lojaId) resultado = resultado.filter((p) => String(p.lojaId) === String(lojaId));
  if (temaId) resultado = resultado.filter((p) => String(p.temaId) === String(temaId));
  if (categoria) resultado = resultado.filter((p) =>
    p.categoria.toLocaleLowerCase("pt-BR") === String(categoria).toLocaleLowerCase("pt-BR")
  );
  if (busca) {
    const termo = String(busca).toLocaleLowerCase("pt-BR");
    resultado = resultado.filter((p) =>
      `${p.nome} ${p.descricao || ""}`.toLocaleLowerCase("pt-BR").includes(termo)
    );
  }
  if (destaque === "true") resultado = resultado.filter((p) => p.destaque);
  res.json(resultado);
});

app.get("/api/produtos/:id", (req, res) => {
  const produto = produtos.find((item) => String(item.id) === String(req.params.id));
  if (!produto) return res.status(404).json({ mensagem: "Produto não encontrado." });
  res.json(produto);
});

app.use((req, res) => {
  res.status(404).json({ mensagem: `Rota não encontrada: ${req.method} ${req.path}` });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Arriva API rodando em http://localhost:${PORT}`);
});
