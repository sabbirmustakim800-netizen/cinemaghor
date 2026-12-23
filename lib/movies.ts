import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";
import { demoMovies } from "./demoData";
import { toDirectMediaUrl } from "./media";
import type { Movie } from "./types";

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") return Date.parse(value) || 0;
  const v = value as { toMillis?: () => number; seconds?: number };
  if (typeof v.toMillis === "function") return v.toMillis();
  if (typeof v.seconds === "number") return v.seconds * 1000;
  return 0;
}

function normalizeMovie(id: string, raw: Record<string, unknown>): Movie {
  const genreRaw = raw.genres ?? raw.genre ?? raw.category;
  let genres: string[] = [];
  if (Array.isArray(genreRaw)) {
    genres = genreRaw.map((g) => String(g).trim()).filter(Boolean);
  } else if (typeof genreRaw === "string") {
    genres = genreRaw
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean);
  }
  const ratingNum = Number(raw.rating);
  const createdAt = raw.createdAt;
  return {
    id,
    title: String(raw.title ?? raw.name ?? "Untitled"),
    description: String(raw.description ?? raw.desc ?? ""),
    poster: toDirectMediaUrl(String(raw.poster ?? raw.posterUrl ?? raw.image ?? "")),
    backdrop: toDirectMediaUrl(String(raw.backdrop ?? raw.backdropUrl ?? raw.banner ?? "")),
    videoUrl: toDirectMediaUrl(String(raw.videoUrl ?? raw.video ?? raw.url ?? "")),
    downloadUrl: toDirectMediaUrl(String(raw.downloadUrl ?? raw.download ?? ""), "download"),
    year: raw.year !== undefined && raw.year !== null ? String(raw.year) : "",
    genres,
    duration: String(raw.duration ?? ""),
    rating: Number.isFinite(ratingNum) && ratingNum > 0 ? ratingNum : undefined,
    featured: Boolean(raw.featured),
    createdAt: toMillis(createdAt),
  };
}

export type MoviesResult = { movies: Movie[]; demo: boolean };

export async function fetchMovies(): Promise<MoviesResult> {
  if (!isFirebaseConfigured()) {
    return { movies: demoMovies, demo: true };
  }
  const snap = await getDocs(collection(getDb(), "movies"));
  const movies = snap.docs
    .map((d) => normalizeMovie(d.id, d.data() as Record<string, unknown>))
    .filter((m) => m.videoUrl || m.poster || m.title)
    .sort((a, b) => b.createdAt - a.createdAt);
  // Firebase-এ এখনো কোনো মুভি না থাকলে ডেমো মুভি দেখাও, যাতে সাইট খালি না থাকে।
  if (movies.length === 0) return { movies: demoMovies, demo: true };
  return { movies, demo: false };
}

export async function fetchMovie(id: string): Promise<{ movie: Movie | null; demo: boolean }> {
  if (!isFirebaseConfigured()) {
    return { movie: demoMovies.find((m) => m.id === id) ?? null, demo: true };
  }
  const snap = await getDoc(doc(getDb(), "movies", id));
  if (!snap.exists()) {
    const demo = demoMovies.find((m) => m.id === id);
    return demo ? { movie: demo, demo: true } : { movie: null, demo: false };
  }
  return { movie: normalizeMovie(snap.id, snap.data() as Record<string, unknown>), demo: false };
}
