import { useEffect, useState, useMemo } from "react";
import useSoccer from "../hooks/useSoccer";

export default function SoccerTab() {
  const { matches, fetchMatches, loading, error } = useSoccer();
  const [search, setSearch] = useState("");
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("upcoming");

  useEffect(() => {
    if (matches.length === 0) fetchMatches();
  }, []);

  // Unique leagues for filter dropdown
  const leagues = useMemo(() => {
    const set = new Set(matches.map((m) => m.strLeague).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [matches]);

  const today = new Date().toISOString().split("T")[0];

  const filteredMatches = useMemo(() => {
    return matches
      .filter((m) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          m.strHomeTeam?.toLowerCase().includes(q) ||
          m.strAwayTeam?.toLowerCase().includes(q) ||
          m.strLeague?.toLowerCase().includes(q);
        const matchesLeague =
          leagueFilter === "all" || m.strLeague === leagueFilter;
        const matchesDate =
          dateFilter === "all" ||
          (dateFilter === "upcoming" && m.dateEvent >= today) ||
          (dateFilter === "past" && m.dateEvent < today);
        return matchesSearch && matchesLeague && matchesDate;
      })
      .sort((a, b) => {
        const aKey = `${a.dateEvent}T${a.strTime || "00:00"}`;
        const bKey = `${b.dateEvent}T${b.strTime || "00:00"}`;
        return dateFilter === "past" ? bKey.localeCompare(aKey) : aKey.localeCompare(bKey);
      });
  }, [matches, search, leagueFilter, dateFilter, today]);

  // Group by date
  const groupedByDate = useMemo(() => {
    const groups = {};
    filteredMatches.forEach((m) => {
      const key = m.dateEvent || "Unknown";
      if (!groups[key]) groups[key] = [];
      groups[key].push(m);
    });
    return groups;
  }, [filteredMatches]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "Unknown";
    const d = new Date(dateStr + "T00:00:00");
    const isToday = dateStr === today;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isTomorrow = dateStr === tomorrow.toISOString().split("T")[0];

    const label = isToday
      ? "Today"
      : isTomorrow
      ? "Tomorrow"
      : d.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        });

    return label;
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "TBD";
    return timeStr.slice(0, 5); // "15:30:00" -> "15:30"
  };

  if (loading && matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400">Loading soccer matches...</p>
      </div>
    );
  }

  if (error && matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="text-4xl">⚠️</div>
        <p className="text-red-400">{error}</p>
        <button
          onClick={fetchMatches}
          className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-500 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search teams or league..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-green-500 transition"
          />
        </div>

        <select
          value={leagueFilter}
          onChange={(e) => setLeagueFilter(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-green-500 transition"
        >
          {leagues.map((league) => (
            <option key={league} value={league}>
              {league === "all" ? "All Leagues" : league}
            </option>
          ))}
        </select>

        <div className="flex bg-gray-800 border border-gray-700 rounded-lg p-1">
          {[
            { key: "upcoming", label: "Upcoming" },
            { key: "all", label: "All" },
            { key: "past", label: "Past" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setDateFilter(key)}
              className={`px-3 py-1.5 rounded-md text-sm transition ${
                dateFilter === key
                  ? "bg-green-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && matches.length > 0 && (
        <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      {/* Match count */}
      {filteredMatches.length > 0 && (
        <p className="text-sm text-gray-400">
          Showing <span className="text-white font-medium">{filteredMatches.length}</span>{" "}
          {filteredMatches.length === 1 ? "match" : "matches"}
        </p>
      )}

      {/* Grouped matches */}
      {Object.keys(groupedByDate).length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">⚽</div>
          <p>No matches found.</p>
          <p className="text-sm mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([date, dayMatches]) => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2 px-1">
                {formatDate(date)}
              </h3>
              <div className="space-y-2">
                {dayMatches.map((match) => (
                  <div
                    key={match.idEvent}
                    className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 hover:bg-gray-800 hover:border-gray-600 transition"
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* League badge */}
                      <div className="flex flex-col min-w-0 flex-shrink-0 w-24 sm:w-32">
                        <span className="text-xs text-gray-400 truncate">
                          {match.strLeague || "—"}
                        </span>
                        {match.strSeason && (
                          <span className="text-xs text-gray-500">
                            {match.strSeason}
                          </span>
                        )}
                      </div>

                      {/* Teams */}
                      <div className="flex items-center gap-3 flex-1 justify-center min-w-0">
                        <span className="font-medium text-right flex-1 truncate">
                          {match.strHomeTeam || "TBD"}
                        </span>
                        <span className="text-xs text-gray-500 font-semibold px-2">
                          VS
                        </span>
                        <span className="font-medium text-left flex-1 truncate">
                          {match.strAwayTeam || "TBD"}
                        </span>
                      </div>

                      {/* Time */}
                      <div className="flex-shrink-0 text-right w-16">
                        <span className="font-mono text-sm text-green-400">
                          {formatTime(match.strTime)}
                        </span>
                      </div>
                    </div>

                    {/* Venue / extra info */}
                    {match.strVenue && (
                      <div className="mt-2 pt-2 border-t border-gray-700/50 text-xs text-gray-500 truncate">
                        📍 {match.strVenue}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}