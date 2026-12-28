import { useEffect, useState } from "react";
import { Copy as IconeCopiar, Play, Trash2 } from "lucide-react";
import { Abertura, Pedido } from "@/components/Pedido";
import { Botao, Cartao, Etiqueta, Vazio } from "@/components/ui";
import { useDados } from "@/dados/store";
import { CUSTO, type Criativo, type TipoCriativo } from "@/dados/tipos";
import { dataBR, dia } from "@/lib/formato";

/** Retorno fixo de exemplo. Troque pela chamada à função de servidor (gerar-copy etc.); a chave nunca fica aqui. */
const gerarExemplo = (tipo: TipoCriativo, pedido: string) =>
  tipo === "copy" ? `Texto de exemplo para "${pedido}". A versão escrita pela IA aparece aqui quando o modelo for conectado.` : pedido;

const CONFIG: Record<TipoCriativo, { tela: string; titulo: string; apoio: string; exemplo: string; formatos: string[]; custo: number }> = {
  copy: { tela: "Copy", titulo: "O que você quer escrever?", apoio: "Legendas, mensagens e anúncios a partir de um pedido simples.", exemplo: "Descreva o que você quer escrever", formatos: ["Legenda", "WhatsApp", "Anúncio", "E-mail"], custo: CUSTO.copy },
  imagem: { tela: "Imagem e carrossel", titulo: "Que imagem você precisa?", apoio: "Posts, stories e carrosséis no padrão da clínica.", exemplo: "Um post sobre a importância do fio dental, com fundo claro", formatos: ["Post quadrado", "Story", "Carrossel"], custo: CUSTO.imagem },
  video: { tela: "Estúdio de vídeo", titulo: "Descreva a cena do vídeo", apoio: "Vídeos de 10 segundos para redes sociais e anúncios.", exemplo: "A recepção da clínica pela manhã, câmera andando devagar", formatos: ["Vertical 9:16", "Horizontal 16:9", "Quadrado 1:1"], custo: CUSTO.video },
};
const PROPORCAO: Record<string, string> = { Story: "9/16", "Vertical 9:16": "9/16", "Horizontal 16:9": "16/9" };

function Previa({ k }: { k: Criativo }) {
  return (
    <div className="flex h-52 items-center justify-center border-b border-borda bg-[#EDF3FA] p-3">
      <div className="relative flex h-full max-w-full items-center justify-center overflow-hidden rounded-controle bg-sidebar p-3 text-center text-[12px] font-semibold leading-snug text-white" style={{ aspectRatio: PROPORCAO[k.formato] ?? "1/1" }}>
        <span className="absolute inset-x-0 top-0 h-1 bg-marca" />
        {k.tipo === "video" && <Play size={18} className="absolute bottom-2 right-2" aria-hidden />}
        <span className="line-clamp-5">{k.texto}</span>
      </div>
    </div>
  );
}
function Gerador({ tipo }: { tipo: TipoCriativo }) {
  const cfg = CONFIG[tipo];
  const { dados, criar, remover, avisar } = useDados();
  const [formato, setFormato] = useState(cfg.formatos[0]);
  const [telas, setTelas] = useState(5);
  useEffect(() => { document.title = `${cfg.tela} | Alurea`; }, [cfg.tela]);
  const custo = formato === "Carrossel" ? cfg.custo * telas : cfg.custo;
  const lista = dados.criativos.filter((k) => k.tipo === tipo);
  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-28 sm:px-7">
      <Abertura titulo={cfg.titulo} apoio={cfg.apoio} />
      <Pedido rotulo={cfg.exemplo} exemplo={cfg.exemplo} botao="Gerar" aoEnviar={(pedido) => { criar("criativos", { tipo, formato, pedido, texto: gerarExemplo(tipo, pedido), criado_em: dia(), custo_creditos: 0, exemplo: true }); avisar("Exemplo criado, sem gastar créditos"); }}
        opcoes={<><select aria-label="Formato" className="campo !w-auto !py-1.5" value={formato} onChange={(e) => setFormato(e.target.value)}>{cfg.formatos.map((f) => <option key={f}>{f}</option>)}</select>
          {formato === "Carrossel" && <select aria-label="Quantidade de telas" className="campo !w-auto !py-1.5" value={telas} onChange={(e) => setTelas(Number(e.target.value))}>{[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n} telas</option>)}</select>}</>} />
      <p className="mt-3 text-center text-[12px] text-legenda">Com a IA conectada, este pedido usa {custo} créditos.</p>
      <div className="mb-3 mt-9 flex items-center gap-2.5"><h2 className="text-[14px] font-semibold">Histórico</h2><Etiqueta>Dados de exemplo</Etiqueta></div>
      {lista.length ? <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${tipo === "copy" ? 280 : 230}px), 1fr))` }}>{lista.map((k) => <Cartao key={k.id} className="flex flex-col overflow-hidden">
        {tipo !== "copy" && <Previa k={k} />}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-semibold">{k.pedido}</h3>{tipo === "copy" && <p className="mt-2 line-clamp-5">{k.texto}</p>}
          <p className="mb-3 mt-2 text-[12px] text-legenda">{k.formato}, {dataBR(k.criado_em)}, {k.exemplo ? "exemplo sem custo" : `${k.custo_creditos} créditos`}</p>
          <div className="mt-auto flex gap-2">{tipo === "copy" && <Botao onClick={() => { navigator.clipboard.writeText(k.texto).then(() => avisar("Texto copiado"), () => avisar("O navegador não permitiu copiar")); }}><IconeCopiar size={16} />Copiar</Botao>}
            <Botao variante="texto" aria-label={`Remover ${k.pedido}`} onClick={() => remover("criativos", k.id)}><Trash2 size={16} />Remover</Botao></div>
        </div></Cartao>)}</div> : <Cartao><Vazio titulo="Nada por aqui ainda" texto="O que você gerar aparece neste histórico." /></Cartao>}
    </div>
  );
}
export const Copy = () => <Gerador key="copy" tipo="copy" />;
export const Imagens = () => <Gerador key="imagem" tipo="imagem" />;
export const Estudio = () => <Gerador key="video" tipo="video" />;
