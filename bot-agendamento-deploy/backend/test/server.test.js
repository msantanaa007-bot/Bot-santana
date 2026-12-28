import test from 'node:test';
import assert from 'node:assert';
import { parseHorario, sobrepoe } from '../src/server.js';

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
