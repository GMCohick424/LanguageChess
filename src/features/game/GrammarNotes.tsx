import { ChevronDown, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { pointsFor, wordForWord, type Language } from "../../content/languages";
import type { GrammarPoint, Phrase } from "../../content/types";
import { loadSeenPoints, markPointsSeen } from "../../storage/points";
import { cn } from "../../ui";

/** How many notes open by themselves at once, so a sentence never arrives with a wall of text. */
const MAX_NEW = 2;

function Note({
  point,
  startOpen,
  fresh,
}: {
  point: GrammarPoint;
  startOpen: boolean;
  fresh: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div
      className={cn(
        "rounded-control border text-sm",
        fresh ? "border-hint/40 bg-hint-soft" : "border-line bg-raised",
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 px-3 py-2 text-left cursor-pointer"
      >
        {fresh && <Sparkles size={14} className="text-hint shrink-0" />}
        <span className="min-w-0 flex-1">
          <em className="font-semibold text-ink">{point.example}</em>{" "}
          <span className="text-ink-2">— {point.title}</span>
        </span>
        {fresh && (
          <span className="text-[0.68rem] font-bold uppercase tracking-wide text-hint">
            New
          </span>
        )}
        <ChevronDown
          size={15}
          className={cn(
            "shrink-0 text-muted transition-transform duration-(--t-base)",
            open && "rotate-180",
          )}
        />
      </button>
      {open && <p className="px-3 pb-2.5 text-ink-2">{point.body}</p>}
    </div>
  );
}

/**
 * How a sentence is put together, for an English speaker: the sentence word for word, and a
 * note on anything that differs from English. With `reveal`, notes the player has not met
 * open by themselves, once; after that they stay folded until tapped. Notes about word order
 * open again whenever the sentence was rebuilt in the wrong order.
 */
export function GrammarNotes({
  phrase,
  language,
  reveal,
  wrongOrder,
  literal: showLiteral = true,
}: {
  phrase: Phrase;
  language: Language;
  reveal?: boolean;
  /** The sentence was just rebuilt in the wrong order: open the notes about order again. */
  wrongOrder?: boolean;
  /** Show the sentence word for word (off where the words are already shown with their meanings). */
  literal?: boolean;
}) {
  const points = pointsFor(language, phrase);
  // Read once, so a note does not fold itself the moment it is marked as seen.
  const [seen] = useState(loadSeenPoints);
  const fresh = reveal
    ? points.filter((p) => !seen.includes(p.id)).slice(0, MAX_NEW)
    : [];
  const freshIds = fresh.map((p) => p.id).join(",");
  useEffect(() => {
    if (freshIds) markPointsSeen(freshIds.split(","));
  }, [freshIds]);

  const literal = wordForWord(phrase);
  // New notes first, then the ones already met.
  const again = wrongOrder
    ? points.filter((p) => p.order && !fresh.includes(p))
    : [];
  const ordered = [
    ...fresh,
    ...again,
    ...points.filter((p) => !fresh.includes(p) && !again.includes(p)),
  ];
  return (
    <div className="flex flex-col gap-1.5">
      {showLiteral && (
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink-2">Word for word:</span>{" "}
          {literal.map((w, i) => (
            <span key={i}>
              {i > 0 && <span className="text-faint"> · </span>}
              {w}
            </span>
          ))}
        </p>
      )}
      {ordered.map((p) => (
        <Note
          key={p.id}
          point={p}
          startOpen={fresh.includes(p) || again.includes(p)}
          fresh={fresh.includes(p)}
        />
      ))}
    </div>
  );
}
