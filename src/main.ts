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

const isMobile = window.matchMedia("(max-width: 768px)");

let ambient: AmbientScene | undefined;

if (isMobile.matches) {
  const mobileBackground = document.createElement("div");

  mobileBackground.id = "mobile-ambient";
  mobileBackground.setAttribute("aria-hidden", "true");

  document.body.prepend(mobileBackground);
} else {
  const ambientCanvas = document.createElement("canvas");

  ambientCanvas.id = "ambient-canvas";
  ambientCanvas.setAttribute("aria-hidden", "true");

  document.body.prepend(ambientCanvas);

  ambient = new AmbientScene(ambientCanvas);
}

app.innerHTML = `
  <div class="desktop-announcement">
    <span class="announcement-icon">↗</span>
    <span class="announcement-label">
      BEST EXPERIENCED ON DESKTOP
    </span>
    <span class="announcement-separator">—</span>
    <span class="announcement-message">
      Enjoy the full visual experience on a larger screen, including the Mandelbulb fractal on display.
    </span>
  </div>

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
          Hello, I'm
          <br>
          <em>Pierre</em>.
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
        <span class="section-count">[ CONTINUOUSLY LEARNING ]</span>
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
          <h3>Modern Web 3D Rendering</h3>
          <p>WebGPU and WGSL</p>
          <span class="experiment-symbol">↗</span>
        </article>

        <article class="experiment">
          <span>EXP. 003</span>
          <h3>Neural Shading</h3>
          <p>Trainable models directly into the graphics pipeline to improve quality and performance..</p>
          <span class="experiment-symbol">∇</span>
        </article>
      </div>
    </section>

    <section id="about" class="section about-section">
      <span class="eyebrow">05 — A LITTLE ABOUT ME</span>

      <div class="about-layout">
        <h2>
          A background in both
          <em> mathematics </em>
          and
          <em>computation</em>.
        </h2>

        <div class="about-copy">
          <p>${profile.about}</p>

          <p>
            I enjoy understanding how things work,
            from the mathematical foundations of
            a problem to its robust implementation in
            code.
          </p>

          <!-- PROFESSIONAL EXPERIENCE -->

          
          <div class="experience-block">

            <div class="experience-heading">
              <span class="eyebrow">PROFESSIONAL EXPERIENCE</span>
              <span class="section-count">[ 02 EXPERIENCES ]</span>
            </div>

            <article class="experience-entry">

              <a class="experience-logo"
                href="https://www.3ds.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Dassault Systèmes website">
                <img src="images/logos/logo_ds.svg" alt="Dassault Systèmes logo" />
              </a>

              <div class="experience-content">
                <div class="experience-top">
                  <span class="experience-company">DASSAULT SYSTEMES</span>
                  <span class="experience-dates">03/2026 - 09/2026</span>
                </div>

                <h3>AR/3D Software Engineer Intern</h3>

                <span class="experience-location">
                  Vélizy-Villacoublay, France
                </span>

                <p>
                  <ul>
                    <li>Developed a haptic feedback prototype for an augmented reality application in cardiac surgery using TypeScript, three.js, WebXR and OpenCV.</li>
                    <li>Conducted a state-of-the-art review and explored technical solutions, particularly in the field of neural networks.</li>
                    <li>Designed the software architecture, developed tests, and produced technical documentation.</li>
                    <li>Partly under NDA, feel free to reach for more infos </li>
                  </ul>
                </p>
              </div>

            </article>

            <article class="experience-entry">

              <a class="experience-logo"
                href="https://lexip.co"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Lexip website">
                <img src="images/logos/logo_lexip.png" alt="Lexip logo" />
              </a>

              <div class="experience-content">
                <div class="experience-top">
                  <span class="experience-company">LEXIP (EX-PIXMINDS)</span>
                  <span class="experience-dates">05/2025 - 08/2025</span>
                </div>

                <h3>AI Engineer Intern</h3>

                <span class="experience-location">
                  Barberaz, France
                </span>

                <p>
                  <ul>
                    <li>Developed a product content generation pipeline combining 2D image generation and 3D model generation from those images.</li>
                    <li>Fine-tuned Stable Diffusion XL 1.0 using LoRA by developing a custom training tool.</li>
                    <li>Integrated Hunyuan3D-2 for image-to-3D model generation, implementing input preprocessing and background removal to improve geometric reconstruction.</li>
                    <li>Developed a Python application using Gradio and integrated models through the Hugging Face ecosystem.</li>
                  </ul>
                </p>
              </div>

            </article>

          </div>


          <!-- EDUCATION -->

          
          <div class="education-block">

            <div class="about-subsection-heading">
              <span class="eyebrow">EDUCATION</span>
              <span class="section-count">[ 03 QUALIFICATIONS ]</span>
            </div>

            <!-- EDUCATION 1 -->
            <article class="education-entry">

              <a class="education-logo"
                href="https://ensimag.grenoble-inp.fr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Ensimag website">
                <img src="images/logos/logo_ensimag.svg" alt="Ensimag logo" />
              </a>

              <div class="education-content">
                <span class="education-institution">
                  GRENOBLE INP - ENSIMAG
                </span>

                <h3>Engineering degree (With High Honours)</h3>

                <p>Computer Science & Applied Mathematics</p>

                <span class="education-dates">
                   09/2023 - 10/2026 
                </span>
              </div>

            </article>

            <!-- EDUCATION 2 -->
            <article class="education-entry">

              <a class="education-logo"
                href="https://www.tum.de"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Technical University of Munich website">
                <img src="images/logos/logo_tum.svg" alt="TUM logo" />
              </a>

              <div class="education-content">
                <span class="education-institution">
                  Technische Universität München
                </span>

                <h3>Exchange Semester</h3>

                <p>Image Synthesis & Deep Learning</p>

                <span class="education-dates">
                  10/2025 - 03/2026
                </span>
              </div>

            </article>

            <!-- EDUCATION 3 -->
            <article class="education-entry">

              <a class="education-logo"
                href="https://lycee-champollion.fr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Lycée Champollion website">
                <img src="images/logos/logo_champollion.jpeg" alt="Lycée Champollion logo" />
              </a>

              <div class="education-content">
                <span class="education-institution">
                  LYCEE CHAMPOLLION, GRENOBLE
                </span>

                <h3>CPGE MPSI/MP</h3>

                <p>Math, Physics & Computer Science <br> (Also Baccalauréat S-SI with highest honours before that)</p>

                <span class="education-dates">
                  09/2020 -  06/2023
                </span>
              </div>

            </article>

          </div>


          <!-- OTHER DETAILS -->

          <div class="about-details">

            <div class="about-detail">
              <span class="detail-label">HOBBIES/INTERESTS</span>
              <div>
                <strong>Graphic Design</strong>
                <small>
                  See my graphic design portfolio here: <a href="https://www.behance.net/Sednion"> https://www.behance.net/Sednion </a>.
                </small>
              </div>
            </div>

            <div class="about-detail">
              <span class="detail-label">LOCATION</span>
              <div>
                <strong>${profile.location}</strong>
                <small>
                  Open to opportunities and new collaborations
                </small>
              </div>
            </div>

          </div>

          <div class="cv-downloads">

            <a
              class="text-link"
              href="/cv-en.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download
            >
              CV — English <span>↗</span>
            </a>

            <a
              class="text-link"
              href="/cv-fr.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download
            >
              CV — Français <span>↗</span>
            </a>

          </div>
        </div>
      </div>
    </section>

    <footer id="contact" class="footer">
      <span class="eyebrow">06 — GET IN TOUCH</span>

      <h2>
        Have an interesting
        <em>problem</em> ?
        Feel free to reach.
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

        <span>BUILT WITH TYPESCRIPT AND THREE.JS</span>
      </div>

      <p class="legal-disclaimer">
        All company, institution and organization names, logos and trademarks
        displayed on this website are the property of their respective owners.
        Their use is for identification and informational purposes only and
        does not imply any affiliation, sponsorship, partnership, approval
        or endorsement.
      </p>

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
  ambient?.dispose();
  hero?.dispose();
  meshDemo?.dispose();
});