import ProfileBar from "../components/ProfileBar";
import ReadmeRenderer from "../components/ReadmeRenderer";
import { HuggingFaceHome } from "../components/looks/HuggingFace";
import { LookSwitch } from "../components/looks/LookProvider";
import { VSCodeHome } from "../components/looks/VSCode";
import { getData } from "../lib/api";
import ContributionChart from "./_components/ContributionChart";
import OverviewContent from "./_components/OverviewContent";

export default async function Home() {
  const [profile, projects, overview, cv] = await Promise.all([
    getData("about"),
    getData("projectsList"),
    getData("overview"),
    getData("cv/info"),
  ]);
  const shared = {
    profile,
    projects,
    cv,
    pinned: overview?.pinnedContent,
    readme: <ReadmeRenderer content={overview?.readmeContent} />,
    activity: <ContributionChart />,
  };

  return (
    <LookSwitch
      github={
        <div className="max-w-7xl m-auto p-6 flex gap-5 max-[800px]:flex-col max-[800px]:p-0 max-[800px]:bg-[#F6F8FA] max-[800px]:dark:bg-[#010409]">
          <ProfileBar />
          <OverviewContent />
        </div>
      }
      huggingface={<HuggingFaceHome {...shared} />}
      vscode={<VSCodeHome {...shared} />}
    />
  );
}
