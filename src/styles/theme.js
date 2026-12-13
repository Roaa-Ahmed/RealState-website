import { createTheme } from "@mui/material";

// One lever for the site's type size, shared with the Tailwind scale in
// src/index.css (--type-scale). Keep the two numbers equal.
export const TYPE_SCALE = 0.94;

const base = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#4F46E5" },
    secondary: { main: "#F3F4F6" },
  },
  components: {
  MuiCssBaseline: {
    styleOverrides: {
      ".purple-interactive": {
        backgroundColor: "var(--color-primary)",
        color: "#fff",
        transition:
          "transform 120ms ease, box-shadow 120ms ease, background 120ms ease",
        "&:hover": {
          boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
        },
        "&:active": {
          backgroundColor: "var(--color-active-pri)",
          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.3)",
          transform: "scale(0.97)",
        },
      },

      ".gray-interactive": {
        backgroundColor: "var(--color-secondary)",
        color: "#111", 
        transition:
          "transform 120ms ease, box-shadow 120ms ease, background 120ms ease",
        "&:hover": {
          backgroundColor: "var(--color-hover-sec)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
        },
        "&:active": {
          backgroundColor: "var(--color-active-sec)",
          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)",
          transform: "scale(0.97)",
        },
      },
    },
  },
  },
});

// Scale the font size of every Material UI type variant by the same factor as
// the Tailwind text sizes, so the two systems stay in step. MUI line-heights
// are unitless ratios, so they follow the font size on their own.
function scaleTypography(typography) {
  return Object.fromEntries(
    Object.entries(typography).map(([name, style]) => {
      const size = style && typeof style === "object" ? style.fontSize : null;
      if (typeof size !== "string" || !size.endsWith("rem")) return [name, style];
      const scaled = (parseFloat(size) * TYPE_SCALE).toFixed(4);
      return [name, { ...style, fontSize: `${scaled}rem` }];
    })
  );
}

export const theme = {
  ...base,
  typography: scaleTypography(base.typography),
};
