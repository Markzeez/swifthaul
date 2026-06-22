/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#0d1117",
        surface: "#161b22",
        card: "#1c2128",
        border: "#30363d",
        borderlight: "#21262d",
        text: "#e6edf3",
        muted: "#8b949e",
        subtle: "#656d76",
        green: "#3fb950",
        greendim: "#238636",
        greenbg: "#0d1f0f",
        amber: "#d29922",
        amberbg: "#1f1c0d",
        blue: "#58a6ff",
        bluebg: "#0d1f3c",
        red: "#f85149",
        redbg: "#1f0d0d",
        purple: "#bc8cff",
      },
    },
  },
  plugins: [],
};
