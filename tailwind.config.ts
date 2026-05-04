import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#ff6b00",
          "orange-dark": "#c94f00",
          "orange-soft": "#ff9a3d"
        },
        surface: {
          black: "#050505",
          ink: "#0a0a0b",
          charcoal: "#111113",
          steel: "#191a1d",
          border: "#2b2d33",
          muted: "#9ca3af"
        }
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "Segoe UI",
          "Arial",
          "sans-serif"
        ]
      },
      boxShadow: {
        "orange-glow": "0 0 0 1px rgba(255, 107, 0, 0.24), 0 22px 60px rgba(255, 107, 0, 0.16)",
        card: "0 24px 80px rgba(0, 0, 0, 0.35)"
      }
    }
  },
  plugins: []
};

export default config;
