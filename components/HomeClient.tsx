"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdUnit from "./AdUnit";
import MovieCard from "./MovieCard";
import { UNITS } from "@/lib/adConfig";
import { fetchMovies } from "@/lib/movies";
import type { Movie } from "@/lib/types";
import { useMediaQuery } from "@/lib/useMediaQuery";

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
  const [genre, setGenre] = useState("সব");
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
        error: "মুভির তালিকা লোড করা যায়নি। Firebase কনফিগারেশন ও ইন্টারনেট সংযোগ দেখুন।",
      });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    state.movies.forEach((m) => (m.genres || []).forEach((g) => set.add(g)));
    return ["সব", ...Array.from(set)];
  }, [state.movies]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.movies.filter((m) => {
      const genreOk = genre === "সব" || (m.genres || []).includes(genre);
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
          <h2>কিছু ভুল হয়েছে</h2>
          <p>{state.error}</p>
          <button className="btn btn-primary" onClick={load}>
            আবার চেষ্টা করুন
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
              <span className="hero-kicker">★ ফিচার্ড মুভি</span>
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
                  ▶ এখনই দেখুন
                </Link>
                <Link href={`/watch/${featured.id}`} className="btn btn-ghost" prefetch={false}>
                  ডাউনলোড
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <div className="empty-state">
            <h2>এখনো কোনো মুভি নেই</h2>
            <p>Firebase Firestore-এর “movies” কালেকশনে মুভি যোগ করলে এখানে দেখাবে।</p>
          </div>
        )}

        {state.demo ? (
          <p className="demo-note">
            এখন ডেমো ডাটা দেখাচ্ছে। Firebase কনফিগার করলে আপনার নিজের মুভিগুলো এখানে আসবে।
          </p>
        ) : null}

        <div className="ad-strip">
          <div>
            <div className="ad-label">বিজ্ঞাপন</div>
            <AdUnit unit={isDesktop ? UNITS.banner728 : UNITS.banner320} />
          </div>
        </div>

        <section>
          <div className="section-head">
            <h2 className="section-title">
              সব মুভি
              <small>{filtered.length}টি মুভি পাওয়া গেছে</small>
            </h2>
            <div className="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="মুভি খুঁজুন…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="মুভি খুঁজুন"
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
              <p>এই খোঁজে কোনো মুভি পাওয়া যায়নি।</p>
            </div>
          )}
        </section>

        <section className="sponsor-box">
          <div className="ad-label">স্পনসরড</div>
          <AdUnit unit={UNITS.container} />
        </section>
      </div>
    </div>
  );
}
