# React Movie App

A modern React application that allows users to search and discover movies using the OMDB API.

## Features

- Search movies by title
- Display movie information including:
  - Title and Year
  - Movie poster
  - IMDB rating
  - Genre
  - Runtime
  - Director
  - Plot summary
- Responsive design
- Direct links to IMDB

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with your OMDB API credentials:
   ```
   VITE_OMDB_API_KEY=your_omdb_api_key_here
   VITE_OMDB_BASE_URL=http://www.omdbapi.com
   ```

4. Get your OMDB API key:
   - Visit [OMDB API](http://www.omdbapi.com/)
   - Sign up for a free API key
   - Replace `your_omdb_api_key_here` with your actual API key

5. Run the development server:
   ```bash
   npm run dev
   ```

## Usage

1. Type a movie title in the search box
2. Click the "Search" button or press Enter
3. Browse through the movie results
4. Click "View on IMDB" to see more details on IMDB

## Technologies Used

- React 19
- Vite
- Tailwind CSS
- OMDB API

https://movies-atheeralfayez.netlify.app/  
