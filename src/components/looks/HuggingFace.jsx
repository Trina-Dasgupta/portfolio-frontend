"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Box, MapPin, Menu, Play, Search, Sparkles } from "lucide-react";
import Avatar from "../lib/Avatar";
import IconButton from "../lib/IconButton";
import { topics } from "../Navbar";
import SearchBar from "../SearchBar";
import Sidebar from "../Sidebar";
import SocialLinks from "../SocialLinks";
import AskChat from "../ask/AskChat";
import CvDownload from "../CvDownload";
import ThemeToggle from "../ThemeToggle";
import { filterProjects, getCardImage } from "../../lib/projects";
import ProjectActions from "./ProjectActions";
import ViewAsMenu from "./ViewAsMenu";

const OWNER = "Trina-Dasgupta";
const panel =
  "rounded-xl border border-gray-200 dark:border-gray-800 bg-linear-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950";
const tag =
  "rounded-lg border border-gray-200 dark:border-gray-800 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-300";
const primary = "bg-gray-900 text-white hover:bg-black dark:bg-amber-400 dark:text-gray-950 dark:hover:bg-amber-300";
const secondary =
  "border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800";
const gradients = [
  "from-indigo-600 to-blue-500",
  "from-emerald-700 to-teal-500",
  "from-rose-600 to-orange-500",
];

export function HuggingFaceHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b0f19]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 whitespace-nowrap max-[700px]:gap-1.5">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold">
          <Image src="/logo.png" alt="Home" width={100} height={100} className="w-8 invert dark:invert-0" />
          <span className="max-[420px]:hidden">Trina Dasgupta</span>
        </Link>
        <SearchBar />
        <nav className="ml-auto flex items-center gap-0.5 text-sm max-[1390px]:hidden">
          {topics.map(({ name, icon, path }) => {
            const active = path === "/" ? pathname === "/" : pathname.startsWith(path);
            return (
              <Link
                key={name}
                href={path}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 capitalize hover:bg-gray-100 dark:hover:bg-gray-800 ${
                  active ? "font-semibold text-gray-950 dark:text-white" : "text-gray-600 dark:text-gray-400"
                }`}
              >
                <span className="text-amber-600 dark:text-amber-400">{icon}</span>
                {name}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2 max-[1390px]:ml-auto">
          <ViewAsMenu />
          <ThemeToggle />
          <Sidebar>
            <IconButton>
              <Menu className="size-5" />
            </IconButton>
          </Sidebar>
        </div>
      </div>
    </header>
  );
}

function SectionTitle({ icon: Icon, children, count }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 font-semibold">
      <Icon className="size-4 text-amber-600 dark:text-amber-400" />
      {children}
      {count !== undefined && <span className="font-normal text-gray-500 dark:text-gray-400">{count}</span>}
    </h2>
  );
}

// Shows the app screen, and plays the video while the pointer is over the card
function DemoCard({ project, index }) {
  const [playing, setPlaying] = useState(false);
  return (
    <article
      onMouseEnter={() => setPlaying(true)}
      onMouseLeave={() => setPlaying(false)}
      className={`relative flex flex-col overflow-hidden rounded-xl bg-linear-to-br text-white ${gradients[index % gradients.length]}`}
    >
      <div className="relative m-3 mb-0 aspect-video overflow-hidden rounded-lg bg-gray-950">
        <Image src={getCardImage(project)} alt="" fill sizes="(max-width: 800px) 100vw, 400px" className="object-cover" />
        {playing && (
          <video
            src={project.videoLink}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {!playing && (
          <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs">
            <Play className="size-3" /> Video
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <Link
          href={`/projects/${project.navLink}#overview`}
          className="text-lg leading-tight font-bold after:absolute after:inset-0"
        >
          {project.title}
        </Link>
        <p className="line-clamp-2 text-sm text-white/90">{project.description}</p>
        <p className="mt-auto pt-2 text-xs text-white/90">Work project · {project.stack}</p>
      </div>
    </article>
  );
}

function ModelCard({ project }) {
  return (
    <article className={`relative flex flex-col p-3.5 hover:border-gray-400 dark:hover:border-gray-600 ${panel}`}>
      <Link
        href={`/projects/${project.navLink}`}
        className="flex items-center gap-2 font-mono text-sm font-medium after:absolute after:inset-0"
      >
        <Box className="size-4 shrink-0 text-gray-400" />
        <span className="truncate">
          <span className="text-gray-500 dark:text-gray-400">{OWNER}/</span>
          {project.navLink}
        </span>
      </Link>
      <p className="mt-2 mb-3 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{project.description}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className={tag}>{project.stack}</span>
        <ProjectActions project={project} primary={primary} secondary={secondary} />
      </div>
    </article>
  );
}

function ProjectGroups({ projects }) {
  const demos = projects.filter((p) => p.videoLink);
  const models = projects.filter((p) => !p.videoLink);
  return (
    <>
      {demos.length > 0 && (
        <section>
          <SectionTitle icon={Sparkles} count={demos.length}>Demos</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {demos.map((p, i) => <DemoCard key={p.navLink} project={p} index={i} />)}
          </div>
        </section>
      )}
      {models.length > 0 && (
        <section>
          <SectionTitle icon={Box} count={models.length}>Open-source projects</SectionTitle>
          <div className="grid gap-4 lg:grid-cols-2">
            {models.map((p) => <ModelCard key={p.navLink} project={p} />)}
          </div>
        </section>
      )}
    </>
  );
}

export function HuggingFaceHome({ profile, projects, cv, pinned, readme, activity }) {
  const blogs = (pinned ?? []).filter((p) => p.type === "blog");
  return (
    <div className="mx-auto flex max-w-7xl gap-10 px-4 py-8 max-[800px]:flex-col max-[800px]:gap-6">
      <aside className="w-72 shrink-0 max-[800px]:w-full">
        <Avatar url={profile?.profilePic || "/profile.jpeg"} size="size-28" />
        <h1 className="mt-4 text-2xl font-bold">{profile?.name || "Trina Dasgupta"}</h1>
        <p className="text-gray-500 dark:text-gray-400">{profile?.role}</p>
        <p className="mt-3 text-sm">{profile?.miniDescription}</p>
        {profile?.skills?.length > 0 && (
          <>
            <h2 className="mt-6 mb-2 text-sm font-semibold">Skills</h2>
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.slice(0, 14).map((s) => <span key={s} className={tag}>{s}</span>)}
            </div>
          </>
        )}
        <h2 className="mt-6 mb-2 text-sm font-semibold">Contact</h2>
        <div className="flex flex-col gap-2 text-sm">
          <span className="flex items-center gap-1"><MapPin className="size-4" /> Kolkata, India</span>
          <SocialLinks />
        </div>
      </aside>
      <div className="min-w-0 flex-1 space-y-10">
        <AskChat />
        <CvDownload cv={cv} className={panel} button={primary} />
        <ProjectGroups projects={projects ?? []} />
        {activity}
        <section>
          <SectionTitle icon={Sparkles}>About me</SectionTitle>
          <div className={`px-5 ${panel}`}>{readme}</div>
        </section>
        {blogs.length > 0 && (
          <section>
            <SectionTitle icon={Sparkles} count={blogs.length}>Articles</SectionTitle>
            <div className={`divide-y divide-gray-200 dark:divide-gray-800 ${panel}`}>
              {blogs.map((b) => (
                <a key={b.link} href={b.link} target="_blank" rel="noopener noreferrer" className="flex justify-between gap-4 p-3.5 text-sm hover:underline">
                  <span>{b.title}</span>
                  <span className="shrink-0 text-gray-500 dark:text-gray-400">{b.readTime}</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function HuggingFaceProjects({ projects, languages }) {
  const [language, setLanguage] = useState("All");
  const [search, setSearch] = useState("");
  const results = filterProjects(projects, language, search);
  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 max-[800px]:flex-col">
      <aside className="w-56 shrink-0 max-[800px]:w-full">
        <h2 className="mb-3 text-sm font-semibold">Languages</h2>
        <div className="flex flex-wrap gap-1.5">
          {languages.map((l) => (
            <button
              key={l.value}
              type="button"
              aria-pressed={language === l.value}
              onClick={() => setLanguage(l.value)}
              className={`cursor-pointer rounded-lg border px-2 py-1 text-xs ${
                language === l.value
                  ? "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-400/20 dark:text-amber-200"
                  : "border-gray-200 text-gray-600 hover:border-gray-400 dark:border-gray-800 dark:text-gray-300"
              }`}
            >
              {l.value}
            </button>
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1 space-y-8">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-xl font-bold">
            Projects <span className="font-normal text-gray-500 dark:text-gray-400">{results.length}</span>
          </h1>
          <label className="relative min-w-48 flex-1">
            <Search className="absolute top-2 left-3 size-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name"
              aria-label="Filter projects by name"
              className="w-full rounded-full border border-gray-200 dark:border-gray-800 bg-transparent py-1.5 pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-amber-400"
            />
          </label>
        </div>
        {results.length ? (
          <ProjectGroups projects={results} />
        ) : (
          <p className="py-12 text-center text-gray-500 dark:text-gray-400">No projects match.</p>
        )}
      </div>
    </div>
  );
}
