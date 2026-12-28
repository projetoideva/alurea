import { useState } from "react";
import { Abas, Cartao, Grade, Indicador, Indicadores as LinhaIndicadores, Pagina } from "@/components/ui";
import { useDados } from "@/dados/store";
import { ORIGENS, type MesIndicador } from "@/dados/tipos";
import { brl, num, pct } from "@/lib/formato";

const PERIODOS = ["3 meses", "6 meses", "12 meses"] as const;
const nomeMes = (m: string) => new Date(`${m}-15T12:00:00`).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

const Barra = ({ nome, valor, max, texto }: { nome: string; valor: number; max: number; texto: string }) => (
  <li><div className="mb-1 flex justify-between gap-3"><span>{nome}</span><span className="font-semibold text-marinho">{texto}</span></div>
    <div className="h-2.5 rounded-full bg-[#EDF3FA]"><div className="h-full rounded-full bg-azul-principal" style={{ width: `${max ? (valor / max) * 100 : 0}%` }} /></div></li>
);

export function Indicadores() {
  const { dados } = useDados();
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]>("6 meses");
  const n = parseInt(periodo);
  const atual = dados.meses.slice(-n), antes = dados.meses.slice(-2 * n, -n);
  const soma = (l: MesIndicador[], k: "receita" | "leads" | "agendadas" | "compareceram" | "apresentados" | "fechados") => l.reduce((s, m) => s + m[k], 0);
  const cartao = (nome: string, f: (l: MesIndicador[]) => number, fmt: (v: number) => string) => {
    const v = f(atual), a = f(antes), dif = a ? v / a - 1 : 0;
    return <Indicador key={nome} nome={nome} valor={fmt(v)} tom={dif >= 0 ? "verde" : "ambar"} apoio={`${dif >= 0 ? "+" : "-"}${pct(Math.abs(dif))} sobre os ${periodo} anteriores`} />;
  };
  const max = Math.max(...atual.map((m) => m.receita));
  const etapas: [string, number][] = [["Leads", soma(atual, "leads")], ["Avaliação agendada", soma(atual, "agendadas")], ["Compareceram", soma(atual, "compareceram")], ["Orçamento apresentado", soma(atual, "apresentados")], ["Fechados", soma(atual, "fechados")]];
  const origens = ORIGENS.map((o) => [o, dados.pacientes.filter((p) => p.origem === o).length] as const).sort((a, b) => b[1] - a[1]);

  return (
    <Pagina titulo="Indicadores" apoio="Como a clínica evoluiu no período" acoes={<Abas abas={PERIODOS} ativa={periodo} aoMudar={setPeriodo} rotulo="Período" />}>
      <LinhaIndicadores>
        {cartao("Receita", (l) => soma(l, "receita"), brl)}
        {cartao("Novos leads", (l) => soma(l, "leads"), num)}
        {cartao("Fechamentos", (l) => soma(l, "fechados"), num)}
        {cartao("Leads que fecharam", (l) => soma(l, "fechados") / soma(l, "leads"), pct)}
      </LinhaIndicadores>
      <Cartao className="mt-4 p-4">
        <h2 className="mb-4 text-[14px] font-semibold">Receita por mês</h2>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Receita por mês">
          <ul className="flex items-end gap-2" style={{ minWidth: n * 52 }}>
            {atual.map((m) => <li key={m.id} className="flex flex-1 flex-col items-center" title={brl(m.receita)}>
              <span className="mb-1 text-[11px] font-semibold text-marinho">{num(Math.round(m.receita / 1000))} mil</span>
              <span className="w-full max-w-14 rounded-t bg-azul-principal" style={{ height: (m.receita / max) * 170 }} />
              <span className="w-full border-t border-borda pt-1.5 text-center text-[11.5px] text-legenda">{nomeMes(m.mes)}</span></li>)}
          </ul></div>
        <p className="mt-3 text-[12px] text-legenda">Em reais. O mês atual ainda está em andamento.</p>
      </Cartao>
      <Grade min={300} className="mt-4">
        <Cartao className="p-4"><h2 className="mb-4 text-[14px] font-semibold">Conversão por etapa</h2><ul className="space-y-3">{etapas.map(([nome, v]) => <Barra key={nome} nome={nome} valor={v} max={etapas[0][1]} texto={`${num(v)} (${pct(v / etapas[0][1])})`} />)}</ul></Cartao>
        <Cartao className="p-4"><h2 className="mb-4 text-[14px] font-semibold">Origem dos pacientes</h2><ul className="space-y-3">{origens.map(([nome, v]) => <Barra key={nome} nome={nome} valor={v} max={origens[0][1]} texto={num(v)} />)}</ul></Cartao>
      </Grade>
    </Pagina>
  );
}
