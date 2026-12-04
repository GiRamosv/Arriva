# Arriva

**Uma nova experiência em delivery.**

O Arriva é um projeto acadêmico de Desenvolvimento de Sistemas que simula uma plataforma de delivery. A aplicação reúne navegação por lojas e produtos, pesquisa, carrinho, checkout, pedidos, perfil e recursos de conta.

## Tecnologias

- React e JavaScript
- Vite
- React Router
- CSS
- lucide-react
- API REST (integração com backend Node.js/Express)
- LocalStorage para dados simulados no navegador

## Estrutura

```text
Arriva/
├── public/
│   └── assets/
├── src/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   └── utils/
├── docs/
├── index.html
├── package.json
├── vite.config.js
├── GUIA-INTEGRACAO.md
└── DEPLOY.md
```

## Executar localmente

Requisitos: Node.js compatível com a versão do Vite do projeto e npm.

```bash
npm install
npm run dev
```

A aplicação abre em `http://localhost:5173`.

Para gerar a versão de produção:

```bash
npm run build
```

Os arquivos finais são gerados na pasta `dist/`. Para testar localmente a versão compilada:

```bash
npm run preview
```

## Integração com a API

Durante o desenvolvimento, o Vite encaminha as chamadas `/api` para `http://localhost:3000`, conforme `vite.config.js`. Portanto, para testar as telas integradas localmente, o backend precisa estar em execução na porta 3000.

Em produção, o proxy do Vite não existe. Configure a variável `VITE_API_URL` com a URL pública do backend antes de gerar o build. Exemplo:

```env
VITE_API_URL=https://sua-api-publicada.com
```

O backend não foi incluído nos três arquivos enviados para consolidação. Este repositório contém o frontend; a API precisa ser publicada separadamente para que as funcionalidades que dependem dela funcionem no site hospedado.

Mais detalhes: `GUIA-INTEGRACAO.md` e `docs/CONTRATO-API.md`.

## Observações

- Login, cadastro, carrinho e parte dos dados de conta utilizam armazenamento local e são simulações, conforme a implementação atual.
- Acompanhar pedido contém comportamento demonstrativo.
- O painel administrativo da loja não está incluído nesta entrega.
- Consulte `GUIA-INTEGRACAO.md` para as funcionalidades conectadas e pendências conhecidas.

## Publicação

As instruções para enviar este projeto a um novo repositório GitHub e publicar o frontend na Vercel estão em [`DEPLOY.md`](./DEPLOY.md).

---

Projeto acadêmico desenvolvido no curso Técnico em Desenvolvimento de Sistemas.
