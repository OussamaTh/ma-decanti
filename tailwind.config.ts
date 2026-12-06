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
    },
  },
  plugins: [],
};

export default config;
