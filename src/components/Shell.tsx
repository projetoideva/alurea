import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { sessao } from "@/dados/repositorio";
import { useDados } from "@/dados/store";
import { iniciais } from "@/lib/formato";
import { Link, useCaminho } from "@/lib/navegacao";
import { Assistente } from "./Assistente";
import { MENU } from "./menu";

export function Shell({ children }: { children: ReactNode }) {
  const caminho = useCaminho();
  const { dados, avisos } = useDados();
  const [fechados, setFechados] = useState<string[]>([]);
  const [aberto, setAberto] = useState(false);
  useEffect(() => { setAberto(false); window.scrollTo(0, 0); }, [caminho]);

  const contadores = {
    conversas: dados.conversas.reduce((s, c) => s + c.nao_lidas, 0),
    agentes: dados.agentes.reduce((s, a) => s + a.aguardando, 0),
  };

  return (
    <div className="min-h-dvh">
      <nav aria-label="Menu principal" className="sticky top-0 z-20 flex max-h-dvh w-full flex-col bg-sidebar py-3 menu:fixed menu:max-h-none menu:inset-y-0 menu:left-0 menu:w-[226px] menu:py-5">
        <div className="flex items-center gap-[9px] px-[18px] menu:pb-5">
          <img src="/logo.png" alt="" className="h-[30px] w-[30px] object-contain" />
          <span className="text-[15.5px] font-bold tracking-[2.6px] text-white">ALUREA</span>
          <button type="button" aria-expanded={aberto} aria-controls="itens-menu" onClick={() => setAberto(!aberto)}
            className="ml-auto flex items-center gap-2 rounded-controle bg-[#14263C] px-3 py-2 text-[12.5px] font-semibold text-white menu:hidden">
            {aberto ? <X size={16} /> : <Menu size={16} />}Menu
          </button>
        </div>
        <div id="itens-menu" className={`${aberto ? "flex" : "hidden"} min-h-0 flex-1 flex-col menu:flex`}>
          <div className="min-h-0 flex-1 overflow-y-auto pt-4 [scrollbar-color:#1E3350_transparent] [scrollbar-width:thin] menu:pt-0">
            {MENU.map(({ grupo, itens }) => {
              const recolhido = fechados.includes(grupo);
              return (
                <div key={grupo} className="mb-3.5 px-3">
                  <button type="button" aria-expanded={!recolhido}
                    onClick={() => setFechados((f) => (recolhido ? f.filter((x) => x !== grupo) : [...f, grupo]))}
                    className="flex w-full items-center justify-between px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.9px] text-[#8698B0] hover:text-[#C3D1E4]">
                    {grupo}<ChevronDown size={12} className={`transition-transform ${recolhido ? "-rotate-90" : ""}`} />
                  </button>
                  {!recolhido && (
                    <ul className="flex flex-col gap-0.5">
                      {itens.map(({ nome, rota, icone: Icone, contador }) => {
                        const ativo = caminho === rota || caminho.startsWith(`${rota}/`);
                        const n = contador ? contadores[contador] : 0;
                        return (
                          <li key={rota}>
                            <Link para={rota} aria-current={ativo ? "page" : undefined}
                              className={`flex items-center gap-2.5 rounded-controle px-3 py-2.5 text-[13.5px] menu:py-2 menu:text-[12.5px] ${ativo ? "bg-[#14263C] font-semibold text-white" : "font-medium text-[#9FB0C7] hover:text-white"}`}>
                              <Icone size={16} aria-hidden />{nome}
                              {n > 0 && <span className="ml-auto rounded-full bg-azul-principal px-1.5 text-[10px] font-bold leading-4 text-white">{n}</span>}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mx-3 flex items-center gap-[9px] border-t border-[#16293F] pt-3.5">
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#1C3550] text-[11px] font-bold text-white">{iniciais(sessao.usuario)}</span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold leading-tight text-white">{sessao.usuario}</p>
              <p className="truncate text-[11px] leading-tight text-[#8698B0]">{sessao.clinica}</p>
            </div>
          </div>
        </div>
      </nav>
      <main className="min-w-0 menu:ml-[226px]">{children}</main>
      <Assistente key="assistente" />
      <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-center gap-2">
        {avisos.map((a) => <p key={a.id} className="rounded-controle bg-marinho px-4 py-2.5 text-[12.5px] font-medium text-white shadow-lg">{a.texto}</p>)}
      </div>
    </div>
  );
}
