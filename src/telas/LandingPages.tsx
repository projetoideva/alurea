import { useEffect, useState, type ReactNode } from "react";
import { Abertura, Pedido } from "@/components/Pedido";
import { Botao, Etiqueta } from "@/components/ui";
import { useDados } from "@/dados/store";
import type { ModeloPagina, Pagina } from "@/dados/tipos";
import { num } from "@/lib/formato";
import { Link, useIr } from "@/lib/navegacao";

const B = ({ c = "bg-borda", h = 3, w = "100%", r = 2 }: { c?: string; h?: number; w?: string | number; r?: number }) => <span className={`block shrink-0 ${c}`} style={{ height: h, width: w, borderRadius: r }} />;
const MINIATURAS: Record<ModeloPagina, ReactNode> = {
  captacao: <div className="h-full bg-white p-[11px]"><div className="mb-[9px] flex items-center gap-1"><B c="bg-azul-principal" h={9} w={9} r={3} /><B w={20} /><span className="ml-auto"><B c="bg-[#DCF0FC]" h={8} w={26} r={3} /></span></div>
    <div className="flex gap-2"><div className="flex-1 space-y-1"><B c="bg-marinho" h={7} r={3} /><B c="bg-marinho" h={7} w="70%" r={3} /><div className="space-y-[3px] pb-1 pt-0.5"><B /><B w="85%" /></div><B c="bg-azul-principal" h={13} w={62} r={4} /></div><div className="w-[52px] rounded-[5px] bg-[#EDF3FA]" /></div></div>,
  agendamento: <div className="h-full space-y-2 bg-white p-[11px]"><B c="bg-marinho" h={6} w="55%" r={3} /><div className="grid grid-cols-7 gap-[3px]">{Array.from({ length: 14 }, (_, i) => <B key={i} c={i === 3 ? "bg-azul-principal" : [2, 4, 9].includes(i) ? "bg-[#DCF0FC]" : "bg-[#EDF3FA]"} h={11} />)}</div><div className="flex gap-1">{[0, 1, 2].map((i) => <B key={i} c="bg-[#EDF3FA]" h={9} w="33%" r={3} />)}</div><B c="bg-marinho" h={13} r={4} /></div>,
  vendas: <div className="h-full space-y-1 bg-marinho p-[11px]"><B c="bg-white" h={7} w="72%" r={3} /><B c="bg-ciano" h={7} w="45%" r={3} /><div className="space-y-[3px] py-1.5"><B c="bg-[#2A4260]" /><B c="bg-[#2A4260]" w="80%" /></div><div className="flex items-end gap-[5px]"><B c="bg-[#14263C]" h={34} w="32%" r={5} /><B c="bg-azul-principal" h={44} w="32%" r={5} /><B c="bg-[#14263C]" h={34} w="32%" r={5} /></div></div>,
  reativacao: <div className="flex h-full items-center bg-gelo p-[11px]"><div className="w-full space-y-1 rounded-[7px] border border-borda bg-white p-2.5"><div className="flex justify-center pb-1"><B c="bg-marinho" h={6} w="60%" r={3} /></div><B c="bg-[#EDF3FA]" h={9} r={3} /><B c="bg-[#EDF3FA]" h={9} r={3} /><div className="pt-1"><B c="bg-marca" h={12} r={4} /></div></div></div>,
};
export const MODELOS: Record<ModeloPagina, { nome: string; conteudo: Pagina["conteudo"] }> = {
  captacao: { nome: "Captação de leads", conteudo: { titulo: "Agende sua avaliação", subtitulo: "Conte o que você gostaria de melhorar e receba um plano explicado passo a passo.", botao: "Quero agendar", beneficios: ["Conversa individual", "Plano com etapas e valores claros", "Horários durante a semana"], endereco: "Rua Exemplo, 100, Centro", formulario: true } },
  agendamento: { nome: "Agendamento", conteudo: { titulo: "Escolha o melhor horário", subtitulo: "Deixe seu contato e a equipe confirma o dia com você.", botao: "Pedir horário", beneficios: ["Confirmação pela equipe", "Lembrete no dia anterior"], endereco: "Rua Exemplo, 100, Centro", formulario: true } },
  vendas: { nome: "Página de vendas", conteudo: { titulo: "Conheça o tratamento antes de decidir", subtitulo: "Entenda as etapas, os cuidados e as formas de pagamento.", botao: "Falar com a equipe", beneficios: ["Etapas explicadas", "Condições de pagamento", "Acompanhamento após o procedimento"], endereco: "Rua Exemplo, 100, Centro", formulario: false } },
  reativacao: { nome: "Reativação de base", conteudo: { titulo: "Faz tempo que você não vem", subtitulo: "Que tal escolher um horário para a sua revisão?", botao: "Escolher horário", beneficios: ["Revisão completa", "Horários flexíveis"], endereco: "Rua Exemplo, 100, Centro", formulario: true } },
};
export function LandingPages() {
  const { dados, criar } = useDados();
  const ir = useIr();
  const [todos, setTodos] = useState(false);
  useEffect(() => { document.title = "Landing pages | Alurea"; }, []);
  const nova = (modelo: ModeloPagina, pedido?: string) => {
    const m = MODELOS[modelo];
    ir(`/landing-pages/${criar("paginas", { nome: pedido ? pedido.slice(0, 48) : m.nome, modelo, status: "rascunho", leads: 0, conteudo: { ...m.conteudo, beneficios: [...m.conteudo.beneficios] } })}`);
  };
  const leads = dados.paginas.reduce((s, p) => s + p.leads, 0);
  return (
    <div className="mx-auto max-w-[916px] px-4 pb-28 pt-4 sm:px-7">
      <div className="flex justify-center pt-4"><span className="inline-flex items-center gap-[7px] rounded-full border border-borda bg-white px-3 py-1 text-[11.5px] font-semibold text-azul-profundo"><span className="h-1.5 w-1.5 rounded-full bg-azul-principal" />Landing pages</span></div>
      <Abertura titulo={<>Transforme uma ideia<br />em uma página que capta</>} apoio="Descreva do seu jeito ou comece por um modelo. Depois é só pedir os ajustes." />
      <Pedido rotulo="Descreva a página que você quer" exemplo="Uma página para quem quer agendar uma avaliação, com formulário curto e o endereço da clínica" dica="ou anexe um print da página que você gosta" botao="Criar"
        aoEnviar={(t) => nova(/retorno|reativ|volta/i.test(t) ? "reativacao" : /agend|hor[aá]rio/i.test(t) ? "agendamento" : /vend|tratamento/i.test(t) ? "vendas" : "captacao", t)} />
      <div className="mb-3 mt-10 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-[12.5px] font-bold uppercase tracking-[0.8px] !text-legenda">Modelos prontos e editáveis</h2><span className="text-[12px] text-legenda">Clique em um para começar</span></div>
      <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(186px,1fr))]">{(Object.keys(MODELOS) as ModeloPagina[]).map((m) => <button key={m} type="button" onClick={() => nova(m)} className="overflow-hidden rounded-[13px] border border-borda bg-white text-left hover:border-azul-principal"><div aria-hidden className="h-[132px] border-b border-borda">{MINIATURAS[m]}</div><p className="px-3 py-2.5 text-[12px] font-semibold text-marinho">{MODELOS[m].nome}</p></button>)}</div>
      <div className="mt-10 flex flex-wrap items-center gap-2.5 border-t border-borda pt-[18px]">
        <span className="text-[12.5px] text-legenda">Suas páginas:</span>
        {dados.paginas.slice(0, todos ? undefined : 4).map((p) => <Link key={p.id} para={`/landing-pages/${p.id}`} className="inline-flex items-center gap-[7px] rounded-controle border border-borda bg-white px-3 py-1.5 text-[12.5px] font-medium hover:border-azul-principal"><span className={`h-1.5 w-1.5 rounded-full ${p.status === "publicada" ? "bg-verde" : "bg-[#A9B7C9]"}`} /><span className="max-w-[220px] truncate">{p.nome}</span><span className="sr-only">{p.status}</span></Link>)}
        {dados.paginas.length > 4 && <Botao variante="texto" onClick={() => setTodos(!todos)}>{todos ? "Ver menos" : "Ver todas"}</Botao>}
        <span className="flex items-center gap-2 text-[12px] text-legenda sm:ml-auto">{dados.paginas.length} páginas, {num(leads)} leads neste mês <Etiqueta>Dados de exemplo</Etiqueta></span>
      </div>
    </div>
  );
}
