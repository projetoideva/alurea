import { useState } from "react";
import { ArrowLeft, Check, Monitor, Smartphone } from "lucide-react";
import { Botao, Cartao, Chave, Etiqueta, Pagina, Rotulo, Vazio } from "@/components/ui";
import { SEM_CONEXAO } from "@/dados/regras";
import { useDados } from "@/dados/store";
import type { Pagina as TPagina } from "@/dados/tipos";
import { Link, useId } from "@/lib/navegacao";

function Previa({ p, celular }: { p: TPagina; celular: boolean }) {
  const c = p.conteudo, escuro = p.modelo === "vendas", lado = c.formulario && !celular;
  return (
    <div className={`mx-auto overflow-hidden rounded-controle border border-borda bg-white ${celular ? "max-w-[340px]" : ""}`}>
      <div className={`${escuro ? "bg-marinho" : "bg-gelo"} grid items-center gap-6 px-5 py-9 ${lado ? "sm:grid-cols-[1.3fr_1fr] sm:px-9" : ""}`}>
        <div><p className={`text-[26px] font-bold leading-tight tracking-tight ${escuro ? "text-white" : "text-marinho"}`}>{c.titulo}</p><p className={`mt-3 text-[14px] ${escuro ? "text-[#C3D1E4]" : ""}`}>{c.subtitulo}</p>
          {!c.formulario && <span className="mt-5 inline-block rounded-controle bg-marca px-5 py-2.5 font-semibold text-white">{c.botao}</span>}</div>
        {c.formulario && <div className="rounded-cartao border border-borda bg-white p-4"><div className="space-y-2">{["Nome", "Telefone"].map((x) => <div key={x} className="rounded-controle border border-borda px-3 py-2 text-legenda">{x}</div>)}<p className="text-[11px] text-legenda">Aceito receber contato da clínica.</p><div className="rounded-controle bg-marca py-2.5 text-center font-semibold text-white">{c.botao}</div></div></div>}
      </div>
      <ul className="space-y-2.5 px-5 py-7 sm:px-9">{c.beneficios.filter(Boolean).map((b, i) => <li key={i} className="flex gap-2 text-[14px] text-marinho"><Check size={17} className="mt-0.5 shrink-0 text-verde" />{b}</li>)}</ul>
      {c.endereco && <p className="border-t border-borda px-5 py-4 text-[12px] text-legenda sm:px-9">{c.endereco}</p>}
    </div>
  );
}
export function LandingEditor() {
  const { dados, atualizar, avisar } = useDados();
  const id = useId();
  const [celular, setCelular] = useState(false);
  const p = dados.paginas.find((x) => x.id === id);
  if (!p) return <Pagina titulo="Página" apoio="Não encontrada" exemplo={false}><Cartao><Vazio titulo="Esta página não existe" texto="Sem banco de dados, páginas novas somem ao recarregar." /></Cartao></Pagina>;
  const muda = (m: Partial<TPagina["conteudo"]>) => atualizar("paginas", p.id, { conteudo: { ...p.conteudo, ...m } });
  return (
    <Pagina titulo={p.nome || "Sem nome"} apoio="Edite à esquerda e veja o resultado ao lado" acoes={<><Etiqueta tom={p.status === "publicada" ? "verde" : "neutro"}>{p.status === "publicada" ? "Publicada" : "Rascunho"}</Etiqueta><Botao variante="primario" onClick={() => avisar(`${SEM_CONEXAO} o banco de dados`)}>Publicar</Botao></>}>
      <Link para="/landing-pages" className="mb-4 inline-flex items-center gap-1.5 font-semibold text-azul-profundo"><ArrowLeft size={16} />Todas as páginas</Link>
      <div className="grid items-start gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
        <Cartao className="space-y-3 p-4">
          <Rotulo texto="Nome da página"><input className="campo" value={p.nome} onChange={(e) => atualizar("paginas", p.id, { nome: e.target.value })} /></Rotulo>
          <Rotulo texto="Título"><textarea rows={2} className="campo" value={p.conteudo.titulo} onChange={(e) => muda({ titulo: e.target.value })} /></Rotulo>
          <Rotulo texto="Texto de apoio"><textarea rows={3} className="campo" value={p.conteudo.subtitulo} onChange={(e) => muda({ subtitulo: e.target.value })} /></Rotulo>
          <Rotulo texto="Texto do botão"><input className="campo" value={p.conteudo.botao} onChange={(e) => muda({ botao: e.target.value })} /></Rotulo>
          <Rotulo texto="Benefícios, um por linha"><textarea rows={4} className="campo" value={p.conteudo.beneficios.join("\n")} onChange={(e) => muda({ beneficios: e.target.value.split("\n") })} /></Rotulo>
          <Rotulo texto="Endereço"><input className="campo" value={p.conteudo.endereco} onChange={(e) => muda({ endereco: e.target.value })} /></Rotulo>
          <div className="flex items-center justify-between"><span>Mostrar formulário</span><Chave ligada={p.conteudo.formulario} rotulo="Mostrar formulário" aoMudar={() => muda({ formulario: !p.conteudo.formulario })} /></div>
        </Cartao>
        <Cartao className="min-w-0 p-4"><div className="mb-3 flex gap-2"><Botao aria-pressed={!celular} className={celular ? "" : "!border-azul-principal"} onClick={() => setCelular(false)}><Monitor size={16} />Computador</Botao><Botao aria-pressed={celular} className={celular ? "!border-azul-principal" : ""} onClick={() => setCelular(true)}><Smartphone size={16} />Celular</Botao></div><Previa p={p} celular={celular} /></Cartao>
      </div>
    </Pagina>
  );
}
