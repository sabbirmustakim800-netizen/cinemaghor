import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";
import { getFirebaseApp } from "./firebase";

export type UploadKind = "video" | "poster" | "backdrop";

const FOLDERS: Record<UploadKind, string> = {
  video: "videos",
  poster: "posters",
  backdrop: "backdrops",
};

function safeName(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]+/g, "-");
  return cleaned.slice(-80) || "file";
}

/**
 * Uploads a file to Firebase Storage and returns its public download URL.
 * Large files use a resumable upload, so progress can be shown.
 */
export function uploadToFirebase(
  file: File,
  kind: UploadKind,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const storage = getStorage(getFirebaseApp());
  const path = `${FOLDERS[kind]}/${Date.now()}-${safeName(file.name)}`;
  const task = uploadBytesResumable(ref(storage, path), file, {
    contentType: file.type || undefined,
  });

  return new Promise((resolve, reject) => {
    task.on(
      "state_changed",
      (snap) => {
        if (snap.totalBytes > 0) {
          onProgress?.(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      () => {
        getDownloadURL(task.snapshot.ref).then(resolve).catch(reject);
      },
    );
  });
}
