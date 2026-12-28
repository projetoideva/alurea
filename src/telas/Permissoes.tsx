import { Cartao, Etiqueta, Grade, Pagina } from "@/components/ui";
import { NIVEIS } from "@/dados/regras";
import { useDados } from "@/dados/store";
import type { Nivel } from "@/dados/tipos";

const ORDEM: Nivel[] = ["direto", "confirma", "orienta"];
export function Permissoes() {
  const { dados, atualizar } = useDados();
  const modulos = [...new Set(dados.permissoes.map((p) => p.modulo))];
  return (
    <Pagina titulo="Permissões do assistente" apoio="Você decide o que ele faz sozinho e o que precisa do seu aval" exemplo={false}>
      <Grade>{ORDEM.map((n) => <Cartao key={n} className="p-4"><span className={`rounded px-1.5 py-0.5 text-[10.5px] font-bold uppercase ${NIVEIS[n].classe}`}>{NIVEIS[n].nome}</span><p className="mt-2">{NIVEIS[n].texto}</p></Cartao>)}</Grade>
      {modulos.map((m) => <section key={m} className="mt-6"><h2 className="mb-2 text-[14px] font-semibold">{m}</h2><Cartao>{dados.permissoes.filter((p) => p.modulo === m).map((p) => <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-borda px-4 py-3 last:border-0">
        <div className="min-w-[200px] flex-1"><p className="flex flex-wrap items-center gap-2 font-medium text-marinho">{p.nome}{p.obrigatorio && <Etiqueta>obrigatório</Etiqueta>}</p><p className="text-[12px] text-legenda">{p.descricao}</p></div>
        <div role="group" aria-label={`Nível para ${p.nome}`} className="flex rounded-controle border border-borda p-0.5">{ORDEM.map((n) => <button key={n} type="button" aria-pressed={p.nivel === n} disabled={p.obrigatorio && p.nivel !== n} onClick={() => !p.obrigatorio && atualizar("permissoes", p.id, { nivel: n })}
          className={`rounded-md px-2.5 py-1.5 text-[12px] ${p.nivel === n ? `font-semibold ${NIVEIS[n].classe}` : p.obrigatorio ? "cursor-not-allowed text-[#A9B7C9]" : "text-legenda hover:text-marinho"}`}>{NIVEIS[n].nome}</button>)}</div></div>)}</Cartao></section>)}
    </Pagina>
  );
}
