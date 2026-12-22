import Link from "next/link";
import type { Movie } from "@/lib/types";

export default function MovieCard({ movie }: { movie: Movie }) {
  const meta = [(movie.genres || []).slice(0, 2).join(" · "), movie.duration]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link href={`/watch/${movie.id}`} className="card" prefetch={false}>
      <div className="card-poster">
        {movie.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={movie.poster} alt={movie.title} loading="lazy" />
        ) : (
          <div className="poster-fallback">{movie.title}</div>
        )}
        {movie.rating ? <span className="card-rating">★ {movie.rating.toFixed(1)}</span> : null}
        {movie.year ? <span className="card-year">{movie.year}</span> : null}
      </div>
      <div className="card-title">{movie.title}</div>
      <div className="card-meta">{meta || "Movie"}</div>
    </Link>
  );
}
