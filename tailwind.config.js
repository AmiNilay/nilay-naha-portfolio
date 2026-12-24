/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      screens: {
        // Room for floating panels: wide AND tall enough (excludes landscape phones).
        float: { raw: "(min-width: 640px) and (min-height: 600px)" },
        // Large TVs / 4K displays.
        tv: "2400px",
      },
      // RGB channels (globals.css) so opacity modifiers like bg-primary/10 work.
      colors: {
        background: "rgb(var(--background-rgb) / <alpha-value>)",
        foreground: "rgb(var(--foreground-rgb) / <alpha-value>)",
        border: "rgb(var(--border-rgb) / <alpha-value>)",
        input: "rgb(var(--input-rgb) / <alpha-value>)",
        ring: "rgb(var(--ring-rgb) / <alpha-value>)",
        primary: {
          DEFAULT: "rgb(var(--primary-rgb) / <alpha-value>)",
          foreground: "rgb(var(--primary-foreground-rgb) / <alpha-value>)",
          hover: "rgb(var(--primary-hover-rgb) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--muted-rgb) / <alpha-value>)",
          foreground: "rgb(var(--muted-foreground-rgb) / <alpha-value>)",
        },
        card: {
          DEFAULT: "rgb(var(--card-rgb) / <alpha-value>)",
          foreground: "rgb(var(--card-foreground-rgb) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          foreground: "rgb(var(--accent-foreground-rgb) / <alpha-value>)",
        },
      },
      boxShadow: {
        'cta': '0 4px 14px 0 rgba(15, 118, 110, 0.35)',
        'cta-dark': '0 4px 14px 0 rgba(245, 158, 11, 0.35)',
      },
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            maxWidth: '100ch',
            color: 'var(--foreground)',
            a: {
              color: 'var(--primary)',
              textDecoration: 'none',
              fontWeight: '600',
              '&:hover': {
                textDecoration: 'underline',
                color: 'var(--primary-hover)',
              },
            },
            'h1, h2, h3, h4': {
              color: 'var(--foreground)',
              fontWeight: '700',
              letterSpacing: '-0.025em',
            },
            blockquote: {
              borderLeftColor: 'var(--primary)',
              backgroundColor: 'var(--muted)',
              padding: '1rem',
              fontStyle: 'italic',
              borderRadius: '0.5rem',
              color: 'var(--foreground)',
            },
            code: {
              color: 'var(--primary)',
              backgroundColor: 'var(--muted)',
              padding: '0.2rem 0.4rem',
              borderRadius: '0.25rem',
              fontWeight: '600',
            },
            'code::before': {
              content: '""',
            },
            'code::after': {
              content: '""',
            },
            pre: {
              backgroundColor: '#111827', // Dark background for code blocks
              color: '#f3f4f6',
              borderRadius: '0.75rem',
              padding: '1.25rem',
              overflowX: 'auto',
            },
            table: {
              width: '100%',
              marginTop: '2em',
              marginBottom: '2em',
              borderCollapse: 'collapse',
            },
            'th, td': {
              borderColor: 'var(--border)',
              padding: '0.75rem',
            },
            th: {
              backgroundColor: 'var(--muted)',
              fontWeight: '600',
              textAlign: 'left',
            },
          },
        },
      }),
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
  ],
};
