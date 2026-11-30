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
        kural: {
          dark: "#065F46",      // Deep emerald green
          primary: "#0D9488",   // Teal / Emerald primary
          emerald: "#10B981",   // Emerald accent
          cream: "#FAF8F2",     // Warm cream background
          sand: "#F4EFE6",      // Warm sand
          surface: "#FFFFFF",
          text: "#172B25",      // Dark green-black
          muted: "#5B736A",
          border: "#E2DCD2",
          warning: "#F59E0B",
          danger: "#DC2626",
          success: "#059669",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
