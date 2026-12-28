import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Pedido } from "@/components/Pedido";
import { Botao, Cartao, Etiqueta, Grade, Pagina, Rotulo } from "@/components/ui";
import { SEM_CONEXAO } from "@/dados/regras";
import { useDados } from "@/dados/store";
import { CUSTO } from "@/dados/tipos";
import { dataBR, dia } from "@/lib/formato";

export function Blog() {
  const { dados, criar, atualizar, avisar } = useDados();
  const [id, setId] = useState("");
  const a = dados.artigos.find((x) => x.id === id);
  if (a) return (
    <Pagina titulo="Editar artigo" apoio="As mudanças valem enquanto a página estiver aberta" acoes={<Botao variante="primario" onClick={() => avisar(`${SEM_CONEXAO} o banco de dados`)}>Publicar</Botao>}>
      <button type="button" onClick={() => setId("")} className="mb-4 flex items-center gap-1.5 font-semibold text-azul-profundo"><ArrowLeft size={16} />Todos os artigos</button>
      <Cartao className="max-w-3xl space-y-4 p-5">
        <Rotulo texto="Título"><input className="campo !text-[16px] font-semibold" value={a.titulo} onChange={(e) => atualizar("artigos", a.id, { titulo: e.target.value, atualizado_em: dia() })} /></Rotulo>
        <Rotulo texto="Texto"><textarea rows={16} className="campo !text-[14px] leading-relaxed" value={a.corpo} onChange={(e) => atualizar("artigos", a.id, { corpo: e.target.value, atualizado_em: dia() })} /></Rotulo>
        <p className="text-[12px] text-legenda">{a.corpo.trim() ? a.corpo.trim().split(/\s+/).length : 0} palavras</p>
      </Cartao>
    </Pagina>);
  return (
    <Pagina titulo="Blog" apoio="Artigos que respondem às dúvidas dos pacientes">
      <Pedido rotulo="Tema do artigo" exemplo="Um artigo sobre os cuidados nos primeiros dias depois de um implante" botao="Criar rascunho" aoEnviar={(t) => setId(criar("artigos", { titulo: t, corpo: "Rascunho de exemplo. O texto completo aparece aqui quando o modelo de IA for conectado.", atualizado_em: dia(), status: "rascunho", custo_creditos: 0 }))} />
      <p className="mb-7 mt-3 text-center text-[12px] text-legenda">Com a IA conectada, cada artigo usa {CUSTO.artigo} créditos.</p>
      <Grade min={280}>{dados.artigos.map((x) => <Cartao key={x.id} className="flex flex-col p-4">
        <span><Etiqueta tom={x.status === "publicado" ? "verde" : "neutro"}>{x.status === "publicado" ? "Publicado" : "Rascunho"}</Etiqueta></span>
        <h2 className="mt-3 text-[15px] font-semibold leading-snug">{x.titulo || "Sem título"}</h2><p className="mt-1.5 line-clamp-3">{x.corpo}</p>
        <p className="mb-3 mt-2 text-[12px] text-legenda">Atualizado em {dataBR(x.atualizado_em)}, {x.custo_creditos ? `${x.custo_creditos} créditos` : "exemplo sem custo"}</p>
        <Botao className="mt-auto self-start" onClick={() => setId(x.id)}>Editar</Botao></Cartao>)}</Grade>
    </Pagina>
  );
}
