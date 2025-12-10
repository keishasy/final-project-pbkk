/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        beauty: {
          pink: "#FCE7F3",
          pinkDark: "#DB2777",
          gray: "#64748B",
          dark: "#1E293B",
          white: "#FFFFFF",
        },
      },
      // BAGIAN INI YANG DIUBAH
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
      },
    },
  },
  plugins: [],
};
