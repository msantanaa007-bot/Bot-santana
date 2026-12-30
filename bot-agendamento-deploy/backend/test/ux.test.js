import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const agendar = readFileSync(new URL('../public/agendar.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../public/app.html', import.meta.url), 'utf8');

test('UX velocidade no agendamento', () => {
  assert.match(agendar, /mascaraTelefone/);            // máscara (88) 99999-9999 ao digitar
  assert.match(agendar, /inputMode:'tel'/);            // teclado de telefone
  assert.match(agendar, /telefoneValido/);             // validação ao digitar, Enviar trava
  assert.match(agendar, /horaValida\(sel\.data/);      // hora passada barrada antes de confirmar
  assert.match(agendar, /className='skel'/);           // skeleton no lugar de tela parada
  assert.match(agendar, /pointerdown.*tocado/s);       // botão reage no toque, não no clique
  assert.match(agendar, /Primeiro livre',padrao:true/); // padrão recomendado primeiro
  assert.match(agendar, /Ver mais \(/);                 // opções aos poucos
  assert.match(agendar, /LIMITE_OPCOES=8/);
});

test('UX velocidade no app do dono', () => {
  assert.match(app, /class="skel"/);                   // skeleton carregando agenda
  assert.match(app, /pointerdown.*tocado/s);           // reação instantânea
  assert.match(app, /b\.disabled=true/);               // trava clique duplo na ação
  assert.match(app, /function aosPoucos/);             // listas longas aos poucos
  assert.match(app, /Ver mais \(/);
});
