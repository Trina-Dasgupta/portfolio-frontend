import { createHash } from "node:crypto";

const UNAVAILABLE = "The assistant isn't available right now. Please try again soon.";

// Counts a paid question against today's limits, which the API keeps in the
// database. Returns the id to save the answer under, or `refused` with the
// message to show.
// If the count can't be made, the question isn't asked.
export async function takeQuestion(address, question) {
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${day}:${address}`).digest("hex");
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/ask/count`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitor, question }),
      cache: "no-store",
      signal: AbortSignal.timeout(9_000),
    });
    const json = await res.json();
    if (res.ok) return { id: json.data?.id ?? null };
    if (res.status === 429) return { refused: { status: 429, message: json.message } };
    throw new Error(`Counting failed: ${res.status}`);
  } catch (error) {
    console.error(error);
    return { refused: { status: 503, message: UNAVAILABLE } };
  }
}

// Saves the answer for the admin panel. The visitor already has it by now, so a
// failure here is only logged.
export async function saveAnswer(id, result) {
  if (!id) return;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/ask/${id}/answer`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result),
      cache: "no-store",
      signal: AbortSignal.timeout(9_000),
    });
    if (!res.ok) throw new Error(`Saving the answer failed: ${res.status}`);
  } catch (error) {
    console.error(error);
  }
}
