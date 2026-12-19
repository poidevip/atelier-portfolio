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


// Three.js background
const backgroundCanvas = document.createElement("canvas");

backgroundCanvas.id = "ambient-canvas";
backgroundCanvas.setAttribute("aria-hidden", "true");

document.body.prepend(backgroundCanvas);

const ambient = new AmbientScene(backgroundCanvas);


// Main content
app.innerHTML = `

    <header class="navigation">

        <a class="brand" href="#">
            PP<span>®</span>
        </a>

        <nav>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#education">Education</a>
            <a href="#contact">Contact</a>
        </nav>

        <span class="nav-location">
            PARIS / FRANCE
        </span>

    </header>


    <main>

        <!-- HERO -->

        <section class="hero">

            <div class="hero-topline">
                <span>COMPUTER SCIENCE</span>
                <span>APPLIED MATHEMATICS</span>
                <span>PORTFOLIO — 2026</span>
            </div>

            <div class="hero-title">

                <h1>
                    PIERRE
                    <span>POIDEVIN</span>
                </h1>

                <div class="hero-side">
                    <span class="hero-symbol">✳</span>

                    <p>
                        Software engineer.
                        Interested in geometry,
                        graphics and computation.
                    </p>
                </div>

            </div>

            <div class="hero-bottom">

                <p>
                    ${profile.introduction}
                </p>

                <a href="#projects">
                    EXPLORE THE WORK <span>↘</span>
                </a>

            </div>

        </section>


        <!-- PROJECTS -->

        <section id="projects" class="projects-section">

            <div class="section-heading">
                <span>SELECTED WORK</span>
                <h2>PROJECTS<span>:</span></h2>
            </div>

            <div class="project-list">
                ${renderProjects(projects)}
            </div>

        </section>


        <!-- EXPERIENCE -->

        <section id="experience" class="experience-section">

            <div class="section-heading">
                <span>THINGS I'VE DONE</span>
                <h2>WORK<span>:</span></h2>
            </div>

            <div class="experience-list">
                ${renderExperience(experience)}
            </div>

        </section>


        <!-- EDUCATION -->

        <section id="education" class="education-section">

            <div class="section-heading">
                <span>WHERE I LEARNED</span>
                <h2>STUDIES<span>:</span></h2>
            </div>

            <div class="education-list">
                ${renderEducation(education)}
            </div>

        </section>


        <!-- CONTACT -->

        <section id="contact" class="contact-section">

            <span class="contact-label">
                HAVE SOMETHING INTERESTING IN MIND?
            </span>

            <h2>
                LET'S<br>
                TALK<span>!</span>
            </h2>

            <a
                class="contact-email"
                href="mailto:${profile.email}"
            >
                ${profile.email} ↗
            </a>

            <div class="contact-bottom">

                <div class="contact-socials">

                    <a href="${profile.github}"
                       target="_blank"
                       rel="noopener noreferrer">
                        GITHUB ↗
                    </a>

                    <a href="${profile.linkedin}"
                       target="_blank"
                       rel="noopener noreferrer">
                        LINKEDIN ↗
                    </a>

                </div>

                <div class="cv-links">

                    <a href="${profile.cvEn}" download>
                        CV — ENGLISH ↓
                    </a>

                    <a href="${profile.cvFr}" download>
                        CV — FRANÇAIS ↓
                    </a>

                </div>

            </div>

        </section>

    </main>


    <footer>

        <span>© ${new Date().getFullYear()} ${profile.name}</span>

        <span>BUILT WITH TYPESCRIPT & THREE.JS</span>

        <a href="#">
            BACK TO TOP ↑
        </a>

    </footer>

`;


// Cleanup
window.addEventListener("pagehide", () => {
  ambient.dispose();
});
