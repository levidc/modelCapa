/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#3B82F6", // Blue for main buttons, headings, active states
          foreground: "#ffffff",
          100: "#EFF6FF", // Light blue background
        },
        secondary: {
          DEFAULT: "#F3F5F7", // Light gray background for pills/sidebar
          foreground: "#1F2937",
        },
        accent: {
          purple: "#8B5CF6", // Purple for logos, tags
          green: "#10B981", // Green for tags
          orange: "#F97316", // Orange for ratings, tags
        },
        muted: {
          DEFAULT: "#9CA3AF", // Medium gray for secondary text
          foreground: "#6B7280",
        },
        popover: {
          DEFAULT: "#ffffff",
          foreground: "#0F172A",
        },
        card: {
          DEFAULT: "#ffffff",
          foreground: "#0F172A",
        },
        badge: {
          purple: { bg: "#F3E8FF", text: "#8B5CF6" },
          green: { bg: "#ECFDF5", text: "#10B981" },
          orange: { bg: "#FFF7ED", text: "#F97316" },
          blue: { bg: "#EFF6FF", text: "#3B82F6" },
        },
      },
      borderRadius: {
        lg: "12px",
        md: "8px",
        sm: "4px",
        pill: "9999px",
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(0, 0, 0, 0.05)",
        card: "0 2px 8px rgba(0, 0, 0, 0.04)",
      },
    },
  },
  plugins: [],
};
