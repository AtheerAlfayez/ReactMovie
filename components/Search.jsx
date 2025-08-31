import React, { useEffect, useState } from "react";
import { Search as SearchIcon, X, Film, Tv, Clapperboard } from "lucide-react";

const CategoryToggle = ({ selectedType, setSelectedType }) => {
  const items = [
    { key: "movie", label: "Movies", icon: Film },
    { key: "series", label: "Series", icon: Tv },
    { key: "episode", label: "Episodes", icon: Clapperboard },
  ];

  return (
    <div className="inline-flex items-center filter-container p-1">
      {items.map(({ key, label, icon: Icon }) => {
        const isActive = selectedType === key;
        return (
          <button
            key={key}
            onClick={() => setSelectedType(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm filter-button ${
              isActive ? "active" : ""}`}
            
            aria-pressed={isActive}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
};

const Search = ({ searchTerm, setSearchTerm, selectedType, setSelectedType }) => {
  const [inputValue, setInputValue] = useState(searchTerm);

  useEffect(() => {
    setInputValue(searchTerm);
  }, [searchTerm]);

  const handleSearch = () => {
    setSearchTerm(inputValue.trim());
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleClear = () => {
    setInputValue("");
    setSearchTerm("");
  };

  return (
    <div className="w-full max-w-3xl flex flex-col items-center gap-4">
      <div className="relative group w-full search-input-container">
        <div className="search-icon">
          <SearchIcon className="w-5 h-5" />
        </div>
        <input
          type="text"
          placeholder={`Search ${selectedType} by title...`}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full pl-10 pr-28 py-3 rounded-full border border-gray-300 dark:border-white/20 bg-white/90 dark:bg-white/10 backdrop-blur-md text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-300 shadow-sm focus:outline-none focus:ring-4 focus:ring-purple-300/40 dark:focus:ring-purple-500/30 focus:border-purple-400 dark:focus:border-purple-500 focus:bg-white dark:focus:bg-white/20 transition input-light"
        />
        {inputValue && (
          <button
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-24 top-1/2 -translate-y-1/2 p-2 clear-button"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={handleSearch}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-full bg-emerald-500 text-white font-medium shadow-lg hover:bg-purple-700 transition"
        >
          Search
        </button>
      </div>
      <CategoryToggle selectedType={selectedType} setSelectedType={setSelectedType} />
    </div>
  );
};

export default Search;
