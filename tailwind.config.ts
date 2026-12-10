import type { Config } from "tailwindcss";

/**
 * IMMERSIVE DIGITAL ART — design tokens
 * 参考 Lusion：雾紫白画布 · 深空墨蓝舞台 · 钴蓝强调 · 胶囊按钮 · 大圆角
 */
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
        canvas: "#eef0f7",
        surface: "#ffffff",
        subtle: "#e4e6f0",
        hairline: "#dcdfeb",
        ink: {
          DEFAULT: "#0e1020",
          secondary: "#4d5168",
          muted: "#8f93a8",
        },
        // 钴蓝：主强调色
        cobalt: {
          50: "#eef0ff",
          100: "#dfe3ff",
          200: "#bcc4ff",
          300: "#8d99ff",
          400: "#5a68ff",
          DEFAULT: "#1f35ff",
          500: "#1f35ff",
          600: "#1426e0",
          700: "#101db0",
        },
        // 深空舞台
        stage: {
          DEFAULT: "#0b0d17",
          800: "#121527",
          700: "#1a1e36",
        },
        // 兼容旧 token
        signal: "#1f35ff",
      },
      fontFamily: {
        sans: [
          "Manrope Variable",
          "-apple-system",
          "BlinkMacSystemFont",
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono Variable",
          "SF Mono",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(14, 16, 32, 0.04), 0 8px 24px -12px rgba(14, 16, 32, 0.08)",
        "card-hover":
          "0 2px 4px rgba(14, 16, 32, 0.04), 0 24px 48px -16px rgba(31, 53, 255, 0.22)",
        command: "0 1px 2px rgba(14, 16, 32, 0.05), 0 0 0 1px rgba(14, 16, 32, 0.06)",
        pill: "inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 20px -6px rgba(14,16,32,0.45)",
        glow: "0 0 0 1px rgba(31,53,255,0.25), 0 12px 40px -8px rgba(31,53,255,0.55)",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translate3d(0, 28px, 0)" },
          "100%": { opacity: "1", transform: "translate3d(0, 0, 0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translate3d(0, 0, 0)" },
          "100%": { transform: "translate3d(-50%, 0, 0)" },
        },
        "menu-in": {
          "0%": { opacity: "0", transform: "translate3d(0,-12px,0) scale(0.98)" },
          "100%": { opacity: "1", transform: "translate3d(0,0,0) scale(1)" },
        },
      },
      animation: {
        rise: "rise 1.1s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fade-in 1.4s cubic-bezier(0.16, 1, 0.3, 1) both",
        marquee: "marquee 40s linear infinite",
        "menu-in": "menu-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
