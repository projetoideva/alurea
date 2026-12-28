import { useState } from "react";
import { Botao, Cartao, Etiqueta, Grade, Janela, Pagina, Rotulo } from "@/components/ui";
import { PUBLICOS, publicoDaCampanha, SEM_CONEXAO } from "@/dados/regras";
import { useDados } from "@/dados/store";
import { CUSTO, type Campanha } from "@/dados/tipos";
import { dataBR, dia, num } from "@/lib/formato";

export function Campanhas() {
  const { dados, criar, avisar } = useDados();
  const [nova, setNova] = useState(false);
  const [publico, setPublico] = useState<string>(PUBLICOS[0]);
  const [rever, setRever] = useState<Campanha | null>(null);
  const alvo = publicoDaCampanha(dados, publico);
  const revisao = rever && publicoDaCampanha(dados, rever.publico);
  return (
    <Pagina titulo="Campanhas" apoio="Mensagens para vários pacientes, sempre com aprovação" acoes={<Botao variante="primario" onClick={() => setNova(true)}>Nova campanha</Botao>}>
      <Grade min={300}>{dados.campanhas.map((g) => { const n = g.status === "concluida" ? g.destinatarios : publicoDaCampanha(dados, g.publico).com.length; return <Cartao key={g.id} className="flex flex-col p-4">
        <div className="flex items-start justify-between gap-2"><h2 className="text-[14.5px] font-semibold">{g.nome}</h2><Etiqueta tom={g.status === "concluida" ? "verde" : "neutro"}>{g.status === "concluida" ? "Concluída" : "Rascunho"}</Etiqueta></div>
        <p className="text-[12px] text-legenda">{g.publico}, criada em {dataBR(g.criada_em)}</p><p className="my-3 rounded-controle bg-gelo p-3 text-marinho">{g.mensagem}</p>
        <p className="mb-3">{num(n)} destinatários{g.status === "concluida" && `, ${g.entregues} entregues e ${g.respostas} ${g.respostas === 1 ? "resposta" : "respostas"}`}</p>
        {g.status !== "concluida" && <Botao className="mt-auto self-start" onClick={() => setRever(g)}>Revisar e aprovar</Botao>}</Cartao>; })}</Grade>
      {nova && <Janela titulo="Nova campanha" aoFechar={() => setNova(false)}><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); criar("campanhas", { nome: String(f.get("nome")), publico, destinatarios: alvo.com.length, mensagem: String(f.get("mensagem")), status: "rascunho", entregues: 0, respostas: 0, criada_em: dia() }); setNova(false); avisar("Rascunho salvo. Nada foi enviado."); }}>
        <Rotulo texto="Nome"><input name="nome" required className="campo" /></Rotulo>
        <Rotulo texto="Público"><select className="campo" value={publico} onChange={(e) => setPublico(e.target.value)}>{PUBLICOS.map((p) => <option key={p}>{p}</option>)}</select></Rotulo>
        <p>{alvo.com.length} pacientes recebem.{alvo.semOptIn > 0 && ` ${alvo.semOptIn} ficam de fora por falta de opt-in.`}</p>
        <Rotulo texto="Mensagem"><textarea name="mensagem" required rows={4} className="campo" /></Rotulo>
        <Botao variante="primario" type="submit" disabled={!alvo.com.length}>Salvar rascunho</Botao></form></Janela>}
      {rever && revisao && <Janela titulo="Revisar antes de enviar" aoFechar={() => setRever(null)}>
        <dl className="space-y-3">{[["Destinatários", revisao.com.map((p) => p.nome).join(", ") || "Ninguém"], ["Sem opt-in, não recebem", String(revisao.semOptIn)], ["Canal", "WhatsApp"], ["Custo", `${num(revisao.com.length * CUSTO.campanha)} créditos`], ["Mensagem", rever.mensagem]].map(([k, v]) => <div key={k}><dt className="text-[12px] text-legenda">{k}</dt><dd className="text-marinho">{v}</dd></div>)}</dl>
        <Botao variante="primario" className="mt-5" onClick={() => { setRever(null); avisar(`${SEM_CONEXAO} o WhatsApp. Nada foi enviado.`); }}>Aprovar e enviar</Botao></Janela>}
    </Pagina>
  );
}
