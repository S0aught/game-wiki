import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          soft: "rgb(var(--accent-soft-rgb) / <alpha-value>)",
        },
        canvas: "#f4f4f2",
        surface: "#ffffff",
        subtle: "#ecece8",
        hairline: "#e2e2dc",
        ink: {
          DEFAULT: "#09090b",
          secondary: "#52525b",
          muted: "#8a8a93",
        },
        signal: "#ff4f00",
      },
      fontFamily: {
        mono: [
          "JetBrains Mono",
          "SF Mono",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(9, 9, 11, 0.04), 0 4px 12px rgba(9, 9, 11, 0.02)",
        "card-hover":
          "0 4px 12px rgba(9, 9, 11, 0.06), 0 12px 28px rgba(9, 9, 11, 0.05)",
        command: "0 2px 8px rgba(9, 9, 11, 0.04), 0 0 0 1px rgba(9, 9, 11, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
