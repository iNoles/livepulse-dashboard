import { useState, useEffect } from "react";
import Tabs from "./components/Tabs";
import CryptoTab from "./components/CryptoTab";
import SoccerTab from "./components/SoccerTab";

const TAB_META = {
  crypto: { title: "Crypto", subtitle: "Top 10 coins by market cap", accent: "blue" },
  soccer: { title: "Soccer", subtitle: "Upcoming matches", accent: "green" },
};

export default function App() {
  const [tab, setTab] = useState(() => {
    // Persist last-used tab across reloads
    if (typeof window === "undefined") return "crypto";
    return localStorage.getItem("dashboard:tab") || "crypto";
  });

  useEffect(() => {
    localStorage.setItem("dashboard:tab", tab);
    document.title = `${TAB_META[tab].title} — Interactive Dashboard`;
  }, [tab]);

  const meta = TAB_META[tab];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gray-800 bg-gray-950/80 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-xl font-bold flex-shrink-0">
              ✦
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold truncate">
                Interactive Dashboard
              </h1>
              <p className="text-xs text-gray-400 truncate">
                Live data from public APIs
              </p>
            </div>
          </div>

          <Tabs tab={tab} setTab={setTab} />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Section heading */}
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {meta.title}
            </h2>
            <p className="text-sm text-gray-400 mt-1">{meta.subtitle}</p>
          </div>
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
              meta.accent === "blue"
                ? "text-blue-400 border-blue-500/30 bg-blue-500/10"
                : "text-green-400 border-green-500/30 bg-green-500/10"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                meta.accent === "blue" ? "bg-blue-400" : "bg-green-400"
              } animate-pulse`}
            />
            Live
          </span>
        </div>

        {/* Tab content */}
        <div key={tab} className="animate-fadeIn">
          {tab === "crypto" && <CryptoTab />}
          {tab === "soccer" && <SoccerTab />}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-gray-500">
        Data via CoinGecko &amp; TheSportsDB · Built with React &amp; Chart.js
      </footer>

      {/* Fade-in keyframe (inline style tag avoids needing a tailwind config change) */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.25s ease-out;
        }
      `}</style>
    </div>
  );
}
