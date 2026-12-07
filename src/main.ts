import "./style.css";

import { profile } from "./data/profile";
import { renderProjects } from "./components/project-list";

import { HeroScene } from "./scenes/hero-scene";
import { MeshDemo } from "./scenes/mesh-demo";

import { AmbientScene } from "./scenes/ambient-scene";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Application root not found");
}

const ambientCanvas = document.createElement("canvas");

ambientCanvas.id = "ambient-canvas";

ambientCanvas.setAttribute("aria-hidden", "true");

document.body.prepend(ambientCanvas);

const ambient = new AmbientScene(ambientCanvas);

app.innerHTML = `
  <header class="navigation">
    <a class="brand" href="#">${profile.initials || "PP"}.</a>

    <nav>
      <a href="#work">Work</a>
      <a href="#experiments">Experiments</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>

    <a class="nav-availability" href="#contact">
      <span></span> Available for opportunities
    </a>
  </header>

  <main>
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow">
          <span>PORTFOLIO / 2026</span>
          <span>01 — INTRODUCTION</span>
        </div>

        <h1>
          Exploring the
          <em>mathematics</em>
          of computation.
        </h1>

        <p class="hero-description">
          ${profile.introduction}
        </p>

        <div class="hero-links">
          <a class="primary-link" href="#work">
            Explore selected work <span>↘</span>
          </a>

          <a class="secondary-link"
             href="${profile.github}"
             target="_blank"
             rel="noopener noreferrer">
            GitHub ↗
          </a>
        </div>
      </div>

      <div class="hero-art">
        <canvas id="hero-canvas"></canvas>

        <div class="art-caption">
          <span>FIG. 001</span>
          <span>PARAMETRIC SURFACE</span>
          <span>R³ → R³</span>
        </div>

        <div class="art-coordinate">
          u ∈ [0, 2π] &nbsp; v ∈ [0, 2π]
        </div>
      </div>

      <div class="hero-bottom">
        <span>COMPUTER SCIENCE / APPLIED MATHEMATICS</span>
        <span>SCROLL TO EXPLORE ↓</span>
      </div>
    </section>

    <section id="work" class="section work-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">02 — SELECTED WORK</span>
          <h2>Things I've built.</h2>
        </div>

        <span class="section-count">[ 02 PROJECTS ]</span>
      </div>

      <div class="project-list">
        ${renderProjects()}
      </div>
    </section>

    <section class="section demo-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">03 — INTERACTIVE STUDY</span>
          <h2>Geometry in motion.</h2>
        </div>
      </div>

      <div class="demo-layout">
        <div class="demo-visual">
          <canvas id="mesh-canvas"></canvas>

          <span class="demo-canvas-label">
            MESH_001 / LAPLACIAN RELAXATION
          </span>
        </div>

        <div class="demo-information">
          <span class="eyebrow">STEREON / EXPERIMENT 001</span>

          <h3>From irregularity to smoothness.</h3>

          <p>
            A small exploration of discrete geometry.
            Adjust the smoothing parameter and observe
            how a triangular surface evolves under
            repeated Laplacian averaging.
          </p>

          <div class="control-group">
            <div class="control-label">
              <label for="smoothing-slider">
                Smoothing strength
              </label>

              <span id="smoothing-value">0%</span>
            </div>

            <input
              id="smoothing-slider"
              type="range"
              min="0"
              max="100"
              value="0"
            />

            <div class="range-labels">
              <span>Original</span>
              <span>Smoothed</span>
            </div>
          </div>

          <a
            class="text-link"
            href="https://github.com/poidevip/stereon"
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore Stereon ↗
          </a>
        </div>
      </div>
    </section>

    <section id="experiments" class="section experiments-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">04 — EXPERIMENTS</span>
          <h2>Ideas in progress.</h2>
        </div>
        <span class="section-count">[ CONTINUOUSLY EVOLVING ]</span>
      </div>

      <div class="experiment-grid">
        <article class="experiment">
          <span>EXP. 001</span>
          <h3>Parametric geometry</h3>
          <p>Surfaces, topology and geometric transformations.</p>
          <span class="experiment-symbol">∿</span>
        </article>

        <article class="experiment">
          <span>EXP. 002</span>
          <h3>Dynamical systems</h3>
          <p>Particles, vector fields and chaotic motion.</p>
          <span class="experiment-symbol">↗</span>
        </article>

        <article class="experiment">
          <span>EXP. 003</span>
          <h3>Optimization</h3>
          <p>Loss landscapes, gradients and numerical methods.</p>
          <span class="experiment-symbol">∇</span>
        </article>
      </div>
    </section>

    <section id="about" class="section about-section">
      <span class="eyebrow">05 — A LITTLE ABOUT ME</span>

      <div class="about-layout">
        <h2>
          A background in
          mathematics.
          A curiosity for
          <em>computation.</em>
        </h2>

        <div class="about-copy">
          <p>${profile.about}</p>

          <p>
            I enjoy understanding how things work,
            from the mathematical foundations of
            geometry to the implementation of
            graphics and computational systems.
          </p>

          <div class="about-details">
            <div>
              <span>EDUCATION</span>
              <strong>Engineering degree</strong>
              <small>Computer Science & Applied Mathematics</small>
            </div>

            <div>
              <span>INTERESTS</span>
              <strong>Geometry / Graphics / ML</strong>
            </div>

            <div>
              <span>LOCATION</span>
              <strong>${profile.location}</strong>
            </div>
          </div>

          <a class="text-link" href="${profile.cv}">
            Download CV ↗
          </a>
        </div>
      </div>
    </section>

    <footer id="contact" class="footer">
      <span class="eyebrow">06 — GET IN TOUCH</span>

      <h2>
        Have an interesting
        <em>problem?</em>
      </h2>

      <a class="contact-link" href="mailto:${profile.email}">
        ${profile.email} ↗
      </a>

      <div class="footer-bottom">
        <span>© 2026 ${profile.name}</span>

        <div>
          <a href="${profile.github}" target="_blank"
             rel="noopener noreferrer">GitHub ↗</a>

          <a href="${profile.linkedin}"
             target="_blank"
             rel="noopener noreferrer">LinkedIn ↗</a>
        </div>

        <span>BUILT WITH THREE.JS</span>
      </div>
    </footer>
  </main>
`;

const heroCanvas =
  document.querySelector<HTMLCanvasElement>("#hero-canvas");

const meshCanvas =
  document.querySelector<HTMLCanvasElement>("#mesh-canvas");

const slider =
  document.querySelector<HTMLInputElement>("#smoothing-slider");

const hero = heroCanvas
  ? new HeroScene(heroCanvas)
  : undefined;

const meshDemo =
  meshCanvas && slider
    ? new MeshDemo(meshCanvas, slider)
    : undefined;

// Clean up when the page is unloaded.
window.addEventListener("pagehide", () => {
  hero?.dispose();
  meshDemo?.dispose();
});

window.addEventListener("pagehide", () => {
  ambient.dispose();
  hero?.dispose();
  meshDemo?.dispose();
});
