export interface Project {
    id: string;
    title: string;
    subtitle: string;
    description: string;

    category: string;
    year: string;

    technologies: string[];
    github: string;

    image: string;
    featured: boolean;
}
