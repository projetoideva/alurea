import { useState } from "react";
import { Botao, Etiqueta, Janela, Pagina, Rotulo, Tabela, Vazio } from "@/components/ui";
import { estaParado } from "@/dados/regras";
import { totalOrcamento, useDados } from "@/dados/store";
import { ETAPAS } from "@/dados/tipos";
import { brl, dia, diasDesde, normalizar, novoId } from "@/lib/formato";
import { Link, useIr } from "@/lib/navegacao";

export function Orcamentos() {
  const { dados, criar, nomePaciente } = useDados();
  const ir = useIr();
  const [busca, setBusca] = useState("");
  const [etapa, setEtapa] = useState("");
  const [novo, setNovo] = useState(false);
  const lista = dados.orcamentos.filter((o) => (!etapa || o.etapa === etapa) && normalizar(`${nomePaciente(o.paciente_id)} ${o.descricao}`).includes(normalizar(busca)));
  function salvar(f: FormData) {
    const descricao = String(f.get("descricao")).trim();
    ir(`/orcamentos/${criar("orcamentos", {
      paciente_id: String(f.get("paciente")), descricao, etapa: "apresentado", parado_desde: dia(), responsavel: "Usuário",
      condicao: "A combinar", contatos: [], followup: [], itens: [{ id: novoId(), descricao, quantidade: 1, valor: Number(f.get("valor")) }],
    })}`);
  }
  return (
    <Pagina titulo="Orçamentos" apoio="Valores, etapa e há quanto tempo cada um está parado" acoes={<Botao variante="primario" onClick={() => setNovo(true)}>Novo orçamento</Botao>}>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="campo sm:max-w-xs" type="search" aria-label="Buscar orçamento" placeholder="Buscar paciente ou tratamento" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select className="campo !w-auto" aria-label="Filtrar por etapa" value={etapa} onChange={(e) => setEtapa(e.target.value)}><option value="">Todas as etapas</option>{ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}</select>
      </div>
      <Tabela rotulo="Orçamentos" colunas={["Paciente", "Tratamento", "Etapa", "Valor", "Parado", "Responsável"]}>
        {lista.map((o) => <tr key={o.id}>
          <td><Link para={`/orcamentos/${o.id}`} className="font-semibold text-azul-profundo">{nomePaciente(o.paciente_id)}</Link></td>
          <td>{o.descricao}</td><td>{ETAPAS.find((e) => e.id === o.etapa)?.nome}</td>
          <td className="font-semibold text-marinho">{brl(totalOrcamento(o))}</td>
          <td>{o.etapa === "fechado" ? <Etiqueta tom="verde">Fechado</Etiqueta> : <Etiqueta tom={estaParado(o) ? "ambar" : "neutro"}>{diasDesde(o.parado_desde)} dias</Etiqueta>}</td>
          <td>{o.responsavel}</td></tr>)}
        {!lista.length && <tr><td colSpan={6}><Vazio titulo="Nada encontrado" texto="Mude a busca ou a etapa para ver outros orçamentos." /></td></tr>}
      </Tabela>
      {novo && <Janela titulo="Novo orçamento" aoFechar={() => setNovo(false)}>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); salvar(new FormData(e.currentTarget)); }}>
          <Rotulo texto="Paciente"><select name="paciente" className="campo">{dados.pacientes.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></Rotulo>
          <Rotulo texto="Tratamento"><input name="descricao" required className="campo" /></Rotulo>
          <Rotulo texto="Valor (R$)"><input name="valor" type="number" min="1" step="0.01" required className="campo" /></Rotulo>
          <Botao variante="primario" type="submit">Criar orçamento</Botao>
        </form></Janela>}
    </Pagina>
  );
}
