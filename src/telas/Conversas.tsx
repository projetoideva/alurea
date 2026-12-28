import { useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { Abas, Botao, Cartao, Etiqueta, Pagina, Vazio } from "@/components/ui";
import { SEM_CONEXAO } from "@/dados/regras";
import { totalOrcamento, useDados } from "@/dados/store";
import type { Conversa } from "@/dados/tipos";
import { brl, dataBR, iniciais, normalizar, telefone } from "@/lib/formato";
import { Link } from "@/lib/navegacao";

const FILTROS = ["Todas", "Abertas", "Aguardando", "Resolvidas"] as const;
const STATUS = { aberta: "Abertas", aguardando: "Aguardando", resolvida: "Resolvidas" } as const;

export function Conversas() {
  const { dados, atualizar, nomePaciente, avisar } = useDados();
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("Todas");
  const [busca, setBusca] = useState("");
  const [id, setId] = useState("");
  const [area, setArea] = useState<"lista" | "conversa" | "paciente">("lista");
  const [texto, setTexto] = useState("");
  const lista = dados.conversas.filter((c) => (filtro === "Todas" || STATUS[c.status] === filtro) && normalizar(nomePaciente(c.paciente_id)).includes(normalizar(busca)));
  const atual = dados.conversas.find((c) => c.id === id);
  const paciente = dados.pacientes.find((p) => p.id === atual?.paciente_id);
  const orcamento = dados.orcamentos.find((o) => o.paciente_id === paciente?.id && o.etapa !== "fechado");
  const abrir = (c: Conversa) => { setId(c.id); setArea("conversa"); setTexto(""); if (c.nao_lidas) atualizar("conversas", c.id, { nao_lidas: 0 }); };
  const visivel = (a: typeof area) => (area === a ? "flex" : "hidden");

  return (
    <Pagina titulo="Conversas" apoio="Mensagens dos pacientes em um só lugar">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:h-[calc(100dvh-240px)] md:min-h-[400px] menu:h-[calc(100dvh-180px)] md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[270px_minmax(0,1fr)_240px]">
        <Cartao className={`${visivel("lista")} min-h-0 min-w-0 flex-col md:flex`}>
          <div className="space-y-2 border-b border-borda p-3">
            <input className="campo" type="search" placeholder="Buscar paciente" aria-label="Buscar paciente" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <Abas abas={FILTROS} ativa={filtro} aoMudar={setFiltro} rotulo="Filtrar por status" />
          </div>
          <ul className="overflow-y-auto">
            {lista.map((c) => (
              <li key={c.id}><button type="button" onClick={() => abrir(c)} aria-current={c.id === id}
                className={`flex w-full items-center gap-3 border-b border-borda px-3 py-3 text-left ${c.id === id ? "bg-[#EAF3FC]" : "hover:bg-gelo"}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCF0FC] text-[12px] font-bold text-azul-profundo">{iniciais(nomePaciente(c.paciente_id))}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-marinho">{nomePaciente(c.paciente_id)}</span><span className="block truncate text-[12px] text-legenda">{c.mensagens[c.mensagens.length - 1]?.corpo}</span></span>
                {c.nao_lidas > 0 && <span className="rounded-full bg-azul-profundo px-1.5 text-[10px] font-bold text-white">{c.nao_lidas}</span>}
              </button></li>
            ))}
          </ul>
          {!lista.length && <Vazio titulo="Nenhuma conversa" texto="Mude a busca ou o filtro para ver outras conversas." />}
        </Cartao>

        <Cartao className={`${visivel("conversa")} h-[calc(100dvh-245px)] min-h-[340px] min-w-0 flex-col md:h-auto md:min-h-0 ${area === "paciente" ? "" : "md:flex"} lg:flex`}>
          {atual && paciente ? <>
            <header className="flex flex-wrap items-center gap-2 border-b border-borda p-3">
              <button type="button" aria-label="Voltar para a lista" onClick={() => setArea("lista")} className="p-2 md:hidden"><ArrowLeft size={18} /></button>
              <div className="mr-auto"><h2 className="text-[14px] font-semibold">{paciente.nome}</h2><p className="text-[12px] text-legenda">{atual.canal}</p></div>
              <Botao className="lg:hidden" onClick={() => setArea("paciente")}>Dados</Botao>
              <Botao onClick={() => atualizar("conversas", atual.id, { status: atual.status === "resolvida" ? "aberta" : "resolvida" })}>{atual.status === "resolvida" ? "Reabrir" : "Marcar como resolvida"}</Botao>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto bg-gelo p-4">
              {atual.mensagens.map((m) => (
                <div key={m.id} className={`max-w-[80%] rounded-xl border px-3 py-2 ${m.direcao === "saida" ? "self-end border-[#D3E6F6] bg-[#EAF3FC]" : "self-start border-borda bg-white"}`}>
                  <p className="text-marinho">{m.corpo}</p><p className="text-right text-[10.5px] text-legenda">{m.hora}</p>
                </div>
              ))}
            </div>
            <form className="flex gap-2 border-t border-borda p-3" onSubmit={(e) => { e.preventDefault(); avisar(`${SEM_CONEXAO} o ${atual.canal}`); }}>
              <input className="campo" aria-label="Mensagem" placeholder="Escreva uma resposta" value={texto} onChange={(e) => setTexto(e.target.value)} />
              <Botao variante="primario" type="submit" disabled={!texto.trim()}><Send size={16} />Enviar</Botao>
            </form>
          </> : <div className="m-auto"><Vazio titulo="Escolha uma conversa" texto="As mensagens aparecem aqui, com os dados do paciente ao lado." /></div>}
        </Cartao>

        <Cartao className={`${visivel("paciente")} flex-col p-4 lg:flex`}>
          <button type="button" onClick={() => setArea("conversa")} className="mb-3 flex items-center gap-1.5 font-semibold text-azul-profundo lg:hidden"><ArrowLeft size={16} />Voltar à conversa</button>
          <h2 className="text-[13.5px] font-semibold">Paciente</h2>
          {paciente ? <>
            <dl className="mt-3 space-y-2.5">
              <div><dt className="text-[12px] text-legenda">Telefone</dt><dd className="text-marinho">{telefone(paciente.telefone)}</dd></div>
              <div><dt className="text-[12px] text-legenda">Origem</dt><dd className="text-marinho">{paciente.origem}</dd></div>
              <div><dt className="text-[12px] text-legenda">Última visita</dt><dd className="text-marinho">{paciente.ultima_visita ? dataBR(paciente.ultima_visita) : "Ainda não veio"}</dd></div>
              <div><dt className="mb-1 text-[12px] text-legenda">Consentimento</dt><dd>{paciente.consentimento_em ? <Etiqueta tom="verde">Desde {dataBR(paciente.consentimento_em)}</Etiqueta> : <Etiqueta tom="cinza">sem opt-in</Etiqueta>}</dd></div>
            </dl>
            <div className="mt-4 border-t border-borda pt-4">
              <h3 className="text-[12px] font-medium !text-legenda">Orçamento em aberto</h3>
              {orcamento ? <Link para={`/orcamentos/${orcamento.id}`} className="mt-1 block font-semibold text-azul-profundo">{orcamento.descricao}<br />{brl(totalOrcamento(orcamento))}</Link> : <p className="mt-1">Nenhum no momento.</p>}
            </div>
          </> : <p className="mt-2 text-legenda">Selecione uma conversa.</p>}
        </Cartao>
      </div>
    </Pagina>
  );
}
