import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#3B82F6", // blue-500
        "main_background-light": "#F4F2EE", // light beige
        "background-light": "#FFFFFF", // white
        "background-dark": "#18181B", 
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.75rem", // 12px
      },
      boxShadow: {
        "soft-sm": "0 2px 6px rgba(0,0,0,0.08)",
        "soft-md": "0 4px 12px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [forms, typography],
};

export default config;
