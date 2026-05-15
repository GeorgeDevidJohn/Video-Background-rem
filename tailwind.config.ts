import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        ink: {
          50: "#f8f7f4",
          100: "#eeece4",
          200: "#d9d5c5",
          300: "#bab39a",
          400: "#8e8665",
          500: "#5b5640",
          600: "#39362a",
          700: "#23211a",
          800: "#16140f",
          900: "#0c0b08",
        },
        accent: {
          lime: "#d4ff3a",
          rust: "#d4541e",
          cobalt: "#1a3aff",
        },
      },
      animation: {
        "marquee": "marquee 30s linear infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "shimmer": "shimmer 3s linear infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-20px) rotate(2deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
