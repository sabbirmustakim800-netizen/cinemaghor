"use client";

import Link from "next/link";
import type { Movie } from "@/lib/types";

type Props = {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  onEdit: (m: Movie) => void;
  onDelete: (m: Movie) => void;
};

export default function AdminMovieList({ movies, loading, error, onEdit, onDelete }: Props) {
  return (
    <div className="admin-card">
      <h2>Movies ({movies.length})</h2>
      {loading ? (
        <div className="admin-row-meta">Loading…</div>
      ) : error ? (
        <p className="admin-msg err">{error}</p>
      ) : movies.length === 0 ? (
        <p className="admin-row-meta">No movies in Firestore yet. Add the first one with the form above.</p>
      ) : (
        <div className="admin-list">
          {movies.map((m) => (
            <div key={m.id} className="admin-row">
              <div className="admin-row-info">
                <div className="admin-row-title">{m.title}</div>
                <div className="admin-row-meta">
                  {[m.year, m.duration, m.rating ? `★ ${m.rating.toFixed(1)}` : "", m.featured ? "Featured" : ""]
                    .filter(Boolean)
                    .join(" · ") || "Movie"}
                </div>
              </div>
              <div className="admin-row-btns">
                <Link href={`/watch/${m.id}`} className="btn btn-ghost btn-sm" target="_blank">
                  View
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={() => onEdit(m)}>
                  Edit
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(m)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
