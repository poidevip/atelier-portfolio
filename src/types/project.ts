export type ProjectVisual =
  | "mesh"
  | "rendering"
  | "particles"
  | "neural";

export interface Project {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;

  category: string;
  year: string;

  technologies: string[];

  github: string;
  demo?: string;

  featured: boolean;
  visual: ProjectVisual;
  image?: string;
}
