import repositoryData from "@/data/repositories.json";
import ProjectGallery from "./ProjectGallery";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <p className="eyebrow">Developer portfolio</p>
        <h1>
          Aditi Mehra
          <span> builds useful software.</span>
        </h1>
        <p className="intro">
          A live collection of GitHub projects, experiments, and shipped work.
        </p>
        <a
          className="github-link"
          href={`https://github.com/${repositoryData.username}`}
          target="_blank"
          rel="noreferrer"
        >
          View GitHub profile
        </a>
      </section>

      <section className="projects" aria-label="Projects">
        <ProjectGallery projects={repositoryData.projects} />
      </section>
    </main>
  );
}
