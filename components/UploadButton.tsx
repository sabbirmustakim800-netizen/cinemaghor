"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { uploadToFirebase, type UploadKind } from "@/lib/storage";

const MAX_MB = 2048;

type Props = {
  kind: UploadKind;
  accept: string;
  onDone: (url: string) => void;
  label?: string;
};

function uploadErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  switch (code) {
    case "storage/unauthorized":
      return "Firebase refused the upload. Publish the Storage rules to allow signed-in users.";
    case "storage/quota-exceeded":
      return "Firebase Storage is full or your plan does not allow more uploads. Check your Firebase plan.";
    case "storage/unauthenticated":
      return "Sign in again, then upload.";
    case "storage/retry-limit-exceeded":
      return "Upload timed out. Check your internet connection and try again.";
    case "storage/canceled":
      return "Upload cancelled.";
    case "storage/invalid-checksum":
    case "storage/server-file-wrong-size":
      return "Upload failed. Try again.";
    case "storage/unknown": {
      const status = (err as { serverResponse?: string })?.serverResponse || "";
      if (status.includes("404") || status.includes("not found")) {
        return "Firebase Storage is not set up yet. Open Firebase Console, go to Storage, and click Get started.";
      }
      return "Upload failed. Check your Firebase Storage settings and try again.";
    }
    default:
      return "Upload failed. Check your internet connection and try again.";
  }
}

export default function UploadButton({ kind, accept, onDone, label = "Upload from device" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File is too large. Maximum ${MAX_MB} MB.`);
      return;
    }
    setBusy(true);
    setPct(0);
    try {
      const url = await uploadToFirebase(file, kind, setPct);
      onDone(url);
    } catch (err) {
      setError(uploadErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="upload-row">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={onFile}
        style={{ display: "none" }}
      />
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => {
          setError(null);
          inputRef.current?.click();
        }}
        disabled={busy}
      >
        {busy ? `Uploading… ${pct}%` : label}
      </button>
      {busy ? (
        <span className="upload-pct">
          <span style={{ width: `${pct}%` }} />
        </span>
      ) : null}
      {error ? <span className="admin-msg err">{error}</span> : null}
    </div>
  );
}
