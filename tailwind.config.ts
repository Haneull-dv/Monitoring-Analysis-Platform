import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Consulting Firm Theme Colors
        consulting: {
          navy: '#0F172A',      // Primary dark navy
          blue: '#1E3A8A',      // Deep blue
          slate: {
            50: '#F8FAFC',      // Content background
            100: '#F1F5F9',
            200: '#E2E8F0',     // Border color
            300: '#CBD5E1',
            400: '#94A3B8',
            500: '#64748B',     // Secondary text
            600: '#475569',
            700: '#334155',
            800: '#1E293B',
            900: '#0F172A',
          }
        }
      },
      letterSpacing: {
        'wide': '0.025em',
        'wider': '0.05em',
      }
    },
  },
  plugins: [],
};
export default config;
