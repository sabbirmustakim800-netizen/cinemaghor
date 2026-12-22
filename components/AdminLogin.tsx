"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type Props = {
  onLogin: (email: string, password: string) => Promise<void>;
  busy: boolean;
  error: string | null;
};

export default function AdminLogin({ onLogin, busy, error }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onLogin(email.trim(), password);
  };

  return (
    <div className="container admin-page">
      <div className="admin-card admin-narrow">
        <h1>Admin Sign In</h1>
        <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 0 }}>
          Sign in with the admin account you created in Firebase Authentication.
        </p>
        <form onSubmit={submit} className="admin-form" style={{ gridTemplateColumns: "1fr" }}>
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error ? <p className="admin-msg err">{error}</p> : null}
          <div className="admin-actions" style={{ marginTop: 4 }}>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? "Signing in…" : "Sign In"}
            </button>
            <Link href="/" className="btn btn-ghost">
              ← Back to Home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
