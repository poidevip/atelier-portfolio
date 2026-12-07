import type { Project } from "../types/project";

export const projects: Project[] = [
    {
        id: "stereon",
        number: "01",
        title: "Stereon",
        subtitle: "A toolkit for triangular mesh processing",

        description:
            "A C++20 geometry-processing toolkit focused on " +
            "mesh topology, validation and numerical smoothing. " +
            "Includes Laplacian, Taubin and cotangent smoothing, " +
            "CSR adjacency structures and performance comparisons. " +
            "Model on display: Stanford Bunny.",

        category: "COMPUTATIONAL GEOMETRY",
        year: "2026",

        technologies: [
            "C++20",
            "GLM",
            "OpenMP",
            "CMake"
        ],

        github: "https://github.com/poidevip/stereon",

        featured: true,
        visual: "mesh",
        image: "/images/smoothing.png"
    },

    {
        id: "inspecta",
        number: "02",
        title: "Inspecta",
        subtitle: "A real-time Vulkan model viewer",

        description:
            "A C++ OBJ model viewer built using Vulkan. " +
            "Features textured materials, lighting, depth buffering, " +
            "multisampling and interactive camera controls with mouse and keyboard." +
            " Model on display: 'Viking Room' by nigelgoh.",

        category: "COMPUTER GRAPHICS",
        year: "2026",

        technologies: [
            "C++20",
            "Vulkan",
            "GLM",
            "GLFW"
        ],

        github: "https://github.com/poidevip/inspecta",

        featured: true,
        visual: "rendering",
        image: "/images/inspecta.png"
    },

    {
        id: "mandelbulb",
        number: "03",
        title: "The Mandelbulb Fractal",
        subtitle: "A GLSL Ray-Marching rendered version",

        description:
            "A GLSL implementation of the ray marching algorithm. " +
            "Using the Mandelbulb as a demo. " +
            "I used this project as the backbone of my portfolio. " +
            "Play around at: <a href='https://www.shadertoy.com/view/WXBGWd'> https://www.shadertoy.com/view/WXBGWd </a>.",

        category: "COMPUTER GRAPHICS",
        year: "2025",

        technologies: [
            "GLSL"
        ],

        github: "https://www.shadertoy.com/view/WXBGWd",

        featured: true,
        visual: "rendering",
        image: "/images/mandelbulb.png"
    }
];
