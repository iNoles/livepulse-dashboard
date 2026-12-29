import { useEffect, useState } from "react";

const TABS = [
  { id: "crypto", label: "Crypto", icon: "₿", accent: "blue" },
  { id: "soccer", label: "Soccer", icon: "⚽", accent: "green" },
];

export default function Tabs({ tab, setTab }) {
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  // Update the sliding indicator when tab changes or on resize
  useEffect(() => {
    const updateIndicator = () => {
      const el = document.querySelector(`[data-tab="${tab}"]`);
      if (el) {
        setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
      }
    };
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [tab]);

  return (
    <div className="mb-6">
      <div
        role="tablist"
        aria-label="Sections"
        className="relative inline-flex bg-gray-800 border border-gray-700 rounded-xl p-1 gap-1"
      >
        {/* Sliding indicator */}
        <span
          className="absolute top-1 bottom-1 rounded-lg bg-blue-600 transition-all duration-300 ease-out"
          style={{ left: indicator.left, width: indicator.width }}
          aria-hidden="true"
        />

        {TABS.map(({ id, label, icon, accent }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              data-tab={id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(id)}
              className={`relative z-10 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? "text-white"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <span
                className={`text-base transition-transform duration-200 ${
                  isActive ? "scale-110" : "scale-100"
                }`}
              >
                {icon}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}