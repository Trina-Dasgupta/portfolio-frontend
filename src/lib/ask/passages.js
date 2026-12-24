import { getData } from "../api";
import { cvPassages } from "./cv";

const MAX_LENGTH = 900;
const MAX_README_PARTS = 3;

const plainText = (markdown = "") =>
  markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, (_, label, url) => (label ? `${label} (${url})` : ""))
    .replace(/^\s*\|?[-| :]{3,}\|?\s*$/gm, "")
    .replace(/[*`>#]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();

// Splits a readme at its headings
const sections = (markdown = "") =>
  markdown
    .replace(/```[\s\S]*?```/g, "")
    .split(/^(?=#{1,3}\s)/m)
    .map(plainText)
    .filter((text) => text.length > 40);

// Joins neighbouring sections until a passage is full
function pack(parts) {
  const packed = [];
  for (const part of parts) {
    const last = packed.at(-1);
    if (last && last.length + part.length < MAX_LENGTH) packed[packed.length - 1] = `${last}\n${part}`;
    else packed.push(part.slice(0, MAX_LENGTH));
  }
  return packed;
}

function projectPassages(project) {
  const href = `/projects/${project.navLink}`;
  const facts = [
    project.name,
    plainText(project.description),
    `Built with: ${project.stack}. Topics: ${(project.tags ?? []).map((t) => t.topic).join(", ")}.`,
    ...(project.developmentSummary ?? []).map((d) => `${d.title}: ${d.value}`),
    project.gitHubLink ? `Source code: ${project.gitHubLink}` : "",
  ];
  return [
    { title: project.name, href, text: facts.filter(Boolean).join("\n") },
    ...pack(sections(project.readmeContent))
      .slice(0, MAX_README_PARTS)
      .map((text) => ({ title: `${project.name}: readme`, href, text })),
  ];
}

// Everything the assistant may use: the public site content and the CV
export async function getPassages() {
  const [about, projects, jobs, achievements, blogs] = await Promise.all(
    ["about", "projectsList", "experience", "achievement", "blog"].map(getData)
  );
  const details = await Promise.all((projects ?? []).map((p) => getData(`project/${p.navLink}`)));

  const passages = [
    ...cvPassages.map((p) => ({ ...p, title: `CV: ${p.title}`, href: "/cv" })),
    {
      title: "Contact",
      href: "/contact",
      text: "To contact or hire Trina, use the form on the contact page. Based in Kolkata, India.",
    },
    ...sections(about?.aboutReadme).map((text) => ({ title: "About Trina", href: "/", text })),
    ...(about?.currentFocus
      ? [{ title: "Current focus", href: "/", text: `Currently working on: ${about.currentFocus}` }]
      : []),
    ...(jobs ?? []).map((job) => ({
      title: job.title,
      href: "/experience",
      text: [
        `${job.title}. ${job.timeLine}. ${job.location}.`,
        ...(job.keyAchievements ?? []),
        `Technologies: ${(job.technologiesUsed ?? []).join(", ")}`,
      ].join("\n"),
    })),
    {
      title: "All projects",
      href: "/projects",
      text: (projects ?? [])
        .map((p) => `${p.title} (${p.stack}): ${p.gitHubLink ? `source code at ${p.gitHubLink}` : "work project, private source code"}`)
        .join("\n"),
    },
    ...details.filter(Boolean).flatMap(projectPassages),
    ...(achievements ?? []).map((a) => ({
      title: a.title,
      href: "/achievements",
      text: [`${a.title}, ${a.timeLine}. ${a.descriptionTitle ?? ""}`, ...(a.descriptionPoints ?? [])].join("\n"),
    })),
    ...(blogs ?? []).map((b) => ({
      title: `Article: ${b.title}`,
      href: b.mediumLink,
      text: `Article written by Trina: "${b.title}", ${b.date}. Topic: ${b.excerpt}.`,
    })),
  ];
  return passages.map((p, id) => ({ id, ...p }));
}
