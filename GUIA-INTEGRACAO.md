# Arriva — front-end

```bash
cd backend && npm install && npm run dev     # porta 3000 (branch api-produtos)
npm install && npm run dev                   # porta 5173
```
O Vite redireciona `/api/*` para a porta 3000 (`vite.config.js`): sem CORS em desenvolvimento.

## Status por tela (conforme o Figma)
| Tela | Status |
|---|---|
| Login, Cadastro, Recuperar senha, Home, Pesquisa, Pedidos, Perfil | existiam; dados/lógica ligados (visual a conferir) |
| Loja, Cardápio, Produto, Carrinho, Finalizar pedido | **refeitas conforme o Figma** |
| Restaurantes, 5 categorias, Favoritos, Cupons, Acompanhar pedido, Configurações, Conta | **feitas (etapa 2)** |
| Painel da loja (9 telas) | a fazer (depende do back) |
| Mobile e modos de daltonismo | a fazer (seletor "Visão" já existe no cabeçalho) |

Contrato com o back-end: `docs/CONTRATO-API.md`.
Cupons de teste: `ARRIVA10` (10%, máx. R$ 15, mín. R$ 30), `BEMVINDO` (15%, máx. R$ 20, mín. R$ 25), `FRETEGRATIS` (mín. R$ 40).
O Figma mostra validade 30/11/2026 (já passou); no código a validade é 30/11/2027 — ajuste em `src/utils/cupons.js`.

## Observações da etapa 2
- **Acompanhar pedido** é simulado: o progresso avança sozinho (20 s por etapa; `SEGUNDOS_POR_ETAPA` em `pages/Acompanhar`). Entregador, rota e horários são ilustrativos.
- **Seletor de visão** (Configurações e cabeçalho) já grava `data-visao` no `<html>`, mas as paletas de daltonismo ainda não foram aplicadas (etapa 4).
- **Painel da loja**: o botão em "Conta" está desativado até a etapa 3.
- Textos das categorias ficam em `src/utils/categorias.js`; lojas e produtos vêm da API.
