import { useEffect, useState, type ReactNode } from "react";
import { ArrowUp, Mic, Plus } from "lucide-react";
import { SEM_CONEXAO } from "@/dados/regras";
import { useDados } from "@/dados/store";

let pendente = "";
/** Leva o pedido escrito em "Criar" para a próxima tela. */
export const levarPedido = (t: string) => { pendente = t; };

/** Entrada livre em texto, comum às telas de Marketing. */
export function Pedido({ rotulo, exemplo, botao, dica, opcoes, aoEnviar }: { rotulo: string; exemplo: string; botao: string; dica?: string; opcoes?: ReactNode; aoEnviar: (t: string) => void }) {
  const [t, setT] = useState(() => pendente);
  useEffect(() => { pendente = ""; }, []);
  const { avisar } = useDados();
  const redondo = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-borda bg-white hover:bg-gelo";
  return (
    <form className="mx-auto max-w-[700px] rounded-[20px] border border-borda bg-white p-4 shadow-[0_6px_20px_rgba(10,22,38,0.05)] sm:px-[22px] sm:pt-[22px]"
      onSubmit={(e) => { e.preventDefault(); if (t.trim()) { aoEnviar(t.trim()); setT(""); } }}>
      <textarea aria-label={rotulo} placeholder={exemplo} rows={3} value={t} onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
        className="w-full resize-none bg-transparent text-[16px] leading-relaxed text-marinho outline-none placeholder:text-legenda" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Anexar arquivo" onClick={() => avisar(SEM_CONEXAO)} className={redondo}><Plus size={17} /></button>
        {opcoes}{dica && <span className="hidden text-[12.5px] text-legenda sm:inline">{dica}</span>}
        <div className="ml-auto flex items-center gap-2">
          <button type="button" aria-label="Gravar áudio" onClick={() => avisar(SEM_CONEXAO)} className={redondo}><Mic size={17} /></button>
          <button type="submit" disabled={!t.trim()} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-marca px-4 text-[12.5px] font-semibold text-white disabled:opacity-60"><ArrowUp size={16} />{botao}</button>
        </div>
      </div>
    </form>
  );
}
export const Abertura = ({ titulo, apoio }: { titulo: ReactNode; apoio: string }) => (
  <header className="mb-7 pt-6 text-center">
    <h1 className="text-[28px] font-semibold leading-[1.14] tracking-[-1px] sm:text-[40px] sm:tracking-[-1.5px]">{titulo}</h1>
    <p className="mx-auto mt-3 max-w-lg text-[15px] text-legenda">{apoio}</p>
  </header>
);
