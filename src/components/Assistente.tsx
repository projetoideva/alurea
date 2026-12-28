import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Mic, Plus, Sparkles, X } from "lucide-react";
import { estaParado, nivelDaAcao, NIVEIS, SEM_CONEXAO } from "@/dados/regras";
import { totalOrcamento, useDados } from "@/dados/store";
import type { Nivel } from "@/dados/tipos";
import { brl, diasDesde, normalizar, novoId, num } from "@/lib/formato";
import { useCaminho, useIr } from "@/lib/navegacao";
import { nomeDaTela } from "./menu";
import { Botao } from "./ui";

interface Fala {
  id: string; de: "usuario" | "assistente"; texto: string; nivel?: Nivel; ir?: { rota: string; nome: string };
  proposta?: { ids: string[]; nomes: string[]; situacao: "pendente" | "feito" | "cancelado" };
}
const PREVIA = "Oi! Passando para saber se ficou alguma dúvida sobre o seu orçamento.";
const SUGESTOES = ["Resumir o que mudou hoje", "Criar follow-up para quem está parado", "Explicar um número desta tela"];

export function Assistente() {
  const { dados, saldo, atualizar, registrar, nomePaciente, avisar } = useDados();
  const tela = nomeDaTela(useCaminho());
  const ir = useIr();
  const [aberto, setAberto] = useState(false);
  const [falas, setFalas] = useState<Fala[]>([]);
  const [texto, setTexto] = useState("");
  const fim = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => { if (aberto) campo.current?.focus(); }, [aberto]);
  useEffect(() => { fim.current?.scrollIntoView({ block: "nearest" }); }, [falas]);

  const agendar = (ids: string[]) => ids.forEach((id) => {
    const o = dados.orcamentos.find((x) => x.id === id);
    if (o) atualizar("orcamentos", id, { followup: [...o.followup, { id: novoId(), dia: diasDesde(o.parado_desde) + 1, canal: "WhatsApp", texto: PREVIA, saiu_em: null }] });
  });

  function responder(pedido: string): Omit<Fala, "id" | "de"> {
    const t = normalizar(pedido);
    const parados = dados.orcamentos.filter(estaParado);
    if (/(whatsapp|google|agenda)/.test(t) && /conect/.test(t)) {
      registrar({ acao: "Orientou uma conexão", alvo: "Conexões", nivel: "orienta", aprovada_por: null });
      return { nivel: "orienta", texto: "Essa conexão só o dono da conta pode autorizar. Abro a tela certa e você segue de lá.", ir: { rota: "/conexoes", nome: "Abrir Conexões" } };
    }
    if (/(campanha|dispar)/.test(t)) {
      registrar({ acao: "Orientou a criação de campanha", alvo: "Campanhas", nivel: "orienta", aprovada_por: null });
      return { nivel: "orienta", texto: "Monte a campanha na tela própria: lá você vê público, custo e quem não tem opt-in antes de aprovar.", ir: { rota: "/campanhas", nome: "Abrir Campanhas" } };
    }
    if (/follow|parad/.test(t)) {
      if (!parados.length) return { nivel: "direto", texto: "Nenhum orçamento está parado há mais de 7 dias." };
      const nivel = nivelDaAcao(dados, "criar_followup");
      const ids = parados.map((o) => o.id), nomes = parados.map((o) => nomePaciente(o.paciente_id));
      if (nivel === "direto") {
        agendar(ids);
        registrar({ acao: "Agendou follow-up", alvo: nomes.join(", "), nivel, aprovada_por: null });
        return { nivel, texto: `Agendei um contato para ${nomes.join(", ")}. Nenhuma mensagem foi enviada.` };
      }
      if (nivel === "orienta") {
        registrar({ acao: "Orientou follow-up", alvo: "Orçamentos", nivel, aprovada_por: null });
        return { nivel, texto: "Pela sua configuração, só oriento nesta ação. Abra o orçamento e adicione um passo na régua.", ir: { rota: "/orcamentos", nome: "Abrir Orçamentos" } };
      }
      return { nivel, texto: "Posso agendar este contato. Confira antes de confirmar:", proposta: { ids, nomes, situacao: "pendente" } };
    }
    if (/resum|mudou|numero|explic|funil/.test(t)) {
      const abertos = dados.orcamentos.filter((o) => o.etapa !== "fechado");
      const fechados = dados.orcamentos.length - abertos.length;
      registrar({ acao: "Resumiu os números", alvo: tela, nivel: "direto", aprovada_por: null });
      return { nivel: "direto", texto: /numero|explic/.test(t)
        ? `A taxa de fechamento divide os orçamentos fechados (${fechados}) pelo total (${dados.orcamentos.length}). A receita prevista soma os abertos, com peso maior para quem está mais perto de fechar.`
        : `São ${abertos.length} orçamentos em aberto, somando ${brl(abertos.reduce((s, o) => s + totalOrcamento(o), 0))}. ${parados.length} estão parados há mais de 7 dias e ${dados.conversas.reduce((s, c) => s + c.nao_lidas, 0)} mensagens esperam leitura.` };
    }
    return { nivel: "orienta", texto: "Ainda não estou ligado a um modelo de IA. Por enquanto sei resumir os números, preparar follow-up e mostrar onde conectar suas contas." };
  }

  function enviar(pedido: string) {
    if (!pedido.trim()) return;
    const r = responder(pedido);
    setFalas((f) => [...f, { id: novoId(), de: "usuario", texto: pedido.trim() }, { id: novoId(), de: "assistente", ...r }]);
    setTexto("");
  }
  function decidir(f: Fala, ok: boolean) {
    if (!f.proposta) return;
    if (ok) agendar(f.proposta.ids);
    registrar({ acao: ok ? "Agendou follow-up" : "Follow-up recusado", alvo: f.proposta.nomes.join(", "), nivel: "confirma", aprovada_por: ok ? "Usuário" : null });
    const situacao = ok ? "feito" as const : "cancelado" as const;
    setFalas((l) => l.map((x) => (x.id === f.id && x.proposta ? { ...x, proposta: { ...x.proposta, situacao } } : x)));
  }

  if (!aberto) return (
    <button type="button" aria-label="Abrir o assistente" onClick={() => setAberto(true)}
      className="fixed bottom-4 right-4 z-30 flex h-12 w-12 sm:bottom-5 sm:right-5 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-marca text-white shadow-[0_10px_26px_rgba(10,165,232,0.42)]"><Sparkles size={24} /></button>
  );
  const redondo = "flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-borda bg-gelo";
  return (
    <aside aria-label="Assistente" onKeyDown={(e) => e.key === "Escape" && setAberto(false)}
      className="fixed bottom-4 right-4 z-30 flex max-h-[calc(100dvh-32px)] w-[384px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-2xl border border-borda bg-white shadow-[0_18px_44px_rgba(10,22,38,0.16)]">
      <header className="flex items-center gap-2.5 border-b border-borda px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-controle bg-marca text-white"><Sparkles size={16} /></span>
        <div className="flex-1"><p className="text-[13px] font-semibold leading-tight text-marinho">Assistente</p><p className="text-[11px] text-legenda">Você está em {tela}</p></div>
        <button type="button" aria-label="Fechar o assistente" onClick={() => setAberto(false)} className="rounded-controle p-2 text-legenda hover:bg-gelo"><X size={17} /></button>
      </header>
      <div aria-live="polite" className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4">
        {!falas.length && <>
          <p className="text-[12.5px]">Olá! Posso agir nesta tela ou só explicar o que você está vendo.</p>
          {SUGESTOES.map((s) => <button key={s} type="button" onClick={() => enviar(s)} className="rounded-controle border border-borda bg-gelo px-3 py-2 text-left text-[12px] hover:border-azul-principal">{s}</button>)}
        </>}
        {falas.map((f) => f.de === "usuario"
          ? <p key={f.id} className="max-w-[85%] self-end rounded-xl bg-[#EEF1F5] px-3 py-2 text-[12.5px] text-marinho">{f.texto}</p>
          : <div key={f.id} className="text-[12.5px]">
              {f.nivel && <span className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${NIVEIS[f.nivel].classe}`}>{NIVEIS[f.nivel].nome}</span>}
              <p>{f.texto}</p>
              {f.ir && <Botao className="mt-2" onClick={() => ir(f.ir!.rota)}>{f.ir.nome}</Botao>}
              {f.proposta && <div className="mt-2 rounded-cartao border border-ambar-borda p-3">
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px]">
                  <dt className="text-legenda">Para</dt><dd>{f.proposta.nomes.join(", ")}</dd>
                  <dt className="text-legenda">Canal</dt><dd>WhatsApp</dd>
                  <dt className="text-legenda">Custo</dt><dd>Nada para agendar. {num(f.proposta.ids.length)} créditos quando for enviado.</dd>
                  <dt className="text-legenda">Prévia</dt><dd>{PREVIA}</dd>
                </dl>
                {f.proposta.situacao === "pendente"
                  ? <div className="mt-3 flex flex-wrap gap-2"><Botao variante="primario" onClick={() => decidir(f, true)}>Confirmar</Botao><Botao onClick={() => ir("/orcamentos")}>Revisar</Botao><Botao variante="texto" onClick={() => decidir(f, false)}>Cancelar</Botao></div>
                  : <p className={`mt-3 font-semibold ${f.proposta.situacao === "feito" ? "text-verde" : "text-legenda"}`}>{f.proposta.situacao === "feito" ? "Agendado. Nada foi enviado." : "Cancelado."}</p>}
              </div>}
            </div>)}
        <div ref={fim} />
      </div>
      <form className="border-t border-borda p-3" onSubmit={(e: FormEvent) => { e.preventDefault(); enviar(texto); }}>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Anexar arquivo" onClick={() => avisar(SEM_CONEXAO)} className={redondo}><Plus size={17} /></button>
          <input ref={campo} value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Pedido ao assistente" placeholder="Peça qualquer coisa" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[16px] sm:text-[12.5px] text-marinho placeholder:text-legenda" />
          <button type="button" aria-label="Gravar áudio" onClick={() => avisar(SEM_CONEXAO)} className={redondo}><Mic size={16} /></button>
          <button type="submit" aria-label="Enviar" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-marca text-white"><ArrowUp size={17} /></button>
        </div>
        <p className="mt-2 text-[10px] text-legenda">{num(saldo)} créditos disponíveis</p>
      </form>
    </aside>
  );
}
