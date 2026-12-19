export interface Project {
  title: string;
  subtitle: string;
  description: string;
  year: string;
  technologies: string[];
  image?: string;
  link: string;
}

export interface Experience {
  company: string;
  position: string;
  location: string;
  dates: string;
  description: string[];
  logo?: string;
  link?: string;
}

export interface Education {
  institution: string;
  degree: string;
  specialization: string;
  location?: string;
  dates: string;
  logo?: string;
  link?: string;
}