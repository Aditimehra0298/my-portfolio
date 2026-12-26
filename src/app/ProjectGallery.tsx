"use client";

import { useMemo, useState } from "react";

type Project = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  visibility: string;
  archived: boolean;
  fork: boolean;
  updatedAt: string;
};

export default function ProjectGallery({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");

  const languageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      const language = project.language || "Unspecified";
      counts.set(language, (counts.get(language) ?? 0) + 1);
    }

    return [...counts.entries()].sort(
      ([languageA, countA], [languageB, countB]) =>
        countB - countA || languageA.localeCompare(languageB),
    );
  }, [projects]);

  const totalStars = projects.reduce((total, project) => total + project.stars, 0);
  const languageTotal = languageCounts.filter(([language]) => language !== "Unspecified").length;

  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return projects;

    return projects.filter((project) =>
      [project.name, project.description, project.language, ...project.topics]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(needle)),
    );
  }, [projects, query]);

  return (
    <>
      <div className="toolbar">
        <label>
          <span>Search projects</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, language, or technology"
          />
        </label>
        <p>
          <span className="project-count">{String(filteredProjects.length).padStart(2, "0")}</span>
          <span>{filteredProjects.length === 1 ? " project" : " projects"}</span>
        </p>
      </div>

      <section className="project-visuals" aria-label="Project portfolio overview">
        <div className="overview-metrics">
          <p className="chart-eyebrow">THE COLLECTION</p>
          <p className="overview-caption">A little snapshot of what I&apos;ve been building.</p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric-value">{projects.length}</span>
              <span className="metric-label">Repositories</span>
            </div>
            <div className="metric">
              <span className="metric-value">{languageTotal}</span>
              <span className="metric-label">Languages</span>
            </div>
            <div className="metric">
              <span className="metric-value">{totalStars}</span>
              <span className="metric-label">GitHub stars</span>
            </div>
          </div>
        </div>

        <div
          className="language-chart"
          role="img"
          aria-label={`Language distribution across ${projects.length} repositories`}
        >
          <div className="chart-heading">
            <h3>Language mix</h3>
            <span>{projects.length} repos</span>
          </div>
          <div className="language-bars" aria-hidden="true">
            {languageCounts.map(([language, count], index) => (
              <div className="language-row" key={language}>
                <div className="language-row-label">
                  <span>{language}</span>
                  <span>{count}</span>
                </div>
                <div className="language-bar-track">
                  <span
                    className="language-bar-fill"
                    style={{
                      width: `${projects.length ? (count / projects.length) * 100 : 0}%`,
                      animationDelay: `${index * 70}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          {projects.length === 0 && <p className="chart-empty">Project data will appear here.</p>}
        </div>
      </section>

      <div className="project-grid">
        {filteredProjects.map((project, index) => (
          <article
            className="project-card"
            key={project.name}
            style={{ animationDelay: `${Math.min(index, 10) * 65}ms` }}
          >
            <div className="card-topline">
              <span className="status"><span />{project.visibility}{project.archived ? " / archived" : ""}</span>
              {project.language && <span className="language">{project.language}</span>}
            </div>
            <h2>{project.name}</h2>
            <p className="description">
              {project.description || "No description provided."}
            </p>
            {project.topics.length > 0 && (
              <div className="topics" aria-label="Technologies">
                {project.topics.slice(0, 5).map((topic) => (
                  <span key={topic}>{topic}</span>
                ))}
              </div>
            )}
            <div className="card-actions">
              <a href={project.url} target="_blank" rel="noreferrer">
                View repository <span aria-hidden="true">↗</span>
              </a>
              {project.homepage && (
                <a href={project.homepage} target="_blank" rel="noreferrer">
                  Live demo <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <p className="empty-state">No projects match your search.</p>
      )}
    </>
  );
}
