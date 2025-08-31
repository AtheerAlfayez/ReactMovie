import React from "react";
import { Star, Bookmark as BookmarkIcon, BookmarkCheck } from "lucide-react";

const MovieCard = ({ movie, isBookmarked = false, onToggleBookmark }) => {
  const { 
    Title, 
    Year, 
    Poster, 
    imdbRating, 
    imdbID, 
    Genre, 
    Runtime,
    Type,
    SeriesTitle,
    Season,
    Episode
  } = movie;

  const posterSrc = Poster !== "N/A" ? Poster : "https://via.placeholder.com/600x900?text=No+Poster";
  const primaryGenre = Genre && Genre !== "N/A" ? Genre.split(",")[0] : null;
  
  // Check if this is an episode
  const isEpisode = Type === "episode";

  return (
    <li className="group relative overflow-hidden rounded-2xl border border-gray-200/60 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 card-light">
      <div className="relative aspect-[2/3] w-full">
        <img
          src={posterSrc}
          alt={Title}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.src = "https://via.placeholder.com/600x900?text=No+Poster";
          }}
        />

        {/* Bookmark button */}
        {onToggleBookmark && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(movie); }}
            aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            className={`absolute top-3 right-3 inline-flex items-center justify-center rounded-full p-2 backdrop-blur-sm border shadow-md transition cursor-pointer ${
              isBookmarked ? "bg-purple-600 text-white border-purple-500 hover:bg-purple-700" : "bg-black/60 text-white border-white/20 hover:bg-black/70"
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkIcon className="w-4 h-4" />}
          </button>
        )}

        {/* Rating badge */}
        {imdbRating && imdbRating !== "N/A" && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 text-white text-xs font-semibold px-2.5 py-1 border border-white/20 backdrop-blur-sm shadow-md">
            <Star className="w-3.5 h-3.5 text-yellow-300" fill="#fde047" />
            <span>{Number.isNaN(Number(imdbRating)) ? imdbRating : Number(imdbRating).toFixed(1)}</span>
          </div>
        )}

        {/* Bottom gradient overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        {/* Title */}
        <div className="absolute bottom-0 w-full p-4">
          <h3 className="text-white font-semibold text-lg leading-snug line-clamp-2 drop-shadow-[0_1px_1px_rgba(0,0,0,.6)]">
            {Title}
          </h3>
        </div>
      </div>

      {/* Footer with meta info and actions */}
      <div className="p-4 bg-white/90 dark:bg-white/5 border-t border-gray-200/60 dark:border-white/10">
        <div className="flex items-center justify-between">
          {/* Meta chips */}
          <div className="flex flex-col gap-2">
            {/* First row: Episode-specific info */}
            {isEpisode && (
              <div className="flex items-center gap-2 text-[11px]">
                {SeriesTitle && (
                  <span className="meta-chip bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700">
                    {SeriesTitle}
                  </span>
                )}
                {Season && (
                  <span className="meta-chip bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-700">
                    S{Season}
                  </span>
                )}
                {Episode && (
                  <span className="meta-chip bg-green-100 text-green-800 border-green-300 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700">
                    E{Episode}
                  </span>
                )}
              </div>
            )}
            
            {/* Second row: General info */}
            <div className="flex items-center gap-2 text-[11px]">
              {primaryGenre && (
                <span className="meta-chip">
                  {primaryGenre}
                </span>
              )}
              {Year && (
                <span className="meta-chip">
                  {Year}
                </span>
              )}
              {Runtime && Runtime !== "N/A" && (
                <span className="meta-chip">
                  {Runtime}
                </span>
              )}
            </div>
          </div>
          
          {/* IMDB link */}
          <a
            href={`https://www.imdb.com/title/${imdbID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium bg-gray-900 text-white hover:bg-gray-800 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 transition btn-primary-light"
          >
            View on IMDB
          </a>
        </div>
      </div>
    </li>
  );
};

export default MovieCard;
