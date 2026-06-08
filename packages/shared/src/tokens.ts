// central design system tokens for Odyssey Restaurant Dashboard

export const tokens = {
  colors: {
    // Dark mode high-end culinary theme (Slate + Premium Amber)
    bg: {
      default: "#090d16",      // deep black-blue canvas
      surface: "#121b2d",      // rich slate-blue card background
      surfaceHover: "#1a263e", // lighter surface on hover
      sidebar: "#0d1424",      // dark sidebar background
      input: "#162238",        // input field bg
    },
    brand: {
      primary: "#f97316",      // premium amber-orange
      primaryHover: "#ea580c", // dark amber
      primaryLight: "#ffedd5", // light amber for highlights
      secondary: "#38bdf8",    // light blue
    },
    text: {
      primary: "#f8fafc",      // slate-50
      secondary: "#94a3b8",    // slate-400
      muted: "#64748b",        // slate-500
      inverse: "#090d16",      // opposite contrast
      primaryColored: "#ffedd5",
    },
    border: {
      default: "#1e293b",      // slate-800
      light: "#334155",        // slate-700
      focus: "#f97316",        // orange border on focus
    },
    status: {
      pending: {
        bg: "rgba(245, 158, 11, 0.15)", // yellow/amber
        text: "#fbbf24",
        border: "rgba(245, 158, 11, 0.3)",
      },
      accepted: {
        bg: "rgba(59, 130, 246, 0.15)", // blue
        text: "#60a5fa",
        border: "rgba(59, 130, 246, 0.3)",
      },
      preparing: {
        bg: "rgba(168, 85, 247, 0.15)", // purple
        text: "#c084fc",
        border: "rgba(168, 85, 247, 0.3)",
      },
      ready: {
        bg: "rgba(20, 184, 166, 0.15)", // teal
        text: "#2dd4bf",
        border: "rgba(20, 184, 166, 0.3)",
      },
      completed: {
        bg: "rgba(16, 185, 129, 0.15)", // emerald green
        text: "#34d399",
        border: "rgba(16, 185, 129, 0.3)",
      },
      cancelled: {
        bg: "rgba(239, 68, 68, 0.15)", // red
        text: "#f87171",
        border: "rgba(239, 68, 68, 0.3)",
      },
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },

  radius: {
    none: 0,
    xs: 4,
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
    full: 9999,
  },

  // Cross-platform compatible shadows
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1.0,
      elevation: 1,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 8.3,
      elevation: 10,
    },
  },

  typography: {
    fontFamily: {
      sans: "System",
    },
    size: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    weight: {
      normal: "400" as const,
      medium: "500" as const,
      semibold: "600" as const,
      bold: "700" as const,
    },
  },
};
