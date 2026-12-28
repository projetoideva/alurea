import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Botao, Etiqueta, Janela, Pagina, Tabela, Vazio } from "@/components/ui";
import { useDados } from "@/dados/store";
import { ORIGENS } from "@/dados/tipos";
import { validarPacientes } from "@/lib/csv";
import { dataBR, dia, normalizar, soDigitos, telefone, telefoneMascarado } from "@/lib/formato";

export function Pacientes() {
  const { dados, criar, atualizar, remover, avisar } = useDados();
  const [busca, setBusca] = useState("");
  const [origem, setOrigem] = useState("");
  const [id, setId] = useState("");
  const [excluir, setExcluir] = useState(false);
  const [resultado, setResultado] = useState<{ entraram: number; falhas: { linha: number; motivo: string }[] } | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);
  const digitos = soDigitos(busca);
  const lista = dados.pacientes.filter((p) => (!origem || p.origem === origem) && (normalizar(p.nome).includes(normalizar(busca)) || (digitos.length > 2 && p.telefone.includes(digitos))));
  const p = dados.pacientes.find((x) => x.id === id);

  async function importar(f: File) {
    const { validas, falhas } = validarPacientes(await f.text(), dados.pacientes.map((x) => x.telefone));
    validas.forEach((v) => criar("pacientes", { nome: v.nome, telefone: v.telefone, email: v.email, origem: ORIGENS.find((o) => normalizar(o) === normalizar(v.origem)) ?? "Outro", consentimento_em: null, nascimento: null, ultima_visita: null, criado_em: dia() }));
    setResultado({ entraram: validas.length, falhas });
  }
  return (
    <Pagina titulo="Base de pacientes" apoio={`${dados.pacientes.length} pacientes cadastrados`} acoes={<>
      <input ref={arquivo} type="file" accept=".csv,text/csv" className="hidden" aria-label="Arquivo CSV" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importar(f); e.target.value = ""; }} />
      <Botao variante="primario" onClick={() => arquivo.current?.click()}><Upload size={16} />Importar CSV</Botao></>}>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="campo sm:max-w-xs" type="search" aria-label="Buscar por nome ou telefone" placeholder="Buscar por nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select className="campo !w-auto" aria-label="Filtrar por origem" value={origem} onChange={(e) => setOrigem(e.target.value)}><option value="">Todas as origens</option>{ORIGENS.map((o) => <option key={o}>{o}</option>)}</select>
      </div>
      <Tabela rotulo="Pacientes" colunas={["Nome", "Telefone", "Origem", "Última visita", "Consentimento"]}>
        {lista.map((x) => <tr key={x.id}><td><button type="button" className="font-semibold text-azul-profundo" onClick={() => { setId(x.id); setExcluir(false); }}>{x.nome}</button></td><td>{telefoneMascarado(x.telefone)}</td><td>{x.origem}</td><td>{x.ultima_visita ? dataBR(x.ultima_visita) : "Ainda não veio"}</td>
          <td>{x.consentimento_em ? <Etiqueta tom="verde">{dataBR(x.consentimento_em)}</Etiqueta> : <Etiqueta tom="cinza">sem opt-in</Etiqueta>}</td></tr>)}
        {!lista.length && <tr><td colSpan={5}><Vazio titulo="Ninguém encontrado" texto="Confira a busca ou limpe o filtro de origem." /></td></tr>}
      </Tabela>
      {p && <Janela titulo={p.nome} lateral aoFechar={() => setId("")}>
        <dl className="space-y-3">{[["Telefone", telefone(p.telefone)], ["E-mail", p.email || "Não informado"], ["Origem", p.origem], ["Nascimento", p.nascimento ? dataBR(p.nascimento) : "Não informado"], ["Cadastro", dataBR(p.criado_em)]].map(([k, v]) => <div key={k}><dt className="text-[12px] text-legenda">{k}</dt><dd className="text-marinho">{v}</dd></div>)}</dl>
        <div className="mt-5 border-t border-borda pt-4"><h3 className="font-semibold">Consentimento para contato</h3>
          <p className="my-2">{p.consentimento_em ? `Registrado em ${dataBR(p.consentimento_em)}.` : "Sem registro. Este paciente não entra em campanhas."}</p>
          <Botao onClick={() => atualizar("pacientes", p.id, { consentimento_em: p.consentimento_em ? null : dia() })}>{p.consentimento_em ? "Retirar consentimento" : "Registrar consentimento"}</Botao></div>
        <div className="mt-5 border-t border-borda pt-4">
          {excluir ? <div className="rounded-controle border border-ambar-borda bg-ambar-fundo p-3"><p className="mb-3 text-[#9A4A06]">Excluir {p.nome}? O cadastro sai da base e a ação fica registrada.</p><div className="flex gap-2">
            <Botao onClick={() => { criar("atividades", { ator: "Usuário", acao: "Excluiu paciente", alvo: p.nome, nivel: "confirma", aprovada_por: "Usuário", quando: new Date().toISOString() }); remover("pacientes", p.id); setId(""); avisar("Paciente excluído"); }}>Excluir paciente</Botao><Botao variante="texto" onClick={() => setExcluir(false)}>Cancelar</Botao></div></div>
            : <Botao variante="texto" onClick={() => setExcluir(true)}>Excluir paciente</Botao>}</div>
      </Janela>}
      {resultado && <Janela titulo="Resultado da importação" aoFechar={() => setResultado(null)}>
        <p><strong className="text-verde">{resultado.entraram} entraram</strong> e <strong className={resultado.falhas.length ? "text-ambar-texto" : ""}>{resultado.falhas.length} falharam</strong>.</p>
        {resultado.entraram > 0 && <p className="mt-1 text-legenda">Entraram sem opt-in. Registre o consentimento antes de incluir em campanhas.</p>}
        {resultado.falhas.length > 0 && <ul className="mt-3 max-h-60 overflow-y-auto rounded-controle border border-borda">{resultado.falhas.map((f, i) => <li key={i} className="border-b border-borda px-3 py-2 last:border-0">Linha {f.linha}: {f.motivo}</li>)}</ul>}
      </Janela>}
    </Pagina>
  );
}
