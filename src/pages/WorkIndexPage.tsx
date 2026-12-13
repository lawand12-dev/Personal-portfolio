import PageTitle from "../components/ui/PageTitle";
import ProjectCard from "../components/ui/ProjectCard";
import Reveal from "../components/ui/Reveal";
import { getProjects } from "../data/projects";
import usePageMetadata from "../hooks/usePageMetadata";

function WorkIndexPage() {
  const projects = getProjects();

  usePageMetadata(
    "Work — Lawand Soran — Full-Stack Developer & Founder",
    "Explore projects and products by Lawand Soran, built with React, TypeScript, Node.js, and modern full-stack tools.",
  );

  return (
    <section aria-labelledby="work-title" className="portfolio-page">
      <p className="portfolio-eyebrow">~/work</p>
      <PageTitle className="portfolio-page-title mt-4" id="work-title">
        Work
      </PageTitle>
      <p className="portfolio-intro mt-4 max-w-reading">
        Products and projects where I turn ideas into software.
      </p>

      {projects.length === 0 ? (
        <div className="portfolio-empty-state portfolio-empty-state--page mt-12">
          <div>
            <h2 className="portfolio-subheading">No published projects yet</h2>
            <p className="portfolio-body mt-3 max-w-reading">
              I&apos;m still deciding what to build. When a project is ready, this
              page will include a clear overview, the tools I used, and links to
              the live project and source code where available.
            </p>
          </div>
          <a
            className="portfolio-action portfolio-action--secondary"
            href="https://github.com/lawand12-dev"
            rel="noreferrer"
            target="_blank"
          >
            Visit my GitHub
          </a>
        </div>
      ) : (
        <div className="mt-12 grid gap-6">
          {projects.map((project, index) => (
            <Reveal delay={index * 0.08} key={project.id}>
              <ProjectCard headingLevel="h2" project={project} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

export default WorkIndexPage;
