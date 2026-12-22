export type Movie = {
  id: string;
  title: string;
  description: string;
  poster: string;
  backdrop: string;
  videoUrl: string;
  downloadUrl: string;
  year: string;
  genres: string[];
  duration: string;
  rating?: number;
  featured: boolean;
  createdAt: number;
};
