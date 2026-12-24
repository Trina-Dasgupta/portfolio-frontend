import { Download, FileUser } from "lucide-react";

const CV = "/cv";

// CV section for recruiters, hidden until a CV has been uploaded in the admin
// panel. `cv` is that upload's details. `className` and `button` carry each look's styling.
export default function CvDownload({ cv, className = "", button = "" }) {
  if (!cv) return null;

  return (
    <section
      aria-label="CV"
      className={`flex flex-wrap items-center justify-between gap-3 p-4 ${className}`}
    >
      <div className="flex items-center gap-3">
        <FileUser className="size-6 shrink-0 text-zinc-500 dark:text-zinc-400" />
        <div>
          <h2 className="text-sm font-semibold">Hiring? Here&apos;s my CV</h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Experience, skills and projects in one PDF
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <a href={CV} target="_blank" rel="noopener noreferrer" className="hover:underline">
          View
        </a>
        <a
          href={CV}
          download="Trina_Dasgupta_CV.pdf"
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium ${button}`}
        >
          <Download className="size-4" /> Download CV
        </a>
      </div>
    </section>
  );
}
