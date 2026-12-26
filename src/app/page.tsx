import repositoryData from "@/data/repositories.json";
import HeroScene from "./HeroScene";
import ProjectGallery from "./ProjectGallery";

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Aditi Mehra, home">
          <span className="wordmark-mark">a.</span>
          <span>aditi mehra</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#work">Selected work</a>
          <a href={`https://github.com/${repositoryData.username}`} target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Available for what&apos;s next</p>
          <h1>
            I make
            <span className="headline-accent"> digital things</span>
            <br />feel a little more human.
          </h1>
          <p className="intro">
            Developer, curious by nature. I turn big ideas into thoughtful
            products, playful experiments, and useful software.
          </p>
          <div className="hero-actions">
            <a className="primary-link" href="#work">
              Explore my work <span aria-hidden="true">↓</span>
            </a>
            <a
              className="text-link"
              href={`https://github.com/${repositoryData.username}`}
              target="_blank"
              rel="noreferrer"
            >
              GitHub profile <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero-caption">
            <span className="caption-line" />
            <span>Design-minded development · New Delhi, India</span>
          </div>
        </div>
        <div className="hero-art" aria-label="A floating animated 3D sculpture">
          <div className="art-glow" />
          <HeroScene />
          <div className="art-label art-label-top">
            <span className="label-dot" />
            <span>CREATIVE<br />DEVELOPMENT</span>
          </div>
          <div className="art-label art-label-bottom">
            <span>FORM / 001</span>
            <span>✳</span>
          </div>
          <span className="art-coordinate">28° 36&apos; 50.2&quot; N</span>
        </div>
        <a className="scroll-cue" href="#work" aria-label="Scroll to selected work">
          <span /> Scroll to explore
        </a>
      </section>

      <section className="projects" id="work" aria-label="Selected projects">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A few things I&apos;ve made</p>
            <h2>Selected work<span className="heading-period">.</span></h2>
          </div>
          <p className="section-note">
            A live collection of projects, experiments, and shipped work.
          </p>
        </div>
        <ProjectGallery projects={repositoryData.projects} />
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#" aria-label="Back to top">
          <span className="wordmark-mark">a.</span>
          <span>Made with curiosity.</span>
        </a>
        <p>© Aditi Mehra</p>
        <a href={`https://github.com/${repositoryData.username}`} target="_blank" rel="noreferrer">
          Say hello on GitHub <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </main>
  );
}
