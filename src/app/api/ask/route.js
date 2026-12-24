import Groq from "groq-sdk";
import { isConnected, streamAnswer } from "../../../lib/ask/answer";
import { takeQuestion } from "../../../lib/ask/limits";
import { getPassages } from "../../../lib/ask/passages";
import { searchPassages } from "../../../lib/ask/search";

export const maxDuration = 45;

const MAX_QUESTION = 300;
const MAX_ANSWER = 2000;
const MAX_TURNS = 3;
const MAX_BODY = 20_000;

const refuse = (status, error) => Response.json({ error }, { status });

const cleanHistory = (history) =>
  (Array.isArray(history) ? history : [])
    .filter((t) => typeof t?.question === "string" && typeof t?.answer === "string")
    .map((t) => ({
      question: t.question.trim().slice(0, MAX_QUESTION),
      answer: t.answer.trim().slice(0, MAX_ANSWER),
    }))
    .filter((t) => t.question && t.answer)
    .slice(-MAX_TURNS);

function sameSite(request) {
  try {
    return new URL(request.headers.get("origin")).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function failure(error) {
  if (error instanceof Groq.AuthenticationError) return { type: "offline" };
  if (error instanceof Groq.RateLimitError) {
    return { type: "error", message: "The assistant is busy. Please try again in a minute." };
  }
  return { type: "error", message: "Something went wrong, so there's no answer. Please try again." };
}

// Replies with one JSON object per line: passages, then text and cite, then done
export async function POST(request) {
  if (!sameSite(request)) return refuse(403, "Questions can only be asked from this website.");

  const raw = await request.text();
  if (raw.length > MAX_BODY) return refuse(413, "That's too long.");
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return refuse(400, "The question couldn't be read.");
  }
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question) return refuse(400, "Please type a question.");
  if (question.length > MAX_QUESTION) {
    return refuse(400, `Please keep the question under ${MAX_QUESTION} characters.`);
  }
  const history = cleanHistory(body.history);

  const visitor = request.headers.get("x-real-ip") ?? "local";
  const limited = isConnected() ? await takeQuestion(visitor) : null;
  if (limited) return refuse(limited.status, limited.message);

  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort());

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        const all = await getPassages();
        const started = performance.now();
        // A follow-up such as "which tools?" only makes sense with the question before it
        const passages = searchPassages(all, `${history.at(-1)?.question ?? ""} ${question}`);
        const searchMs = performance.now() - started;
        send({
          type: "passages",
          searched: all.length,
          passages: passages.map(({ id, title, href, text, always }) => ({ id, title, href, text, always })),
        });

        if (!isConnected()) {
          send({ type: "offline" });
          controller.close();
          return;
        }

        const asked = performance.now();
        let firstWordMs = null;
        for await (const event of streamAnswer({ question, history, passages, signal: abort.signal })) {
          if (event.type === "text") firstWordMs ??= performance.now() - asked;
          if (event.type !== "usage") {
            send(event);
          } else if (firstWordMs === null) {
            send({ type: "error", message: "The assistant had no answer for that. Try asking it another way." });
          } else {
            send({
              ...event,
              type: "done",
              searchMs,
              firstWordMs,
              totalMs: performance.now() - asked,
            });
          }
        }
      } catch (error) {
        if (!abort.signal.aborted) {
          console.error("Ask failed:", error?.status ?? "", error?.message);
          send(failure(error));
        }
      }
      if (!abort.signal.aborted) controller.close();
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
