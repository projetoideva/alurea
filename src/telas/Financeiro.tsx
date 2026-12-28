import { useState } from "react";
import { Abas, Botao, Cartao, Etiqueta, Indicador, Indicadores, Pagina, Tabela, Vazio } from "@/components/ui";
import { SEM_CONEXAO } from "@/dados/regras";
import { useDados } from "@/dados/store";
import type { Transacao } from "@/dados/tipos";
import { brl, dataBR, dia, diasDesde } from "@/lib/formato";

const ABAS = ["Visão geral", "Receitas e saídas", "Cobrança", "Repasses"] as const;

export function Financeiro() {
  const { dados, nomePaciente, avisar } = useDados();
  const [aba, setAba] = useState<(typeof ABAS)[number]>("Visão geral");
  const [periodo, setPeriodo] = useState("30");
  const [tipo, setTipo] = useState("");
  const t = [...dados.transacoes].sort((a, b) => b.data.localeCompare(a.data));
  const soma = (l: Transacao[]) => l.reduce((s, x) => s + x.valor, 0);
  const pagos = t.filter((x) => x.pago_em && diasDesde(x.pago_em) <= 30);
  const recebido = soma(pagos.filter((x) => x.tipo === "receita")), gasto = soma(pagos.filter((x) => x.tipo === "saida"));
  const receber = t.filter((x) => x.tipo === "receita" && !x.pago_em).reverse();
  const vencidas = receber.filter((x) => x.data < dia());
  const semana = t.filter((x) => !x.pago_em && x.data >= dia() && x.data <= dia(7)).reverse();
  const situacao = (x: Transacao) => x.pago_em ? <Etiqueta tom="verde">{x.tipo === "receita" ? "Recebido" : "Pago"}</Etiqueta> : x.data < dia() ? <Etiqueta tom="ambar">Vencido há {diasDesde(x.data)} dias</Etiqueta> : <Etiqueta>A vencer</Etiqueta>;
  const filtradas = t.filter((x) => (!tipo || x.tipo === tipo) && (periodo === "futuro" ? x.data > dia() : periodo === "tudo" || (x.data <= dia() && diasDesde(x.data) <= Number(periodo))));

  return (
    <Pagina titulo="Financeiro" apoio="Entradas, saídas, cobranças e repasses" acoes={<Etiqueta tom="ambar">Stone não conectada</Etiqueta>}>
      <div className="mb-4 flex"><Abas abas={ABAS} ativa={aba} aoMudar={setAba} rotulo="Seções do financeiro" /></div>
      {aba === "Visão geral" && <>
        <Indicadores>
          <Indicador nome="Recebido" valor={brl(recebido)} apoio="Últimos 30 dias" />
          <Indicador nome="Saídas pagas" valor={brl(gasto)} apoio="Últimos 30 dias" />
          <Indicador nome="Resultado" valor={brl(recebido - gasto)} apoio="Recebido menos saídas" tom={recebido >= gasto ? "verde" : "ambar"} />
          <Indicador nome="Em atraso" valor={brl(soma(vencidas))} apoio={`${vencidas.length} parcelas vencidas`} tom={vencidas.length ? "ambar" : undefined} />
        </Indicadores>
        <Cartao className="mt-4"><h2 className="border-b border-borda p-4 text-[14px] font-semibold">Vence nos próximos sete dias</h2>
          {semana.length ? <ul>{semana.map((x) => <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-4 border-b border-borda px-4 py-3 last:border-0"><span><span className="font-medium text-marinho">{x.descricao}</span><span className="block text-[12px] text-legenda">{dataBR(x.data)}{x.paciente_id && `, ${nomePaciente(x.paciente_id)}`}</span></span><span className="font-semibold text-marinho">{x.tipo === "saida" ? "- " : ""}{brl(x.valor)}</span></li>)}</ul> : <Vazio titulo="Semana tranquila" texto="Nada vence nos próximos sete dias." />}
        </Cartao></>}
      {aba === "Receitas e saídas" && <>
        <div className="mb-3 flex flex-wrap gap-2">
          <select className="campo !w-auto" aria-label="Período" value={periodo} onChange={(e) => setPeriodo(e.target.value)}><option value="7">Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option><option value="futuro">Próximos vencimentos</option><option value="tudo">Todo o período</option></select>
          <select className="campo !w-auto" aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="">Receitas e saídas</option><option value="receita">Receitas</option><option value="saida">Saídas</option></select>
        </div>
        <Tabela rotulo="Receitas e saídas" colunas={["Data", "Descrição", "Tipo", "Valor", "Situação"]}>
          {filtradas.map((x) => <tr key={x.id}><td>{dataBR(x.data)}</td><td className="text-marinho">{x.descricao}</td><td>{x.tipo === "receita" ? "Receita" : "Saída"}</td><td className="font-semibold text-marinho">{x.tipo === "saida" ? "- " : ""}{brl(x.valor)}</td><td>{situacao(x)}</td></tr>)}
          {!filtradas.length && <tr><td colSpan={5}><Vazio titulo="Nenhum lançamento" texto="Escolha outro período ou tipo." /></td></tr>}
        </Tabela></>}
      {aba === "Cobrança" && <Tabela rotulo="Parcelas em aberto" colunas={["Paciente", "Parcela", "Vencimento", "Valor", "Situação", "Ação"]}>
        {receber.map((x) => <tr key={x.id}><td className="font-semibold text-marinho">{nomePaciente(x.paciente_id)}</td><td>{x.descricao}</td><td>{dataBR(x.data)}</td><td className="font-semibold text-marinho">{brl(x.valor)}</td><td>{situacao(x)}</td><td><Botao onClick={() => avisar(`${SEM_CONEXAO} a Stone`)}>Cobrar</Botao></td></tr>)}
      </Tabela>}
      {aba === "Repasses" && <Tabela rotulo="Repasses" colunas={["Profissional", "Percentual", "Competência", "Valor", "Status"]}>
        {dados.repasses.map((r) => <tr key={r.id}><td className="font-semibold text-marinho">{r.profissional}</td><td>{r.percentual}%</td><td>{r.competencia.split("-").reverse().join("/")}</td><td className="font-semibold text-marinho">{brl(r.valor)}</td><td><Etiqueta tom={r.status === "pago" ? "verde" : "ambar"}>{r.status === "pago" ? "Pago" : "Pendente"}</Etiqueta></td></tr>)}
      </Tabela>}
    </Pagina>
  );
}
