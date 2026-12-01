/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#fbf8f2",
        pine: "#235b45",
        berry: "#b7443f",
        gold: "#d6a64f",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 8px 24px rgba(30, 75, 58, 0.06)",
        "card-hover": "0 14px 32px rgba(30, 75, 58, 0.12)",
      },
    },
  },
  plugins: [],
};
