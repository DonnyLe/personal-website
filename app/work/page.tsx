import type { Metadata } from "next";

import { Copy } from "@/components/ui/Copy";
import { WorkHeader } from "@/components/work/WorkHeader";
import { jobsByRecency, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Work",
  description: `Experience, projects, and education of ${site.name}, ${site.role.toLowerCase()}.`,
};

export default function WorkPage() {
  return (
    <div className="work">
      <a href="#experience" className="skip-link">
        Skip to experience
      </a>
      <WorkHeader />
      <main className="work-body">
        <section id="about" aria-labelledby="work-title" tabIndex={-1} className="work-intro">
          <div>
            <p className="mono section-label">About</p>
            <h1 id="work-title">{site.name}</h1>
            <p className="work-tagline">{site.tagline}</p>
          </div>
          <div className="intro-copy">
            <p>
              <Copy text={site.about} />
            </p>
            <div className="education">
              <h2>
                <Copy text={site.education.school} />
              </h2>
              <p>
                <Copy text={site.education.degree} />
              </p>
              <p>
                <Copy text={site.education.detail} />
              </p>
            </div>
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-heading" tabIndex={-1} className="work-section">
          <div className="section-head">
            <h2 id="experience-heading" className="section-heading">
              Experience
            </h2>
            {site.resume && (
              <a className="resume-link" href={site.resume} download>
                Download résumé <span aria-hidden="true">↓</span>
              </a>
            )}
          </div>
          <ol className="jobs">
            {jobsByRecency.map((job) => (
              <li key={job.company + job.start} className="job">
                <p className="mono job-meta">
                  <time>{job.dates}</time>
                  <span>{job.location}</span>
                </p>
                <div>
                  <h3>
                    <span className="job-company">{job.company}</span> <span className="job-role">{job.role}</span>
                  </h3>
                  <p className="job-result">{job.result}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" aria-labelledby="projects-heading" tabIndex={-1} className="work-section">
          <div className="section-head">
            <h2 id="projects-heading" className="section-heading">
              Projects
            </h2>
          </div>
          <ul className="projects">
            {site.projects.map((project, i) => (
              <li key={i} className="spec-card">
                <h3>
                  <Copy text={project.title} />
                </h3>
                <dl className="mono spec">
                  {project.date && (
                    <>
                      <dt>Date</dt>
                      <dd>
                        <Copy text={project.date} />
                      </dd>
                    </>
                  )}
                  <dt>Role</dt>
                  <dd>
                    <Copy text={project.role} />
                  </dd>
                  <dt>Stack</dt>
                  <dd>
                    {project.stack.map((item, j) => (
                      <span key={j}>
                        {j > 0 && " · "}
                        <Copy text={item} />
                      </span>
                    ))}
                  </dd>
                  <dt>Link</dt>
                  <dd>
                    {project.url ? (
                      <a href={project.url} target="_blank" rel="noreferrer">
                        {project.url.replace(/^https?:\/\//, "")} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="placeholder">URL</span>
                    )}
                  </dd>
                </dl>
                <p>
                  <Copy text={project.description} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
