# Backend do Arriva

API REST em Node.js + Express, preparada para conversar com o frontend React/Vite deste pacote.

## Rodar localmente

Abra um terminal na pasta `backend`:

```bash
npm install
npm run dev
```

A API ficará em `http://localhost:3000`.

## Rotas disponíveis

- `GET /` — status da API
- `GET /api/temas`
- `GET /api/lojas`
- `GET /api/lojas?temaId=lanches`
- `GET /api/lojas/:id`
- `GET /api/lojas/:id/produtos`
- `GET /api/produtos`
- `GET /api/produtos?lojaId=1`
- `GET /api/produtos/:id`

Os dados atuais são sementes demonstrativas em memória. Reiniciar o servidor restaura os dados iniciais; ainda não há banco de dados, cadastro/login real, persistência de pedidos ou painel administrativo.

## Frontend

O `vite.config.js` do frontend já redireciona chamadas `/api` para `http://localhost:3000` durante o desenvolvimento. Não é necessário alterar essa configuração para testar localmente.
