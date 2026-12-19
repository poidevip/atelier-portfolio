import type { Experience } from "../types/experience";

export const experience: Experience[] = [
    {
        id: "dassault-systemes",

        company: "Dassault Systèmes",

        role: "AR / 3D Software Engineer Intern",

        location: "Vélizy-Villacoublay, France",

        dates: "03/2026 — 09/2026",

        logo: "/images/logos/logo_ds.svg",

        website: "https://www.3ds.com",

        description: [
            "Developed a haptic feedback prototype for an augmented reality application in cardiac surgery using TypeScript, three.js, WebXR and OpenCV.",
            "Conducted a state-of-the-art review and explored technical solutions, particularly in the field of neural networks.",
            "Designed the software architecture, developed tests, and produced technical documentation.",
            "Partly under NDA. Feel free to get in touch for more information."
        ]
    },

    {
        id: "lexip",

        company: "Lexip (ex-Pixminds)",

        role: "AI Engineer Intern",

        location: "Barberaz, France",

        dates: "05/2025 — 08/2025",

        logo: "/images/logos/logo_lexip.png",

        website: "https://lexip.co",

        description: [
            "Developed a product content generation pipeline combining 2D image generation and 3D model generation from those images.",
            "Fine-tuned Stable Diffusion XL 1.0 using LoRA by developing a custom training tool.",
            "Integrated Hunyuan3D-2 for image-to-3D model generation, implementing input preprocessing and background removal to improve geometric reconstruction.",
            "Developed a Python application using Gradio and integrated models through the Hugging Face ecosystem."
        ]
    }
];
