// Automação de agendamento para qualquer serviço (barbearia, salão, clínica,
// estética, oficina...): link web público + app do dono + webhook WhatsApp oficial.
// Compatibilidade: as tabelas/colunas do banco mantêm os nomes antigos
// (barbearias/barbeiros/barbearia_id/barbeiro_id) para não quebrar o Supabase
// nem o Render já no ar. A API fala negócio/profissional e ainda devolve os
// campos antigos (barbearia/barbeiros/barbeiro) para clientes já publicados.
// Sem dependências: Node 18+. A secret/service_role do Supabase vive SÓ aqui (servidor).
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELOS, modelo } from './modelos.js';

const env = process.env;
const PORT = env.PORT || 3000;
const SUPABASE_URL = (env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY; // secret: só servidor, nunca navegador
const DONO_TOKEN = env.DONO_ACCESS_TOKEN || '';    // senha do app do dono, só servidor
const DONO_TOKEN_HASH = (env.DONO_ACCESS_TOKEN_HASH || '').toLowerCase(); // preferido: sha256 hex da senha
const CORS_ORIGINS = (env.CORS_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean);
const WA_TOKEN = env.WHATSAPP_TOKEN;
const WA_PHONE_ID = env.WHATSAPP_PHONE_NUMBER_ID;
const VERIFY_TOKEN = env.WHATSAPP_VERIFY_TOKEN;
const APP_SECRET = env.WHATSAPP_APP_SECRET || '';
const NEGOCIO_SLUG = env.NEGOCIO_SLUG || env.BARBEARIA_SLUG || ''; // sem slug fixo: link ?n=slug ou env
const NEGOCIO_TIPO = env.NEGOCIO_TIPO || 'barbearia';
const DONO_NOME = env.DONO_NOME || ''; // nome do dono; coluna dono_nome no banco vence // modelo inicial; coluna tipo no banco vence quando existir
const HORARIOS_PADRAO = ['09:00','09:40','10:20','11:00','14:00','14:40','15:20','16:00','16:40','17:20'];
const DIAS_PADRAO = [1,2,3,4,5,6]; // seg-sab; domingo fechado por padrao
const horaOk=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(x||''));
const minDe=h=>{const[a,b]=String(h).split(':').map(Number);return a*60+b};
const horaDeMin=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
// Abertura/fechamento por dia da semana, guardado na coluna horarios (jsonb):
// {passo_min, semana:[{dia,fechado,abre,fecha,pausa_de,pausa_ate}]}.
// Formato antigo (lista de horarios) continua valendo e vira semana derivada.
export function funcionamentoDe(b){
  const h=b?.horarios;
  if(h&&!Array.isArray(h)&&Array.isArray(h.semana)){
    const passo=[15,20,30,40,45,60].includes(+h.passo_min)?+h.passo_min:40;
    const semana=[0,1,2,3,4,5,6].map(dia=>{
      const e=h.semana.find(x=>+x?.dia===dia)||{};
      const abre=horaOk(e.abre)?e.abre:'09:00', fecha=horaOk(e.fecha)?e.fecha:'18:00';
      const pausa=(horaOk(e.pausa_de)&&horaOk(e.pausa_ate)&&minDe(abre)<minDe(e.pausa_de)&&minDe(e.pausa_de)<minDe(e.pausa_ate)&&minDe(e.pausa_ate)<minDe(fecha))
        ?{pausa_de:e.pausa_de,pausa_ate:e.pausa_ate}:{pausa_de:null,pausa_ate:null};
      return {dia,fechado:!!e.fechado||minDe(fecha)<=minDe(abre),abre,fecha,...pausa};});
    return {passo_min:passo,semana};}
  const slots=Array.isArray(h)&&h.length&&h.every(horaOk)?[...h].sort():HORARIOS_PADRAO;
  const passo=slots.length>1?Math.max(10,minDe(slots[1])-minDe(slots[0])):40;
  let pausa_de=null,pausa_ate=null;
  for(let i=1;i<slots.length;i++)if(minDe(slots[i])-minDe(slots[i-1])>passo){pausa_de=horaDeMin(minDe(slots[i-1])+passo);pausa_ate=slots[i];break}
  const dias=Array.isArray(b?.dias_funcionamento)&&b.dias_funcionamento.length?b.dias_funcionamento:DIAS_PADRAO;
  return {passo_min:passo,semana:[0,1,2,3,4,5,6].map(dia=>({dia,fechado:!dias.includes(dia),
    abre:slots[0],fecha:horaDeMin(Math.min(1439,minDe(slots[slots.length-1])+passo)),pausa_de,pausa_ate}))};}
export function horariosDoDia(b,data){
  const dow=new Date(data+'T12:00:00-03:00').getUTCDay();
  const f=funcionamentoDe(b),e=f.semana[dow];
  if(!e||e.fechado)return[];
  const trechos=e.pausa_de?[[e.abre,e.pausa_de],[e.pausa_ate,e.fecha]]:[[e.abre,e.fecha]];
  const out=[];
  for(const[ini,fim]of trechos)for(let m=minDe(ini);m<minDe(fim)&&out.length<64;m+=f.passo_min)out.push(horaDeMin(m));
  return out;}
export function horariosDe(b){
  const h=b?.horarios;
  if(Array.isArray(h)&&h.length&&h.every(horaOk))return h;
  const uniao=new Set();
  for(let d=0;d<7;d++){const data='2027-01-0'+(3+d);horariosDoDia(b,data).forEach(x=>uniao.add(x))} // 2027-01-03 = domingo
  return [...uniao].sort();}
export function diasDe(b){return funcionamentoDe(b).semana.filter(e=>!e.fechado).map(e=>e.dia)}
export function diaAberto(b,data){const dow=new Date(data+'T12:00:00-03:00').getUTCDay();return !funcionamentoDe(b).semana[dow].fechado}
// Atendimento inteiro dentro do expediente: nao atravessa pausa nem fechamento.
export function dentroFuncionamento(b,data,inicio,fim){
  const dow=new Date(data+'T12:00:00-03:00').getUTCDay();
  const e=funcionamentoDe(b).semana[dow];
  if(!e||e.fechado)return false;
  const em=h=>new Date(`${data}T${h}:00-03:00`).getTime();
  const trechos=e.pausa_de?[[e.abre,e.pausa_de],[e.pausa_ate,e.fecha]]:[[e.abre,e.fecha]];
  return trechos.some(([a,f])=>inicio.getTime()>=em(a)&&fim.getTime()<=em(f));}
export function validarFuncionamento(body){
  const erro=m=>Object.assign(new Error(m),{status:400});
  if(!body||!Array.isArray(body.semana)||body.semana.length!==7)throw erro('Horários da loja inválidos');
  const passo=[15,20,30,40,45,60].includes(+body.passo_min)?+body.passo_min:40;
  const vistos=new Set();
  const semana=body.semana.map(e=>{
    const dia=+e?.dia;
    if(!(dia>=0&&dia<=6)||vistos.has(dia))throw erro('Horários da loja inválidos');
    vistos.add(dia);
    if(e.fechado)return {dia,fechado:true,abre:horaOk(e.abre)?e.abre:'09:00',fecha:horaOk(e.fecha)?e.fecha:'18:00',pausa_de:null,pausa_ate:null};
    if(!horaOk(e.abre)||!horaOk(e.fecha)||minDe(e.fecha)<=minDe(e.abre))throw erro('A hora de fechar tem que ser depois da hora de abrir.');
    let pausa_de=null,pausa_ate=null;
    if(e.pausa_de||e.pausa_ate){
      if(!horaOk(e.pausa_de)||!horaOk(e.pausa_ate)||!(minDe(e.abre)<minDe(e.pausa_de)&&minDe(e.pausa_de)<minDe(e.pausa_ate)&&minDe(e.pausa_ate)<minDe(e.fecha)))
        throw erro('A pausa tem que ficar entre a abertura e o fechamento.');
      pausa_de=e.pausa_de;pausa_ate=e.pausa_ate;}
    return {dia,fechado:false,abre:e.abre,fecha:e.fecha,pausa_de,pausa_ate};})
    .sort((a,b)=>a.dia-b.dia);
  if(!semana.some(e=>!e.fechado))throw erro('Deixa pelo menos um dia aberto.');
  return {passo_min:passo,semana};}
let slugAtual=''; // definido por requisicao (?n=, header x-negocio ou corpo)
export function slugValido(x){return /^[a-z0-9][a-z0-9-]{1,40}$/.test(String(x||''))}
const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

async function db(pathname, opts = {}) {
  if (!SUPABASE_URL || !SERVICE_KEY) throw Object.assign(new Error('Supabase não configurado no servidor'), { status: 503 });
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${pathname}`, {
    ...opts,
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json', Prefer: 'return=representation', ...(opts.headers || {}) }
  });
  const t = await r.text();
  if (!r.ok) throw Object.assign(new Error(`Supabase ${r.status}`), { status: r.status, body: t });
  return t ? JSON.parse(t) : null;
}
const q = (s) => encodeURIComponent(s);
const ehConflito = (e) => /23P01|excl|overlap/i.test(e?.body || '');

const negocioCache=new Map(); // 1,5s: o mesmo pedido (senha + acao) busca 1x so
function esquecerNegocio(){negocioCache.clear()}
async function negocio(slug) {
  const alvo = slugValido(slug) ? slug : (slugValido(slugAtual) ? slugAtual : NEGOCIO_SLUG);
  if (!alvo) throw Object.assign(new Error('Link sem negócio: usa ?n=slug-do-negocio'), { status: 400 });
  const guardado=negocioCache.get(alvo);
  if(guardado&&Date.now()-guardado.em<1500)return guardado.b;
  const [b] = await db(`barbearias?slug=eq.${q(alvo)}&ativa=eq.true&select=*`);
  if (!b) throw Object.assign(new Error('Negócio não encontrado'), { status: 404 });
  const cheio={ ...b, dono_nome: b.dono_nome || DONO_NOME, tipo: b.tipo || NEGOCIO_TIPO, modelo: modelo(b.tipo || NEGOCIO_TIPO) };
  negocioCache.set(alvo,{b:cheio,em:Date.now()});
  return cheio;
}
const barbearia = negocio; // nome antigo, uso interno legado
const rotulos = (b) => ({ profissional: b.modelo.profissional, profissionais: b.modelo.profissionais, cliente: b.modelo.cliente, item: b.modelo.item, detalhe: b.modelo.detalhe });
const temaDe = (b) => ({ tipo: b.modelo.tipo, rotulo: b.modelo.rotulo, forma: b.modelo.forma, sigla: b.modelo.sigla, icone_svg: b.modelo.icone_svg, cores: b.modelo.cores, padrao: b.modelo.padrao, campos: b.modelo.campos, linguagem: b.modelo.linguagem });
const servicosAtivos = (bid) => db(`servicos?barbearia_id=eq.${bid}&ativo=eq.true&select=id,nome,preco_centavos,duracao_min&order=preco_centavos`);
const profissionaisAtivos = (bid) => db(`barbeiros?barbearia_id=eq.${bid}&ativo=eq.true&select=id,nome&order=criado_em`);
const barbeirosAtivos = profissionaisAtivos;

// Fortaleza = UTC-3 fixo (sem horário de verão). Slot local -> instante ISO.
export function slotISO(data, hora, horarios) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '') || !(horarios||HORARIOS_PADRAO).includes(hora)) return null;
  const d = new Date(`${data}T${hora}:00-03:00`);
  return Number.isNaN(d) ? null : d;
}
export function normalizaTelefone(bruto) {
  let d = String(bruto || '').replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return /^55\d{10,11}$/.test(d) ? d : null;
}

async function ocupadosDoDia(bid, data) {
  const ini = new Date(`${data}T00:00:00-03:00`), fim = new Date(ini.getTime() + 86400000);
  // Sobreposição, não só início no dia: bloqueio de período/dia todo que
  // começou antes também fecha os horários de hoje.
  return db(`agendamentos?barbearia_id=eq.${bid}&status=in.(pendente,confirmado)&inicio=lt.${q(fim.toISOString())}&fim=gt.${q(ini.toISOString())}&select=barbeiro_id,inicio,fim`);
}
function livreEm(ocupados, barbeiroId, inicio, fim) {
  return !ocupados.some(a => a.barbeiro_id === barbeiroId && new Date(a.inicio) < fim && inicio < new Date(a.fim));
}

async function horariosLivres(b, servico, barbeiroId, data) {
  const [barbeiros, ocupados] = await Promise.all([barbeirosAtivos(b.id), ocupadosDoDia(b.id, data)]);
  const candidatos = barbeiroId && barbeiroId !== 'primeiro' ? barbeiros.filter(x => x.id === barbeiroId) : barbeiros;
  if (!candidatos.length) throw Object.assign(new Error('Profissional inválido'), { status: 400 });
  const agora = new Date();
  const slots=horariosDoDia(b,data);
  if(!slots.length) return horariosDe(b).map(hora=>({hora,livre:false,fechado:true}));
  return slots.map(hora => {
    const inicio = slotISO(data, hora, slots), fim = new Date(inicio.getTime() + servico.duracao_min * 60000);
    return { hora, livre: inicio > agora && dentroFuncionamento(b,data,inicio,fim) && candidatos.some(bb => livreEm(ocupados, bb.id, inicio, fim)) };
  });
}

async function agendarWeb(body) {
  if (body?.consentimento !== true) throw Object.assign(new Error('Aceite a Política de Privacidade e os Termos para agendar'), { status: 400 });
  const nome = String(body?.nome || '').trim().replace(/\s+/g, ' ');
  const telefone = normalizaTelefone(body?.telefone);
  if (nome.length < 2 || nome.length > 80 || /[<>]/.test(nome)) throw Object.assign(new Error('Nome inválido'), { status: 400 });
  if (!telefone) throw Object.assign(new Error('Telefone inválido: usa DDD + número'), { status: 400 });
  const b = await negocio(body?.negocio_slug);
  if (!diaAberto(b, body?.data)) throw Object.assign(new Error('Fechado nesse dia. Escolhe outro.'), { status: 400 });
  const inicio = slotISO(body?.data, body?.hora, horariosDoDia(b, body?.data));
  if (!inicio || inicio <= new Date()) throw Object.assign(new Error('Horário inválido ou já passou'), { status: 400 });
  if (inicio.getTime() - Date.now() > 30 * 86400000) throw Object.assign(new Error('Só agenda até 30 dias pra frente'), { status: 400 });
  const [servicos, barbeiros] = await Promise.all([servicosAtivos(b.id), barbeirosAtivos(b.id)]);
  const servico = servicos.find(s => s.id === body?.servico_id);
  if (!servico) throw Object.assign(new Error('Serviço inválido'), { status: 400 });
  const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);
  if (!dentroFuncionamento(b, body.data, inicio, fim)) throw Object.assign(new Error('Esse horário passa do fechamento. Escolhe outro.'), { status: 400 });
  let candidatos = barbeiros;
  const profissionalId = body?.profissional_id || body?.barbeiro_id;
  if (profissionalId && profissionalId !== 'primeiro') {
    candidatos = barbeiros.filter(x => x.id === profissionalId);
    if (!candidatos.length) throw Object.assign(new Error('Profissional inválido'), { status: 400 });
  }

  let [cliente] = await db(`clientes?barbearia_id=eq.${b.id}&whatsapp=eq.${telefone}&select=id`);
  if (!cliente) [cliente] = await db('clientes', { method: 'POST', body: JSON.stringify({ barbearia_id: b.id, nome, whatsapp: telefone }) });
  else await db(`clientes?id=eq.${cliente.id}`, { method: 'PATCH', body: JSON.stringify({ nome }) });

  // Tenta cada candidato; a constraint do banco barra corrida entre dois clientes.
  for (const bb of candidatos) {
    try {
      const [ag] = await db('agendamentos', { method: 'POST', body: JSON.stringify({
        barbearia_id: b.id, barbeiro_id: bb.id, servico_id: servico.id, cliente_id: cliente.id,
        inicio: inicio.toISOString(), fim: fim.toISOString(), status: 'confirmado', preco_centavos: servico.preco_centavos }) });
      return { id: ag.id, negocio: b.nome, barbearia: b.nome, servico: servico.nome,
        profissional: bb.nome, barbeiro: bb.nome,
        data: body.data, hora: body.hora, preco_centavos: servico.preco_centavos, nome, slug: b.slug,
        codigo: ag.id.slice(0,8) };
    } catch (e) { if (!ehConflito(e)) throw e; }
  }
  throw Object.assign(new Error('Esse horário acabou de lotar. Escolhe outro.'), { status: 409 });
}

async function donoPeriodo(data, dias) {
  const b = await negocio();
  const ini = new Date(`${data}T00:00:00-03:00`), fim = new Date(ini.getTime() + dias * 86400000);
  const [ags, clientes, profissionais, servicos] = await Promise.all([
    db(`agendamentos?barbearia_id=eq.${b.id}&inicio=lt.${q(fim.toISOString())}&fim=gt.${q(ini.toISOString())}&select=*&order=inicio`),
    db(`clientes?barbearia_id=eq.${b.id}&select=id,nome,whatsapp`),
    profissionaisAtivos(b.id), servicosAtivos(b.id)]);
  const nome = (lista, id) => lista.find(x => x.id === id);
  const agendamentos = ags.map(a => ({
    id: a.id, inicio: a.inicio, fim: a.fim, status: a.status, preco_centavos: a.preco_centavos,
    forma_pagamento: a.forma_pagamento || null,
    marcado_acoes: !!a.marcado_acoes, observacao: a.observacao || '',
    bloqueio: String(a.observacao || '').startsWith('Horário bloqueado pelo dono'),
    cliente: nome(clientes, a.cliente_id)?.nome || b.modelo.cliente, telefone: nome(clientes, a.cliente_id)?.whatsapp || '',
    profissional: nome(profissionais, a.barbeiro_id)?.nome || '',
    barbeiro: nome(profissionais, a.barbeiro_id)?.nome || '',
    servico: nome(servicos, a.servico_id)?.nome || '' }));
  return { negocio: b.nome, barbearia: b.nome, slug: b.slug, dono_nome: b.dono_nome, dono: { nome: b.dono_nome, negocio: b.nome }, tipo: b.tipo, rotulos: rotulos(b), tema: temaDe(b), data, agendamentos, servicos, profissionais, horarios: horariosDe(b), dias_funcionamento: diasDe(b), funcionamento: funcionamentoDe(b) };
}
const donoHoje = (data) => donoPeriodo(data, 1);
// Semana da Agenda: 7 dias a partir da segunda-feira da semana de `data`.
export function segundaDaSemana(data) {
  const d = new Date(`${data}T12:00:00-03:00`);
  const volta = (d.getUTCDay() + 6) % 7; // seg=0 ... dom=6 (meio-dia -03 = 15h UTC, mesmo dia)
  return new Date(d.getTime() - volta * 86400000).toISOString().slice(0, 10);
}
async function donoSemana(data) {
  const segunda = segundaDaSemana(data);
  const base = await donoPeriodo(segunda, 7);
  const dias = Array.from({ length: 7 }, (_, i) => {
    const dia = new Date(new Date(`${segunda}T12:00:00-03:00`).getTime() + i * 86400000)
      .toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' });
    return { data: dia, agendamentos: base.agendamentos.filter(a =>
      new Date(a.inicio).toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' }) === dia) };
  });
  return { ...base, semana_inicio: segunda, dias };
}

// ---------- WhatsApp (fluxo anterior, intacto) ----------
async function sendWhats(to, text) {
  if (!WA_TOKEN || !WA_PHONE_ID) { logSeguro('whatsapp_sem_token'); return; }
  const r = await fetch(`https://graph.facebook.com/v21.0/${WA_PHONE_ID}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${WA_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } })
  });
  if (!r.ok) { await r.text().catch(()=> ''); logSeguro('whatsapp_envio_falhou', r.status); }
}
export function parseHorario(texto, agora = new Date()) {
  const m = texto.toLowerCase().match(/(\d{1,2}):(\d{2})/); if (!m) return null;
  const d = new Date(agora);
  const iso = texto.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) d.setFullYear(+iso[1], +iso[2] - 1, +iso[3]);
  else if (/amanh/.test(texto)) d.setDate(d.getDate() + 1);
  d.setHours(+m[1], +m[2], 0, 0);
  return d;
}
export function sobrepoe(aIni, aFim, bIni, bFim) { return aIni < bFim && bIni < aFim; }
async function livre(barbeiroId, inicio, fim) {
  const rows = await db(`agendamentos?barbeiro_id=eq.${barbeiroId}&status=in.(pendente,confirmado)&inicio=lt.${q(fim.toISOString())}&fim=gt.${q(inicio.toISOString())}&select=id`);
  return rows.length === 0;
}
async function handleMessage(from, textoBruto) {
  const texto = (textoBruto || '').trim();
  const b = await barbearia();
  let [cliente] = await db(`clientes?barbearia_id=eq.${b.id}&whatsapp=eq.${q(from)}&select=*`);
  if (!cliente) [cliente] = await db('clientes', { method: 'POST', body: JSON.stringify({ barbearia_id: b.id, whatsapp: from }) });
  let [conv] = await db(`conversas?barbearia_id=eq.${b.id}&whatsapp=eq.${q(from)}&select=*`);
  if (!conv) [conv] = await db('conversas', { method: 'POST', body: JSON.stringify({ barbearia_id: b.id, cliente_id: cliente.id, whatsapp: from }) });
  const ctx = conv.contexto || {};
  const save = async (estado, contexto, humano = false) => db(`conversas?id=eq.${conv.id}`, {
    method: 'PATCH', body: JSON.stringify({ estado, contexto, humano, ultima_mensagem_em: new Date().toISOString() }) });
  const reply = async (t) => { await sendWhats(from, t); return t; };
  if (/humano|atendente|dono/i.test(texto)) { await save('humano', ctx, true); return reply(`Chamando o humano. Resumo: ${JSON.stringify(ctx)}. Ele te responde aqui.`); }
  if (/cancelar/i.test(texto) && conv.estado !== 'inicio') { await save('inicio', {}); return reply('Beleza, parei por aqui. Manda "agendar" quando quiser.'); }
  if (conv.estado === 'inicio' || /agendar|oi|olá|ola/i.test(texto)) {
    const servicos = await servicosAtivos(b.id);
    await save('servico', { servicos: servicos.map(s => s.id) });
    return reply('Oi! Sou o robô de agendamento (atendimento automatizado; manda "humano" pra falar com o negócio). Seus dados servem só pra marcar o horário — privacidade em /privacidade do link de agendamento. Qual serviço?\n' + servicos.map((s, i) => `${i + 1}. ${s.nome} — R$ ${(s.preco_centavos / 100).toFixed(2).replace('.', ',')}`).join('\n') + '\nOu manda "humano".');
  }
  if (conv.estado === 'servico') {
    const servicos = await servicosAtivos(b.id);
    const s = servicos[parseInt(texto, 10) - 1] || servicos.find(x => texto.toLowerCase().includes(x.nome.toLowerCase()));
    if (!s) return reply('Não achei esse serviço. Manda o número da lista.');
    const barbeiros = await barbeirosAtivos(b.id);
    if (barbeiros.length === 1) { await save('horario', { servico_id: s.id, barbeiro_id: barbeiros[0].id }); return reply(`Fechado: ${s.nome}. Qual dia e horário? Ex.: amanhã 10:20. Horários: ${horariosDe(b).join(', ')}`); }
    await save('barbeiro', { servico_id: s.id, barbeiros: barbeiros.map(x => x.id) });
    return reply('Com quem?\n0. Primeiro livre\n' + barbeiros.map((x, i) => `${i + 1}. ${x.nome}`).join('\n'));
  }
  if (conv.estado === 'barbeiro') {
    const barbeiros = await barbeirosAtivos(b.id);
    const n = parseInt(texto, 10);
    const escolhido = n === 0 ? null : barbeiros[n - 1];
    if (n !== 0 && !escolhido) return reply('Manda 0 para primeiro livre ou o número do profissional.');
    await save('horario', { ...ctx, barbeiro_id: escolhido?.id || null, primeiro_livre: n === 0 });
    return reply(`Qual dia e horário? Ex.: amanhã 10:20. Horários: ${horariosDe(b).join(', ')}`);
  }
  if (conv.estado === 'horario') {
    const inicio = parseHorario(texto);
    if (!inicio || inicio < new Date()) return reply('Não entendi ou já passou. Ex.: amanhã 10:20');
    const [s] = await db(`servicos?id=eq.${ctx.servico_id}&select=*`);
    const fim = new Date(inicio.getTime() + s.duracao_min * 60000);
    const dataDia=inicio.toLocaleDateString('en-CA',{timeZone:'America/Fortaleza'});
    const horaDia=inicio.toLocaleTimeString('pt-BR',{timeZone:'America/Fortaleza',hour:'2-digit',minute:'2-digit'});
    if(!horariosDoDia(b,dataDia).includes(horaDia)||!dentroFuncionamento(b,dataDia,inicio,fim))
      return reply('Nesse dia e hora a loja não atende. Horários: '+(horariosDoDia(b,dataDia).join(', ')||'fechado nesse dia'));
    let barbeiroId = ctx.barbeiro_id;
    if (!barbeiroId) {
      for (const bb of await barbeirosAtivos(b.id)) if (await livre(bb.id, inicio, fim)) { barbeiroId = bb.id; break; }
      if (!barbeiroId) return reply('Esse horário lotou com todos. Tenta outro.');
    } else if (!(await livre(barbeiroId, inicio, fim))) return reply('Esse horário já está ocupado. Tenta outro.');
    await save('nome', { ...ctx, barbeiro_id: barbeiroId, inicio: inicio.toISOString(), fim: fim.toISOString() });
    return reply('Qual seu nome?');
  }
  if (conv.estado === 'nome') {
    const nome = texto.slice(0, 80);
    await db(`clientes?id=eq.${cliente.id}`, { method: 'PATCH', body: JSON.stringify({ nome }) });
    const [s] = await db(`servicos?id=eq.${ctx.servico_id}&select=*`);
    try {
      await db('agendamentos', { method: 'POST', body: JSON.stringify({
        barbearia_id: b.id, barbeiro_id: ctx.barbeiro_id, servico_id: s.id, cliente_id: cliente.id,
        inicio: ctx.inicio, fim: ctx.fim, status: 'confirmado', preco_centavos: s.preco_centavos }) });
      await save('inicio', {});
      return reply(`Confirmado, ${nome}: ${s.nome} em ${new Date(ctx.inicio).toLocaleString('pt-BR', { timeZone: b.timezone })}. Para remarcar/cancelar, manda "humano" por enquanto.`);
    } catch (e) {
      await save('horario', { servico_id: ctx.servico_id, barbeiro_id: ctx.barbeiro_id });
      return reply('Esse horário acabou de ser pego por outra pessoa. Escolhe outro, por favor.');
    }
  }
  await save('inicio', {});
  return reply('Manda "agendar" para marcar ou "humano" para falar com o negócio.');
}

// Exclusão de dados (LGPD): cliente prova posse com telefone + código do
// agendamento (UUID entregue na confirmação). Apaga o agendamento e, se não
// restar outro, anonimiza o cadastro e apaga a conversa.
async function excluirDadosCliente(body) {
  const telefone = normalizaTelefone(body?.telefone);
  const agId = String(body?.agendamento_id || '');
  if (!telefone || !/^[\w-]{8,64}$/.test(agId)) throw Object.assign(new Error('Telefone ou código do agendamento inválido'), { status: 400 });
  const b = await negocio();
  const [cliente] = await db(`clientes?barbearia_id=eq.${b.id}&whatsapp=eq.${telefone}&select=id`);
  if (!cliente) throw Object.assign(new Error('Não encontrado'), { status: 404 });
  const [ag] = await db(`agendamentos?id=eq.${q(agId)}&barbearia_id=eq.${b.id}&cliente_id=eq.${cliente.id}&select=id`);
  if (!ag) throw Object.assign(new Error('Não encontrado'), { status: 404 });
  await db(`agendamentos?id=eq.${q(agId)}&barbearia_id=eq.${b.id}`, { method: 'DELETE' });
  const restantes = await db(`agendamentos?barbearia_id=eq.${b.id}&cliente_id=eq.${cliente.id}&select=id&limit=1`);
  let anonimizado = false;
  if (!restantes.length) {
    await db(`conversas?barbearia_id=eq.${b.id}&whatsapp=eq.${telefone}`, { method: 'DELETE' });
    await db(`clientes?id=eq.${cliente.id}&barbearia_id=eq.${b.id}`, { method: 'PATCH',
      body: JSON.stringify({ nome: 'Cliente excluído', whatsapp: 'excluido-' + cliente.id }) });
    anonimizado = true;
  }
  return { ok: true, agendamento_excluido: true, cadastro_anonimizado: anonimizado };
}
// Dono executa pedido de exclusão recebido por qualquer canal.
async function donoExcluirCliente(clienteId) {
  const b = await negocio();
  const [cliente] = await db(`clientes?id=eq.${q(clienteId)}&barbearia_id=eq.${b.id}&select=id,whatsapp`);
  if (!cliente) throw Object.assign(new Error('Cliente não encontrado'), { status: 404 });
  await db(`agendamentos?barbearia_id=eq.${b.id}&cliente_id=eq.${cliente.id}`, { method: 'DELETE' });
  await db(`conversas?barbearia_id=eq.${b.id}&cliente_id=eq.${cliente.id}`, { method: 'DELETE' });
  await db(`clientes?id=eq.${cliente.id}&barbearia_id=eq.${b.id}`, { method: 'DELETE' });
  return { ok: true, cliente_excluido: true };
}

// Cliente cancela com telefone + codigo (8 primeiros do id ou id inteiro).
async function cancelarCliente(body){
  const telefone=normalizaTelefone(body?.telefone), codigo=String(body?.codigo||'').trim().toLowerCase();
  if(!telefone||codigo.length<8) throw Object.assign(new Error('Telefone ou código inválido'),{status:400});
  const b=await negocio(body?.negocio_slug);
  const [cliente]=await db(`clientes?barbearia_id=eq.${b.id}&whatsapp=eq.${telefone}&select=id`);
  if(!cliente) throw Object.assign(new Error('Não encontrado'),{status:404});
  const ags=await db(`agendamentos?barbearia_id=eq.${b.id}&cliente_id=eq.${cliente.id}&status=in.(pendente,confirmado)&select=id,inicio`);
  const ag=ags.find(a=>a.id.toLowerCase().startsWith(codigo));
  if(!ag) throw Object.assign(new Error('Não encontrado'),{status:404});
  if(new Date(ag.inicio)<=new Date()) throw Object.assign(new Error('Esse horário já passou'),{status:400});
  await db(`agendamentos?id=eq.${ag.id}&barbearia_id=eq.${b.id}`,{method:'PATCH',body:JSON.stringify({status:'cancelado'})});
  return {ok:true,cancelado:true};
}
// Dono marca na mao (encaixe, telefone, balcao) ou bloqueia um periodo
// (folga: inicio e fim, ex. 12h as 15h ou o dia todo). Bloqueio fecha o
// periodo para TODOS os profissionais: nenhum cliente marca dentro dele.
async function donoManual(body){
  const b=await negocio();
  const bloqueio=body?.bloqueio===true;
  const nome=bloqueio?'Bloqueio':String(body?.nome||'').trim().slice(0,80);
  const telefone=normalizaTelefone(body?.telefone)||'balcao-'+Date.now();
  const inicio=new Date(body?.inicio||'');
  if(nome.length<2||Number.isNaN(inicio)) throw Object.assign(new Error('Nome ou horário inválido'),{status:400});
  const [servicos,profs]=await Promise.all([servicosAtivos(b.id),profissionaisAtivos(b.id)]);
  const servico=servicos.find(x=>x.id===body?.servico_id)||servicos[0];
  const prof=profs.find(x=>x.id===body?.profissional_id)||profs[0];
  if(!servico||!prof) throw Object.assign(new Error('Cadastra serviço e profissional nos Ajustes primeiro'),{status:400});
  // Fim do periodo: explicito (body.fim), duracao_min ou duracao do servico.
  let fim;
  if(body?.fim!==undefined){fim=new Date(body.fim);
    if(Number.isNaN(fim)) throw Object.assign(new Error('Hora de fim inválida'),{status:400});}
  else fim=new Date(inicio.getTime()+(Number(body?.duracao_min)||servico.duracao_min)*60000);
  if(fim<=inicio) throw Object.assign(new Error('A hora de fim tem que ser depois da hora de início'),{status:400});
  if(fim-inicio>31*86400000) throw Object.assign(new Error('Período longo demais: bloqueia no máximo 31 dias de uma vez'),{status:400});
  let [cliente]=await db(`clientes?barbearia_id=eq.${b.id}&whatsapp=eq.${q(telefone)}&select=id`);
  if(!cliente)[cliente]=await db('clientes',{method:'POST',body:JSON.stringify({barbearia_id:b.id,nome,whatsapp:telefone})});
  if(!bloqueio){
    try{const [ag]=await db('agendamentos',{method:'POST',body:JSON.stringify({barbearia_id:b.id,barbeiro_id:prof.id,servico_id:servico.id,cliente_id:cliente.id,inicio:inicio.toISOString(),fim:fim.toISOString(),status:'confirmado',preco_centavos:servico.preco_centavos,observacao:''})});
    return {ok:true,id:ag.id}}catch(e){if(ehConflito(e))throw Object.assign(new Error('Horário ocupado'),{status:409});throw e}
  }
  // Ja tem cliente (ou outro bloqueio) dentro do periodo? Nao bloqueia por
  // cima: o dono remarca/cancela primeiro e tenta de novo.
  const dentro=await db(`agendamentos?barbearia_id=eq.${b.id}&status=in.(pendente,confirmado)&inicio=lt.${q(fim.toISOString())}&fim=gt.${q(inicio.toISOString())}&select=id,observacao`);
  if(dentro.length) throw Object.assign(new Error(dentro.some(a=>String(a.observacao||'').startsWith('Horário bloqueado pelo dono'))
    ?'Esse período já está bloqueado':'Já tem cliente marcado nesse período. Remarca ou cancela ele primeiro.'),{status:409});
  // Uma linha por profissional, ligadas pelo grupo na observacao, para a
  // remocao tirar o periodo inteiro de uma vez.
  const grupo=crypto.randomUUID();
  const criados=[];
  try{
    for(const p of profs){
      const [ag]=await db('agendamentos',{method:'POST',body:JSON.stringify({barbearia_id:b.id,barbeiro_id:p.id,servico_id:servico.id,cliente_id:cliente.id,inicio:inicio.toISOString(),fim:fim.toISOString(),status:'confirmado',preco_centavos:0,observacao:'Horário bloqueado pelo dono|'+grupo})});
      criados.push(ag.id);
    }
  }catch(e){
    for(const id of criados) await db(`agendamentos?id=eq.${q(id)}&barbearia_id=eq.${b.id}`,{method:'DELETE'}).catch(()=>{});
    if(ehConflito(e)) throw Object.assign(new Error('Já tem cliente marcado nesse período. Remarca ou cancela ele primeiro.'),{status:409});
    throw e;
  }
  return {ok:true,id:criados[0],ids:criados,bloqueio:true,inicio:inicio.toISOString(),fim:fim.toISOString()};
}
// Remove o bloqueio inteiro (todas as linhas do grupo), liberando o periodo.
async function donoRemoverBloqueio(id){
  const b=await negocio();
  const [alvo]=await db(`agendamentos?id=eq.${q(id)}&barbearia_id=eq.${b.id}&select=id,observacao`);
  if(!alvo||!String(alvo.observacao||'').startsWith('Horário bloqueado pelo dono'))
    throw Object.assign(new Error('Bloqueio não encontrado'),{status:404});
  const grupo=String(alvo.observacao).split('|')[1];
  const filtro=grupo?`barbearia_id=eq.${b.id}&observacao=eq.${q(alvo.observacao)}`:`id=eq.${q(alvo.id)}&barbearia_id=eq.${b.id}`;
  const rows=await db(`agendamentos?${filtro}`,{method:'PATCH',body:JSON.stringify({status:'cancelado'})});
  return {ok:true,removidos:rows?.length||1};
}
// Ajustes do dono: nome, dono, tipo, horarios, dias, servicos, profissionais.
async function donoConfig(body){
  const b=await negocio(); const patch={};
  if(body?.negocio!==undefined){const n=String(body.negocio).trim().slice(0,80);if(n.length<2)throw Object.assign(new Error('Nome do negócio inválido'),{status:400});patch.nome=n}
  if(body?.dono_nome!==undefined)patch.dono_nome=String(body.dono_nome).trim().slice(0,80);
  if(body?.tipo!==undefined){if(!MODELOS[body.tipo])throw Object.assign(new Error('Tipo inválido'),{status:400});patch.tipo=body.tipo}
  if(body?.horarios!==undefined){if(!Array.isArray(body.horarios)||!body.horarios.length||!body.horarios.every(x=>/^\d{2}:\d{2}$/.test(x)))throw Object.assign(new Error('Horários inválidos'),{status:400});patch.horarios=body.horarios}
  if(body?.dias_funcionamento!==undefined){if(!Array.isArray(body.dias_funcionamento)||!body.dias_funcionamento.every(x=>x>=0&&x<=6))throw Object.assign(new Error('Dias inválidos'),{status:400});patch.dias_funcionamento=body.dias_funcionamento}
  if(body?.funcionamento!==undefined){const f=validarFuncionamento(body.funcionamento);patch.horarios=f;patch.dias_funcionamento=f.semana.filter(e=>!e.fechado).map(e=>e.dia)}
  if(Object.keys(patch).length){try{await db(`barbearias?id=eq.${b.id}`,{method:'PATCH',body:JSON.stringify(patch)})}
    catch(e){if(e.status!==400)throw e;const {horarios,dias_funcionamento,...resto}=patch;
      if(Object.keys(resto).length)await db(`barbearias?id=eq.${b.id}`,{method:'PATCH',body:JSON.stringify(resto)});
      return {ok:true,migracao_pendente:true,aviso:'Roda a migração nova no Supabase pra salvar horários/dias.'}}}
  esquecerNegocio();return {ok:true};
}
async function donoServico(body){
  const b=await negocio();const nome=String(body?.nome||'').trim().slice(0,80);
  const preco=Math.round(Number(body?.preco_centavos)),dur=Math.round(Number(body?.duracao_min)||40);
  if(nome.length<2||!(preco>=0)||dur<5||dur>480)throw Object.assign(new Error('Serviço inválido'),{status:400});
  if(body?.id){await db(`servicos?id=eq.${q(body.id)}&barbearia_id=eq.${b.id}`,{method:'PATCH',body:JSON.stringify({nome,preco_centavos:preco,duracao_min:dur,ativo:body.ativo!==false})});return{ok:true}}
  const [row]=await db('servicos',{method:'POST',body:JSON.stringify({barbearia_id:b.id,nome,preco_centavos:preco,duracao_min:dur})});return{ok:true,id:row.id};
}
async function donoProfissional(body){
  const b=await negocio();const nome=String(body?.nome||'').trim().slice(0,80);
  if(nome.length<2)throw Object.assign(new Error('Nome inválido'),{status:400});
  if(body?.id){await db(`barbeiros?id=eq.${q(body.id)}&barbearia_id=eq.${b.id}`,{method:'PATCH',body:JSON.stringify({nome,ativo:body.ativo!==false})});return{ok:true}}
  const [row]=await db('barbeiros',{method:'POST',body:JSON.stringify({barbearia_id:b.id,nome})});return{ok:true,id:row.id};
}
// Suporte: mensagem do dono gravada no banco pra Joia ler (sem e-mail/WhatsApp).
async function donoSuporte(body){
  const mensagem=String(body?.mensagem||'').trim();
  if(!mensagem)throw Object.assign(new Error('Escreve a mensagem antes de enviar.'),{status:400});
  if(mensagem.length>1000)throw Object.assign(new Error('Mensagem longa demais. Resume em até 1000 caracteres.'),{status:400});
  const b=await negocio();
  const [row]=await db('suporte_mensagens',{method:'POST',body:JSON.stringify({
    barbearia_id:b.id,negocio_nome:b.nome,negocio_slug:b.slug,dono_nome:b.dono_nome||null,mensagem})});
  logSeguro('suporte_recebido');
  return {ok:true,id:row?.id,aviso:'Mensagem enviada. A gente recebe e responde.'};
}
// Backup do dono: tudo do negocio em JSON (guardar fora do servidor).
async function donoBackup(){
  const b=await negocio();
  const [servicos,profissionais,clientes,agendamentos]=await Promise.all([
    db(`servicos?barbearia_id=eq.${b.id}&select=*`),db(`barbeiros?barbearia_id=eq.${b.id}&select=*`),
    db(`clientes?barbearia_id=eq.${b.id}&select=id,nome,whatsapp,criado_em`),
    db(`agendamentos?barbearia_id=eq.${b.id}&select=*&order=inicio`)]);
  return {gerado_em:new Date().toISOString(),negocio:{nome:b.nome,slug:b.slug,tipo:b.tipo,dono_nome:b.dono_nome,horarios:horariosDe(b),dias_funcionamento:diasDe(b),funcionamento:funcionamentoDe(b)},servicos,profissionais,clientes,agendamentos};
}
// Log sem dado sensível: só evento + código, nunca telefone/nome/mensagem/token.
export function logSeguro(evento, codigo = '') {
  const limpo = String(evento).replace(/[^a-z0-9_]/gi, '_').slice(0, 60);
  console.error(JSON.stringify({ evento: limpo, codigo: String(codigo).replace(/[^0-9]/g, '').slice(0, 6), em: new Date().toISOString() }));
}
// ---------- HTTP ----------
const hits = new Map();
const ipDe = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';
function rateLimit(req, limite, balde = 'geral', janelaMs = 60000) {
  const chave = balde + ':' + ipDe(req);
  const agora = Date.now();
  const janela = (hits.get(chave) || []).filter(t => agora - t < janelaMs);
  janela.push(agora); hits.set(chave, janela);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => agora - t < janelaMs)) hits.delete(k);
  return janela.length <= limite;
}
// Trava de força bruta na senha do dono: 5 falhas = 15 min bloqueado por IP.
const falhasDono = new Map();
function donoBloqueado(req) {
  const f = falhasDono.get(ipDe(req));
  return !!f && f.n >= 5 && Date.now() - f.ultima < 15 * 60000;
}
function registrarFalhaDono(req) {
  const ip = ipDe(req), f = falhasDono.get(ip) || { n: 0, ultima: 0 };
  if (Date.now() - f.ultima > 15 * 60000) f.n = 0;
  f.n++; f.ultima = Date.now(); falhasDono.set(ip, f);
}
function cabecalhosSeguranca(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (String(req.headers['x-forwarded-proto'] || '').split(',')[0] === 'https')
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}
function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function lerBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '', tamanho = 0;
    req.on('data', c => { tamanho += c.length; if (tamanho > 16384) reject(Object.assign(new Error('Body grande demais'), { status: 413 })); else raw += c; });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(Object.assign(new Error('JSON inválido'), { status: 400 })); } });
    req.on('error', reject);
  });
}
const hashSenha=s=>crypto.createHash('sha256').update(String(s)).digest('hex');
function senhaConfere(b,recebido){
  if(!recebido)return false;
  if(b.dono_token_hash){const a=Buffer.from(hashSenha(recebido)),c=Buffer.from(String(b.dono_token_hash).toLowerCase());
    return a.length===c.length&&crypto.timingSafeEqual(a,c)}
  if(slugAtual&&NEGOCIO_SLUG&&slugAtual!==NEGOCIO_SLUG)return false; // outro negocio sem senha propria nao usa a do env
  if (DONO_TOKEN_HASH) {
    const a = Buffer.from(hashSenha(recebido)), c = Buffer.from(DONO_TOKEN_HASH);
    return a.length === c.length && crypto.timingSafeEqual(a, c);
  }
  if (!DONO_TOKEN) return false;
  const a = Buffer.from(recebido), c = Buffer.from(DONO_TOKEN);
  return a.length === c.length && crypto.timingSafeEqual(a, c);
}
async function donoAutorizado(req) {
  const recebido = String(req.headers['x-dono-token'] || '');
  if (!recebido) return false;
  try{return senhaConfere(await negocio(),recebido)}catch{return false}
}
// Trocar a senha do dono: confere a atual e grava so o hash da nova.
async function donoTrocarSenha(body){
  const atual=String(body?.atual||''), nova=String(body?.nova||'');
  if(nova.length<6)throw Object.assign(new Error('A senha nova precisa ter pelo menos 6 caracteres.'),{status:400});
  if(nova.length>72)throw Object.assign(new Error('Senha longa demais.'),{status:400});
  if(nova===atual)throw Object.assign(new Error('A senha nova precisa ser diferente da atual.'),{status:400});
  const b=await negocio();
  if(!senhaConfere(b,atual))throw Object.assign(new Error('Senha atual não confere.'),{status:401});
  await db(`barbearias?id=eq.${b.id}`,{method:'PATCH',body:JSON.stringify({dono_token_hash:hashSenha(nova)})});
  esquecerNegocio();
  return {ok:true,aviso:'Senha trocada. Usa a senha nova da próxima vez que entrar.'};
}
const donoConfigurado = () => true; // senha pode estar na linha do negocio
const paginasCache=new Map(); // le do disco 1x; etag evita baixar a pagina de novo
function servirPagina(req, res, arquivo) {
  const alvo = path.join(PUBLIC_DIR, arquivo);
  if (!alvo.startsWith(PUBLIC_DIR) || !fs.existsSync(alvo)) { res.writeHead(404); return res.end('not found'); }
  let pg=paginasCache.get(arquivo);
  const mtime=fs.statSync(alvo).mtimeMs;
  if(!pg||pg.mtime!==mtime){const corpo=fs.readFileSync(alvo);
    pg={corpo,mtime,etag:'"'+crypto.createHash('sha1').update(corpo).digest('hex').slice(0,16)+'"'};
    paginasCache.set(arquivo,pg);}
  const cab={'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ETag: pg.etag,
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://bot-santana-2y9i.onrender.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
  if(req.headers['if-none-match']===pg.etag){res.writeHead(304,cab);return res.end()}
  res.writeHead(200,cab);
  res.end(req.method==='HEAD'?undefined:pg.corpo);
}
const dataValida = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(new Date(`${d}T12:00:00-03:00`));

export function criarServidor() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    slugAtual = url.searchParams.get('n') || String(req.headers['x-negocio']||'') || '';
    cabecalhosSeguranca(req, res);
    try {
      if ((req.method === 'GET' || req.method === 'HEAD') && (url.pathname === '/' || url.pathname === '/agendar')) return servirPagina(req, res, 'agendar.html');
      if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname === '/dono') return servirPagina(req, res, 'dono.html');
      if ((req.method === 'GET' || req.method === 'HEAD') && (url.pathname === '/app' || url.pathname === '/marca-ai')) return servirPagina(req, res, 'app.html');
      if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname === '/privacidade') return servirPagina(req, res, 'privacidade.html');
      if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname === '/termos') return servirPagina(req, res, 'termos.html');
      if ((req.method==='GET'||req.method==='HEAD') && ['/manifest.webmanifest','/sw.js','/icon-192.png','/icon-512.png'].includes(url.pathname)) {
        const arq=url.pathname.slice(1),alvo=path.join(PUBLIC_DIR,arq);
        if(!fs.existsSync(alvo)){res.writeHead(404);return res.end('not found')}
        res.writeHead(200,{'Content-Type':arq.endsWith('.png')?'image/png':arq.endsWith('.js')?'text/javascript; charset=utf-8':'application/manifest+json; charset=utf-8','Cache-Control':arq==='sw.js'?'no-cache':'public, max-age=86400'});
        return res.end(fs.readFileSync(alvo));}
      if (req.method === 'GET' && url.pathname === '/health') { res.writeHead(200); return res.end('ok'); }

      if (url.pathname.startsWith('/api/')) {
        // CORS: público só leitura/agendar; painel do dono só origens liberadas
        // (mesma origem não precisa de CORS; APK usa ponte nativa).
        const origem = String(req.headers.origin || '');
        const ehDono = url.pathname.startsWith('/api/dono/');
        if (origem && (!ehDono || CORS_ORIGINS.includes(origem))) {
          res.setHeader('Access-Control-Allow-Origin', ehDono ? origem : '*');
          res.setHeader('Vary', 'Origin');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-dono-token, x-negocio');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
        }
        if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
        const balde = url.pathname === '/api/agendar' ? ['agendar', 10]
          : url.pathname === '/api/dono/suporte' ? ['suporte', 5]
          : url.pathname === '/api/privacidade/excluir' ? ['excluir', 5]
          : ehDono ? ['dono', 60] : ['api', req.method === 'POST' ? 15 : 90];
        if (!rateLimit(req, balde[1], balde[0])) return json(res, 429, { erro: 'Calma aí, tenta de novo em 1 minuto.' });

        if (req.method === 'GET' && url.pathname === '/api/config') {
          const b = await negocio();
          const [servicos, profissionais] = await Promise.all([servicosAtivos(b.id), profissionaisAtivos(b.id)]);
          return json(res, 200, { negocio: b.nome, barbearia: b.nome, dono_nome: b.dono_nome, dono: { nome: b.dono_nome, negocio: b.nome }, tipo: b.tipo,
            modelo: b.modelo.rotulo, rotulos: rotulos(b), tema: temaDe(b), servicos,
            profissionais, barbeiros: profissionais, slug: b.slug, horarios: horariosDe(b), dias_funcionamento: diasDe(b), funcionamento: funcionamentoDe(b),
            modelos_disponiveis: Object.values(MODELOS).map(m => ({ tipo: m.tipo, rotulo: m.rotulo, sigla: m.sigla, icone_svg: m.icone_svg })) });
        }
        if (req.method === 'GET' && url.pathname === '/api/horarios') {
          const data = url.searchParams.get('data');
          if (!dataValida(data)) return json(res, 400, { erro: 'Data inválida' });
          const b = await barbearia();
          const servico = (await servicosAtivos(b.id)).find(s => s.id === url.searchParams.get('servico_id'));
          if (!servico) return json(res, 400, { erro: 'Serviço inválido' });
          return json(res, 200, { data, horarios: await horariosLivres(b, servico, url.searchParams.get('profissional_id') || url.searchParams.get('barbeiro_id'), data) });
        }
        if (req.method === 'POST' && url.pathname === '/api/agendar') {
          return json(res, 201, { ok: true, agendamento: await agendarWeb(await lerBody(req)) });
        }
        if (req.method === 'POST' && url.pathname === '/api/cancelar') {
          return json(res, 200, await cancelarCliente(await lerBody(req)));
        }
        if (req.method === 'POST' && url.pathname === '/api/privacidade/excluir') {
          return json(res, 200, await excluirDadosCliente(await lerBody(req)));
        }
        if (url.pathname.startsWith('/api/dono/')) {
          if (!donoConfigurado()) return json(res, 503, { erro: 'Senha do dono não configurada no servidor' });
          if (donoBloqueado(req)) return json(res, 429, { erro: 'Muitas tentativas. Espera 15 minutos.' });
          if (!(await donoAutorizado(req))) { registrarFalhaDono(req); return json(res, 401, { erro: 'Senha do dono inválida' }); }
          if (req.method === 'GET' && url.pathname === '/api/dono/backup') return json(res, 200, await donoBackup());
          if (req.method === 'POST' && url.pathname === '/api/dono/manual') return json(res, 201, await donoManual(await lerBody(req)));
          const mb = url.pathname.match(/^\/api\/dono\/bloqueios\/([\w-]+)$/);
          if (req.method === 'DELETE' && mb) return json(res, 200, await donoRemoverBloqueio(mb[1]));
          if (req.method === 'PATCH' && url.pathname === '/api/dono/config') return json(res, 200, await donoConfig(await lerBody(req)));
          if (req.method === 'POST' && url.pathname === '/api/dono/senha') {
            try{return json(res, 200, await donoTrocarSenha(await lerBody(req)))}
            catch(e){if(e.status===401)registrarFalhaDono(req);throw e}}
          if (req.method === 'POST' && url.pathname === '/api/dono/suporte') return json(res, 201, await donoSuporte(await lerBody(req)));
          if (req.method === 'POST' && url.pathname === '/api/dono/servicos') return json(res, 200, await donoServico(await lerBody(req)));
          if (req.method === 'POST' && url.pathname === '/api/dono/profissionais') return json(res, 200, await donoProfissional(await lerBody(req)));
          const mc = url.pathname.match(/^\/api\/dono\/clientes\/([\w-]+)$/);
          if (req.method === 'DELETE' && mc) return json(res, 200, await donoExcluirCliente(mc[1]));
          if (req.method === 'GET' && (url.pathname === '/api/dono/hoje' || url.pathname === '/api/dono/semana')) {
            const data = url.searchParams.get('data') || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' });
            if (!dataValida(data)) return json(res, 400, { erro: 'Data inválida' });
            return json(res, 200, url.pathname.endsWith('/semana') ? await donoSemana(data) : await donoHoje(data));
          }
          const m = url.pathname.match(/^\/api\/dono\/agendamentos\/([\w-]+)$/);
          if (req.method === 'PATCH' && m) {
            const corpo = await lerBody(req);
            const patch = {};
            if (corpo.status !== undefined) {
              if (!['confirmado', 'cancelado', 'atendido', 'faltou'].includes(corpo.status)) return json(res, 400, { erro: 'Status inválido' });
              patch.status = corpo.status;
            }
            if (corpo.forma_pagamento !== undefined) {
              if (![null, 'pix', 'cartao', 'dinheiro'].includes(corpo.forma_pagamento)) return json(res, 400, { erro: 'Forma de pagamento inválida' });
              patch.forma_pagamento = corpo.forma_pagamento;
            }
            if (corpo.marcado_acoes !== undefined) patch.marcado_acoes = !!corpo.marcado_acoes;
            if (corpo.observacao !== undefined) patch.observacao = String(corpo.observacao).slice(0, 200);
            const aviso = corpo.aviso_cliente !== undefined ? String(corpo.aviso_cliente).trim().slice(0, 300) : '';
            if (corpo.aviso_cliente !== undefined && aviso.length < 3) return json(res, 400, { erro: 'Recado muito curto' });
            if (!Object.keys(patch).length && !aviso) return json(res, 400, { erro: 'Nada para atualizar' });
            const b = await negocio();
            if (aviso) {
              const [atual] = await db(`agendamentos?id=eq.${q(m[1])}&barbearia_id=eq.${b.id}&select=observacao`);
              if (!atual) return json(res, 404, { erro: 'Agendamento não encontrado' });
              if (String(atual.observacao || '').startsWith('Horário bloqueado pelo dono'))
                return json(res, 400, { erro: 'Bloqueio não recebe aviso' });
              const quando = new Date().toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
              const registro = `Aviso ao cliente preparado em ${quando}: ${aviso}`;
              const anterior = String(atual.observacao || '').split(' | Aviso ao cliente preparado')[0];
              patch.observacao = (anterior ? anterior + ' | ' : '') + registro;
              patch.observacao = patch.observacao.slice(0, 500);
            }
            const alvo = `agendamentos?id=eq.${q(m[1])}&barbearia_id=eq.${b.id}`;
            let rows, migracaoPendente = false;
            try {
              rows = await db(alvo, { method: 'PATCH', body: JSON.stringify(patch) });
            } catch (e) {
              // Banco ainda sem a migração genérica (colunas novas): salva o que
              // já existe (status) e avisa, em vez de quebrar o app no ar.
              const soStatus = patch.status ? { status: patch.status } : null;
              if (!soStatus || e.status !== 400) throw e;
              rows = await db(alvo, { method: 'PATCH', body: JSON.stringify(soStatus) });
              migracaoPendente = true;
            }
            if (!rows?.length) return json(res, 404, { erro: 'Agendamento não encontrado' });
            return json(res, 200, { ok: true, migracao_pendente: migracaoPendente });
          }
        }
        return json(res, 404, { erro: 'Rota não encontrada' });
      }

      if (req.method === 'GET' && url.pathname === '/webhook') {
        if (url.searchParams.get('hub.verify_token') === VERIFY_TOKEN) { res.writeHead(200); return res.end(url.searchParams.get('hub.challenge') || ''); }
        res.writeHead(403); return res.end('verify token inválido');
      }
      if (req.method === 'POST' && url.pathname === '/webhook') {
        if ((WA_TOKEN || WA_PHONE_ID) && !APP_SECRET) { res.writeHead(503); return res.end('webhook não configurado'); }
        if (!rateLimit(req, 120, 'webhook')) { res.writeHead(429); return res.end('calma'); }
        let raw = '', tamanho = 0;
        req.on('data', c => { tamanho += c.length; if (tamanho <= 262144) raw += c; });
        req.on('end', async () => {
          if (tamanho > 262144) { res.writeHead(413); return res.end('body grande demais'); }
          if (APP_SECRET) {
            const sig = Buffer.from('sha256=' + crypto.createHmac('sha256', APP_SECRET).update(raw).digest('hex'));
            const recebida = Buffer.from(String(req.headers['x-hub-signature-256'] || ''));
            if (sig.length !== recebida.length || !crypto.timingSafeEqual(sig, recebida)) { res.writeHead(403); return res.end('assinatura inválida'); }
          }
          res.writeHead(200); res.end('ok');
          try {
            const body = JSON.parse(raw);
            for (const entry of body.entry || []) for (const ch of entry.changes || [])
              for (const msg of ch.value?.messages || [])
                if (msg.type === 'text') await handleMessage(msg.from, msg.text.body);
          } catch (e) { logSeguro('webhook_erro', e.status || 500); }
        });
        return;
      }
      res.writeHead(404); res.end('not found');
    } catch (e) {
      logSeguro('erro_servidor', e.status || 500);
      if (!res.headersSent) json(res, e.status && e.status < 500 ? e.status : 500,
        { erro: e.status && e.status < 500 ? e.message : 'Erro no servidor, tenta de novo.' });
    }
  });
}
if (process.argv[1]?.endsWith('server.js')) criarServidor().listen(PORT, '0.0.0.0', () => console.log('agendamento ouvindo em', PORT));
export { handleMessage, agendarWeb };
