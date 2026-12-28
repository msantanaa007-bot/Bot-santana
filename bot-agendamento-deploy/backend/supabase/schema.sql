-- Bot de agendamento barbearia — Supabase/Postgres
-- Cole no SQL Editor do Supabase. Idempotente o suficiente para teste.
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create table if not exists public.barbearias (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  dono_nome text,
  slug text unique not null,
  whatsapp_phone_number_id text unique,
  timezone text not null default 'America/Fortaleza',
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.barbeiros (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  nome text not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  unique (barbearia_id, nome)
);

create table if not exists public.servicos (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  nome text not null,
  preco_centavos integer not null check (preco_centavos >= 0),
  duracao_min integer not null default 40 check (duracao_min between 5 and 480),
  ativo boolean not null default true,
  unique (barbearia_id, nome)
);

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  nome text,
  whatsapp text not null, -- E.164 sem '+', ex.: 5588999999999
  criado_em timestamptz not null default now(),
  unique (barbearia_id, whatsapp)
);

create table if not exists public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  barbeiro_id uuid not null references public.barbeiros(id),
  servico_id uuid not null references public.servicos(id),
  cliente_id uuid not null references public.clientes(id),
  inicio timestamptz not null,
  fim timestamptz not null,
  status text not null default 'confirmado'
    check (status in ('pendente','confirmado','cancelado','atendido','faltou')),
  preco_centavos integer not null check (preco_centavos >= 0),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check (fim > inicio),
  -- Anti-conflito real: mesmo barbeiro nunca tem dois horários sobrepostos ativos.
  -- Barbearia com 1 barbeiro = agenda única. Vários = cada um com sua agenda.
  -- "Primeiro livre" é resolvido no servidor escolhendo barbeiro sem conflito.
  exclude using gist (
    barbeiro_id with =,
    tstzrange(inicio, fim, '[)') with &&
  ) where (status in ('pendente','confirmado'))
);

create table if not exists public.conversas (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  cliente_id uuid references public.clientes(id),
  whatsapp text not null,
  estado text not null default 'inicio',
  contexto jsonb not null default '{}'::jsonb,
  humano boolean not null default false,
  ultima_mensagem_em timestamptz not null default now(),
  unique (barbearia_id, whatsapp)
);

create table if not exists public.mensagens (
  id uuid primary key default gen_random_uuid(),
  conversa_id uuid not null references public.conversas(id) on delete cascade,
  direcao text not null check (direcao in ('entrada','saida')),
  texto text,
  whatsapp_message_id text unique,
  criado_em timestamptz not null default now()
);

-- Dono/equipe: usuários do Supabase Auth ligados a uma barbearia
create table if not exists public.equipe (
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  user_id uuid not null,
  papel text not null default 'dono' check (papel in ('dono','equipe')),
  primary key (barbearia_id, user_id)
);

create index if not exists idx_agendamentos_dia on public.agendamentos (barbearia_id, inicio);
create index if not exists idx_agendamentos_barbeiro on public.agendamentos (barbeiro_id, inicio);

-- RLS básica: anon não lê nada; dono autenticado só vê a própria barbearia.
-- O servidor webhook usa service_role (ignora RLS) e nunca expõe essa chave no navegador.
alter table public.barbearias enable row level security;
alter table public.barbeiros enable row level security;
alter table public.servicos enable row level security;
alter table public.clientes enable row level security;
alter table public.agendamentos enable row level security;
alter table public.conversas enable row level security;
alter table public.mensagens enable row level security;
alter table public.equipe enable row level security;

create or replace function public.eh_equipe(p_barbearia uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.equipe e where e.barbearia_id = p_barbearia and e.user_id = auth.uid());
$$;

do $$
declare t text;
begin
  foreach t in array array['barbeiros','servicos','clientes','agendamentos','conversas'] loop
    execute format('drop policy if exists equipe_le on public.%I', t);
    execute format('create policy equipe_le on public.%I for select to authenticated using (public.eh_equipe(barbearia_id))', t);
    execute format('drop policy if exists equipe_escreve on public.%I', t);
    execute format('create policy equipe_escreve on public.%I for update to authenticated using (public.eh_equipe(barbearia_id)) with check (public.eh_equipe(barbearia_id))', t);
  end loop;
end $$;

drop policy if exists equipe_ve_barbearia on public.barbearias;
create policy equipe_ve_barbearia on public.barbearias for select to authenticated using (public.eh_equipe(id));
drop policy if exists ve_propria_equipe on public.equipe;
create policy ve_propria_equipe on public.equipe for select to authenticated using (user_id = auth.uid());
-- mensagens: só servidor (service_role). Sem policy para authenticated/anon = sem acesso direto.

-- Seed de teste (troque nomes/preços). Rode uma vez.
insert into public.barbearias (nome, slug) values ('Barbearia Exemplo','exemplo')
on conflict (slug) do nothing;
insert into public.barbeiros (barbearia_id, nome)
select id, 'Barbeiro 1' from public.barbearias where slug='exemplo'
on conflict (barbearia_id, nome) do nothing;
insert into public.servicos (barbearia_id, nome, preco_centavos, duracao_min)
select id, s.nome, s.preco, s.dur from public.barbearias b
cross join (values ('Corte',3500,40),('Barba',2500,30),('Corte + barba',5500,60)) as s(nome,preco,dur)
where b.slug='exemplo'
on conflict (barbearia_id, nome) do nothing;
