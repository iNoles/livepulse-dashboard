import { useState, useCallback, useRef, useEffect } from "react";
import axios from "axios";

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const api = axios.create({
  baseURL: "https://api.coingecko.com/api/v3",
  timeout: 10000,
});

export default function useCrypto() {
  const [coins, setCoins] = useState([]);
  const [currentChart, setCurrentChart] = useState(null);
  const [selectedCoinId, setSelectedCoinId] = useState(null);
  const [loadingCoins, setLoadingCoins] = useState(false);
  const [loadingChart, setLoadingChart] = useState(false);
  const [error, setError] = useState(null);

  // Refs avoid stale closures and let us cancel in-flight requests
  const chartCacheRef = useRef({}); // { [id]: { data, timestamp } }
  const abortChartRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortChartRef.current?.abort();
    };
  }, []);

  const fetchCoins = useCallback(async () => {
    setLoadingCoins(true);
    setError(null);
    try {
      const { data } = await api.get("/coins/markets", {
        params: {
          vs_currency: "usd",
          order: "market_cap_desc",
          per_page: 10,
          price_change_percentage: "24h",
        },
      });
      if (mountedRef.current) setCoins(data);
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return;
      if (mountedRef.current) {
        setError(
          err.code === "ECONNABORTED"
            ? "Request timed out. Check your connection."
            : "Failed to fetch coins"
        );
      }
    } finally {
      if (mountedRef.current) setLoadingCoins(false);
    }
  }, []);

  const fetchChartData = useCallback(async (id) => {
    setSelectedCoinId(id);
    setError(null);

    // Serve from cache if fresh
    const cached = chartCacheRef.current[id];
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      setCurrentChart(cached.data);
      return;
    }

    // Cancel any in-flight chart request
    abortChartRef.current?.abort();
    const controller = new AbortController();
    abortChartRef.current = controller;

    setLoadingChart(true);
    try {
      const { data } = await api.get(`/coins/${id}/market_chart`, {
        params: { vs_currency: "usd", days: 7 },
        signal: controller.signal,
      });

      const prices = data.prices;
      const chartData = {
        labels: prices.map(([ts]) =>
          new Date(ts).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })
        ),
        datasets: [
          {
            label: `${id.toUpperCase()} Price (USD)`,
            data: prices.map(([, price]) => price),
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59,130,246,0.15)",
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 4,
            borderWidth: 2,
          },
        ],
      };

      chartCacheRef.current[id] = { data: chartData, timestamp: Date.now() };

      if (mountedRef.current) setCurrentChart(chartData);
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return;
      if (mountedRef.current) {
        setError(
          err.code === "ECONNABORTED"
            ? "Chart request timed out."
            : "Failed to fetch chart data"
        );
      }
    } finally {
      if (mountedRef.current && abortChartRef.current === controller) {
        setLoadingChart(false);
      }
    }
  }, []);

  return {
    coins,
    currentChart,
    selectedCoinId,
    fetchCoins,
    fetchChartData,
    loading: loadingCoins || loadingChart,
    loadingCoins,
    loadingChart,
    error,
  };
}