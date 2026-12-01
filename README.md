# finance-go-front

Painel financeiro pessoal em Next.js (App Router), com autenticação por magic
link e banco de dados no Supabase. Toda a lógica que antes vivia no backend
Go (`finance-go`) — validações, regras de divisão de salário, acesso aos
dados — agora roda no server-side deste app (`src/server`, `app/api`).

## Setup

1. **Instalar dependências**

   ```bash
   npm install
   ```

2. **Criar o projeto no Supabase**
   - Crie um projeto em [supabase.com](https://supabase.com) (New project).
   - Copie a `Project URL` e as chaves pelo botão **Connect** no topo da
     página do projeto (mostra tudo de uma vez), ou em _Project Settings →
     Data API_ (URL) e _Project Settings → API Keys_ (chaves). Dependendo do
     projeto, as chaves aparecem como `anon` / `service_role` (nomes
     legados) ou `publishable` / `secret` (nomes novos) — qualquer um dos
     dois pares serve.
   - Em _Authentication → URL Configuration_, defina **Site URL** como
     `http://localhost:3000` e adicione `http://localhost:3000/auth/callback`
     como **Redirect URL**. O login por magic link já vem habilitado por
     padrão (provedor de e-mail).
   - Rode o conteúdo de [`supabase/schema.sql`](./supabase/schema.sql) no SQL
     Editor do projeto — cria as tabelas `usuarios`/`contas_fixas` e as
     políticas de RLS.

3. **Configurar variáveis de ambiente**

   ```bash
   cp .env.example .env.local
   ```

   Preencha `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e
   `SUPABASE_SERVICE_ROLE_KEY` com os valores copiados no passo anterior.

4. **Rodar em desenvolvimento**

   ```bash
   npm run dev
   ```

   Abra `http://localhost:3000`, faça login com seu e-mail (chega um link
   mágico) e use o app normalmente.

5. **(Opcional) Migrar dados do backend Go antigo**

   Se você já usava o backend `finance-go` com Postgres local (ver
   `docker-compose.yaml` daquele repo) e quer manter os dados: depois do seu
   primeiro login aqui, rode

   ```bash
   npm run migrate-legacy-data
   ```

   O script (`scripts/migrate-legacy-data.mjs`) lê o usuário e as contas
   fixas do Postgres local e grava no Supabase, associados à sua conta
   (identificada pelo e-mail). É idempotente — pode rodar de novo sem
   duplicar dados.

## Estrutura

- `app/` — rotas (App Router). `app/(app)/*` é o painel autenticado (exige
  login via `middleware.js`); `app/login` é a tela de magic link; `app/api/*`
  são os Route Handlers que substituem os endpoints do backend Go;
  `app/auth/*` lida com o callback do magic link e o logout.
- `src/screens/*` — os componentes de página (Dashboard, Contas fixas,
  Planejamento de salário, Planejamento semanal), praticamente inalterados
  em relação à versão Vite/React Router. As rotas em `app/(app)/*` só
  reexportam esses componentes.
- `src/server/*` — port das regras de negócio do Go (`services/budget`,
  `usecase/*`, `repository/*`), agora usando o client do Supabase.
- `src/lib/supabase/*` — clients do Supabase (browser, server, admin).
- `supabase/schema.sql` — schema e políticas de RLS para rodar no Supabase.
