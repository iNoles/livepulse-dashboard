import { useEffect, useState } from "react";
import useCrypto from "../hooks/useCrypto";
import { Line } from "react-chartjs-2";

export default function CryptoTab() {
  const { coins, currentChart, fetchCoins, fetchChartData, loading, error } = useCrypto();
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "market_cap_rank", direction: "asc" });

  useEffect(() => {
    if (coins.length === 0) fetchCoins();
  }, []);

  const handleViewChart = (coin) => {
    setSelectedCoin(coin);
    fetchChartData(coin.id);
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const filteredCoins = coins
    .filter(
      (coin) =>
        coin.name.toLowerCase().includes(search.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const aVal = a[sortConfig.key] ?? 0;
      const bVal = b[sortConfig.key] ?? 0;
      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <span className="text-gray-500 ml-1">↕</span>;
    return (
      <span className="text-blue-400 ml-1">
        {sortConfig.direction === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  if (loading && coins.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400">Loading crypto data...</p>
      </div>
    );
  }

  if (error && coins.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="text-4xl">⚠️</div>
        <p className="text-red-400">{error}</p>
        <button
          onClick={fetchCoins}
          className="bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-500 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        <input
          type="text"
          placeholder="Search by name or symbol..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition"
        />
      </div>

      {error && coins.length > 0 && (
        <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800/80 text-gray-300 text-sm uppercase tracking-wider">
              <th
                className="p-3 cursor-pointer hover:text-white transition select-none"
                onClick={() => handleSort("market_cap_rank")}
              >
                # <SortIcon columnKey="market_cap_rank" />
              </th>
              <th
                className="p-3 cursor-pointer hover:text-white transition select-none"
                onClick={() => handleSort("name")}
              >
                Coin <SortIcon columnKey="name" />
              </th>
              <th
                className="p-3 cursor-pointer hover:text-white transition select-none text-right"
                onClick={() => handleSort("current_price")}
              >
                Price <SortIcon columnKey="current_price" />
              </th>
              <th
                className="p-3 cursor-pointer hover:text-white transition select-none text-right"
                onClick={() => handleSort("price_change_percentage_24h")}
              >
                24h <SortIcon columnKey="price_change_percentage_24h" />
              </th>
              <th
                className="p-3 cursor-pointer hover:text-white transition select-none text-right hidden sm:table-cell"
                onClick={() => handleSort("market_cap")}
              >
                Market Cap <SortIcon columnKey="market_cap" />
              </th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCoins.map((coin) => {
              const change = coin.price_change_percentage_24h ?? 0;
              const isPositive = change >= 0;
              const isSelected = selectedCoin?.id === coin.id;
              return (
                <tr
                  key={coin.id}
                  className={`border-b border-gray-700/50 transition ${
                    isSelected ? "bg-blue-900/20" : "hover:bg-gray-800/50"
                  }`}
                >
                  <td className="p-3 text-gray-400 text-sm">
                    {coin.market_cap_rank ?? "—"}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={coin.image}
                        alt={coin.name}
                        className="w-7 h-7 rounded-full"
                      />
                      <div className="flex flex-col">
                        <span className="font-medium">{coin.name}</span>
                        <span className="text-xs text-gray-400 uppercase">
                          {coin.symbol}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-right font-mono">
                    ${coin.current_price?.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 6,
                    })}
                  </td>
                  <td
                    className={`p-3 text-right font-mono font-medium ${
                      isPositive ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {isPositive ? "▲" : "▼"}
                      {Math.abs(change).toFixed(2)}%
                    </span>
                  </td>
                  <td className="p-3 text-right font-mono text-gray-300 hidden sm:table-cell">
                    ${coin.market_cap?.toLocaleString(undefined, {
                      notation: "compact",
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                        isSelected
                          ? "bg-blue-500 text-white"
                          : "bg-blue-600/80 hover:bg-blue-500 text-white"
                      }`}
                      onClick={() => handleViewChart(coin)}
                    >
                      {isSelected ? "Viewing" : "View Chart"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredCoins.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            No coins match your search.
          </div>
        )}
      </div>

      {/* Chart */}
      {selectedCoin && currentChart && (
        <div className="bg-gray-800/80 border border-gray-700 p-4 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={selectedCoin.image}
              alt={selectedCoin.name}
              className="w-8 h-8 rounded-full"
            />
            <div>
              <h3 className="font-semibold text-lg">
                {selectedCoin.name}{" "}
                <span className="text-gray-400 text-sm uppercase">
                  ({selectedCoin.symbol})
                </span>
              </h3>
              <p className="text-sm text-gray-400">Price history</p>
            </div>
          </div>
          <div className="h-80">
            <Line
              data={currentChart}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    mode: "index",
                    intersect: false,
                  },
                },
                scales: {
                  x: {
                    grid: { color: "rgba(255,255,255,0.05)" },
                    ticks: { color: "#9ca3af" },
                  },
                  y: {
                    grid: { color: "rgba(255,255,255,0.05)" },
                    ticks: { color: "#9ca3af" },
                  },
                },
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}