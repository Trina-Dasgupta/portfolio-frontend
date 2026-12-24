import { createHash } from "node:crypto";

const UNAVAILABLE = "The assistant isn't available right now. Please try again soon.";

// Counts a paid question against today's limits, which the API keeps in the
// database. Returns null when the question may be asked, or the refusal to show.
// If the count can't be made, the question isn't asked.
export async function takeQuestion(address) {
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${day}:${address}`).digest("hex");
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/ask/count`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitor }),
      cache: "no-store",
      signal: AbortSignal.timeout(9_000),
    });
    if (res.ok) return null;
    if (res.status === 429) return { status: 429, message: (await res.json()).message };
    throw new Error(`Counting failed: ${res.status}`);
  } catch (error) {
    console.error(error);
    return { status: 503, message: UNAVAILABLE };
  }
}
