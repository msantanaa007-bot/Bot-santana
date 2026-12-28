import test from 'node:test';
import assert from 'node:assert';
import { parseHorario, sobrepoe, segundaDaSemana } from '../src/server.js';
import { MODELOS, modelo } from '../src/modelos.js';

test('parseHorario amanhã', () => {
  const base = new Date(2026, 11, 27, 12, 0);
  const d = parseHorario('amanhã 10:20', base);
  assert.equal(d.getDate(), 28); assert.equal(d.getHours(), 10); assert.equal(d.getMinutes(), 20);
});
test('parseHorario sem hora retorna null', () => assert.equal(parseHorario('oi'), null));
test('sobrepoe detecta conflito e encostado não conflita', () => {
  const a=new Date('2026-12-28T09:00:00'), b=new Date('2026-12-28T09:40:00');
  assert.equal(sobrepoe(a,b,new Date('2026-12-28T09:20:00'),new Date('2026-12-28T10:00:00')), true);
  assert.equal(sobrepoe(a,b,b,new Date('2026-12-28T10:20:00')), false);
});

test('modelos de qualquer serviço', () => {
  assert.deepEqual(Object.keys(MODELOS), ['barbearia', 'salao', 'estetica', 'clinica', 'oficina', 'outro']);
  for (const m of Object.values(MODELOS)) {
    assert.ok(m.profissional && m.cliente);
    assert.ok(m.servicos.length >= 6 && m.item && m.detalhe); assert.equal(new Set(m.servicos.map(x=>x.nome)).size, m.servicos.length);
    for (const s of m.servicos) assert.ok(s.nome && s.categoria && s.preco_centavos >= 0 && s.duracao_min >= 5);
  }
  assert.equal(modelo('clinica').cliente, 'Paciente');
  assert.equal(modelo('desconhecido').profissional, 'Profissional');
});
test('segundaDaSemana', () => {
  assert.equal(segundaDaSemana('2026-12-28'), '2026-12-28'); // segunda
  assert.equal(segundaDaSemana('2027-01-03'), '2026-12-28'); // domingo
});

test('tema real por ramo, sem emoji, com campos e linguagem próprios', () => {
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const m of Object.values(MODELOS)) {
    assert.ok(m.sigla && m.icone_svg && m.cores.destaque && m.campos.length && m.linguagem.chegou);
    assert.ok(!emoji.test(JSON.stringify(m)), m.tipo + ' sem emoji');
  }
  assert.equal(modelo('oficina').linguagem.chegou, 'Carro chegou');
  assert.ok(modelo('oficina').campos.some(c => c.chave === 'placa'));
  assert.ok(modelo('clinica').campos.some(c => c.chave === 'convenio'));
  assert.notEqual(modelo('clinica').cores.destaque, modelo('oficina').cores.destaque);
});

test('clínica: especialidade com interface, menu, campos e serviços próprios', async () => {
  const { ESPECIALIDADES_CLINICA, especialidadeClinica } = await import('../src/modelos.js');
  assert.equal(ESPECIALIDADES_CLINICA.length, 16);
  assert.equal(new Set(ESPECIALIDADES_CLINICA.map(e => e.slug)).size, 16);
  for (const e of ESPECIALIDADES_CLINICA) {
    assert.ok(e.sigla && e.cor && e.icone_svg && e.menu.length === 4 && e.campos.length >= 2 && e.servicos.length >= 5, e.slug);
    assert.ok(e.linguagem.atendido);
  }
  assert.ok(especialidadeClinica('ortopedia').servicos.some(s => s.nome.includes('joelho')));
  assert.ok(especialidadeClinica('odontologia').campos.some(c => c.chave === 'dente'));
  assert.notDeepEqual(especialidadeClinica('fisioterapia').menu, especialidadeClinica('cardiologia').menu);
  assert.equal(modelo('clinica').especialidades.length, 16);
});
