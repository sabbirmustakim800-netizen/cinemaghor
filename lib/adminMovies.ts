import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "./firebase";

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

export async function createMovie(input: MovieInput): Promise<string> {
  const ref = await addDoc(collection(getDb(), "movies"), {
    ...input,
    createdAt: Date.now(),
  });
  return ref.id;
}

export async function updateMovie(id: string, input: MovieInput): Promise<void> {
  await updateDoc(doc(getDb(), "movies", id), { ...input });
}

export async function removeMovie(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "movies", id));
}
