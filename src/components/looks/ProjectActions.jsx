import Link from "next/link";
import { ExternalLink, Lock, Play } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { getDemo } from "../../lib/projects";

const base =
  "relative z-10 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap";

// Watch / Live / Code buttons shared by the Hugging Face and VS Code looks
export default function ProjectActions({ project, primary, secondary }) {
  const demo = getDemo(project.liveLink);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {project.videoLink && (
        <Link href={`/projects/${project.navLink}#overview`} className={`${base} ${primary}`}>
          <Play className="size-3" /> Watch
        </Link>
      )}
      {demo && (
        <a href={demo.href} target="_blank" rel="noopener noreferrer" className={`${base} ${primary}`}>
          <ExternalLink className="size-3" /> {demo.label}
        </a>
      )}
      {project.gitHubLink ? (
        <a href={project.gitHubLink} target="_blank" rel="noopener noreferrer" className={`${base} ${secondary}`}>
          <FaGithub className="size-3" /> Code
        </a>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
          <Lock className="size-3" /> Private code
        </span>
      )}
    </div>
  );
}
