import { diasDesde } from "@/lib/formato";
import type { Dados, Nivel, Orcamento, Paciente } from "./tipos";

export const DIAS_PARADO = 7;
export const SEIS_MESES = 180;
export const SEM_CONEXAO = "Disponível após conectar";

export const estaParado = (o: Orcamento) => o.etapa !== "fechado" && diasDesde(o.parado_desde) > DIAS_PARADO;
export const semRetorno = (p: Paciente) => p.ultima_visita !== null && diasDesde(p.ultima_visita) > SEIS_MESES;

/** Ação obrigatória nunca vira "faz direto", mesmo que o registro diga isso. */
export function nivelDaAcao(d: Dados, acao: string): Nivel {
  const p = d.permissoes.find((x) => x.acao === acao);
  if (!p) return "confirma";
  return p.obrigatorio && p.nivel === "direto" ? "confirma" : p.nivel;
}

export const PUBLICOS = ["Sem visita há mais de 6 meses", "Orçamento parado", "Toda a base"] as const;
/** Campanha só alcança paciente com consentimento registrado. */
export function publicoDaCampanha(d: Dados, publico: string) {
  const parados = new Set(d.orcamentos.filter(estaParado).map((o) => o.paciente_id));
  const todos = d.pacientes.filter((p) =>
    publico === PUBLICOS[0] ? semRetorno(p) : publico === PUBLICOS[1] ? parados.has(p.id) : true);
  const com = todos.filter((p) => p.consentimento_em);
  return { com, semOptIn: todos.length - com.length };
}
export const NIVEIS: Record<Nivel, { nome: string; classe: string; texto: string }> = {
  direto: { nome: "Faz direto", classe: "bg-[#E7F4EF] text-verde", texto: "O assistente executa e avisa o que fez." },
  confirma: { nome: "Confirma", classe: "bg-ambar-fundo text-[#9A4A06]", texto: "Mostra o que vai acontecer. Nada acontece até alguém confirmar." },
  orienta: { nome: "Orienta", classe: "bg-[#EAF3FC] text-azul-profundo", texto: "Explica o caminho e leva até a tela certa. Quem faz é você." },
};
