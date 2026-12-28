import { CLINICA, mocks } from "./mocks";
import type { Dados } from "./tipos";

/**
 * Único ponto de entrada dos dados. Para usar o Supabase, troque o miolo destas
 * funções por consultas; as telas não precisam mudar.
 */
export const sessao = { clinica_id: CLINICA, usuario: "Usuário", clinica: "Minha clínica" };

export function carregarDados(): Dados {
  const copia = structuredClone(mocks);
  for (const chave of Object.keys(copia) as (keyof Dados)[]) {
    (copia[chave] as { clinica_id: string }[]) = (copia[chave] as { clinica_id: string }[]).filter(
      (r) => r.clinica_id === sessao.clinica_id,
    );
  }
  return copia;
}
