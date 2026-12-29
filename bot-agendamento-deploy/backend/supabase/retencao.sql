-- Retenção de dados (LGPD) — rodar manualmente 1x/mês no SQL Editor.
-- Revise os prazos com o negócio antes. Faça backup antes de rodar.
-- 1) Conversas paradas há mais de 180 dias: apaga (mensagens caem em cascata).
delete from public.conversas where ultima_mensagem_em < now() - interval '180 days';
-- 2) Agendamentos cancelados/faltou há mais de 1 ano: apaga.
delete from public.agendamentos
where status in ('cancelado','faltou') and inicio < now() - interval '1 year';
-- 3) Clientes sem nenhum agendamento e cadastrados há mais de 2 anos: anonimiza.
update public.clientes c
set nome = 'Cliente excluído', whatsapp = 'excluido-' || c.id
where c.criado_em < now() - interval '2 years'
  and c.whatsapp not like 'excluido-%'
  and not exists (select 1 from public.agendamentos a where a.cliente_id = c.id);
