import { useEffect, useState } from "react";

// Persists the choice and toggles Tailwind's `dark` class on <html>
export default function useTheme() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("actionlens_theme");
    return saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("actionlens_theme", dark ? "dark" : "light");
  }, [dark]);

  return { dark, toggle: () => setDark((d) => !d) };
}
