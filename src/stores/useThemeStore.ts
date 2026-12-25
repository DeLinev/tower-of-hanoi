import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark" | "system";

type ThemeState = {
    theme: Theme;
    setTheme: (theme: Theme) => void;
};

/** Apply the correct Tailwind `dark` class and sync localStorage.theme. */
function applyTheme(theme: Theme) {
    const isDark =
        theme === "dark" ||
        (theme === "system" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.classList.toggle("dark", isDark);

    if (theme === "system") {
        localStorage.removeItem("theme");
    } else {
        localStorage.setItem("theme", theme);
    }
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            theme: "system",
            setTheme: (theme: Theme) => {
                applyTheme(theme);
                set({ theme });
            },
        }),
        { name: "themeSettings" },
    ),
);
