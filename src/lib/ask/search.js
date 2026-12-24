// Keyword search (BM25) over the passages. There are only a few dozen, so this
// runs in about a millisecond and needs no vector database or embedding calls.
const K1 = 1.4;
const B = 0.6;
const TITLE_WEIGHT = 3;
const RELATED_WEIGHT = 0.4;

const STOPWORDS = new Set(
  "a about an and any are as at be been but by can could did do does for from give had has have her him his how i in is it its me more my of on or she he they their them tell that the there this to trina dasgupta was we were what when where which who why will with would you your any current directly ever experience experienced fit good know known kind much role see show some use used using work worked working works".split(" ")
);

// Words recruiters use, next to the words the CV uses
const RELATED = [
  "education degree study college university qualification graduate mca",
  "lead leadership manage manager mentor team sprint",
  "job company employer career",
  "project code source github repository open-source portfolio",
  "voice speech audio call pipecat",
  "rag retrieval document weaviate vector",
  "agent agentic multi-agent langgraph autonomous",
  "cloud aws docker deploy devops infrastructure",
  "contact hire reach available location based",
  "client customer stakeholder requirement demo",
  "award achievement recognition employee internship",
  "article blog write writing",
  "database postgresql mongodb mysql sql",
  "ml machine learning tensorflow scikit-learn fine-tuning model",
  "frontend react next.js typescript",
  "backend api node.js fastapi django",
].map((group) => group.split(" ").map(stem));

function stem(word) {
  if (word.length < 5 || /[.\d+#]/.test(word)) return word;
  return word.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "").replace(/e$/, "");
}

const tokens = (text) =>
  (text.toLowerCase().match(/[a-z0-9][a-z0-9+#]*(?:[.-][a-z0-9+#]+)*/g) ?? [])
    .flatMap((word) => (word.includes("-") ? [word, ...word.split("-")] : [word]))
    .filter((word) => !STOPWORDS.has(word))
    .map(stem);

export function searchPassages(passages, question, limit = 6) {
  const docs = passages.map((p) => {
    const words = tokens(p.text);
    const counts = new Map();
    for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
    for (const w of tokens(p.title)) counts.set(w, (counts.get(w) ?? 0) + TITLE_WEIGHT);
    return { passage: p, counts, length: words.length };
  });
  const average = docs.reduce((sum, d) => sum + d.length, 0) / docs.length;

  const query = new Map();
  for (const word of tokens(question)) {
    query.set(word, 1);
    for (const group of RELATED) {
      if (!group.includes(word)) continue;
      for (const other of group) if (!query.has(other)) query.set(other, RELATED_WEIGHT);
    }
  }

  const scored = docs.map(({ passage, counts, length }) => {
    let score = 0;
    for (const [word, weight] of query) {
      const count = counts.get(word);
      if (!count) continue;
      const found = docs.filter((d) => d.counts.has(word)).length;
      const rarity = Math.log(1 + (docs.length - found + 0.5) / (found + 0.5));
      score += (weight * rarity * count * (K1 + 1)) / (count + K1 * (1 - B + (B * length) / average));
    }
    return { ...passage, score };
  });

  const best = scored
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  // The core of the CV always goes along. A question worded unlike the CV then
  // still gets a fair answer, and "not covered" is said with the skills in view.
  const always = scored.filter((p) => p.core && !best.some((b) => b.id === p.id));
  return [...best, ...always.map((p) => ({ ...p, always: true }))];
}
