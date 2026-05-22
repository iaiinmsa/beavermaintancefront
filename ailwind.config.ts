import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",        // <-- VITAL: Busca en tu carpeta app
    "./components/**/*.{js,ts,jsx,tsx,mdx}", // <-- VITAL: Busca en tu carpeta components
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;