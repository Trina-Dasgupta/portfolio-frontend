"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronRight, MessageCircleQuestion } from "lucide-react";
import { useLook } from "../looks/LookProvider";
import useAsk from "./useAsk";

const MAX_QUESTION = 300;
const SUGGESTIONS = [
  "What voice AI has Trina built?",
  "How much RAG experience is there?",
  "Has Trina led a team?",
  "Which projects can I see the code for?",
];

// The chat takes the colours of the site it borrows its layout from
const STYLES = {
  github: {
    panel: "rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-[#0D1117]",
    icon: "text-green-700 dark:text-green-500",
    muted: "text-zinc-600 dark:text-zinc-400",
    chip: "rounded-full border border-zinc-300 dark:border-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800",
    question: "rounded-lg bg-zinc-100 dark:bg-zinc-800",
    input: "rounded-md border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900/50 focus-within:ring-2 focus-within:ring-blue-500",
    send: "rounded-md bg-green-700 text-white hover:bg-green-800",
    link: "text-blue-700 dark:text-blue-400",
    details: "rounded-md border border-zinc-300 dark:border-zinc-700",
  },
  huggingface: {
    panel: "rounded-xl border border-gray-200 dark:border-gray-800 bg-linear-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950",
    icon: "text-amber-600 dark:text-amber-400",
    muted: "text-gray-600 dark:text-gray-400",
    chip: "rounded-full border border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500",
    question: "rounded-2xl bg-amber-100 text-amber-950 dark:bg-amber-400/15 dark:text-amber-100",
    input: "rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950 focus-within:ring-2 focus-within:ring-amber-400",
    send: "rounded-full bg-gray-900 text-white hover:bg-black dark:bg-amber-400 dark:text-gray-950 dark:hover:bg-amber-300",
    link: "text-amber-800 dark:text-amber-300",
    details: "rounded-xl border border-gray-200 dark:border-gray-800",
  },
  vscode: {
    panel: "border border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f8f8f8] dark:bg-[#181818]",
    icon: "text-[#005fb8] dark:text-[#4daafc]",
    muted: "text-[#616161] dark:text-[#9d9d9d]",
    chip: "rounded-sm border border-[#cecece] dark:border-[#3c3c3c] hover:bg-black/5 dark:hover:bg-white/5",
    question: "rounded-md bg-[#e4e6f1] dark:bg-[#37373d]",
    input: "rounded-sm border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#313131] focus-within:border-[#005fb8] dark:focus-within:border-[#0078d4]",
    send: "rounded-sm bg-[#005fb8] text-white hover:bg-[#0258a8] dark:bg-[#0078d4] dark:hover:bg-[#026ec1]",
    link: "text-[#005fb8] dark:text-[#4daafc]",
    details: "rounded-sm border border-[#e5e5e5] dark:border-[#2b2b2b]",
  },
};

const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;

// One number per page or CV section the answer cites, in the order they appear
function numberSources(turn) {
  const sources = [];
  const numbers = new Map();
  for (const id of turn.parts.flatMap((p) => p.cites)) {
    if (numbers.has(id)) continue;
    const passage = turn.passages.find((p) => p.id === id);
    if (!passage) continue;
    let index = sources.findIndex((s) => s.href === passage.href && s.title === passage.title);
    if (index < 0) index = sources.push(passage) - 1;
    numbers.set(id, index + 1);
  }
  return { sources, numbers };
}

// Sources open in a new tab, so the conversation isn't lost
const SourceLink = ({ href, children, ...rest }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
    {children}
  </a>
);

function HowItWasMade({ turn, cited, styles }) {
  const { stats, passages, searched } = turn;
  return (
    <details className={`group mt-3 text-xs ${styles.details}`}>
      <summary className="flex cursor-pointer list-none items-center gap-1 px-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" />
        How this answer was made
      </summary>
      <div className="space-y-3 px-3 pb-3">
        {stats && (
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-3">
            {[
              ["Search", `${Math.max(1, Math.round(stats.searchMs))} ms`],
              ["First word", seconds(stats.firstWordMs)],
              ["Full answer", seconds(stats.totalMs)],
              ["Tokens", stats.input === null ? "Not reported" : `${stats.input.toLocaleString("en")} in, ${stats.output.toLocaleString("en")} out`],
              ["Cost", stats.cost === null ? "Not calculated" : `$${stats.cost.toFixed(5)}`],
              ["Model", stats.model],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className={styles.muted}>{label}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div>
          <p className={styles.muted}>
            Searched {searched} passages and {stats ? "gave the AI these" : "found these"} {passages.length}:
          </p>
          <ol className="mt-1.5 space-y-2">
            {passages.map((p) => (
              <li key={p.id}>
                <SourceLink href={p.href} className={`font-medium hover:underline ${styles.link}`}>
                  {p.title}
                </SourceLink>
                {cited.has(p.id) && <span className="ml-1.5 font-medium">· cited</span>}
                {p.always && <span className={`ml-1.5 ${styles.muted}`}>· always included</span>}
                <p className={`line-clamp-2 ${styles.muted}`}>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </details>
  );
}

function Turn({ turn, styles }) {
  const { sources, numbers } = numberSources(turn);
  return (
    <li className="space-y-3">
      <p className={`ml-auto w-fit max-w-[85%] px-3 py-2 break-words ${styles.question}`}>
        <span className="sr-only">You asked: </span>
        {turn.question}
      </p>
      <div>
        {turn.status === "waiting" && !turn.parts.length && (
          <p className={`animate-pulse ${styles.muted}`}>
            {turn.passages.length ? "Writing an answer..." : "Searching the CV and projects..."}
          </p>
        )}
        {turn.parts.length > 0 && (
          <p className="leading-relaxed break-words whitespace-pre-wrap">
            {turn.parts.map((part, i) => (
              <span key={i}>
                {part.text}
                {[...new Set(part.cites.map((id) => numbers.get(id)).filter(Boolean))].map((n) => (
                  <SourceLink
                    key={n}
                    href={sources[n - 1].href}
                    aria-label={`Source ${n}: ${sources[n - 1].title}`}
                    title={sources[n - 1].title}
                    className={`mx-0.5 align-super text-[11px] font-medium hover:underline ${styles.link}`}
                  >
                    [{n}]
                  </SourceLink>
                ))}
              </span>
            ))}
          </p>
        )}
        {turn.status === "offline" && (
          <p>The AI isn&apos;t connected, so there&apos;s no written answer. These parts of my CV and site match your question:</p>
        )}
        {turn.status === "error" && <p role="alert">{turn.error}</p>}
        {turn.stats?.cutShort && <p className={`mt-1 text-xs ${styles.muted}`}>This answer was cut short.</p>}
        {turn.status === "offline" && (
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {turn.passages.filter((p) => !p.always).map((p) => (
              <li key={p.id}>
                <SourceLink href={p.href} className={`hover:underline ${styles.link}`}>{p.title}</SourceLink>
              </li>
            ))}
          </ul>
        )}
        {turn.status === "done" && sources.length === 0 && (
          <p className={`mt-2 text-xs ${styles.muted}`}>This answer doesn&apos;t cite a source.</p>
        )}
        {sources.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <span className={styles.muted}>Sources:</span>
            {sources.map((s, i) => (
              <SourceLink key={s.id} href={s.href} className={`hover:underline ${styles.link}`}>
                [{i + 1}] {s.title}
              </SourceLink>
            ))}
          </p>
        )}
        {["done", "offline"].includes(turn.status) && (
          <HowItWasMade turn={turn} cited={new Set(numbers.keys())} styles={styles} />
        )}
      </div>
    </li>
  );
}

export default function AskChat({ className = "", heading: Heading = "h2" }) {
  const { look } = useLook();
  const styles = STYLES[look];
  const { turns, busy, ask } = useAsk();
  const [question, setQuestion] = useState("");
  const list = useRef(null);

  // Bring a new question to the top of the list; the reader scrolls from there
  useEffect(() => {
    const last = list.current?.lastElementChild;
    if (last) list.current.scrollTo({ top: last.offsetTop - list.current.offsetTop, behavior: "smooth" });
  }, [turns.length]);

  const submit = (text) => {
    if (busy || !text.trim()) return;
    ask(text.trim());
    setQuestion("");
  };

  return (
    <section aria-label="Ask about Trina" className={`p-4 text-sm ${styles.panel} ${className}`}>
      <div className="flex items-center gap-3">
        <MessageCircleQuestion className={`size-6 shrink-0 ${styles.icon}`} />
        <div>
          <Heading className="font-semibold">Ask about Trina</Heading>
          <p className={`text-xs ${styles.muted}`}>An AI answers from my CV and projects, and links its sources</p>
        </div>
      </div>

      {turns.length > 0 && (
        <ol ref={list} aria-live="polite" aria-busy={busy} tabIndex={0} aria-label="Conversation" className="mt-4 max-h-[60vh] space-y-6 overflow-y-auto pr-1">
          {turns.map((turn, i) => <Turn key={i} turn={turn} styles={styles} />)}
        </ol>
      )}

      {turns.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => submit(s)} className={`cursor-pointer px-3 py-1 text-left text-xs ${styles.chip}`}>
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className={`mt-3 flex items-center gap-2 p-1 pl-3 ${styles.input}`}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={MAX_QUESTION}
          placeholder="Ask about skills, projects or experience"
          aria-label="Your question"
          className="min-w-0 flex-1 bg-transparent py-1 outline-none"
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={busy || !question.trim()}
          className={`flex size-8 shrink-0 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 ${styles.send}`}
        >
          <ArrowUp className="size-4" />
        </button>
      </form>
      <p className={`mt-2 text-xs ${styles.muted}`}>AI can make mistakes, so check the sources. Questions and answers are saved so I can improve this, so please don&apos;t enter private details.</p>
    </section>
  );
}
