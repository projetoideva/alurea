import { dia } from "@/lib/formato";
import type { Canal, Dados, Etapa, Nivel, Origem, Passo } from "./tipos";

/** Dados fictícios. As datas são relativas a hoje para os alertas continuarem coerentes. */
export const CLINICA = "clinica-exemplo";
const c = { clinica_id: CLINICA };

const aniversario = (desloc: number, ano: number) => `${ano}${dia(desloc).slice(4)}`;

type P = [string, string, Origem, number | null, string | null, number | null];
const pacientes = ([
  ["Camila Nogueira", "11900000101", "Instagram", -40, aniversario(3, 1991), null],
  ["Bruno Carvalho", "11900000102", "Google", null, "1986-03-14", null],
  ["Rafael Monteiro", "11900000103", "Indicação", -90, "1979-08-02", -200],
  ["Beatriz Salgado", "11900000104", "Site", -12, aniversario(0, 1995), -15],
  ["Thiago Bastos", "11900000105", "Instagram", null, "1990-05-21", -9],
  ["Patrícia Lemos", "11900000106", "Indicação", -300, "1962-10-30", -20],
  ["Lucas Andrade", "11900000107", "Google", -25, aniversario(9, 1988), -31],
  ["Fernanda Prado", "11900000108", "Parceria", -60, "1993-01-17", -6],
  ["Marcos Teles", "11900000109", "Indicação", -410, "1971-06-25", -250],
  ["Juliana Freitas", "11900000110", "Instagram", -33, "1997-12-02", -45],
  ["Sônia Ribeiro", "11900000111", "Outro", null, aniversario(16, 1958), -320],
  ["Diego Farias", "11900000112", "Site", -8, "1984-04-09", -62],
  ["Helena Couto", "11900000113", "Parceria", -500, "1975-09-12", -205],
  ["André Queiroz", "11900000114", "Google", -18, "1999-02-27", -75],
] as P[]).map(([nome, telefone, origem, cons, nascimento, visita], i) => ({
  ...c, id: `p${i + 1}`, nome, telefone, origem, nascimento,
  email: `${nome.split(" ")[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}@exemplo.com`,
  consentimento_em: cons === null ? null : dia(cons),
  ultima_visita: visita === null ? null : dia(visita),
  criado_em: dia(cons ?? -30),
}));

const passos = (enviados: number, inicio: number): Passo[] =>
  ([
    [1, "WhatsApp", "Agradecer a visita e enviar o resumo do orçamento."],
    [3, "WhatsApp", "Perguntar se ficou alguma dúvida sobre o tratamento."],
    [7, "Ligação", "Ligar para conversar sobre a condição de pagamento."],
    [15, "E-mail", "Enviar orientações sobre o procedimento."],
  ] as [number, Canal, string][]).map(([d, canal, texto], i) => ({
    id: `s${i + 1}`, dia: d, canal, texto, saiu_em: i < enviados ? dia(inicio + d) : null,
  }));

type O = [string, string, Etapa, number, [string, number, number][], number];
const orcamentos = ([
  ["p1", "Harmonização facial", "lead", -12, [["Preenchimento labial", 1, 1800], ["Toxina botulínica", 1, 1200]], 0],
  ["p2", "Facetas em resina, 6 dentes", "lead", -2, [["Faceta em resina", 6, 650]], 0],
  ["p3", "Implante unitário com coroa", "agendada", -4, [["Implante", 1, 3200], ["Coroa em porcelana", 1, 2100]], 0],
  ["p4", "Tratamento de canal e restauração", "agendada", -1, [["Tratamento de canal", 1, 1100], ["Restauração", 1, 380]], 0],
  ["p5", "Clareamento a laser", "compareceu", -3, [["Sessão de clareamento", 2, 740]], 1],
  ["p6", "Prótese protocolo superior", "compareceu", -8, [["Prótese protocolo", 1, 22500], ["Implante", 4, 1900]], 1],
  ["p7", "Alinhadores transparentes", "apresentado", -10, [["Tratamento com alinhadores", 1, 11800]], 3],
  ["p12", "Bioestimulador de colágeno", "apresentado", -5, [["Aplicação de bioestimulador", 3, 2300]], 2],
  ["p8", "Lentes de contato dental", "fechado", -6, [["Lente em porcelana", 8, 1650]], 2],
  ["p10", "Limpeza de pele e peeling", "fechado", -15, [["Limpeza de pele", 2, 280], ["Peeling químico", 3, 450]], 4],
  ["p14", "Aparelho fixo estético", "fechado", -22, [["Instalação do aparelho", 1, 1900], ["Manutenção mensal", 18, 200]], 4],
] as O[]).map(([paciente_id, descricao, etapa, parado, itens, env], i) => ({
  ...c, id: `o${i + 1}`, paciente_id, descricao, etapa, parado_desde: dia(parado),
  responsavel: i % 2 ? "Marina" : "Otávio",
  condicao: i % 3 === 0 ? "Entrada + 10x no cartão" : i % 3 === 1 ? "À vista com 5% de desconto" : "12x no cartão",
  itens: itens.map(([d, quantidade, valor], n) => ({ id: `i${n}`, descricao: d, quantidade, valor })),
  contatos: etapa === "lead"
    ? [{ data: dia(parado), canal: "WhatsApp" as const, texto: "Primeiro contato recebido." }]
    : [
        { data: dia(parado), canal: "WhatsApp" as const, texto: "Conversa sobre o tratamento e próximos passos." },
        { data: dia(parado - 5), canal: "Ligação" as const, texto: "Avaliação combinada por telefone." },
      ],
  followup: passos(env, parado - 1),
}));

const msg = (id: string, direcao: "entrada" | "saida", corpo: string, hora: string) => ({ id, direcao, corpo, hora });

const meses = Array.from({ length: 24 }, (_, i) => {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (23 - i));
  const onda = 1 + 0.12 * Math.sin(i * 1.3) + i * 0.018;
  const leads = Math.round(62 * onda);
  return {
    ...c, id: `m${i}`, mes: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, leads,
    agendadas: Math.round(leads * 0.66), compareceram: Math.round(leads * 0.5),
    apresentados: Math.round(leads * 0.43), fechados: Math.round(leads * (0.17 + 0.002 * i)),
    receita: Math.round(58000 * onda + 2400 * Math.cos(i * 2.1)),
  };
});

const perm = (modulo: string, linhas: [string, string, string, Nivel, boolean?][]) =>
  linhas.map(([acao, nome, descricao, nivel, obrigatorio = false]) => ({ ...c, id: acao, acao, modulo, nome, descricao, nivel, obrigatorio }));

const agora = (minutos: number) => new Date(Date.now() - minutos * 60000).toISOString();

export const mocks: Dados = {
  pacientes,
  orcamentos,
  conversas: [
    { ...c, id: "c1", paciente_id: "p1", canal: "Instagram", status: "aberta", nao_lidas: 2, mensagens: [
      msg("1", "entrada", "Oi! Vi o post sobre preenchimento labial.", "09:12"),
      msg("2", "saida", "Olá, Camila! Posso te explicar como funciona a avaliação?", "09:20"),
      msg("3", "entrada", "Pode sim", "09:41"), msg("4", "entrada", "Vocês atendem no sábado?", "09:42")] },
    { ...c, id: "c2", paciente_id: "p6", canal: "WhatsApp", status: "aberta", nao_lidas: 1, mensagens: [
      msg("1", "saida", "Patrícia, o plano da prótese ficou pronto. Quer que eu te explique as etapas?", "Ontem"),
      msg("2", "entrada", "Quero. Quanto tempo leva entre uma etapa e outra?", "08:05")] },
    { ...c, id: "c3", paciente_id: "p7", canal: "WhatsApp", status: "aguardando", nao_lidas: 0, mensagens: [
      msg("1", "entrada", "Vou conversar em casa e te respondo.", "Seg"),
      msg("2", "saida", "Claro, Lucas. Fico à disposição para qualquer dúvida.", "Seg")] },
    { ...c, id: "c4", paciente_id: "p4", canal: "WhatsApp", status: "aberta", nao_lidas: 3, mensagens: [
      msg("1", "entrada", "Bom dia", "07:50"), msg("2", "entrada", "Preciso remarcar a avaliação de amanhã", "07:50"),
      msg("3", "entrada", "Tem horário na quinta?", "07:51")] },
    { ...c, id: "c5", paciente_id: "p8", canal: "WhatsApp", status: "resolvida", nao_lidas: 0, mensagens: [
      msg("1", "saida", "Fernanda, sua próxima consulta está confirmada para terça, às 14h.", "Sex"),
      msg("2", "entrada", "Perfeito, obrigada!", "Sex")] },
  ],
  reguas: [
    { ...c, id: "r1", nome: "Aniversário", gatilho: "No dia do aniversário", ativa: true, passos: [{ dia: 0, canal: "WhatsApp", texto: "Mensagem de parabéns da equipe." }] },
    { ...c, id: "r2", nome: "Retorno semestral", gatilho: "6 meses sem visita", ativa: true, passos: [
      { dia: 0, canal: "WhatsApp", texto: "Lembrete da revisão periódica." }, { dia: 7, canal: "Ligação", texto: "Ligar para oferecer horários." }] },
    { ...c, id: "r3", nome: "Boas-vindas", gatilho: "Primeira consulta realizada", ativa: false, passos: [
      { dia: 1, canal: "WhatsApp", texto: "Agradecer a visita." }, { dia: 10, canal: "E-mail", texto: "Orientações de cuidado em casa." }] },
  ],
  transacoes: ([
    ["receita", "Lentes de contato, entrada", 4400, -6, -6, "p8"], ["receita", "Aparelho fixo, instalação", 1900, -22, -22, "p14"],
    ["receita", "Peeling químico", 1350, -15, -14, "p10"], ["saida", "Laboratório de prótese", 3150, -11, -11, null],
    ["saida", "Aluguel", 6200, -18, -18, null], ["saida", "Material clínico", 1870, -3, -3, null],
    ["receita", "Clareamento, sessão 1", 740, -3, -3, "p5"], ["receita", "Lentes de contato, parcela 2", 2200, 4, null, "p8"],
    ["receita", "Aparelho, manutenção", 200, 2, null, "p14"], ["receita", "Limpeza de pele", 560, -9, null, "p10"],
    ["receita", "Implante, parcela 3", 1050, -17, null, "p9"], ["saida", "Energia elétrica", 890, 5, null, null],
    ["saida", "Software de imagem", 420, 6, null, null], ["receita", "Lentes de contato, parcela 3", 2200, 34, null, "p8"],
    ["receita", "Prótese parcial, final", 2800, -48, -47, "p13"], ["saida", "Aluguel", 6200, -48, -48, null],
  ] as ["receita" | "saida", string, number, number, number | null, string | null][]).map(
    ([tipo, descricao, valor, data, pago, paciente_id], i) => ({
      ...c, id: `t${i}`, tipo, descricao, valor, data: dia(data), pago_em: pago === null ? null : dia(pago), paciente_id, stone_id: null,
    })),
  repasses: [
    { ...c, id: "rp1", profissional: "Dra. Lívia Moraes", percentual: 40, competencia: meses[23].mes, valor: 7480, status: "pendente" },
    { ...c, id: "rp2", profissional: "Dr. Caio Neves", percentual: 35, competencia: meses[23].mes, valor: 4210, status: "pendente" },
    { ...c, id: "rp3", profissional: "Dra. Lívia Moraes", percentual: 40, competencia: meses[22].mes, valor: 6920, status: "pago" },
    { ...c, id: "rp4", profissional: "Dr. Caio Neves", percentual: 35, competencia: meses[22].mes, valor: 3985, status: "pago" },
  ],
  posvenda: [
    { ...c, id: "v1", paciente_id: "p8", procedimento: "Lentes de contato dental", realizado_em: dia(-6), proximo_contato: dia(-1), retorno_previsto: dia(24), nota: null },
    { ...c, id: "v2", paciente_id: "p10", procedimento: "Peeling químico", realizado_em: dia(-15), proximo_contato: dia(2), retorno_previsto: dia(15), nota: 5 },
    { ...c, id: "v3", paciente_id: "p14", procedimento: "Aparelho fixo estético", realizado_em: dia(-22), proximo_contato: dia(5), retorno_previsto: dia(8), nota: 4 },
    { ...c, id: "v4", paciente_id: "p5", procedimento: "Clareamento a laser", realizado_em: dia(-3), proximo_contato: dia(0), retorno_previsto: dia(4), nota: null },
  ],
  meses,
  criativos: [
    { ...c, id: "k1", tipo: "copy", formato: "Legenda", pedido: "Legenda sobre a importância da revisão semestral", texto: "Seu sorriso também merece uma revisão. A cada seis meses, uma consulta ajuda a encontrar cedo o que ainda é simples de resolver. Fale com a nossa equipe e escolha um horário.", criado_em: dia(-4), custo_creditos: 18, exemplo: false },
    { ...c, id: "k2", tipo: "copy", formato: "WhatsApp", pedido: "Mensagem para quem fez avaliação e não voltou", texto: "Oi! Passando para saber se ficou alguma dúvida sobre a sua avaliação. Se quiser, explico de novo cada etapa com calma.", criado_em: dia(-9), custo_creditos: 18, exemplo: false },
    { ...c, id: "k3", tipo: "imagem", formato: "Carrossel", pedido: "Cinco cuidados depois do clareamento", texto: "Cuidados depois do clareamento", criado_em: dia(-2), custo_creditos: 100, exemplo: false },
    { ...c, id: "k4", tipo: "imagem", formato: "Post quadrado", pedido: "Aviso de horário especial de fim de ano", texto: "Horário especial de fim de ano", criado_em: dia(-7), custo_creditos: 20, exemplo: false },
    { ...c, id: "k5", tipo: "video", formato: "Vertical 9:16", pedido: "Tour rápido pela recepção", texto: "Conheça a nossa recepção", criado_em: dia(-11), custo_creditos: 140, exemplo: false },
  ],
  artigos: [
    { ...c, id: "a1", titulo: "Quando a dor de dente precisa de atendimento rápido", corpo: "Dor intensa, inchaço ou febre são sinais de que vale procurar atendimento sem esperar.\n\nEnquanto aguarda a consulta, evite se automedicar e conte à equipe quando os sintomas começaram.", atualizado_em: dia(-5), status: "publicado", custo_creditos: 60 },
    { ...c, id: "a2", titulo: "O que perguntar na primeira avaliação estética", corpo: "Leve suas dúvidas anotadas. Pergunte sobre indicação, cuidados, tempo de recuperação e alternativas.", atualizado_em: dia(-1), status: "rascunho", custo_creditos: 60 },
  ],
  paginas: [
    { ...c, id: "avaliacao", nome: "Avaliação sem compromisso", modelo: "captacao", status: "rascunho", leads: 0, conteudo: { titulo: "Agende sua avaliação", subtitulo: "Conte o que você gostaria de melhorar e receba um plano explicado passo a passo.", botao: "Quero agendar", beneficios: ["Conversa individual com o profissional", "Plano com etapas e valores claros", "Horários durante a semana"], endereco: "Rua Exemplo, 100, Centro", formulario: true } },
    { ...c, id: "retorno", nome: "Retorno de dezembro", modelo: "reativacao", status: "publicada", leads: 41, conteudo: { titulo: "Faz tempo que você não vem", subtitulo: "Escolha um horário para a sua revisão antes da virada do ano.", botao: "Escolher horário", beneficios: ["Revisão completa", "Lembrete no dia anterior"], endereco: "Rua Exemplo, 100, Centro", formulario: true } },
  ],
  campanhas: [
    { ...c, id: "g1", nome: "Revisão de fim de ano", publico: "Sem visita há mais de 6 meses", destinatarios: 2, mensagem: "Oi! Já faz um tempo desde a sua última revisão. Quer ver os horários desta semana?", status: "concluida", entregues: 2, respostas: 1, criada_em: dia(-14) },
    { ...c, id: "g2", nome: "Dúvidas sobre alinhadores", publico: "Orçamento parado", destinatarios: 3, mensagem: "Oi! Ficou alguma dúvida sobre o seu orçamento?", status: "rascunho", entregues: 0, respostas: 0, criada_em: dia(-1) },
  ],
  parcerias: [
    { ...c, id: "pa1", nome: "Academia Movimento", tipo: "Academia", bairro: "Centro", contato: "Rosana", indicacoes: 14, fechados: 5, ativa: true },
    { ...c, id: "pa2", nome: "Studio Lume", tipo: "Salão de beleza", bairro: "Jardim Sul", contato: "Vitor", indicacoes: 9, fechados: 4, ativa: true },
    { ...c, id: "pa3", nome: "Escola Horizonte", tipo: "Escola", bairro: "Vila Nova", contato: "Denise", indicacoes: 3, fechados: 0, ativa: false },
  ],
  agentes: [
    { ...c, id: "ag1", nome: "Atendimento", funcao: "Responde as primeiras dúvidas e oferece horários de avaliação.", ativo: true, aguardando: 1, acoes_semana: 38 },
    { ...c, id: "ag2", nome: "Follow-up", funcao: "Encontra orçamentos parados e prepara o próximo contato.", ativo: true, aguardando: 2, acoes_semana: 12 },
    { ...c, id: "ag3", nome: "Conteúdo", funcao: "Sugere pautas, legendas e artigos para o mês.", ativo: false, aguardando: 0, acoes_semana: 0 },
    { ...c, id: "ag4", nome: "Financeiro", funcao: "Avisa sobre parcelas vencidas e o que vence na semana.", ativo: true, aguardando: 0, acoes_semana: 7 },
  ],
  permissoes: [
    ...perm("Gestão", [
      ["resumir", "Resumir o que mudou", "Lê os dados da tela e escreve um resumo.", "direto"],
      ["mover_etapa", "Mover paciente no funil", "Troca a etapa do orçamento.", "direto"],
      ["criar_followup", "Criar follow-up", "Agenda contatos para orçamentos parados.", "confirma"],
      ["alterar_repasse", "Alterar repasse de dentista", "Muda percentual ou valor de um repasse.", "confirma", true]]),
    ...perm("Suporte", [
      ["responder_conversa", "Responder conversa", "Envia mensagem a um paciente.", "confirma"],
      ["excluir_paciente", "Excluir paciente da base", "Remove o cadastro e o histórico.", "confirma", true]]),
    ...perm("Marketing", [
      ["gerar_conteudo", "Gerar conteúdo", "Cria textos, imagens e vídeos com créditos.", "confirma"],
      ["disparar_campanha", "Disparar campanha em massa", "Envia mensagem para vários pacientes.", "confirma", true]]),
    ...perm("Conexões", [
      ["conectar_google", "Conectar Google Agenda", "O dono autoriza na própria conta Google.", "orienta", true],
      ["conectar_whatsapp", "Conectar WhatsApp", "A Meta envia um código para o número da clínica.", "orienta", true]]),
  ],
  atividades: [
    { ...c, id: "at1", ator: "Agente Follow-up", acao: "Preparou um follow-up", alvo: "Lucas Andrade", nivel: "confirma", aprovada_por: "Marina", quando: agora(95) },
    { ...c, id: "at2", ator: "Agente Financeiro", acao: "Resumiu os vencimentos da semana", alvo: "Financeiro", nivel: "direto", aprovada_por: null, quando: agora(260) },
    { ...c, id: "at3", ator: "Assistente", acao: "Orientou a conexão do WhatsApp", alvo: "Conexões", nivel: "orienta", aprovada_por: null, quando: agora(1500) },
  ],
  conexoes: [
    { ...c, id: "x1", provedor: "WhatsApp", status: "desconectado", erro_ultimo: null },
    { ...c, id: "x2", provedor: "Google Agenda", status: "desconectado", erro_ultimo: null },
    { ...c, id: "x3", provedor: "Stone", status: "desconectado", erro_ultimo: null },
  ],
  creditos: [
    { ...c, id: "l1", origem: "Créditos do plano", quantidade: 10000, data: dia(-27) },
    { ...c, id: "l2", origem: "Mensagens e agentes", quantidade: -1640, data: dia(-5) },
    { ...c, id: "l3", origem: "Conteúdo de marketing", quantidade: -416, data: dia(-1) },
  ],
};
