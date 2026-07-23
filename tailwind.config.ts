import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0d10",
        card: "#14171b",
        border: "#232830",
        dim: "#9aa3ad",
        accent: "#6ee7b7",
        accentDark: "#0f766e",
        danger: "#f87171",
      },
    },
  },
  plugins: [],
};
export default config;
