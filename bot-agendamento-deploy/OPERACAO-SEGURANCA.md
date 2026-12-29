# Operação de segurança — Marca Aí

## Rotina mensal (15 min)
- [ ] Exportar backup do banco (Supabase) e guardar fora do Supabase.
- [ ] Rodar `backend/supabase/retencao.sql` revisando os prazos antes.
- [ ] Conferir monitor de uptime e logs de erro (só evento/código).
- [ ] Revisar quem tem a senha do dono; trocar se alguém saiu.
- [ ] `npm audit` se alguma dependência entrar (hoje: zero).

## Pedido de direito do titular (LGPD)
1. Cliente pede acesso/correção/exclusão ao negócio (canal divulgado por ele).
2. Exclusão: cliente usa telefone + código na página, ou o dono executa
   `DELETE /api/dono/clientes/:id` com a senha do dono.
3. Responder em até 15 dias, registrando data do pedido e da resposta.

## Incidente (vazamento, invasão, senha exposta)
1. Trocar na hora: senha do dono, chave do Supabase e tokens do WhatsApp.
2. Tirar o serviço do ar se o vazamento estiver ativo (suspender no Render).
3. Anotar: quando descobriu, o que vazou, quantas pessoas, o que foi feito.
4. Avisar o negócio cliente e avaliar comunicação à ANPD e aos afetados
   (LGPD art. 48) com orientação jurídica quando houver risco relevante.
5. Só voltar ao ar depois de fechar a brecha e registrar a causa.

## Antes de vender pra um negócio novo
- [ ] Identificação do negócio (nome, CNPJ/CPF, contato) na divulgação do link.
- [ ] Preço, reembolso, cancelamento e licença de uso por escrito.
- [ ] Senha do dono única daquele negócio (ideal: só o hash no servidor).
- [ ] Backup e monitor ligados; teste de agendamento + exclusão feito.
