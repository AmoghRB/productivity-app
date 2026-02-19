// PostCSS pipeline used by Next.js during CSS compilation.
const config = {
  plugins: {
    // 🔥 IMPORTANT - Understand this
    // Plugin order can affect final CSS output.
    // Tailwind expands utility classes from your source files.
    tailwindcss: {},
    // Autoprefixer adds vendor prefixes for cross-browser support.
    autoprefixer: {},
  },
};

// 🧪 TRY EDITING THIS
// Add another PostCSS plugin only when you have a clear CSS transformation need.
export default config;

// File summary:
// - Responsible for CSS processing plugins in the build pipeline.
// - Deeply understand Tailwind + Autoprefixer order because it affects final CSS output.
