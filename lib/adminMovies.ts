import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "./firebase";
import { toDirectMediaUrl } from "./media";

export type MovieInput = {
  title: string;
  description: string;
  poster: string;
  backdrop: string;
  videoUrl: string;
  downloadUrl: string;
  year: string;
  genres: string[];
  duration: string;
  rating: number;
  featured: boolean;
};

function cleanInput(input: MovieInput): MovieInput {
  return {
    ...input,
    poster: toDirectMediaUrl(input.poster),
    backdrop: toDirectMediaUrl(input.backdrop),
    videoUrl: toDirectMediaUrl(input.videoUrl),
    downloadUrl: toDirectMediaUrl(input.downloadUrl, "download"),
  };
}

export async function createMovie(input: MovieInput): Promise<string> {
  const ref = await addDoc(collection(getDb(), "movies"), {
    ...cleanInput(input),
    createdAt: Date.now(),
  });
  return ref.id;
}

export async function updateMovie(id: string, input: MovieInput): Promise<void> {
  await updateDoc(doc(getDb(), "movies", id), cleanInput(input));
}

export async function removeMovie(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "movies", id));
}
