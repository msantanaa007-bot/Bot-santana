-- Marca Ai pronto pro dia a dia. Rodar uma vez no SQL Editor. Nao apaga nada.
alter table public.barbearias add column if not exists dono_token_hash text;
alter table public.barbearias add column if not exists horarios jsonb;
alter table public.barbearias add column if not exists dias_funcionamento jsonb;
-- Senha por negocio: guardar so o sha256 hex da senha (nunca a senha).
-- Exemplo (trocar slug e hash): update public.barbearias set dono_token_hash='<sha256>' where slug='<slug>';
-- Horarios/dias tambem editaveis no app, aba Acoes > Ajustes.
