"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdUnit from "./AdUnit";
import MovieCard from "./MovieCard";
import { UNITS } from "@/lib/adConfig";
import { fetchMovies } from "@/lib/movies";
import type { Movie } from "@/lib/types";
import { useMediaQuery } from "@/lib/useMediaQuery";

const ALL = "All";

type State = {
  loading: boolean;
  movies: Movie[];
  demo: boolean;
  error: string | null;
};

export default function HomeClient() {
  const [state, setState] = useState<State>({
    loading: true,
    movies: [],
    demo: false,
    error: null,
  });
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState(ALL);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetchMovies();
      setState({ loading: false, movies: res.movies, demo: res.demo, error: null });
    } catch {
      setState({
        loading: false,
        movies: [],
        demo: false,
        error: "Could not load the movie list. Check your Firebase configuration and internet connection.",
      });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    state.movies.forEach((m) => (m.genres || []).forEach((g) => set.add(g)));
    return [ALL, ...Array.from(set)];
  }, [state.movies]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.movies.filter((m) => {
      const genreOk = genre === ALL || (m.genres || []).includes(genre);
      const queryOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        (m.genres || []).some((g) => g.toLowerCase().includes(q)) ||
        String(m.year || "").includes(q);
      return genreOk && queryOk;
    });
  }, [state.movies, genre, query]);

  const featured = useMemo(
    () => state.movies.find((m) => m.featured) ?? state.movies[0],
    [state.movies],
  );

  if (state.loading) {
    return (
      <div className="container">
        <div className="sk hero-sk" />
        <div className="sk sk-title" />
        <div className="movie-grid">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="sk sk-card" />
          ))}
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="container">
        <div className="empty-state">
          <h2>Something went wrong</h2>
          <p>{state.error}</p>
          <button className="btn btn-primary" onClick={load}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home">
      <div className="container">
        {featured ? (
          <section
            className="hero"
            style={{
              backgroundImage: `url(${featured.backdrop || featured.poster})`,
            }}
          >
            <div className="hero-inner">
              <span className="hero-kicker">★ Featured Movie</span>
              <h1 className="hero-title">{featured.title}</h1>
              <div className="meta-row">
                {featured.rating ? <span className="rating-pill">★ {featured.rating.toFixed(1)}</span> : null}
                {featured.year ? <span>{featured.year}</span> : null}
                {featured.duration ? <span>{featured.duration}</span> : null}
                {(featured.genres || []).slice(0, 3).map((g) => (
                  <span key={g} className="genre-pill">
                    {g}
                  </span>
                ))}
              </div>
              <p className="hero-desc">{featured.description}</p>
              <div className="hero-actions">
                <Link href={`/watch/${featured.id}`} className="btn btn-primary">
                  ▶ Watch Now
                </Link>
                <Link href={`/watch/${featured.id}`} className="btn btn-ghost" prefetch={false}>
                  Download
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <div className="empty-state">
            <h2>No movies yet</h2>
            <p>Add movies to the “movies” collection in Firebase Firestore to see them here.</p>
          </div>
        )}

        {state.demo ? (
          <p className="demo-note">
            Showing demo data right now. Add your own movies in Firebase to replace it.
          </p>
        ) : null}

        <div className="ad-strip">
          <div>
            <div className="ad-label">Advertisement</div>
            <AdUnit unit={isDesktop ? UNITS.banner728 : UNITS.banner320} />
          </div>
        </div>

        <section>
          <div className="section-head">
            <h2 className="section-title">
              All Movies
              <small>{filtered.length} movies found</small>
            </h2>
            <div className="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="Search movies…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search movies"
              />
            </div>
          </div>

          <div className="chips">
            {genres.map((g) => (
              <button
                key={g}
                className={`chip ${genre === g ? "on" : ""}`}
                onClick={() => setGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>

          {filtered.length > 0 ? (
            <div className="movie-grid">
              {filtered.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No movies matched your search.</p>
            </div>
          )}
        </section>

        <section className="sponsor-box">
          <div className="ad-label">Sponsored</div>
          <AdUnit unit={UNITS.container} />
        </section>
      </div>
    </div>
  );
}
