# Arriva — frontend

```bash
cd backend && npm install && npm run dev  # API na porta 3000
npm install && npm run dev                # frontend na porta 5173
```

Durante o desenvolvimento, o Vite encaminha `/api/*` para `http://localhost:3000`.

## Estado das telas

| Telas | Estado |
|---|---|
| Login, cadastro, recuperação, Home, pesquisa, pedidos e perfil | Implementadas; parte da conta e dos pedidos continua simulada no navegador. |
| Restaurantes, categorias, loja, cardápio, produto, carrinho, checkout, favoritos, cupons e configurações | Implementadas com os dados disponíveis na API e no protótipo. |
| Painel da loja: dashboard, pedidos, produtos, edição/novo produto, categorias, minha loja, disponibilidade e relatórios | Telas implementadas em `/loja/painel/*`. A leitura do catálogo usa a API; as alterações e pedidos do painel ficam no `localStorage` até o backend oferecer rotas de escrita. |
| Acessibilidade visual | Seletor persistente e paletas alternativas implementados. A preferência vale para Home e páginas internas. |
| Layout responsivo | Regras responsivas incluídas; revisão manual em vários dispositivos ainda pendente. |

## Catálogo e protótipo

A API continua sendo a fonte principal. O frontend inclui os 20 produtos mostrados nas páginas 7–11 do protótipo apenas como complemento dos itens que a API não retorna. Se a API enviar o mesmo produto para a mesma loja, os dados da API prevalecem. As imagens desses itens foram conferidas em `public/assets/figma/produtos/`.

## Limitações de integração

- A API atual não oferece rotas para criar/editar produtos, gerenciar categorias e lojas, atualizar disponibilidade, gravar pedidos de loja ou gerar relatórios. As ações correspondentes no painel são locais a este navegador.
- A tela Acompanhar pedido continua demonstrativa: rota, entregador e avanço de status não vêm de rastreamento em tempo real.
- A página de busca e parte dos dados de conta/pedidos continuam usando o comportamento local já existente.

## Cupons

O protótipo mostra `ARRIVA10`, `FRETEGRATIS`, `BURGER15`, `DOCE10` e `PADARIA5`. No frontend, as validades foram mantidas até 30/11/2027 para que não apareçam expirados na demonstração; os valores mínimos, descontos e restrições por loja seguem as telas do protótipo.

Consulte `docs/CONTRATO-API.md` para o contrato e as rotas que ainda faltam no backend.
