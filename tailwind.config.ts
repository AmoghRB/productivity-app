import type { Config } from "tailwindcss";

// Tailwind configuration for class scanning + design tokens.
const config: Config = {
  // 🔥 IMPORTANT - Understand this
  // Tailwind only generates classes found in these files.
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Project-specific semantic color names.
      colors: {
        ink: "#0f1115",
        mist: "#f4f4f2",
        clay: "#e7e4df",
        slate: "#6b7280",
        accent: "#2b4cff",
        accentMuted: "#e7edff",
      },
      // Shared soft shadow token used in components.
      boxShadow: {
        soft: "0 12px 30px -16px rgba(15, 17, 21, 0.3)",
      },
    },
  },
  // 🧪 TRY EDITING THIS
  // Add plugins here when you intentionally adopt more Tailwind capabilities.
  plugins: [],
};

export default config;

// File summary:
// - Responsible for Tailwind content scanning and theme extension tokens.
// - Deeply understand content globs; wrong paths can make styles "disappear."
