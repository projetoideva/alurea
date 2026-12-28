import { useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Botao, Cartao, Etiqueta, linhasRotuladas, Pagina, Rotulo, Vazio } from "@/components/ui";
import { estaParado } from "@/dados/regras";
import { totalOrcamento, useDados } from "@/dados/store";
import { ETAPAS, type Canal, type Etapa } from "@/dados/tipos";
import { brl, dataBR, diasDesde, novoId, telefone } from "@/lib/formato";
import { Link, useId } from "@/lib/navegacao";

export function OrcamentoDetalhe() {
  const { dados, atualizar, moverEtapa } = useDados();
  const id = useId();
  const o = dados.orcamentos.find((x) => x.id === id);
  const p = dados.pacientes.find((x) => x.id === o?.paciente_id);
  const [novo, setNovo] = useState(false);
  if (!o) return <Pagina titulo="Orçamento" apoio="Não encontrado" exemplo={false}><Cartao><Vazio titulo="Este orçamento não existe" texto="Ele pode ter sido criado antes de a página ser recarregada." /></Cartao></Pagina>;
  const passos = [...o.followup].sort((a, b) => a.dia - b.dia);
  return (
    <Pagina titulo={p?.nome ?? "Paciente removido"} apoio={o.descricao}
      acoes={<select className="campo !w-auto" aria-label="Etapa" value={o.etapa} onChange={(e) => moverEtapa(o.id, e.target.value as Etapa)}>{ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}</select>}>
      <Link para="/orcamentos" className="mb-4 inline-flex items-center gap-1.5 font-semibold text-azul-profundo"><ArrowLeft size={16} />Todos os orçamentos</Link>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <Cartao className="overflow-hidden">
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Itens do orçamento"><table className="tabela">
              <thead><tr><th>Item</th><th>Qtd.</th><th>Valor</th><th>Subtotal</th></tr></thead>
              <tbody>{linhasRotuladas(["Item", "Qtd.", "Valor", "Subtotal"], o.itens.map((i) => <tr key={i.id}><td>{i.descricao}</td><td>{i.quantidade}</td><td>{brl(i.valor)}</td><td className="font-semibold text-marinho">{brl(i.quantidade * i.valor)}</td></tr>))}</tbody>
            </table></div>
            <div className="flex flex-wrap items-end justify-between gap-3 border-t border-borda bg-gelo p-4">
              <div><p className="text-[12px] text-legenda">Condição de pagamento</p><p className="font-medium text-marinho">{o.condicao}</p></div>
              <div className="text-right"><p className="text-[12px] text-legenda">Total</p><p className="text-[22px] font-bold leading-tight text-marinho">{brl(totalOrcamento(o))}</p></div>
            </div>
          </Cartao>
          <Cartao className="p-4">
            <h2 className="text-[14px] font-semibold">Histórico de contatos</h2>
            {o.contatos.length ? <ul className="mt-2">{o.contatos.map((k, i) => <li key={i} className="border-b border-borda py-2.5 last:border-0"><p className="text-marinho">{k.texto}</p><p className="text-[12px] text-legenda">{k.canal}, {dataBR(k.data)}</p></li>)}</ul> : <p className="mt-2 text-legenda">Nenhum contato registrado ainda.</p>}
          </Cartao>
        </div>
        <div className="space-y-4">
          <Cartao className="p-4">
            <h2 className="mb-2 text-[14px] font-semibold">Paciente</h2>
            {p ? <><p>{telefone(p.telefone)}</p><p className="mb-2 break-all">{p.email}</p>{p.consentimento_em ? <Etiqueta tom="verde">Com opt-in</Etiqueta> : <Etiqueta tom="cinza">sem opt-in</Etiqueta>}</> : <p>Cadastro removido.</p>}
            {estaParado(o) && <p className="mt-3"><Etiqueta tom="ambar">Parado há {diasDesde(o.parado_desde)} dias</Etiqueta></p>}
          </Cartao>
          <Cartao className="p-4">
            <div className="flex items-center justify-between"><h2 className="text-[14px] font-semibold">Régua de follow-up</h2><Botao variante="texto" onClick={() => setNovo(!novo)}>{novo ? "Cancelar" : "Adicionar passo"}</Botao></div>
            <p className="mb-3 text-[12px] text-legenda">A régua só agenda. Nenhuma mensagem sai daqui.</p>
            {novo && <form className="mb-4 space-y-2 rounded-controle border border-borda bg-gelo p-3" onSubmit={(e) => {
              e.preventDefault(); const f = new FormData(e.currentTarget);
              atualizar("orcamentos", o.id, { followup: [...o.followup, { id: novoId(), dia: Number(f.get("dia")), canal: f.get("canal") as Canal, texto: String(f.get("texto")), saiu_em: null }] }); setNovo(false);
            }}>
              <div className="grid grid-cols-2 gap-2"><Rotulo texto="Dia"><input name="dia" type="number" min="0" max="365" defaultValue="20" required className="campo" /></Rotulo>
                <Rotulo texto="Canal"><select name="canal" className="campo"><option>WhatsApp</option><option>Ligação</option><option>E-mail</option></select></Rotulo></div>
              <Rotulo texto="Texto"><textarea name="texto" required rows={2} className="campo" /></Rotulo>
              <Botao variante="primario" type="submit">Agendar passo</Botao>
            </form>}
            <ol>{passos.map((s) => <li key={s.id} className="relative border-l-2 border-borda pb-4 pl-4 last:pb-0">
              <span className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-white ${s.saiu_em ? "bg-verde" : "bg-[#A9B7C9]"}`} />
              <div className="flex items-start justify-between gap-2"><div>
                <p className={`text-[12px] font-semibold ${s.saiu_em ? "text-verde" : "text-legenda"}`}>Dia {s.dia}, {s.canal}{s.saiu_em ? `, saiu em ${dataBR(s.saiu_em)}` : ", agendado"}</p><p>{s.texto}</p></div>
                {!s.saiu_em && <button type="button" aria-label={`Remover passo do dia ${s.dia}`} onClick={() => atualizar("orcamentos", o.id, { followup: o.followup.filter((x) => x.id !== s.id) })} className="p-1.5 text-legenda hover:text-marinho"><Trash2 size={16} /></button>}
              </div></li>)}</ol>
            {!passos.length && <p className="text-legenda">Nenhum passo. Adicione o primeiro contato.</p>}
          </Cartao>
        </div>
      </div>
    </Pagina>
  );
}
