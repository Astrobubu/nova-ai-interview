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
        background: "var(--background)",
        foreground: "var(--foreground)",
        space: {
          50: "#e8f0f8",
          100: "#c5d9ed",
          200: "#9ebfe1",
          300: "#77a5d4",
          400: "#5991cb",
          500: "#2d5a94",
          600: "#264d7f",
          700: "#1e3f69",
          800: "#173154",
          900: "#0a1628",
        },
        accent: "#00d4aa",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
