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

O **Next.js** entrega a homepage, listagem, artigo, SEO, sitemap, robots e `/api/health`. O **Payload** é montado no mesmo processo em `/admin` e `/api`, e trata autenticação, Users, News, Media, rich text, drafts, versões e controlo de acesso. PostgreSQL guarda os documentos. Fora do Azure e sem configuração Blob, `Media` guarda os ficheiros em `uploads/`, fora da pasta pública. No App Service, o arranque exige `DATABASE_URI`, `PAYLOAD_SECRET` e as três definições `AZURE_STORAGE_*` do exemplo. As imagens passam pela autorização do CMS; nunca se usa a pasta local como alternativa no Azure.

## Regras e limites da demo

- Apenas admin pode gerir utilizadores e eliminar conteúdo; editor pode criar/editar News e Media.
- O site público só mostra versões publicadas. Depois de guardar um rascunho, o editor ou administrador pode usar a pré-visualização do CMS. A imagem exclusiva do rascunho não é pública; se uma imagem já estiver ligada a uma versão publicada (destaque, partilha ou galeria), continua pública enquanto essa ligação existir. Para substituir uma imagem num rascunho, carregue um novo ficheiro em vez de alterar o ficheiro já publicado. Nesta V1, imagens usam os campos próprios e não são inseridas no corpo do editor. Não existe aprovação de publicação separada do papel de editor.
- PT e EN têm conteúdo completo. FR, ES e RO expõem explicitamente conteúdo/tradução em falta, sem tradução automática.
- As quatro notícias e a imagem são demonstrações, não comunicados ou instalações reais da Sotkon.
- A migração inicial não é incluída como SQL estático porque é gerada pelo Payload a partir da versão de dependências instalada; o comando acima cria-a de forma reprodutível.

## Verificação

`npm run test` cobre o filtro de publicação, idiomas e papéis. Para testar o artefacto standalone, aplicar as migrações numa base de dados **nova e descartável**, arrancar localmente e correr `SOTKON_DISPOSABLE_EDITORIAL_TEST=1 node scripts/check-editorial-release.mjs http://127.0.0.1:3000`. O teste cria um admin, um editor e dois ficheiros sintéticos, confirma que um rascunho não substitui a versão publicada nem expõe a nova imagem e valida artigo e cartão após publicação. Defina `SOTKON_EDITORIAL_FIXTURE_ID` e repita com `--after-restart` para verificar a persistência do mesmo ficheiro. Nunca correr o teste ou o seed na base do site.
