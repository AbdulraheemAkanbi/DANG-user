import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    ...[
      "bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700",
      "bg-gradient-to-br from-[#5B8FD4] via-[#4A7FC4] to-[#3A6FA8]",
      "bg-gradient-to-br from-[#4A5568] via-[#5A6578] to-[#2D3748]",
      "bg-gradient-to-br from-secondary-200 via-secondary-400 to-secondary-600",
      "bg-gradient-to-br from-[#6EC4D8] via-tertiary-400 to-[#3A9B8A]",
      "bg-gradient-to-br from-[#E8539B] via-[#D946A8] to-[#9B2C6E]",
      "bg-gradient-to-br from-[#6B5AE0] via-[#5B4AD4] to-[#4338CA]",
      "bg-gradient-to-br from-[#2DB87A] via-[#22A06B] to-[#0F7A4F]",
      "bg-gradient-to-br from-[#E8894A] via-[#D4723A] to-[#B85C28]",
    ],
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-satoshi)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "var(--text-display-lg)",
          {
            lineHeight: "var(--leading-display)",
            letterSpacing: "var(--tracking-display)",
          },
        ],
        h1: [
          "var(--text-h1)",
          {
            lineHeight: "var(--leading-heading)",
            letterSpacing: "var(--tracking-display)",
          },
        ],
        h2: [
          "var(--text-h2)",
          {
            lineHeight: "var(--leading-heading)",
            letterSpacing: "var(--tracking-display)",
          },
        ],
        h3: [
          "var(--text-h3)",
          { lineHeight: "var(--leading-heading)" },
        ],
        "body-lg": [
          "var(--text-body-lg)",
          { lineHeight: "var(--leading-body)" },
        ],
        body: ["var(--text-body)", { lineHeight: "var(--leading-body)" }],
        "body-sm": [
          "var(--text-body-sm)",
          { lineHeight: "var(--leading-body)" },
        ],
        caption: [
          "var(--text-caption)",
          { lineHeight: "var(--leading-body)" },
        ],
        label: ["var(--text-label)", { lineHeight: "var(--leading-body)" }],
        overline: [
          "var(--text-overline)",
          {
            lineHeight: "var(--leading-body)",
            letterSpacing: "var(--tracking-overline)",
          },
        ],
      },
      fontWeight: {
        normal: "400",
        medium: "500",
        semibold: "600",
        bold: "700",
        black: "900",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
          50: "var(--primary-50)",
          100: "var(--primary-100)",
          200: "var(--primary-200)",
          300: "var(--primary-300)",
          400: "var(--primary-400)",
          500: "var(--primary-500)",
          600: "var(--primary-600)",
          700: "var(--primary-700)",
          800: "var(--primary-800)",
          900: "var(--primary-900)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
          50: "var(--secondary-50)",
          100: "var(--secondary-100)",
          200: "var(--secondary-200)",
          400: "var(--secondary-400)",
          500: "var(--secondary-500)",
          700: "var(--secondary-700)",
        },
        tertiary: {
          50: "var(--tertiary-50)",
          100: "var(--tertiary-100)",
          400: "var(--tertiary-400)",
          600: "var(--tertiary-600)",
          800: "var(--tertiary-800)",
        },
        neutral: {
          white: "var(--neutral-white)",
          background: "var(--neutral-background)",
          surface: "var(--neutral-surface)",
          border: "var(--neutral-border)",
          muted: "var(--neutral-muted)",
          placeholder: "var(--neutral-placeholder)",
          secondary: "var(--neutral-secondary)",
          dark: "var(--neutral-dark)",
          black: "var(--neutral-black)",
        },
        success: {
          DEFAULT: "var(--success)",
          bg: "var(--success-bg)",
        },
        error: {
          DEFAULT: "var(--error)",
          bg: "var(--error-bg)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          bg: "var(--warning-bg)",
        },
        info: {
          DEFAULT: "var(--info)",
          bg: "var(--info-bg)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
