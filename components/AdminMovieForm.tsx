"use client";

import type { FormEvent } from "react";
import UploadButton from "./UploadButton";

export type MovieFormState = {
  title: string;
  description: string;
  poster: string;
  backdrop: string;
  videoUrl: string;
  downloadUrl: string;
  year: string;
  genres: string;
  duration: string;
  rating: string;
  featured: boolean;
};

type Props = {
  form: MovieFormState;
  editingId: string | null;
  saving: boolean;
  message: { ok: boolean; text: string } | null;
  setField: <K extends keyof MovieFormState>(key: K, value: MovieFormState[K]) => void;
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
};

export default function AdminMovieForm({
  form,
  editingId,
  saving,
  message,
  setField,
  onSubmit,
  onCancel,
}: Props) {
  return (
    <div className="admin-card">
      <h2>{editingId ? "Edit Movie" : "Add Movie"}</h2>
      <form onSubmit={onSubmit} className="admin-form">
        <div className="field field-full">
          <label htmlFor="m-title">Title *</label>
          <input
            id="m-title"
            required
            value={form.title}
            onChange={(e) => setField("title", e.target.value)}
          />
        </div>

        <div className="field field-full">
          <label htmlFor="m-desc">Description</label>
          <textarea
            id="m-desc"
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="m-video">Video URL *</label>
          <input
            id="m-video"
            type="url"
            required
            placeholder="https://…/movie.mp4"
            value={form.videoUrl}
            onChange={(e) => setField("videoUrl", e.target.value)}
          />
          <span className="field-hint">
            Upload an .mp4 from your device, or paste a link. Pixeldrain share links also work.
          </span>
          <UploadButton
            kind="video"
            accept="video/mp4,video/webm,video/*"
            label="Upload video"
            onDone={(url) => {
              setField("videoUrl", url);
              if (!form.downloadUrl.trim()) setField("downloadUrl", url);
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="m-download">Download URL</label>
          <input
            id="m-download"
            type="url"
            placeholder="https://…/movie.mp4"
            value={form.downloadUrl}
            onChange={(e) => setField("downloadUrl", e.target.value)}
          />
          <span className="field-hint">
            Filled from the video upload when empty. Leave empty to disable the download button.
          </span>
        </div>

        <div className="field">
          <label htmlFor="m-poster">Poster URL</label>
          <input
            id="m-poster"
            type="url"
            placeholder="https://…/poster.jpg"
            value={form.poster}
            onChange={(e) => setField("poster", e.target.value)}
          />
          <span className="field-hint">Portrait image (2:3 works best). Upload or paste a link.</span>
          <UploadButton
            kind="poster"
            accept="image/*"
            label="Upload poster"
            onDone={(url) => setField("poster", url)}
          />
        </div>

        <div className="field">
          <label htmlFor="m-backdrop">Backdrop URL</label>
          <input
            id="m-backdrop"
            type="url"
            placeholder="https://…/backdrop.jpg"
            value={form.backdrop}
            onChange={(e) => setField("backdrop", e.target.value)}
          />
          <span className="field-hint">Optional wide image for the hero and player. Falls back to the poster.</span>
          <UploadButton
            kind="backdrop"
            accept="image/*"
            label="Upload backdrop"
            onDone={(url) => setField("backdrop", url)}
          />
        </div>

        <div className="field">
          <label htmlFor="m-year">Year</label>
          <input
            id="m-year"
            placeholder="2025"
            value={form.year}
            onChange={(e) => setField("year", e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="m-duration">Duration</label>
          <input
            id="m-duration"
            placeholder="2h 10m"
            value={form.duration}
            onChange={(e) => setField("duration", e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="m-genres">Genres</label>
          <input
            id="m-genres"
            placeholder="Action, Thriller"
            value={form.genres}
            onChange={(e) => setField("genres", e.target.value)}
          />
          <span className="field-hint">Separate genres with commas.</span>
        </div>

        <div className="field">
          <label htmlFor="m-rating">Rating (0–10)</label>
          <input
            id="m-rating"
            type="number"
            min={0}
            max={10}
            step={0.1}
            placeholder="8.4"
            value={form.rating}
            onChange={(e) => setField("rating", e.target.value)}
          />
        </div>

        <div className="field field-check">
          <input
            id="m-featured"
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setField("featured", e.target.checked)}
          />
          <label htmlFor="m-featured">Featured (show in the home hero)</label>
        </div>

        <div className="admin-actions field-full">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : editingId ? "Update Movie" : "Add Movie"}
          </button>
          {editingId ? (
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          ) : null}
          {message ? (
            <span className={`admin-msg ${message.ok ? "ok" : "err"}`}>{message.text}</span>
          ) : null}
        </div>
      </form>
    </div>
  );
}
