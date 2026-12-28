import { useState } from "react";
import { Botao, Chave, Indicador, Indicadores, Janela, Pagina, Rotulo, Tabela } from "@/components/ui";
import { useDados } from "@/dados/store";
import { pct } from "@/lib/formato";

export function Parcerias() {
  const { dados, criar, atualizar } = useDados();
  const [nova, setNova] = useState(false);
  const l = dados.parcerias, ind = l.reduce((s, p) => s + p.indicacoes, 0), fec = l.reduce((s, p) => s + p.fechados, 0);
  return (
    <Pagina titulo="Parcerias" apoio="Negócios da região que indicam pacientes" acoes={<Botao variante="primario" onClick={() => setNova(true)}>Nova parceria</Botao>}>
      <Indicadores className="mb-4"><Indicador nome="Parcerias ativas" valor={String(l.filter((p) => p.ativa).length)} apoio={`${l.length} no total`} /><Indicador nome="Indicações" valor={String(ind)} /><Indicador nome="Fechados" valor={String(fec)} apoio={`${ind ? pct(fec / ind) : "0%"} das indicações`} /></Indicadores>
      <Tabela rotulo="Parcerias" colunas={["Parceiro", "Tipo", "Bairro", "Contato", "Indicações", "Fechados", "Ativa"]}>{l.map((p) => <tr key={p.id}><td className="font-semibold text-marinho">{p.nome}</td><td>{p.tipo}</td><td>{p.bairro}</td><td>{p.contato}</td><td>{p.indicacoes}</td><td>{p.fechados}</td><td><Chave ligada={p.ativa} rotulo={`Parceria ${p.nome}`} aoMudar={() => atualizar("parcerias", p.id, { ativa: !p.ativa })} /></td></tr>)}</Tabela>
      {nova && <Janela titulo="Nova parceria" aoFechar={() => setNova(false)}><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k)); criar("parcerias", { nome: v("nome"), tipo: v("tipo"), bairro: v("bairro"), contato: v("contato"), indicacoes: 0, fechados: 0, ativa: true }); setNova(false); }}>
        {[["nome", "Nome do parceiro"], ["tipo", "Tipo de negócio"], ["bairro", "Bairro"], ["contato", "Pessoa de contato"]].map(([k, t]) => <Rotulo key={k} texto={t}><input name={k} required className="campo" /></Rotulo>)}<Botao variante="primario" type="submit">Adicionar parceria</Botao></form></Janela>}
    </Pagina>
  );
}
