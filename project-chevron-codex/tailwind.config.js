/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                cyber: {
                    black: '#0a0a0f',
                    dark: '#12121a',
                    primary: '#7df9ff', // Electric Cyan
                    secondary: '#ff00ff', // Magenta
                    accent: '#ffd700', // Gold
                }
            },
            fontFamily: {
                mono: ['"Courier New"', 'Courier', 'monospace'],
            },
        },
    },
    plugins: [],
}
