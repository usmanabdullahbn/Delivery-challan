/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'DM Sans'", "sans-serif"],
        display: ["'Syne'", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      colors: {
        ink: {
          DEFAULT: "#0f0f23",
          soft: "#1a1a3e",
          muted: "#2d2d5e",
        },
        sky: {
          brand: "#2563eb",
          light: "#dbeafe",
          soft: "#eff6ff",
        },
      },
    },
  },
  plugins: [],
};
