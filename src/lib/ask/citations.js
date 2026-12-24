// The model marks its sources as [2] or [1, 3], sometimes as 【2】. This takes the
// markers out of the streamed text and reports them as citations instead.
const MARKER = /\s*[[【]\s*(\d+(?:\s*,\s*\d+)*)\s*(?:†[^\]】]*)?[\]】]/;
// Text that could still turn into a marker once more of the answer arrives
const UNFINISHED = /(?:\s+|\s*[[【][\d\s,]*(?:†[^\]】]*)?)$/;

export function createCitationReader(passages) {
  let waiting = "";

  const read = (last) => {
    const events = [];
    const text = (value) => value && events.push({ type: "text", text: value });
    let match;
    while ((match = waiting.match(MARKER))) {
      text(waiting.slice(0, match.index));
      for (const number of match[1].split(",")) {
        // A number that isn't one of the passages can't become a link
        const passage = passages[Number(number) - 1];
        if (passage) events.push({ type: "cite", id: passage.id });
      }
      waiting = waiting.slice(match.index + match[0].length);
    }
    const end = last ? waiting.length : waiting.length - (waiting.match(UNFINISHED)?.[0].length ?? 0);
    text(waiting.slice(0, end));
    waiting = waiting.slice(end);
    return events;
  };

  return {
    push(chunk) {
      waiting += chunk;
      return read(false);
    },
    end: () => read(true),
  };
}
