// PADRÃO CHEFE (2026-12-28): automação para qualquer serviço com agendamento.
// Tela inicial: "Olá! Qual é o seu tipo de serviço?" com motion; interface própria por área,
// linguagem do ramo e catálogo completo da área. Preço/duração são ponto de partida editável
// por negócio no banco (tabela servicos); nunca tratar como preço fechado do cliente.
export const MODELOS = {
  barbearia: { tipo:"barbearia", rotulo:"Barbearia", profissional:"Barbeiro", profissionais:"Barbeiros", cliente:"Cliente", item:"corte", detalhe:"serviço", servicos:[
    { nome:"Corte", preco_centavos:3500, duracao_min:40, categoria:"cabelo" },
    { nome:"Corte degradê", preco_centavos:4000, duracao_min:45, categoria:"cabelo" },
    { nome:"Corte infantil", preco_centavos:3000, duracao_min:35, categoria:"cabelo" },
    { nome:"Barba", preco_centavos:2500, duracao_min:30, categoria:"barba" },
    { nome:"Corte + barba", preco_centavos:5500, duracao_min:60, categoria:"combo" },
    { nome:"Sobrancelha", preco_centavos:1500, duracao_min:15, categoria:"detalhe" },
    { nome:"Pigmentação", preco_centavos:4500, duracao_min:40, categoria:"cabelo" },
    { nome:"Platinado", preco_centavos:12000, duracao_min:120, categoria:"química" },
    { nome:"Luzes", preco_centavos:9000, duracao_min:90, categoria:"química" },
    { nome:"Relaxamento", preco_centavos:6000, duracao_min:60, categoria:"química" },
    { nome:"Hidratação capilar", preco_centavos:4000, duracao_min:30, categoria:"tratamento" },
    { nome:"Progressiva masculina", preco_centavos:9000, duracao_min:90, categoria:"química" },
    { nome:"Pezinho / acabamento", preco_centavos:1500, duracao_min:15, categoria:"detalhe" },
    { nome:"Barboterapia", preco_centavos:4500, duracao_min:45, categoria:"barba" },
  ] },
  salao: { tipo:"salao", rotulo:"Salão de beleza", profissional:"Profissional", profissionais:"Profissionais", cliente:"Cliente", item:"atendimento", detalhe:"serviço", servicos:[
    { nome:"Corte feminino", preco_centavos:7000, duracao_min:60, categoria:"cabelo" },
    { nome:"Corte masculino", preco_centavos:4000, duracao_min:40, categoria:"cabelo" },
    { nome:"Corte infantil", preco_centavos:4500, duracao_min:40, categoria:"cabelo" },
    { nome:"Escova", preco_centavos:5000, duracao_min:45, categoria:"cabelo" },
    { nome:"Coloração", preco_centavos:18000, duracao_min:120, categoria:"química" },
    { nome:"Mechas / luzes", preco_centavos:25000, duracao_min:180, categoria:"química" },
    { nome:"Progressiva", preco_centavos:22000, duracao_min:150, categoria:"química" },
    { nome:"Botox capilar", preco_centavos:16000, duracao_min:90, categoria:"tratamento" },
    { nome:"Hidratação", preco_centavos:8000, duracao_min:45, categoria:"tratamento" },
    { nome:"Reconstrução", preco_centavos:10000, duracao_min:60, categoria:"tratamento" },
    { nome:"Penteado", preco_centavos:9000, duracao_min:60, categoria:"evento" },
    { nome:"Maquiagem", preco_centavos:12000, duracao_min:60, categoria:"evento" },
    { nome:"Manicure", preco_centavos:3500, duracao_min:45, categoria:"unhas" },
    { nome:"Pedicure", preco_centavos:4000, duracao_min:45, categoria:"unhas" },
    { nome:"Alongamento de unhas", preco_centavos:14000, duracao_min:120, categoria:"unhas" },
    { nome:"Design de sobrancelha", preco_centavos:4000, duracao_min:30, categoria:"sobrancelha" },
  ] },
  estetica: { tipo:"estetica", rotulo:"Estética", profissional:"Esteticista", profissionais:"Esteticistas", cliente:"Cliente", item:"procedimento", detalhe:"procedimento", servicos:[
    { nome:"Limpeza de pele", preco_centavos:12000, duracao_min:60, categoria:"rosto" },
    { nome:"Peeling", preco_centavos:15000, duracao_min:60, categoria:"rosto" },
    { nome:"Microagulhamento", preco_centavos:25000, duracao_min:75, categoria:"rosto" },
    { nome:"Massagem relaxante", preco_centavos:10000, duracao_min:50, categoria:"corpo" },
    { nome:"Drenagem linfática", preco_centavos:12000, duracao_min:60, categoria:"corpo" },
    { nome:"Massagem modeladora", preco_centavos:12000, duracao_min:50, categoria:"corpo" },
    { nome:"Depilação perna", preco_centavos:7000, duracao_min:45, categoria:"depilação" },
    { nome:"Depilação axila", preco_centavos:3500, duracao_min:20, categoria:"depilação" },
    { nome:"Depilação virilha", preco_centavos:8000, duracao_min:40, categoria:"depilação" },
    { nome:"Design de sobrancelha", preco_centavos:4000, duracao_min:30, categoria:"sobrancelha" },
    { nome:"Henna sobrancelha", preco_centavos:5000, duracao_min:40, categoria:"sobrancelha" },
    { nome:"Extensão de cílios", preco_centavos:15000, duracao_min:120, categoria:"cílios" },
    { nome:"Manutenção de cílios", preco_centavos:9000, duracao_min:60, categoria:"cílios" },
    { nome:"Bronzeamento", preco_centavos:10000, duracao_min:60, categoria:"corpo" },
    { nome:"Avaliação estética", preco_centavos:0, duracao_min:20, categoria:"avaliação" },
  ] },
  clinica: { tipo:"clinica", rotulo:"Clínica", profissional:"Profissional de saúde", profissionais:"Profissionais", cliente:"Paciente", item:"consulta", detalhe:"atendimento", servicos:[
    { nome:"Consulta", preco_centavos:20000, duracao_min:40, categoria:"consulta" },
    { nome:"Retorno", preco_centavos:10000, duracao_min:20, categoria:"consulta" },
    { nome:"Avaliação", preco_centavos:15000, duracao_min:30, categoria:"avaliação" },
    { nome:"Exame", preco_centavos:18000, duracao_min:30, categoria:"exame" },
    { nome:"Coleta de exame", preco_centavos:8000, duracao_min:20, categoria:"exame" },
    { nome:"Terapia / psicologia", preco_centavos:15000, duracao_min:50, categoria:"terapia" },
    { nome:"Fisioterapia", preco_centavos:12000, duracao_min:50, categoria:"terapia" },
    { nome:"Odontologia — avaliação", preco_centavos:12000, duracao_min:40, categoria:"odonto" },
    { nome:"Limpeza dental", preco_centavos:18000, duracao_min:50, categoria:"odonto" },
    { nome:"Nutrição", preco_centavos:18000, duracao_min:50, categoria:"consulta" },
    { nome:"Vacina", preco_centavos:10000, duracao_min:15, categoria:"procedimento" },
    { nome:"Curativo", preco_centavos:6000, duracao_min:20, categoria:"procedimento" },
    { nome:"Teleconsulta", preco_centavos:18000, duracao_min:40, categoria:"online" },
  ] },
  oficina: { tipo:"oficina", rotulo:"Oficina", profissional:"Mecânico", profissionais:"Mecânicos", cliente:"Cliente", item:"carro", detalhe:"serviço no carro", servicos:[
    { nome:"Diagnóstico", preco_centavos:12000, duracao_min:60, categoria:"diagnóstico" },
    { nome:"Revisão completa", preco_centavos:35000, duracao_min:180, categoria:"revisão" },
    { nome:"Troca de óleo", preco_centavos:18000, duracao_min:40, categoria:"manutenção" },
    { nome:"Freios", preco_centavos:28000, duracao_min:90, categoria:"freios" },
    { nome:"Suspensão", preco_centavos:32000, duracao_min:120, categoria:"suspensão" },
    { nome:"Alinhamento", preco_centavos:10000, duracao_min:40, categoria:"rodas" },
    { nome:"Balanceamento", preco_centavos:8000, duracao_min:40, categoria:"rodas" },
    { nome:"Alinhamento + balanceamento", preco_centavos:15000, duracao_min:60, categoria:"rodas" },
    { nome:"Elétrica / bateria", preco_centavos:15000, duracao_min:60, categoria:"elétrica" },
    { nome:"Ar-condicionado", preco_centavos:22000, duracao_min:90, categoria:"conforto" },
    { nome:"Injeção eletrônica", preco_centavos:25000, duracao_min:90, categoria:"motor" },
    { nome:"Embreagem", preco_centavos:45000, duracao_min:240, categoria:"câmbio" },
    { nome:"Troca de correia", preco_centavos:30000, duracao_min:120, categoria:"motor" },
    { nome:"Escapamento", preco_centavos:20000, duracao_min:60, categoria:"escape" },
    { nome:"Pré-compra / vistoria", preco_centavos:15000, duracao_min:60, categoria:"vistoria" },
  ] },
  outro: { tipo:"outro", rotulo:"Outro serviço com horário", profissional:"Profissional", profissionais:"Profissionais", cliente:"Cliente", item:"atendimento", detalhe:"serviço", servicos:[
    { nome:"Atendimento", preco_centavos:10000, duracao_min:60, categoria:"geral" },
    { nome:"Avaliação", preco_centavos:0, duracao_min:30, categoria:"avaliação" },
    { nome:"Sessão", preco_centavos:12000, duracao_min:60, categoria:"sessão" },
    { nome:"Aula / treino", preco_centavos:8000, duracao_min:60, categoria:"aula" },
    { nome:"Consultoria", preco_centavos:20000, duracao_min:60, categoria:"consultoria" },
    { nome:"Retorno", preco_centavos:6000, duracao_min:30, categoria:"retorno" },
  ] },
};

// Tema real por ramo, sem AI slop e SEM EMOJI (padrão chefe): ícone desenhado em SVG
// de traço simples (viewBox 24) ou sigla; cor contida, linguagem e campos do ramo.
const TEMAS = {
  barbearia:{ forma:{raio:"6px",fonte:"Georgia,serif"}, sigla:"BB", icone_svg:"<circle cx='6' cy='6' r='3'/><circle cx='6' cy='18' r='3'/><path d='M8.5 8.5 20 20M8.5 15.5 20 4'/>",
    cores:{ fundo:"#0b0d12", superficie:"#171a21", destaque:"#d9a441", destaque_escuro:"#7a5514", texto:"#f5f1e8", suave:"#cfc7b8", cabecalho:"#2a1c0d" },
    padrao:"listra", campos:[{chave:"estilo",rotulo:"Estilo do corte"},{chave:"referencia",rotulo:"Referência (foto/descrição)"}],
    linguagem:{ chegou:"Cliente chegou", nao_veio:"Não veio", atendido:"Corte feito", dia:"clientes do dia" } },
  salao:{ forma:{raio:"18px",fonte:"Georgia,serif"}, sigla:"SL", icone_svg:"<path d='M4 20c6-1 4-7 8-8s6-4 8-8M4 14c5-1 4-5 7-6'/>",
    cores:{ fundo:"#faf6f1", superficie:"#ffffff", destaque:"#8a4b63", destaque_escuro:"#5f3043", texto:"#2b1a22", suave:"#6f5a63", cabecalho:"#f3e7ec" },
    padrao:"arco", campos:[{chave:"comprimento",rotulo:"Comprimento do cabelo"},{chave:"quimica_anterior",rotulo:"Química anterior"}],
    linguagem:{ chegou:"Cliente chegou", nao_veio:"Não veio", atendido:"Atendimento feito", dia:"clientes do dia" } },
  estetica:{ forma:{raio:"20px",fonte:"system-ui,sans-serif"}, sigla:"ES", icone_svg:"<path d='M12 3c3 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 3-7 6-11z'/>",
    cores:{ fundo:"#f7f1e7", superficie:"#fffdf8", destaque:"#a85f38", destaque_escuro:"#75401f", texto:"#2e2118", suave:"#756557", cabecalho:"#efe3d2" },
    padrao:"ponto", campos:[{chave:"regiao",rotulo:"Região do corpo/rosto"},{chave:"alergia",rotulo:"Alergia ou sensibilidade"}],
    linguagem:{ chegou:"Cliente chegou", nao_veio:"Não veio", atendido:"Procedimento feito", dia:"clientes do dia" } },
  clinica:{ forma:{raio:"8px",fonte:"system-ui,sans-serif"}, sigla:"CL", icone_svg:"<path d='M9 4h6v5h5v6h-5v5H9v-5H4V9h5z'/>",
    cores:{ fundo:"#f4f8f7", superficie:"#ffffff", destaque:"#177e70", destaque_escuro:"#0d574d", texto:"#17312e", suave:"#5d7470", cabecalho:"#e2efec" },
    padrao:"grade", campos:[{chave:"convenio",rotulo:"Convênio / particular"},{chave:"sala",rotulo:"Sala"},{chave:"queixa",rotulo:"Motivo da consulta"}],
    linguagem:{ chegou:"Paciente chegou", nao_veio:"Paciente faltou", atendido:"Consulta feita", dia:"pacientes do dia" } },
  oficina:{ forma:{raio:"4px",fonte:"system-ui,sans-serif"}, sigla:"OF", icone_svg:"<path d='M15 4a5 5 0 0 0-6.6 6.6L4 15l5 5 4.4-4.4A5 5 0 0 0 20 9l-3.5 3.5-3-1-1-3z'/>",
    cores:{ fundo:"#0c0e11", superficie:"#181c21", destaque:"#e8a33d", destaque_escuro:"#7a5514", texto:"#f2f0ea", suave:"#c9c4b8", cabecalho:"#1d2126" },
    padrao:"diagonal", campos:[{chave:"veiculo",rotulo:"Carro (modelo/ano)"},{chave:"placa",rotulo:"Placa"},{chave:"km",rotulo:"Quilometragem"}],
    linguagem:{ chegou:"Carro chegou", nao_veio:"Não trouxe o carro", atendido:"Serviço pronto", dia:"carros do dia" } },
  outro:{ forma:{raio:"12px",fonte:"system-ui,sans-serif"}, sigla:"AG", icone_svg:"<rect x='4' y='5' width='16' height='15' rx='2'/><path d='M4 10h16M8 3v4M16 3v4'/>",
    cores:{ fundo:"#0d0f12", superficie:"#191d23", destaque:"#9db8d2", destaque_escuro:"#44586e", texto:"#f0f3f6", suave:"#c3ccd6", cabecalho:"#1a212b" },
    padrao:"ponto", campos:[{chave:"observacao",rotulo:"Observação"}],
    linguagem:{ chegou:"Cliente chegou", nao_veio:"Não veio", atendido:"Atendimento feito", dia:"clientes do dia" } },
};
for (const [tipo, tema] of Object.entries(TEMAS)) Object.assign(MODELOS[tipo], tema);

export function modelo(tipo){ const t=String(tipo||"").toLowerCase(); return MODELOS[t]||MODELOS.outro; }

// Clínica: login da dona -> escolhe especialidade -> interface/menu/campos/serviços próprios dela.
export const ESPECIALIDADES_CLINICA = [
  {
    "slug": "ortopedia",
    "nome": "Ortopedia",
    "sigla": "OR",
    "cor": "#2563eb",
    "icone_svg": "<circle cx='7' cy='7' r='3'/><circle cx='17' cy='17' r='3'/><path d='M9 9l6 6'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Retornos",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "regiao",
        "rotulo": "Região do corpo"
      },
      {
        "chave": "exame_imagem",
        "rotulo": "Exame de imagem"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta ortopédica",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "ortopedia"
      },
      {
        "nome": "Retorno ortopédico",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "ortopedia"
      },
      {
        "nome": "Avaliação de joelho",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "ortopedia"
      },
      {
        "nome": "Avaliação de coluna",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "ortopedia"
      },
      {
        "nome": "Infiltração",
        "preco_centavos": 40000,
        "duracao_min": 30,
        "categoria": "ortopedia"
      },
      {
        "nome": "Retirada de gesso",
        "preco_centavos": 15000,
        "duracao_min": 30,
        "categoria": "ortopedia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "clinica_geral",
    "nome": "Clínica geral",
    "sigla": "CG",
    "cor": "#177e70",
    "icone_svg": "<path d='M3 12h4l2-6 4 12 2-6h6'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Acompanhamento",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "queixa",
        "rotulo": "Motivo da consulta"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      },
      {
        "chave": "sala",
        "rotulo": "Sala"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta",
        "preco_centavos": 20000,
        "duracao_min": 40,
        "categoria": "clinica_geral"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 10000,
        "duracao_min": 20,
        "categoria": "clinica_geral"
      },
      {
        "nome": "Check-up",
        "preco_centavos": 25000,
        "duracao_min": 50,
        "categoria": "clinica_geral"
      },
      {
        "nome": "Atestado / avaliação",
        "preco_centavos": 15000,
        "duracao_min": 30,
        "categoria": "clinica_geral"
      },
      {
        "nome": "Teleconsulta",
        "preco_centavos": 18000,
        "duracao_min": 40,
        "categoria": "clinica_geral"
      },
      {
        "nome": "Curativo",
        "preco_centavos": 6000,
        "duracao_min": 20,
        "categoria": "clinica_geral"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "pediatria",
    "nome": "Pediatria",
    "sigla": "PE",
    "cor": "#db2777",
    "icone_svg": "<circle cx='9' cy='10' r='4'/><circle cx='17' cy='15' r='2.5'/><path d='M5 20c1-3 7-3 8 0'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Vacinas",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "idade",
        "rotulo": "Idade da criança"
      },
      {
        "chave": "responsavel",
        "rotulo": "Responsável"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta pediátrica",
        "preco_centavos": 22000,
        "duracao_min": 40,
        "categoria": "pediatria"
      },
      {
        "nome": "Puericultura",
        "preco_centavos": 22000,
        "duracao_min": 40,
        "categoria": "pediatria"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 11000,
        "duracao_min": 20,
        "categoria": "pediatria"
      },
      {
        "nome": "Vacina",
        "preco_centavos": 10000,
        "duracao_min": 15,
        "categoria": "pediatria"
      },
      {
        "nome": "Avaliação de crescimento",
        "preco_centavos": 20000,
        "duracao_min": 30,
        "categoria": "pediatria"
      },
      {
        "nome": "Teleconsulta",
        "preco_centavos": 18000,
        "duracao_min": 30,
        "categoria": "pediatria"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "cardiologia",
    "nome": "Cardiologia",
    "sigla": "CA",
    "cor": "#dc2626",
    "icone_svg": "<path d='M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'/><path d='M5 12h4l1.5-3 2 5L14 12h5'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Exames",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "exame",
        "rotulo": "Exame trazido"
      },
      {
        "chave": "pressao",
        "rotulo": "Pressão arterial"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta cardiológica",
        "preco_centavos": 28000,
        "duracao_min": 40,
        "categoria": "cardiologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 14000,
        "duracao_min": 20,
        "categoria": "cardiologia"
      },
      {
        "nome": "Eletrocardiograma",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "cardiologia"
      },
      {
        "nome": "Ecocardiograma",
        "preco_centavos": 30000,
        "duracao_min": 40,
        "categoria": "cardiologia"
      },
      {
        "nome": "Teste ergométrico",
        "preco_centavos": 32000,
        "duracao_min": 60,
        "categoria": "cardiologia"
      },
      {
        "nome": "Mapa / Holter",
        "preco_centavos": 35000,
        "duracao_min": 30,
        "categoria": "cardiologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "dermatologia",
    "nome": "Dermatologia",
    "sigla": "DE",
    "cor": "#b45309",
    "icone_svg": "<path d='M4 8c5-3 11-3 16 0M4 13c5-3 11-3 16 0M4 18c5-3 11-3 16 0'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Procedimentos",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "regiao",
        "rotulo": "Região da pele"
      },
      {
        "chave": "alergia",
        "rotulo": "Alergia conhecida"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta dermatológica",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "dermatologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "dermatologia"
      },
      {
        "nome": "Avaliação de manchas",
        "preco_centavos": 22000,
        "duracao_min": 30,
        "categoria": "dermatologia"
      },
      {
        "nome": "Biópsia de pele",
        "preco_centavos": 35000,
        "duracao_min": 40,
        "categoria": "dermatologia"
      },
      {
        "nome": "Cauterização",
        "preco_centavos": 25000,
        "duracao_min": 30,
        "categoria": "dermatologia"
      },
      {
        "nome": "Peeling médico",
        "preco_centavos": 30000,
        "duracao_min": 50,
        "categoria": "dermatologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "ginecologia",
    "nome": "Ginecologia",
    "sigla": "GI",
    "cor": "#9333ea",
    "icone_svg": "<circle cx='12' cy='12' r='3'/><path d='M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Exames",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "exame",
        "rotulo": "Exame preventivo"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      },
      {
        "chave": "sala",
        "rotulo": "Sala"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta ginecológica",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "ginecologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "ginecologia"
      },
      {
        "nome": "Preventivo (Papanicolau)",
        "preco_centavos": 18000,
        "duracao_min": 30,
        "categoria": "ginecologia"
      },
      {
        "nome": "Pré-natal",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "ginecologia"
      },
      {
        "nome": "Ultrassom transvaginal",
        "preco_centavos": 28000,
        "duracao_min": 30,
        "categoria": "ginecologia"
      },
      {
        "nome": "Colposcopia",
        "preco_centavos": 30000,
        "duracao_min": 40,
        "categoria": "ginecologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "odontologia",
    "nome": "Odontologia",
    "sigla": "OD",
    "cor": "#0284c7",
    "icone_svg": "<path d='M7 4h10a3 3 0 0 1 3 3c0 4-2 5-2.5 9-.3 2.5-2.5 2.5-3 0L12 12l-2.5 4c-.5 2.5-2.7 2.5-3 0C6 12 4 11 4 7a3 3 0 0 1 3-3z'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Tratamentos",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "dente",
        "rotulo": "Dente / região"
      },
      {
        "chave": "plano",
        "rotulo": "Plano odontológico"
      },
      {
        "chave": "cadeira",
        "rotulo": "Cadeira"
      }
    ],
    "servicos": [
      {
        "nome": "Avaliação odontológica",
        "preco_centavos": 12000,
        "duracao_min": 40,
        "categoria": "odontologia"
      },
      {
        "nome": "Limpeza dental",
        "preco_centavos": 18000,
        "duracao_min": 50,
        "categoria": "odontologia"
      },
      {
        "nome": "Restauração",
        "preco_centavos": 22000,
        "duracao_min": 60,
        "categoria": "odontologia"
      },
      {
        "nome": "Extração",
        "preco_centavos": 25000,
        "duracao_min": 60,
        "categoria": "odontologia"
      },
      {
        "nome": "Canal",
        "preco_centavos": 60000,
        "duracao_min": 90,
        "categoria": "odontologia"
      },
      {
        "nome": "Clareamento",
        "preco_centavos": 70000,
        "duracao_min": 90,
        "categoria": "odontologia"
      },
      {
        "nome": "Manutenção de aparelho",
        "preco_centavos": 15000,
        "duracao_min": 30,
        "categoria": "odontologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Atendimento feito",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "fisioterapia",
    "nome": "Fisioterapia",
    "sigla": "FI",
    "cor": "#059669",
    "icone_svg": "<path d='M4 18c4-8 8-12 16-13M4 18h16M8 18c1-4 3-7 6-9'/>",
    "menu": [
      "Principal",
      "Sessões",
      "Evolução",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "regiao",
        "rotulo": "Região tratada"
      },
      {
        "chave": "sessao",
        "rotulo": "Sessão nº"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Avaliação fisioterapêutica",
        "preco_centavos": 15000,
        "duracao_min": 50,
        "categoria": "fisioterapia"
      },
      {
        "nome": "Sessão de fisioterapia",
        "preco_centavos": 12000,
        "duracao_min": 50,
        "categoria": "fisioterapia"
      },
      {
        "nome": "RPG",
        "preco_centavos": 15000,
        "duracao_min": 60,
        "categoria": "fisioterapia"
      },
      {
        "nome": "Pilates clínico",
        "preco_centavos": 13000,
        "duracao_min": 50,
        "categoria": "fisioterapia"
      },
      {
        "nome": "Drenagem pós-operatória",
        "preco_centavos": 14000,
        "duracao_min": 50,
        "categoria": "fisioterapia"
      },
      {
        "nome": "Reabilitação esportiva",
        "preco_centavos": 15000,
        "duracao_min": 60,
        "categoria": "fisioterapia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Sessão feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "psicologia",
    "nome": "Psicologia",
    "sigla": "PS",
    "cor": "#7c3aed",
    "icone_svg": "<circle cx='12' cy='9' r='5'/><path d='M6 21c1-4 11-4 12 0M9 9c1-1.5 5-1.5 6 0'/>",
    "menu": [
      "Principal",
      "Sessões",
      "Acompanhamento",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "formato",
        "rotulo": "Presencial / online"
      },
      {
        "chave": "sessao",
        "rotulo": "Sessão nº"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Sessão de psicoterapia",
        "preco_centavos": 15000,
        "duracao_min": 50,
        "categoria": "psicologia"
      },
      {
        "nome": "Primeira sessão",
        "preco_centavos": 15000,
        "duracao_min": 60,
        "categoria": "psicologia"
      },
      {
        "nome": "Terapia de casal",
        "preco_centavos": 22000,
        "duracao_min": 60,
        "categoria": "psicologia"
      },
      {
        "nome": "Avaliação psicológica",
        "preco_centavos": 20000,
        "duracao_min": 60,
        "categoria": "psicologia"
      },
      {
        "nome": "Sessão online",
        "preco_centavos": 14000,
        "duracao_min": 50,
        "categoria": "psicologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Sessão feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "oftalmologia",
    "nome": "Oftalmologia",
    "sigla": "OF",
    "cor": "#0891b2",
    "icone_svg": "<path d='M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z'/><circle cx='12' cy='12' r='3'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Exames",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "grau",
        "rotulo": "Grau atual"
      },
      {
        "chave": "exame",
        "rotulo": "Exame pedido"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta oftalmológica",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "oftalmologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "oftalmologia"
      },
      {
        "nome": "Exame de vista / refração",
        "preco_centavos": 18000,
        "duracao_min": 30,
        "categoria": "oftalmologia"
      },
      {
        "nome": "Mapeamento de retina",
        "preco_centavos": 22000,
        "duracao_min": 30,
        "categoria": "oftalmologia"
      },
      {
        "nome": "Tonometria",
        "preco_centavos": 10000,
        "duracao_min": 15,
        "categoria": "oftalmologia"
      },
      {
        "nome": "Avaliação pré-cirúrgica",
        "preco_centavos": 30000,
        "duracao_min": 50,
        "categoria": "oftalmologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "neurologia",
    "nome": "Neurologia",
    "sigla": "NE",
    "cor": "#4f46e5",
    "icone_svg": "<circle cx='6' cy='6' r='2.5'/><circle cx='18' cy='8' r='2.5'/><circle cx='10' cy='18' r='2.5'/><path d='M8 7l7.5.5M7 8.5l2 7M16 10l-4.5 6'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Exames",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "queixa",
        "rotulo": "Motivo da consulta"
      },
      {
        "chave": "exame",
        "rotulo": "Exame trazido"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta neurológica",
        "preco_centavos": 30000,
        "duracao_min": 50,
        "categoria": "neurologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 15000,
        "duracao_min": 25,
        "categoria": "neurologia"
      },
      {
        "nome": "Avaliação de memória",
        "preco_centavos": 30000,
        "duracao_min": 60,
        "categoria": "neurologia"
      },
      {
        "nome": "Eletroencefalograma",
        "preco_centavos": 28000,
        "duracao_min": 60,
        "categoria": "neurologia"
      },
      {
        "nome": "Teleconsulta",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "neurologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "endocrinologia",
    "nome": "Endocrinologia",
    "sigla": "EN",
    "cor": "#65a30d",
    "icone_svg": "<path d='M12 3c3 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 3-7 6-11z'/><path d='M9 14h6'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Acompanhamento",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "exame",
        "rotulo": "Exames de sangue"
      },
      {
        "chave": "meta",
        "rotulo": "Meta do tratamento"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta endocrinológica",
        "preco_centavos": 28000,
        "duracao_min": 40,
        "categoria": "endocrinologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 14000,
        "duracao_min": 20,
        "categoria": "endocrinologia"
      },
      {
        "nome": "Acompanhamento de diabetes",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "endocrinologia"
      },
      {
        "nome": "Acompanhamento de tireoide",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "endocrinologia"
      },
      {
        "nome": "Avaliação metabólica",
        "preco_centavos": 28000,
        "duracao_min": 50,
        "categoria": "endocrinologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "urologia",
    "nome": "Urologia",
    "sigla": "UR",
    "cor": "#0369a1",
    "icone_svg": "<path d='M12 3c3 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 3-7 6-11z'/><circle cx='12' cy='14' r='2'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Exames",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "exame",
        "rotulo": "Exame trazido"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      },
      {
        "chave": "sala",
        "rotulo": "Sala"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta urológica",
        "preco_centavos": 28000,
        "duracao_min": 40,
        "categoria": "urologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 14000,
        "duracao_min": 20,
        "categoria": "urologia"
      },
      {
        "nome": "Avaliação de próstata",
        "preco_centavos": 28000,
        "duracao_min": 40,
        "categoria": "urologia"
      },
      {
        "nome": "Ultrassom de vias urinárias",
        "preco_centavos": 25000,
        "duracao_min": 30,
        "categoria": "urologia"
      },
      {
        "nome": "Teleconsulta",
        "preco_centavos": 23000,
        "duracao_min": 40,
        "categoria": "urologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "otorrinolaringologia",
    "nome": "Otorrinolaringologia",
    "sigla": "OT",
    "cor": "#c026d3",
    "icone_svg": "<path d='M7 10a5 5 0 1 1 10 0c0 4-3 5-3 8a3 3 0 0 1-6 0'/><path d='M10 10a2.5 2.5 0 1 1 5 0'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Exames",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "queixa",
        "rotulo": "Ouvido / nariz / garganta"
      },
      {
        "chave": "exame",
        "rotulo": "Exame pedido"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta otorrino",
        "preco_centavos": 25000,
        "duracao_min": 40,
        "categoria": "otorrinolaringologia"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "otorrinolaringologia"
      },
      {
        "nome": "Lavagem de ouvido",
        "preco_centavos": 12000,
        "duracao_min": 20,
        "categoria": "otorrinolaringologia"
      },
      {
        "nome": "Audiometria",
        "preco_centavos": 18000,
        "duracao_min": 40,
        "categoria": "otorrinolaringologia"
      },
      {
        "nome": "Nasofibroscopia",
        "preco_centavos": 30000,
        "duracao_min": 30,
        "categoria": "otorrinolaringologia"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "psiquiatria",
    "nome": "Psiquiatria",
    "sigla": "PQ",
    "cor": "#6d28d9",
    "icone_svg": "<circle cx='12' cy='10' r='6'/><path d='M12 4v3M8 21c1-3 7-3 8 0'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Acompanhamento",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "formato",
        "rotulo": "Presencial / online"
      },
      {
        "chave": "receita",
        "rotulo": "Receita / retorno"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta psiquiátrica",
        "preco_centavos": 30000,
        "duracao_min": 50,
        "categoria": "psiquiatria"
      },
      {
        "nome": "Retorno",
        "preco_centavos": 18000,
        "duracao_min": 30,
        "categoria": "psiquiatria"
      },
      {
        "nome": "Primeira consulta",
        "preco_centavos": 32000,
        "duracao_min": 60,
        "categoria": "psiquiatria"
      },
      {
        "nome": "Teleconsulta",
        "preco_centavos": 28000,
        "duracao_min": 50,
        "categoria": "psiquiatria"
      },
      {
        "nome": "Renovação de receita",
        "preco_centavos": 12000,
        "duracao_min": 15,
        "categoria": "psiquiatria"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  },
  {
    "slug": "nutricao",
    "nome": "Nutrição",
    "sigla": "NU",
    "cor": "#16a34a",
    "icone_svg": "<path d='M12 8c-4-3-9 0-8 5 1 5 5 8 8 8s7-3 8-8c1-5-4-8-8-5z'/><path d='M12 8c0-3 2-4 4-5'/>",
    "menu": [
      "Principal",
      "Consultas",
      "Planos",
      "Caixa"
    ],
    "campos": [
      {
        "chave": "objetivo",
        "rotulo": "Objetivo"
      },
      {
        "chave": "plano",
        "rotulo": "Plano alimentar"
      },
      {
        "chave": "convenio",
        "rotulo": "Convênio / particular"
      }
    ],
    "servicos": [
      {
        "nome": "Consulta nutricional",
        "preco_centavos": 20000,
        "duracao_min": 60,
        "categoria": "nutricao"
      },
      {
        "nome": "Retorno nutricional",
        "preco_centavos": 12000,
        "duracao_min": 40,
        "categoria": "nutricao"
      },
      {
        "nome": "Avaliação corporal / bioimpedância",
        "preco_centavos": 15000,
        "duracao_min": 30,
        "categoria": "nutricao"
      },
      {
        "nome": "Plano alimentar",
        "preco_centavos": 18000,
        "duracao_min": 40,
        "categoria": "nutricao"
      },
      {
        "nome": "Consulta online",
        "preco_centavos": 18000,
        "duracao_min": 50,
        "categoria": "nutricao"
      }
    ],
    "linguagem": {
      "chegou": "Paciente chegou",
      "nao_veio": "Paciente faltou",
      "atendido": "Consulta feita",
      "dia": "pacientes do dia"
    }
  }
];
// Exames específicos de cada especialidade (agendáveis como serviço, preço/duração editáveis).
export const EXAMES_CLINICA = {
  ortopedia:["Raio-X","Ultrassom musculoesquelético","Densitometria óssea"],
  clinica_geral:["Exames laboratoriais (coleta)","Espirometria"],
  pediatria:["Teste do pezinho","Teste da orelhinha","Teste do olhinho"],
  cardiologia:["Eletrocardiograma","Ecocardiograma","Teste ergométrico","Mapa / Holter"],
  dermatologia:["Dermatoscopia","Exame micológico"],
  ginecologia:["Preventivo (Papanicolau)","Ultrassom transvaginal","Ultrassom pélvico","Colposcopia"],
  odontologia:["Radiografia panorâmica","Radiografia periapical","Tomografia odontológica"],
  fisioterapia:["Avaliação postural","Baropodometria"],
  psicologia:["Avaliação neuropsicológica","Testagem psicológica"],
  oftalmologia:["Exame de vista / refração","Fundo de olho","Mapeamento de retina","Tonometria","Campo visual","OCT (tomografia ocular)"],
  neurologia:["Eletroencefalograma","Eletroneuromiografia","Polissonografia"],
  endocrinologia:["Curva glicêmica","Exames de tireoide (coleta)"],
  urologia:["Ultrassom de vias urinárias","Ultrassom de próstata","Urofluxometria","PSA (coleta)"],
  otorrinolaringologia:["Audiometria","Impedanciometria","Nasofibroscopia","Teste vestibular"],
  psiquiatria:["Avaliação cognitiva"],
  nutricao:["Avaliação corporal / bioimpedância","Calorimetria indireta"]
};
for (const esp of ESPECIALIDADES_CLINICA) {
  esp.exames = EXAMES_CLINICA[esp.slug] || [];
  for (const nome of esp.exames)
    if (!esp.servicos.some(s=>s.nome===nome))
      esp.servicos.push({ nome, preco_centavos:15000, duracao_min:30, categoria:esp.slug, exame:true });
}
MODELOS.clinica.especialidades = ESPECIALIDADES_CLINICA;
export function especialidadeClinica(slug){ return ESPECIALIDADES_CLINICA.find(e=>e.slug===String(slug||'').toLowerCase()) || null; }
