/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        audio: {
          drums: '#ef4444',
          bass: '#3b82f6',
          melody: '#10b981',
          sfx: '#f59e0b',
        },
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 1s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      transitionProperty: {
        'audio': 'background-color, border-color, box-shadow, transform',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}