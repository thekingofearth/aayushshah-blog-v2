/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      colors: {
        accent: {
          50:  '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
        },
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: theme('colors.gray.800'),
            a: { color: theme('colors.blue.600'), '&:hover': { color: theme('colors.blue.800') } },
            h2: { color: theme('colors.gray.900') },
            h3: { color: theme('colors.gray.900') },
            'code::before': { content: '""' },
            'code::after':  { content: '""' },
            code: { backgroundColor: theme('colors.gray.100'), padding: '2px 6px', borderRadius: '4px', fontSize: '0.875em' },
          },
        },
        invert: {
          css: {
            color: theme('colors.gray.200'),
            a: { color: theme('colors.blue.400') },
            h2: { color: theme('colors.white') },
            h3: { color: theme('colors.white') },
            code: { backgroundColor: theme('colors.gray.800') },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
