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
                primary: {
                    DEFAULT: "#41C485", // Theme Green
                    50: "#ECFDF5",
                    100: "#D1FAE5",
                    200: "#A7F3D0",
                    300: "#6EE7B7",
                    400: "#34D399",
                    500: "#41C485", // Theme Green
                    600: "#059669",
                    700: "#047857",
                    800: "#065F46",
                    900: "#064E3B",
                    950: "#022C22",
                },
                theme: {
                    black: "#1D1C1C",
                    red: "#E2293F",
                    green: "#41C485",
                    yellow: "#F3B404",
                },
                dark: {
                    bg: "var(--bg-primary)",
                    surface: "var(--bg-surface)",
                    border: "var(--border-color)",
                },
                sand: {
                    bg: "#F5E6D3",
                    surface: "#E6D2B5",
                    text: "#4A3B32",
                },
                glass: {
                    DEFAULT: "rgba(29, 28, 28, 0.7)",
                    border: "rgba(255, 255, 255, 0.05)",
                }
            },
            fontFamily: {
                sans: ['var(--font-poppins)', 'sans-serif'],
            },
            backdropBlur: {
                xs: '2px',
            }
        },
    },
    plugins: [],
};
export default config;
