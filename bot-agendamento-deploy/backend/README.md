# Backend real — automação de agendamento para qualquer serviço

Barbearia é só um modelo. Modelos prontos em `src/modelos.js`: **barbearia, salão,
clínica, estética e oficina** — cada um com rótulos (profissional/cliente ou
paciente) e serviços de exemplo com preço e duração. Serviço, preço e duração
reais são configuráveis por negócio na tabela `servicos`; profissionais na
tabela `barbeiros` (nome antigo mantido no banco para compatibilidade com o
Supabase/Render já no ar — a API e as telas falam **negócio/profissional** e
ainda devolvem os campos antigos `barbearia/barbeiros/barbeiro`).

- Tipo do negócio: coluna `tipo` (migração `supabase/migracao-generico.sql`) ou
  variável `NEGOCIO_TIPO`. Slug: `NEGOCIO_SLUG` (`BARBEARIA_SLUG` antigo aceito).
- Migração genérica (rodar uma vez no SQL Editor, idempotente): adiciona `tipo`,
  `forma_pagamento` (Caixa) e `marcado_acoes`/`observacao` (aba Ações). Sem ela o
  servidor segue no ar e avisa `migracao_pendente` ao salvar esses campos.
- App do dono (`/dono`, prévia clicável em `../previas/app-dono-previa.html` ou
  `/dono?demo=1`): **Principal** ganho previsto + clientes do dia com hora;
  **Agenda** semana por dia; **Ações** marcar quem não foi como esperado;
  **Caixa** Pix/Cartão/Dinheiro por cliente. Interface escura dourada, título
  serifado, botões com relevo, motion, tela comprida de celular.
- Endpoints novos: `GET /api/dono/semana`; `PATCH /api/dono/agendamentos/:id`
  aceita `status`, `forma_pagamento`, `marcado_acoes`, `observacao`.
  `/api/horarios` e `/api/agendar` aceitam `profissional_id` (e o antigo
  `barbeiro_id`).


## Link web (sem depender da Meta)
- `/agendar` — página pública mobile: serviço → barbeiro ou primeiro livre → dia → horário livre → nome/telefone → confirmação. Nenhuma chave no navegador.
- `/dono` — app do dono: compromissos do dia, faturamento previsto, atendido/faltou/cancelar. Entra com `DONO_ACCESS_TOKEN`; o servidor lê o Supabase com a secret.
- Endpoints: `GET /api/config`, `GET /api/horarios`, `POST /api/agendar`, `GET /api/dono/hoje`, `PATCH /api/dono/agendamentos/:id`. Validação, limite de requisições e anti-conflito no banco (corrida entre dois clientes vira erro 409 amigável).

## Deploy grátis no Render (passo mínimo)
1. Suba a pasta `bot-agendamento-barbearia` num repositório Git (o `render.yaml` já está pronto, plano free).
2. Render → New → Blueprint → conecte o repositório.
3. Preencha só: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (secret, só no Render) e `DONO_ACCESS_TOKEN` (senha inventada do dono). WhatsApp pode ficar vazio por enquanto.
4. Deploy → abra `https://SEU-APP.onrender.com/agendar` e `/dono`. Plano grátis dorme sem uso: primeiro acesso pode demorar ~1 min.
5. Teste: agende pelo link e confira caindo no `/dono`.

Nada criado, nada gasto, ninguém contatado.

## Peças
- `supabase/schema.sql` — tabelas `barbearias, barbeiros, servicos, clientes, agendamentos, conversas, mensagens, equipe`, anti-conflito por barbeiro (constraint no banco), RLS básica e seed de teste.
- `src/server.js` — webhook WhatsApp Business Platform oficial, sem dependências (Node 18+). Fluxo: serviço → barbeiro ou primeiro livre → horário → nome → confirmação. "humano" a qualquer momento, com resumo. Barbearia de 1 barbeiro pula a escolha; vários barbeiros têm agendas separadas e "primeiro livre" escolhe quem está livre.
- `public/dono.html` — app do dono lendo o banco: compromissos de hoje, faturamento previsto, atendido/faltou/cancelar. Login Supabase Auth + chave anon; RLS limita à própria barbearia.
- `.env.example` — variáveis sem segredo. `service_role`, token WhatsApp e app secret só no servidor, nunca no navegador.

## Custo zero para testar
1. Supabase plano grátis (limites já pesquisados: 2 projetos, 500 MB, pausa após 1 semana sem uso, sem backup automático).
2. Servidor do webhook em plano grátis ou local com túnel só para teste. Para cliente real, custo entra na mensalidade dele.
3. WhatsApp: número de teste da Meta para validar; produção exige número dedicado, verificação da empresa e templates aprovados para lembrete fora da janela de 24h. Mensagens oficiais podem custar por conversa — declarar no preço antes de vender. Nada de automação não oficial por QR/disparo em massa: risco de banimento.

## O que Melan precisa criar (contas no nome dele)
1. Conta Supabase → projeto grátis → SQL Editor → colar `supabase/schema.sql` → Run.
2. Supabase Auth → criar usuário do dono. Depois, no SQL Editor, ligar na equipe:
   `insert into public.equipe (barbearia_id, user_id) select b.id, u.id from public.barbearias b, auth.users u where b.slug='exemplo' and u.email='EMAIL_DO_DONO';`
3. Copiar de Project Settings → API: URL, anon key (app do dono) e service_role (só servidor).
4. Conta Meta for Developers → app → WhatsApp → número de teste. Copiar token, phone number ID e app secret. Inventar o verify token.
5. Subir `src/server.js` com as variáveis do `.env.example` preenchidas no servidor e apontar o webhook da Meta para `https://SEU-DOMINIO/webhook` com o mesmo verify token. Assinar o campo `messages`.
6. Abrir `public/dono.html`, colar URL + anon key, entrar com o dono e conferir o dia.

## Testar local (sem conta)
```bash
cd backend
npm test
node --check src/server.js
PORT=3000 WHATSAPP_VERIFY_TOKEN=teste npm start
curl "http://localhost:3000/webhook?hub.verify_token=teste&hub.challenge=123"
curl http://localhost:3000/health
```
Sem token WhatsApp, o servidor só imprime o que enviaria. Sem Supabase configurado, o fluxo de mensagem falha ao consultar o banco — esperado até o passo 1–3.

## Limites honestos
- Lembrete 1h antes ainda não é job agendado: precisa cron/worker lendo `agendamentos` e template aprovado fora da janela de 24h.
- Remarcar pelo WhatsApp ainda cai para humano; cancelar/remarcar pelo app do dono já existe (cancelar).
- Horários fixos em `HORARIOS` no servidor; expediente/folga por barbeiro é próximo passo.
- Um slug de barbearia por servidor (`BARBEARIA_SLUG`); multi-barbearia pelo `phone_number_id` é evolução natural da tabela.
