import { lazy, Suspense, useEffect } from "react";
import { GamePageSkeleton } from "./components/game/GameLoading";
import CookiePopup from "./components/common/CookiePopup";
import NotFoundPage from "./pages/NotFoundPage";
import ScoreboardPage from "./pages/ScoreboardPage";
import ScorePage from "./pages/ScorePage";
import { StartPage } from "./pages/StartPage"
import { Route, Routes } from "react-router-dom";
import { useThemeStore } from "./stores/useThemeStore";
import { loadGamePage } from "./pages/loadGamePage";

const GamePage = lazy(loadGamePage);

function App() {
  const { theme, setTheme } = useThemeStore();

  // Re-apply the current theme preference whenever the OS dark-mode preference
  // changes (only matters when theme === 'system').
  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      if (theme === "system") {
        setTheme("system");
      }
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [theme, setTheme]);

  return (
    <>
      <CookiePopup />

      <Routes>
        <Route path="/" element={<StartPage />} />
        <Route path="/game" element={
          <Suspense fallback={<GamePageSkeleton />}>
            <GamePage />
          </Suspense>
        } />
        <Route path="/scoreboard" element={<ScoreboardPage />} />
        <Route path="/score/:nickname" element={<ScorePage />} />
        <Route path="/not-found" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
