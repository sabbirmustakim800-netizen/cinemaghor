"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import AdminLogin from "./AdminLogin";
import AdminMovieForm, { type MovieFormState } from "./AdminMovieForm";
import AdminMovieList from "./AdminMovieList";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { createMovie, removeMovie, updateMovie, type MovieInput } from "@/lib/adminMovies";
import { fetchMovies } from "@/lib/movies";
import type { Movie } from "@/lib/types";

const EMPTY_FORM: MovieFormState = {
  title: "",
  description: "",
  poster: "",
  backdrop: "",
  videoUrl: "",
  downloadUrl: "",
  year: "",
  genres: "",
  duration: "",
  rating: "",
  featured: false,
};

function authErrorMessage(code: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Wrong email or password.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute and try again.";
    case "auth/operation-not-allowed":
      return "Email/password sign-in is not enabled in Firebase. Enable it in Firebase Console → Authentication → Sign-in method.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return "Sign-in failed. Try again.";
  }
}

export default function AdminClient() {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!configured);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [form, setForm] = useState<MovieFormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!configured) return;
    const unsub = onAuthStateChanged(getFirebaseAuth(), (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, [configured]);

  const load = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await fetchMovies();
      // fetchMovies falls back to demo data when the collection is empty
      setMovies(res.demo ? [] : res.movies);
    } catch {
      setListError("Could not load movies. Check your Firestore rules and internet connection.");
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const onLogin = async (email: string, password: string) => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
    } catch (err) {
      const code = (err as { code?: string })?.code || "";
      setAuthError(authErrorMessage(code));
    } finally {
      setAuthBusy(false);
    }
  };

  const onLogout = async () => {
    await signOut(getFirebaseAuth());
    setMovies([]);
    resetForm();
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const setField = <K extends keyof MovieFormState>(key: K, value: MovieFormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const startEdit = (m: Movie) => {
    setEditingId(m.id);
    setForm({
      title: m.title,
      description: m.description,
      poster: m.poster,
      backdrop: m.backdrop,
      videoUrl: m.videoUrl,
      downloadUrl: m.downloadUrl,
      year: m.year,
      genres: (m.genres || []).join(", "),
      duration: m.duration,
      rating: m.rating ? String(m.rating) : "",
      featured: m.featured,
    });
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const writeError = (err: unknown, fallback: string) => {
    const code = (err as { code?: string })?.code || "";
    return code === "permission-denied"
      ? "Firestore refused the write. Update your Firestore rules to allow writes for signed-in users."
      : fallback;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!form.title.trim() || !form.videoUrl.trim()) {
      setMessage({ ok: false, text: "Title and Video URL are required." });
      return;
    }
    const ratingNum = Number(form.rating);
    const input: MovieInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      poster: form.poster.trim(),
      backdrop: form.backdrop.trim(),
      videoUrl: form.videoUrl.trim(),
      downloadUrl: form.downloadUrl.trim(),
      year: form.year.trim(),
      genres: form.genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
      duration: form.duration.trim(),
      rating: Number.isFinite(ratingNum) && ratingNum > 0 ? ratingNum : 0,
      featured: form.featured,
    };
    setSaving(true);
    try {
      if (editingId) {
        await updateMovie(editingId, input);
        setMessage({ ok: true, text: "Movie updated." });
      } else {
        await createMovie(input);
        setMessage({ ok: true, text: "Movie added." });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ ok: false, text: writeError(err, "Could not save the movie. Check your connection and try again.") });
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (m: Movie) => {
    if (!window.confirm(`Delete "${m.title}"? This cannot be undone.`)) return;
    setMessage(null);
    try {
      await removeMovie(m.id);
      if (editingId === m.id) resetForm();
      setMessage({ ok: true, text: "Movie deleted." });
      await load();
    } catch (err) {
      setMessage({ ok: false, text: writeError(err, "Could not delete the movie. Try again.") });
    }
  };

  if (!configured) {
    return (
      <div className="container admin-page">
        <div className="admin-card admin-narrow">
          <h1>Admin</h1>
          <p className="admin-msg err">
            Firebase is not configured. Add the six Firebase keys to the environment variables, then
            reload this page.
          </p>
          <div className="admin-actions">
            <Link href="/" className="btn btn-ghost">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="container admin-page">
        <div className="loading-screen" style={{ minHeight: "40vh" }}>
          <div className="spinner" />
          <span>Loading…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin onLogin={onLogin} busy={authBusy} error={authError} />;
  }

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <h1>Admin — Movies</h1>
          <p>Signed in as {user.email}. Changes appear on the site right away.</p>
        </div>
        <div className="admin-row-btns">
          <Link href="/" className="btn btn-ghost btn-sm">
            View Site
          </Link>
          <button className="btn btn-ghost btn-sm" onClick={onLogout}>
            Sign Out
          </button>
        </div>
      </div>

      <AdminMovieForm
        form={form}
        editingId={editingId}
        saving={saving}
        message={message}
        setField={setField}
        onSubmit={onSubmit}
        onCancel={resetForm}
      />

      <AdminMovieList
        movies={movies}
        loading={listLoading}
        error={listError}
        onEdit={startEdit}
        onDelete={onDelete}
      />
    </div>
  );
}
