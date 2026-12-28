import { Cartao, Chave, Etiqueta, Grade, Pagina } from "@/components/ui";
import { NIVEIS } from "@/dados/regras";
import { useDados } from "@/dados/store";
import { CUSTO } from "@/dados/tipos";
import { num } from "@/lib/formato";
import { Link } from "@/lib/navegacao";

export function Agentes() {
  const { dados, atualizar, saldo } = useDados();
  return (
    <Pagina titulo="Central de agentes" apoio={`${num(saldo)} créditos disponíveis. Cada turno de conversa usa ${CUSTO.agente}.`}>
      <Grade min={260}>{dados.agentes.map((a) => <Cartao key={a.id} className="p-4"><div className="flex items-start justify-between gap-3"><h2 className="text-[14.5px] font-semibold">{a.nome}</h2><Chave ligada={a.ativo} rotulo={`Agente ${a.nome}`} aoMudar={() => atualizar("agentes", a.id, { ativo: !a.ativo })} /></div><p className="my-2">{a.funcao}</p><p className="mb-2 text-[12px] text-legenda">{a.acoes_semana} ações nesta semana</p>{a.aguardando > 0 ? <Etiqueta tom="ambar">{a.aguardando} aguardando aprovação</Etiqueta> : <Etiqueta>{a.ativo ? "Em dia" : "Pausado"}</Etiqueta>}</Cartao>)}</Grade>
      <div className="mb-3 mt-6 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-[15px] font-semibold">Registro de atividades</h2><Link para="/permissoes" className="font-semibold text-azul-profundo">Ajustar permissões</Link></div>
      <Cartao><ul>{dados.atividades.map((x) => <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-borda px-4 py-3 last:border-0"><div><p className="font-medium text-marinho">{x.acao}: {x.alvo}</p><p className="text-[12px] text-legenda">{x.ator}, {new Date(x.quando).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}{x.aprovada_por && `, aprovado por ${x.aprovada_por}`}</p></div><span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${NIVEIS[x.nivel].classe}`}>{NIVEIS[x.nivel].nome}</span></li>)}</ul></Cartao>
    </Pagina>
  );
}
