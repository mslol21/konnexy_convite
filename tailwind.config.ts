import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-bricolage)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        paper: "var(--theme-paper)",
        "paper-warm": "var(--theme-paper-warm)",
        ink: "var(--theme-ink)",
        "ink-muted": "var(--theme-ink-muted)",
        accent: "var(--theme-accent)",
        "accent-soft": "var(--theme-accent-soft)",
        line: "var(--theme-line)",
      },
    },
  },
  plugins: [],
};

export default config;
