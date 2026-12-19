import "./style.css";

import { profile } from "./data/profile";
import { projects } from "./data/projects";
import { experience } from "./data/experience";
import { education } from "./data/education";

import {
    renderProjects,
    renderExperience,
    renderEducation
} from "./components/render";

import { AmbientScene } from "./scenes/ambient-scene";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
    throw new Error("Application root not found");
}

// CV paths. Keep these files in the public directory.
const cvEnglish = "/cv-en.pdf";
const cvFrench = "/cv-fr.pdf";

// Create the single shared Three.js canvas.
const backgroundCanvas = document.createElement("canvas");

backgroundCanvas.id = "ambient-canvas";
backgroundCanvas.setAttribute("aria-hidden", "true");

document.body.prepend(backgroundCanvas);

// Build the page.
app.innerHTML = `

    <header class="navigation">

        <a class="brand" href="#">
            Pierre Poidevin   -   Software Engineer 
        </a>

        <nav>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#education">Education</a>
            <a href="#contact">Contact</a>
        </nav>

    </header>


    <main>

        <section class="hero" data-scene="hero">

            <div class="hero-topline">
                <span>PARIS, FRANCE</span>
            </div>

            <div class="hero-title">

                <h1>
                    Pierre
                    Poidevin
                </h1>

                <div class="hero-side">
                    <p>
                        
                    </p>
                </div>

            </div>

            <div class="hero-bottom">

                <p>
                    ${profile.introduction}
                </p>

                <div class="hero-actions">

                    <a class="hero-button hero-button-primary" href="#projects">
                        Explore my work <span>↘</span>
                    </a>

                    <a
                        class="hero-button hero-button-secondary"
                        href="${profile.github}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GitHub ↗
                    </a>

                    <a class="hero-button hero-button-secondary" href="${cvEnglish}" download>
                        CV (English) ↓
                    </a>

                    <a class="hero-button hero-button-secondary" href="${cvFrench}" download>
                        CV (French) ↓
                    </a>

                </div>

            </div>

        </section>


        <section
            id="projects"
            class="projects-section"
            data-scene="projects"
        >

            <div class="section-heading">
                <span>Some of the things I've built over time, as a way to learn.</span>
                <h2>Projects<span>.</span></h2>
            </div>

            <div class="project-list">
                ${renderProjects(projects)}
            </div>

        </section>


        <section
            id="experience"
            class="experience-section"
            data-scene="experience"
        >

            <div class="section-heading">
                <span>Where I've worked these past years.</span>
                <h2>Experience<span>.</span></h2>
            </div>

            <div class="experience-list">
                ${renderExperience(experience)}
            </div>

        </section>


        <section
            id="education"
            class="education-section"
            data-scene="education"
        >

            <div class="section-heading">
                <span>Where I've studied before.</span>
                <h2>Education<span>.</span></h2>
            </div>

            <div class="education-list">
                ${renderEducation(education)}
            </div>

        </section>


        <section
            id="contact"
            class="contact-section"
            data-scene="contact"
        >

            <span class="contact-label">Get in touch !</span>

            <h2>
                Feel free to reach <span>!</span>
            </h2>

            <a
                class="contact-email"
                href="mailto:${profile.email}"
            >
                ${profile.email} ↗
            </a>

            <div class="contact-bottom">

                <div class="contact-socials">

                    <a
                        href="${profile.github}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GITHUB ↗
                    </a>

                    <a
                        href="${profile.linkedin}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        LINKEDIN ↗
                    </a>

                </div>

                <div class="cv-links">

                    <a href="${cvEnglish}" download>
                        ENGLISH CV ↓
                    </a>

                    <a href="${cvFrench}" download>
                        FRENCH CV ↓
                    </a>

                </div>

            </div>

        </section>

    </main>

    <section class="logo-disclaimer">
        <p>
            All company, institution and organization names, logos and trademarks displayed on this website are the property of their respective owners. Their use is for identification and informational purposes only and does not imply any affiliation, sponsorship, partnership, approval or endorsement.
        </p>
    </section>


    <footer>
        <span>
            © ${new Date().getFullYear()} ${profile.name}
        </span>

        <span>
            Built with TypeScript and Three.js
        </span>
    </footer>

`;

// Initialize Three.js only after the sections exist.
const ambient = new AmbientScene(backgroundCanvas);

// Cleanup.
window.addEventListener(
    "pagehide",
    () => ambient.dispose(),
    { once: true }
);
