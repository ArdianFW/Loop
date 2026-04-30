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
        brand: {
          ink: "#10233f",
          blue: "#006ce4",
          gold: "#febb02",
          teal: "#0f8b8d",
          coral: "#d85c4a",
        },
      },
      boxShadow: {
        soft: "0 18px 50px rgba(16, 35, 63, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
