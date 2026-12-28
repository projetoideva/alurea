import { Children, cloneElement, isValidElement, useEffect, useRef, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from "react";
import { X } from "lucide-react";

export function Pagina({ titulo, apoio, acoes, exemplo = true, children }: {
  titulo: string; apoio: string; acoes?: ReactNode; exemplo?: boolean; children: ReactNode;
}) {
  useEffect(() => { document.title = `${titulo} | Alurea`; }, [titulo]);
  return (
    <div className="px-4 py-6 pb-28 sm:px-7">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[21px] font-bold leading-tight tracking-[-0.3px]">{titulo}</h1>
            {exemplo && <Etiqueta>Dados de exemplo</Etiqueta>}
          </div>
          <p className="mt-1 text-[12.5px] text-legenda">{apoio}</p>
        </div>
        {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
      </header>
      {children}
    </div>
  );
}

export const Cartao = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <section className={`rounded-cartao border border-borda bg-white ${className}`}>{children}</section>
);

export const Grade = ({ min = 240, className = "", children }: { min?: number; className?: string; children: ReactNode }) => (
  <div className={`grid gap-4 ${className}`} style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` }}>{children}</div>
);

/** Indicadores: dois por linha no celular, todos na mesma linha em tela larga. */
export const Indicadores = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div className={`grid grid-cols-1 gap-3 min-[350px]:grid-cols-2 min-[350px]:[&>*:last-child:nth-child(odd)]:col-span-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-4 lg:[&>*:last-child:nth-child(odd)]:col-span-1 ${className}`}>{children}</div>
);

export function Indicador({ nome, valor, apoio, tom }: { nome: string; valor: string; apoio?: string; tom?: "verde" | "ambar" }) {
  const cor = tom === "verde" ? "text-verde" : tom === "ambar" ? "text-ambar-texto" : "text-legenda";
  return (
    <Cartao className="min-w-0 p-3 sm:p-4">
      <p className="text-[12px] font-medium text-legenda">{nome}</p>
      <p className="mt-1 text-[17px] font-bold sm:text-[22px] leading-tight tracking-tight text-marinho">{valor}</p>
      {apoio && <p className={`mt-1 text-[12px] ${cor}`}>{apoio}</p>}
    </Cartao>
  );
}

type Variante = "primario" | "secundario" | "texto";
const estilos: Record<Variante, string> = {
  primario: "bg-marca text-white font-semibold hover:brightness-95",
  secundario: "border border-borda bg-white text-paragrafo font-semibold hover:bg-gelo",
  texto: "text-azul-profundo font-semibold hover:text-marinho",
};
export function Botao({ variante = "secundario", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return (
    <button type="button" {...p}
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-controle px-3.5 py-1.5 text-[12.5px] disabled:cursor-not-allowed disabled:opacity-50 ${estilos[variante]} ${className}`} />
  );
}

export type Tom = "neutro" | "verde" | "ambar" | "azul" | "cinza";
const tons: Record<Tom, string> = {
  neutro: "border-borda bg-gelo text-legenda",
  cinza: "border-borda bg-white text-legenda",
  verde: "border-[#CDE8DD] bg-[#E7F4EF] text-verde",
  ambar: "border-ambar-borda bg-ambar-fundo text-[#9A4A06]",
  azul: "border-[#D3E6F6] bg-[#EAF3FC] text-azul-profundo",
};
export const Etiqueta = ({ tom = "neutro", children }: { tom?: Tom; children: ReactNode }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tons[tom]}`}>{children}</span>
);

type Celula = ReactElement<{ children?: ReactNode; colSpan?: number; "data-rotulo"?: string }>;
/** Marca cada célula com o nome da coluna, usado quando a linha vira cartão no celular. */
export const linhasRotuladas = (colunas: string[], linhas: ReactNode) =>
  Children.map(linhas, (tr) => !isValidElement(tr) ? tr : cloneElement(tr as Celula, {
    children: Children.map((tr as Celula).props.children, (td, i) =>
      !isValidElement(td) || (td as Celula).props.colSpan ? td : cloneElement(td as Celula, { "data-rotulo": colunas[i] })),
  }));

export const Tabela = ({ rotulo, colunas, children }: { rotulo: string; colunas: string[]; children: ReactNode }) => (
  <Cartao className="overflow-hidden">
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={rotulo}>
      <table className="tabela">
        <thead><tr>{colunas.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{linhasRotuladas(colunas, children)}</tbody>
      </table>
    </div>
  </Cartao>
);

export const Vazio = ({ titulo, texto }: { titulo: string; texto: string }) => (
  <div className="px-5 py-10 text-center">
    <p className="font-semibold text-marinho">{titulo}</p>
    <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-legenda">{texto}</p>
  </div>
);

export function Abas<T extends string>({ abas, ativa, aoMudar, rotulo }: { abas: readonly T[]; ativa: T; aoMudar: (a: T) => void; rotulo: string }) {
  return (
    <div role="group" aria-label={rotulo} className="flex max-w-full flex-wrap gap-1 rounded-controle border border-borda bg-white p-1">
      {abas.map((a) => (
        <button key={a} type="button" aria-pressed={a === ativa} onClick={() => aoMudar(a)}
          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-[12.5px] ${a === ativa ? "bg-[#EAF3FC] font-semibold text-azul-profundo" : "font-medium text-legenda hover:text-marinho"}`}>
          {a}
        </button>
      ))}
    </div>
  );
}

/** Janela nativa: o navegador cuida do foco e da tecla Esc. `lateral` abre como painel à direita. */
export function Janela({ titulo, aoFechar, lateral, children }: { titulo: string; aoFechar: () => void; lateral?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={titulo} onClose={aoFechar} onClick={(e) => e.target === ref.current && ref.current?.close()}
      className={`bg-white p-0 text-paragrafo ${lateral
        ? "m-0 ml-auto h-dvh max-h-none w-full max-w-[400px]"
        : "m-auto max-h-[88dvh] w-[calc(100%-32px)] max-w-[520px] rounded-cartao"}`}>
      <div className="flex items-center justify-between border-b border-borda px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{titulo}</h2>
        <button type="button" aria-label="Fechar" onClick={() => ref.current?.close()} className="rounded-controle p-2 text-legenda hover:bg-gelo"><X size={17} /></button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export const Rotulo = ({ texto, children }: { texto: string; children: ReactNode }) => (
  <label className="block text-[12px] font-medium text-legenda"><span className="mb-1 block">{texto}</span>{children}</label>
);

export function Chave({ ligada, aoMudar, rotulo }: { ligada: boolean; aoMudar: () => void; rotulo: string }) {
  return (
    <button type="button" role="switch" aria-checked={ligada} aria-label={rotulo} onClick={aoMudar}
      className={`relative h-6 w-11 shrink-0 rounded-full ${ligada ? "bg-azul-profundo" : "bg-[#A9B7C9]"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-[left] ${ligada ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
