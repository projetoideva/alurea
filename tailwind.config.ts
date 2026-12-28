import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "640px", md: "700px", menu: "880px", lg: "1100px", xl: "1320px" },
    extend: {
      colors: {
        "azul-principal": "#0AA5E8",
        ciano: "#22D3EE",
        "azul-profundo": "#0870B8",
        marinho: "#0A1626",
        paragrafo: "#3E4C63",
        legenda: "#5F6E86",
        gelo: "#F4F8FE",
        borda: "#E6ECF5",
        sidebar: "#06111F",
        verde: "#047857",
        "ambar-texto": "#B45309",
        "ambar-fundo": "#FDF0E1",
        "ambar-borda": "#F0D9B5",
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
      backgroundImage: { marca: "linear-gradient(100deg, #0AA5E8, #22D3EE)" },
      borderRadius: { cartao: "12px", controle: "8px" },
    },
  },
} satisfies Config;
