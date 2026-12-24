// A real demo, or null when the live link only points back to GitHub
export function getDemo(liveLink) {
  if (!liveLink) return null;
  let host;
  try {
    host = new URL(liveLink).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  if (host === "github.com") return null;
  return { href: liveLink, label: host === "npmjs.com" ? "npm" : "Live" };
}

// Work projects show their app screen on cards, because the text on a title
// cover is too small to read at card size
export function getCardImage(project) {
  return project.videoLink
    ? project.image?.replace("/uploads/cover-", "/uploads/screen-")
    : project.image;
}

// The entries spell JavaScript three ways; show and filter it as one language
export const languageName = (name) =>
  name.toLowerCase() === "javascript" ? "JavaScript" : name;

export function filterProjects(projects, language, search) {
  const term = search.trim().toLowerCase();
  return (projects ?? []).filter(
    (p) =>
      (language === "All" || p.languages.includes(language)) &&
      `${p.title} ${p.description}`.toLowerCase().includes(term)
  );
}
