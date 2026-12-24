import AskChat from "../../components/ask/AskChat";

export const metadata = {
  title: "Ask",
  description: "Ask an AI about Trina Dasgupta's skills, projects and experience, with links to the sources.",
};

export default function AskPage() {
  return (
    <div className="mx-auto max-w-3xl p-6 max-[800px]:p-4">
      <AskChat heading="h1" />
    </div>
  );
}
