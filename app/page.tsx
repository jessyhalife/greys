'use client';

import { useState, useEffect } from 'react';

interface Episode {
  id: number;
  name: string;
  season: number;
  number: number;
  runtime: number | null;
}

interface ShowInfo {
  name: string;
  premiered: string;
  ended: string | null;
  image: {
    medium: string;
    original: string;
  } | null;
}

interface TimeStats {
  totalMinutes: number;
  days: number;
  hours: number;
  minutes: number;
  totalEpisodes: number;
  watchedEpisodes: number;
  seasons: number;
  isComplete: boolean;
  percentage: number;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState<ShowInfo | null>(null);
  const [timeStats, setTimeStats] = useState<TimeStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [allEpisodes, setAllEpisodes] = useState<Episode[]>([]);

  // User input
  const [watchedAll, setWatchedAll] = useState<boolean | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);
  const [selectedEpisode, setSelectedEpisode] = useState<number | null>(null);
  const [maxSeasons, setMaxSeasons] = useState<number>(22);
  const [episodesInSeason, setEpisodesInSeason] = useState<Episode[]>([]);

  useEffect(() => {
    if (allEpisodes.length > 0 && selectedSeason) {
      const seasonEpisodes = allEpisodes.filter(ep => ep.season === selectedSeason);
      setEpisodesInSeason(seasonEpisodes);
    }
  }, [selectedSeason, allEpisodes]);

  const calculateGreysAnatomyTime = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch show information
      const showResponse = await fetch('https://api.tvmaze.com/shows/67');
      if (!showResponse.ok) throw new Error('Error fetching show information');
      const show = await showResponse.json();

      // Fetch all episodes
      const episodesResponse = await fetch('https://api.tvmaze.com/shows/67/episodes');
      if (!episodesResponse.ok) throw new Error('Error fetching episodes');
      const episodes: Episode[] = await episodesResponse.json();

      setAllEpisodes(episodes);
      const seasons = Math.max(...episodes.map(ep => ep.season));
      setMaxSeasons(seasons);
      setSelectedSeason(seasons);

      setShowInfo(show);

      // Initially show full stats, user can customize later
      calculateStats(episodes, episodes, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (allEps: Episode[], watchedEps: Episode[], complete: boolean) => {
    const totalMinutes = watchedEps.reduce((acc, ep) => acc + (ep.runtime || 0), 0);
    const totalAllMinutes = allEps.reduce((acc, ep) => acc + (ep.runtime || 0), 0);

    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;

    const seasons = Math.max(...allEps.map(ep => ep.season));
    const percentage = totalAllMinutes > 0 ? (totalMinutes / totalAllMinutes) * 100 : 0;

    setTimeStats({
      totalMinutes,
      days,
      hours,
      minutes,
      totalEpisodes: allEps.length,
      watchedEpisodes: watchedEps.length,
      seasons,
      isComplete: complete,
      percentage
    });
  };

  const handleWatchedSelection = (watched: boolean) => {
    setWatchedAll(watched);
    if (watched && allEpisodes.length > 0) {
      calculateStats(allEpisodes, allEpisodes, true);
    }
  };

  const handleEpisodeClick = (episodeNumber: number) => {
    setSelectedEpisode(episodeNumber);
  };

  const handleCustomCalculation = () => {
    if (allEpisodes.length === 0 || selectedEpisode === null) return;

    const watchedEpisodes = allEpisodes.filter(ep => {
      if (ep.season < selectedSeason) return true;
      if (ep.season === selectedSeason && ep.number <= selectedEpisode) return true;
      return false;
    });

    calculateStats(allEpisodes, watchedEpisodes, false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white">
            Grey's Anatomy
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-slate-300">
            How much time did you invest?
          </h2>
          <p className="text-slate-400 text-lg mb-8">
            Discover how many days, hours and minutes you spent watching this iconic medical drama
          </p>

          {!showInfo && (
            <button
              onClick={calculateGreysAnatomyTime}
              disabled={loading}
              className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? 'Loading...' : 'Get Started'}
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-8 text-center">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {showInfo && watchedAll === null && (
          <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700 mb-8">
            <h3 className="text-2xl font-bold mb-6 text-center">
              Have you watched the entire series?
            </h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => handleWatchedSelection(true)}
                className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
              >
                Yes, I watched it all
              </button>
              <button
                onClick={() => handleWatchedSelection(false)}
                className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
              >
                No, I'm still watching
              </button>
            </div>
          </div>
        )}

        {showInfo && watchedAll === false && (
          <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700 mb-8">
            <h3 className="text-2xl font-bold mb-6 text-center">
              Where are you at?
            </h3>

            <div className="mb-6">
              <label className="block text-slate-300 mb-3 text-sm font-medium">
                Select Season
              </label>
              <select
                value={selectedSeason}
                onChange={(e) => {
                  setSelectedSeason(parseInt(e.target.value));
                  setSelectedEpisode(null);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white text-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
              >
                {Array.from({ length: maxSeasons }, (_, i) => i + 1).map(season => (
                  <option key={season} value={season}>
                    Season {season}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-slate-300 mb-3 text-sm font-medium">
                Select last episode watched (click on an episode)
              </label>
              <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
                {episodesInSeason.map((episode) => {
                  const isSelected = selectedEpisode !== null && episode.number <= selectedEpisode;
                  return (
                    <button
                      key={episode.id}
                      onClick={() => handleEpisodeClick(episode.number)}
                      className={`
                        aspect-square rounded-lg font-semibold text-sm transition-all
                        ${isSelected
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                        }
                      `}
                      title={episode.name}
                    >
                      {episode.number}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedEpisode !== null && (
              <div className="flex flex-col items-center gap-4">
                <p className="text-slate-300 text-center">
                  Selected: Season {selectedSeason}, Episode {selectedEpisode}
                  <br />
                  <span className="text-sm text-slate-400">
                    {episodesInSeason.find(ep => ep.number === selectedEpisode)?.name}
                  </span>
                </p>
                <button
                  onClick={handleCustomCalculation}
                  className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
                >
                  Calculate my time
                </button>
              </div>
            )}
          </div>
        )}

        {showInfo && timeStats && (
          <div className="space-y-8">
            <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700">
              <div className="flex flex-col md:flex-row gap-6 items-center">
                {showInfo.image && (
                  <img
                    src={showInfo.image.original}
                    alt={showInfo.name}
                    className="w-48 h-auto rounded-lg shadow-xl"
                  />
                )}
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-3xl font-bold mb-2">{showInfo.name}</h3>
                  <p className="text-slate-300 text-lg">
                    {showInfo.premiered} - {showInfo.ended || 'Present'}
                  </p>
                  <p className="text-slate-400 mt-2">
                    {timeStats.seasons} seasons • {timeStats.totalEpisodes} total episodes
                  </p>
                  {!timeStats.isComplete && (
                    <div className="mt-4">
                      <div className="bg-slate-700 rounded-full h-3 mb-2">
                        <div
                          className="bg-slate-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${timeStats.percentage}%` }}
                        />
                      </div>
                      <p className="text-sm text-slate-300">
                        You've watched {timeStats.watchedEpisodes} of {timeStats.totalEpisodes} episodes ({timeStats.percentage.toFixed(1)}%)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700">
              <h3 className="text-3xl font-bold mb-6 text-center">
                {timeStats.isComplete ? 'Total Time Invested' : 'Your Time Invested'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-700 rounded-lg p-6 text-center">
                  <div className="text-5xl font-bold text-slate-200 mb-2">
                    {timeStats.days}
                  </div>
                  <div className="text-slate-400 text-lg">Days</div>
                </div>

                <div className="bg-slate-700 rounded-lg p-6 text-center">
                  <div className="text-5xl font-bold text-slate-200 mb-2">
                    {timeStats.hours}
                  </div>
                  <div className="text-slate-400 text-lg">Hours</div>
                </div>

                <div className="bg-slate-700 rounded-lg p-6 text-center">
                  <div className="text-5xl font-bold text-slate-200 mb-2">
                    {timeStats.minutes}
                  </div>
                  <div className="text-slate-400 text-lg">Minutes</div>
                </div>
              </div>

              <div className="text-center space-y-4">
                <p className="text-2xl font-semibold">
                  Total: {Math.floor(timeStats.totalMinutes / 60)} hours and {timeStats.totalMinutes % 60} minutes
                </p>
                <p className="text-slate-300 text-lg">
                  You've invested approximately <span className="font-bold text-slate-200">{timeStats.days.toFixed(2)}</span> days of your life watching Grey's Anatomy
                </p>
                {!timeStats.isComplete && (
                  <p className="text-slate-400 text-base mt-4">
                    Keep enjoying the show! You have {timeStats.totalEpisodes - timeStats.watchedEpisodes} episodes left to watch
                  </p>
                )}
              </div>

              {watchedAll !== null && (
                <div className="flex justify-center mt-6">
                  <button
                    onClick={() => {
                      setWatchedAll(null);
                      setTimeStats(null);
                      setSelectedEpisode(null);
                    }}
                    className="text-slate-400 hover:text-white underline text-sm transition-colors"
                  >
                    Recalculate
                  </button>
                </div>
              )}
            </div>

            <div className="bg-slate-800/50 rounded-xl p-6 text-center border border-slate-700">
              <p className="text-slate-400 text-sm">
                Data provided by <a href="https://www.tvmaze.com" target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-white underline">TVMaze API</a>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
