import { useState, useEffect } from "react";
import "./App.css";

const API_KEY = "thewdb"; // free demo key

export default function App() {
  const [query, setQuery] = useState("Avengers");
  const [debounced, setDebounced] = useState("Avengers");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [favs, setFavs] = useState(() => JSON.parse(localStorage.getItem("favs") || "[]"));
  const [showFavs, setShowFavs] = useState(false);

  // Debounce - 500ms pore search hobe
  useEffect(() => {
    const t = setTimeout(() => { setDebounced(query); setPage(1); }, 500);
    return () => clearTimeout(t);
  }, [query]);

  const searchMovies = async () => {
    if (!debounced.trim()) return;
    setLoading(true); setError("");
    try {
      const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${debounced}&page=${page}`);
      const data = await res.json();
      if (data.Response === "False") { setMovies([]); setError("No movies found!"); setTotal(0); }
      else { setMovies(data.Search || []); setTotal(parseInt(data.totalResults || 0)); }
    } catch (e) { setError("API Error! Internet check kor."); }
    setLoading(false);
  };
  useEffect(() => { searchMovies(); }, [debounced, page]);

  const getDetails = async (id) => {
    setDetailsLoading(true);
    const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}&plot=full`);
    setSelected(await res.json());
    setDetailsLoading(false);
  };

  const toggleFav = (m) => {
    let next;
    if (favs.find(f => f.imdbID === m.imdbID)) next = favs.filter(f => f.imdbID !== m.imdbID);
    else next = [...favs, m];
    setFavs(next); localStorage.setItem("favs", JSON.stringify(next));
  };

  const list = showFavs ? favs : movies;
  const totalPages = Math.ceil(total / 10);

  return (
    <div className="wrap">
      <h1>🎬 Movie Search App</h1>
      <div className="top">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="🔍 Search movie... e.g. Avengers, Batman" />
        <button onClick={() => setShowFavs(!showFavs)}>{showFavs ? "Show All" : `❤️ Favorites (${favs.length})`}</button>
      </div>

      {loading && <p>⏳ Loading...</p>}
      {error && !loading && <p style={{ color: "red" }}>{error}</p>}
      {!loading && !error && list.length === 0 && <p>No movies are available</p>}

      <div className="grid">
        {list.map(m => (
          <div key={m.imdbID} className="card">
            <img src={m.Poster !== "N/A" ? m.Poster : "https://via.placeholder.com/300x450?text=No+Poster"} alt={m.Title} />
            <h3>{m.Title}</h3>
            <small>{m.Year} • {m.Type}</small>
            <div className="btns">
              <button onClick={() => getDetails(m.imdbID)}>Details</button>
              <button onClick={() => toggleFav(m)} className={favs.find(f => f.imdbID === m.imdbID) ? "fav" : ""}>
                {favs.find(f => f.imdbID === m.imdbID) ? "❤️ Saved" : "🤍 Favorite"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {!showFavs && totalPages > 1 && (
        <div className="page">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      {selected && (
        <div className="modal"><div className="modal-box">
          <button className="close" onClick={() => setSelected(null)}>X</button>
          {detailsLoading ? <p>⏳ Loading details...</p> : <>
            <h2>{selected.Title} ({selected.Year})</h2>
            <img src={selected.Poster !== "N/A" ? selected.Poster : "https://via.placeholder.com/300x450?text=No+Poster"} alt="" />
            <p><b>Genre:</b> {selected.Genre} | <b>Runtime:</b> {selected.Runtime} | <b>Director:</b> {selected.Director}</p>
            <p><b>Actors:</b> {selected.Actors}</p>
            <p><b>IMDb:</b> ⭐ {selected.imdbRating} | <b>Metascore:</b> {selected.Metascore}</p>
            <p>{selected.Plot}</p>
          </>}
        </div></div>
      )}
    </div>
  );
}