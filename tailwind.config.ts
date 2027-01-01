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
        canvas: "#F5F3EE",
        surface: "#FFFFFF",
        ink: "#000000",
        slate: "#52524E",
        mist: "#E2DFD9",
        yolk: {
          DEFAULT: "#C50022",
          bright: "#E01334",
          deep: "#96001A",
          soft: "#FCEBED",
        },
      },
      fontFamily: {
        hero: [
          "'Nike Futura ND'",
          "'Futura Condensed Extra Bold'",
          "'Anton'",
          "'Helvetica Neue'",
          "Arial",
          "sans-serif",
        ],
        display: ["'Helvetica Neue'", "Helvetica", "'Inter'", "Arial", "sans-serif"],
        sans: ["'Helvetica Neue'", "Helvetica", "'Inter'", "Arial", "sans-serif"],
      },
      letterSpacing: {
        editorial: "-0.03em",
        tightest: "-0.04em",
      },
      borderRadius: {
        editorial: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
