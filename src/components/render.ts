import type { Project } from "../types/project";
import type { Experience } from "../types/experience";
import type { Education } from "../types/education";

export function renderProjects(items: Project[]): string {
    return items
        .filter(project => project.featured)
        .map((project, index) => `
            <article class="project" data-index="${index}">

                <a
                    class="project-image"
                    href="${project.github}"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View ${project.title} repository"
                >
                    <img
                        src="${project.image}"
                        alt="${project.title}"
                        loading="lazy"
                    />
                </a>

                <div class="project-info">

                    <div class="project-meta">
                        <span>${project.category}</span>
                        <span>${project.year}</span>
                    </div>

                    <h3>${project.title}</h3>

                    <h4>${project.subtitle}</h4>

                    <p>${project.description}</p>

                    <div class="project-tags">
                        ${project.technologies.map(tech =>
            `<span>${tech}</span>`
        ).join("")}
                    </div>

                    <a
                        class="project-link"
                        href="${project.github}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View repository ↗
                    </a>

                </div>

            </article>
        `)
        .join("");
}


export function renderExperience(items: Experience[]): string {
    return items.map(item => `
        <article class="experience-entry">

            <a
                class="entry-logo"
                href="${item.website}"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="${item.company} website"
            >
                <img src="${item.logo}" alt="${item.company}" />
            </a>

            <div class="entry-content">

                <div class="entry-meta">
                    <span>${item.company}</span>
                    <span>${item.dates}</span>
                </div>

                <h3>${item.role}</h3>

                <p class="entry-location">
                    ${item.location}
                </p>

                <ul>
                    ${item.description.map(description =>
        `<li>${description}</li>`
    ).join("")}
                </ul>

            </div>

        </article>
    `).join("");
}


export function renderEducation(items: Education[]): string {
    return items.map(item => `
        <article class="education-entry">

            <a
                class="entry-logo"
                href="${item.website}"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="${item.institution} website"
            >
                <img src="${item.logo}" alt="${item.institution}" />
            </a>

            <div class="entry-content">

                <div class="entry-meta">
                    <span>${item.institution}</span>
                    <span>${item.dates}</span>
                </div>

                <h3>${item.degree}</h3>

                <p class="entry-location">
                    ${item.subject}
                </p>

            </div>

        </article>
    `).join("");
}
