import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mist: "#E8EEEB",   // fond : verre dépoli
        glass: "#F8FAF9",  // surfaces claires
        ink: "#10201C",    // texte : vert très sombre
        amber: {
          DEFAULT: "#C98A2E", // le jus du parfum
          deep: "#9A6516",
        },
        sage: "#5D6E68",   // texte secondaire
        line: "#CBD6D1",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "none" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        pop: {
          from: { opacity: "0", transform: "translateY(12px) scale(0.95)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.9s cubic-bezier(0.22, 0.8, 0.3, 1) both",
        "fade-in": "fadeIn 0.4s ease both",
        pop: "pop 0.5s cubic-bezier(0.22, 0.8, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
