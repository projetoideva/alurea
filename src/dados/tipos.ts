/** Todo registro pertence a uma clínica. No banco, clinica_id é a base da política de RLS. */
export interface Registro { id: string; clinica_id: string }

export type Etapa = "lead" | "agendada" | "compareceu" | "apresentado" | "fechado";
export type Canal = "WhatsApp" | "Ligação" | "E-mail";
export type Origem = "Instagram" | "Google" | "Indicação" | "Site" | "Parceria" | "Outro";
export type Nivel = "direto" | "confirma" | "orienta";

export interface Paciente extends Registro {
  nome: string; telefone: string; email: string; origem: Origem;
  consentimento_em: string | null; nascimento: string | null; ultima_visita: string | null; criado_em: string;
}
export interface OrcamentoItem { id: string; descricao: string; quantidade: number; valor: number }
export interface Passo { id: string; dia: number; canal: Canal; texto: string; saiu_em: string | null }
export interface Contato { data: string; canal: Canal; texto: string }
export interface Orcamento extends Registro {
  paciente_id: string; descricao: string; etapa: Etapa; parado_desde: string; responsavel: string;
  condicao: string; itens: OrcamentoItem[]; contatos: Contato[]; followup: Passo[];
}
export interface Mensagem { id: string; direcao: "entrada" | "saida"; corpo: string; hora: string }
export interface Conversa extends Registro {
  paciente_id: string; canal: "WhatsApp" | "Instagram"; status: "aberta" | "aguardando" | "resolvida";
  nao_lidas: number; mensagens: Mensagem[];
}
export interface Regua extends Registro {
  nome: string; gatilho: string; ativa: boolean; passos: { dia: number; canal: Canal; texto: string }[];
}
export interface Transacao extends Registro {
  tipo: "receita" | "saida"; descricao: string; valor: number; data: string;
  pago_em: string | null; paciente_id: string | null; stone_id: string | null;
}
export interface Repasse extends Registro {
  profissional: string; percentual: number; competencia: string; valor: number; status: "pendente" | "pago";
}
export interface PosVenda extends Registro {
  paciente_id: string; procedimento: string; realizado_em: string;
  proximo_contato: string; retorno_previsto: string; nota: number | null;
}
export interface MesIndicador extends Registro {
  mes: string; receita: number; leads: number; agendadas: number; compareceram: number; apresentados: number; fechados: number;
}
export type TipoCriativo = "copy" | "imagem" | "video";
export interface Criativo extends Registro {
  tipo: TipoCriativo; formato: string; pedido: string; texto: string; criado_em: string;
  custo_creditos: number; exemplo: boolean;
}
export interface Artigo extends Registro {
  titulo: string; corpo: string; atualizado_em: string; status: "rascunho" | "publicado"; custo_creditos: number;
}
export type ModeloPagina = "captacao" | "agendamento" | "vendas" | "reativacao";
export interface Pagina extends Registro {
  nome: string; modelo: ModeloPagina; status: "rascunho" | "publicada"; leads: number;
  conteudo: { titulo: string; subtitulo: string; botao: string; beneficios: string[]; endereco: string; formulario: boolean };
}
export interface Campanha extends Registro {
  nome: string; publico: string; destinatarios: number; mensagem: string;
  status: "rascunho" | "aguardando" | "concluida"; entregues: number; respostas: number; criada_em: string;
}
export interface Parceria extends Registro {
  nome: string; tipo: string; bairro: string; contato: string; indicacoes: number; fechados: number; ativa: boolean;
}
export interface Agente extends Registro {
  nome: string; funcao: string; ativo: boolean; aguardando: number; acoes_semana: number;
}
export interface Permissao extends Registro {
  acao: string; modulo: string; nome: string; descricao: string; nivel: Nivel; obrigatorio: boolean;
}
export interface Atividade extends Registro {
  ator: string; acao: string; alvo: string; nivel: Nivel; aprovada_por: string | null; quando: string;
}
export interface Conexao extends Registro {
  provedor: "WhatsApp" | "Google Agenda" | "Stone"; status: "conectado" | "desconectado" | "erro"; erro_ultimo: string | null;
}
/** Livro de lançamentos: o saldo é a soma das linhas, nunca um campo incrementado. */
export interface LancamentoCredito extends Registro { origem: string; quantidade: number; data: string }

export interface Dados {
  pacientes: Paciente[]; orcamentos: Orcamento[]; conversas: Conversa[]; reguas: Regua[];
  transacoes: Transacao[]; repasses: Repasse[]; posvenda: PosVenda[]; meses: MesIndicador[];
  criativos: Criativo[]; artigos: Artigo[]; paginas: Pagina[]; campanhas: Campanha[]; parcerias: Parceria[];
  agentes: Agente[]; permissoes: Permissao[]; atividades: Atividade[]; conexoes: Conexao[]; creditos: LancamentoCredito[];
}

export const ETAPAS: { id: Etapa; nome: string; peso: number }[] = [
  { id: "lead", nome: "Lead novo", peso: 0.1 },
  { id: "agendada", nome: "Avaliação agendada", peso: 0.25 },
  { id: "compareceu", nome: "Compareceu", peso: 0.45 },
  { id: "apresentado", nome: "Orçamento apresentado", peso: 0.6 },
  { id: "fechado", nome: "Fechado", peso: 1 },
];
export const ORIGENS: Origem[] = ["Instagram", "Google", "Indicação", "Site", "Parceria", "Outro"];
export const CUSTO = { mensagem: 1, campanha: 5, agente: 8, copy: 18, imagem: 20, artigo: 60, landing: 120, video: 140 };
