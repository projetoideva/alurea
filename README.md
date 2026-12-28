# Alurea

Plataforma para clínicas de odontologia e estética: gestão, suporte, marketing e agentes de IA.

Esta versão é só front-end, com dados fictícios em memória. Recarregar a página volta ao estado inicial.

## Rodar

```bash
npm install
npm run dev
npm run build
```

## Onde fica cada coisa

| Pasta | Conteúdo |
| --- | --- |
| `src/telas` | uma tela por arquivo |
| `src/components` | shell, menu, assistente e peças de interface |
| `src/dados/tipos.ts` | formato dos dados, todos com `clinica_id` |
| `src/dados/repositorio.ts` | ponto de carga dos dados; as gravações passam por `store.tsx` |
| `src/dados/regras.ts` | regras de opt-in, orçamento parado e níveis de permissão |
| `src/lib/navegacao.tsx` | único arquivo, além de `App.tsx` e `main.tsx`, que conhece o roteador |

## Ainda não existe

- Login, banco de dados e RLS
- Envio por WhatsApp, cobrança pela Stone e Google Agenda
- Geração por IA: os geradores devolvem um exemplo fixo e não gastam créditos

As travas de permissão e de opt-in daqui são só de interface. Repita-as no banco e nas funções de servidor.
Chaves de API nunca entram neste código.
