# Publicação do Arriva

Este pacote contém o **frontend** do Arriva. O backend não veio nos três ZIPs recebidos e, por isso, precisa ser mantido/publicado separadamente.

## 1. Enviar para um novo repositório GitHub

Crie um repositório vazio no GitHub (sem README, licença ou `.gitignore` inicial). Depois, abra o terminal na pasta `Arriva-final` e execute:

```bash
git init
git add .
git commit -m "chore: versão consolidada do frontend Arriva"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

Troque a URL de exemplo pela URL HTTPS do repositório que você criou.

Se o terminal informar que já existe um remote chamado `origin`, confira antes com:

```bash
git remote -v
```

Se ele apontar para o repositório antigo, atualize com:

```bash
git remote set-url origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

## 2. Publicar o frontend na Vercel

1. Entre em https://vercel.com/ e faça login com GitHub.
2. Escolha **Add New → Project**.
3. Importe o novo repositório do Arriva.
4. Como o `package.json` está na raiz, deixe **Root Directory** como `./`.
5. Framework Preset: **Vite**.
6. Build Command: `npm run build`.
7. Output Directory: `dist`.
8. Se o backend já estiver publicado, abra **Environment Variables** e adicione:
   - Name: `VITE_API_URL`
   - Value: URL pública do backend (sem acrescentar `/api` ao final).
9. Clique em **Deploy**.

O arquivo `vercel.json` deste projeto configura o fallback das rotas do React Router para `index.html`, evitando erro 404 ao atualizar páginas internas.

## 3. Atenção à API

O proxy em `vite.config.js` aponta para `http://localhost:3000` e serve apenas durante o desenvolvimento local. Ele não publica o backend.

Sem uma API publicada e configurada em `VITE_API_URL`, as telas que consultam `/api/...` não conseguirão buscar dados no ambiente de produção. As partes que usam dados simulados no navegador podem continuar funcionando.

Depois de cadastrar ou alterar `VITE_API_URL` na Vercel, faça um novo deploy para que a variável entre no build.

## 4. Conferência após publicar

- Abra a URL fornecida pela Vercel.
- Teste `/login`, `/cadastro` e as rotas principais.
- Atualize diretamente uma rota interna, por exemplo `/home`, para confirmar que o fallback está funcionando.
- Verifique o console do navegador e a aba Network para identificar falhas de chamadas à API.


## GitHub Pages (Vite)

O projeto publica a pasta `dist` usando o workflow `.github/workflows/deploy.yml`. No GitHub, abra **Settings → Pages → Build and deployment** e selecione **Source: GitHub Actions**. Não selecione `Deploy from a branch` para publicar a raiz do código-fonte.
