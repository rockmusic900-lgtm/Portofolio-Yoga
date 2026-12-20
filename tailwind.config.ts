import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#0A0B0D",
        surface: "#111317",
        "surface-2": "#171A21",
        ink: "#F4F1EA",
        muted: "#9A9CA3",
        subtle: "#666A73",
        signal: "#10E5A0",
        "signal-dim": "#0B9C6D",
      },
      fontFamily: {
        // Clean modern UI body font
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        // Chiseled Dota 2 Reborn display serif for hero names & monument titles
        display: ["var(--font-display)", "Georgia", "serif"],
        serif: ["var(--font-display)", "Georgia", "serif"],
        // Authentic Dota 2 Radiance-style condensed tactical HUD font (replaces monospace across all HUD labels!)
        mono: ["var(--font-hud)", "system-ui", "sans-serif"],
        hud: ["var(--font-hud)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        editorial: "-0.02em",
      },
    },
  },
  plugins: [],
};

export default config;
