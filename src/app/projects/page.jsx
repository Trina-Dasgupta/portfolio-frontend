import ProfileBar from "../../components/ProfileBar";
import { HuggingFaceProjects } from "../../components/looks/HuggingFace";
import { languageName } from "../../lib/projects";
import { LookSwitch } from "../../components/looks/LookProvider";
import { VSCodeProjects } from "../../components/looks/VSCode";
import ProjectSection from "./_components/ProjectSection";

export async function generateMetadata() {
  return {
    title: "Projects",
  };
}

export default async function Projects() {
  const [projectsRes, languagesRes] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/projectsList`, {
      next: { revalidate: 60 },
    }),
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/languages`, {
      next: { revalidate: 60 },
    }),
  ]);

  const [projectsData, languagesData] = await Promise.all([
    projectsRes.json(),
    languagesRes.json(),
  ]);

  const projectListings =
    projectsRes.ok && projectsData.success
      ? projectsData.data.map((p) => ({ ...p, languages: p.languages.map(languageName) }))
      : [];
  const languages =
    languagesRes.ok && languagesData.success
      ? [...new Set(languagesData.data.map((l) => languageName(l.value)))]
          .filter((name) => name !== "Other")
          .map((value) => ({ value }))
      : [];

  const github = (
    <div className="max-w-7xl m-auto p-6 flex gap-5 max-[800px]:flex-col max-[800px]:p-0 max-[800px]:bg-[#F6F8FA] max-[800px]:dark:bg-[#010409]">
      <ProfileBar />
      <ProjectSection projectList={projectListings} languages={languages} />
    </div>
  );

  return (
    <LookSwitch
      github={github}
      huggingface={<HuggingFaceProjects projects={projectListings} languages={languages} />}
      vscode={<VSCodeProjects projects={projectListings} languages={languages} />}
    />
  );
}
