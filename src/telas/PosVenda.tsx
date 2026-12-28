import { Botao, Etiqueta, Indicador, Indicadores, Pagina, Tabela } from "@/components/ui";
import { useDados } from "@/dados/store";
import { dataBR, dia, diasDesde } from "@/lib/formato";

export function PosVenda() {
  const { dados, atualizar, nomePaciente } = useDados();
  const lista = [...dados.posvenda].sort((a, b) => a.proximo_contato.localeCompare(b.proximo_contato));
  const notas = lista.flatMap((v) => (v.nota === null ? [] : [v.nota]));
  const fazer = lista.filter((v) => v.proximo_contato <= dia()).length;
  return (
    <Pagina titulo="Pós-venda" apoio="Acompanhamento depois do procedimento">
      <Indicadores className="mb-4">
        <Indicador nome="Em acompanhamento" valor={String(lista.length)} apoio="Pacientes" />
        <Indicador nome="Contatos para hoje" valor={String(fazer)} apoio={fazer ? "Inclui os atrasados" : "Tudo em dia"} tom={fazer ? "ambar" : "verde"} />
        <Indicador nome="Retornos em 15 dias" valor={String(lista.filter((v) => v.retorno_previsto <= dia(15)).length)} />
        <Indicador nome="Satisfação média" valor={notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " de 5" : "Sem notas"} apoio={`${notas.length} avaliações`} />
      </Indicadores>
      <Tabela rotulo="Pacientes em acompanhamento" colunas={["Paciente", "Procedimento", "Realizado", "Próximo contato", "Retorno", "Satisfação", "Ação"]}>
        {lista.map((v) => { const atraso = diasDesde(v.proximo_contato); return <tr key={v.id}>
          <td className="font-semibold text-marinho">{nomePaciente(v.paciente_id)}</td><td>{v.procedimento}</td><td>{dataBR(v.realizado_em)}</td>
          <td>{atraso > 0 ? <Etiqueta tom="ambar">Atrasado {atraso} {atraso === 1 ? "dia" : "dias"}</Etiqueta> : atraso === 0 ? <Etiqueta tom="azul">Hoje</Etiqueta> : dataBR(v.proximo_contato)}</td>
          <td>{dataBR(v.retorno_previsto)}</td>
          <td><select className="campo !w-auto" aria-label={`Satisfação de ${nomePaciente(v.paciente_id)}`} value={v.nota ?? ""} onChange={(e) => atualizar("posvenda", v.id, { nota: e.target.value ? Number(e.target.value) : null })}><option value="">Sem nota</option>{[1, 2, 3, 4, 5].map((k) => <option key={k} value={k}>{k} de 5</option>)}</select></td>
          <td><Botao onClick={() => atualizar("posvenda", v.id, { proximo_contato: dia(7) })}>Registrar contato</Botao></td></tr>; })}
      </Tabela>
      <p className="mt-2 text-[12px] text-legenda">Registrar um contato marca o próximo para daqui a sete dias.</p>
    </Pagina>
  );
}
