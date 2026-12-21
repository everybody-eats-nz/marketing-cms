const config = {
  plugins: {
    // Tailwind 4 handles imports and vendor prefixing itself, so there is no
    // separate autoprefixer step.
    '@tailwindcss/postcss': {},
  },
}

export default config
