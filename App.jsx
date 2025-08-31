import { useEffect, useState, useMemo } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Search from "./components/Search.jsx";
import Spinner from "./components/Spinner.jsx";
import MovieCard from "./components/MovieCard.jsx";
import Bookmark from "./components/Bookmark.jsx";
import { Sun, Moon, Bookmark as BookmarkIcon, Home } from "lucide-react";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = import.meta.env.VITE_OMDB_BASE_URL;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
  },
};

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("movie"); // movie | series | episode
  const [movies, setMovies] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    return localStorage.getItem("theme") || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light");
  });

  const location = useLocation();

  // Load bookmarks
  useEffect(() => {
    try {
      const raw = localStorage.getItem("bookmarks:v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBookmarks(parsed);
      }
    } catch {}
  }, []);

  // Persist bookmarks
  useEffect(() => {
    try {
      localStorage.setItem("bookmarks:v1", JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks]);

  const bookmarkedMap = useMemo(() => {
    const map = new Map();
    for (const item of bookmarks) {
      if (item?.imdbID) map.set(item.imdbID, true);
    }
    return map;
  }, [bookmarks]);

  const toggleBookmark = (item) => {
    if (!item?.imdbID) return;
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.imdbID === item.imdbID);
      if (exists) {
        return prev.filter((b) => b.imdbID !== item.imdbID);
      }
      const toStore = {
        imdbID: item.imdbID,
        Title: item.Title || item.title,
        Year: item.Year || item.year,
        Poster: item.Poster || item.poster,
        Type: item.Type || item.type || selectedType,
        imdbRating: item.imdbRating || undefined,
        Genre: item.Genre || undefined,
        Runtime: item.Runtime || undefined,
        Director: item.Director || undefined,
        // Episode-specific information
        SeriesTitle: item.SeriesTitle || undefined,
        Season: item.Season || undefined,
        Episode: item.Episode || undefined,
      };
      return [toStore, ...prev].slice(0, 200);
    });
  };

  const clearAllBookmarks = () => setBookmarks([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const fetchMovieDetails = async (imdbID) => {
    try {
      const endpoint = `${BASE_URL}?apikey=${API_KEY}&i=${imdbID}`;
      const response = await fetch(endpoint, API_OPTIONS);
      
      if (!response.ok) {
        throw new Error("Failed to fetch movie details");
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching movie details: ${error}`);
      return null;
    }
  };

  const hydrateWithDetails = async (searchResults) => {
    const moviesWithDetails = await Promise.all(
      searchResults.map(async (movie) => {
        const details = await fetchMovieDetails(movie.imdbID);
        return {
          ...movie,
          ...details
        };
      })
    );
    return moviesWithDetails.filter(Boolean);
  };

  const fetchMovies = async (query, type) => {
    if (!query.trim()) return;
    
    setIsLoading(true);
    setErrorMessage("");

    try {
      // For episodes, we need to search differently as they require series information
      let endpoint;
      if (type === "episode") {
        // For episodes, search for series first, then get episodes
        endpoint = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=series`;
      } else {
        endpoint = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=${encodeURIComponent(type)}`;
      }

      const response = await fetch(endpoint, API_OPTIONS);

      if (!response.ok) {
        throw new Error("failed to fetch movies");
      }

      const data = await response.json();
      
      if (data.Response === "False") {
        setErrorMessage(data.Error || "failed to fetch movies");
        setMovies([]);
        return;
      }

      let searchResults = data.Search;
      
      // If searching for episodes, we need to get episodes from series
      if (type === "episode" && searchResults && searchResults.length > 0) {
        // Get episodes from the first few series results
        const episodesPromises = searchResults.slice(0, 3).map(async (series) => {
          try {
            const episodesEndpoint = `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(series.Title)}&type=series`;
            const episodesResponse = await fetch(episodesEndpoint, API_OPTIONS);
            if (episodesResponse.ok) {
              const seriesData = await episodesResponse.json();
              if (seriesData.Response === "True" && seriesData.totalSeasons) {
                // Get episodes from multiple seasons
                const seasonPromises = [];
                const maxSeasons = Math.min(parseInt(seriesData.totalSeasons), 3); // Limit to first 3 seasons
                
                for (let season = 1; season <= maxSeasons; season++) {
                  const seasonEndpoint = `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(series.Title)}&Season=${season}&type=series`;
                  seasonPromises.push(fetch(seasonEndpoint, API_OPTIONS).then(res => res.json()));
                }
                
                const seasonResults = await Promise.all(seasonPromises);
                const episodes = [];
                
                seasonResults.forEach((seasonData, index) => {
                  if (seasonData.Response === "True" && seasonData.Episodes) {
                    seasonData.Episodes.forEach(episode => {
                      episodes.push({
                        ...episode,
                        imdbID: episode.imdbID || `${series.imdbID}-S${index + 1}E${episode.Episode}`,
                        Title: `${series.Title} - ${episode.Title}`,
                        Year: episode.Year || series.Year,
                        Poster: episode.Poster !== "N/A" ? episode.Poster : series.Poster,
                        Type: "episode",
                        SeriesTitle: series.Title,
                        Season: index + 1,
                        Episode: episode.Episode
                      });
                    });
                  }
                });
                
                return episodes;
              }
            }
          } catch (error) {
            console.error(`Error fetching episodes for series ${series.Title}:`, error);
          }
          return [];
        });
        
        const episodesResults = await Promise.all(episodesPromises);
        searchResults = episodesResults.flat().slice(0, 20); // Limit to 20 episodes
      }

      if (!searchResults || searchResults.length === 0) {
        setErrorMessage(type === "episode" ? "No episodes found. Try searching for a specific series." : "No results found");
        setMovies([]);
        return;
      }

      const moviesWithDetails = await hydrateWithDetails(searchResults);
      setMovies(moviesWithDetails);
    } catch (error) {
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage("Failed to fetch results. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRandomMovies = async () => {
    setIsLoading(true);
    setErrorMessage("");

    const seedPool = [
      "star","love","man","girl","night","dark","red","blue","war","king",
      "day","world","live","dead","last","first","new","great","big","little",
      "a","e","i","o","u","s","t","m","r","n"
    ];
    const seed = seedPool[Math.floor(Math.random() * seedPool.length)];
    const randomPage = Math.floor(Math.random() * 5) + 1;

    try {
      let endpoint;
      if (selectedType === "episode") {
        // For episodes, search for series first
        endpoint = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(seed)}&type=series&page=${randomPage}`;
      } else {
        endpoint = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(seed)}&type=${encodeURIComponent(selectedType)}&page=${randomPage}`;
      }

      const response = await fetch(endpoint, API_OPTIONS);

      if (!response.ok) {
        throw new Error("failed to fetch random movies");
      }

      const data = await response.json();
      
      if (data.Response === "False") {
        return fetchRandomMovies();
      }

      let searchResults = data.Search;
      
      // If fetching random episodes, get episodes from series
      if (selectedType === "episode" && searchResults && searchResults.length > 0) {
        const shuffled = [...searchResults].sort(() => 0.5 - Math.random());
        const picked = shuffled.slice(0, 3); // Pick 3 series
        
        const episodesPromises = picked.map(async (series) => {
          try {
            const seriesEndpoint = `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(series.Title)}&type=series`;
            const seriesResponse = await fetch(seriesEndpoint, API_OPTIONS);
            if (seriesResponse.ok) {
              const seriesData = await seriesResponse.json();
              if (seriesData.Response === "True" && seriesData.totalSeasons) {
                // Get episodes from first season
                const seasonEndpoint = `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(series.Title)}&Season=1&type=series`;
                const seasonResponse = await fetch(seasonEndpoint, API_OPTIONS);
                if (seasonResponse.ok) {
                  const seasonData = await seasonResponse.json();
                  if (seasonData.Response === "True" && seasonData.Episodes) {
                    return seasonData.Episodes.slice(0, 3).map(episode => ({
                      ...episode,
                      imdbID: episode.imdbID || `${series.imdbID}-S1E${episode.Episode}`,
                      Title: `${series.Title} - ${episode.Title}`,
                      Year: episode.Year || series.Year,
                      Poster: episode.Poster !== "N/A" ? episode.Poster : series.Poster,
                      Type: "episode",
                      SeriesTitle: series.Title,
                      Season: 1,
                      Episode: episode.Episode
                    }));
                  }
                }
              }
            }
          } catch (error) {
            console.error(`Error fetching episodes for series ${series.Title}:`, error);
          }
          return [];
        });
        
        const episodesResults = await Promise.all(episodesPromises);
        searchResults = episodesResults.flat().slice(0, 9);
      } else {
        const shuffled = [...searchResults].sort(() => 0.5 - Math.random());
        searchResults = shuffled.slice(0, 9);
      }

      if (!searchResults || searchResults.length === 0) {
        return fetchRandomMovies();
      }

      const moviesWithDetails = await hydrateWithDetails(searchResults);
      setMovies(moviesWithDetails);
    } catch (error) {
      console.error(`Error fetching random movies: ${error}`);
      setErrorMessage("Failed to fetch random results. Please try again later.");
      setMovies([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!searchTerm.trim()) {
      fetchRandomMovies();
    } else {
      fetchMovies(searchTerm, selectedType);
    }
  }, [searchTerm, selectedType]);

  const resultsLabel = selectedType === "movie" ? "All Movies" : selectedType === "series" ? "All Series" : "All Episodes";
  const isBookmarks = location.pathname === "/bookmarks";

  const HomePage = (
    <section className="all-movies">
      <h2 className="mb-6">{resultsLabel}</h2>

      {isLoading ? (
        <Spinner />
      ) : errorMessage ? (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-300 shadow-sm">
          <p className="font-medium">{errorMessage}</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} isBookmarked={bookmarkedMap.get(movie.imdbID)} onToggleBookmark={() => toggleBookmark(movie)} />
          ))}
        </ul>
      )}
    </section>
  );

  const BookmarksPage = (
    <Bookmark items={bookmarks} onToggleBookmark={toggleBookmark} onClearAll={clearAllBookmarks} />
  );

  return (
    <main>
      <div className="pattern" />
      <div className="wrapper min-h-screen flex flex-col light-mode-enhancements">
        <nav className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Link to="/" className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm transition nav-link-light ${
              !isBookmarks 
                ? "active" 
                : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}>
              <Home className="w-4 h-4" /> Home
            </Link>
            <Link to="/bookmarks" className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm transition nav-link-light ${
              isBookmarks 
                ? "active" 
                : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}>
              <BookmarkIcon className="w-4 h-4" /> Bookmarks
            </Link>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2.5 bg-white/80 dark:bg-white/10 text-gray-800 dark:text-white shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 border border-gray-200/60 dark:border-white/20 backdrop-blur-sm cursor-pointer"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5 text-gray-800" />}
          </button>
        </nav>

        <header className="flex items-center justify-center mb-12 mt-8">
          {!isBookmarks && (
            <div className="flex flex-col items-center gap-8 text-center my-8">
              <h1 className="mb-4">
                Discover <span className="text-gradient">Movies</span> You'll Love
              </h1>
              <Search 
                searchTerm={searchTerm} 
                setSearchTerm={setSearchTerm}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
              />
            </div>
          )}
          {isBookmarks && (
            <h1 className="mb-4">Your <span className="text-gradient">Bookmarks</span></h1>
          )}
        </header>

        <Routes>
          <Route path="/" element={HomePage} />
          <Route path="/bookmarks" element={BookmarksPage} />
        </Routes>
      </div>
    </main>
  );
};

export default App;
