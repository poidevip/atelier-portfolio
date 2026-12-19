import type { Education } from "../types/education";

export const education: Education[] = [
    {
        id: "ensimag",

        institution: "Grenoble INP - Ensimag",

        degree: "Engineering degree, with high honours",

        subject: "Computer Science & Applied Mathematics",

        dates: "09/2023 - 10/2026",

        logo: "/images/logos/logo_ensimag.svg",

        website: "https://ensimag.grenoble-inp.fr"
    },

    {
        id: "tum",

        institution: "Technical University of Munich",

        degree: "Exchange semester",

        subject: "Image Synthesis & Deep Learning",

        dates: "10/2025 - 03/2026",

        logo: "/images/logos/logo_tum.svg",

        website: "https://www.tum.de"
    },

    {
        id: "champollion",

        institution: "Lycée Champollion, Grenoble",

        degree: "CPGE MPSI / MP",

        subject: "Mathematics, Physics & Computer Science",

        dates: "09/2020 - 06/2023",

        logo: "/images/logos/logo_champollion.jpeg",

        website: "https://lycee-champollion.fr"
    }
];
