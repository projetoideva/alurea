import { normalizar, soDigitos } from "./formato";

/** Lê CSV com aspas, quebra de linha dentro de campo e separador "," ou ";". */
export function lerCsv(texto: string): string[][] {
  const t = texto.replace(/^\uFEFF/, "");
  const cab = t.split(/\r?\n/, 1)[0];
  const sep = (cab.match(/;/g)?.length ?? 0) > (cab.match(/,/g)?.length ?? 0) ? ";" : ",";
  const linhas: string[][] = []; let linha: string[] = [], campo = "", aspas = false;
  const fecharLinha = () => { linha.push(campo.trim()); if (linha.some(Boolean)) linhas.push(linha); linha = []; campo = ""; };
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (aspas) { if (ch !== '"') campo += ch; else if (t[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
    else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo.trim()); campo = ""; }
    else if (ch === "\n") fecharLinha();
    else if (ch !== "\r") campo += ch;
  }
  fecharLinha();
  return linhas;
}
export interface LinhaPaciente { nome: string; telefone: string; email: string; origem: string }
export function validarPacientes(texto: string, existentes: string[]) {
  const [cab, ...linhas] = lerCsv(texto);
  const col = (n: string) => (cab ?? []).map(normalizar).indexOf(n);
  const c = { nome: col("nome"), telefone: col("telefone"), email: col("email"), origem: col("origem") };
  if (c.nome < 0 || c.telefone < 0) return { validas: [], falhas: [{ linha: 1, motivo: "O arquivo precisa das colunas nome e telefone" }] };
  const vistos = new Set(existentes); const validas: LinhaPaciente[] = []; const falhas: { linha: number; motivo: string }[] = [];
  linhas.forEach((l, i) => {
    let tel = soDigitos(l[c.telefone] ?? "");
    if (tel.length > 11 && tel.startsWith("55")) tel = tel.slice(2);
    const nome = l[c.nome] ?? "", email = l[c.email] ?? "";
    const motivo = !nome ? "Nome vazio" : tel.length < 10 || tel.length > 11 ? "Telefone precisa de DDD e 8 ou 9 dígitos"
      : vistos.has(tel) ? "Telefone já cadastrado" : email && !/^\S+@\S+\.\S+$/.test(email) ? "E-mail inválido" : "";
    if (motivo) falhas.push({ linha: i + 2, motivo });
    else { vistos.add(tel); validas.push({ nome, telefone: tel, email, origem: l[c.origem] ?? "" }); }
  });
  return { validas, falhas };
}
