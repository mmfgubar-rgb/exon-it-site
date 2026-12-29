import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F4F5F7",
        ink: "#161A1F",
        muted: "#3E4752",
        line: "#E2E5E9",
        steel: "#5E6872",
        cyan: {
          DEFAULT: "#00AEEF",
          deep: "#006E96",
          btn: "#0077A8",
        },
        navy: "#10161F",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-manrope)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 4px 24px rgba(16, 22, 31, 0.06)",
      },
      maxWidth: {
        page: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;
