import { useState } from "react";
import { CalendarDays, CreditCard, MessageCircle } from "lucide-react";
import { Botao, Cartao, Etiqueta, Grade, Janela, Pagina } from "@/components/ui";
import { useDados } from "@/dados/store";
import type { Conexao } from "@/dados/tipos";

const INFO = {
  WhatsApp: { icone: MessageCircle, texto: "Responder conversas e enviar follow-ups e campanhas.", passos: ["Tenha em mãos o número da clínica e acesso ao Facebook da empresa.", "A Meta envia um código por SMS para esse número.", "Só o dono do número pode informar o código."] },
  "Google Agenda": { icone: CalendarDays, texto: "Mostrar horários livres e registrar avaliações.", passos: ["O dono da agenda entra na própria conta Google.", "Ele autoriza o acesso à agenda da clínica.", "A autorização pode ser retirada a qualquer momento."] },
  Stone: { icone: CreditCard, texto: "Cobrar parcelas e conferir pagamentos.", passos: ["Peça as credenciais de integração à Stone.", "Elas ficam guardadas no servidor, nunca no navegador.", "Os pagamentos passam a ser conciliados no Financeiro."] },
};
export function Conexoes() {
  const { dados } = useDados();
  const [aberta, setAberta] = useState<Conexao["provedor"] | null>(null);
  return (
    <Pagina titulo="Conexões" apoio="Contas que a Alurea usa para agir fora do sistema" exemplo={false}>
      <Grade min={260}>{dados.conexoes.map((x) => { const I = INFO[x.provedor].icone; return <Cartao key={x.id} className="p-4"><div className="flex items-center justify-between"><I size={18} className="text-azul-profundo" /><Etiqueta tom={x.status === "conectado" ? "verde" : x.status === "erro" ? "ambar" : "neutro"}>{x.status === "conectado" ? "Conectado" : x.status === "erro" ? "Com erro" : "Não conectado"}</Etiqueta></div><h2 className="mt-3 text-[14.5px] font-semibold">{x.provedor}</h2><p className="my-2">{INFO[x.provedor].texto}</p>{x.erro_ultimo && <p className="mb-2 text-ambar-texto">{x.erro_ultimo}</p>}<Botao onClick={() => setAberta(x.provedor)}>Ver como conectar</Botao></Cartao>; })}</Grade>
      {aberta && <Janela titulo={`Conectar ${aberta}`} aoFechar={() => setAberta(null)}><ol className="list-decimal space-y-2 pl-5">{INFO[aberta].passos.map((s) => <li key={s}>{s}</li>)}</ol><p className="mt-4 rounded-controle border border-ambar-borda bg-ambar-fundo p-3 text-[#9A4A06]">Esta integração ainda não foi construída. Ela depende de uma função no servidor.</p></Janela>}
    </Pagina>
  );
}
