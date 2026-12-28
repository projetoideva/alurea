import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { dia, novoId } from "@/lib/formato";
import { carregarDados, sessao } from "./repositorio";
import type { Atividade, Dados, Etapa, Orcamento, Registro } from "./tipos";

type Novo<K extends keyof Dados> = Omit<Dados[K][number], "id" | "clinica_id">;

interface Store {
  dados: Dados;
  /** Cria um registro já com id e clinica_id, no início da lista. */
  criar<K extends keyof Dados>(tabela: K, valor: Novo<K>): string;
  atualizar<K extends keyof Dados>(tabela: K, id: string, mudanca: Partial<Dados[K][number]>): void;
  remover(tabela: keyof Dados, id: string): void;
  moverEtapa(id: string, etapa: Etapa): void;
  registrar(a: Pick<Atividade, "acao" | "alvo" | "nivel" | "aprovada_por">): void;
  nomePaciente(id: string | null): string;
  saldo: number;
  avisos: { id: string; texto: string }[];
  avisar(texto: string): void;
}

const Contexto = createContext<Store | null>(null);

export function ProvedorDados({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<Dados>(carregarDados);
  const [avisos, setAvisos] = useState<Store["avisos"]>([]);
  const ultimo = useRef("");

  const mudar = useCallback((tabela: keyof Dados, f: (l: Registro[]) => Registro[]) => {
    setDados((d) => ({ ...d, [tabela]: f(d[tabela] as Registro[]) }) as Dados);
  }, []);

  const avisar = useCallback((texto: string) => {
    if (ultimo.current === texto) return;
    ultimo.current = texto;
    const id = novoId();
    setAvisos((a) => [...a, { id, texto }]);
    setTimeout(() => {
      if (ultimo.current === texto) ultimo.current = "";
      setAvisos((a) => a.filter((x) => x.id !== id));
    }, 4500);
  }, []);

  const valor = useMemo<Store>(() => {
    const criar: Store["criar"] = (tabela, v) => {
      const id = novoId();
      mudar(tabela, (l) => [{ ...v, id, clinica_id: sessao.clinica_id } as Registro, ...l]);
      return id;
    };
    const atualizar: Store["atualizar"] = (tabela, id, m) =>
      mudar(tabela, (l) => l.map((r) => (r.id === id ? { ...r, ...m } : r)));
    return {
      dados, avisos, avisar, criar, atualizar,
      remover: (tabela, id) => mudar(tabela, (l) => l.filter((r) => r.id !== id)),
      moverEtapa: (id, etapa) =>
        mudar("orcamentos", (l) =>
          l.map((r) => (r.id === id && (r as Orcamento).etapa !== etapa ? { ...r, etapa, parado_desde: dia() } as Orcamento : r))),
      registrar: (a) => void criar("atividades", { ...a, ator: "Assistente", quando: new Date().toISOString() }),
      nomePaciente: (id) => dados.pacientes.find((p) => p.id === id)?.nome ?? "Sem paciente",
      saldo: dados.creditos.reduce((s, x) => s + x.quantidade, 0),
    };
  }, [dados, avisos, avisar, mudar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDados(): Store {
  const c = useContext(Contexto);
  if (!c) throw new Error("useDados precisa do ProvedorDados");
  return c;
}

export const totalOrcamento = (o: Orcamento) => o.itens.reduce((s, i) => s + i.quantidade * i.valor, 0);
