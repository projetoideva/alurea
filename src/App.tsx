import type { ComponentType } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { Vazio } from "./components/ui";
import { Funil } from "./telas/Funil";
import { Conversas } from "./telas/Conversas";
import { Orcamentos } from "./telas/Orcamentos";
import { OrcamentoDetalhe } from "./telas/OrcamentoDetalhe";
import { Financeiro } from "./telas/Financeiro";
import { Indicadores } from "./telas/Indicadores";
import { PosVenda } from "./telas/PosVenda";
import { Relacionamento } from "./telas/Relacionamento";
import { Pacientes } from "./telas/Pacientes";
import { Criar } from "./telas/Criar";
import { Copy, Estudio, Imagens } from "./telas/Geradores";
import { Blog } from "./telas/Blog";
import { LandingPages } from "./telas/LandingPages";
import { LandingEditor } from "./telas/LandingEditor";
import { Campanhas } from "./telas/Campanhas";
import { Parcerias } from "./telas/Parcerias";
import { Agentes } from "./telas/Agentes";
import { Permissoes } from "./telas/Permissoes";
import { Conexoes } from "./telas/Conexoes";

const ROTAS: [string, ComponentType][] = [
  ["/funil", Funil], ["/conversas", Conversas], ["/orcamentos", Orcamentos], ["/orcamentos/:id", OrcamentoDetalhe],
  ["/financeiro", Financeiro], ["/indicadores", Indicadores], ["/pos-venda", PosVenda], ["/relacionamento", Relacionamento],
  ["/pacientes", Pacientes], ["/criar", Criar], ["/copy", Copy], ["/estudio-de-video", Estudio], ["/imagem-e-carrossel", Imagens],
  ["/blog", Blog], ["/landing-pages", LandingPages], ["/landing-pages/:id", LandingEditor], ["/campanhas", Campanhas],
  ["/parcerias", Parcerias], ["/agentes", Agentes], ["/permissoes", Permissoes], ["/conexoes", Conexoes],
];

export const App = () => (
  <Shell>
    <Routes>
      <Route path="/" element={<Navigate to="/funil" replace />} />
      {ROTAS.map(([caminho, Tela]) => <Route key={caminho} path={caminho} element={<Tela />} />)}
      <Route path="*" element={<Vazio titulo="Página não encontrada" texto="O endereço mudou ou não existe. Escolha uma tela no menu." />} />
    </Routes>
  </Shell>
);
