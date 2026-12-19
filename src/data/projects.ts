import type { Project } from "../types/project";

export const projects: Project[] = [
    {
        id: "stereon",

        title: "Stereon",
        subtitle: "A toolkit for triangular mesh processing",

        description:
            "A C++20 geometry-processing toolkit focused on mesh topology, validation and numerical smoothing. Includes Laplacian, Taubin and cotangent smoothing, CSR adjacency structures and performance comparisons. Model on display: Stanford Bunny.",

        category: "COMPUTATIONAL GEOMETRY",
        year: "2026",

        technologies: [
            "C++20",
            "GLM",
            "OpenMP",
            "CMake"
        ],

        github: "https://github.com/poidevip/stereon",

        image: "/images/smoothing.png",
        featured: true
    },

    {
        id: "inspecta",

        title: "Inspecta",
        subtitle: "A real-time Vulkan model viewer",

        description:
            "A C++ OBJ model viewer built using Vulkan. Features textured materials, lighting, depth buffering, multisampling and interactive camera controls with mouse and keyboard. Model on display: Viking Room by nigelgoh.",

        category: "COMPUTER GRAPHICS",
        year: "2026",

        technologies: [
            "C++20",
            "Vulkan",
            "GLM",
            "GLFW"
        ],

        github: "https://github.com/poidevip/inspecta",

        image: "/images/inspecta.png",
        featured: true
    },

    {
        id: "mandelbulb",

        title: "Mandelbulb",
        subtitle: "A GLSL ray-marching experiment",

        description:
            "A GLSL implementation of the ray-marching algorithm, using the Mandelbulb fractal as a demonstration. This project also served as the foundation for my original portfolio.",

        category: "COMPUTER GRAPHICS",
        year: "2025",

        technologies: [
            "GLSL"
        ],

        github: "https://www.shadertoy.com/view/WXBGWd",

        image: "/images/mandelbulb.png",
        featured: true
    }
];
