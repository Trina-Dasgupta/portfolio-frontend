import React from "react";
import AskChat from "../../components/ask/AskChat";
import CvDownload from "../../components/CvDownload";
import { getData } from "../../lib/api";
import OverviewReadme from "./OverviewReadme";
import PinnedRespositories from "./PinnedRespositories";
import ContributionChart from "./ContributionChart";

export default async function OverviewContent() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/overview`,
    {
      next: { revalidate: 60 },
    }
  );

  const cv = await getData("cv/info");
  const overviewData = (await res.json())?.data;

  return (
    <div className="flex-3 max-w-4xl">
      <AskChat className="mb-4 max-[800px]:my-4 max-[800px]:rounded-none max-[800px]:border-x-0" />
      <CvDownload
        cv={cv}
        className="mb-4 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-[#0D1117] max-[800px]:my-4 max-[800px]:rounded-none max-[800px]:border-x-0"
        button="bg-green-700 text-white hover:bg-green-800"
      />
      <OverviewReadme content={overviewData?.readmeContent} />
      <PinnedRespositories content={overviewData?.pinnedContent} />
      <ContributionChart />
    </div>
  );
}
