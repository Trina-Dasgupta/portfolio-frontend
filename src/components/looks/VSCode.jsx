"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Blocks, Braces, ChevronDown, ChevronRight, FileText, Files, GitBranch, Mail, Menu, Search, UserRound,
} from "lucide-react";
import Avatar from "../lib/Avatar";
import IconButton from "../lib/IconButton";
import SearchBar from "../SearchBar";
import Sidebar from "../Sidebar";
import AskChat from "../ask/AskChat";
import CvDownload from "../CvDownload";
import ThemeToggle from "../ThemeToggle";
import { filterProjects, getCardImage } from "../../lib/projects";
import ProjectActions from "./ProjectActions";
import ViewAsMenu from "./ViewAsMenu";

const FILES = [
  { name: "README.md", path: "/" },
  { name: "ask.md", path: "/ask" },
  { name: "projects.json", path: "/projects" },
  { name: "achievements.md", path: "/achievements" },
  { name: "experience.md", path: "/experience" },
  { name: "blogs.md", path: "/blogs" },
  { name: "contact.js", path: "/contact" },
];
const line = "border-[#e5e5e5] dark:border-[#2b2b2b]";
const chrome = "bg-[#f8f8f8] dark:bg-[#181818]";
const muted = "text-[#616161] dark:text-[#9d9d9d]";
const link = "text-[#005fb8] dark:text-[#4daafc] hover:underline";
const primary = "bg-[#005fb8] text-white hover:bg-[#0258a8] dark:bg-[#0078d4] dark:hover:bg-[#026ec1]";
const secondary = `border ${line} dark:bg-[#313131] hover:bg-black/5 dark:hover:bg-[#3c3c3c]`;

function FileIcon({ name }) {
  return name.endsWith(".md") ? (
    <FileText className="size-4 shrink-0 text-[#0a7aca] dark:text-[#519aba]" />
  ) : (
    <Braces className="size-4 shrink-0 text-[#a07400] dark:text-[#cbcb41]" />
  );
}

export function VSCodeTitleBar() {
  return (
    <header className={`sticky top-0 z-50 flex h-11 items-center justify-between gap-3 border-b px-3 ${line} ${chrome}`}>
      <Link href="/" className="flex shrink-0 items-center gap-2 text-sm">
        <Image src="/logo.png" alt="Home" width={100} height={100} className="w-6 invert dark:invert-0" />
        <span className="max-[800px]:hidden">Trina Dasgupta</span>
      </Link>
      <SearchBar />
      <div className="flex items-center gap-2">
        <ViewAsMenu />
        <ThemeToggle />
        <Sidebar>
          <IconButton><Menu className="size-5" /></IconButton>
        </Sidebar>
      </div>
    </header>
  );
}

export function VSCodeSide({ projects }) {
  const pathname = usePathname();
  const [showFiles, setShowFiles] = useState(true);
  const [openFolder, setOpenFolder] = useState(true);
  const row = (active) =>
    `flex w-full items-center gap-1.5 py-1 pr-2 text-left text-[13px] cursor-pointer ${
      active ? "bg-[#e4e6f1] dark:bg-[#37373d]" : "hover:bg-black/5 dark:hover:bg-white/5"
    }`;
  const action = (active) =>
    `flex size-12 items-center justify-center border-l-2 cursor-pointer hover:text-black dark:hover:text-white ${
      active ? "border-[#0078d4] text-black dark:text-white" : `border-transparent ${muted}`
    }`;
  return (
    <div className="sticky top-11 flex h-[calc(100vh-4.25rem)] shrink-0 max-[900px]:hidden">
      <div className={`flex w-12 flex-col border-r ${line} ${chrome}`}>
        <button type="button" aria-label="Show or hide the file explorer" aria-expanded={showFiles} onClick={() => setShowFiles(!showFiles)} className={action(showFiles)}>
          <Files className="size-6" strokeWidth={1.5} />
        </button>
        <Link href="/projects" aria-label="Projects" className={action(pathname === "/projects")}>
          <Blocks className="size-6" strokeWidth={1.5} />
        </Link>
        <Link href="/experience" aria-label="Experience" className={action(pathname === "/experience")}>
          <UserRound className="size-6" strokeWidth={1.5} />
        </Link>
        <Link href="/contact" aria-label="Contact" className={`mt-auto ${action(pathname === "/contact")}`}>
          <Mail className="size-6" strokeWidth={1.5} />
        </Link>
      </div>
      {showFiles && (
        <nav aria-label="File explorer" className={`w-60 overflow-y-auto border-r pb-4 ${line} ${chrome}`}>
          <p className={`px-5 py-2.5 text-[11px] uppercase ${muted}`}>Explorer</p>
          <p className="px-2 pb-1 text-[11px] font-bold uppercase">Portfolio</p>
          <button type="button" aria-expanded={openFolder} onClick={() => setOpenFolder(!openFolder)} className={`pl-2 ${row(false)}`}>
            {openFolder ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            projects
          </button>
          {openFolder && projects.map((p) => (
            <Link key={p.navLink} href={`/projects/${p.navLink}`} title={p.title} className={`pl-8 ${row(pathname === `/projects/${p.navLink}`)}`}>
              <FileIcon name=".md" />
              <span className="truncate">{p.navLink}.md</span>
            </Link>
          ))}
          {FILES.map((f) => (
            <Link key={f.path} href={f.path} className={`pl-3.5 ${row(pathname === f.path)}`}>
              <FileIcon name={f.name} />
              {f.name}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

export function VSCodeTabs() {
  const pathname = usePathname();
  const slug = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const tabs = slug ? [...FILES.slice(0, 3), { name: `${slug}.md`, path: pathname }, ...FILES.slice(3)] : FILES;
  return (
    <nav aria-label="Pages" className={`sticky top-11 z-30 flex h-9 overflow-x-auto border-b text-[13px] [scrollbar-width:none] ${line} ${chrome}`}>
      {tabs.map((t) => {
        const active = t.path === pathname;
        return (
          <Link
            key={t.path}
            href={t.path}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-1.5 border-r border-t-2 px-3 ${line} ${
              active ? "!border-t-[#0078d4] bg-white dark:bg-[#1f1f1f]" : `!border-t-transparent ${muted}`
            }`}
          >
            <FileIcon name={t.name} />
            {t.name}
          </Link>
        );
      })}
    </nav>
  );
}

export function VSCodeStatusBar({ role }) {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 flex h-6 items-center justify-between bg-[#005fb8] text-xs text-white">
      <span className="flex items-center gap-1.5 px-3"><GitBranch className="size-3.5" /> main</span>
      <div className="flex h-full items-center">
        <span className="px-2 max-[500px]:hidden">{role || "AI/ML Engineer"}</span>
        <Link href="/contact" className="flex h-full items-center px-2 hover:bg-white/15">Contact</Link>
        <ViewAsMenu compact />
      </div>
    </footer>
  );
}

export function VSCodeHome({ profile, projects, cv, pinned, readme, activity }) {
  const blogs = (pinned ?? []).filter((p) => p.type === "blog");
  const start = [
    { label: "Browse projects", path: "/projects", icon: Blocks },
    { label: "Read my experience", path: "/experience", icon: UserRound },
    { label: "Contact me", path: "/contact", icon: Mail },
  ];
  return (
    <div className="mx-auto max-w-5xl px-8 py-10 max-[800px]:px-4 max-[800px]:py-6">
      <div className="flex items-center gap-5">
        <Avatar url={profile?.profilePic || "/profile.jpeg"} size="size-20" />
        <div>
          <h1 className="text-3xl font-light max-[800px]:text-2xl">{profile?.name || "Trina Dasgupta"}</h1>
          <p className={`text-lg font-light max-[800px]:text-base ${muted}`}>{profile?.role}</p>
        </div>
      </div>
      <p className="mt-4">{profile?.miniDescription}</p>
      <AskChat className="mt-6" />
      <CvDownload cv={cv} className={`mt-4 border ${line} ${chrome}`} button={primary} />
      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-2 text-lg">Start</h2>
            <ul className="space-y-1.5 text-sm">
              {start.map(({ label, path, icon: Icon }) => (
                <li key={path}>
                  <Link href={path} className={`flex items-center gap-2 ${link}`}><Icon className="size-4" /> {label}</Link>
                </li>
              ))}
            </ul>
          </section>
          {profile?.currentFocus && (
            <section>
              <h2 className="mb-2 text-lg">Working on</h2>
              <p className={`text-sm ${muted}`}>{profile.currentFocus}</p>
            </section>
          )}
        </div>
        <section>
          <h2 className="mb-2 text-lg">Recent</h2>
          <ul className="space-y-1.5 text-sm">
            {(projects ?? []).slice(0, 6).map((p) => (
              <li key={p.navLink} className="flex gap-3">
                <Link href={`/projects/${p.navLink}`} className={link}>{p.title}</Link>
                <span className={`truncate ${muted}`}>{p.stack}</span>
              </li>
            ))}
            {blogs.map((b) => (
              <li key={b.link}>
                <a href={b.link} target="_blank" rel="noopener noreferrer" className={link}>{b.title}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="mt-10">{activity}</div>
      <section className={`mt-10 border-t ${line}`}>
        <p className={`pt-3 text-xs ${muted}`}>Preview README.md</p>
        {readme}
      </section>
    </div>
  );
}

export function VSCodeProjects({ projects, languages }) {
  const [language, setLanguage] = useState("All");
  const [search, setSearch] = useState("");
  const results = filterProjects(projects, language, search);
  return (
    <div className="mx-auto max-w-5xl px-6 py-6 max-[800px]:px-4">
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-48 flex-1">
          <Search className={`absolute top-2 left-2.5 size-4 ${muted}`} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="w-full border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#313131] py-1.5 pr-2 pl-8 text-sm outline-none focus:border-[#0078d4]"
          />
        </label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Language"
          className="border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#313131] px-2 text-sm"
        >
          {languages.map((l) => <option key={l.value} value={l.value}>{l.value}</option>)}
        </select>
      </div>
      <p className={`mt-4 mb-1 text-[11px] font-bold uppercase ${muted}`}>
        {results.length} {results.length === 1 ? "project" : "projects"}
      </p>
      {results.map((p) => (
        <article key={p.navLink} className={`relative flex gap-4 border-b py-4 hover:bg-black/[.03] dark:hover:bg-white/[.03] ${line}`}>
          <div className="relative aspect-video w-44 shrink-0 self-start overflow-hidden rounded bg-black max-[600px]:w-24">
            <Image src={getCardImage(p)} alt="" fill sizes="176px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/projects/${p.navLink}`} className="font-semibold after:absolute after:inset-0">{p.title}</Link>
            <p className="mt-0.5 line-clamp-2 text-sm">{p.description}</p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className={`text-xs ${muted}`}>{p.gitHubLink ? "Trina-Dasgupta" : "Work project"} · {p.stack}</span>
              <ProjectActions project={p} primary={primary} secondary={secondary} />
            </div>
          </div>
        </article>
      ))}
      {!results.length && <p className={`py-12 text-center ${muted}`}>No projects match.</p>}
    </div>
  );
}
