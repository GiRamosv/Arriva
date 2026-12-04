# Contrato Front ↔ Back (Arriva)

O front já funciona com a API atual. Os campos marcados **(novo)** hoje são
preenchidos por valores de apoio em `src/utils/enriquecer.js`; quando o back
passar a enviá-los, o front usa os da API automaticamente (têm prioridade).

## 1. Catálogo — o Figma define OUTRO catálogo
O back-end hoje tem 15 lojas com nomes próprios (Pão & Prosa, Burger House...).
O Figma usa o catálogo abaixo. **Na fase do back, trocar o seed de dados por este.**

| Tema (categoria) | Lojas do Figma |
|---|---|
| Lanches | Burger Hub, Smash District, Brasa Burger, Dog Station, Toast & Co. |
| Padaria | Padaria Bella, Forno & Afeto, Grão da Manhã, Pão de Todo Dia |
| Comida saudável | Verde Vida, Green Bowl, Leveê, Fresh Garden, Fit Kitchen |
| Restaurante temático | Jukebox Cafe, Nori House, Bella Tavola, Casa México, Beirut Kitchen |
| Doces e sobremesas | Doce Encontro, Sugar Bloom, Dolce Atelier, Melt Ice Cream, Brownie Lab |

As fotos já estão em `public/assets/figma/` com nomes por *slug* do nome
(ex.: `produtos/hub-classico.jpg`, `lojas/burger-hub.jpg`). Se o nome do
produto/loja no back for igual ao do Figma, a foto aparece sozinha.

Cardápio do Burger Hub (Figma): Hub Clássico R$ 32,90 · Bacon Supremo R$ 38,90 ·
Crispy Chicken R$ 34,90 · Batata rústica R$ 16,90 · Milkshake de baunilha R$ 19,90 ·
Bolo trufado (fatia) R$ 18,90.

## 2. Campos novos nas rotas que já existem
`GET /api/lojas` e `/api/lojas/:id`
- `imagem` (url) · `distanciaKm` (número) · `totalAvaliacoes` · `pedidoMinimo` (R$)
- `horario` (ex.: "Hoje, 18h–23h") · `especialidades` (lista de texto)
- `avaliacaoDestaque` ({ autor, texto })

`GET /api/produtos` e `/api/produtos/:id`
- `categoria` (ex.: "Lanches", "Acompanhamentos", "Bebidas", "Sobremesas") — agrupa o cardápio
- `imagem` · `kcal` · `serve` · `tempoPreparo` (min) · `alergenicos` (texto)
- `avaliacao` · `totalAvaliacoes`

## 3. Rotas novas necessárias
| Rota | Para quê |
|---|---|
| `POST /api/auth/cadastro`, `POST /api/auth/login`, `GET /api/auth/me` | hoje simulado no navegador |
| `POST /api/pedidos`, `GET /api/pedidos`, `GET /api/pedidos/:id`, `PATCH /api/pedidos/:id/status` | hoje salvo no navegador; o painel da loja precisa disso |
| `GET /api/cupons`, `POST /api/cupons/validar` | hoje fixo em `src/utils/cupons.js` (ARRIVA10 = 10%) |
| `GET/POST/DELETE /api/favoritos` | hoje no navegador |
| `POST/PUT/DELETE /api/produtos`, `PATCH /api/produtos/:id/disponibilidade` | painel da loja |
| `GET/POST/PUT/DELETE /api/categorias` | painel da loja |
| `PUT /api/lojas/:id` | tela "Minha loja" |
| `GET /api/loja/relatorios` | tela "Relatórios" e Dashboard |

## 4. Formato esperado para opções de produto (Hub Clássico)
Hoje: `opcoes: [{nome, preco}]` (o preço da opção substitui o preço base) e
`adicionais: [{nome, preco}]` (até 3). O front aceita assim. Se quiser o grupo
com título/obrigatório (ex.: "Ponto da carne"), enviar
`opcoes: { titulo, obrigatorio, itens: [...] }` e avisar para ajustar o front.

## 5. Acrescentado na etapa 2
- Lojas com `taxaEntrega: 0`: o Figma mostra "Entrega grátis" em várias lojas (ex.: Smash District, Green Bowl). Na API atual **nenhuma** loja tem taxa zero, então o filtro "Entrega grátis" volta vazio.
- Cupons (`GET /api/cupons`): campos `codigo, titulo, tipo, valor, maximo, minimo, validade`. Hoje fixos em `src/utils/cupons.js`.
- Favoritos de produtos e de lojas (`/api/favoritos`): hoje guardados no navegador.
- Subcategorias de cada tema (ex.: Lanches → Hambúrguer / Sanduíches / Cachorros-quentes): hoje inferidas por palavras no nome do produto (`src/utils/categorias.js`). O ideal é o back enviar `subcategoria` no produto.
