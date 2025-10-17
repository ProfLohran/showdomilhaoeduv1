// questions.js — v6 (96 estudos de caso únicos, sem nome da escola)
// Caso descreve "Nota provável". Alternativas = planos de correção para chegar a Ótimo (5).
// Campos: criterio, desc, q, opts[4], answer (sempre 0), feedback[4], hint, difficulty.

export const QBANK = (() => {
  const bank = [];
  const TARGET = 96;

  // ===== util =====
  const teams = [
    "Alfa","Beta","Gama","Delta","Epsilon","Omega","Lince","Fênix","Aster","Quantum","Nexus","Orion","Sirius","Vega","Polaris","Draco",
    "Aurora","Atlas","Cometa","Vórtice","Zenith","Gaia","Hércules","Ícaro","Lótus","Midas","Náutilo","Pulsar","Quasar","Raptor",
    "Sagitta","Titan","Umbra","Vulcano","Warden","Xenon","Yara","Zeus","Argos","Boreal","Cronos","Da Vinci","Eureka","Falcão","Golem","Helios","Hydra"
  ];
  const cities = [
    "Manaus-AM","Belém-PA","Macapá-AP","São Luís-MA","Fortaleza-CE","Natal-RN","Recife-PE","Maceió-AL","Aracaju-SE","Salvador-BA",
    "Vitória-ES","Rio de Janeiro-RJ","São Paulo-SP","Campinas-SP","Santos-SP","Curitiba-PR","Florianópolis-SC","Porto Alegre-RS",
    "Campo Grande-MS","Cuiabá-MT","Goiânia-GO","Brasília-DF","Uberlândia-MG","Belo Horizonte-MG"
  ];
  const themes = [
    "Fila do refeitório","Desperdício da merenda","Transporte escolar","Bullying e mediação","Leitura na biblioteca",
    "Carona solidária entre alunos","Horta escolar inteligente","Coleta seletiva","Acessibilidade nas salas",
    "Uso de bebedouros","Economia de energia","Aplicativo de reforço","Acolhimento de alunos novos",
    "Segurança no entorno","Alerta de chuvas no trajeto","Combate ao mosquito","Apoio à saúde mental",
    "Mapa de rampas e corrimãos","Feira de ciências digital","Agendamento da quadra","Reserva do laboratório",
    "Gamificação das tarefas","Laboratório de robótica","Feira de profissões"
  ];
  const constraints = [
    "sem Wi-Fi no pátio","com orçamento de R$ 300","proibido instalar apps nos celulares dos alunos",
    "com apenas 1 hora livre por dia","com laboratório lotado às quartas","usando apenas materiais recicláveis",
    "com bloqueio de sites externos","com uso de dados móveis limitado","sem tomadas próximas ao refeitório",
    "com sala multiuso agendada por terceiros"
  ];
  const personas = [
    "Ana (6º ano)","João (9º ano)","Marina (1ª série EM)","Carlos (2º ano EM)","Beatriz (8º ano)","Rafael (7º ano)",
    "Sr. Roberto (gestor)","Profa. Lúcia (português)","Tereza (merendeira)","Vigilante Paulo"
  ];
  let ti = 0, ci = 0, hi = 0, pi = 0;
  const next = (arr, iRef) => arr[(iRef++) % arr.length];

  const gradeLabel = g =>
    g===5 ? "Ótimo (5)" :
    g===4 ? "Bom (4)" :
    g===3 ? "Regular (3)" :
    g===2 ? "Insuficiente (2)" : "Não entregue (1)";
  const diffByGrade = g => (g<=2 ? "easy" : g===3 ? "med" : "hard");

  const joinNeeds = arr => arr
    .filter(Boolean)
    .map((s,i)=> i===arr.length-1 && i>0 ? `e ${s}` : s)
    .join(arr.length>2?", ":" ");

  // Gera alternativas: correta corrige TODAS lacunas; 2 parciais; 1 distração
  function buildOptionsFromGaps(gaps, dictionary, steps) {
    const uniq = [...new Set(gaps)].filter(Boolean);
    if (uniq.length===0) {
      const opts = [
        "Consolidar o que já atingiu 5/5 em checklists/roteiros e repetir no próximo ciclo.",
        "Mudar tudo de última hora sem aprendizado documentado.",
        "Focar só em estética sem evidências do processo.",
        "Reduzir escopo para “facilitar”, sem justificativa."
      ];
      const fb = [
        "Perfeito: padronize suas práticas vencedoras (checklists e critérios).",
        "Ruim: alterações aleatórias arriscam sua nota.",
        "Incompleto: estética sem processo não sustenta 5.",
        "Fraco: diminuir o escopo não corrige causas."
      ];
      return { opts, answer: 0, feedback: fb };
    }
    const full = uniq.map(k => dictionary[k]);
    const correct = `Corrigir ${joinNeeds(full)} de uma vez, aplicando já no próximo ciclo.`;
    const half1 = uniq.filter((_,i)=> i%2===0);
    const half2 = uniq.filter((_,i)=> i%2===1); if(!half2.length) half2.push(uniq[0]);
    const p1 = `Corrigir apenas ${joinNeeds(half1.map(k=>dictionary[k]))} e manter o restante como está.`;
    const p2 = `Corrigir só ${joinNeeds(half2.map(k=>dictionary[k]))}, deixando outras pendências para depois.`;
    const bad = `Priorizar tarefas periféricas sem atacar ${joinNeeds(full)}.`;

    const how = uniq.map(k => `• ${dictionary[k]} ➜ ${steps[k]}`).join("\n");
    const fb0 = `Excelente — isso elimina todas as lacunas e leva ao 5/5.\n${how}`;
    const fb1 = `Boa, mas não chega a 5: ainda falta ${joinNeeds(uniq.filter(k=>!half1.includes(k)).map(k=>dictionary[k]))}.`;
    const fb2 = `Parcial: falta atacar ${joinNeeds(uniq.filter(k=>!half2.includes(k)).map(k=>dictionary[k]))} para alcançar 5.`;
    const fb3 = `Não resolve as causas — sem corrigir ${joinNeeds(full)} a nota não sobe.`;
    return { opts:[correct,p1,p2,bad], answer:0, feedback:[fb0,fb1,fb2,fb3] };
  }

  // Pequeno helper narrativo (sem escola)
  function contextLine() {
    const team = next(teams, ti++);
    const city = next(cities, ci++);
    const theme = next(themes, hi++);
    const cons = next(constraints, hi++);
    const persona = next(personas, pi++);
    return { team, city, theme, cons, persona };
  }

  // ===== 1) DESIGN THINKING — ENTREVISTAS (10) =====
  const descEnt = "Entrevistas: 3+ pessoas, 9+ respostas, perguntas profundas e múltiplos perfis.";
  const dictEnt = {
    quantidade: "≥3 pessoas e ≥9 respostas",
    profundidade: "perguntas abertas + follow-ups",
    diversidade: "múltiplos perfis (usuário, responsável, stakeholder)"
  };
  const stepsEnt = {
    quantidade: "Agendar até alcançar 3+ pessoas e 9+ respostas registradas.",
    profundidade: "Usar porquês/como/quando e follow-ups para causas.",
    diversidade: "Variar os perfis (aluno, professor, gestão, família)."
  };
  const entScenarios = [
    {p:2,a:7,deep:true,div:false},
    {p:3,a:8,deep:true,div:true},
    {p:1,a:3,deep:false,div:false},
    {p:3,a:10,deep:false,div:true},
    {p:4,a:12,deep:true,div:false},
    {p:2,a:5,deep:false,div:true},
    {p:3,a:9,deep:true,div:true},  // 5/5
    {p:2,a:6,deep:false,div:false},
    {p:5,a:15,deep:true,div:true}, // 5/5
    {p:3,a:9,deep:false,div:false}
  ];
  function gradeEnt(s){
    if (s.p>=3 && s.a>=9 && s.deep && s.div) return 5;
    if (s.p>=3 && s.a>=9 && (s.deep||s.div)) return 4;
    if (s.p>=2 && s.a>=6) return 3;
    if (s.p>=1) return 2;
    return 1;
  }
  entScenarios.forEach(s=>{
    const g = gradeEnt(s);
    const gaps = [];
    if (s.p<3 || s.a<9) gaps.push("quantidade");
    if (!s.deep) gaps.push("profundidade");
    if (!s.div) gaps.push("diversidade");
    const {team,city,theme,cons,persona} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictEnt, stepsEnt);
    const q = `Equipe ${team} — ${city}
Desafio: ${theme} (${cons}).
${persona} relatou “o problema piora nos intervalos”. A equipe entrevistou ${s.p} pessoa(s), obteve ${s.a} respostas; perguntas ${s.deep?"profundas":"superficiais"}; perfis ${s.div?"diversificados":"pouco diversos"}.
Nota provável: ${gradeLabel(g)}.
O que fazer AGORA para garantir Ótimo (5)?`;
    bank.push({ criterio:"Design Thinking — Entrevistas", desc:descEnt, q, opts, answer, feedback, hint:"Ataque quantidade + profundidade + diversidade.", difficulty: diffByGrade(g) });
  });

  // ===== 2) DESIGN THINKING — PESQUISAS (10) =====
  const descPesq = "Pesquisas: fontes seguras/variadas, atuais, com análise crítica.";
  const dictPesq = {
    confiabilidade: "fontes confiáveis (oficiais/peer-review)",
    variedade: "combinar fontes oficiais, acadêmicas e setoriais",
    atualidade: "materiais recentes (≤5 anos) com data citada",
    critica: "analisar método, viés e relevância"
  };
  const stepsPesq = {
    confiabilidade: "Trocar blogs/Wiki por IBGE, ministérios, artigos e relatórios.",
    variedade: "Incluir ao menos 3 tipos de fonte (oficial, artigo, setorial).",
    atualidade: "Priorizar materiais dos últimos 3–5 anos e registrar a data.",
    critica: "Explicar por que cada fonte é válida para o problema."
  };
  const pesqScenarios = [
    {safe:false,diverse:false,upToDate:false,crit:false},
    {safe:true, diverse:false,upToDate:false,crit:false},
    {safe:true, diverse:true, upToDate:false,crit:true},
    {safe:true, diverse:false,upToDate:true, crit:false},
    {safe:false,diverse:true, upToDate:true, crit:false},
    {safe:true, diverse:true, upToDate:true,  crit:false},
    {safe:true, diverse:true, upToDate:true,  crit:true}, // 5/5
    {safe:true, diverse:false,upToDate:true,  crit:true},
    {safe:true, diverse:true, upToDate:false, crit:false},
    {safe:false,diverse:false,upToDate:true,  crit:false}
  ];
  function gradePesq(s){
    if (s.safe && s.diverse && s.upToDate && s.crit) return 5;
    if (s.safe && s.upToDate && (s.diverse||s.crit)) return 4;
    if (s.safe || s.upToDate) return 3;
    return 2;
  }
  pesqScenarios.forEach(s=>{
    const g = gradePesq(s);
    const gaps=[];
    if(!s.safe) gaps.push("confiabilidade");
    if(!s.diverse) gaps.push("variedade");
    if(!s.upToDate) gaps.push("atualidade");
    if(!s.crit) gaps.push("critica");
    const {team,city,theme,cons,persona} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictPesq, stepsPesq);
    const q = `Equipe ${team} — ${city}
Desafio: ${theme} (${cons}).
Pesquisa baseada em fontes ${s.safe?"confiáveis":"duvidosas"}, ${s.diverse?"variadas":"pouco variadas"}, ${s.upToDate?"atuais":"desatualizadas"} e ${s.crit?"com":"sem"} análise crítica.
Nota provável: ${gradeLabel(g)}.
O que precisa fazer para garantir 5/5?`;
    bank.push({ criterio:"Design Thinking — Pesquisas", desc:descPesq, q, opts, answer, feedback, hint:"Confiáveis + variadas + atuais + justificadas.", difficulty: diffByGrade(g) });
  });

  // ===== 3) DESIGN THINKING — Pensamento Crítico (10) =====
  const descPC = "Pensamento crítico: ligar dados→insights→decisões; análise de causa; coerência.";
  const dictPC = {
    conexao: "vincular dados a insights e decisões",
    profundidade: "ir além do óbvio (causa-raiz, 5 Porquês)",
    coerencia: "estrutura lógica e coesa da argumentação"
  };
  const stepsPC = {
    conexao: "Para cada insight, cite a evidência e a decisão tomada.",
    profundidade: "Aplique 5 Porquês e compare alternativas antes da escolha.",
    coerencia: "Organize em problema→evidências→opções→critérios→escolha."
  };
  const pcScenarios = [
    {conn:false,depth:false,coh:false},
    {conn:true, depth:false,coh:false},
    {conn:false,depth:true, coh:false},
    {conn:false,depth:false,coh:true},
    {conn:true, depth:true, coh:false},
    {conn:true, depth:false,coh:true},
    {conn:false,depth:true, coh:true},
    {conn:true, depth:true, coh:true}, // 5/5
    {conn:true, depth:false,coh:false},
    {conn:false,depth:true, coh:false}
  ];
  function gradePC(s){
    if (s.conn && s.depth && s.coh) return 5;
    if ((s.conn && s.depth) || (s.conn && s.coh) || (s.depth && s.coh)) return 4;
    if (s.conn || s.depth || s.coh) return 3;
    return 2;
  }
  pcScenarios.forEach(s=>{
    const g = gradePC(s);
    const gaps=[];
    if(!s.conn) gaps.push("conexao");
    if(!s.depth) gaps.push("profundidade");
    if(!s.coh) gaps.push("coerencia");
    const {team,city,theme,cons,persona} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictPC, stepsPC);
    const q = `Equipe ${team} — ${city}
Desafio: ${theme}. ${persona} trouxe depoimentos.
A equipe ${s.conn?"liga dados a decisões":"não mostra ligação dados→decisões"}, ${s.depth?"analisa causa-raiz":"fica no senso comum"} e a estrutura está ${s.coh?"coesa":"confusa"}.
Nota provável: ${gradeLabel(g)}.
O que fazer para garantir Ótimo (5)?`;
    bank.push({ criterio:"Design Thinking — Pensamento Crítico", desc:descPC, q, opts, answer, feedback, hint:"Conecte evidência→decisão e organize a lógica.", difficulty: diffByGrade(g) });
  });

  // ===== 4) DESIGN THINKING — Originalidade e Inovação (10) =====
  const descOri = "Originalidade: autoria, diferencial claro e adaptação à persona/contexto.";
  const dictOri = {
    autoria: "explicitar autoria (sem cópia)",
    diferencial: "mostrar o diferencial vs. soluções existentes",
    adaptacao: "ajustar à persona e ao contexto real"
  };
  const stepsOri = {
    autoria: "Registre referências e decisões; evite replicar sem adaptação.",
    diferencial: "Compare com 2 soluções e evidencie seu ganho concreto.",
    adaptacao: "Ajuste fluxos/requisitos às necessidades da persona."
  };
  const oriScenarios = [
    {copy:true, unique:false, fit:false},
    {copy:false,unique:false, fit:false},
    {copy:false,unique:true,  fit:false},
    {copy:false,unique:false, fit:true},
    {copy:false,unique:true,  fit:true}, // 5/5
    {copy:true, unique:true,  fit:false},
    {copy:true, unique:false, fit:true},
    {copy:false,unique:true,  fit:false},
    {copy:false,unique:false, fit:true},
    {copy:true, unique:false, fit:false}
  ];
  function gradeOri(s){
    if (!s.copy && s.unique && s.fit) return 5;
    if (!s.copy && (s.unique || s.fit)) return 4;
    if (!s.copy) return 3;
    return 2;
  }
  oriScenarios.forEach(s=>{
    const g = gradeOri(s);
    const gaps=[];
    if(s.copy) gaps.push("autoria");
    if(!s.unique) gaps.push("diferencial");
    if(!s.fit) gaps.push("adaptacao");
    const {team,city,theme,cons,persona} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictOri, stepsOri);
    const q = `Equipe ${team} — ${city}
Desafio: ${theme} (${cons}).
A proposta é ${s.copy?"cópia de app existente":"autoral"}, ${s.unique?"com diferencial":"sem diferencial"} e ${s.fit?"adequada":"pouco adaptada"} à persona ${persona}.
Nota provável: ${gradeLabel(g)}.
O que fazer para garantir 5/5?`;
    bank.push({ criterio:"Design Thinking — Originalidade e Inovação", desc:descOri, q, opts, answer, feedback, hint:"Explique diferencial, autoria e ajuste à persona.", difficulty: diffByGrade(g) });
  });

  // ===== 5) PITCH — Organização da equipe (8) =====
  const descOrg = "Pitch: roteiro, papéis e transições ensaiadas.";
  const dictOrg = {
    roteiro: "roteiro com checkpoints e tempo por seção",
    papeis: "papéis e responsabilidades claros",
    transicoes: "transições ensaiadas entre falas"
  };
  const stepsOrg = {
    roteiro: "Divida em blocos (problema, prova, solução, impacto) e marque tempos.",
    papeis: "Defina quem fala o quê e quem responde quais perguntas.",
    transicoes: "Ensaiem passagens com ordem e sinais, sem sobreposição."
  };
  const orgScenarios = [
    {script:false,roles:false,trans:false},
    {script:true, roles:false,trans:false},
    {script:false,roles:true, trans:false},
    {script:false,roles:false,trans:true},
    {script:true, roles:true, trans:false},
    {script:true, roles:false,trans:true},
    {script:false,roles:true, trans:true},
    {script:true, roles:true, trans:true} // 5/5
  ];
  function gradeOrg(s){
    if (s.script && s.roles && s.trans) return 5;
    if ((s.script && s.roles) || (s.script && s.trans) || (s.roles && s.trans)) return 4;
    if (s.script || s.roles || s.trans) return 3;
    return 2;
  }
  orgScenarios.forEach(s=>{
    const g = gradeOrg(s);
    const gaps=[];
    if(!s.script) gaps.push("roteiro");
    if(!s.roles) gaps.push("papeis");
    if(!s.trans) gaps.push("transicoes");
    const {team,city,theme} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictOrg, stepsOrg);
    const q = `Pitch da equipe ${team} — ${city} sobre ${theme}.
Roteiro ${s.script?"definido":"improvisado"}, papéis ${s.roles?"claros":"confusos"} e transições ${s.trans?"fluídas":"truncadas"}.
Nota provável: ${gradeLabel(g)}.
O que fazer para garantir Ótimo (5)?`;
    bank.push({ criterio:"Pitch — Organização da equipe", desc:descOrg, q, opts, answer, feedback, hint:"Roteiro + papéis + transições ensaiadas.", difficulty: diffByGrade(g) });
  });

  // ===== 6) PITCH — Domínio oral & Persuasão (8) =====
  const descDom = "Domínio & persuasão: clareza, evidências e Q&A.";
  const dictDom = {
    clareza: "narrativa clara (problema→prova→solução→benefício)",
    evidencias: "usar evidências (dados/entrevistas) na fala",
    qa: "treinar Q&A com perguntas difíceis"
  };
  const stepsDom = {
    clareza: "Reescreva abertura e fecho com proposta de valor objetiva.",
    evidencias: "Inclua 2 dados fortes (fonte/data) que sustentem a tese.",
    qa: "Simule 5 perguntas críticas e roteirize respostas."
  };
  const domScenarios = [
    {clear:false,evi:false,qa:false},
    {clear:true, evi:false,qa:false},
    {clear:false,evi:true, qa:false},
    {clear:false,evi:false,qa:true},
    {clear:true, evi:true, qa:false},
    {clear:true, evi:false,qa:true},
    {clear:false,evi:true, qa:true},
    {clear:true, evi:true, qa:true} // 5/5
  ];
  function gradeDom(s){
    if (s.clear && s.evi && s.qa) return 5;
    if ((s.clear && s.evi) || (s.clear && s.qa) || (s.evi && s.qa)) return 4;
    if (s.clear || s.evi || s.qa) return 3;
    return 2;
  }
  domScenarios.forEach(s=>{
    const g = gradeDom(s);
    const gaps=[];
    if(!s.clear) gaps.push("clareza");
    if(!s.evi) gaps.push("evidencias");
    if(!s.qa) gaps.push("qa");
    const {team,city,theme} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictDom, stepsDom);
    const q = `No pitch da ${team} — ${city} sobre ${theme}, a fala foi ${s.clear?"clara":"confusa"}, ${s.evi?"com dados":"sem dados"} e o Q&A ${s.qa?"bem treinado":"fraco"}.
Nota provável: ${gradeLabel(g)}.
Qual plano garante 5/5?`;
    bank.push({ criterio:"Pitch — Domínio oral e Persuasão", desc:descDom, q, opts, answer, feedback, hint:"Clareza + evidências + Q&A.", difficulty: diffByGrade(g) });
  });

  // ===== 7) PITCH — Tempo (8) =====
  const descTempo = "Tempo: cumprir tempo e cobrir pontos-chave.";
  const dictTempo = {
    marcacao: "roteiro com tempo por seção",
    cortes: "cortes de conteúdo supérfluo",
    ensaio: "ensaios cronometrados (2–3x)"
  };
  const stepsTempo = {
    marcacao: "Distribua 30s problema, 40s solução, 30s impacto, 20s Q&A (exemplo).",
    cortes: "Remova exemplos/telas redundantes sem perder a essência.",
    ensaio: "Cronometrem e ajustem até sobrar 10s de folga."
  };
  const tempoScenarios = [
    {onTime:false,covered:false},
    {onTime:true, covered:false},
    {onTime:false,covered:true},
    {onTime:true, covered:true}, // 5/5
    {onTime:false,covered:false},
    {onTime:true, covered:false},
    {onTime:false,covered:true},
    {onTime:true, covered:true}  // 5/5
  ];
  function gradeTempo(s){
    if (s.onTime && s.covered) return 5;
    if (s.onTime || s.covered) return 4;
    return 2;
  }
  tempoScenarios.forEach(s=>{
    const g = gradeTempo(s);
    const gaps=[];
    if(!s.onTime){ gaps.push("marcacao"); gaps.push("ensaio"); }
    if(!s.covered){ gaps.push("cortes"); }
    const {team,city,theme} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictTempo, stepsTempo);
    const q = `Apresentação da ${team} — ${city} sobre ${theme}: ${s.onTime?"dentro do tempo":"estourou/faltou tempo"} e ${s.covered?"cobriu":"não cobriu"} pontos-chave.
Nota provável: ${gradeLabel(g)}.
O que fazer para garantir Ótimo (5)?`;
    bank.push({ criterio:"Pitch — Tempo", desc:descTempo, q, opts, answer, feedback, hint:"Marcação por seção + cortes + ensaio.", difficulty: diffByGrade(g) });
  });

  // ===== 8) PROTÓTIPO DIGITAL — Modelagem & UX (10) =====
  const descUX = "Modelagem & UX: persona, testes de usabilidade e interface clara.";
  const dictUX = {
    persona: "definir persona e critérios de sucesso",
    usabilidade: "testar com 3 usuários e corrigir fricções",
    interface: "interface clara (rótulos, contraste, hierarquia)"
  };
  const stepsUX = {
    persona: "Escreva 1 persona com tarefas e metas (como saber que funcionou).",
    usabilidade: "Aplique teste-tarefa e corrija pontos confusos.",
    interface: "Ajuste rótulos, agrupamento e contraste para leitura rápida."
  };
  const uxScenarios = [
    {per:false,usa:false,ui:false},
    {per:true, usa:false,ui:false},
    {per:false,usa:true, ui:false},
    {per:false,usa:false,ui:true},
    {per:true, usa:true, ui:false},
    {per:true, usa:false,ui:true},
    {per:false,usa:true, ui:true},
    {per:true, usa:true, ui:true}, // 5/5
    {per:true, usa:false,ui:false},
    {per:false,usa:true, ui:false}
  ];
  function gradeUX(s){
    if (s.per && s.usa && s.ui) return 5;
    if ((s.per && s.usa) || (s.per && s.ui) || (s.usa && s.ui)) return 4;
    if (s.per || s.usa || s.ui) return 3;
    return 2;
  }
  uxScenarios.forEach(s=>{
    const g = gradeUX(s);
    const gaps=[];
    if(!s.per) gaps.push("persona");
    if(!s.usa) gaps.push("usabilidade");
    if(!s.ui) gaps.push("interface");
    const {team,city,theme,cons,persona} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictUX, stepsUX);
    const q = `Protótipo da ${team} — ${city} para ${theme} (${cons}).
${s.per?"Persona definida":"Sem persona"}, ${s.usa?"testes feitos":"sem testes"}, ${s.ui?"UI clara":"UI confusa"}. ${persona} errou passos simples no fluxo.
Nota provável: ${gradeLabel(g)}.
O que fazer para garantir 5/5?`;
    bank.push({ criterio:"Protótipo Digital — Modelagem e UX", desc:descUX, q, opts, answer, feedback, hint:"Persona + testes + ajustes de UI.", difficulty: diffByGrade(g) });
  });

  // ===== 9) PROTÓTIPO DIGITAL — Storyboard (10) =====
  const descSB = "Storyboard: conectar achados da pesquisa às telas/fluxos do protótipo.";
  const dictSB = {
    conexao: "mostrar como cada insight gerou uma tela/decisão",
    registros: "registrar passos, versões e justificativas"
  };
  const stepsSB = {
    conexao: "Para cada insight, anote a tela/fluxo criado com a razão.",
    registros: "Fotografe rascunhos, versões e escreva as escolhas de design."
  };
  const sbScenarios = [
    {conn:false,reg:false},
    {conn:true, reg:false},
    {conn:false,reg:true},
    {conn:true, reg:true}, // 5/5
    {conn:false,reg:false},
    {conn:true, reg:false},
    {conn:false,reg:true},
    {conn:true, reg:true}, // 5/5
    {conn:false,reg:false},
    {conn:true, reg:false}
  ];
  function gradeSB(s){
    if (s.conn && s.reg) return 5;
    if (s.conn || s.reg) return 4;
    return 2;
  }
  sbScenarios.forEach(s=>{
    const g = gradeSB(s);
    const gaps=[];
    if(!s.conn) gaps.push("conexao");
    if(!s.reg) gaps.push("registros");
    const {team,city,theme} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictSB, stepsSB);
    const q = `Storyboard da ${team} — ${city} para ${theme}.
${s.conn?"Há relação clara pesquisa→telas":"As telas parecem soltas da pesquisa"}, e os ${s.reg?"registros estão completos":"registros do processo são escassos"}.
Nota provável: ${gradeLabel(g)}.
Qual ação garante 5/5?`;
    bank.push({ criterio:"Protótipo Digital — Storyboard", desc:descSB, q, opts, answer, feedback, hint:"Relacione cada insight a uma tela e registre versões.", difficulty: diffByGrade(g) });
  });

  // ===== 10) PROTÓTIPO DIGITAL — Impacto & Sustentabilidade (12) =====
  const descImp = "Impacto & Sustentabilidade: relevância, métrica de impacto, escalabilidade e ESG.";
  const dictImp = {
    relevancia: "alinhar diretamente ao problema real",
    impacto: "definir métrica e medir antes→depois",
    escala: "planejar replicação (piloto→outras turmas/escolas)",
    esg: "incorporar práticas ESG (acessibilidade, dados, materiais)"
  };
  const stepsImp = {
    relevancia: "Descreva o problema com dados locais e persona alvo.",
    impacto: "Escolha 1 métrica (tempo, custo, acesso) e mensure.",
    escala: "Detalhe como replicar em outro contexto e recursos mínimos.",
    esg: "Adote acessibilidade, privacidade e materiais responsáveis."
  };
  const impScenarios = [
    {rel:false,imp:false,esc:false,esg:false},
    {rel:true, imp:false,esc:false,esg:false},
    {rel:true, imp:true, esc:false,esg:false},
    {rel:true, imp:false,esc:true, esg:false},
    {rel:true, imp:true, esc:true, esg:false},
    {rel:true, imp:true, esc:false,esg:true },
    {rel:true, imp:true, esc:true, esg:true }, // 5/5
    {rel:false,imp:true, esc:true, esg:false},
    {rel:true, imp:false,esc:false,esg:true },
    {rel:false,imp:true, esc:false,esg:true },
    {rel:true, imp:true, esc:true, esg:false},
    {rel:true, imp:false,esc:true, esg:true }
  ];
  function gradeImp(s){
    const n = [s.rel,s.imp,s.esc,s.esg].filter(Boolean).length;
    if (n===4) return 5;
    if (n===3) return 4;
    if (n>=1)  return 3;
    return 2;
  }
  impScenarios.forEach(s=>{
    const g = gradeImp(s);
    const gaps=[];
    if(!s.rel) gaps.push("relevancia");
    if(!s.imp) gaps.push("impacto");
    if(!s.esc) gaps.push("escala");
    if(!s.esg) gaps.push("esg");
    const {team,city,theme,cons} = contextLine();
    const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictImp, stepsImp);
    const q = `Solução da ${team} — ${city} para ${theme} (${cons}).
${s.rel?"Relevante":"Pouco alinhada"} ao problema, ${s.imp?"com métrica de impacto":"sem métrica de impacto"}, ${s.esc?"com plano de escala":"sem plano de escala"} e ESG ${s.esg?"considerado":"ausente"}.
Nota provável: ${gradeLabel(g)}.
O que fazer para garantir 5/5?`;
    bank.push({ criterio:"Protótipo Digital — Impacto e Sustentabilidade", desc:descImp, q, opts, answer, feedback, hint:"Defina métrica, escala e ESG com clareza.", difficulty: diffByGrade(g) });
  });

  // ===== sanidade: garantir EXACT 96 e enredos únicos (sem clones) =====
  if (bank.length !== TARGET) {
    const need = TARGET - bank.length;
    for (let i=0; i<need; i++) {
      const {team,city,theme,cons,persona} = contextLine();
      const s = {p:2+i%3,a:5+2*(i%3),deep: i%2===0, div: i%3===0};
      const g = gradeEnt(s);
      const gaps=[]; if (s.p<3||s.a<9) gaps.push("quantidade"); if(!s.deep) gaps.push("profundidade"); if(!s.div) gaps.push("diversidade");
      const {opts,answer,feedback} = buildOptionsFromGaps(gaps, dictEnt, stepsEnt);
      const q = `Equipe ${team} — ${city}
Desafio: ${theme} (${cons}). ${persona} relatou filas aos montes.
Entrevistaram ${s.p} pessoa(s), ${s.a} respostas; perguntas ${s.deep?"profundas":"superficiais"}; perfis ${s.div?"diversos":"pouco diversos"}.
Nota provável: ${gradeLabel(g)}.
Como garantir 5/5 no próximo ciclo?`;
      bank.push({ criterio:"Design Thinking — Entrevistas", desc:descEnt, q, opts, answer, feedback, hint:"Quantidade + diversidade + profundidade.", difficulty: diffByGrade(g) });
    }
  }

  return bank;
})();
