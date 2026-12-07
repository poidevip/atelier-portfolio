import { projects } from "../data/projects";

export function renderProjects(): string {
    return projects
        .filter(project => project.featured)
        .map(project => `
      <article class="project-row">
        <div class="project-visual project-visual--${project.visual}">

          ${project.image ? `
            <img
              class="project-image"
              src="${project.image}"
              alt="${project.title} project visualization"
              loading="lazy"
            />
          ` : `
            <div class="visual-mark">
              ${project.visual === "mesh" ? "△" : "◈"}
            </div>
          `}

          <span class="visual-index">${project.number}</span>

          <span class="visual-label">
            ${project.category}
          </span>

        </div>

        <div class="project-content">
          <div class="project-meta">
            <span>${project.category}</span>
            <span>${project.year}</span>
          </div>

          <h3>${project.title}</h3>

          <p class="project-subtitle">
            ${project.subtitle}
          </p>

          <p class="project-description">
            ${project.description}
          </p>

          <div class="project-tags">
            ${project.technologies.map(
            tech => `<span>${tech}</span>`
        ).join("")}
          </div>

          <a
            class="text-link"
            href="${project.github}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore repository <span>↗</span>
          </a>
        </div>
      </article>
    `)
        .join("");
}
