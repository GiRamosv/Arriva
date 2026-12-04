const temas = [
  { id: "lanches", nome: "Lanches", slug: "lanches", descricao: "Hambúrgueres, sanduíches e muito mais." },
  { id: "padaria", nome: "Padaria", slug: "padaria", descricao: "Pães, cafés e quitutes fresquinhos." },
  { id: "comidas-saudaveis", nome: "Comidas saudáveis", slug: "comidas-saudaveis", descricao: "Refeições leves e cheias de sabor." },
  { id: "comidas-tematicas", nome: "Restaurantes temáticos", slug: "comidas-tematicas", descricao: "Uma viagem de sabores." },
  { id: "doces-e-sobremesas", nome: "Doces e sobremesas", slug: "doces-e-sobremesas", descricao: "Um carinho em forma de sobremesa." }
];

const catalogo = [
  ["lanches", ["Burger Hub", "Smash District", "Brasa Burger", "Dog Station", "Toast & Co."]],
  ["padaria", ["Padaria Bella", "Forno & Afeto", "Grão da Manhã", "Pão de Todo Dia"]],
  ["comidas-saudaveis", ["Verde Vida", "Green Bowl", "Leveê", "Fresh Garden", "Fit Kitchen"]],
  ["comidas-tematicas", ["Jukebox Cafe", "Nori House", "Bella Tavola", "Casa México", "Beirut Kitchen"]],
  ["doces-e-sobremesas", ["Doce Encontro", "Sugar Bloom", "Dolce Atelier", "Melt Ice Cream", "Brownie Lab"]]
];

const slug = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const lojas = [];
let proximaLojaId = 1;
for (const [temaId, nomes] of catalogo) {
  for (const nome of nomes) {
    const id = proximaLojaId++;
    const s = slug(nome);
    lojas.push({
      id, nome, temaId,
      descricao: `Conheça as opções de ${nome} no Arriva.`,
      imagem: ["burger-hub", "doce-encontro", "jukebox-cafe", "padaria-bella", "verde-vida"].includes(s)
        ? `/assets/figma/lojas/${s}.jpg` : null,
      avaliacao: 4.5 + ((id % 5) / 10),
      totalAvaliacoes: 800 + id * 37,
      distanciaKm: +(0.8 + (id % 9) * 0.3).toFixed(1),
      pedidoMinimo: 20,
      taxaEntrega: id % 4 === 0 ? 0 : 5.99,
      tempoEntrega: "25-40 min",
      horario: "Hoje, 18h–23h",
      especialidades: [temas.find(t => t.id === temaId).nome, "Entrega Arriva"],
      aberta: true
    });
  }
}

const produtos = [];
const burgerHub = lojas.find(l => l.nome === "Burger Hub");
const itensBurgerHub = [
  ["Hub Clássico", 32.90, "Lanches", "Pão brioche, hambúrguer artesanal, queijo e molho da casa.", "hub-classico"],
  ["Bacon Supremo", 38.90, "Lanches", "Hambúrguer artesanal com bacon e queijo.", "bacon-supremo"],
  ["Crispy Chicken", 34.90, "Lanches", "Frango crocante, salada e molho especial.", "crispy-chicken"],
  ["Batata rústica", 16.90, "Acompanhamentos", "Batatas rústicas temperadas.", "batata-rustica"],
  ["Milkshake de baunilha", 19.90, "Bebidas", "Milkshake cremoso de baunilha.", "milkshake-de-baunilha"],
  ["Bolo trufado (fatia)", 18.90, "Sobremesas", "Fatia de bolo com cobertura trufada.", "bolo-trufado-fatia"]
];
let proximaProdutoId = 1;
for (const [nome, preco, categoria, descricao, foto] of itensBurgerHub) {
  produtos.push({
    id: proximaProdutoId++, lojaId: burgerHub.id, temaId: burgerHub.temaId,
    nome, preco, categoria, descricao,
    imagem: `/assets/figma/produtos/${foto}.jpg`,
    disponivel: true, destaque: true, tipo: "produto",
    serve: 1, kcal: 450, tempoPreparo: 20,
    alergenicos: "Pode conter glúten, leite e ovos.",
    avaliacao: 4.8, totalAvaliacoes: 150,
    opcoes: [], adicionais: []
  });
}

module.exports = { temas, lojas, produtos };
