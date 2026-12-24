"use client";

import { useEffect, useRef, useState } from "react";

const FAILED = "Something went wrong, so there's no answer. Please try again.";

// Keeps the conversation and reads the answer line by line as it arrives.
// A turn's `parts` are runs of text, each with the ids of the passages it cites.
export default function useAsk() {
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  const update = (change) =>
    setTurns((all) => [...all.slice(0, -1), { ...all.at(-1), ...change(all.at(-1)) }]);

  const receive = (event) => {
    if (event.type === "passages") {
      update(() => ({ passages: event.passages, searched: event.searched }));
    } else if (event.type === "text") {
      update(({ parts }) => {
        const last = parts.at(-1);
        return last && !last.cites.length
          ? { parts: [...parts.slice(0, -1), { ...last, text: last.text + event.text }] }
          : { parts: [...parts, { text: event.text, cites: [] }] };
      });
    } else if (event.type === "cite") {
      update(({ parts }) => {
        const last = parts.at(-1);
        if (!last || last.cites.includes(event.id)) return {};
        return { parts: [...parts.slice(0, -1), { ...last, cites: [...last.cites, event.id] }] };
      });
    } else if (event.type === "done") {
      update(() => ({ status: "done", stats: event }));
    } else if (event.type === "offline") {
      update(() => ({ status: "offline" }));
    } else if (event.type === "error") {
      // A half-written answer may be wrong, so it goes too
      update(() => ({ status: "error", error: event.message, parts: [] }));
    }
  };

  const ask = async (question) => {
    if (busy) return;
    const history = turns
      .filter((t) => t.status === "done")
      .slice(-3)
      .map((t) => ({ question: t.question, answer: t.parts.map((p) => p.text).join("") }));
    setBusy(true);
    setTurns((all) => [...all, { question, status: "waiting", parts: [], passages: [] }]);
    const controller = new AbortController();
    request.current = controller;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({}));
        receive({ type: "error", message: error ?? FAILED });
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = (rest + value).split("\n");
        rest = lines.pop();
        lines.filter(Boolean).forEach((line) => receive(JSON.parse(line)));
      }
      // The connection can close before the answer is complete
      update(({ status }) => (status === "waiting" ? { status: "error", error: FAILED, parts: [] } : {}));
    } catch {
      if (!controller.signal.aborted) receive({ type: "error", message: FAILED });
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  return { turns, busy, ask };
}
