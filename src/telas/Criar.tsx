import { useEffect } from "react";
import { Image, LayoutTemplate, Newspaper, Type, Video } from "lucide-react";
import { Abertura, levarPedido, Pedido } from "@/components/Pedido";
import { Cartao, Etiqueta, Grade } from "@/components/ui";
import { useDados } from "@/dados/store";
import { CUSTO } from "@/dados/tipos";
import { dataBR, normalizar } from "@/lib/formato";
import { Link, useIr } from "@/lib/navegacao";

const TIPOS = [
  { nome: "Texto", rota: "/copy", icone: Type, custo: CUSTO.copy, texto: "Legendas, mensagens e anúncios", busca: /$^/ },
  { nome: "Imagem ou carrossel", rota: "/imagem-e-carrossel", icone: Image, custo: CUSTO.imagem, texto: "Posts, stories e sequências", busca: /imagem|carrossel|post|story|stories|arte|foto/ },
  { nome: "Vídeo", rota: "/estudio-de-video", icone: Video, custo: CUSTO.video, texto: "Vídeos curtos de 10 segundos", busca: /video|reels|filme/ },
  { nome: "Artigo", rota: "/blog", icone: Newspaper, custo: CUSTO.artigo, texto: "Conteúdo para o blog da clínica", busca: /artigo|blog/ },
  { nome: "Landing page", rota: "/landing-pages", icone: LayoutTemplate, custo: CUSTO.landing, texto: "Páginas para captar e agendar", busca: /pagina|landing|site/ },
];
export function Criar() {
  const { dados } = useDados();
  const ir = useIr();
  useEffect(() => { document.title = "Criar | Alurea"; }, []);
  const recentes = [...dados.criativos].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 4);
  return (
    <div className="mx-auto max-w-[940px] px-4 pb-28 sm:px-7">
      <Abertura titulo="O que vamos criar hoje?" apoio="Descreva a ideia e eu levo você para a ferramenta certa, ou escolha uma abaixo." />
      <Pedido rotulo="Descreva o que você quer criar" exemplo="Um carrossel com cinco cuidados depois do clareamento" botao="Continuar" aoEnviar={(t) => {
        const alvo = TIPOS.find((x) => x.busca.test(normalizar(t))) ?? TIPOS[0];
        levarPedido(t); ir(alvo.rota);
      }} />
      <Grade min={165} className="mt-9">{TIPOS.map(({ nome, rota, icone: I, custo, texto }) => <Link key={rota} para={rota} className="rounded-cartao border border-borda bg-white p-4 hover:border-azul-principal"><I size={18} className="text-azul-profundo" /><p className="mt-3 font-semibold text-marinho">{nome}</p><p className="text-[12px]">{texto}</p><p className="mt-2 text-[12px] text-legenda">{custo} créditos</p></Link>)}</Grade>
      <div className="mb-3 mt-9 flex items-center gap-2.5"><h2 className="text-[14px] font-semibold">Criados recentemente</h2><Etiqueta>Dados de exemplo</Etiqueta></div>
      <Cartao><ul>{recentes.map((k) => <li key={k.id} className="flex flex-wrap justify-between gap-x-4 border-b border-borda px-4 py-3 last:border-0"><span className="font-medium text-marinho">{k.pedido}</span><span className="text-[12px] text-legenda">{k.formato}, {dataBR(k.criado_em)}</span></li>)}</ul></Cartao>
    </div>
  );
}
