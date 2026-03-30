// tailwind.config.js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4F46E5",
        success: "#10B981",
        background: "#F8FAFC"
      },
      borderRadius: {
        xl: "1.5rem"
      }
    }
  },
  plugins: []
};
