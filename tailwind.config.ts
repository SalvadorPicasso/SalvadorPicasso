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
        canvas: "#F7F7F5",
        surface: "#FFFFFF",
        ink: "#0A0A0A",
        slate: "#5C5C59",
        mist: "#EAEAE6",
        yolk: {
          DEFAULT: "#F5B800",
          bright: "#FFC81A",
          deep: "#D49B00",
          soft: "#FFF5D1",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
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
