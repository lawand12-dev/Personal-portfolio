export interface ProjectStat {
  value: number
  suffix?: string
  label: string
}

export interface Project {
  id: string
  name: string
  tagline: string
  description: string
  stack: string[]
  stats: ProjectStat[]
  liveUrl?: string
  sourceUrl?: string
  /** Short terminal/palette command that opens the live site, e.g. toolchain.run/api/mcp */
  endpoint?: string
  featured?: boolean
}

export const projects: Project[] = [
  {
    id: 'toolchain',
    name: 'ToolChain',
    tagline: 'Engineering intelligence infrastructure',
    description:
      'Open-source, evidence-first catalog that helps developers and AI coding agents discover, compare, and verify engineering tools, versions, MCP servers, and Agent Skills before writing code. Every record carries primary sources, verified versions, licenses, and explicit unknowns — deterministic, with no LLM in the query path.',
    stack: ['React 19', 'TypeScript', 'Vite 8', 'Tailwind CSS 4', 'SQLite + FTS5', 'MCP', 'CLI'],
    stats: [
      { value: 3226, label: 'verified records' },
      { value: 24, label: 'read-only MCP tools' },
      { value: 37, label: 'reference stacks' },
      { value: 31, label: 'engineering playbooks' },
    ],
    liveUrl: 'https://toolchain.run',
    sourceUrl: 'https://github.com/lawand12-dev/ToolChain',
    endpoint: 'toolchain.run/api/mcp',
    featured: true,
  },
]

const projectsById = new Map(projects.map((project) => [project.id, project]))

export function getProjects(): Project[] {
  return projects
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.featured)
}

export function getProjectById(id: string): Project | undefined {
  return projectsById.get(id)
}
