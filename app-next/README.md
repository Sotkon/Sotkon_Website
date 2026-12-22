# Sotkon Waste Systems — demo de notícias

Demo isolada de Next.js + Payload CMS para avaliar a área pública de notícias e o respetivo backoffice. Não integra, publica nem altera o atual `sotkon.com`.

## Arranque local

1. Copie `.env.example` para `.env` e substitua `PAYLOAD_SECRET` e as credenciais de seed.
2. `docker compose up -d`
3. `npm install`
4. `npm run dev` — em desenvolvimento, o adaptador Postgres sincroniza o schema automaticamente.
5. Noutro terminal: `npm run seed`
6. Abra `http://localhost:3000` e `http://localhost:3000/admin`.

Para ambientes controlados, gere e aplique a primeira migração após o schema estabilizar: `npm run migrate:create initial` e `npm run migrate`. O build de produção é `npm run build`; `next.config.ts` produz a saída `standalone` indicada para Azure App Service Linux. Defina as mesmas variáveis no App Service e execute as migrações antes de iniciar a nova versão.

## Arquitetura

O **Next.js** entrega a homepage, listagem, artigo, SEO, sitemap, robots e `/api/health`. O **Payload** é montado no mesmo processo em `/admin` e `/api`, e trata autenticação, Users, News, Media, rich text, drafts, versões e controlo de acesso. PostgreSQL guarda os documentos. Sem variáveis Azure, `Media` guarda localmente em `public/media`; com `AZURE_STORAGE_CONNECTION_STRING` e `AZURE_STORAGE_CONTAINER_NAME`, o adaptador oficial Azure Blob desativa o armazenamento local para Media.

## Regras e limites da demo

- Apenas admin pode gerir utilizadores e eliminar conteúdo; editor pode criar/editar News e Media.
- O acesso público a News filtra sempre `_status = published`; rascunhos permanecem no admin/preview autenticado.
- PT e EN têm conteúdo completo. FR, ES e RO expõem explicitamente conteúdo/tradução em falta, sem tradução automática.
- As quatro notícias e a imagem são demonstrações, não comunicados ou instalações reais da Sotkon.
- A migração inicial não é incluída como SQL estático porque é gerada pelo Payload a partir da versão de dependências instalada; o comando acima cria-a de forma reprodutível.

## Verificação

`npm run test` cobre o filtro de publicação, idiomas e papéis. Antes de uma entrega real, executar também o fluxo manual no `/admin`: criar artigo, guardar rascunho, pré-visualizar autenticado, publicar e confirmar a presença no frontend; validar desktop e mobile com Playwright.
