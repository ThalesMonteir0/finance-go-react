-- Rode este script no SQL Editor do seu projeto Supabase (Settings > SQL Editor).
-- Substitui as migrations do backend Go (finance-go/migrations). "usuarios"
-- é o perfil (salário/método de divisão) do usuário autenticado; "contas_fixas"
-- referencia auth.users diretamente, então o usuário já pode cadastrar contas
-- fixas antes mesmo de configurar o salário.

create table if not exists public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  email text not null,
  salario numeric(12, 2) not null default 0 check (salario >= 0),
  metodo_divisao varchar(20) not null default '50_30_20'
);

do $$
begin
  create type public.tipo_conta as enum ('LAZER', 'CONTAS FIXAS', 'INVESTIMENTO');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.contas_fixas (
  id serial primary key,
  conta varchar(255) not null,
  valor numeric(12, 2) not null check (valor >= 0),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  tipo public.tipo_conta not null,
  pago boolean not null default false
);

-- Parcelamento (opcional): total_parcelas null = conta recorrente sem fim;
-- com valor, a conta é parcelada (ex.: compra em 4x) e parcelas_pagas conta
-- quantas já foram quitadas. Idempotente para bancos já criados.
alter table public.contas_fixas
  add column if not exists total_parcelas integer check (total_parcelas is null or total_parcelas > 0),
  add column if not exists parcelas_pagas integer not null default 0 check (parcelas_pagas >= 0);

alter table public.contas_fixas drop constraint if exists contas_fixas_parcelas_pagas_max;
alter table public.contas_fixas
  add constraint contas_fixas_parcelas_pagas_max
  check (total_parcelas is null or parcelas_pagas <= total_parcelas);

create index if not exists idx_contas_fixas_usuario_id on public.contas_fixas (usuario_id);

alter table public.usuarios enable row level security;
alter table public.contas_fixas enable row level security;

drop policy if exists "usuarios: only own row" on public.usuarios;
create policy "usuarios: only own row" on public.usuarios
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "contas_fixas: only own rows" on public.contas_fixas;
create policy "contas_fixas: only own rows" on public.contas_fixas
  for all
  using (auth.uid() = usuario_id)
  with check (auth.uid() = usuario_id);

-- As rotas do Next.js usam a service role key (bypassa RLS, já filtra por
-- usuario_id no código), então precisa dos grants de tabela de qualquer
-- forma — RLS por si só não libera acesso, só restringe quem já tem grant.
grant select, insert, update, delete on public.usuarios to service_role;
grant select, insert, update, delete on public.contas_fixas to service_role;
grant usage, select on sequence public.contas_fixas_id_seq to service_role;
