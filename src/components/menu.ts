import {
  Activity, Bot, CircleDollarSign, FileText, Filter, HeartHandshake, Image, LayoutTemplate, Link2, MapPin,
  Megaphone, MessageCircle, Newspaper, ShieldCheck, Sparkles, Type, Users, UserRoundCheck, Video, type LucideIcon,
} from "lucide-react";

export interface ItemMenu { nome: string; rota: string; icone: LucideIcon; contador?: "conversas" | "agentes" }
export const MENU: { grupo: string; itens: ItemMenu[] }[] = [
  { grupo: "Gestão", itens: [
    { nome: "Funil", rota: "/funil", icone: Filter },
    { nome: "Conversas", rota: "/conversas", icone: MessageCircle, contador: "conversas" },
    { nome: "Orçamentos", rota: "/orcamentos", icone: FileText },
    { nome: "Financeiro", rota: "/financeiro", icone: CircleDollarSign },
    { nome: "Indicadores", rota: "/indicadores", icone: Activity }] },
  { grupo: "Suporte", itens: [
    { nome: "Pós-venda", rota: "/pos-venda", icone: UserRoundCheck },
    { nome: "Relacionamento", rota: "/relacionamento", icone: HeartHandshake },
    { nome: "Base de pacientes", rota: "/pacientes", icone: Users }] },
  { grupo: "Marketing", itens: [
    { nome: "Criar", rota: "/criar", icone: Sparkles },
    { nome: "Copy", rota: "/copy", icone: Type },
    { nome: "Estúdio de vídeo", rota: "/estudio-de-video", icone: Video },
    { nome: "Imagem e carrossel", rota: "/imagem-e-carrossel", icone: Image },
    { nome: "Blog", rota: "/blog", icone: Newspaper },
    { nome: "Landing pages", rota: "/landing-pages", icone: LayoutTemplate },
    { nome: "Campanhas", rota: "/campanhas", icone: Megaphone },
    { nome: "Parcerias", rota: "/parcerias", icone: MapPin }] },
  { grupo: "Agentes de IA", itens: [
    { nome: "Central de agentes", rota: "/agentes", icone: Bot, contador: "agentes" },
    { nome: "Permissões do assistente", rota: "/permissoes", icone: ShieldCheck },
    { nome: "Conexões", rota: "/conexoes", icone: Link2 }] },
];
export const nomeDaTela = (caminho: string) =>
  MENU.flatMap((g) => g.itens).find((i) => caminho === i.rota || caminho.startsWith(`${i.rota}/`))?.nome ?? "Início";
