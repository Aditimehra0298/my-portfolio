import repositoryData from "@/data/repositories.json";
import Image from "next/image";
import HeroScene from "./HeroScene";
import HowIWork from "./HowIWork";
import ProjectGallery from "./ProjectGallery";
import ProjectUniverse from "./ProjectUniverse";
import SiteBackground from "./SiteBackground";
import SkillSphere from "./SkillSphere";
import TiltEffect from "./TiltEffect";

const selectedRepositoryNames = [
  "customer-churn-prediction",
  "compliance-eye",
  "sales-development-representative-SDR-",
  "nova",
  "certificate-generation",
  "royaltech-lms",
];

const featuredProjects = [
  {
    number: "01",
    category: "MACHINE LEARNING",
    title: "Customer churn prediction",
    description:
      "Built a classification pipeline with data preprocessing, feature engineering, and Logistic Regression to explore customer churn patterns. Reported approximately 87% accuracy during project evaluation.",
    stack: ["Python", "Pandas", "NumPy", "Scikit-learn"],
    url: "https://github.com/Aditimehra0298/customer-churn-prediction",
  },
  {
    number: "02",
    category: "GENERATIVE AI",
    title: "AI compliance knowledge base",
    description:
      "Contributed to a document-focused compliance knowledge application, integrating LLM-assisted question answering and information retrieval into backend workflows.",
    stack: ["Python", "LLM integration", "Document processing"],
    url: "https://github.com/Aditimehra0298/compliance-eye",
  },
  {
    number: "03",
    category: "AGENTIC AI · IN DEVELOPMENT",
    title: "Desktop browser task agent",
    description:
      "Designing an AI desktop agent that turns natural-language instructions into planned browser actions, with context observation, task-state tracking, and result verification.",
    stack: ["Python", "LLMs", "Browser automation"],
  },
  {
    number: "04",
    category: "CONVERSATIONAL AI",
    title: "EuroCert AI chatbot",
    description:
      "Developed a chatbot prototype for domain-specific question answering, connecting LLM-powered conversations with frontend and backend APIs.",
    stack: ["Generative AI", "Python", "REST APIs"],
    url: "https://github.com/Aditimehra0298/eurocert-webite",
  },
  {
    number: "05",
    category: "DATA AUTOMATION",
    title: "Nova influencer enrichment",
    description:
      "Created a Python utility for contact discovery and lead enrichment, with bulk data processing, structured exports, Google Sheets integration, and rate-limit-aware requests.",
    stack: ["Python", "Hunter.io API", "Google Sheets API"],
    url: "https://github.com/Aditimehra0298/nova",
  },
];

const experience = [
  {
    company: "RoyalTech Innovation",
    role: "Associate Technical Project Coordinator · AI & Software Solutions",
    date: "Oct 2026 — Present",
    location: "Mohali, India",
    highlights: [
      "Translate client requirements into technical specifications, application workflows, and delivery plans for AI, SaaS, web, and mobile products.",
      "Coordinate AI and LLM integrations, REST APIs, automation, and full-stack delivery with engineering teams.",
      "Contribute to solution design across backend services, databases, integrations, deployment, and maintainability.",
      "Track implementation, testing, release readiness, and technical issue resolution; support technical demonstrations with stakeholders.",
    ],
  },
  {
    company: "DamnArt",
    role: "Associate Technical Project Coordinator · AI & Software Solutions",
    date: "Jan 2025 — Oct 2026",
    location: "Mohali, India",
    highlights: [
      "Gathered client requirements, clarified technical needs, and coordinated project deliverables and stakeholder updates.",
      "Worked across teams to plan and prioritize tasks, track milestones, and address delivery issues.",
      "Supported AI, SaaS, LMS, automation, and compliance-related project discussions and client follow-ups.",
    ],
  },
];

const skillGroups = [
  {
    name: "AI & machine learning",
    skills: ["Machine learning", "Supervised & unsupervised learning", "Classification", "Regression", "Feature engineering", "Model evaluation", "Scikit-learn"],
  },
  {
    name: "Generative AI & LLMs",
    skills: ["LLM integration", "AI agents", "Agentic workflows", "Prompt engineering", "LangChain", "OpenAI APIs", "RAG", "Embeddings", "Semantic search", "FAISS", "Pinecone", "Function calling", "Pydantic"],
  },
  {
    name: "Deep learning",
    skills: ["TensorFlow", "Artificial neural networks", "Neural network models", "Deep learning fundamentals"],
  },
  {
    name: "Programming & backend",
    skills: ["Python", "JavaScript", "TypeScript", "SQL", "FastAPI", "Django", "Node.js", "Express.js", "REST APIs", "JWT", "OpenAPI"],
  },
  {
    name: "Frontend & data",
    skills: ["React", "Next.js", "Tailwind CSS", "HTML", "CSS", "Bootstrap", "Pandas", "NumPy", "EDA", "Data preprocessing"],
  },
  {
    name: "Automation, cloud & platforms",
    skills: ["n8n", "Webhooks", "API orchestration", "AWS S3 / EC2 / CloudFront", "Google Cloud", "Docker", "GitHub Actions", "CI/CD", "Linux", "MySQL", "PostgreSQL", "MongoDB", "Firebase"],
  },
  {
    name: "Analytics & visualization",
    skills: ["Power BI", "Tableau", "Excel", "Matplotlib", "Seaborn", "Streamlit"],
  },
];

const selectedRepositories = selectedRepositoryNames.flatMap((name) => {
  const project = repositoryData.projects.find(
    (repository) => repository.name === name && repository.visibility === "public",
  );
  return project ? [project] : [];
});

// Template README text that says nothing about the project.
const boilerplate = /^(if you are developing a production application|this is a next\.js project bootstrapped|this project has been optimized for smooth video)/i;

// Only public repositories are ever sent to the browser.
const universeProjects = repositoryData.projects
  .filter((repository) => repository.visibility === "public")
  .map(({ name, description, url, homepage, language }) => ({
    name,
    url,
    homepage,
    language: language ?? "Other",
    description: description && !boilerplate.test(description) ? description : null,
  }));

export default function Home() {
  return (
    <main>
      <SiteBackground />
      <TiltEffect />
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Aditi Mehra, home">
          <span className="wordmark-mark">a.</span>
          <span>aditi mehra</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#process">How I work</a>
          <a href="#featured">AI projects</a>
          <a href="#universe">All projects</a>
          <a href={`https://github.com/${repositoryData.username}`} target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> AI engineer · Mohali, India</p>
          <h1>
            Building
            <span className="headline-accent"> useful AI</span>
            <br />for real-world work.
          </h1>
          <p className="intro">
            I&apos;m Aditi Mehra, an AI engineer working across machine learning,
            generative AI, backend development, and intelligent automation.
            I bring software ideas from requirements through delivery.
          </p>
          <div className="hero-actions">
            <a className="primary-link" href="#featured">
              Explore AI projects <span aria-hidden="true">↓</span>
            </a>
            <a
              className="text-link"
              href="mailto:aditimehra0298@gmail.com"
            >
              Get in touch <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero-caption">
            <span className="caption-line" />
            <span>Machine learning · Generative AI · Software delivery</span>
          </div>
        </div>
        <div className="hero-art" aria-label="A floating animated 3D sculpture">
          <div className="art-glow" />
          <HeroScene />
          <div className="art-label art-label-top">
            <span className="label-dot" />
            <span>AI · MACHINE<br />LEARNING</span>
          </div>
          <div className="art-label art-label-bottom">
            <span>FORM / 001</span>
            <span>✳</span>
          </div>
          <span className="art-coordinate">MOHALI · INDIA</span>
        </div>
        <a className="scroll-cue" href="#process" aria-label="Scroll to how I work">
          <span /> Scroll to explore
        </a>
      </section>

      <section className="resume-section profile-section" id="about" aria-labelledby="about-title">
        <div className="resume-heading">
          <p className="eyebrow">A little about me</p>
          <h2 id="about-title">Engineering ideas into <span>intelligent products.</span></h2>
        </div>
        <div className="profile-content">
          <figure className="profile-photo-frame">
            <Image
              src="/aditi-mehra.png"
              alt="Aditi Mehra"
              width={460}
              height={460}
              className="profile-photo"
              sizes="(max-width: 640px) 42vw, 180px"
            />
            <figcaption>ADITI MEHRA · AI ENGINEER</figcaption>
          </figure>
          <div className="profile-copy">
            <p>
              AI engineer with approximately two years of experience across
              software engineering, AI-powered applications, backend development,
              and intelligent automation. I build API-driven AI applications and
              data workflows, bringing hands-on experience with Python,
              TensorFlow, Scikit-learn, LangChain, OpenAI APIs, retrieval-augmented
              generation, and vector databases.
            </p>
            <div className="profile-facts">
              <div><span>01</span><p>Machine learning & deep learning</p></div>
              <div><span>02</span><p>LLM applications & AI agents</p></div>
              <div><span>03</span><p>Backend systems & delivery</p></div>
            </div>
          </div>
        </div>
      </section>

      <HowIWork />

      <section className="projects featured-section" id="featured" aria-label="Featured AI projects">
        <div className="section-heading">
          <div>
            <p className="eyebrow">From the resume</p>
            <h2>Applied AI<span className="heading-period">.</span></h2>
          </div>
          <p className="section-note">
            Selected machine learning, generative AI, and automation work.
          </p>
        </div>
        <div className="featured-grid">
          {featuredProjects.map((project) => (
            <article className="featured-card" key={project.number}>
              <div className="featured-card-top">
                <span>{project.number}</span>
                <span>{project.category}</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="featured-stack">
                {project.stack.map((technology) => <span key={technology}>{technology}</span>)}
              </div>
              {project.url && (
                <a href={project.url} target="_blank" rel="noreferrer">
                  View project <span aria-hidden="true">↗</span>
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="resume-section experience-section" id="experience" aria-labelledby="experience-title">
        <div className="resume-heading">
          <p className="eyebrow">Where I&apos;ve worked</p>
          <h2 id="experience-title">Experience<span className="heading-period">.</span></h2>
        </div>
        <div className="timeline">
          {experience.map((position) => (
            <article className="timeline-entry" key={position.company}>
              <div className="timeline-date">
                <span>{position.date}</span>
                <span>{position.location}</span>
              </div>
              <div className="timeline-content">
                <h3>{position.company}</h3>
                <p className="timeline-role">{position.role}</p>
                <ul>
                  {position.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="resume-section skills-section" id="skills" aria-labelledby="skills-title">
        <div className="resume-heading">
          <p className="eyebrow">Tools of the trade</p>
          <h2 id="skills-title">Technical skills<span className="heading-period">.</span></h2>
        </div>
        <div>
        <SkillSphere skills={skillGroups.flatMap((group) => group.skills)} />
        <div className="skills-grid">
          {skillGroups.map((group) => (
            <article className="skill-group" key={group.name}>
              <h3>{group.name}</h3>
              <div className="skill-tags">
                {group.skills.map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </article>
          ))}
        </div>
        </div>
      </section>

      <section className="resume-section education-section" id="education" aria-labelledby="education-title">
        <div className="resume-heading">
          <p className="eyebrow">The foundations</p>
          <h2 id="education-title">Education & recognition<span className="heading-period">.</span></h2>
        </div>
        <div className="education-grid">
          <div className="education-list">
            <article className="education-item">
              <span>2021 — 2025</span>
              <h3>Chandigarh University</h3>
              <p>B.E. in Computer Science · CGPA 7.51/10</p>
              <small>Mohali, Punjab</small>
            </article>
            <article className="education-item">
              <span>2018 — 2021</span>
              <h3>Spring Dale Sr. Sec. Public School</h3>
              <p>Intermediate · 73.6% (2020–2021)</p>
              <p>Matriculation · 80.5% (2018–2019)</p>
              <small>Ludhiana, Punjab</small>
            </article>
          </div>
          <div className="recognition-card">
            <p className="eyebrow">Courses & achievement</p>
            <ul>
              <li>IIT Kharagpur — Probability & Statistics</li>
              <li>IIT Kharagpur — Cloud Computing</li>
              <li>IIT Ropar — Discrete Mathematics</li>
              <li>Udemy — Python</li>
            </ul>
            <div className="patent-note">
              <span>Patent filed · published 2023</span>
              <strong>Smart Toll Payment System</strong>
              <small>Patent No. 202211055163</small>
            </div>
          </div>
        </div>
      </section>

      <section className="projects repository-section" id="work" aria-label="Selected GitHub repositories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A focused selection</p>
            <h2>Selected repositories<span className="heading-period">.</span></h2>
          </div>
          <p className="section-note">
            Six public projects, selected for their documentation and fit with my work in AI and software.
          </p>
        </div>
        <ProjectGallery projects={selectedRepositories} />
      </section>

      <section className="projects universe-section" id="universe" aria-labelledby="universe-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Everything public</p>
            <h2 id="universe-title">Project universe<span className="heading-period">.</span></h2>
          </div>
          <p className="section-note">Every public repository in one 3D view, coloured by main language.</p>
        </div>
        <ProjectUniverse projects={universeProjects} />
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#" aria-label="Back to top">
          <span className="wordmark-mark">a.</span>
          <span>Building useful AI.</span>
        </a>
        <p>© Aditi Mehra</p>
        <div className="footer-contact">
          <a href="mailto:aditimehra0298@gmail.com">aditimehra0298@gmail.com</a>
          <a href="tel:+917652999123">+91 76529 99123</a>
          <a href={`https://github.com/${repositoryData.username}`} target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      </footer>
    </main>
  );
}
