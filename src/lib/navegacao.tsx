/** Único arquivo que conhece o roteador. Para migrar (ex.: TanStack Router), troque só este miolo e o App.tsx. */
import { Link as LinkRR, useLocation, useNavigate, useParams } from "react-router-dom";
import type { AnchorHTMLAttributes } from "react";

export const Link = ({ para, ...p }: { para: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) => <LinkRR to={para} {...p} />;
export const useIr = () => useNavigate() as (para: string) => void;
export const useCaminho = () => useLocation().pathname;
export const useId = () => useParams().id ?? "";
