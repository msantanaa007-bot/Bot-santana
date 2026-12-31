import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
process.env.NEGOCIO_SLUG='exemplo';
const {horariosDe,diaAberto,slugValido,slotISO}=await import('../src/server.js');
test('horarios/dias configuraveis e domingo fechado padrao',()=>{
 assert.deepEqual(horariosDe({horarios:['08:00']}),['08:00']);
 assert.equal(diaAberto({},'2027-01-03'),false); // domingo
 assert.equal(diaAberto({dias_funcionamento:[0]},'2027-01-03'),true);
 assert.equal(slugValido('barbearia-do-ze'),true);assert.equal(slugValido('A B'),false);
 assert.ok(slotISO('2027-01-04','08:00',['08:00']));assert.equal(slotISO('2027-01-04','09:00',['08:00']),null);});
test('interface sem nomes de teste e com ajustes/cancelar/lembrete',()=>{
 const app=fs.readFileSync(new URL('../public/app.html',import.meta.url),'utf8');
 const ag=fs.readFileSync(new URL('../public/agendar.html',import.meta.url),'utf8');
 for(const nome of ['João','Studio Carla','Cicrano','Fulano','Dono Exemplo'])assert.ok(!app.includes(nome),nome);
 assert.ok(app.includes('Ajustes do negócio')&&app.includes('Lembrar no WhatsApp')&&app.includes('Baixar backup'));
 assert.ok(ag.includes('Cancelar um horário')&&ag.includes('consentimento:true')&&ag.includes('/privacidade'));});
