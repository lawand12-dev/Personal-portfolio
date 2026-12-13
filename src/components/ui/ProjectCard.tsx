import { useRef, type PointerEvent } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Project } from '../../data/projects'
import toolchainLogo from '../../assets/toolchain-logo.webp'
import AnimatedCounter from './AnimatedCounter'

const logos: Record<string, string> = {
  toolchain: toolchainLogo,
}

type ProjectCardProps = {
  project: Project
  headingLevel?: 'h2' | 'h3'
}

/**
 * Project card with a pointer-tracking spotlight and a subtle tilt.
 * Pointer position is written straight to CSS variables on the element —
 * no React re-render per mousemove. Disabled for reduced-motion and
 * coarse pointers.
 */
function ProjectCard({ project, headingLevel = 'h3' }: ProjectCardProps) {
  const Heading = headingLevel
  const cardRef = useRef<HTMLElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const logo = logos[project.id]

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (shouldReduceMotion || event.pointerType !== 'mouse') return
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    card.style.setProperty('--spot-x', `${x.toFixed(1)}%`)
    card.style.setProperty('--spot-y', `${y.toFixed(1)}%`)
    const tiltX = ((y / 100) - 0.5) * -2.5
    const tiltY = ((x / 100) - 0.5) * 2.5
    card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`)
    card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`)
  }

  function handlePointerLeave() {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--tilt-x', '0deg')
    card.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <article
      aria-labelledby={`project-${project.id}-title`}
      className="portfolio-project-card"
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      ref={cardRef}
    >
      <span aria-hidden="true" className="portfolio-project-spotlight" />
      {logo ? (
        <div className="portfolio-project-media">
          <img
            alt={`${project.name} logo`}
            className="portfolio-project-logo"
            height="96"
            loading="lazy"
            src={logo}
            width="96"
          />
        </div>
      ) : null}
      <div className="portfolio-project-body">
        <p className="portfolio-eyebrow">
          {project.tagline}
          {project.endpoint ? <span className="portfolio-project-endpoint"> · {project.endpoint}</span> : null}
        </p>
        <Heading className="portfolio-subheading portfolio-project-title" id={`project-${project.id}-title`}>
          {project.liveUrl ? (
            <a
              className="portfolio-project-name-link"
              href={project.liveUrl}
              rel="noreferrer"
              target="_blank"
            >
              {project.name} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            project.name
          )}
        </Heading>
        <p className="portfolio-body mt-3 max-w-reading">{project.description}</p>

        <ul aria-label={`${project.name} key figures`} className="portfolio-project-stats">
          {project.stats.map((stat) => (
            <li className="portfolio-project-stat" key={stat.label}>
              <span className="portfolio-project-stat-value">
                <AnimatedCounter suffix={stat.suffix} value={stat.value} />
              </span>
              <span className="portfolio-project-stat-label">{stat.label}</span>
            </li>
          ))}
        </ul>

        <p className="portfolio-project-stack" aria-label="Tech stack">
          {project.stack.map((tech) => (
            <span className="portfolio-chip" key={tech}>
              {tech}
            </span>
          ))}
        </p>

        <div className="portfolio-project-links">
          {project.liveUrl ? (
            <a
              className="portfolio-action portfolio-action--primary"
              href={project.liveUrl}
              rel="noreferrer"
              target="_blank"
            >
              Visit live site <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          {project.sourceUrl ? (
            <a
              className="portfolio-action portfolio-action--secondary"
              href={project.sourceUrl}
              rel="noreferrer"
              target="_blank"
            >
              Source code <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default ProjectCard
