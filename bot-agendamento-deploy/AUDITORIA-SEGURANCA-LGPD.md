# Auditoria Marca Aí — checklist de 40 requisitos (segurança/LGPD)

Data: 28/12/2026. Base: reel "40 Requisitos para seu App feito com IA não ser processado".
Legenda: ✅ tem · 🟡 parcial · ❌ falta · ➖ não se aplica hoje.
Isto é auditoria técnica interna, não parecer jurídico.

| # | Requisito | Estado | Evidência / o que falta |
|---|---|---|---|
| 1 | Autenticação segura | 🟡 | Senha do dono com comparação em tempo constante, trava após 5 falhas/15min e suporte a hash SHA-256 no servidor (`DONO_ACCESS_TOKEN_HASH`). Falta: usuário individual por dono e MFA quando houver vários clientes. |
| 2 | Controle de acesso | 🟡 | Painel só com senha, consultas escopadas ao negócio, RLS no Supabase. Falta: papéis separados (dono/equipe) em uso real. |
| 3 | Criptografia de dados | 🟡 | HTTPS em trânsito; banco gerenciado com criptografia do provedor (confirmar no plano). Sem criptografia própria de campos — aceitável pro dado atual (nome/telefone). |
| 4 | HTTPS/TLS | ✅ | Render serve HTTPS; HSTS ligado quando atrás de proxy HTTPS. |
| 5 | Hashing de senhas | 🟡 | Senha não fica no banco; servidor aceita só o hash via env. Ação: trocar `DONO_ACCESS_TOKEN` por `DONO_ACCESS_TOKEN_HASH` no Render. |
| 6 | SQL injection | ✅ | Sem SQL concatenado no app; consultas via PostgREST com parâmetros codificados. |
| 7 | XSS/CSRF | 🟡 | Escape de HTML nas telas, CSP, X-Frame-Options, sem cookie de sessão (token em header). Residual: `unsafe-inline` no CSP por causa dos scripts embutidos. |
| 8 | Rate limiting | ✅ | Baldes por rota/IP: agendar 10/min, excluir 5/min, dono 60/min + trava de senha, webhook 120/min. |
| 9 | Proteção de APIs | ✅ | Validação de entrada, limite de body, CORS restrito no painel, erros sem detalhe interno, webhook com assinatura HMAC e limite de tamanho. |
| 10 | Auditoria de dependências | ✅ | Zero dependências npm — nada pra auditar. Manter assim ou rodar `npm audit` ao adicionar pacote. |
| 11 | Política de privacidade | ✅ | `/privacidade` publicada e linkada no agendamento. Falta por cliente: identificação do controlador (item 26). |
| 12 | Bases legais | ✅ | Documentadas na política (execução do serviço, legítimo interesse, obrigação legal). |
| 13 | Minimização de dados | ✅ | Só nome, telefone, serviço e horário. Sem CPF, endereço ou cartão. |
| 14 | Finalidades documentadas | ✅ | Na política de privacidade. |
| 15 | Gestão de consentimento | ✅ | Aceite obrigatório antes de confirmar (versão registrada no pedido); aviso de automação no WhatsApp. |
| 16 | Política de cookies | ✅ | Sem cookie de rastreio/publicidade; armazenamento local só da senha do dono no aparelho, descrito na política. |
| 17 | Direitos dos titulares | 🟡 | Exclusão self-service pronta; acesso/correção ainda manuais pelo dono. Definir canal e prazo de resposta por cliente. |
| 18 | Exclusão de dados | ✅ | Cliente exclui com telefone + código do agendamento (anonimiza cadastro); dono exclui cliente inteiro via API autenticada. |
| 19 | Retenção de dados | 🟡 | Prazo descrito na política + script manual `backend/supabase/retencao.sql`. Falta rotina automática/agendada. |
| 20 | Contratos com operadores | ❌ | Registrar/aceitar termos e DPA de Supabase, Render e Meta; guardar comprovante por cliente. |
| 21 | Termos de uso | ✅ | `/termos` publicado e linkado. |
| 22 | Transparência de preços | 🟡 | Preço do serviço aparece antes de confirmar. Falta: preço do Marca Aí pro dono definido por escrito. |
| 23 | Cobranças transparentes | ➖ | Sistema não cobra ninguém hoje. Revisar ao ligar cobrança. |
| 24 | Cancelamento de assinaturas | ➖ | Sem assinatura hoje. Definir processo antes de vender mensalidade. |
| 25 | Política de reembolso | ❌ | Definir por escrito antes da primeira venda. |
| 26 | Identificação do fornecedor | ❌ | Nome/CNPJ ou CPF e contato de quem vende o Marca Aí + identificação de cada negócio cliente. |
| 27 | Publicidade transparente | ➖ | Sem publicidade dentro do app. |
| 28 | Depoimentos autênticos | ➖ | Nenhum depoimento publicado. Só usar real e autorizado. |
| 29 | Licenças de uso | 🟡 | Código próprio, zero dependências. Falta contrato/licença de uso pro cliente dono. |
| 30 | Transparência sobre IA | ✅ | Aviso "atendimento automatizado" na página e na primeira mensagem do WhatsApp, com saída pra humano. |
| 31 | Backups automatizados | ❌ | Verificar backup do Supabase no plano atual e rotina de exportação. Testar restauração. |
| 32 | Logs seguros | ✅ | Log só com evento + código, sem telefone, nome, mensagem ou token. |
| 33 | Monitoramento de ameaças | ❌ | Só `/health`. Ligar monitor gratuito (ex.: UptimeRobot) e alerta de erro. |
| 34 | Resposta a incidentes | 🟡 | Passo a passo em `OPERACAO-SEGURANCA.md`. Falta responsável nomeado por cliente. |
| 35 | Notificação de incidentes | 🟡 | Procedimento descrito; comunicação ANPD/afetados depende do caso e de orientação jurídica. |
| 36 | Testes de segurança | 🟡 | Testes automatizados cobrem auth, consentimento, exclusão, headers e CORS. Sem pentest externo. |
| 37 | Revisão de código | 🟡 | Esta auditoria + testes. Falta revisão periódica registrada. |
| 38 | Privilégios administrativos | 🟡 | Chave service_role só no servidor, nunca no navegador. Senha única compartilhada é o limite atual. |
| 39 | Gestão de vulnerabilidades | 🟡 | Zero dependências reduz superfície; falta rotina de atualizar Node e revisar esta lista. |
| 40 | Auditoria de conformidade | 🟡 | Este documento. Sem auditoria externa/jurídica. |

## Corrigido nesta rodada (grátis, no código)
- `/privacidade` e `/termos` + links no agendamento.
- Consentimento obrigatório pra agendar; aviso de automação.
- Exclusão de dados pelo cliente (telefone + código) e pelo dono (API autenticada).
- Rate limit por rota + trava de força bruta na senha do dono.
- Headers de segurança (CSP, anti-iframe, HSTS, Referrer/Permissions/COOP/CORP) e CORS do painel restrito.
- Logs sem dado sensível; webhook com limite de tamanho, assinatura em tempo constante e exigência de segredo quando o WhatsApp estiver ligado.
- Suporte a senha do dono só como hash no servidor.

## Falta que não é código (decisão/contrato do chefe)
1. Identificação do fornecedor e de cada negócio (item 26).
2. Preço, reembolso, cancelamento e contrato de uso pro dono (22, 24, 25, 29).
3. DPA/termos dos fornecedores guardados (20).
4. Backup verificado + restauração testada (31) e monitor de uptime (33).
5. Trocar a senha do dono por hash no Render (5) e, com vários clientes, login individual (1, 2, 38).
