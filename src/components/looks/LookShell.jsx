"use client";

import { useLook } from "./LookProvider";
import { HuggingFaceHeader } from "./HuggingFace";
import { VSCodeSide, VSCodeStatusBar, VSCodeTabs, VSCodeTitleBar } from "./VSCode";

// Puts the chosen look's frame around every page. The page itself stays at the
// same place in the tree, so switching looks doesn't reset it.
export default function LookShell({ githubHeader, projects, role, children }) {
  const { look } = useLook();
  const vscode = look === "vscode";
  return (
    <>
      {look === "github" && githubHeader}
      {look === "huggingface" && <HuggingFaceHeader />}
      {vscode && <VSCodeTitleBar />}
      <div className={vscode ? "flex pb-6" : "contents"}>
        {vscode && <VSCodeSide projects={projects} />}
        <div className={vscode ? "min-w-0 flex-1" : "contents"}>
          {vscode && <VSCodeTabs />}
          <main className="contents">{children}</main>
        </div>
      </div>
      {vscode && <VSCodeStatusBar role={role} />}
    </>
  );
}
