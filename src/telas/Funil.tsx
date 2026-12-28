import { useState } from "react";
import { Cartao, Etiqueta, Indicador, Indicadores, Pagina } from "@/components/ui";
import { estaParado } from "@/dados/regras";
import { totalOrcamento, useDados } from "@/dados/store";
import { ETAPAS, type Etapa } from "@/dados/tipos";
import { brl, diasDesde, pct } from "@/lib/formato";
import { Link } from "@/lib/navegacao";

export function Funil() {
  const { dados, moverEtapa, nomePaciente } = useDados();
  const [sobre, setSobre] = useState<Etapa | null>(null);
  const todos = dados.orcamentos;
  const abertos = todos.filter((o) => o.etapa !== "fechado");
  const fechados = todos.filter((o) => o.etapa === "fechado");
  const soma = (l: typeof todos) => l.reduce((s, o) => s + totalOrcamento(o), 0);
  const prevista = abertos.reduce((s, o) => s + totalOrcamento(o) * (ETAPAS.find((e) => e.id === o.etapa)?.peso ?? 0), 0);

  return (
    <Pagina titulo="Funil" apoio="Do primeiro contato ao fechamento">
      <Indicadores>
        <Indicador nome="Em aberto" valor={brl(soma(abertos))} apoio={`${abertos.length} orçamentos`} />
        <Indicador nome="Taxa de fechamento" valor={todos.length ? pct(fechados.length / todos.length) : "0%"} apoio={`${fechados.length} de ${todos.length} fechados`} />
        <Indicador nome="Ticket médio" valor={brl(fechados.length ? soma(fechados) / fechados.length : 0)} apoio="Média dos fechados" />
        <Indicador nome="Receita prevista" valor={brl(prevista)} apoio="Em aberto, com peso por etapa" />
      </Indicadores>
      <div className="mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 sm:snap-none" tabIndex={0} role="region" aria-label="Quadro do funil">
        {ETAPAS.map((e) => {
          const cartoes = todos.filter((o) => o.etapa === e.id);
          return (
            <section key={e.id} aria-label={e.nome}
              onDragOver={(ev) => { ev.preventDefault(); setSobre(e.id); }} onDragLeave={() => setSobre(null)}
              onDrop={(ev) => { ev.preventDefault(); setSobre(null); moverEtapa(ev.dataTransfer.getData("text/plain"), e.id); }}
              className={`w-[84%] max-w-[300px] shrink-0 snap-start sm:w-[250px] rounded-cartao border p-2.5 xl:w-auto xl:min-w-[210px] xl:flex-1 ${sobre === e.id ? "border-azul-principal bg-[#EAF3FC]" : "border-borda bg-[#EDF3FA]"}`}>
              <header className="px-1 pb-2.5">
                <h2 className="flex justify-between text-[13px] font-semibold"><span>{e.nome}</span><span className="text-legenda">{cartoes.length}</span></h2>
                <p className="text-[12px] text-legenda">{brl(soma(cartoes))}</p>
              </header>
              <div className="flex flex-col gap-2">
                {cartoes.map((o) => (
                  <article key={o.id} draggable onDragStart={(ev) => ev.dataTransfer.setData("text/plain", o.id)} className="cursor-grab rounded-[10px] border border-borda bg-white p-3">
                    <Link para={`/orcamentos/${o.id}`} className="font-semibold text-marinho hover:text-azul-profundo">{nomePaciente(o.paciente_id)}</Link>
                    <p className="font-semibold text-azul-profundo">{brl(totalOrcamento(o))}</p>
                    <p className="mb-2 text-[12px] text-legenda">{o.descricao}</p>
                    {estaParado(o) ? <Etiqueta tom="ambar">Parado há {diasDesde(o.parado_desde)} dias</Etiqueta>
                      : o.etapa === "fechado" ? <Etiqueta tom="verde">Fechado</Etiqueta> : <Etiqueta>Em andamento</Etiqueta>}
                    <select aria-label={`Mover ${nomePaciente(o.paciente_id)} para`} value={o.etapa} onChange={(ev) => moverEtapa(o.id, ev.target.value as Etapa)} className="campo mt-2.5 !py-1.5 !text-[12px]">
                      {ETAPAS.map((x) => <option key={x.id} value={x.id}>{x.id === o.etapa ? `Etapa: ${x.nome}` : `Mover para ${x.nome}`}</option>)}
                    </select>
                  </article>
                ))}
                {!cartoes.length && <Cartao className="border-dashed p-4 text-center text-[12px] text-legenda">Arraste um cartão para cá</Cartao>}
              </div>
            </section>
          );
        })}
      </div>
    </Pagina>
  );
}
