import { Cartao, Chave, Etiqueta, Grade, Pagina, Vazio } from "@/components/ui";
import { semRetorno } from "@/dados/regras";
import { useDados } from "@/dados/store";
import { dia, diasDesde } from "@/lib/formato";

export function Relacionamento() {
  const { dados, atualizar } = useDados();
  const proximo = (nasc: string) => { const ano = Number(dia().slice(0, 4)); const d = `${ano}${nasc.slice(4)}`; return -diasDesde(d >= dia() ? d : `${ano + 1}${nasc.slice(4)}`); };
  const aniversarios = dados.pacientes.flatMap((p) => (p.nascimento ? [{ p, em: proximo(p.nascimento) }] : [])).filter((x) => x.em <= 30).sort((a, b) => a.em - b.em);
  const sumidos = dados.pacientes.filter(semRetorno).sort((a, b) => a.ultima_visita!.localeCompare(b.ultima_visita!));
  const linha = "flex flex-wrap items-center justify-between gap-2 border-b border-borda px-4 py-3 last:border-0";
  return (
    <Pagina titulo="Relacionamento" apoio="Motivos para manter contato com quem já é paciente">
      <Grade min={300}>
        <Cartao><h2 className="border-b border-borda p-4 text-[14px] font-semibold">Aniversários em 30 dias</h2>
          {aniversarios.length ? <ul>{aniversarios.map(({ p, em }) => <li key={p.id} className={linha}><span className="font-medium text-marinho">{p.nome}</span><Etiqueta tom={em === 0 ? "azul" : "neutro"}>{em === 0 ? "Hoje" : em === 1 ? "Amanhã" : `Em ${em} dias`}</Etiqueta></li>)}</ul> : <Vazio titulo="Nenhum aniversário" texto="Ninguém faz aniversário nos próximos 30 dias." />}</Cartao>
        <Cartao><h2 className="border-b border-borda p-4 text-[14px] font-semibold">Sem retorno há mais de 6 meses</h2>
          {sumidos.length ? <ul>{sumidos.map((p) => <li key={p.id} className={linha}><span><span className="font-medium text-marinho">{p.nome}</span><span className="block text-[12px] text-legenda">Última visita há {Math.floor(diasDesde(p.ultima_visita!) / 30)} meses</span></span>{p.consentimento_em ? <Etiqueta tom="verde">Com opt-in</Etiqueta> : <Etiqueta tom="cinza">sem opt-in</Etiqueta>}</li>)}</ul> : <Vazio titulo="Todos em dia" texto="Ninguém está há mais de 6 meses sem visita." />}</Cartao>
      </Grade>
      <h2 className="mb-1 mt-6 text-[15px] font-semibold">Réguas de relacionamento</h2>
      <p className="mb-3 text-[12.5px] text-legenda">Uma régua ativa só agenda. O envio depende da conexão do WhatsApp.</p>
      <Grade min={260}>{dados.reguas.map((r) => <Cartao key={r.id} className="p-4">
        <div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold">{r.nome}</h3><p className="text-[12px] text-legenda">{r.gatilho}</p></div><Chave ligada={r.ativa} rotulo={`Régua ${r.nome}`} aoMudar={() => atualizar("reguas", r.id, { ativa: !r.ativa })} /></div>
        <ul className="mt-3 space-y-2 border-t border-borda pt-3">{r.passos.map((s, i) => <li key={i}><span className="text-[12px] font-semibold text-legenda">Dia {s.dia}, {s.canal}</span><br />{s.texto}</li>)}</ul>
      </Cartao>)}</Grade>
    </Pagina>
  );
}
