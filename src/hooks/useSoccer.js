import { useState, useCallback, useRef, useEffect } from "react";
import axios from "axios";

const CACHE_TTL = 3 * 60 * 1000; // 3 minutes (free tier is rate-limited)

const api = axios.create({
  baseURL: "https://www.thesportsdb.com/api/v1/json/123",
  timeout: 10000,
});

export default function useSoccer() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const lastFetchedRef = useRef(0);
  const abortRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const fetchMatches = useCallback(async ({ force = false } = {}) => {
    // Skip if we fetched recently and not forcing
    if (!force && Date.now() - lastFetchedRef.current < CACHE_TTL) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/eventsnextleague.php", {
        params: { id: 4346 },
        signal: controller.signal,
      });

      const events = data.events || [];

      if (mountedRef.current) {
        setMatches(events);
        lastFetchedRef.current = Date.now();
      }
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return;
      if (mountedRef.current) {
        setError(
          err.code === "ECONNABORTED"
            ? "Request timed out. Check your connection."
            : "Failed to fetch matches"
        );
      }
    } finally {
      if (mountedRef.current && abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  return { matches, fetchMatches, loading, error };
}