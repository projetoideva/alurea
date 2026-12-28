const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const brl = (v: number) => moeda.format(v);
export const num = (v: number) => v.toLocaleString("pt-BR");
export const pct = (v: number) => `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

/** Data local no formato AAAA-MM-DD, deslocada em dias a partir de hoje. */
export function dia(deslocamento = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + deslocamento);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const paraData = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`);
export const dataBR = (iso: string) => paraData(iso).toLocaleDateString("pt-BR");
export const diasDesde = (iso: string) =>
  Math.round((paraData(dia()).getTime() - paraData(iso).getTime()) / 86400000);

export const soDigitos = (t: string) => t.replace(/\D/g, "");
export function telefone(t: string): string {
  const d = soDigitos(t);
  return d.length === 11
    ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
    : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}
export const telefoneMascarado = (t: string) => {
  const d = soDigitos(t);
  return `(${d.slice(0, 2)}) •••••-${d.slice(-2).padStart(4, "•")}`;
};
export const iniciais = (nome: string) => {
  const p = nome.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
};
/** Texto sem acento e em minúsculas, para busca. */
export const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const novoId = () => crypto.randomUUID();
