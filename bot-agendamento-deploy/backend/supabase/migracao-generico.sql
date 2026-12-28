-- Migração genérica: automação para qualquer serviço com agendamento.
-- Rodar uma vez no SQL Editor do Supabase. Idempotente, não apaga nada e
-- mantém os nomes antigos das tabelas (compatibilidade com o que já está no ar).
-- Sem rodar isto, o servidor continua funcionando: só forma de pagamento e
-- marcação da aba Ações ficam pendentes (ele avisa migracao_pendente).

-- Tipo do negócio: barbearia | salao | clinica | estetica | oficina | generico
alter table public.barbearias add column if not exists tipo text not null default 'barbearia';

-- Caixa: como o cliente pagou (pix | cartao | dinheiro)
alter table public.agendamentos add column if not exists forma_pagamento text
  check (forma_pagamento in ('pix','cartao','dinheiro'));

-- Aba Ações: dono marca quem não foi como esperado e deixa marcado
alter table public.agendamentos add column if not exists marcado_acoes boolean not null default false;
alter table public.agendamentos add column if not exists observacao text;

-- Exemplo: trocar o modelo do negócio de teste (descomente e ajuste)
-- update public.barbearias set tipo = 'salao' where slug = 'exemplo';

-- Nome do dono do negócio (exibido no app ao lado do nome do negócio)
alter table public.barbearias add column if not exists dono_nome text;
-- Exemplo: update public.barbearias set dono_nome = 'Seu Nome' where slug = 'exemplo';
