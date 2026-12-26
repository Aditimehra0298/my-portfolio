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
