"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AdGate from "./AdGate";
import AdUnit from "./AdUnit";
import MovieCard from "./MovieCard";
import WatchPlayer from "./WatchPlayer";
import {
  AD_TIMINGS,
  DIRECT_LINK,
  OPEN_DIRECT_LINK_ON_DOWNLOAD,
  UNITS,
} from "@/lib/adConfig";
import { fetchMovie, fetchMovies } from "@/lib/movies";
import type { Movie } from "@/lib/types";
import { useMediaQuery } from "@/lib/useMediaQuery";

export default function WatchClient({ id }: { id: string }) {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [related, setRelated] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [dlStep, setDlStep] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const isDesktop = useMediaQuery("(min-width: 1000px)");

  useEffect(() => {
    let alive = true;
    setDlStep(null);
    setToast(null);
    setMovie(null);
    setRelated([]);
    setLoading(true);
    setError(null);

    Promise.all([
      fetchMovie(id),
      fetchMovies().catch(() => ({ movies: [] as Movie[], demo: false })),
    ])
      .then(([res, all]) => {
        if (!alive) return;
        if (!res.movie) {
          setError("This movie was not found.");
          setLoading(false);
          return;
        }
        const m = res.movie;
        setMovie(m);
        setDemo(res.demo);
        const others = all.movies.filter((x) => x.id !== m.id);
        const sameGenre = others.filter((x) =>
          (x.genres || []).some((g) => (m.genres || []).includes(g)),
        );
        const merged = [...sameGenre, ...others].filter(
          (v, i, a) => a.findIndex((x) => x.id === v.id) === i,
        );
        setRelated(merged.slice(0, 6));
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setError("Could not load the movie. Please try again.");
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const startDownload = () => {
    const m = movie;
    if (!m?.downloadUrl) {
      setToast("This movie has no download link.");
      return;
    }
    videoRef.current?.pause();
    if (OPEN_DIRECT_LINK_ON_DOWNLOAD) {
      window.open(DIRECT_LINK, "_blank", "noopener,noreferrer");
    }
    setDlStep(0);
  };

  const onDlGateDone = () => {
    const m = movie;
    if (dlStep === null || !m?.downloadUrl) {
      setDlStep(null);
      return;
    }
    if (dlStep + 1 < AD_TIMINGS.downloadSteps) {
      setDlStep(dlStep + 1);
      return;
    }
    setDlStep(null);
    const a = document.createElement("a");
    a.href = m.downloadUrl;
    a.download = "";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setToast("Download started");
  };

  if (loading) {
    return (
      <div className="container watch-page">
        <div className="sk watch-sk" />
        <div className="sk sk-line" />
        <div className="sk sk-line short" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="container watch-page">
        <div className="empty-state">
          <h2>Movie not found</h2>
          <p>{error || "This movie was removed or the link is wrong."}</p>
          <Link href="/" className="btn btn-primary">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const metaParts = [movie.year, movie.duration].filter(Boolean);

  return (
    <div className="watch-page">
      <div className="watch-grid">
        <div className="watch-main">
          <WatchPlayer key={movie.id} movie={movie} videoRef={videoRef} blocked={dlStep !== null} />

          <div className="watch-info">
            <h1 className="watch-title">{movie.title}</h1>
            <div className="meta-row">
              {movie.rating ? (
                <span className="rating-pill">★ {movie.rating.toFixed(1)}</span>
              ) : null}
              {metaParts.map((p) => (
                <span key={p}>{p}</span>
              ))}
              {(movie.genres || []).map((g) => (
                <span key={g} className="genre-pill">
                  {g}
                </span>
              ))}
            </div>

            {movie.description ? <p className="watch-desc">{movie.description}</p> : null}

            <div className="action-row">
              <button
                className="btn btn-primary dl-btn"
                onClick={startDownload}
                disabled={!movie.downloadUrl}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v12" />
                  <path d="M7 11l5 5 5-5" />
                  <path d="M4 20h16" />
                </svg>
                Download
                <span className="btn-hint">3 ads in 1 minute</span>
              </button>
            </div>

            {demo ? (
              <p className="demo-note">
                Demo movie — add your movies in Firebase to show them here.
              </p>
            ) : null}
          </div>

          {related.length > 0 ? (
            <section className="related">
              <h2 className="section-title">More Like This</h2>
              <div className="movie-grid related-grid">
                {related.map((m) => (
                  <MovieCard key={m.id} movie={m} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {isDesktop ? (
          <aside className="watch-side">
            <div className="side-ad">
              <div className="ad-label">Advertisement</div>
              <AdUnit unit={UNITS.banner300} />
            </div>
            <div className="side-note">
              <b>Tip</b>
              <p>A 30-second ad plays at the start, every 20 minutes, and once a day.</p>
            </div>
          </aside>
        ) : null}
      </div>

      {dlStep !== null ? (
        <AdGate
          key={`dl-${dlStep}`}
          kind="download"
          seconds={AD_TIMINGS.downloadSeconds}
          step={dlStep}
          totalSteps={AD_TIMINGS.downloadSteps}
          onDone={onDlGateDone}
        />
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}
