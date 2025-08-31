import React from "react";
import MovieCard from "./MovieCard.jsx";

const Bookmark = ({ items = [], onToggleBookmark, onClearAll }) => {
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between">
        <h2>Bookmarks</h2>
        {items.length > 0 && onClearAll && (
          <button
            onClick={onClearAll}
            className="text-sm px-3 py-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 transition shadow-sm hover:shadow-md cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-gray-600 dark:text-slate-300">No bookmarks yet.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-5">
          {items.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              isBookmarked
              onToggleBookmark={() => onToggleBookmark(movie)}
            />
          ))}
        </ul>
      )}
    </section>
  );
};

export default Bookmark;
