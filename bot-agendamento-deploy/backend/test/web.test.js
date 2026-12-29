import test from 'node:test';
import assert from 'node:assert';
import http from 'node:http';

// Mock do Supabase REST com os dados da Barbearia Exemplo (sem segredo real).
const tabelas = {
  barbearias: [{ id: 'b1', nome: 'Barbearia Exemplo', slug: 'exemplo', tipo: 'barbearia', timezone: 'America/Fortaleza', ativa: true }],
  barbeiros: [
    { id: 'bb1', barbearia_id: 'b1', nome: 'Barbeiro 1', ativo: true, criado_em: '2026-01-01' },
    { id: 'bb2', barbearia_id: 'b1', nome: 'Barbeiro 2', ativo: true, criado_em: '2026-01-02' }],
  servicos: [
    { id: 's1', barbearia_id: 'b1', nome: 'Corte', preco_centavos: 3500, duracao_min: 40, ativo: true },
    { id: 's2', barbearia_id: 'b1', nome: 'Barba', preco_centavos: 2500, duracao_min: 30, ativo: true }],
  clientes: [], agendamentos: [], conversas: [], mensagens: [], equipe: []
};
let seq = 0;
function filtra(rows, params) {
  return rows.filter(r => [...params].every(([k, v]) => {
    if (['select', 'order', 'limit'].includes(k)) return true;
    const [op, ...resto] = v.split('.'); const val = resto.join('.');
    if (op === 'eq') return String(r[k]) === val;
    if (op === 'in') return val.replace(/[()]/g, '').split(',').includes(String(r[k]));
    if (op === 'lt') return r[k] < val;
    if (op === 'gt') return r[k] > val;
    if (op === 'gte') return r[k] >= val;
    return true;
  }));
}
const mock = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const tabela = url.pathname.replace('/rest/v1/', '');
  let raw = ''; req.on('data', c => raw += c); req.on('end', () => {
    const body = raw ? JSON.parse(raw) : {};
    const send = (status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
    if (req.headers.apikey !== 'secret-de-teste') return send(401, { message: 'sem chave' });
    if (req.method === 'GET') return send(200, filtra(tabelas[tabela] || [], url.searchParams));
    if (req.method === 'POST') {
      if (tabela === 'agendamentos') {
        const conflito = tabelas.agendamentos.some(a => a.barbeiro_id === body.barbeiro_id &&
          ['pendente', 'confirmado'].includes(a.status) && a.inicio < body.fim && body.inicio < a.fim);
        if (conflito) return send(400, { code: '23P01', message: 'exclusion constraint agendamentos_barbeiro_id_tstzrange_excl' });
      }
      const row = { id: 'id-teste-' + (++seq), criado_em: new Date().toISOString(), ...body };
      tabelas[tabela].push(row); return send(201, [row]);
    }
    if (req.method === 'PATCH') {
      const rows = filtra(tabelas[tabela] || [], url.searchParams);
      rows.forEach(r => Object.assign(r, body)); return send(200, rows);
    }
    if (req.method === 'DELETE') {
      const rows = filtra(tabelas[tabela] || [], url.searchParams);
      tabelas[tabela] = (tabelas[tabela] || []).filter(r => !rows.includes(r));
      return send(200, rows);
    }
    send(404, {});
  });
});
await new Promise(r => mock.listen(0, r));
process.env.SUPABASE_URL = `http://127.0.0.1:${mock.address().port}`;
process.env.SUPABASE_SERVICE_ROLE_KEY = 'secret-de-teste';
process.env.DONO_ACCESS_TOKEN = 'senha-dono-teste';
const { criarServidor } = await import('../src/server.js');
const app = criarServidor();
await new Promise(r => app.listen(0, r));
const base = `http://127.0.0.1:${app.address().port}`;
const amanha = new Date(Date.now() + 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' });
const post = (path, body, headers = {}) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('página pública e config sem segredo', async () => {
  const html = await (await fetch(base + '/agendar')).text();
  assert.match(html, /Agendar/); assert.doesNotMatch(html, /secret-de-teste|service_role/i);
  const cfg = await (await fetch(base + '/api/config')).json();
  assert.equal(cfg.negocio, 'Barbearia Exemplo');
  assert.equal(cfg.barbearia, 'Barbearia Exemplo'); // campo antigo mantido
  assert.equal(cfg.tipo, 'barbearia');
  assert.equal(cfg.rotulos.profissional, 'Barbeiro');
  assert.deepEqual(cfg.modelos_disponiveis.map(m => m.tipo),
    ['barbearia', 'salao', 'estetica', 'clinica', 'oficina', 'outro']);
  assert.equal(cfg.servicos.length, 2);
  assert.equal(cfg.profissionais.length, 2); assert.equal(cfg.barbeiros.length, 2);
});

test('agenda, primeiro livre pula ocupado, conflito total dá 409', async () => {
  const dados = { servico_id: 's1', data: amanha, hora: '09:00', nome: 'Cliente Teste', telefone: '88 99999-0001', consentimento: true };
  let r = await post('/api/agendar', { ...dados, profissional_id: 'bb1' });
  assert.equal(r.status, 201);
  const ag1 = (await r.json()).agendamento;
  assert.equal(ag1.profissional, 'Barbeiro 1'); assert.equal(ag1.barbeiro, 'Barbeiro 1');

  // mesmo barbeiro/horário: conflito
  r = await post('/api/agendar', { ...dados, barbeiro_id: 'bb1', telefone: '88 99999-0002' });
  assert.equal(r.status, 409);

  // primeiro livre cai no Barbeiro 2
  r = await post('/api/agendar', { ...dados, profissional_id: 'primeiro', telefone: '88 99999-0003' });
  assert.equal(r.status, 201);
  assert.equal((await r.json()).agendamento.profissional, 'Barbeiro 2');

  // agora os dois ocupados às 09:00
  const h = await (await fetch(`${base}/api/horarios?servico_id=s1&profissional_id=primeiro&data=${amanha}`)).json();
  assert.equal(h.horarios.find(x => x.hora === '09:00').livre, false);
  assert.equal(h.horarios.find(x => x.hora === '09:40').livre, true);
  r = await post('/api/agendar', { ...dados, barbeiro_id: 'primeiro', telefone: '88 99999-0004' });
  assert.equal(r.status, 409);
});

test('validação e app do dono protegido', async () => {
  let r = await post('/api/agendar', { servico_id: 's1', barbeiro_id: 'primeiro', data: amanha, hora: '10:20', nome: 'X', telefone: '123' });
  assert.equal(r.status, 400);
  r = await fetch(`${base}/api/dono/hoje?data=${amanha}`);
  assert.equal(r.status, 401);
  const j = await (await fetch(`${base}/api/dono/hoje?data=${amanha}`, { headers: { 'x-dono-token': 'senha-dono-teste' } })).json();
  assert.equal(j.agendamentos.length, 2);
  assert.equal(j.agendamentos[0].cliente, 'Cliente Teste');
  assert.equal(j.negocio, 'Barbearia Exemplo');
  assert.equal(j.agendamentos[0].profissional, 'Barbeiro 1');
  const sem = await (await fetch(`${base}/api/dono/semana?data=${amanha}`, { headers: { 'x-dono-token': 'senha-dono-teste' } })).json();
  assert.equal(sem.dias.length, 7);
  assert.equal(sem.dias.reduce((n, d) => n + d.agendamentos.length, 0), 2);
  const id = j.agendamentos[0].id;
  // Caixa (forma de pagamento) + Ações (marcar quem não foi como esperado)
  r = await fetch(`${base}/api/dono/agendamentos/${id}`, { method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-dono-token': 'senha-dono-teste' },
    body: JSON.stringify({ status: 'atendido', forma_pagamento: 'pix', marcado_acoes: true }) });
  assert.equal(r.status, 200);
  r = await fetch(`${base}/api/dono/agendamentos/${id}`, { method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-dono-token': 'senha-dono-teste' },
    body: JSON.stringify({ forma_pagamento: 'cheque' }) });
  assert.equal(r.status, 400);
  r = await fetch(`${base}/api/dono/agendamentos/${id}`, { method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-dono-token': 'senha-dono-teste' }, body: JSON.stringify({ status: 'cancelado' }) });
  assert.equal(r.status, 200);
});

test('segurança/LGPD: headers, privacidade, consentimento e exclusão', async () => {
  const r = await fetch(base + '/privacidade');
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Política de Privacidade/);
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.match(r.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
  assert.equal((await fetch(base + '/termos')).status, 200);
  // sem consentimento não agenda
  let x = await post('/api/agendar', { servico_id: 's1', profissional_id: 'primeiro', data: amanha, hora: '11:00', nome: 'Sem Aceite', telefone: '88 99999-0010' });
  assert.equal(x.status, 400);
  // agenda e exclui com telefone + código
  x = await post('/api/agendar', { servico_id: 's1', profissional_id: 'primeiro', data: amanha, hora: '11:00', nome: 'Para Excluir', telefone: '88 99999-0011', consentimento: true });
  assert.equal(x.status, 201);
  const ag = (await x.json()).agendamento;
  x = await post('/api/privacidade/excluir', { telefone: '88 99999-9999', agendamento_id: ag.id });
  assert.equal(x.status, 404); // telefone errado não exclui
  x = await post('/api/privacidade/excluir', { telefone: '88 99999-0011', agendamento_id: ag.id });
  assert.equal(x.status, 200);
  const j = await x.json();
  assert.equal(j.agendamento_excluido, true); assert.equal(j.cadastro_anonimizado, true);
  // CORS do painel não abre pra qualquer origem
  const cors = await fetch(base + '/api/dono/hoje', { headers: { Origin: 'https://site-malicioso.example', 'x-dono-token': 'senha-dono-teste' } });
  assert.equal(cors.headers.get('access-control-allow-origin'), null);
});

test.after(() => { app.close(); mock.close(); });
